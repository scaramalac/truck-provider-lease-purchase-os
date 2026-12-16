'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';

const validSeverity = new Set(['info','warning','critical']);
const validStatus = new Set(['acknowledged','resolved','dismissed']);
const validRuleType = new Set(['score_deterioration','safety_gate','open_dispute_deadline','ingestion_failure','compliance_missed','equipment_repeat','overdue_obligation','data_quality']);

export async function updatePerformanceAlertRuleAction(formData: FormData) {
  const context = await requireManagementContext('performance.manage');
  const alertRuleId = String(formData.get('alertRuleId') ?? '');
  const threshold = Number(String(formData.get('threshold') ?? ''));
  const severity = String(formData.get('severity') ?? '');
  const enabled = formData.get('enabled') === 'on';
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!/^[0-9a-f-]{36}$/i.test(alertRuleId) || !Number.isInteger(expectedRowVersion) || expectedRowVersion < 1 || !Number.isFinite(threshold) || threshold < 0 || threshold > 1000000 || !validSeverity.has(severity)) redirect('/performance/analytics?error=invalid-alert-rule');
  let stale = false;
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const updated = await db.query(
      `update performance_alert_rules set threshold=$1,severity=$2,enabled=$3,updated_at=now()
       where organization_id=$4 and id=$5 and rule_type = any($6::text[]) and row_version=$7 returning id`,
      [threshold, severity, enabled, context.organizationId, alertRuleId, [...validRuleType], expectedRowVersion]
    );
    if (!updated.rows[0]) {
      stale = true;
      return;
    }
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'performance.alert_rule_updated', entityType: 'performance_alert_rule', entityId: alertRuleId, afterHash: objectHash({ threshold, severity, enabled, syntheticOnly: true }) }, db);
  });
  if (stale) redirect('/performance/analytics?error=stale-alert-rule');
  revalidatePath('/performance/analytics');
  redirect('/performance/analytics?alertRule=updated');
}

export async function updatePerformanceAlertEventAction(formData: FormData) {
  const context = await requireManagementContext('performance.manage');
  const alertEventId = String(formData.get('alertEventId') ?? '');
  const status = String(formData.get('status') ?? '');
  const resolutionNote = String(formData.get('resolutionNote') ?? '').trim().slice(0, 1000);
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!/^[0-9a-f-]{36}$/i.test(alertEventId) || !Number.isInteger(expectedRowVersion) || expectedRowVersion < 1 || !validStatus.has(status)) redirect('/performance/analytics?error=invalid-alert-status');
  if ((status === 'resolved' || status === 'dismissed') && resolutionNote.length < 8) redirect('/performance/analytics?error=resolution-evidence-required');
  let stale = false;
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const updated = await db.query(
      `update performance_alert_events set status=$1,acknowledged_by=$2,acknowledged_at=now(),resolution_note=nullif($3,'')
       where organization_id=$4 and id=$5 and row_version=$6 returning id`,
      [status, context.session.userId, resolutionNote, context.organizationId, alertEventId, expectedRowVersion]
    );
    if (!updated.rows[0]) {
      stale = true;
      return;
    }
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'performance.alert_event_updated', entityType: 'performance_alert_event', entityId: alertEventId, afterHash: objectHash({ status, resolutionEvidenceProvided: Boolean(resolutionNote), noAutomatedAdverseAction: true }) }, db);
  });
  if (stale) redirect('/performance/analytics?error=stale-alert-event');
  revalidatePath('/performance/analytics');
  redirect('/performance/analytics?alertEvent=updated');
}
