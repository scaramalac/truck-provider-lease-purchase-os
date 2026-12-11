'use server';

import { redirect } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';

export async function recordLegalDocumentApprovalAction(formData: FormData) {
  const templateId = String(formData.get('templateId') ?? '');
  const versionId = String(formData.get('versionId') ?? '');
  const approvalType = String(formData.get('approvalType') ?? 'management');
  const status = String(formData.get('status') ?? 'approved');
  const decisionText = String(formData.get('decisionText') ?? '').trim();
  if (!templateId || !versionId || !decisionText) redirect(`/legal-documents/${templateId}?approvalError=missing`);
  const permission = approvalType === 'attorney' ? 'contracts.counsel_approve' : approvalType === 'technical' ? 'integrations.manage' : 'contracts.business_approve';
  const context = await requireManagementContext(permission);
  if (!['management','attorney','business','technical'].includes(approvalType) || !['approved','rejected'].includes(status)) redirect(`/legal-documents/${templateId}?approvalError=invalid`);
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const version = await db.query(`select id from legal_document_versions where id=$1 and organization_id=$2 and template_id=$3`, [versionId, context.organizationId, templateId]);
    if (!version.rows[0]) return null;
    const inserted = await db.query<{ id: string }>(
      `insert into legal_document_approvals(organization_id,template_id,version_id,approval_type,status,approver_user_id,decision_text,decided_at)
       values($1,$2,$3,$4,$5,$6,$7,now()) returning id`,
      [context.organizationId, templateId, versionId, approvalType, status, context.session.userId, decisionText]
    );
    return inserted.rows[0]!;
  });
  if (!result) redirect('/legal-documents?approvalError=not-found');
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: `legal.${approvalType}_${status}`, entityType: 'legal_document_version', entityId: versionId, approvalReference: result.id, afterReference: { decisionText } });
  redirect(`/legal-documents/${templateId}?approvalRecorded=1`);
}
