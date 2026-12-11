'use server';

import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { controlTotals, integrationIdentityKey, parseCsv, payloadHash, sha256Text, validateDatatruckCsvRows } from '@/lib/integrations/csv';

export async function uploadDatatruckCsvAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const file = formData.get('file');
  if (!(file instanceof File)) throw new Error('CSV file is required');
  if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('Only CSV files are supported');
  if (file.size > 5 * 1024 * 1024) throw new Error('CSV exceeds the 5 MB foundation limit');
  const text = await file.text();
  let rows: Record<string, string>[];
  try {
    rows = parseCsv(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Malformed CSV';
    redirect(`/integrations?csvError=${encodeURIComponent(message)}`);
  }
  if (!rows.length) redirect('/integrations?csvError=CSV contains no data rows');
  const presentHeaders = new Set(rows.flatMap((row) => Object.keys(row)));
  const missingHeaders = ['entity_type', 'external_record_id'].filter((header) => !presentHeaders.has(header));
  if (missingHeaders.length) redirect(`/integrations?missingHeaders=${encodeURIComponent(missingHeaders.join(','))}`);
  const fileHash = sha256Text(text);
  const batchReference = `csv-${fileHash.slice(0, 24)}`;
  const validated = validateDatatruckCsvRows(rows);
  const seen = new Set<string>();
  let duplicateCount = 0;
  const annotated = validated.map((entry) => {
    const key = integrationIdentityKey(entry.row.entity_type ?? '', entry.row.external_record_id ?? '', entry.row.revision_identifier);
    const duplicate = seen.has(key);
    seen.add(key);
    if (duplicate) duplicateCount += 1;
    const errors = duplicate ? [...entry.errors, 'duplicate external record/revision within file'] : entry.errors;
    return { ...entry, errors };
  });
  const priorRows = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) =>
    db.query<{ entity_type: string; external_record_id: string; revision_identifier: string }>(
      `select entity_type,external_record_id,revision_identifier from integration_import_rows where organization_id=$1 and provider='datatruck' and environment='development'`,
      [context.organizationId]
    )
  );
  const priorKeys = new Set(priorRows.rows.map((row) => integrationIdentityKey(row.entity_type, row.external_record_id, row.revision_identifier)));
  for (const entry of annotated) {
    const key = integrationIdentityKey(entry.row.entity_type ?? '', entry.row.external_record_id ?? '', entry.row.revision_identifier);
    if (!entry.errors.some((error) => error.includes('duplicate external record/revision')) && priorKeys.has(key)) {
      entry.errors.push('duplicate external record/revision already exists in an earlier import batch');
    }
  }
  const invalidCount = annotated.filter((entry) => entry.errors.length).length;
  const existing = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) =>
    db.query<{ id: string }>(`select id from integration_import_batches where organization_id=$1 and provider='datatruck' and environment='development' and batch_reference=$2`, [context.organizationId, batchReference])
  );
  if (existing.rows[0]) redirect('/integrations?replay=duplicate-file');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const connection = await db.query<{ id: string }>(`select id from integration_connections where organization_id=$1 and provider='datatruck' and environment='development'`, [context.organizationId]);
    const batch = await db.query<{ id: string }>(
      `insert into integration_import_batches(organization_id,integration_connection_id,provider,environment,source_type,batch_reference,file_sha256,status,row_count,control_totals,validation_errors)
       values($1,$2,'datatruck','development','csv',$3,$4,$5,$6,$7::jsonb,$8::jsonb) returning id`,
      [context.organizationId, connection.rows[0]?.id ?? null, batchReference, fileHash, invalidCount ? 'needs_review' : 'validated', rows.length, JSON.stringify(controlTotals(rows)), JSON.stringify(annotated.filter((entry) => entry.errors.length).map((entry) => ({ line: entry.index, errors: entry.errors })))]
    );
    for (const entry of invalidCount ? [] : annotated) {
      if (!entry.row.entity_type || !entry.row.external_record_id) continue;
      if (entry.errors.some((error) => error.includes('duplicate external record/revision'))) continue;
      await db.query(
        `insert into integration_import_rows(organization_id,batch_id,provider,environment,entity_type,external_record_id,revision_identifier,raw_payload,payload_hash,validation_status,validation_errors)
         values($1,$2,'datatruck','development',$3,$4,$5,$6::jsonb,$7,$8,$9::jsonb)`,
        [context.organizationId, batch.rows[0]!.id, entry.row.entity_type, entry.row.external_record_id, entry.row.revision_identifier || 'original', JSON.stringify(entry.row), payloadHash(entry.row), entry.errors.length ? (entry.errors.some((error) => error.includes('duplicate')) ? 'duplicate_detected' : 'rejected_validation') : 'imported_needs_review', JSON.stringify(entry.errors)]
      );
    }
    const definition = await db.query<{ id: string }>(`select id from workflow_definitions where organization_id=$1 and code='integration_import_review' and active=true`, [context.organizationId]);
    if (definition.rows[0]) {
      const workflow = await db.query<{ id: string }>(
        `insert into workflow_instances(organization_id,workflow_definition_id,owner_user_id,status,integration_import_batch_id)
         values($1,$2,$3,'in_progress',$4) returning id`,
        [context.organizationId, definition.rows[0].id, context.session.userId, batch.rows[0]!.id]
      );
      await db.query(
        `insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'import_preview_created',$4::jsonb)`,
        [context.organizationId, workflow.rows[0]!.id, context.session.userId, JSON.stringify({ batchReference, rowCount: rows.length, invalidCount })]
      );
    }
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'integration.csv_import_previewed', entityType: 'integration_import_batch', entityId: batch.rows[0]!.id, afterHash: fileHash }, db);
  });
  redirect(`/integrations?batch=${batchReference}&duplicates=${duplicateCount}`);
}

export async function approveDatatruckImportAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const batchId = String(formData.get('batchId') ?? '');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const invalid = await db.query<{ count: string }>(`select count(*)::text count from integration_import_rows where batch_id=$1 and organization_id=$2 and validation_errors <> '[]'::jsonb`, [batchId, context.organizationId]);
    const batchExceptions = await db.query<{ validation_errors: unknown }>(`select validation_errors from integration_import_batches where id=$1 and organization_id=$2`, [batchId, context.organizationId]);
    if (Number(invalid.rows[0]?.count ?? 0) > 0 || (Array.isArray(batchExceptions.rows[0]?.validation_errors) && batchExceptions.rows[0].validation_errors.length > 0)) {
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
      [batchId, context.organizationId]
    );
    const controlRow = control.rows[0];
    if (!controlRow || Number(controlRow.row_count) !== controlRow.expected_row_count || String(controlRow.gross_amount_cents ?? '0') !== String(controlRow.expected_gross_amount_cents ?? '0')) {
      throw new Error('Import control totals do not reconcile to the validated row payload');
    }
    const importRows = await db.query<{ id: string; entity_type: string; external_record_id: string; revision_identifier: string; raw_payload: Record<string, string>; payload_hash: string }>(
      `select id,entity_type,external_record_id,revision_identifier,raw_payload,payload_hash from integration_import_rows where batch_id=$1 and organization_id=$2 order by created_at,id`,
      [batchId, context.organizationId]
    );
    const mappingColumns: Record<string, string> = {
      contractor: 'internal_contractor_id',
      truck: 'internal_equipment_unit_id',
      trailer: 'internal_equipment_unit_id',
      equipment_assignment: 'internal_equipment_assignment_id',
      freight_transaction: 'internal_freight_transaction_id'
    };
    const lookupMapping = async (entityType: string, externalRecordId: string) => {
      const column = mappingColumns[entityType];
      if (!column) return null;
      const result = await db.query<{ internal_id: string }>(
        `select ${column} internal_id from integration_entity_mappings where organization_id=$1 and provider='datatruck' and environment='development' and entity_type=$2 and external_record_id=$3 and mapping_status='active' and ${column} is not null`,
        [context.organizationId, entityType, externalRecordId]
      );
      return result.rows[0]?.internal_id ?? null;
    };
    const saveMapping = async (entityType: string, externalRecordId: string, revisionIdentifier: string, internalId: string, sourcePayloadHash: string) => {
      const column = mappingColumns[entityType];
      if (!column) return;
      await db.query(
        `insert into integration_entity_mappings(organization_id,provider,environment,entity_type,external_record_id,revision_identifier,${column},mapping_status,source_payload_hash,approved_by,approved_at)
         values($1,'datatruck','development',$2,$3,$4,$5,'active',$6,$7,now())
         on conflict(organization_id,provider,environment,entity_type,external_record_id) do update set revision_identifier=excluded.revision_identifier,${column}=excluded.${column},mapping_status='active',source_payload_hash=excluded.source_payload_hash,approved_by=excluded.approved_by,approved_at=now(),updated_at=now()`,
        [context.organizationId, entityType, externalRecordId, revisionIdentifier || 'original', internalId, sourcePayloadHash, context.session.userId]
      );
    };
    const resolveContractorId = async (externalOrInternalId: string) => {
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(externalOrInternalId)) {
        const contractor = await db.query<{ id: string }>(`select id from contractors where id=$1 and organization_id=$2`, [externalOrInternalId, context.organizationId]);
        if (contractor.rows[0]) return contractor.rows[0].id;
      }
      return lookupMapping('contractor', externalOrInternalId);
    };
    const resolveEquipmentId = async (entityType: 'truck' | 'trailer', externalRecordId: string) => lookupMapping(entityType, externalRecordId);
    let linkedMasterRows = 0;
    for (const row of importRows.rows.filter((entry) => entry.entity_type === 'contractor')) {
      const payload = row.raw_payload;
      if (!payload.legal_name) throw new Error(`Contractor import ${row.external_record_id} is missing legal_name`);
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,doing_business_as,email,phone,status,synthetic)
         values($1,$2,$3,$4,$5,'prospect',true)
         on conflict(organization_id,legal_name) do update set doing_business_as=coalesce(excluded.doing_business_as,contractors.doing_business_as),email=coalesce(excluded.email,contractors.email),phone=coalesce(excluded.phone,contractors.phone),updated_at=now()
         returning id`,
        [context.organizationId, payload.legal_name, payload.doing_business_as || null, payload.email || null, payload.phone || null]
      );
      await saveMapping('contractor', row.external_record_id, row.revision_identifier, contractor.rows[0]!.id, row.payload_hash);
      linkedMasterRows += 1;
    }
    for (const row of importRows.rows.filter((entry) => ['truck', 'trailer'].includes(entry.entity_type))) {
      const payload = row.raw_payload;
      const modelYear = Number(payload.model_year);
      if (!payload.unit_number || !Number.isInteger(modelYear) || modelYear < 1980 || modelYear > 2100) throw new Error(`${row.entity_type} import ${row.external_record_id} has invalid unit number or model year`);
      const equipment = await db.query<{ id: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,'available',true)
         on conflict(organization_id,unit_number) do update set vin=coalesce(excluded.vin,equipment_units.vin),model_year=excluded.model_year,make=coalesce(excluded.make,equipment_units.make),model=coalesce(excluded.model,equipment_units.model),updated_at=now()
         returning id`,
        [context.organizationId, row.entity_type === 'truck' ? 'tractor' : 'trailer', payload.unit_number, payload.vin || null, modelYear, payload.make || null, payload.model || null]
      );
      await saveMapping(row.entity_type, row.external_record_id, row.revision_identifier, equipment.rows[0]!.id, row.payload_hash);
      linkedMasterRows += 1;
    }
    for (const row of importRows.rows.filter((entry) => entry.entity_type === 'equipment_assignment')) {
      const payload = row.raw_payload;
      const contractorId = await resolveContractorId(payload.contractor_external_record_id ?? '');
      const equipmentId = await resolveEquipmentId('truck', payload.truck_external_record_id ?? '');
      if (!contractorId) throw new Error(`Equipment assignment ${row.external_record_id} references an unmapped contractor`);
      if (!equipmentId) throw new Error(`Equipment assignment ${row.external_record_id} references an unmapped truck`);
      const assignedAt = payload.assigned_at;
      if (!assignedAt || Number.isNaN(Date.parse(assignedAt))) throw new Error(`Equipment assignment ${row.external_record_id} has invalid assigned_at`);
      const existing = await lookupMapping('equipment_assignment', row.external_record_id);
      if (!existing) {
        const assignment = await db.query<{ id: string }>(
          `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assigned_at,assignment_reason)
           values($1,$2,$3,'active',$4,'Synthetic validated Datatruck assignment import') returning id`,
          [context.organizationId, equipmentId, contractorId, assignedAt]
        );
        await saveMapping('equipment_assignment', row.external_record_id, row.revision_identifier, assignment.rows[0]!.id, row.payload_hash);
      }
      linkedMasterRows += 1;
    }
    const freightRows = importRows.rows.filter((entry) => entry.entity_type === 'freight_transaction');
    for (const row of freightRows) {
      const payload = row.raw_payload;
      const contractorCandidate = payload.contractor_external_record_id ?? '';
      const contractorId = await resolveContractorId(contractorCandidate);
      if (!contractorId) throw new Error('Freight import contractor is not present in this organization or entity mapping');
      const linehaul = Number(payload.gross_amount_cents);
      const accessorial = Number(payload.accessorial_cents ?? '0');
      if (!Number.isSafeInteger(linehaul) || linehaul < 0 || !Number.isSafeInteger(accessorial) || accessorial < 0) throw new Error('Freight import amounts must be nonnegative integer cents');
      const contractId = payload.contract_instance_id && /^[0-9a-f-]{36}$/i.test(payload.contract_instance_id) ? payload.contract_instance_id : null;
      if (contractId) {
        const contract = await db.query<{ id: string }>(`select id from contract_instances where id=$1 and contractor_id=$2 and organization_id=$3`, [contractId, contractorId, context.organizationId]);
        if (!contract.rows[0]) throw new Error('Freight import contract does not belong to the contractor');
      }
      const inserted = await db.query<{ id: string }>(
        `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,revision_identifier,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
         values($1,$2,$3,'datatruck',$4,$5,$6,$7,$8,$9,$10,$11,'approved_for_settlement',true) returning id`,
        [context.organizationId, contractorId, contractId, row.external_record_id, row.revision_identifier || 'original', payload.transaction_date, linehaul, accessorial, payload.loaded_miles || null, payload.empty_miles || null, payload.delivery_documents_submitted_at || null]
      );
      await db.query(
        `update freight_transactions set status='void',voided_by_id=$1 where organization_id=$2 and provider='datatruck' and contractor_id=$3 and external_record_id=$4 and revision_identifier<>$5 and status<>'void' and settlement_statement_id is null`,
        [context.session.userId, context.organizationId, contractorId, row.external_record_id, row.revision_identifier || 'original']
      );
      await saveMapping('freight_transaction', row.external_record_id, row.revision_identifier, inserted.rows[0]!.id, row.payload_hash);
      await db.query(`update integration_import_rows set validation_status='imported_linked' where id=$1 and organization_id=$2`, [row.id, context.organizationId]);
    }
    for (const row of importRows.rows.filter((entry) => entry.entity_type !== 'freight_transaction')) {
      await db.query(`update integration_import_rows set validation_status='imported_linked' where id=$1 and organization_id=$2`, [row.id, context.organizationId]);
    }
    await db.query(`update integration_import_batches set status='approved',approved_by=$1,approved_at=now() where id=$2 and organization_id=$3`, [context.session.userId, batchId, context.organizationId]);
    const workflow = await db.query<{ id: string }>(`select id from workflow_instances where organization_id=$1 and integration_import_batch_id=$2 and status in ('open','in_progress') order by opened_at desc limit 1`, [context.organizationId, batchId]);
    if (workflow.rows[0]) {
      await db.query(`update workflow_instances set status='completed',closed_at=now() where id=$1 and organization_id=$2`, [workflow.rows[0].id, context.organizationId]);
      await db.query(`insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload) values($1,$2,$3,'import_approved','{}'::jsonb)`, [context.organizationId, workflow.rows[0].id, context.session.userId]);
    }
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'integration.csv_import_approved', entityType: 'integration_import_batch', entityId: batchId }, db);
  });
  redirect('/integrations?approved=1');
}
export async function configureIntegrationConnectionAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const provider = String(formData.get('provider') ?? '').trim();
  const credentialReference = String(formData.get('credentialsReference') ?? '').trim() || null;
  const configurationText = String(formData.get('configuration') ?? '{}').trim() || '{}';
  if (!/^[a-z][a-z0-9_]{1,63}$/.test(provider)) redirect(`/integrations?configError=${encodeURIComponent('Invalid integration provider')}`);
  if (credentialReference && !/^(env|secretref):[A-Z][A-Z0-9_]{2,127}$/.test(credentialReference)) redirect(`/integrations?configError=${encodeURIComponent('Credential reference must use env:UPPERCASE_NAME or secretref:UPPERCASE_NAME; raw credentials are prohibited')}`);
  let configuration: unknown;
  try {
    configuration = JSON.parse(configurationText);
  } catch {
    redirect(`/integrations?configError=${encodeURIComponent('Configuration must be valid JSON')}`);
  }
  if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) redirect(`/integrations?configError=${encodeURIComponent('Configuration must be a JSON object')}`);
  const serialized = JSON.stringify(configuration);
  if (/(password|secret|token|api[_-]?key)["'\s]*[:=]["'\s]*[^"'\s,}]/i.test(serialized)) redirect(`/integrations?configError=${encodeURIComponent('Configuration must not contain embedded credential values')}`);
  const registered = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ id: string }>(`select id from integration_connections where organization_id=$1 and provider=$2 and environment='development'`, [context.organizationId, provider]));
  if (!registered.rows[0]) redirect(`/integrations?configError=${encodeURIComponent('Development integration connection is not registered')}`);
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const updated = await db.query<{ id: string }>(
      `update integration_connections
          set credentials_reference=$3,configuration=$4::jsonb,status=case when $3::text is null then 'disabled' else 'configured' end,configuration_updated_by=$5,configuration_updated_at=now(),updated_at=now(),last_error=null
        where organization_id=$1 and provider=$2 and environment='development'
        returning id`,
      [context.organizationId, provider, credentialReference, serialized, context.session.userId]
    );
    if (!updated.rows[0]) throw new Error('Development integration connection is not registered');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'integration.connection_configured', entityType: 'integration_connection', entityId: updated.rows[0]!.id, afterReference: { provider, credentialReferencePresent: Boolean(credentialReference), productionWritebackEnabled: false } }, db);
  });
  redirect('/integrations?configured=1');
}

