'use server';

import { redirect } from 'next/navigation';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { isUuidString } from '@/lib/validation-guards';

const domainPermission: Record<string, string> = {
  business: 'launch_gate.approve_business',
  financial: 'launch_gate.approve_financial',
  legal: 'launch_gate.approve_legal',
  technical: 'launch_gate.approve_technical'
};

function statusAfterApproval(currentStatus: string, candidateStatus: 'approved' | 'approved_with_conditions' | 'evidence_submitted') {
  if (currentStatus === 'approved' || currentStatus === 'not_applicable_documented') return currentStatus;
  if (candidateStatus === 'evidence_submitted' && currentStatus === 'approved_with_conditions') return currentStatus;
  return candidateStatus;
}

export async function submitLaunchGateApprovalAction(formData: FormData) {
  const domain = String(formData.get('domain') ?? '');
  const permission = domainPermission[domain];
  if (!permission) throw new Error('Invalid approval domain');
  const context = await requirePermission(permission);
  const launchGateId = String(formData.get('launchGateId') ?? '');
  const evidenceDocumentId = String(formData.get('evidenceDocumentId') ?? '') || null;
  const artifactHash = String(formData.get('artifactHash') ?? '') || null;
  const conditions = String(formData.get('conditions') ?? '') || null;
  if (!evidenceDocumentId) throw new Error('Evidence document is required');
  if (!isUuidString(evidenceDocumentId)) redirect('/compliance?error=evidence-document-not-found');
  if (!isUuidString(launchGateId)) redirect('/compliance?error=launch-gate-not-found');
  const outcome = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const evidence = await db.query<{ sha256: string }>('select sha256 from document_objects where id=$1 and organization_id=$2', [evidenceDocumentId, context.organizationId]);
    if (!evidence.rows[0]) redirect('/compliance?error=evidence-document-not-found');
    if (artifactHash && evidence.rows[0].sha256 !== artifactHash.toLowerCase()) throw new Error('Artifact hash does not match evidence document SHA-256');
    const gate = await db.query<{ code: string; status: string }>('select code,status from launch_gates where id=$1 and organization_id=$2 for update', [launchGateId, context.organizationId]);
    if (!gate.rows[0]) redirect('/compliance?error=launch-gate-not-found');
    if (gate.rows[0].code === 'indiana_relocation_activation') redirect('/compliance?error=indiana-relocation-not-used-illinois-permanent');
    const approvalStatus = conditions ? 'approved_with_conditions' : 'approved';
    const duplicate = await db.query<{ id: string; status: string; evidence_document_id: string | null; artifact_hash: string | null; conditions: string | null }>(
      `select id,status,evidence_document_id,artifact_hash,conditions
         from launch_gate_approvals
        where organization_id=$1 and launch_gate_id=$2 and approver_user_id=$3 and approver_role=$4
          and status in ('approved','approved_with_conditions')
          and (expires_at is null or expires_at > now())
        order by approved_at desc,id desc
        limit 1`,
      [context.organizationId, launchGateId, context.session.userId, domain]
    );
    const existing = duplicate.rows[0];
    if (existing) {
      const exactRetry = existing.status === approvalStatus && existing.evidence_document_id === evidenceDocumentId && existing.artifact_hash === artifactHash && existing.conditions === conditions;
      if (exactRetry) return { kind: 'duplicate' as const, approvalId: existing.id };
      redirect('/compliance?error=duplicate-launch-gate-approval');
    }
    const approval = await db.query<{ id: string }>(
      `insert into launch_gate_approvals(organization_id,launch_gate_id,approver_user_id,approver_role,status,evidence_document_id,artifact_hash,conditions)
       values($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
      [context.organizationId, launchGateId, context.session.userId, domain, approvalStatus, evidenceDocumentId, artifactHash, conditions]
    );
    const complete = await db.query<{ approved: boolean }>('select launch_gate_approved($1,$2) approved', [context.organizationId, gate.rows[0].code]);
    const candidateStatus: 'approved' | 'approved_with_conditions' | 'evidence_submitted' = !conditions && complete.rows[0]?.approved ? 'approved' : conditions ? 'approved_with_conditions' : 'evidence_submitted';
    const nextStatus = statusAfterApproval(gate.rows[0].status, candidateStatus);
    await db.query(
      `update launch_gates set status=$1,updated_at=case when status is distinct from $1 then now() else updated_at end where id=$2 and organization_id=$3`,
      [nextStatus, launchGateId, context.organizationId]
    );
    const definition = await db.query<{ id: string }>(`select id from workflow_definitions where organization_id=$1 and code='launch_gate_evidence_review' and active=true`, [context.organizationId]);
    if (definition.rows[0]) {
      const workflow = await db.query<{ id: string }>(
        `insert into workflow_instances(organization_id,workflow_definition_id,owner_user_id,status,closed_at,launch_gate_id,evidence_document_id)
         values($1,$2,$3,'completed',now(),$4,$5) returning id`,
        [context.organizationId, definition.rows[0].id, context.session.userId, launchGateId, evidenceDocumentId]
      );
      await db.query(
        `insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'launch_gate_approval_submitted',$4::jsonb)`,
        [context.organizationId, workflow.rows[0]!.id, context.session.userId, JSON.stringify({ domain, approvalId: approval.rows[0]!.id, resultingGateStatus: nextStatus })]
      );
    }
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'launch_gate.approval_submitted', entityType: 'launch_gate', entityId: launchGateId, approvalReference: approval.rows[0]!.id }, db);
    return { kind: 'created' as const, approvalId: approval.rows[0]!.id };
  });
  redirect(`/compliance?approval=${encodeURIComponent(outcome.approvalId)}`);
}
