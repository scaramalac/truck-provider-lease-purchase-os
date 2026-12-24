import type { PoolClient } from 'pg';
import { auditLog } from '@/lib/audit';
import { checkDocumentUploadRetry, processDocumentUpload } from '@/lib/documents/upload';
import { recordApprovalEvent, recordEvidenceReference } from '@/lib/evidence/approval-primitives';
import { controlTotals, integrationIdentityKey, parseCsv, payloadHash, sha256Text, validateDatatruckCsvRows } from '@/lib/integrations/csv';
import { commitDocumentObjectRetention, deleteUncommittedDocumentObject, scanDocumentBytesLocally, storeDocumentBytes, validateDocumentFile } from '@/lib/storage';

type CsvRow = Record<string, string>;

type ImportRow = {
  id: string;
  entity_type: string;
  external_record_id: string;
  revision_identifier: string;
  raw_payload: CsvRow;
  payload_hash: string;
};

export type DatatruckUploadResult = {
  status: 'created' | 'duplicate';
  batchId: string;
  batchReference: string;
  fileHash: string;
  rowCount: number;
  invalidCount: number;
  duplicateCount: number;
};

export type DatatruckApprovalResult = {
  status: 'processed' | 'reviewed' | 'approved' | 'duplicate';
  batchId: string;
  batchReference: string;
  freightCount: number;
};

const mappingColumns: Record<string, 'internal_contractor_id' | 'internal_equipment_unit_id' | 'internal_equipment_assignment_id' | 'internal_freight_transaction_id' | 'internal_document_object_id'> = {
  contractor: 'internal_contractor_id',
  truck: 'internal_equipment_unit_id',
  trailer: 'internal_equipment_unit_id',
  equipment_assignment: 'internal_equipment_assignment_id',
  freight_transaction: 'internal_freight_transaction_id',
  delivery_document: 'internal_document_object_id'
};

function compatible(existing: string | null, incoming: string | null) {
  return !incoming || !existing || existing === incoming;
}

function requireCompatible(label: string, existing: string | null, incoming: string | null) {
  if (!compatible(existing, incoming)) throw new Error(`${label} conflicts with existing master data; import does not overwrite master records`);
}

function mileage(value: string | undefined) {
  return value ? Number(value) : null;
}

function approvalKey(prefix: string, freightId: string) {
  return `${prefix}-${freightId.replaceAll('-', '')}`;
}

export async function uploadDatatruckCsvImport(db: PoolClient, input: { organizationId: string; actorUserId: string; csvText: string }): Promise<DatatruckUploadResult> {
  const rows = parseCsv(input.csvText);
  if (!rows.length) throw new Error('CSV contains no data rows');
  const presentHeaders = new Set(rows.flatMap((row) => Object.keys(row)));
  const missingHeaders = ['entity_type', 'external_record_id'].filter((header) => !presentHeaders.has(header));
  if (missingHeaders.length) throw new Error(`Missing required CSV headers: ${missingHeaders.join(',')}`);

  const fileHash = sha256Text(input.csvText);
  const batchReference = `csv-${fileHash.slice(0, 24)}`;
  const existingBatch = await db.query<{ id: string; file_sha256: string }>(
    `select id,file_sha256 from integration_import_batches where organization_id=$1 and provider='datatruck' and environment='development' and batch_reference=$2`,
    [input.organizationId, batchReference]
  );
  if (existingBatch.rows[0]) {
    if (existingBatch.rows[0].file_sha256 !== fileHash) throw new Error('Import batch reference collision does not match the original file hash');
    return { status: 'duplicate', batchId: existingBatch.rows[0].id, batchReference, fileHash, rowCount: rows.length, invalidCount: 0, duplicateCount: 0 };
  }

  const validated = validateDatatruckCsvRows(rows);
  const seen = new Set<string>();
  let duplicateCount = 0;
  const annotated = validated.map((entry) => {
    const key = integrationIdentityKey(entry.row.entity_type ?? '', entry.row.external_record_id ?? '', entry.row.revision_identifier);
    const duplicate = seen.has(key);
    seen.add(key);
    if (duplicate) duplicateCount += 1;
    return { ...entry, errors: duplicate ? [...entry.errors, 'duplicate external record/revision within file'] : entry.errors };
  });
  const priorRows = await db.query<{ entity_type: string; external_record_id: string; revision_identifier: string }>(
    `select entity_type,external_record_id,revision_identifier from integration_import_rows where organization_id=$1 and provider='datatruck' and environment='development'`,
    [input.organizationId]
  );
  const priorKeys = new Set(priorRows.rows.map((row) => integrationIdentityKey(row.entity_type, row.external_record_id, row.revision_identifier)));
  for (const entry of annotated) {
    const key = integrationIdentityKey(entry.row.entity_type ?? '', entry.row.external_record_id ?? '', entry.row.revision_identifier);
    if (!entry.errors.some((error) => error.includes('duplicate external record/revision')) && priorKeys.has(key)) {
      entry.errors.push('duplicate external record/revision already exists in an earlier import batch');
    }
  }
  const invalidCount = annotated.filter((entry) => entry.errors.length).length;

  const connection = await db.query<{ id: string }>(`select id from integration_connections where organization_id=$1 and provider='datatruck' and environment='development'`, [input.organizationId]);
  const batch = await db.query<{ id: string }>(
    `insert into integration_import_batches(organization_id,integration_connection_id,provider,environment,source_type,batch_reference,file_sha256,status,row_count,control_totals,validation_errors)
     values($1,$2,'datatruck','development','csv',$3,$4,$5,$6,$7::jsonb,$8::jsonb) returning id`,
    [input.organizationId, connection.rows[0]?.id ?? null, batchReference, fileHash, invalidCount ? 'needs_review' : 'validated', rows.length, JSON.stringify(controlTotals(rows)), JSON.stringify(annotated.filter((entry) => entry.errors.length).map((entry) => ({ line: entry.index, errors: entry.errors })))]
  );
  const batchId = batch.rows[0]!.id;
  for (const entry of invalidCount ? [] : annotated) {
    if (!entry.row.entity_type || !entry.row.external_record_id) continue;
    await db.query(
      `insert into integration_import_rows(organization_id,batch_id,provider,environment,entity_type,external_record_id,revision_identifier,raw_payload,payload_hash,validation_status,validation_errors)
       values($1,$2,'datatruck','development',$3,$4,$5,$6::jsonb,$7,$8,$9::jsonb)`,
      [input.organizationId, batchId, entry.row.entity_type, entry.row.external_record_id, entry.row.revision_identifier || 'original', JSON.stringify(entry.row), payloadHash(entry.row), entry.errors.length ? (entry.errors.some((error) => error.includes('duplicate')) ? 'duplicate_detected' : 'rejected_validation') : 'imported_needs_review', JSON.stringify(entry.errors)]
    );
  }
  const definition = await db.query<{ id: string }>(`select id from workflow_definitions where organization_id=$1 and code='integration_import_review' and active=true`, [input.organizationId]);
  if (definition.rows[0]) {
    const workflow = await db.query<{ id: string }>(
      `insert into workflow_instances(organization_id,workflow_definition_id,owner_user_id,status,integration_import_batch_id)
       values($1,$2,$3,'in_progress',$4) returning id`,
      [input.organizationId, definition.rows[0].id, input.actorUserId, batchId]
    );
    await db.query(
      `insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload)
       values($1,$2,$3,'import_preview_created',$4::jsonb)`,
      [input.organizationId, workflow.rows[0]!.id, input.actorUserId, JSON.stringify({ batchReference, rowCount: rows.length, invalidCount })]
    );
  }
  await auditLog({ organizationId: input.organizationId, actorUserId: input.actorUserId, actorType: 'management', action: 'integration.csv_import_previewed', entityType: 'integration_import_batch', entityId: batchId, afterHash: fileHash }, db);
  return { status: 'created', batchId, batchReference, fileHash, rowCount: rows.length, invalidCount, duplicateCount };
}

export async function processDatatruckImportBatch(db: PoolClient, input: { organizationId: string; actorUserId: string; batchId: string }): Promise<DatatruckApprovalResult> {
  const pendingDocumentObjects: { storageKey: string; sha256: string }[] = [];
  try {
    return await processDatatruckImportBatchInternal(db, input, pendingDocumentObjects);
  } catch (error) {
    for (const object of pendingDocumentObjects) {
      await deleteUncommittedDocumentObject(object.storageKey, object.sha256).catch(() => undefined);
    }
    throw error;
  }
}

async function processDatatruckImportBatchInternal(db: PoolClient, input: { organizationId: string; actorUserId: string; batchId: string }, pendingDocumentObjects: { storageKey: string; sha256: string }[]): Promise<DatatruckApprovalResult> {
  const batch = await db.query<{ batch_reference: string; status: string; validation_errors: unknown; uploader_user_id: string | null }>(
    `select b.batch_reference,b.status,b.validation_errors,
            (select ae.actor_user_id::text from audit_events ae where ae.organization_id=b.organization_id and ae.action='integration.csv_import_previewed' and ae.entity_type='integration_import_batch' and ae.entity_id=b.id order by ae.created_at limit 1) uploader_user_id
       from integration_import_batches b where b.id=$1 and b.organization_id=$2`,
    [input.batchId, input.organizationId]
  );
  const batchRow = batch.rows[0];
  if (!batchRow) throw new Error('Import batch was not found');
  const uploaderUserId = batchRow.uploader_user_id;
  if (!uploaderUserId) throw new Error('Import uploader lineage is missing; the batch must be re-imported through the application path');

  const invalid = await db.query<{ count: string }>(`select count(*)::text count from integration_import_rows where batch_id=$1 and organization_id=$2 and validation_errors <> '[]'::jsonb`, [input.batchId, input.organizationId]);
  if (Number(invalid.rows[0]?.count ?? 0) > 0 || (Array.isArray(batchRow.validation_errors) && batchRow.validation_errors.length > 0)) {
    throw new Error('Import cannot be approved until validation and duplicate exceptions are resolved');
  }
  const control = await db.query<{ row_count: string; gross_amount_cents: string | null; expected_row_count: number; expected_gross_amount_cents: string | null }>(
    `select count(r.id)::text row_count,
            coalesce(sum(case when r.raw_payload->>'gross_amount_cents' ~ '^-?[0-9]+$' then (r.raw_payload->>'gross_amount_cents')::bigint else 0 end),0)::text gross_amount_cents,
            b.row_count expected_row_count,
            coalesce(b.control_totals->>'gross_amount_cents','0') expected_gross_amount_cents
       from integration_import_batches b
       left join integration_import_rows r on r.batch_id=b.id and r.organization_id=b.organization_id
      where b.id=$1 and b.organization_id=$2
      group by b.row_count,b.control_totals`,
    [input.batchId, input.organizationId]
  );
  const controlRow = control.rows[0];
  if (!controlRow || Number(controlRow.row_count) !== controlRow.expected_row_count || String(controlRow.gross_amount_cents ?? '0') !== String(controlRow.expected_gross_amount_cents ?? '0')) {
    throw new Error('Import control totals do not reconcile to the validated row payload');
  }

  const importRows = (await db.query<ImportRow>(
    `select id,entity_type,external_record_id,revision_identifier,raw_payload,payload_hash from integration_import_rows where batch_id=$1 and organization_id=$2 order by created_at,id`,
    [input.batchId, input.organizationId]
  )).rows;
  if (batchRow.status === 'imported' || batchRow.status === 'approved') {
    return { status: 'duplicate', batchId: input.batchId, batchReference: batchRow.batch_reference, freightCount: importRows.filter((row) => row.entity_type === 'freight_transaction').length };
  }
  if (batchRow.status !== 'validated' && batchRow.status !== 'needs_review') {
    throw new Error('Import processing requires a validated batch that has not already been processed');
  }

  const lookupMapping = async (entityType: string, externalRecordId: string) => {
    const column = mappingColumns[entityType];
    if (!column) return null;
    const result = await db.query<{ internal_id: string }>(
      `select ${column} internal_id from integration_entity_mappings where organization_id=$1 and provider='datatruck' and environment='development' and entity_type=$2 and external_record_id=$3 and mapping_status in ('proposed','active') and ${column} is not null order by created_at desc limit 1`,
      [input.organizationId, entityType, externalRecordId]
    );
    return result.rows[0]?.internal_id ?? null;
  };

  const saveMapping = async (entityType: string, externalRecordId: string, revisionIdentifier: string, internalId: string, sourcePayloadHash: string) => {
    const column = mappingColumns[entityType];
    if (!column) return;
    const revision = revisionIdentifier || 'original';
    const existing = await db.query<{ internal_id: string; source_payload_hash: string; mapping_status: string }>(
      `select ${column} internal_id,source_payload_hash,mapping_status from integration_entity_mappings where organization_id=$1 and provider='datatruck' and environment='development' and entity_type=$2 and external_record_id=$3 and revision_identifier=$4`,
      [input.organizationId, entityType, externalRecordId, revision]
    );
    if (existing.rows[0]) {
      if (existing.rows[0].internal_id !== internalId || existing.rows[0].source_payload_hash !== sourcePayloadHash) throw new Error(`Immutable integration mapping conflict for ${entityType} ${externalRecordId}`);
      if (!['proposed','active'].includes(existing.rows[0].mapping_status)) throw new Error(`Integration mapping for ${entityType} ${externalRecordId} is not reusable without approved revision lineage`);
      return;
    }
    const priorRevision = await db.query<{ revision_identifier: string }>(
      `select revision_identifier from integration_entity_mappings where organization_id=$1 and provider='datatruck' and environment='development' and entity_type=$2 and external_record_id=$3 limit 1`,
      [input.organizationId, entityType, externalRecordId]
    );
    if (priorRevision.rows[0] && priorRevision.rows[0].revision_identifier !== revision) {
      throw new Error(`Mapping revision ${revision} for ${entityType} ${externalRecordId} requires approved immutable revision-lineage schema support`);
    }
    const inserted = await db.query<{ id: string }>(
      `insert into integration_entity_mappings(organization_id,provider,environment,entity_type,external_record_id,revision_identifier,${column},mapping_status,source_payload_hash,approved_by,approved_at)
       values($1,'datatruck','development',$2,$3,$4,$5,'proposed',$6,null,null)
       on conflict do nothing returning id`,
      [input.organizationId, entityType, externalRecordId, revision, internalId, sourcePayloadHash]
    );
    if (!inserted.rows[0]) {
      const raced = await db.query<{ internal_id: string; source_payload_hash: string; mapping_status: string }>(
        `select ${column} internal_id,source_payload_hash,mapping_status from integration_entity_mappings where organization_id=$1 and provider='datatruck' and environment='development' and entity_type=$2 and external_record_id=$3 and revision_identifier=$4`,
        [input.organizationId, entityType, externalRecordId, revision]
      );
      if (!raced.rows[0] || raced.rows[0].internal_id !== internalId || raced.rows[0].source_payload_hash !== sourcePayloadHash || !['proposed','active'].includes(raced.rows[0].mapping_status)) throw new Error(`Immutable integration mapping conflict for ${entityType} ${externalRecordId}`);
    }
  };

  const resolveContractorId = async (externalOrInternalId: string) => {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(externalOrInternalId)) {
      const contractor = await db.query<{ id: string }>(`select id from contractors where id=$1 and organization_id=$2`, [externalOrInternalId, input.organizationId]);
      if (contractor.rows[0]) return contractor.rows[0].id;
    }
    return lookupMapping('contractor', externalOrInternalId);
  };

  for (const row of importRows.filter((entry) => entry.entity_type === 'contractor')) {
    const payload = row.raw_payload;
    if (!payload.legal_name) throw new Error(`Contractor import ${row.external_record_id} is missing legal_name`);
    const inserted = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,doing_business_as,email,phone,status,synthetic)
       values($1,$2,$3,$4,$5,'prospect',true)
       on conflict(organization_id,legal_name) do nothing returning id`,
      [input.organizationId, payload.legal_name, payload.doing_business_as || null, payload.email || null, payload.phone || null]
    );
    let contractorId = inserted.rows[0]?.id;
    if (!contractorId) {
      const existing = await db.query<{ id: string; doing_business_as: string | null; email: string | null; phone: string | null }>(
        `select id,doing_business_as,email,phone from contractors where organization_id=$1 and legal_name=$2`,
        [input.organizationId, payload.legal_name]
      );
      if (!existing.rows[0]) throw new Error(`Contractor import ${row.external_record_id} could not be reconciled`);
      requireCompatible('contractor doing_business_as', existing.rows[0].doing_business_as, payload.doing_business_as || null);
      requireCompatible('contractor email', existing.rows[0].email, payload.email || null);
      requireCompatible('contractor phone', existing.rows[0].phone, payload.phone || null);
      contractorId = existing.rows[0].id;
    }
    await saveMapping('contractor', row.external_record_id, row.revision_identifier, contractorId, row.payload_hash);
  }

  for (const row of importRows.filter((entry) => ['truck', 'trailer'].includes(entry.entity_type))) {
    const payload = row.raw_payload;
    const modelYear = Number(payload.model_year);
    if (!payload.unit_number || !Number.isInteger(modelYear) || modelYear < 1980 || modelYear > 2100) throw new Error(`${row.entity_type} import ${row.external_record_id} has invalid unit number or model year`);
    const inserted = await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
       values($1,$2,$3,$4,$5,$6,$7,'available',true)
       on conflict(organization_id,unit_number) do nothing returning id`,
      [input.organizationId, row.entity_type === 'truck' ? 'tractor' : 'trailer', payload.unit_number, payload.vin || null, modelYear, payload.make || null, payload.model || null]
    );
    let equipmentId = inserted.rows[0]?.id;
    if (!equipmentId) {
      const existing = await db.query<{ id: string; unit_type: string; vin: string | null; model_year: number; make: string | null; model: string | null }>(
        `select id,unit_type,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_number=$2`,
        [input.organizationId, payload.unit_number]
      );
      if (!existing.rows[0]) throw new Error(`${row.entity_type} import ${row.external_record_id} could not be reconciled`);
      if (existing.rows[0].unit_type !== (row.entity_type === 'truck' ? 'tractor' : 'trailer') || existing.rows[0].model_year !== modelYear) throw new Error('equipment import conflicts with existing master data; import does not overwrite master records');
      requireCompatible('equipment VIN', existing.rows[0].vin, payload.vin || null);
      requireCompatible('equipment make', existing.rows[0].make, payload.make || null);
      requireCompatible('equipment model', existing.rows[0].model, payload.model || null);
      equipmentId = existing.rows[0].id;
    }
    await saveMapping(row.entity_type, row.external_record_id, row.revision_identifier, equipmentId, row.payload_hash);
  }

  for (const row of importRows.filter((entry) => entry.entity_type === 'equipment_assignment')) {
    const payload = row.raw_payload;
    const contractorId = await resolveContractorId(payload.contractor_external_record_id ?? '');
    const equipmentId = await lookupMapping('truck', payload.truck_external_record_id ?? '');
    if (!contractorId) throw new Error(`Equipment assignment ${row.external_record_id} references an unmapped contractor`);
    if (!equipmentId) throw new Error(`Equipment assignment ${row.external_record_id} references an unmapped truck`);
    const assignedAt = payload.assigned_at;
    if (!assignedAt || Number.isNaN(Date.parse(assignedAt))) throw new Error(`Equipment assignment ${row.external_record_id} has invalid assigned_at`);
    const mappedAssignmentId = await lookupMapping('equipment_assignment', row.external_record_id);
    if (mappedAssignmentId) {
      const assignment = await db.query<{ status: string; equipment_unit_id: string; contractor_id: string }>(
        `select status,equipment_unit_id,contractor_id from equipment_assignments where id=$1 and organization_id=$2`,
        [mappedAssignmentId, input.organizationId]
      );
      if (!assignment.rows[0] || assignment.rows[0].equipment_unit_id !== equipmentId || assignment.rows[0].contractor_id !== contractorId) throw new Error(`Equipment assignment mapping ${row.external_record_id} does not match its immutable target`);
      if (assignment.rows[0].status !== 'active') throw new Error(`Equipment assignment ${row.external_record_id} is no longer active; replay will not reuse ended assignment lineage`);
    } else {
      const assignment = await db.query<{ id: string }>(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assigned_at,assignment_reason)
         values($1,$2,$3,'active',$4,'Synthetic validated Datatruck assignment import') returning id`,
        [input.organizationId, equipmentId, contractorId, assignedAt]
      );
      await saveMapping('equipment_assignment', row.external_record_id, row.revision_identifier, assignment.rows[0]!.id, row.payload_hash);
    }
  }

  const deliveryEvidenceByFreight = new Map<string, string[]>();
  for (const row of importRows.filter((entry) => entry.entity_type === 'delivery_document')) {
    const payload = row.raw_payload;
    const freightExternalId = payload.freight_external_record_id ?? '';
    const freightSource = importRows.find((entry) => entry.entity_type === 'freight_transaction' && entry.external_record_id === freightExternalId);
    if (!freightSource) throw new Error(`Delivery document ${row.external_record_id} references an unmapped freight row`);
    const contractorId = await resolveContractorId(freightSource.raw_payload.contractor_external_record_id ?? '');
    if (!contractorId) throw new Error(`Delivery document ${row.external_record_id} references an unmapped contractor`);
    const canonicalPayload = JSON.stringify(Object.keys(payload).sort().map((key) => [key, payload[key] ?? '']));
    const bytes = Buffer.from(canonicalPayload, 'utf8');
    validateDocumentFile('text/plain', bytes.length, `datatruck-delivery-${row.payload_hash}.txt`, bytes);
    const scan = scanDocumentBytesLocally('text/plain', bytes);
    const idempotencyKey = `dt-doc-${row.payload_hash.slice(0, 48)}`;
    const baseDocumentInput = {
      organizationId: input.organizationId,
      contractorId,
      ownerType: 'integration',
      ownerId: input.batchId,
      originalFilename: `datatruck-delivery-${row.payload_hash}.txt`,
      contentType: 'text/plain',
      sizeBytes: bytes.length,
      sha256: sha256Text(canonicalPayload),
      classification: 'confidential',
      uploadedBy: uploaderUserId,
      malwareScanStatus: scan.status,
      scanEvidenceReference: scan.evidenceReference,
      contractorVisible: false,
      contractorSharedPurpose: null,
      idempotencyKey
    };
    let documentObjectId: string;
    const existingDocument = await checkDocumentUploadRetry(db, { ...baseDocumentInput, storageKey: 'not-yet-stored' });
    if (existingDocument.status === 'duplicate') {
      documentObjectId = existingDocument.documentObjectId;
    } else {
      if (existingDocument.status === 'conflict') throw new Error(`Delivery document upload idempotency conflict for ${row.external_record_id}`);
      const stored = await storeDocumentBytes(input.organizationId, bytes);
      pendingDocumentObjects.push(stored);
      try {
        const recorded = await processDocumentUpload(db, { ...baseDocumentInput, storageKey: stored.storageKey, scanDetail: scan.detail });
        if (recorded.status === 'conflict') throw new Error(`Delivery document upload conflict for ${row.external_record_id}`);
        documentObjectId = recorded.documentObjectId;
        if (recorded.status === 'duplicate') {
          await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256);
          // Liveness tracking for end-of-batch retention: a duplicate-deleted
          // object no longer exists and must not receive a retention commit.
          pendingDocumentObjects.splice(pendingDocumentObjects.indexOf(stored), 1);
        }
      } catch (error) {
        await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
        throw error;
      }
    }
    await saveMapping('delivery_document', row.external_record_id, row.revision_identifier, documentObjectId, row.payload_hash);
    const evidence = await recordEvidenceReference(db, {
      organizationId: input.organizationId,
      evidenceType: 'delivery_document',
      documentObjectId,
      evidenceHash: sha256Text(canonicalPayload),
      subjectContentHash: row.payload_hash,
      purpose: `Synthetic Datatruck ${payload.document_type} supporting freight ${freightExternalId}`,
      contractorId,
      sourceSystem: 'datatruck_csv',
      externalReference: row.external_record_id,
      revisionIdentifier: row.revision_identifier || 'original',
      idempotencyKey: `dt-evidence-${row.payload_hash.slice(0, 44)}`,
      submittedBy: uploaderUserId,
      actorType: 'management'
    });
    if (evidence.status === 'conflict') throw new Error(`Delivery evidence idempotency conflict for ${row.external_record_id}`);
    deliveryEvidenceByFreight.set(freightExternalId, [...(deliveryEvidenceByFreight.get(freightExternalId) ?? []), evidence.id]);
  }

  const freightRows = importRows.filter((entry) => entry.entity_type === 'freight_transaction');
  for (const row of freightRows) {
    const payload = row.raw_payload;
    const contractorId = await resolveContractorId(payload.contractor_external_record_id ?? '');
    if (!contractorId) throw new Error('Freight import contractor is not present in this organization or entity mapping');
    const linehaul = Number(payload.gross_amount_cents);
    const accessorial = Number(payload.accessorial_cents ?? '0');
    if (!Number.isSafeInteger(linehaul) || linehaul < 0 || !Number.isSafeInteger(accessorial) || accessorial < 0) throw new Error('Freight import amounts must be nonnegative integer cents');
    const evidenceIds = deliveryEvidenceByFreight.get(row.external_record_id) ?? [];
    const primaryEvidenceId = evidenceIds[0];
    if (!primaryEvidenceId) throw new Error(`Freight ${row.external_record_id} cannot be settlement-approved without typed delivery-document evidence`);
    const contractId = payload.contract_instance_id && /^[0-9a-f-]{36}$/i.test(payload.contract_instance_id) ? payload.contract_instance_id : null;
    if (contractId) {
      const contract = await db.query<{ id: string }>(`select id from contract_instances where id=$1 and contractor_id=$2 and organization_id=$3`, [contractId, contractorId, input.organizationId]);
      if (!contract.rows[0]) throw new Error('Freight import contract does not belong to the contractor');
    }
    const revision = row.revision_identifier || 'original';
    const inserted = await db.query<{ id: string }>(
      `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,revision_identifier,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
       values($1,$2,$3,'datatruck',$4,$5,$6,$7,$8,$9,$10,$11,'imported_needs_review',true)
       on conflict(organization_id,provider,contractor_id,external_record_id,revision_identifier) do nothing returning id`,
      [input.organizationId, contractorId, contractId, row.external_record_id, revision, payload.transaction_date, linehaul, accessorial, mileage(payload.loaded_miles), mileage(payload.empty_miles), payload.delivery_documents_submitted_at || null]
    );
    let freightId = inserted.rows[0]?.id;
    if (!freightId) {
      const existing = await db.query<{ id: string; status: string; freight_date: string; linehaul_cents: string; accessorial_cents: string; delivery_documents_submitted_at: string | null }>(
        `select id,status,freight_date::text,linehaul_cents::text,accessorial_cents::text,delivery_documents_submitted_at::text from freight_transactions where organization_id=$1 and provider='datatruck' and contractor_id=$2 and external_record_id=$3 and revision_identifier=$4`,
        [input.organizationId, contractorId, row.external_record_id, revision]
      );
      if (!existing.rows[0]) throw new Error(`Freight ${row.external_record_id} could not be reconciled after insert conflict`);
      const existingRow = existing.rows[0];
      if (existingRow.status === 'void') throw new Error(`Freight ${row.external_record_id} is void and cannot be reused`);
      if (existingRow.freight_date !== payload.transaction_date || Number(existingRow.linehaul_cents) !== linehaul || Number(existingRow.accessorial_cents) !== accessorial) throw new Error(`Freight ${row.external_record_id} conflicts with existing imported payload; import does not overwrite freight records`);
      freightId = existingRow.id;
    }

    const submitted = await recordApprovalEvent(db, {
      organizationId: input.organizationId,
      subjectType: 'freight_transaction',
      subjectId: freightId,
      approvalScope: 'evidence',
      eventType: 'submitted',
      actorUserId: uploaderUserId,
      actorType: 'management',
      evidenceReferenceId: primaryEvidenceId,
      idempotencyKey: approvalKey('dt-submit', freightId),
      sourceReference: row.external_record_id
    });
    if (submitted.status === 'conflict') throw new Error(`Freight submission approval lineage conflict for ${row.external_record_id}`);
    await saveMapping('freight_transaction', row.external_record_id, row.revision_identifier, freightId, row.payload_hash);
  }

  await db.query(`update integration_import_batches set status='imported' where id=$1 and organization_id=$2 and status in ('validated','needs_review')`, [input.batchId, input.organizationId]);
  const processAuditExists = await db.query<{ id: string }>(
    `select id from audit_events where organization_id=$1 and action='integration.csv_import_processed' and entity_type='integration_import_batch' and entity_id=$2 limit 1`,
    [input.organizationId, input.batchId]
  );
  if (!processAuditExists.rows[0]) {
    await auditLog({ organizationId: input.organizationId, actorUserId: input.actorUserId, actorType: 'management', action: 'integration.csv_import_processed', entityType: 'integration_import_batch', entityId: input.batchId }, db);
  }
  // R5-1 retention-first commit, batch shape (CTO-adjudicated Option A, refined
  // for batch semantics): retention attaches for every live stored object after
  // all rows are processed and strictly before this transaction commits — the
  // commit point is atomic at transaction end, so end-of-batch placement is
  // retention-first for every row while producing zero mid-batch retained
  // orphans on row failure (per-store wiring would retain rows 1..N-1 of a
  // batch that rolls back at row N). If a retention-commit throws here, the
  // batch aborts: already-retained objects become adjudicated-benign orphans
  // that the outer cleanup loop correctly refuses, never-retained objects are
  // cleaned up. Duplicate-deleted objects never reach this loop (liveness
  // tracking above).
  for (const object of pendingDocumentObjects) {
    await commitDocumentObjectRetention(object.storageKey, object.sha256);
  }
  return { status: 'processed', batchId: input.batchId, batchReference: batchRow.batch_reference, freightCount: freightRows.length };
}

type FreightApprovalRow = {
  import_row_id: string;
  external_record_id: string;
  revision_identifier: string;
  freight_id: string;
  contractor_id: string;
  status: string;
};

async function batchContext(db: PoolClient, organizationId: string, batchId: string) {
  const batch = await db.query<{ batch_reference: string; status: string; uploader_user_id: string | null }>(
    `select b.batch_reference,b.status,
            (select ae.actor_user_id::text from audit_events ae where ae.organization_id=b.organization_id and ae.action='integration.csv_import_previewed' and ae.entity_type='integration_import_batch' and ae.entity_id=b.id order by ae.created_at limit 1) uploader_user_id
       from integration_import_batches b where b.id=$1 and b.organization_id=$2`,
    [batchId, organizationId]
  );
  if (!batch.rows[0]) throw new Error('Import batch was not found');
  if (!batch.rows[0].uploader_user_id) throw new Error('Import uploader lineage is missing; the batch must be re-imported through the application path');
  const rows = (await db.query<FreightApprovalRow>(
    `select r.id import_row_id,r.external_record_id,r.revision_identifier,ft.id freight_id,ft.contractor_id,ft.status
       from integration_import_rows r
       join integration_entity_mappings m on m.organization_id=r.organization_id and m.provider=r.provider and m.environment=r.environment and m.entity_type=r.entity_type and m.external_record_id=r.external_record_id and m.revision_identifier=r.revision_identifier
       join freight_transactions ft on ft.id=m.internal_freight_transaction_id and ft.organization_id=m.organization_id
      where r.organization_id=$1 and r.batch_id=$2 and r.entity_type='freight_transaction'
      order by r.created_at,r.id`,
    [organizationId, batchId]
  )).rows;
  return { batch: batch.rows[0], uploaderUserId: batch.rows[0].uploader_user_id, rows };
}

async function auditBatchOnce(db: PoolClient, input: { organizationId: string; batchId: string; actorUserId: string; action: string }) {
  const exists = await db.query<{ id: string }>(
    `select id from audit_events where organization_id=$1 and action=$2 and entity_type='integration_import_batch' and entity_id=$3 limit 1`,
    [input.organizationId, input.action, input.batchId]
  );
  if (!exists.rows[0]) {
    await auditLog({ organizationId: input.organizationId, actorUserId: input.actorUserId, actorType: 'management', action: input.action, entityType: 'integration_import_batch', entityId: input.batchId }, db);
  }
}

export async function reviewDatatruckImportBatch(db: PoolClient, input: { organizationId: string; actorUserId: string; batchId: string }): Promise<DatatruckApprovalResult> {
  const context = await batchContext(db, input.organizationId, input.batchId);
  if (context.batch.status !== 'imported' && context.batch.status !== 'approved') throw new Error('Import review requires a processed import batch');
  if (context.uploaderUserId === input.actorUserId) throw new Error('Import review requires a reviewer independent of the uploader');
  for (const row of context.rows) {
    const submitted = await db.query<{ id: string; evidence_reference_id: string | null }>(
      `select id,evidence_reference_id from approval_events where organization_id=$1 and subject_type='freight_transaction' and subject_id=$2 and approval_scope='evidence' and event_type='submitted' order by created_at limit 1`,
      [input.organizationId, row.freight_id]
    );
    if (!submitted.rows[0]?.evidence_reference_id) throw new Error(`Freight ${row.external_record_id} lacks submitted typed delivery evidence`);
    const reviewed = await recordApprovalEvent(db, {
      organizationId: input.organizationId,
      subjectType: 'freight_transaction',
      subjectId: row.freight_id,
      approvalScope: 'evidence',
      eventType: 'reviewed',
      actorUserId: input.actorUserId,
      actorType: 'management',
      evidenceReferenceId: submitted.rows[0].evidence_reference_id,
      priorEventId: submitted.rows[0].id,
      idempotencyKey: approvalKey('dt-review', row.freight_id),
      sourceReference: row.external_record_id,
      decisionReason: 'Independent reviewer verified typed delivery-document evidence and import control totals'
    });
    if (reviewed.status === 'conflict') throw new Error(`Freight review approval lineage conflict for ${row.external_record_id}`);
  }
  await auditBatchOnce(db, { organizationId: input.organizationId, batchId: input.batchId, actorUserId: input.actorUserId, action: 'integration.csv_import_reviewed' });
  return { status: 'reviewed', batchId: input.batchId, batchReference: context.batch.batch_reference, freightCount: context.rows.length };
}

export async function approveDatatruckImportBatch(db: PoolClient, input: { organizationId: string; actorUserId: string; batchId: string }): Promise<DatatruckApprovalResult> {
  const context = await batchContext(db, input.organizationId, input.batchId);
  if (context.batch.status !== 'imported' && context.batch.status !== 'approved') throw new Error('Import approval requires a processed import batch');
  if (context.uploaderUserId === input.actorUserId) throw new Error('Import approval requires an approver independent of the uploader');
  const batchReview = await db.query<{ actor_user_id: string }>(
    `select actor_user_id::text from audit_events where organization_id=$1 and action='integration.csv_import_reviewed' and entity_type='integration_import_batch' and entity_id=$2 order by created_at limit 1`,
    [input.organizationId, input.batchId]
  );
  if (!batchReview.rows[0]) throw new Error('Import approval requires recorded independent batch review');
  if (batchReview.rows[0].actor_user_id === input.actorUserId) throw new Error('Import approval requires an approver independent of the batch reviewer');
  for (const row of context.rows) {
    const reviewed = await db.query<{ id: string; actor_user_id: string; evidence_reference_id: string | null }>(
      `select id,actor_user_id::text,evidence_reference_id from approval_events where organization_id=$1 and subject_type='freight_transaction' and subject_id=$2 and approval_scope='evidence' and event_type='reviewed' order by created_at desc limit 1`,
      [input.organizationId, row.freight_id]
    );
    if (!reviewed.rows[0]?.evidence_reference_id) throw new Error(`Freight ${row.external_record_id} requires independent review before approval`);
    if (reviewed.rows[0].actor_user_id === input.actorUserId) throw new Error('Import approval requires an approver independent of the reviewer');
    const approved = await recordApprovalEvent(db, {
      organizationId: input.organizationId,
      subjectType: 'freight_transaction',
      subjectId: row.freight_id,
      approvalScope: 'evidence',
      eventType: 'approved',
      actorUserId: input.actorUserId,
      actorType: 'management',
      evidenceReferenceId: reviewed.rows[0].evidence_reference_id,
      priorEventId: reviewed.rows[0].id,
      idempotencyKey: approvalKey('dt-approve', row.freight_id),
      sourceReference: row.external_record_id,
      decisionReason: 'Independent approval authorizes synthetic imported freight for settlement staging'
    });
    if (approved.status === 'conflict') throw new Error(`Freight approval lineage conflict for ${row.external_record_id}`);
    await db.query(`update freight_transactions set status='approved_for_settlement' where id=$1 and organization_id=$2 and status='imported_needs_review'`, [row.freight_id, input.organizationId]);
    await db.query(
      `update freight_transactions set status='void',voided_by_id=$1 where organization_id=$2 and provider='datatruck' and contractor_id=$3 and external_record_id=$4 and revision_identifier<>$5 and status='imported_needs_review' and settlement_statement_id is null`,
      [input.actorUserId, input.organizationId, row.contractor_id, row.external_record_id, row.revision_identifier || 'original']
    );
  }
  await db.query(
    `update integration_entity_mappings m set mapping_status='active',approved_by=$3,approved_at=now(),updated_at=now()
       from integration_import_rows r
      where r.organization_id=$1 and r.batch_id=$2
        and m.organization_id=r.organization_id and m.provider=r.provider and m.environment=r.environment and m.entity_type=r.entity_type and m.external_record_id=r.external_record_id and m.revision_identifier=r.revision_identifier
        and m.mapping_status='proposed'`,
    [input.organizationId, input.batchId, input.actorUserId]
  );
  await db.query(`update integration_import_rows set validation_status='imported_linked' where batch_id=$1 and organization_id=$2`, [input.batchId, input.organizationId]);
  await db.query(`update integration_import_batches set status='approved',approved_by=$1,approved_at=coalesce(approved_at,now()) where id=$2 and organization_id=$3`, [input.actorUserId, input.batchId, input.organizationId]);
  const workflow = await db.query<{ id: string }>(`select id from workflow_instances where organization_id=$1 and integration_import_batch_id=$2 and status in ('open','in_progress') order by opened_at desc limit 1`, [input.organizationId, input.batchId]);
  if (workflow.rows[0]) {
    await db.query(`update workflow_instances set status='completed',closed_at=now() where id=$1 and organization_id=$2`, [workflow.rows[0].id, input.organizationId]);
    await db.query(`insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload) values($1,$2,$3,'import_approved','{}'::jsonb)`, [input.organizationId, workflow.rows[0].id, input.actorUserId]);
  }
  await auditBatchOnce(db, { organizationId: input.organizationId, batchId: input.batchId, actorUserId: input.actorUserId, action: 'integration.csv_import_approved' });
  return { status: context.batch.status === 'approved' ? 'duplicate' : 'approved', batchId: input.batchId, batchReference: context.batch.batch_reference, freightCount: context.rows.length };
}
