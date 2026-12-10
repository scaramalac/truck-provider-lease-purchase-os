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
    const freightRows = await db.query<{ id: string; external_record_id: string; revision_identifier: string; raw_payload: Record<string, string> }>(
      `select id,external_record_id,revision_identifier,raw_payload from integration_import_rows where batch_id=$1 and organization_id=$2 and entity_type='freight_transaction'`,
      [batchId, context.organizationId]
    );
    for (const row of freightRows.rows) {
      const payload = row.raw_payload;
      const contractorCandidate = payload.contractor_external_record_id ?? '';
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(contractorCandidate)) throw new Error('Synthetic freight import requires contractor_external_record_id to contain the development contractor UUID until authoritative Datatruck contractor mapping is approved');
      const contractor = await db.query<{ id: string }>(`select id from contractors where id=$1 and organization_id=$2`, [contractorCandidate, context.organizationId]);
      if (!contractor.rows[0]) throw new Error('Freight import contractor is not present in this organization');
      const linehaul = Number(payload.gross_amount_cents);
      const accessorial = Number(payload.accessorial_cents ?? '0');
      if (!Number.isSafeInteger(linehaul) || linehaul < 0 || !Number.isSafeInteger(accessorial) || accessorial < 0) throw new Error('Freight import amounts must be nonnegative integer cents');
      const contractId = payload.contract_instance_id && /^[0-9a-f-]{36}$/i.test(payload.contract_instance_id) ? payload.contract_instance_id : null;
      if (contractId) {
        const contract = await db.query<{ id: string }>(`select id from contract_instances where id=$1 and contractor_id=$2 and organization_id=$3`, [contractId, contractorCandidate, context.organizationId]);
        if (!contract.rows[0]) throw new Error('Freight import contract does not belong to the contractor');
      }
      const inserted = await db.query<{ id: string }>(
        `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,revision_identifier,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
         values($1,$2,$3,'datatruck',$4,$5,$6,$7,$8,$9,$10,$11,'approved_for_settlement',true) returning id`,
        [context.organizationId, contractorCandidate, contractId, row.external_record_id, row.revision_identifier || 'original', payload.transaction_date, linehaul, accessorial, payload.loaded_miles || null, payload.empty_miles || null, payload.delivery_documents_submitted_at || null]
      );
      await db.query(
        `update freight_transactions set status='void',voided_by_id=$1 where organization_id=$2 and provider='datatruck' and contractor_id=$3 and external_record_id=$4 and revision_identifier<>$5 and status<>'void' and settlement_statement_id is null`,
        [inserted.rows[0]!.id, context.organizationId, contractorCandidate, row.external_record_id, row.revision_identifier || 'original']
      );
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
