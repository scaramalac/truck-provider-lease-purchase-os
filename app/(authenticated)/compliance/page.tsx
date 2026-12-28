import { requireManagementContext } from '@/lib/auth/guard';
import { isUuidString } from '@/lib/validation-guards';
import { getSessionTokenHash } from '@/lib/auth/session';
import { identityFullNameMap, listIdentityUserProjection } from '@/lib/auth/identity-projection';
import { withDbContext } from '@/lib/db';
import { submitLaunchGateApprovalAction } from '@/lib/actions/launch-gates';
import { cancelSupplementalInsuranceAction, recordIftaComplianceEventAction, updateRelocationTaskAction } from '@/lib/actions/supplemental';
import { createCorrectiveActionAction, createWorkflowInstanceAction, markNotificationReadAction, updateCorrectiveActionAction, updateGovernanceControlAction, updateRelatedPartyFinancingControlAction, updateWorkflowInstanceAction } from '@/lib/actions/governance';
import { authorMatrixArtifactAction } from '@/lib/actions/financing-elections';
import { buttonClass, Card, DataTable, Field, inputClass, Pill } from '@/components/ui/primitives';

function triStateValue(value: boolean | null) {
  return value === null ? 'unknown' : value ? 'true' : 'false';
}

function triStateText(value: boolean | null) {
  return value === null ? 'unknown' : value ? 'yes' : 'no';
}

export default async function CompliancePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('launch_gate.read');
  const sessionTokenHash = await getSessionTokenHash();
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const gatesResult = await db.query(`select id,code,name,status,evidence_requirements,required,updated_at from launch_gates order by code`);
    const configsResult = await db.query(`select version,status,effective_from,effective_to,config_hash,management_approved_at,legal_approval_reference,terms from business_config_versions order by created_at desc limit 10`);
    const configsCount = await db.query(`select count(*)::text as total from business_config_versions`);
    const parsedConfigsTotal = Number(configsCount.rows[0]?.total ?? 0);
    const ifta = await db.query(`select e.id,c.legal_name,e.status,e.effective_date::text,e.monthly_administration_charge_cents,e.monthly_servicing_cost_cents,e.legal_review_status,count(ev.id)::text event_count from ifta_service_enrollments e join contractors c on c.id=e.contractor_id and c.organization_id=e.organization_id left join ifta_compliance_events ev on ev.ifta_service_enrollment_id=e.id and ev.organization_id=e.organization_id where e.organization_id=$1 group by e.id,c.legal_name,e.status,e.effective_date,e.monthly_administration_charge_cents,e.monthly_servicing_cost_cents,e.legal_review_status,e.created_at order by e.created_at desc limit 20`, [context.organizationId]);
    const iftaCount = await db.query(`select count(*)::text as total from ifta_service_enrollments e where e.organization_id=$1`, [context.organizationId]);
    const parsedIftaTotal = Number(iftaCount.rows[0]?.total ?? 0);
    const iftaEvents = await db.query(`select c.legal_name,ev.event_type,ev.event_subtype,ev.period_year,ev.period_quarter,ev.due_date::text,ev.status,ev.government_pass_through_cents,ev.administration_revenue_cents,ev.servicing_cost_cents,ev.refund_cents from ifta_compliance_events ev join contractors c on c.id=ev.contractor_id and c.organization_id=ev.organization_id where ev.organization_id=$1 order by ev.due_date nulls last,ev.created_at desc limit 50`, [context.organizationId]);
    const iftaEventsCount = await db.query(`select count(*)::text as total from ifta_compliance_events ev where ev.organization_id=$1`, [context.organizationId]);
    const parsedIftaEventsTotal = Number(iftaEventsCount.rows[0]?.total ?? 0);
    const insurance = await db.query(`select e.id,c.legal_name,e.coverage_type,e.status,e.actual_monthly_premium_cents,e.contractor_monthly_charge_cents,e.gross_monthly_contribution_cents,e.net_monthly_contribution_cents,e.premium_rate_percent,e.servicing_cost_monthly_cents,e.markup_percent,e.compensation_model,e.participation_voluntary from supplemental_insurance_enrollments e join contractors c on c.id=e.contractor_id and c.organization_id=e.organization_id where e.organization_id=$1 order by e.created_at desc limit 30`, [context.organizationId]);
    const insuranceCount = await db.query(`select count(*)::text as total from supplemental_insurance_enrollments e where e.organization_id=$1`, [context.organizationId]);
    const parsedInsuranceTotal = Number(insuranceCount.rows[0]?.total ?? 0);
    const jurisdictions = await db.query(`select le.legal_name,ej.jurisdiction_type,ej.jurisdiction_code,ej.effective_from::text,ej.effective_to::text,ej.status,ej.notes from entity_jurisdiction_records ej join legal_entities le on le.id=ej.legal_entity_id and le.organization_id=ej.organization_id where ej.organization_id=$1 order by le.legal_name,jurisdiction_type,effective_from`, [context.organizationId]);
    const locations = await db.query(`select le.legal_name,l.location_type,l.state_code,l.city,l.effective_from::text,l.effective_to::text,l.status,l.notes from company_location_records l join legal_entities le on le.id=l.legal_entity_id and le.organization_id=l.organization_id where l.organization_id=$1 order by le.legal_name,l.location_type,l.effective_from`, [context.organizationId]);
    const relocation = await db.query(`select id,category,jurisdiction,title,status,required_evidence,blocks_activation from business_relocation_tasks where organization_id=$1 order by jurisdiction,category,title`, [context.organizationId]);
    const governanceControlRows = await db.query(`select g.id,g.control_type,g.title,g.applicable_requirement,g.implementation_status,g.verification_status,g.verification_date::text,g.review_deadline::text,g.outstanding_deficiency,g.corrective_action_summary,g.row_version,g.independent_approval_status,g.responsible_owner_user_id,g.responsible_role_code from governance_controls g order by g.control_type,g.title limit 100`);
    const governanceControlCount = await db.query(`select count(*)::text as total from governance_controls g`);
    const parsedGovernanceControlTotal = Number(governanceControlCount.rows[0]?.total ?? 0);
    const risks = await db.query(`select id,category,title,likelihood,impact,status,mitigation_summary,residual_risk,review_deadline::text from risk_register order by impact desc,category,title limit 50`);
    const risksCount = await db.query(`select count(*)::text as total from risk_register`);
    const parsedRisksTotal = Number(risksCount.rows[0]?.total ?? 0);
    const correctiveActions = await db.query(`select id,title,deficiency_description,corrective_plan,due_date::text,status,effectiveness_notes,row_version from corrective_actions order by created_at desc limit 50`);
    const correctiveActionsCount = await db.query(`select count(*)::text as total from corrective_actions`);
    const parsedCorrectiveActionsTotal = Number(correctiveActionsCount.rows[0]?.total ?? 0);
    const regulatoryChanges = await db.query(`select jurisdiction,topic,source_title,status,impact_assessment,review_deadline::text from regulatory_change_register order by created_at desc limit 30`);
    const regulatoryChangesCount = await db.query(`select count(*)::text as total from regulatory_change_register`);
    const parsedRegulatoryChangesTotal = Number(regulatoryChangesCount.rows[0]?.total ?? 0);
    const conflicts = await db.query(`select id,person_name,relationship_type,related_party,status,mitigation_controls,review_deadline::text,common_ownership,common_management,common_control,guarantee_or_credit_support,financial_support,family_proxy_nominee_relationship,decision_independence,ownership_percent::text,evidence_source,evidence_date::text,counsel_review_status,execution_blocking,evidence_document_id,row_version from conflict_of_interest_register order by created_at desc limit 30`);
    const conflictsCount = await db.query(`select count(*)::text as total from conflict_of_interest_register`);
    const parsedConflictsTotal = Number(conflictsCount.rows[0]?.total ?? 0);
    const workflowDefinitions = await db.query(`select id,code,name,workflow_domain,trigger_type,default_deadline_hours,requires_evidence from workflow_definitions where active=true order by workflow_domain,name`);
    const workflowInstanceRows = await db.query(`select wi.id,wd.name,wi.status,wi.trigger_description,wi.deadline_at::text,wi.escalation_level,wi.row_version,coalesce(c.legal_name,'organization-level') contractor_name,wi.owner_user_id,count(we.id)::text event_count from workflow_instances wi join workflow_definitions wd on wd.id=wi.workflow_definition_id and wd.organization_id=wi.organization_id left join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id left join workflow_events we on we.workflow_instance_id=wi.id and we.organization_id=wi.organization_id group by wi.id,wd.name,wi.status,wi.trigger_description,wi.deadline_at,wi.escalation_level,c.legal_name order by wi.opened_at desc limit 100`);
    const workflowInstancesCount = await db.query(`select count(*)::text as total from workflow_instances wi where wi.organization_id=$1`, [context.organizationId]);
    const parsedWorkflowInstancesTotal = Number(workflowInstancesCount.rows[0]?.total ?? 0);
    const ownerIds = [...new Set([
      ...governanceControlRows.rows.map((row) => row.responsible_owner_user_id),
      ...workflowInstanceRows.rows.map((row) => row.owner_user_id)
    ].filter((id): id is string => Boolean(id)))];
    const ownerProjection = await listIdentityUserProjection(db, {
      sessionTokenHash,
      organizationId: context.organizationId,
      userIds: ownerIds,
      activeMembersOnly: false,
      activeUsersOnly: false
    });
    const ownerNames = identityFullNameMap(ownerProjection);
    const governanceControls = {
      rows: governanceControlRows.rows.map(({ responsible_owner_user_id: ownerUserId, responsible_role_code: ownerRoleCode, ...row }) => ({
        ...row,
        owner: (ownerUserId ? ownerNames.get(ownerUserId) : null) ?? ownerRoleCode ?? 'unassigned'
      }))
    };
    const workflowInstances = {
      rows: workflowInstanceRows.rows.map(({ owner_user_id: ownerUserId, ...row }) => ({
        ...row,
        owner_name: (ownerUserId ? ownerNames.get(ownerUserId) : null) ?? 'unassigned'
      }))
    };
    const userProjection = await listIdentityUserProjection(db, {
      sessionTokenHash,
      organizationId: context.organizationId,
      activeMembersOnly: false,
      activeUsersOnly: false
    });
    const users = { rows: userProjection.map((row) => ({ id: row.user_id, full_name: row.full_name })) };
    const contractors = await db.query(`select id,legal_name from contractors order by legal_name limit 100`);
    const notifications = await db.query(`select id,severity,title,body,action_url,read_at::text,created_at::text from notifications where recipient_user_id=$1 order by created_at desc limit 30`, [context.session.userId]);
    const notificationsCount = await db.query(`select count(*)::text as total from notifications where recipient_user_id=$1`, [context.session.userId]);
    const parsedNotificationsTotal = Number(notificationsCount.rows[0]?.total ?? 0);
    const contractInstances = await db.query(`select ci.id,c.legal_name from contract_instances ci join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id order by ci.created_at desc limit 50`);
    const contractInstancesCount = await db.query(`select count(*)::text as total from contract_instances ci where ci.organization_id=$1`, [context.organizationId]);
    const parsedContractInstancesTotal = Number(contractInstancesCount.rows[0]?.total ?? 0);
    const matrixArtifacts = await db.query(`select ma.id,ma.contract_instance_id,ma.version,ma.counsel_review_status,ma.execution_blocking,ma.content_sha256,ma.created_at::text from transaction_related_party_matrix_artifacts ma order by ma.created_at desc limit 25`);
    const matrixArtifactsCount = await db.query(`select count(*)::text as total from transaction_related_party_matrix_artifacts ma`);
    const parsedMatrixArtifactsTotal = Number(matrixArtifactsCount.rows[0]?.total ?? 0);
    const approvalRef = typeof params.approval === 'string' && params.approval !== 'duplicate' && isUuidString(params.approval) ? params.approval : null;
    const approvalVerification = approvalRef
      ? await (async () => {
          const approvalRow = await db.query<{ id: string }>(
            `select id from launch_gate_approvals where id=$1 and organization_id=$2 limit 1`,
            [approvalRef, context.organizationId]
          );
          if (!approvalRow.rows[0]) return { state: 'missing' as const };
          const workflowRow = await db.query<{ id: string }>(
            `select id from workflow_events where organization_id=$1 and event_type='launch_gate_approval_submitted' and payload->>'approvalId' = $2 limit 1`,
            [context.organizationId, approvalRef]
          );
          return workflowRow.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
        })()
      : { state: 'none' as const };
    const supplementalKey = typeof params.supplemental === 'string' ? params.supplemental : null;
    const supplementalVerification = await (async () => {
      if (supplementalKey === 'ifta-event') {
        const ref = typeof params.iftaEventId === 'string' ? params.iftaEventId : null;
        if (!ref) return { state: 'lineage_incomplete' as const };
        if (!isUuidString(ref)) return { state: 'none' as const };
        const row = await db.query<{ id: string }>(`select id from ifta_compliance_events where id=$1 and organization_id=$2 limit 1`, [ref, context.organizationId]);
        return row.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
      }
      if (supplementalKey === 'insurance-cancelled') {
        const ref = typeof params.insuranceEnrollmentId === 'string' ? params.insuranceEnrollmentId : null;
        if (!ref) return { state: 'lineage_incomplete' as const };
        if (!isUuidString(ref)) return { state: 'none' as const };
        const row = await db.query<{ id: string }>(`select id from supplemental_insurance_enrollments where id=$1 and organization_id=$2 and status='cancelled' limit 1`, [ref, context.organizationId]);
        return row.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
      }
      if (supplementalKey === 'relocation-updated') {
        const ref = typeof params.relocationTaskId === 'string' ? params.relocationTaskId : null;
        if (!ref) return { state: 'lineage_incomplete' as const };
        if (!isUuidString(ref)) return { state: 'none' as const };
        const row = await db.query<{ id: string }>(`select id from business_relocation_tasks where id=$1 and organization_id=$2 and status='not_applicable' limit 1`, [ref, context.organizationId]);
        return row.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
      }
      return { state: 'none' as const };
    })();
    const governanceKey = typeof params.governance === 'string' ? params.governance : null;
    const governanceVerification = await (async () => {
      if (governanceKey === 'updated') {
        const ref = typeof params.controlId === 'string' ? params.controlId : null;
        if (!ref) return { state: 'lineage_incomplete' as const };
        if (!isUuidString(ref)) return { state: 'none' as const };
        const row = await db.query<{ id: string }>(`select id from governance_controls where id=$1 and organization_id=$2 limit 1`, [ref, context.organizationId]);
        return row.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
      }
      if (governanceKey === 'corrective-created' || governanceKey === 'corrective-updated') {
        const ref = typeof params.correctiveActionId === 'string' ? params.correctiveActionId : null;
        if (!ref) return { state: 'lineage_incomplete' as const };
        if (!isUuidString(ref)) return { state: 'none' as const };
        const row = await db.query<{ id: string }>(`select id from corrective_actions where id=$1 and organization_id=$2 limit 1`, [ref, context.organizationId]);
        return row.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
      }
      if (governanceKey === 'related-party-updated') {
        const ref = typeof params.conflictId === 'string' ? params.conflictId : null;
        if (!ref) return { state: 'lineage_incomplete' as const };
        if (!isUuidString(ref)) return { state: 'none' as const };
        const row = await db.query<{ id: string }>(`select id from conflict_of_interest_register where id=$1 and organization_id=$2 limit 1`, [ref, context.organizationId]);
        return row.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
      }
      return { state: 'none' as const };
    })();
    const workflowKey = typeof params.workflow === 'string' ? params.workflow : null;
    const workflowVerification = await (async () => {
      if (workflowKey === 'created' || workflowKey === 'updated') {
        const ref = typeof params.workflowInstanceId === 'string' ? params.workflowInstanceId : null;
        if (!ref) return { state: 'lineage_incomplete' as const };
        if (!isUuidString(ref)) return { state: 'none' as const };
        const row = await db.query<{ id: string }>(`select wi.id from workflow_instances wi join workflow_definitions wd on wd.id=wi.workflow_definition_id and wd.organization_id=wi.organization_id where wi.id=$1 and wi.organization_id=$2 limit 1`, [ref, context.organizationId]);
        return row.rows[0] ? { state: 'verified' as const } : { state: 'lineage_incomplete' as const };
      }
      return { state: 'none' as const };
    })();
    return { gates: gatesResult, configs: configsResult, ifta, iftaEvents, insurance, jurisdictions, locations, relocation, governanceControls, risks, correctiveActions, regulatoryChanges, conflicts, workflowDefinitions, workflowInstances, users, contractors, notifications, contractInstances, matrixArtifacts, approvalVerification, supplementalVerification, governanceVerification, workflowVerification, configsTotalCount: parsedConfigsTotal > 0 || configsResult.rows.length === 0 ? parsedConfigsTotal : undefined, iftaTotalCount: parsedIftaTotal > 0 || ifta.rows.length === 0 ? parsedIftaTotal : undefined, iftaEventsTotalCount: parsedIftaEventsTotal > 0 || iftaEvents.rows.length === 0 ? parsedIftaEventsTotal : undefined, insuranceTotalCount: parsedInsuranceTotal > 0 || insurance.rows.length === 0 ? parsedInsuranceTotal : undefined, governanceControlTotalCount: parsedGovernanceControlTotal > 0 || governanceControlRows.rows.length === 0 ? parsedGovernanceControlTotal : undefined, risksTotalCount: parsedRisksTotal > 0 || risks.rows.length === 0 ? parsedRisksTotal : undefined, correctiveActionsTotalCount: parsedCorrectiveActionsTotal > 0 || correctiveActions.rows.length === 0 ? parsedCorrectiveActionsTotal : undefined, regulatoryChangesTotalCount: parsedRegulatoryChangesTotal > 0 || regulatoryChanges.rows.length === 0 ? parsedRegulatoryChangesTotal : undefined, conflictsTotalCount: parsedConflictsTotal > 0 || conflicts.rows.length === 0 ? parsedConflictsTotal : undefined, workflowInstancesTotalCount: parsedWorkflowInstancesTotal > 0 || workflowInstanceRows.rows.length === 0 ? parsedWorkflowInstancesTotal : undefined, notificationsTotalCount: parsedNotificationsTotal > 0 || notifications.rows.length === 0 ? parsedNotificationsTotal : undefined, contractInstancesTotalCount: parsedContractInstancesTotal > 0 || contractInstances.rows.length === 0 ? parsedContractInstancesTotal : undefined, matrixArtifactsTotalCount: parsedMatrixArtifactsTotal > 0 || matrixArtifacts.rows.length === 0 ? parsedMatrixArtifactsTotal : undefined };
  });
  const { gates, configs, ifta, iftaEvents, insurance, jurisdictions, locations, relocation, governanceControls, risks, correctiveActions, regulatoryChanges, conflicts, workflowDefinitions, workflowInstances, users, contractors, notifications, contractInstances, matrixArtifacts, approvalVerification, supplementalVerification, governanceVerification, workflowVerification, configsTotalCount, iftaTotalCount, iftaEventsTotalCount, insuranceTotalCount, governanceControlTotalCount, risksTotalCount, correctiveActionsTotalCount, regulatoryChangesTotalCount, conflictsTotalCount, workflowInstancesTotalCount, notificationsTotalCount, contractInstancesTotalCount, matrixArtifactsTotalCount } = data;
  const cancellableInsuranceRows = insurance.rows.filter((row) => ['draft','insurer_counsel_licensing_review_required','approved_for_modeling','active_synthetic'].includes(row.status));
  const actionableRelocationRows = relocation.rows.filter((row) => row.status !== 'not_applicable');
  const supplementalErrorMessages: Record<string, string> = {
    'invalid-due-date': 'The IFTA due date is invalid.',
    'invalid-cancellation-date': 'The cancellation date is invalid.',
    'invalid-effective-date': 'The effective date is invalid.',
    'invalid-evidence-document': 'The evidence document reference is invalid for this organization.',
    'enrollment-not-found': 'The selected IFTA enrollment was not found.',
    'invalid-ifta-event-type': 'The selected IFTA event type is invalid.',
    'invalid-period-year': 'The period year is invalid.',
    'invalid-period-quarter': 'The period quarter is invalid.',
    'duplicate-ifta-event': 'A matching IFTA event already exists for that enrollment and period.',
    'insurance-not-found': 'The selected insurance enrollment was not found.',
    'insurance-already-final-or-missing': 'The insurance enrollment is missing or already in a final state.',
    'relocation-task-not-found': 'The selected relocation task was not found.',
    'relocation-not-used-illinois-permanent': 'Indiana relocation is not used because Illinois is permanent; only documented not-applicable status is allowed.',
    'relocation-task-already-final-or-missing': 'The relocation task is missing or already documented as not applicable.'
  };
  const governanceErrorMessages: Record<string, string> = {
    'control-not-found': 'The selected governance control was not found.',
    'invalid-review-deadline': 'The review deadline is invalid.',
    'verification-evidence-required': 'Verified control status requires an evidence document.',
    'invalid-control-version': 'The governance control version is invalid. Refresh and retry.',
    'stale-or-missing-control': 'The governance control is missing or was updated by someone else. Refresh and retry.',
    'invalid-corrective-due-date': 'The corrective action due date is invalid.',
    'risk-not-found': 'The selected risk was not found.',
    'corrective-not-found': 'The selected corrective action was not found.',
    'invalid-corrective-version': 'The corrective action version is invalid. Refresh and retry.',
    'corrective-evidence-required': 'Verified-effective corrective status requires an evidence document.',
    'stale-or-missing-corrective-action': 'The corrective action is missing or was updated by someone else. Refresh and retry.',
    'related-party-control-not-found': 'The selected related-party control was not found.',
    'invalid-related-party-version': 'The related-party control version is invalid. Refresh and retry.',
    'invalid-counsel-review-status': 'The counsel review status is invalid.',
    'invalid-related-party-evidence-date': 'The related-party evidence date is invalid.',
    'invalid-ownership-percent': 'The ownership percent is invalid.',
    'stale-or-missing-related-party-control': 'The related-party control is missing or was updated by someone else. Refresh and retry.',
    'complete-evidence-and-counsel-approval-required-before-unblocking': 'Unblocking requires complete evidence and counsel-approved controls.',
    'invalid-evidence-document': 'The evidence document reference is invalid for this organization.'
  };
  const workflowErrorMessages: Record<string, string> = {
    'definition-not-found': 'The selected workflow definition was not found.',
    'invalid-deadline': 'The workflow deadline is invalid.',
    'owner-not-found': 'The selected workflow owner was not found.',
    'not-found': 'The selected workflow instance was not found.',
    'invalid-workflow-version': 'The workflow version is invalid. Refresh and retry.',
    'invalid-escalation': 'The escalation level is invalid.',
    'evidence-required': 'Completing this workflow requires an evidence document.',
    'stale-or-missing-workflow': 'The workflow is missing or was updated by someone else. Refresh and retry.',
    'invalid-evidence-document': 'The evidence document reference is invalid for this organization.'
  };
  const supplementalErrorMessage = typeof params.supplemental_error === 'string' ? supplementalErrorMessages[params.supplemental_error] ?? null : null;
  const governanceErrorMessage = typeof params.governance_error === 'string' ? governanceErrorMessages[params.governance_error] ?? null : null;
  const workflowErrorMessage = typeof params.workflow_error === 'string' ? workflowErrorMessages[params.workflow_error] ?? null : null;
  return <div className="space-y-6">
    <div><Pill tone="red">Production consequential actions remain disabled</Pill><h1 className="mt-3 text-3xl font-bold">Compliance</h1>{supplementalVerification.state === 'verified' ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic supplemental control update recorded; no fee, coverage, relocation, or production activity was activated.</p> : null}{supplementalVerification.state === 'lineage_incomplete' ? <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Supplemental update record exists; verification incomplete -- treat as suspect.</p> : null}{supplementalErrorMessage ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900">Supplemental control validation failed: {supplementalErrorMessage} No production activity was activated.</p> : null}{governanceErrorMessage ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900">Governance validation failed: {governanceErrorMessage}</p> : null}{workflowErrorMessage ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900">Workflow validation failed: {workflowErrorMessage}</p> : null}{governanceVerification.state === 'verified' || workflowVerification.state === 'verified' ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic governance/workflow update recorded in audit history.</p> : null}{governanceVerification.state === 'lineage_incomplete' || workflowVerification.state === 'lineage_incomplete' ? <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Governance/workflow update record exists; verification incomplete -- treat as suspect.</p> : null}{approvalVerification.state === 'verified' ? <p className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900">Evidence-backed launch-gate approval recorded. Workflow and audit lineage were written once.</p> : null}{approvalVerification.state === 'lineage_incomplete' ? <p className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Approval record exists; workflow lineage verification incomplete -- treat as suspect.</p> : null}
    {params.approval === 'duplicate' ? <p className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Duplicate approval submission ignored; the original approval, workflow, and audit lineage already exist.</p> : null}
    {params.error === 'duplicate-launch-gate-approval' ? <p className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">Approval rejected because this approver already has an active approval identity for the gate. Use the governed correction/re-approval path rather than creating a second approval row.</p> : null}</div>
    <Card title="Launch gates"><DataTable headers={['Code', 'Gate', 'Status', 'Evidence required']} rows={gates.rows.map((row) => [row.code, row.name, <Pill key={row.id} tone={row.status === 'approved' ? 'green' : row.status === 'rejected' ? 'red' : 'amber'}>{row.status}</Pill>, row.evidence_requirements])} /></Card>
    <Card title="Submit evidence-backed launch-gate approval"><form action={submitLaunchGateApprovalAction} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2"><Field label="Launch gate"><select className={inputClass} aria-label="Launch gate" name="launchGateId">{gates.rows.filter((gate) => gate.code !== 'indiana_relocation_activation').map((gate) => <option key={gate.id} value={gate.id}>{gate.name}</option>)}</select></Field><Field label="Approval domain"><select className={inputClass} aria-label="Approval domain" name="domain"><option value="business">Business</option><option value="financial">Financial</option><option value="legal">Legal</option><option value="technical">Technical</option></select></Field></div>
      <div className="grid gap-4 md:grid-cols-2"><Field label="Evidence document ID"><input className={inputClass} aria-label="Evidence document ID" name="evidenceDocumentId" required /></Field><Field label="Artifact SHA-256"><input className={inputClass} aria-label="Artifact SHA-256 (optional)" name="artifactHash" placeholder="Optional document SHA-256 cross-check" /></Field></div>
      <Field label="Conditions"><input className={inputClass} aria-label="Approval conditions" name="conditions" placeholder="Leave blank for unqualified approval" /></Field>
      <button className={buttonClass} type="submit">Record approval</button>
      <p className="text-xs text-muted">This requires an uploaded organization evidence document and optionally verifies its SHA-256. It records evidence-backed approval only. It does not create financial transactions or activate production workflows. Backend and database constraints independently enforce gates.</p>
    </form></Card>
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="IFTA administration control status"><DataTable totalCount={iftaTotalCount} headers={['Contractor', 'Status', 'Monthly charge/cost', 'Events', 'Legal review']} rows={ifta.rows.length ? ifta.rows.map((row) => [row.legal_name, row.status, `${(Number(row.monthly_administration_charge_cents) / 100).toLocaleString(undefined, { style: 'currency', currency: 'USD' })} / ${(Number(row.monthly_servicing_cost_cents) / 100).toLocaleString(undefined, { style: 'currency', currency: 'USD' })}`, row.event_count, row.legal_review_status]) : [['No IFTA enrollments', 'insufficient data', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">Government taxes and fees remain pass-through items and are not carrier profit. Activation requires Truth-in-Leasing/state review, contractor disclosure, reconciliation, refund controls, and duplicate-charge review.</p></Card>
      <Card title="Optional supplemental insurance control status"><DataTable totalCount={insuranceTotalCount} headers={['Contractor', 'Coverage', 'Premium/charge/net', 'Rate/cost', 'Status']} rows={insurance.rows.length ? insurance.rows.map((row) => [row.legal_name, row.coverage_type, `$${(Number(row.actual_monthly_premium_cents) / 100).toFixed(2)} / $${(Number(row.contractor_monthly_charge_cents) / 100).toFixed(2)} / net $${(Number(row.net_monthly_contribution_cents) / 100).toFixed(2)}`, `${row.premium_rate_percent}% rate; service $${(Number(row.servicing_cost_monthly_cents) / 100).toFixed(2)}; markup ${row.markup_percent}%`, row.status]) : [['No supplemental insurance enrollments', 'insufficient data', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">No insurance charge, markup, commission, referral fee, or administration fee is active. Insurer, licensing, and counsel approval are required; contractor choice must be preserved where legally required.</p></Card>
      <Card title="Effective-dated entity jurisdiction records"><DataTable headers={['Entity', 'Jurisdiction', 'State', 'Effective', 'Status']} rows={jurisdictions.rows.length ? jurisdictions.rows.map((row) => [row.legal_name, row.jurisdiction_type, row.jurisdiction_code, `${row.effective_from}${row.effective_to ? ` – ${row.effective_to}` : ''}`, row.status]) : [['No jurisdiction records', 'insufficient data', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">Formation, operations, tax, IRP/IFTA base, insurance-rating, governing-law, and forum jurisdiction remain separately verifiable. Indiana relocation is not used because Illinois is permanent; rejected inactive Indiana rows never change applicable law or eligibility.</p></Card>
      <Card title="Effective-dated Illinois/Indiana location records"><DataTable headers={['Entity', 'Type', 'State/city', 'Effective', 'Status']} rows={locations.rows.length ? locations.rows.map((row) => [row.legal_name, row.location_type, `${row.state_code} / ${row.city}`, `${row.effective_from}${row.effective_to ? ` – ${row.effective_to}` : ''}`, row.status]) : [['No location records', 'insufficient data', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">Indiana relocation is NOT USED because Illinois is permanent under the owner decision. Indiana rows are rejected inactive controlled records, never placeholders for future activation. Historical Illinois records are preserved rather than globally overwritten.</p></Card>
      <Card title="Indiana relocation activation checklist (NOT USED)"><DataTable headers={['Jurisdiction', 'Category', 'Requirement', 'Status', 'Blocks activation']} rows={relocation.rows.length ? relocation.rows.map((row) => [row.jurisdiction, row.category, row.title, row.status, row.blocks_activation ? 'yes' : 'no']) : [['No relocation tasks', 'insufficient data', '—', '—', '—']]} /></Card>
      <Card title="IFTA deadlines, allocations, pass-throughs, and reconciliation"><DataTable totalCount={iftaEventsTotalCount} headers={['Contractor', 'Event', 'Period/due', 'Status', 'Government pass-through', 'Admin net']} rows={iftaEvents.rows.length ? iftaEvents.rows.map((row) => [row.legal_name, `${row.event_type}${row.event_subtype ? ` / ${row.event_subtype}` : ''}`, `${row.period_year ?? '—'}${row.period_quarter ? ` Q${row.period_quarter}` : ''}${row.due_date ? ` due ${row.due_date}` : ''}`, row.status, `$${(Number(row.government_pass_through_cents) / 100).toFixed(2)}`, `$${((Number(row.administration_revenue_cents) - Number(row.servicing_cost_cents) - Number(row.refund_cents)) / 100).toFixed(2)}`]) : [['No IFTA events', 'insufficient data', '—', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">Negative admin net can indicate servicing cost or refunds exceeding administration revenue. Government amounts remain excluded from carrier profit.</p></Card>
      <Card title="Record synthetic IFTA compliance event">
        <form action={recordIftaComplianceEventAction} className="grid gap-3 md:grid-cols-2">
          <Field label="IFTA enrollment"><select className={inputClass} aria-label="IFTA enrollment" name="iftaEnrollmentId">{ifta.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field>
          <Field label="Event type"><select className={inputClass} aria-label="Compliance event type" name="eventType">{['quarterly_return','mileage_fuel_reconciliation','annual_registration','registration_renewal','decal_replacement','additional_permit','refund','reconciliation'].map((value) => <option key={value} value={value}>{value}</option>)}</select></Field>
          <Field label="Subtype"><input className={inputClass} aria-label="Event subtype" name="eventSubtype" placeholder="Permit/decal subtype" /></Field>
          <Field label="Due date"><input className={inputClass} aria-label="Event due date" name="dueDate" type="date" /></Field>
          <Field label="Year"><input className={inputClass} aria-label="Period year" name="periodYear" inputMode="numeric" placeholder="2026" /></Field>
          <Field label="Quarter"><input className={inputClass} aria-label="Period quarter" name="periodQuarter" inputMode="numeric" min="1" max="4" /></Field>
          <Field label="Government pass-through cents"><input className={inputClass} aria-label="Government pass-through cents" name="governmentPassThroughCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Administration revenue cents"><input className={inputClass} aria-label="Administration revenue cents" name="administrationRevenueCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Servicing cost cents"><input className={inputClass} aria-label="Servicing cost cents" name="servicingCostCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Reconciliation notes"><input className={inputClass} aria-label="Reconciliation notes" name="reconciliationNotes" /></Field>
          <div className="md:col-span-2"><button className={buttonClass} type="submit">Record synthetic event</button><p className="mt-2 text-xs text-muted">Separate government pass-through amounts from commercial administration revenue. Duplicate event type/subtype/year/quarter rows are rejected.</p></div>
        </form>
      </Card>
      <Card title="Cancel supplemental insurance modeling enrollment">
        <form action={cancelSupplementalInsuranceAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Insurance enrollment"><select className={inputClass} aria-label="Insurance enrollment" name="insuranceEnrollmentId">{cancellableInsuranceRows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.coverage_type}</option>)}</select></Field>
          <Field label="Cancellation date"><input className={inputClass} aria-label="Cancellation date" name="cancellationDate" type="date" required /></Field>
          <Field label="Prorated refund cents"><input className={inputClass} aria-label="Cancellation refund cents" name="cancellationRefundCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Refund method"><input className={inputClass} aria-label="Prorated refund method" name="proratedRefundMethod" defaultValue="daily pro-rata subject to insurer and counsel approval" required /></Field>
          <div className="md:col-span-2">{cancellableInsuranceRows.length ? null : <p className="mb-2 text-xs text-muted">No cancellable supplemental insurance modeling enrollments are available.</p>}<button className={buttonClass} type="submit" disabled={!cancellableInsuranceRows.length}>Record modeling cancellation</button><p className="mt-2 text-xs text-muted">Records cancellation/refund accounting intent only; no coverage changes, insurer notices, or real refunds occur.</p></div>
        </form>
      </Card>
      <Card title="Update relocation checklist evidence status">
        <form action={updateRelocationTaskAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Task"><select className={inputClass} aria-label="Relocation task" name="relocationTaskId">{actionableRelocationRows.map((row) => <option key={row.id} value={row.id}>{row.jurisdiction} — {row.title}</option>)}</select></Field>
          <Field label="Status"><select className={inputClass} aria-label="Relocation evidence status" name="status"><option value="not_applicable">not_applicable</option></select></Field>
          <Field label="Evidence document ID"><input className={inputClass} aria-label="Evidence document ID" name="evidenceDocumentId" placeholder="Not accepted — relocation not used" /></Field>
          <Field label="Effective date"><input className={inputClass} aria-label="Effective date" name="effectiveDate" type="date" /></Field>
          <Field label="Notes"><input className={inputClass} aria-label="Completion notes" name="completionNotes" required /></Field>
          <div className="md:col-span-2">{actionableRelocationRows.length ? null : <p className="mb-2 text-xs text-muted">All relocation checklist tasks are already documented not_applicable; no checklist update is available.</p>}<button className={buttonClass} type="submit" disabled={!actionableRelocationRows.length}>Update checklist</button><p className="mt-2 text-xs text-muted">Indiana relocation is not used because Illinois is permanent. Checklist machinery is retained only to document not-applicable status; no relocation task may be reactivated or used as activation evidence.</p></div>
        </form>
      </Card>
    </div>
    <div id="governance-controls" className="grid gap-4 xl:grid-cols-2">
      <Card title="Legal compliance matrix and control register"><DataTable totalCount={governanceControlTotalCount} headers={['Control', 'Owner', 'Implementation', 'Verification', 'Deadline', 'Update']} rows={governanceControls.rows.length ? governanceControls.rows.map((row) => [
        `${row.title} — ${row.control_type}`, row.owner, row.implementation_status, `${row.verification_status}${row.outstanding_deficiency ? `; deficiency: ${row.outstanding_deficiency}` : ''}`, row.review_deadline ?? '—',
        <form key={row.id} action={updateGovernanceControlAction} className="grid min-w-72 gap-1 text-xs"><input type="hidden" name="controlId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} /><div className="flex gap-1"><select className="input-compact" name="implementationStatus" aria-label={`Implementation status for ${row.title}`} defaultValue={row.implementation_status}>{['not_started','documented_policy','software_implemented','operational_control','independently_verified','not_applicable'].map((value) => <option key={value} value={value}>{value}</option>)}</select><select className="input-compact" name="verificationStatus" aria-label={`Verification status for ${row.title}`} defaultValue={row.verification_status}>{['unverified','pending_evidence','verified','deficient','not_applicable'].map((value) => <option key={value} value={value}>{value}</option>)}</select></div><input className="input-compact" name="evidenceDocumentId" aria-label={`Evidence document ID for ${row.title}`} placeholder="Evidence document ID required for verified" /><input className="input-compact" name="reviewDeadline" type="date" aria-label={`Review deadline for ${row.title}`} defaultValue={row.review_deadline ?? '2027-03-31'} /><input className="input-compact" name="outstandingDeficiency" aria-label={`Outstanding deficiency for ${row.title}`} placeholder="Deficiency" defaultValue={row.outstanding_deficiency ?? ''} /><input className="input-compact" name="correctiveActionSummary" aria-label={`Corrective action for ${row.title}`} placeholder="Corrective action" defaultValue={row.corrective_action_summary ?? ''} /><button className="rounded bg-slate-800 px-2 py-1 text-white" type="submit">Save control</button></form>
      ]) : [['No governance controls', 'insufficient data', '—', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">Documented policy, implemented software, verified operational control and independent legal approval are separate states. Verified status requires evidence and never appears green merely because software exists.</p></Card>
      <Card title="Risk register"><DataTable totalCount={risksTotalCount} headers={['Risk', 'Category', 'Rating', 'Status', 'Mitigation/residual']} rows={risks.rows.length ? risks.rows.map((row) => [row.title, row.category, `${row.likelihood} likelihood / ${row.impact} impact`, row.status, `${row.mitigation_summary ?? '—'}; residual ${row.residual_risk ?? 'not assessed'}`]) : [['No risks', 'insufficient data', '—', '—', '—']]} /></Card>
      <Card title="Corrective actions"><DataTable totalCount={correctiveActionsTotalCount} headers={['Action', 'Due', 'Status', 'Update']} rows={correctiveActions.rows.length ? correctiveActions.rows.map((row) => [
        row.title, row.due_date ?? '—', row.status,
        <form key={row.id} action={updateCorrectiveActionAction} className="grid min-w-64 gap-1 text-xs"><input type="hidden" name="correctiveActionId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} /><select className="input-compact" aria-label="Corrective action status" name="status" defaultValue={row.status}>{['open','in_progress','ready_for_verification','verified_effective','closed','overdue'].map((value) => <option key={value} value={value}>{value}</option>)}</select><input className="input-compact" aria-label="Evidence document ID" name="evidenceDocumentId" placeholder="Evidence ID required for verified" /><input className="input-compact" aria-label="Effectiveness notes" name="effectivenessNotes" placeholder="Effectiveness notes" /><button className="rounded bg-slate-800 px-2 py-1 text-white" type="submit">Save</button></form>
      ]) : [['No corrective actions', '—', '—', '—']]} /><form action={createCorrectiveActionAction} className="mt-4 grid gap-2 md:grid-cols-2"><input className={inputClass} aria-label="Corrective action title" name="title" placeholder="Corrective action title" required /><input className={inputClass} aria-label="Corrective action due date" name="dueDate" type="date" required /><input className={inputClass} aria-label="Deficiency description" name="deficiencyDescription" placeholder="Deficiency" required /><input className={inputClass} aria-label="Corrective plan" name="correctivePlan" placeholder="Corrective plan" required /><select className={inputClass} aria-label="Linked governance control" name="governanceControlId"><option value="">No linked control</option>{governanceControls.rows.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}</select><select className={inputClass} aria-label="Linked risk" name="riskId"><option value="">No linked risk</option>{risks.rows.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}</select><button className={buttonClass} type="submit">Create corrective action</button></form></Card>
      <Card title="Regulatory change and conflict-of-interest registers"><DataTable headers={['Register', 'Item', 'Status', 'Review']} rows={[
        ...regulatoryChanges.rows.map((row) => [`${row.jurisdiction} regulatory`, `${row.topic}: ${row.source_title}`, row.status, row.review_deadline ?? '—']),
        ...conflicts.rows.map((row) => ['Conflict of interest', `${row.person_name} / ${row.related_party}: ${row.relationship_type}`, row.status, row.review_deadline ?? '—'])
      ]} /></Card>
      <Card title="Related-party financing control matrix" >
        <div id="related-party-controls"><DataTable totalCount={conflictsTotalCount} headers={['Person / related party', 'Ownership/control facts', 'Support and independence facts', 'Counsel / execution status']} rows={conflicts.rows.length ? conflicts.rows.map((row) => [
          `${row.person_name} / ${row.related_party}`,
          `common ownership ${triStateText(row.common_ownership)}; management ${triStateText(row.common_management)}; control ${triStateText(row.common_control)}; ownership ${row.ownership_percent ?? 'unknown'}%`,
          `guarantees ${triStateText(row.guarantee_or_credit_support)}; financial support ${triStateText(row.financial_support)}; family/proxy/nominee ${triStateText(row.family_proxy_nominee_relationship)}; decision independence ${triStateText(row.decision_independence)}`,
          `${row.counsel_review_status}; execution ${row.execution_blocking ? 'blocked' : 'unblocked with evidence'}; evidence ${row.evidence_source ?? 'missing'} ${row.evidence_date ?? ''}`
        ]) : [['No related-party entries', 'insufficient data', '—', '—']]} /></div>
        <div className="mt-4 space-y-4">{conflicts.rows.map((row) => <form key={row.id} action={updateRelatedPartyFinancingControlAction} className="rounded-lg border border-border p-3">
          <input type="hidden" name="conflictId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} />
          <div className="mb-2 text-sm font-semibold">{row.person_name} / {row.related_party}</div>
          <div className="grid gap-2 md:grid-cols-4">
            {([
              ['commonOwnership','Common ownership',row.common_ownership],['commonManagement','Common management',row.common_management],['commonControl','Common control',row.common_control],['guaranteeOrCreditSupport','Guarantee/credit support',row.guarantee_or_credit_support],['financialSupport','Financial support',row.financial_support],['familyProxyNomineeRelationship','Family/proxy/nominee',row.family_proxy_nominee_relationship],['decisionIndependence','Decision independence',row.decision_independence]
            ] as const).map(([name,label,value]) => <label key={name} className="text-xs font-medium">{label}<select className={`${inputClass} mt-1`} name={name} defaultValue={triStateValue(value)}><option value="unknown">unknown</option><option value="true">yes</option><option value="false">no</option></select></label>)}
            <label className="text-xs font-medium">Ownership percent<input className={`${inputClass} mt-1`} name="ownershipPercent" type="number" step="0.01" min="0" max="100" defaultValue={row.ownership_percent ?? ''} /></label>
            <label className="text-xs font-medium">Evidence source<input className={`${inputClass} mt-1`} name="evidenceSource" defaultValue={row.evidence_source ?? ''} placeholder="corporate records / counsel matrix" /></label>
            <label className="text-xs font-medium">Evidence date<input className={`${inputClass} mt-1`} name="evidenceDate" type="date" defaultValue={row.evidence_date ?? ''} /></label>
            <label className="text-xs font-medium">Evidence document ID<input className={`${inputClass} mt-1`} name="evidenceDocumentId" defaultValue={row.evidence_document_id ?? ''} /></label>
            <label className="text-xs font-medium">Counsel review<select className={`${inputClass} mt-1`} name="counselReviewStatus" defaultValue={row.counsel_review_status}>{['unreviewed','under_review','approved_with_controls','rejected'].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
            <label className="text-xs font-medium">Execution status<select className={`${inputClass} mt-1`} name="executionBlocking" defaultValue={row.execution_blocking ? 'true' : 'false'}><option value="true">blocked</option><option value="false">unblocked only with complete evidence/counsel approval</option></select></label>
          </div>
          <label className="mt-2 block text-xs font-medium">Mitigation and conflict controls<textarea className={`${inputClass} mt-1 min-h-16`} name="mitigationControls" defaultValue={row.mitigation_controls ?? ''} /></label>
          <button className={`${buttonClass} mt-3`} type="submit">Save control matrix</button>
        </form>)}</div>
        <p className="mt-3 text-xs text-muted">Unknown facts remain execution-blocking. Equipment Group LLC is never treated as independent merely because it is a separate LLC or Indiana entity; unblock requires complete evidence, an evidence document, and counsel-approved controls.</p>
      </Card>
    </div>
    <div id="workflows" className="grid gap-4 xl:grid-cols-2">
      <Card title="Shared workflow instances"><DataTable totalCount={workflowInstancesTotalCount} headers={['Workflow', 'Owner/subject', 'Status', 'Deadline', 'Escalation', 'Update']} rows={workflowInstances.rows.length ? workflowInstances.rows.map((row) => [
        `${row.name}: ${row.trigger_description}`, `${row.owner_name} / ${row.contractor_name}`, `${row.status}; events ${row.event_count}`, row.deadline_at ?? '—', row.escalation_level,
        <form key={row.id} action={updateWorkflowInstanceAction} className="grid min-w-64 gap-1 text-xs"><input type="hidden" name="workflowInstanceId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} /><div className="flex gap-1"><select className="input-compact" aria-label="Workflow status" name="status" defaultValue={row.status}>{['open','in_progress','blocked','completed','cancelled'].map((value) => <option key={value} value={value}>{value}</option>)}</select><input className="w-14 input-compact" aria-label="Escalation level" name="escalationLevel" inputMode="numeric" defaultValue={row.escalation_level} /></div><input className="input-compact" aria-label="Evidence document ID" name="evidenceDocumentId" placeholder="Evidence ID required for completion" /><input className="input-compact" aria-label="Audit note" name="eventNotes" placeholder="Audit note" required /><button className="rounded bg-slate-800 px-2 py-1 text-white" type="submit">Save</button></form>
      ]) : [['No workflows', 'insufficient data', '—', '—', '—', '—']]} /></Card>
      <Card title="Create synthetic workflow"><form action={createWorkflowInstanceAction} className="grid gap-3 md:grid-cols-2"><Field label="Workflow"><select className={inputClass} aria-label="Workflow definition" name="workflowDefinitionId">{workflowDefinitions.rows.map((row) => <option key={row.id} value={row.id}>{row.name} — {row.workflow_domain}</option>)}</select></Field><Field label="Owner"><select className={inputClass} aria-label="Workflow owner" name="ownerUserId">{users.rows.map((row) => <option key={row.id} value={row.id}>{row.full_name}</option>)}</select></Field><Field label="Contractor"><select className={inputClass} aria-label="Contractor" name="contractorId"><option value="">Organization-level</option>{contractors.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field><Field label="Deadline"><input className={inputClass} aria-label="Workflow deadline" name="deadlineAt" type="datetime-local" /></Field><Field label="Trigger"><input className={inputClass} aria-label="Trigger description" name="triggerDescription" required /></Field><Field label="Evidence document ID"><input className={inputClass} aria-label="Evidence document ID" name="evidenceDocumentId" /></Field><div className="md:col-span-2"><button className={buttonClass} type="submit">Create workflow</button><p className="mt-2 text-xs text-muted">Workflows carry owner, trigger, deadline, evidence, escalation and immutable event history. They do not automate punitive contractor decisions.</p></div></form></Card>
      <Card title="In-app notification center"><DataTable totalCount={notificationsTotalCount} headers={['Severity', 'Notification', 'Created', 'Read', 'Action']} rows={notifications.rows.length ? notifications.rows.map((row) => [row.severity, `${row.title}: ${row.body}`, row.created_at, row.read_at ?? 'unread', row.read_at ? '—' : <form key={row.id} action={markNotificationReadAction}><input type="hidden" name="notificationId" value={row.id} /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Mark read</button></form>]) : [['info', 'No notifications', '—', '—', '—']]} /><p className="mt-3 text-xs text-muted">In-app notifications are real database-backed records. Email/SMS/push adapters are not configured and production external delivery is not claimed.</p></Card>
      <Card title="Workflow definitions"><DataTable headers={['Workflow', 'Domain', 'Trigger', 'Deadline hours', 'Evidence']} rows={workflowDefinitions.rows.map((row) => [row.name, row.workflow_domain, row.trigger_type, row.default_deadline_hours ?? '—', row.requires_evidence ? 'required' : 'optional'])} /></Card>
    </div>
    <div id="related-party-controls">
      <Card title="Transaction related-party matrix artifacts" subtitle="H0-R5 versioned matrix capture: rows carry verified facts only with evidence source/date/reference and counsel review status. Unknown facts are representable but execution-blocking; generation refuses contracts whose matrix is execution-blocking.">
        {(params.matrix_error === 'contract-not-found' || params.matrix_error === 'rows-json-invalid' || params.matrix_error === 'matrix-row-invalid') ? <p className="mb-3 rounded-xl border border-danger/30 bg-danger/10 p-2 text-sm" role="alert">Matrix artifact not recorded ({params.matrix_error === 'contract-not-found' ? 'contract instance not found' : params.matrix_error === 'rows-json-invalid' ? 'matrix rows JSON invalid' : 'matrix row content rejected by validation'}). No artifact row was written.</p> : null}
        {params.matrix === 'authored' ? <p className="mb-3 rounded-xl border border-emerald-300 bg-emerald-50 p-2 text-sm text-emerald-900">Matrix artifact recorded as an immutable, hash-chained version.</p> : null}
        <DataTable totalCount={matrixArtifactsTotalCount} headers={['Artifact', 'Version', 'Counsel review', 'Execution blocking', 'Hash', 'Created']} rows={matrixArtifacts.rows.length ? matrixArtifacts.rows.map((row) => [
          <code key={row.id} className="text-xs">{String(row.id).slice(0, 8)}…</code>, String(row.version), row.counsel_review_status, row.execution_blocking ? <Pill key={row.id} tone="red">execution-blocking</Pill> : <Pill key={row.id} tone="green">unblocked</Pill>, <code key={`${row.id}-h`} className="text-xs">{String(row.content_sha256).slice(0, 16)}…</code>, String(row.created_at).slice(0, 10)
        ]) : [['No matrix artifacts', 'insufficient data', '—', '—', '—', '—']]} />
        <form action={authorMatrixArtifactAction} className="mt-4 grid gap-3 rounded-xl border border-border bg-panel/40 p-3">
          <Field label="Contract instance"><select className={inputClass} aria-label="Contract instance" name="contractInstanceId" required>{contractInstances.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {String(row.id).slice(0, 8)}…</option>)}</select></Field>
          <Field label="Matrix rows JSON"><textarea className={`${inputClass} min-h-32 font-mono text-xs`} aria-label="Matrix rows JSON" name="rowsJson" required placeholder={'[{"partyName":"Truck Provider LLC","role":"carrier","entityType":"llc","commonOwnership":{"value":"unknown"},"commonManagement":{"value":"unknown"},"commonControl":{"value":"unknown"},"guaranteeOrCreditSupport":{"value":"unknown"},"financialSupport":{"value":"unknown"},"familyProxyNomineeRelationship":{"value":"unknown"},"decisionIndependence":{"value":"unknown"},"evidence":{"source":"corporate records","date":"2026-12-21","reference":"matrix-intake-1"},"counselReviewStatus":"unreviewed"}]'} /></Field>
          <div><button className={buttonClass} type="submit">Author matrix artifact version</button><p className="mt-2 text-xs text-muted">Each submission creates a new immutable version with canonical content hash. Values use basis points for ownership percent and tri-state evidence for overlap facts.</p></div>
        </form>
      </Card>
    </div>
    <Card title="Business configuration versions"><DataTable totalCount={configsTotalCount} headers={['Version', 'Status', 'Effective', 'Hash', 'Management approval', 'Legal approval reference']} rows={configs.rows.map((row) => [row.version, row.status, `${row.effective_from} to ${row.effective_to ?? 'open'}`, <code key={row.version} className="text-xs">{String(row.config_hash).slice(0, 16)}…</code>, row.management_approved_at ? 'recorded' : 'not recorded', row.legal_approval_reference ?? 'not recorded'])} /></Card>
    <Card title="Approved management selections recorded in configuration"><pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100" tabIndex={0} aria-label="Approved management selections recorded in configuration">{JSON.stringify(configs.rows[0]?.terms ?? {}, null, 2)}</pre><p className="mt-3 text-xs text-muted">These are management-approved modeling inputs subject to counsel/accounting approval. They are not executable legal terms until required approvals are recorded.</p></Card>
  </div>;
}
