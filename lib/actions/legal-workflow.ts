'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth/guard';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { syncLegalWorkflowChecklist } from '@/lib/legal-workflow/persistence';
import type { LegalTransactionFacts } from '@/lib/legal-workflow/rules-engine';

const returnPathSchema = z.string().max(300).refine((value) => value.startsWith('/legal-workflows'), 'invalid return path');

function safeReturnPath(value: FormDataEntryValue | null) {
  const parsed = returnPathSchema.safeParse(String(value ?? ''));
  return parsed.success ? parsed.data : '/legal-workflows';
}

export async function recalculateLegalWorkflowAction(formData: FormData) {
  const context = await requirePermission('legal.workflow.manage');
  const parsed = z.object({ workflowInstanceId: z.string().uuid(), returnPath: z.string().optional() }).parse(Object.fromEntries(formData));
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const workflow = await db.query<{ contractor_id: string; contract_instance_id: string | null; transaction_facts: LegalTransactionFacts }>(
      `select contractor_id,contract_instance_id,transaction_facts from legal_workflow_instances where organization_id=$1 and id=$2`,
      [context.organizationId, parsed.workflowInstanceId]
    );
    const row = workflow.rows[0];
    if (!row) throw new Error('legal workflow not found');
    const synced = await syncLegalWorkflowChecklist(db, {
      organizationId: context.organizationId,
      contractorId: row.contractor_id,
      contractInstanceId: row.contract_instance_id,
      facts: row.transaction_facts,
      createdBy: context.session.userId
    });
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'manual_checklist_recalculation_requested',$3,'management',$4::jsonb)`,
      [context.organizationId, parsed.workflowInstanceId, context.session.userId, JSON.stringify({ resolutionHash: synced.resolution.resolutionHash })]
    );
    return { contractorId: row.contractor_id, resolutionHash: synced.resolution.resolutionHash };
  });
  await auditLog({ organizationId: context.organizationId, contractorId: result.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.workflow_recalculated', entityType: 'legal_workflow_instance', entityId: parsed.workflowInstanceId, afterHash: objectHash({ resolutionHash: result.resolutionHash }) });
  revalidatePath('/legal-workflows');
  revalidatePath(`/legal-workflows/${parsed.workflowInstanceId}`);
  redirect(safeReturnPath(formData.get('returnPath')));
}
