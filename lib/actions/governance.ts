'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireManagementContext, requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { computeAndStoreKpis, validateKpiReportingPeriod, type KpiReportingMode } from '@/lib/kpi';
import { documentObjectExists, isIsoDateString, isIsoTimestampString, isUuidString } from '@/lib/validation-guards';
import { optionalString, requiredString } from '@/lib/form-data-validation';
import type { PoolClient } from 'pg';

function validDate(value: string) {
  return isIsoDateString(value);
}

async function requireEvidenceDocument(db: PoolClient, organizationId: string, value: string | null, errorParam: 'governance_error' | 'workflow_error') {
  if (!value) return;
  if (!isUuidString(value) || !(await documentObjectExists(db, organizationId, value))) redirect(`/compliance?${errorParam}=invalid-evidence-document`);
}

export async function recalculateKpiSnapshotsAction(formData: FormData) {
  const context = await requirePermission('operations.kpi.manage');
  const periodStart = requiredString(formData, 'periodStart');
  const periodEnd = requiredString(formData, 'periodEnd');
  const reportingMode = requiredString(formData, 'reportingMode') as KpiReportingMode;
  const validModes: KpiReportingMode[] = ['selected_date_range','monthly','quarterly','year_to_date','lifetime_cumulative','original_participant_cohort','historical_point_in_time'];
  if (!validDate(periodStart) || !validDate(periodEnd) || periodEnd < periodStart || !validModes.includes(reportingMode)) redirect('/operating-kpis?error=invalid-period');
  try {
    validateKpiReportingPeriod(periodStart, periodEnd, reportingMode);
  } catch {
    redirect(`/operating-kpis?error=invalid-reporting-period&periodStart=${periodStart}&periodEnd=${periodEnd}&reportingMode=${reportingMode}`);
  }
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) redirect('/login');
  const stored = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await computeAndStoreKpis(db, context.organizationId, context.session.userId, periodStart, periodEnd, reportingMode, sessionTokenHash);
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'kpi.snapshots_recalculated', entityType: 'kpi_snapshot', entityId: null, afterHash: objectHash({ periodStart, periodEnd, reportingMode, count: result.length }), afterReference: { periodStart, periodEnd, reportingMode, count: result.length } }, db);
    return result;
  });
  revalidatePath('/operating-kpis');
  const recalculatedId = stored[0]?.snapshotId ?? '';
  redirect(`/operating-kpis?recalculated=${encodeURIComponent(recalculatedId)}&periodStart=${periodStart}&periodEnd=${periodEnd}&reportingMode=${reportingMode}`);
}

export async function acknowledgeKpiAlertAction(formData: FormData) {
  const context = await requirePermission('operations.kpi.manage');
  const alertId = requiredString(formData, 'alertId');
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!isUuidString(alertId) || !Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) redirect('/operating-kpis?error=alert-not-found');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const updated = await db.query(`update kpi_alert_events set status='acknowledged',acknowledged_by=$3,acknowledged_at=now() where id=$1 and organization_id=$2 and row_version=$4 and status='open' returning id`, [alertId, context.organizationId, context.session.userId, expectedRowVersion]);
    if (!updated.rows[0]) redirect('/operating-kpis?error=stale-or-missing-alert');
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'kpi.alert_acknowledged', entityType: 'kpi_alert_event', entityId: alertId }, db);
  });
  revalidatePath('/operating-kpis');
  redirect(`/operating-kpis?acknowledged=${encodeURIComponent(alertId)}`);
}

export async function updateGovernanceControlAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const controlId = requiredString(formData, 'controlId');
  const implementationStatus = requiredString(formData, 'implementationStatus');
  const verificationStatus = requiredString(formData, 'verificationStatus');
  const reviewDeadline = requiredString(formData, 'reviewDeadline');
  const evidenceDocumentId = optionalString(formData, 'evidenceDocumentId');
  const deficiency = optionalString(formData, 'outstandingDeficiency');
  const corrective = optionalString(formData, 'correctiveActionSummary');
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!isUuidString(controlId)) redirect('/compliance?governance_error=control-not-found');
  if (!validDate(reviewDeadline)) redirect('/compliance?governance_error=invalid-review-deadline');
  if (verificationStatus === 'verified' && !evidenceDocumentId) redirect('/compliance?governance_error=verification-evidence-required');
  if (!Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) redirect('/compliance?governance_error=invalid-control-version');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const before = await db.query<{ id: string; implementation_status: string; verification_status: string }>(`select id,implementation_status,verification_status from governance_controls where id=$1 and organization_id=$2`, [controlId, context.organizationId]);
      if (!before.rows[0]) redirect('/compliance?governance_error=control-not-found');
      await requireEvidenceDocument(db, context.organizationId, evidenceDocumentId, 'governance_error');
      const updated = await db.query(
        `update governance_controls set implementation_status=$3,verification_status=$4,evidence_document_id=$5,verification_date=case when $4='verified' then current_date else null end,review_deadline=$6::date,outstanding_deficiency=$7,corrective_action_summary=$8,updated_at=now()
         where id=$1 and organization_id=$2 and row_version=$9 returning id`,
        [controlId, context.organizationId, implementationStatus, verificationStatus, evidenceDocumentId, reviewDeadline, deficiency, corrective, expectedRowVersion]
      );
      if (!updated.rows[0]) redirect('/compliance?governance_error=stale-or-missing-control');
      await db.query(`insert into governance_control_events(organization_id,governance_control_id,actor_user_id,event_type,payload) values($1,$2,$3,'control_updated',$4)`, [context.organizationId, controlId, context.session.userId, JSON.stringify({ from: before.rows[0], implementationStatus, verificationStatus })]);
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'governance.control_updated', entityType: 'governance_control', entityId: controlId, afterHash: objectHash({ implementationStatus, verificationStatus }) }, db);
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('verification_status')) redirect('/compliance?governance_error=verification-evidence-required');
    throw error;
  }
  revalidatePath('/compliance');
  redirect(`/compliance?governance=updated&controlId=${encodeURIComponent(controlId)}#governance-controls`);
}

export async function createCorrectiveActionAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const title = requiredString(formData, 'title');
  const deficiency = requiredString(formData, 'deficiencyDescription');
  const plan = requiredString(formData, 'correctivePlan');
  const dueDate = requiredString(formData, 'dueDate');
  if (!validDate(dueDate)) redirect('/compliance?governance_error=invalid-corrective-due-date');
  const governanceControlId = optionalString(formData, 'governanceControlId');
  const riskId = optionalString(formData, 'riskId');
  if (governanceControlId && !isUuidString(governanceControlId)) redirect('/compliance?governance_error=control-not-found');
  if (riskId && !isUuidString(riskId)) redirect('/compliance?governance_error=risk-not-found');
  const correctiveActionId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ id: string }>(
      `insert into corrective_actions(organization_id,governance_control_id,risk_id,title,deficiency_description,corrective_plan,owner_user_id,owner_role_code,due_date,status,synthetic)
       values($1,$2,$3,$4,$5,$6,$7,'compliance',$8::date,'open',true) returning id`,
      [context.organizationId, governanceControlId, riskId, title, deficiency, plan, context.session.userId, dueDate]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'corrective_action.created', entityType: 'corrective_action', entityId: result.rows[0]!.id, afterHash: objectHash({ title, dueDate }) }, db);
    return result.rows[0]!.id;
  });
  revalidatePath('/compliance');
  redirect(`/compliance?governance=corrective-created&correctiveActionId=${encodeURIComponent(correctiveActionId)}#governance-controls`);
}

export async function updateCorrectiveActionAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const actionId = requiredString(formData, 'correctiveActionId');
  if (!isUuidString(actionId)) redirect('/compliance?governance_error=corrective-not-found');
  const status = requiredString(formData, 'status');
  const evidenceDocumentId = optionalString(formData, 'evidenceDocumentId');
  const notes = optionalString(formData, 'effectivenessNotes');
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) redirect('/compliance?governance_error=invalid-corrective-version');
  if (status === 'verified_effective' && !evidenceDocumentId) redirect('/compliance?governance_error=corrective-evidence-required');
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requireEvidenceDocument(db, context.organizationId, evidenceDocumentId, 'governance_error');
      const updated = await db.query(
        `update corrective_actions set status=$3,evidence_document_id=$4,effectiveness_notes=$5,completed_at=case when $3 in ('verified_effective','closed') then now() else null end,updated_at=now()
         where id=$1 and organization_id=$2 and row_version=$6 returning id`,
        [actionId, context.organizationId, status, evidenceDocumentId, notes, expectedRowVersion]
      );
      if (!updated.rows[0]) redirect('/compliance?governance_error=stale-or-missing-corrective-action');
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'corrective_action.status_updated', entityType: 'corrective_action', entityId: actionId, afterHash: objectHash({ status }) }, db);
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('verified_effective')) redirect('/compliance?governance_error=corrective-evidence-required');
    throw error;
  }
  revalidatePath('/compliance');
  redirect(`/compliance?governance=corrective-updated&correctiveActionId=${encodeURIComponent(actionId)}#governance-controls`);
}

export async function createWorkflowInstanceAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const definitionId = requiredString(formData, 'workflowDefinitionId');
  if (!isUuidString(definitionId)) redirect('/compliance?workflow_error=definition-not-found');
  const trigger = requiredString(formData, 'triggerDescription');
  const contractorId = optionalString(formData, 'contractorId');
  if (contractorId && !isUuidString(contractorId)) redirect('/compliance?workflow_error=definition-not-found');
  const deadlineAt = optionalString(formData, 'deadlineAt');
  if (deadlineAt && !isIsoTimestampString(deadlineAt)) redirect('/compliance?workflow_error=invalid-deadline');
  const ownerUserId = optionalString(formData, 'ownerUserId');
  if (ownerUserId && !isUuidString(ownerUserId)) redirect('/compliance?workflow_error=owner-not-found');
  const workflowInstanceId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const definition = await db.query<{ id: string; default_deadline_hours: number | null; requires_evidence: boolean }>(`select id,default_deadline_hours,requires_evidence from workflow_definitions where id=$1 and organization_id=$2 and active=true`, [definitionId, context.organizationId]);
    if (!definition.rows[0]) redirect('/compliance?workflow_error=definition-not-found');
    const ownerId = ownerUserId ?? context.session.userId;
    const evidenceDocumentId = optionalString(formData, 'evidenceDocumentId');
    await requireEvidenceDocument(db, context.organizationId, evidenceDocumentId, 'workflow_error');
    const instance = await db.query<{ id: string }>(
      `insert into workflow_instances(organization_id,workflow_definition_id,owner_user_id,contractor_id,status,deadline_at,trigger_description,evidence_document_id)
       values($1,$2,$3,$4,'open',coalesce($5::timestamptz,now()+make_interval(hours => $6)),$7,$8) returning id`,
      [context.organizationId, definitionId, ownerId, contractorId, deadlineAt, definition.rows[0].default_deadline_hours ?? 72, trigger, evidenceDocumentId]
    );
    await db.query(`insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload) values($1,$2,$3,'workflow_opened',$4)`, [context.organizationId, instance.rows[0]!.id, context.session.userId, JSON.stringify({ trigger, synthetic: true })]);
    await db.query(`insert into notifications(organization_id,recipient_user_id,workflow_instance_id,severity,title,body,action_url) values($1,$2,$3,'info','Workflow assigned',$4,'/compliance#workflows')`, [context.organizationId, ownerId, instance.rows[0]!.id, `${trigger}. In-app notification only; external email delivery is not configured.`]);
    await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'workflow.instance_created', entityType: 'workflow_instance', entityId: instance.rows[0]!.id, afterHash: objectHash({ trigger }) }, db);
    return instance.rows[0]!.id;
  });
  revalidatePath('/compliance');
  redirect(`/compliance?workflow=created&workflowInstanceId=${encodeURIComponent(workflowInstanceId)}#workflows`);
}

export async function updateWorkflowInstanceAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const workflowId = requiredString(formData, 'workflowInstanceId');
  if (!isUuidString(workflowId)) redirect('/compliance?workflow_error=not-found');
  const status = requiredString(formData, 'status');
  const escalationLevel = Number(String(formData.get('escalationLevel') ?? '0'));
  const evidenceDocumentId = optionalString(formData, 'evidenceDocumentId');
  const notes = requiredString(formData, 'eventNotes');
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) redirect('/compliance?workflow_error=invalid-workflow-version');
  if (!Number.isInteger(escalationLevel) || escalationLevel < 0 || escalationLevel > 5) redirect('/compliance?workflow_error=invalid-escalation');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const workflow = await db.query<{ owner_user_id: string | null; contractor_id: string | null; requires_evidence: boolean }>(
      `select wi.owner_user_id,wi.contractor_id,wd.requires_evidence from workflow_instances wi join workflow_definitions wd on wd.id=wi.workflow_definition_id and wd.organization_id=wi.organization_id where wi.id=$1 and wi.organization_id=$2`,
      [workflowId, context.organizationId]
    );
    if (!workflow.rows[0]) redirect('/compliance?workflow_error=not-found');
    if (status === 'completed' && workflow.rows[0].requires_evidence && !evidenceDocumentId) redirect('/compliance?workflow_error=evidence-required');
    await requireEvidenceDocument(db, context.organizationId, evidenceDocumentId, 'workflow_error');
    const updated = await db.query(
      `update workflow_instances set status=$3,escalation_level=$4,evidence_document_id=coalesce($5,evidence_document_id),closed_at=case when $3 in ('completed','cancelled') then now() else null end,approved_by_user_id=case when $3='completed' then $6 else approved_by_user_id end,approved_at=case when $3='completed' then now() else approved_at end
       where id=$1 and organization_id=$2 and row_version=$7 returning id`,
      [workflowId, context.organizationId, status, escalationLevel, evidenceDocumentId, context.session.userId, expectedRowVersion]
    );
    if (!updated.rows[0]) redirect('/compliance?workflow_error=stale-or-missing-workflow');
    await db.query(`insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload) values($1,$2,$3,'workflow_status_updated',$4)`, [context.organizationId, workflowId, context.session.userId, JSON.stringify({ status, escalationLevel, notes })]);
    if (workflow.rows[0].owner_user_id && workflow.rows[0].owner_user_id !== context.session.userId) {
      await db.query(`insert into notifications(organization_id,recipient_user_id,workflow_instance_id,severity,title,body,action_url) values($1,$2,$3,'info','Workflow status updated',$4,'/compliance#workflows')`, [context.organizationId, workflow.rows[0].owner_user_id, workflowId, `Status changed to ${status}: ${notes}`]);
    }
    await auditLog({ organizationId: context.organizationId, contractorId: workflow.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'workflow.status_updated', entityType: 'workflow_instance', entityId: workflowId, afterHash: objectHash({ status, escalationLevel }) }, db);
  });
  revalidatePath('/compliance');
  redirect(`/compliance?workflow=updated&workflowInstanceId=${encodeURIComponent(workflowId)}#workflows`);
}

export async function markNotificationReadAction(formData: FormData) {
  const context = await requireManagementContext();
  const notificationId = requiredString(formData, 'notificationId');
  if (!isUuidString(notificationId)) redirect('/dashboard?notification=invalid');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`update notifications set read_at=coalesce(read_at,now()) where id=$1 and organization_id=$2 and recipient_user_id=$3`, [notificationId, context.organizationId, context.session.userId]);
  });
  revalidatePath('/dashboard');
  revalidatePath('/compliance');
  redirect('/dashboard?notification=read');
}

function triState(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? 'unknown');
  if (!['unknown','true','false'].includes(value)) redirect('/compliance?governance_error=invalid-tri-state-value#related-party-controls');
  return value === 'unknown' ? null : value === 'true';
}

export async function updateRelatedPartyFinancingControlAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const conflictId = requiredString(formData, 'conflictId');
  if (!isUuidString(conflictId)) redirect('/compliance?governance_error=related-party-control-not-found#related-party-controls');
  const evidenceDocumentId = optionalString(formData, 'evidenceDocumentId');
  const evidenceSource = optionalString(formData, 'evidenceSource');
  const evidenceDate = optionalString(formData, 'evidenceDate');
  const mitigationControls = optionalString(formData, 'mitigationControls');
  const counselReviewStatus = requiredString(formData, 'counselReviewStatus');
  const ownershipPercentRaw = optionalString(formData, 'ownershipPercent');
  const ownershipPercent = ownershipPercentRaw === null ? null : Number(ownershipPercentRaw);
  const executionBlocking = String(formData.get('executionBlocking') ?? 'true') === 'true';
  const expectedRowVersion = Number(String(formData.get('expectedRowVersion') ?? ''));
  if (!Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) redirect('/compliance?governance_error=invalid-related-party-version#related-party-controls');
  if (!['unreviewed','under_review','approved_with_controls','rejected'].includes(counselReviewStatus)) redirect('/compliance?governance_error=invalid-counsel-review-status#related-party-controls');
  if (evidenceDate && !validDate(evidenceDate)) redirect('/compliance?governance_error=invalid-related-party-evidence-date#related-party-controls');
  if (ownershipPercent !== null && (!Number.isFinite(ownershipPercent) || ownershipPercent < 0 || ownershipPercent > 100)) redirect('/compliance?governance_error=invalid-ownership-percent#related-party-controls');
  const matrix = {
    commonOwnership: triState(formData, 'commonOwnership'),
    commonManagement: triState(formData, 'commonManagement'),
    commonControl: triState(formData, 'commonControl'),
    guaranteeOrCreditSupport: triState(formData, 'guaranteeOrCreditSupport'),
    financialSupport: triState(formData, 'financialSupport'),
    familyProxyNomineeRelationship: triState(formData, 'familyProxyNomineeRelationship'),
    decisionIndependence: triState(formData, 'decisionIndependence')
  };
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requireEvidenceDocument(db, context.organizationId, evidenceDocumentId, 'governance_error');
      const updated = await db.query<{ id: string }>(
        `update conflict_of_interest_register set
           common_ownership=$3,common_management=$4,common_control=$5,guarantee_or_credit_support=$6,financial_support=$7,family_proxy_nominee_relationship=$8,decision_independence=$9,
           ownership_percent=$10,evidence_document_id=$11,evidence_source=$12,evidence_date=$13::date,counsel_review_status=$14,execution_blocking=$15,mitigation_controls=$16,updated_at=now()
         where id=$1 and organization_id=$2 and row_version=$17 returning id`,
        [conflictId, context.organizationId, matrix.commonOwnership, matrix.commonManagement, matrix.commonControl, matrix.guaranteeOrCreditSupport, matrix.financialSupport, matrix.familyProxyNomineeRelationship, matrix.decisionIndependence, ownershipPercent, evidenceDocumentId, evidenceSource, evidenceDate, counselReviewStatus, executionBlocking, mitigationControls, expectedRowVersion]
      );
      if (!updated.rows[0]) redirect('/compliance?governance_error=stale-or-missing-related-party-control#related-party-controls');
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'governance.related_party_financing_control_updated', entityType: 'conflict_of_interest_register', entityId: conflictId, afterHash: objectHash({ counselReviewStatus, executionBlocking, matrixComplete: Object.values(matrix).every((value) => value !== null) }), afterReference: { counselReviewStatus, executionBlocking, matrix } }, db);
    });
  } catch (error) {
    if (String(error instanceof Error ? error.message : error).includes('conflict_related_party_unblock_requires_evidence')) redirect('/compliance?governance_error=complete-evidence-and-counsel-approval-required-before-unblocking#related-party-controls');
    throw error;
  }
  revalidatePath('/compliance');
  redirect(`/compliance?governance=related-party-updated&conflictId=${encodeURIComponent(conflictId)}#related-party-controls`);
}
