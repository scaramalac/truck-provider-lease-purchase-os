'use server';

import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { approveDatatruckImportBatch, processDatatruckImportBatch, reviewDatatruckImportBatch, uploadDatatruckCsvImport, type DatatruckUploadResult } from '@/lib/integrations/datatruck-import';
import { PrivilegedStepUpRequiredError, requirePrivilegedStepUp } from '@/lib/step-up';

export async function uploadDatatruckCsvAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const file = formData.get('file');
  if (!(file instanceof File)) throw new Error('CSV file is required');
  if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('Only CSV files are supported');
  if (file.size > 5 * 1024 * 1024) throw new Error('CSV exceeds the 5 MB foundation limit');
  const text = await file.text();
  let result: DatatruckUploadResult;
  try {
    result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return uploadDatatruckCsvImport(db, { organizationId: context.organizationId, actorUserId: context.session.userId, csvText: text });
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Malformed CSV';
    if (message.startsWith('Missing required CSV headers: ')) redirect(`/integrations?missingHeaders=${encodeURIComponent(message.slice('Missing required CSV headers: '.length))}`);
    redirect(`/integrations?csvError=${encodeURIComponent(message)}`);
  }
  if (result.status === 'duplicate') redirect('/integrations?replay=duplicate-file');
  redirect(`/integrations?batch=${result.batchReference}&duplicates=${result.duplicateCount}`);
}


export async function processDatatruckImportAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const batchId = String(formData.get('batchId') ?? '');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
    return processDatatruckImportBatch(db, { organizationId: context.organizationId, actorUserId: context.session.userId, batchId });
  });
  redirect('/integrations?processed=1');
}

export async function reviewDatatruckImportAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const batchId = String(formData.get('batchId') ?? '');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
    return reviewDatatruckImportBatch(db, { organizationId: context.organizationId, actorUserId: context.session.userId, batchId });
  });
  redirect('/integrations?reviewed=1');
}

export async function approveDatatruckImportAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const batchId = String(formData.get('batchId') ?? '');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
    return approveDatatruckImportBatch(db, { organizationId: context.organizationId, actorUserId: context.session.userId, batchId });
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
  try {
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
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
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');
    throw error;
  }
  redirect('/integrations?configured=1');
}
