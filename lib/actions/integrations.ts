'use server';

import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { approveDatatruckImportBatch, processDatatruckImportBatch, reviewDatatruckImportBatch, uploadDatatruckCsvImport, type DatatruckUploadResult } from '@/lib/integrations/datatruck-import';
import { PrivilegedStepUpRequiredError, requirePrivilegedStepUp } from '@/lib/step-up';
import { isDbEnforcementError, redirectOnEnforcementError } from '@/lib/actions/enforcement-errors';

export async function uploadDatatruckCsvAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const file = formData.get('file');
  if (!(file instanceof File)) redirect('/integrations?csvError=csv-file-required');
  if (!file.name.toLowerCase().endsWith('.csv')) redirect('/integrations?csvError=csv-file-type-invalid');
  if (file.size > 5 * 1024 * 1024) redirect('/integrations?csvError=csv-file-too-large');
  const text = await file.text();
  let result: DatatruckUploadResult;
  try {
    result = await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return uploadDatatruckCsvImport(db, { organizationId: context.organizationId, actorUserId: context.session.userId, csvText: text });
    });
  } catch (error) {
    // The ceremony refusal must surface as the ceremony remediation, never as a
    // CSV defect: converting it misdirects the operator toward their file, and
    // because the StepUpForm renders only on privileged-step-up-required the
    // misconversion makes the remediation structurally unreachable — a deadlock,
    // not a mislabel (atlas upload conversion-collapse census 2026-12-30,
    // behaviorally proven with positive control).
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');
    if (isDbEnforcementError(error)) await redirectOnEnforcementError(error, '/integrations', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
    const message = error instanceof Error ? error.message : 'Malformed CSV';
    if (message.startsWith('Missing required CSV headers: ')) redirect('/integrations?csvError=missing-required-headers');
    redirect('/integrations?csvError=csv-validation-failed');
  }
  if (result.status === 'duplicate') redirect('/integrations?replay=duplicate-file');
  redirect(`/integrations?batch=${result.batchReference}&duplicates=${result.duplicateCount}`);
}


export async function processDatatruckImportAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const batchId = String(formData.get('batchId') ?? '');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return processDatatruckImportBatch(db, { organizationId: context.organizationId, actorUserId: context.session.userId, batchId });
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/integrations', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/integrations?processed=${encodeURIComponent(batchId)}`);
}

export async function reviewDatatruckImportAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const batchId = String(formData.get('batchId') ?? '');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return reviewDatatruckImportBatch(db, { organizationId: context.organizationId, actorUserId: context.session.userId, batchId });
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/integrations', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/integrations?reviewed=${encodeURIComponent(batchId)}`);
}

export async function approveDatatruckImportAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const batchId = String(formData.get('batchId') ?? '');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return approveDatatruckImportBatch(db, { organizationId: context.organizationId, actorUserId: context.session.userId, batchId });
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');
    await redirectOnEnforcementError(error, '/integrations', { actorType: 'management', organizationId: context.organizationId, userId: context.session.userId });
  }
  redirect(`/integrations?approved=${encodeURIComponent(batchId)}`);
}

export async function configureIntegrationConnectionAction(formData: FormData) {
  const context = await requirePermission('integrations.manage');
  const provider = String(formData.get('provider') ?? '').trim();
  const credentialReference = String(formData.get('credentialsReference') ?? '').trim() || null;
  const configurationText = String(formData.get('configuration') ?? '{}').trim() || '{}';
  if (!/^[a-z][a-z0-9_]{1,63}$/.test(provider)) redirect('/integrations?configError=configuration-invalid');
  if (credentialReference && !/^(env|secretref):[A-Z][A-Z0-9_]{2,127}$/.test(credentialReference)) redirect('/integrations?configError=configuration-invalid');
  let configuration: unknown;
  try {
    configuration = JSON.parse(configurationText);
  } catch {
    redirect('/integrations?configError=configuration-invalid');
  }
  if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) redirect('/integrations?configError=configuration-invalid');
  const serialized = JSON.stringify(configuration);
  if (/(password|secret|token|api[_-]?key)["'\s]*[:=]["'\s]*[^"'\s,}]/i.test(serialized)) redirect('/integrations?configError=configuration-invalid');
  const registered = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ id: string }>(`select id from integration_connections where organization_id=$1 and provider=$2 and environment='development'`, [context.organizationId, provider]));
  if (!registered.rows[0]) redirect('/integrations?configError=configuration-invalid');
  let configuredConnectionId: string | undefined;
  try {
  configuredConnectionId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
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
    return updated.rows[0]!.id;
  });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');
    // Exact-whitelist conversion: the zero-row update means the development
    // integration connection row is absent — a refusal-definite existence gate
    // fired before any write (the update matched nothing, the audit insert never
    // ran). Keyed redirect; all other internals rethrow as digests by design.
    if (error instanceof Error && error.message === 'Development integration connection is not registered') redirect('/integrations?configError=connection-not-registered');
    throw error;
  }
  if (!configuredConnectionId) redirect('/integrations?configError=configuration-invalid');
  redirect(`/integrations?configured=${encodeURIComponent(configuredConnectionId)}`);
}
