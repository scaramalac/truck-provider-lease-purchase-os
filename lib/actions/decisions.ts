'use server';

import { redirect } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';

export async function updateManagementDecisionAction(formData: FormData) {
  const decisionId = String(formData.get('decisionId') ?? '');
  const status = String(formData.get('status') ?? '');
  const resolutionText = String(formData.get('resolutionText') ?? '').trim();
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) redirect('/administration/decisions?error=invalid-decision-version');
  if (!decisionId || !status || !resolutionText) redirect('/administration/decisions?error=missing');
  if (!['management_selected','pending_counsel','pending_accounting','resolved','deferred','not_applicable'].includes(status)) redirect('/administration/decisions?error=invalid');
  const context = await requireManagementContext('decisions.manage');
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const existing = await db.query<{ id: string; status: string; category: string; execution_blocking: boolean }>(
      `select id,status,category,execution_blocking from management_decisions where organization_id=$1 and decision_identifier=$2`,
      [context.organizationId, decisionId]
    );
    const row = existing.rows[0];
    if (!row) return { error: 'not-found' as const };
    const legalDecision = row.category.toLowerCase().includes('legal');
    if ((status === 'resolved' || status === 'not_applicable') && legalDecision && !context.managementPermissions.has('decisions.legal_resolve')) {
      return { error: 'legal-resolution-requires-legal-approval-authority' as const };
    }
    if ((status === 'resolved' || status === 'not_applicable') && legalDecision && !/counsel|attorney|legal/i.test(resolutionText)) {
      return { error: 'legal-resolution-requires-counsel-evidence' as const };
    }
    const resolved = status === 'resolved' || status === 'not_applicable';
    const updated = await db.query(
      `update management_decisions
          set status=$1,resolution_text=$2,resolved_by=$3,resolved_at=$4,updated_at=now()
        where organization_id=$5 and id=$6 and row_version=$7 returning id`,
      [status, resolved ? resolutionText : null, resolved ? context.session.userId : null, resolved ? new Date() : null, context.organizationId, row.id, expectedRowVersion]
    );
    if (!updated.rows[0]) return { error: 'stale-or-missing-decision' as const };
    await db.query(
      `insert into management_decision_events(organization_id,management_decision_id,actor_user_id,event_type,before_status,after_status,notes)
       values($1,$2,$3,'status_update',$4,$5,$6)`,
      [context.organizationId, row.id, context.session.userId, row.status, status, resolutionText]
    );
    return { id: row.id, before: row.status, after: status };
  });
  if ('error' in result) redirect(`/administration/decisions?error=${encodeURIComponent(result.error)}`);
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'management_decision.updated', entityType: 'management_decision', entityId: result.id, beforeReference: { status: result.before }, afterReference: { status: result.after, resolutionText } });
  redirect(`/administration/decisions?updated=${encodeURIComponent(result.id)}`);
}
