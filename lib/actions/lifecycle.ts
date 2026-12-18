'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { requireWritableContractorStatus } from '@/lib/contractor-write-gate';
import { postPurchaseCreditResolution } from '@/lib/lifecycle/purchase-credit';
import { allocateLevelPayment, requiredLevelPaymentCount } from '@/lib/lifecycle';
import { postEquipmentFinancingOriginationJournal } from '@/lib/finance/equipment-group-accounting';
import { isIsoDateString, MAX_PURCHASE_PAYMENT_CENTS, recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';
import { validateContractTransactionPayload, type ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { loadActiveCanonicalTransactionArtifacts } from '@/lib/contracts/canonical-artifact-store';
import { generateLifecycleTriggeredDocumentsForContractor } from '@/lib/contracts/generation';

const uuid = z.string().uuid();

export async function submitContractorApplicationAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  if (String(formData.get('organizationId') ?? '') !== context.organizationId) redirect('/contractors?error=organization-changed');
  const rawApplication = Object.fromEntries(formData);
  if (rawApplication.programInterest === '') delete rawApplication.programInterest;
  if (rawApplication.email === '') delete rawApplication.email;
  if (rawApplication.yearsExperience === '') delete rawApplication.yearsExperience;
  const applicationSchema = z.object({
    legalName: z.string().min(2).max(200), email: z.string().email().optional(), phone: z.string().max(50).optional(),
    businessEntityType: z.string().max(80).optional(), dotNumber: z.string().max(30).optional(), mcNumber: z.string().max(30).optional(),
    yearsExperience: z.coerce.number().min(0).max(80).optional(), programInterest: z.enum(['A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE']).optional(),
    disclosureNotes: z.string().max(3000).optional(),
    submissionKey: z.string().min(16).max(128).regex(/^[A-Za-z0-9_-]+$/)
  });
  const applicationResult = applicationSchema.safeParse(rawApplication);
  if (!applicationResult.success) redirect('/contractors?error=invalid-application');
  const parsed = applicationResult.data;
  const submissionHash = objectHash({
    legalName: parsed.legalName,
    email: parsed.email ?? null,
    phone: parsed.phone ?? null,
    businessEntityType: parsed.businessEntityType ?? null,
    dotNumber: parsed.dotNumber ?? null,
    mcNumber: parsed.mcNumber ?? null,
    yearsExperience: parsed.yearsExperience ?? null,
    programInterest: parsed.programInterest ?? null,
    disclosureNotes: parsed.disclosureNotes ?? null
  });
  const outcome = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`select pg_advisory_xact_lock(hashtextextended($1,0))`, [`contractor-application-submit:${context.organizationId}`]);
    const existing = await db.query<{ id: string; contractor_id: string; submission_hash: string | null }>(
      `select id,contractor_id,submission_hash from contractor_applications where organization_id=$1 and submission_key=$2`,
      [context.organizationId, parsed.submissionKey]
    );
    if (existing.rows[0]) {
      return existing.rows[0].submission_hash === submissionHash
        ? { kind: 'duplicate' as const, applicationId: existing.rows[0].id, contractorId: existing.rows[0].contractor_id }
        : { kind: 'conflict' as const, applicationId: existing.rows[0].id, contractorId: existing.rows[0].contractor_id };
    }
    const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,email,phone,status,synthetic) values($1,$2,$3,$4,'prospect',true) returning id`, [context.organizationId, parsed.legalName, parsed.email || null, parsed.phone || null]);
    const contractorId = contractor.rows[0]!.id;
    const nextNumber = await db.query<{ next_number: string }>(
      `select (coalesce(max(substring(application_number from '^SYN-APP-([0-9]+)$')::bigint),0)+1)::text next_number from contractor_applications where organization_id=$1`,
      [context.organizationId]
    );
    const application = await db.query<{ id: string }>(
      `insert into contractor_applications(organization_id,contractor_id,application_number,status,business_entity_type,dot_number,mc_number,years_experience,program_interest,agreement_selection,financial_disclosure,synthetic,submission_key,submission_hash)
       values($1,$2,$3,'submitted',$4,$5,$6,$7,$8,$8,$9,true,$10,$11) returning id`,
      [context.organizationId, contractorId, `SYN-APP-${nextNumber.rows[0]!.next_number.padStart(4, '0')}`, parsed.businessEntityType || null, parsed.dotNumber || null, parsed.mcNumber || null, parsed.yearsExperience ?? null, parsed.programInterest ?? null, JSON.stringify({ disclosureNotes: parsed.disclosureNotes || '', synthetic: true }), parsed.submissionKey, submissionHash]
    );
    await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'application_submitted',$4)`, [context.organizationId, contractorId, context.session.userId, JSON.stringify({ applicationId: application.rows[0]!.id })]);
    return { kind: 'created' as const, applicationId: application.rows[0]!.id, contractorId };
  });
  if (outcome.kind === 'conflict') redirect('/contractors?error=application-idempotency-conflict');
  if (outcome.kind === 'created') {
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contractor.application_submitted', entityType: 'contractor_application', entityId: outcome.applicationId, afterHash: submissionHash });
  }
  redirect(outcome.kind === 'duplicate' ? '/contractors?duplicate=application' : '/contractors');
}

export async function reviewContractorApplicationAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  const parsed = z.object({ applicationId: uuid, decision: z.enum(['qualified','rejected','approved','onboarding']), notes: z.string().max(2000).optional() }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const current = await db.query<{ id: string; contractor_id: string; status: string; reviewed_by: string | null; decision_notes: string | null }>(
      `select id,contractor_id,status,reviewed_by,decision_notes from contractor_applications where organization_id=$1 and id=$2 for update`,
      [context.organizationId, parsed.applicationId]
    );
    const row = current.rows[0];
    if (!row?.contractor_id) throw new Error('application not found');
    const exactRetry = row.status === parsed.decision && row.reviewed_by === context.session.userId && row.decision_notes === (parsed.notes || null);
    if (exactRetry) return;
    const allowedTransitions: Record<string, string[]> = {
      submitted: ['qualified', 'rejected', 'approved', 'onboarding'],
      under_review: ['qualified', 'rejected', 'approved', 'onboarding'],
      qualified: ['approved', 'onboarding'],
      approved: ['onboarding'],
      onboarding: [],
      rejected: [],
      withdrawn: []
    };
    if (!allowedTransitions[row.status]?.includes(parsed.decision)) redirect('/contractors?error=invalid-application-transition');
    const app = await db.query<{ id: string }>(
      `update contractor_applications set status=$3,reviewed_by=$4,reviewed_at=now(),decision_notes=$5 where organization_id=$1 and id=$2 and status=$6 returning id`,
      [context.organizationId, parsed.applicationId, parsed.decision, context.session.userId, parsed.notes || null, row.status]
    );
    if (!app.rows[0]) redirect('/contractors?error=invalid-application-transition');
    if (parsed.decision === 'approved' || parsed.decision === 'onboarding') {
      await db.query(
        `update contractors set status='onboarding',onboarding_started_at=coalesce(onboarding_started_at,now()),updated_at=case when status is distinct from 'onboarding' then now() else updated_at end
         where organization_id=$1 and id=$2 and status in ('prospect','onboarding')`,
        [context.organizationId, row.contractor_id]
      );
      const tasks = [
        ['insurance', 'Collect and verify insurance records'],
        ['registration', 'Collect registration/authority records'],
        ['financial_disclosure', 'Review financial disclosures'],
        ['agreement_selection', 'Confirm agreement and program selection'],
        ['equipment_assignment', 'Complete tractor/trailer assignment'],
        ['contract_preparation', 'Prepare counsel-controlled contract package']
      ];
      for (const [type, title] of tasks) {
        await db.query(`insert into contractor_onboarding_tasks(organization_id,contractor_id,contractor_application_id,task_type,title,status) values($1,$2,$3,$4,$5,'open') on conflict do nothing`, [context.organizationId, row.contractor_id, row.id, type, title]);
      }
    }
    await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,$4,$5)`, [context.organizationId, row.contractor_id, context.session.userId, `application_${parsed.decision}`, JSON.stringify({ applicationId: row.id, notes: parsed.notes || null })]);
    await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: `contractor.application_${parsed.decision}`, entityType: 'contractor_application', entityId: row.id }, db);
  });
  redirect('/contractors');
}

export async function completeOnboardingTaskAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  const parsed = z.object({ taskId: uuid, notes: z.string().max(1000).optional() }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ contractor_id: string }>(`update contractor_onboarding_tasks set status='completed',completed_by=$3,completed_at=now(),notes=coalesce($4,notes) where organization_id=$1 and id=$2 returning contractor_id`, [context.organizationId, parsed.taskId, context.session.userId, parsed.notes || null]);
    if (!result.rows[0]) throw new Error('task not found');
    await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'onboarding_task_completed',$4)`, [context.organizationId, result.rows[0].contractor_id, context.session.userId, JSON.stringify({ taskId: parsed.taskId })]);
  });
  redirect('/contractors');
}

export async function upsertComplianceRecordAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  const parsed = z.object({ contractorId: uuid, recordType: z.enum(['insurance','registration','operating_authority','financial_disclosure','tax_form','safety_qualification']), identifier: z.string().max(120).optional(), effectiveDate: z.string().optional(), expirationDate: z.string().optional(), notes: z.string().max(1000).optional() }).parse(Object.fromEntries(formData));
  if ((parsed.effectiveDate && !isIsoDateString(parsed.effectiveDate)) || (parsed.expirationDate && !isIsoDateString(parsed.expirationDate)) || (parsed.effectiveDate && parsed.expirationDate && parsed.expirationDate < parsed.effectiveDate)) redirect('/contractors?error=invalid-compliance-dates');
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractor = await db.query(`select 1 from contractors where id=$1 and organization_id=$2`, [parsed.contractorId, context.organizationId]);
    if (!contractor.rows[0]) redirect('/contractors?error=contractor-not-found');
    return db.query<{ id: string }>(
    `insert into contractor_compliance_records(organization_id,contractor_id,record_type,status,identifier,effective_date,expiration_date,notes,synthetic)
     values($1,$2,$3,'submitted',$4,nullif($5,'')::date,nullif($6,'')::date,$7,true) returning id`,
    [context.organizationId, parsed.contractorId, parsed.recordType, parsed.identifier || null, parsed.effectiveDate || '', parsed.expirationDate || '', parsed.notes || null]
    );
  });
  await auditLog({ organizationId: context.organizationId, contractorId: parsed.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'contractor.compliance_record_created', entityType: 'contractor_compliance_record', entityId: result.rows[0]!.id });
  redirect('/contractors');
}

export async function verifyComplianceRecordAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  const id = uuid.parse(formData.get('recordId'));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ contractor_id: string }>(`update contractor_compliance_records set status='verified',verified_by=$3,verified_at=now(),updated_at=now() where organization_id=$1 and id=$2 returning contractor_id`, [context.organizationId, id, context.session.userId]);
    if (result.rows[0]) await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'compliance_record_verified',$4)`, [context.organizationId, result.rows[0].contractor_id, context.session.userId, JSON.stringify({ recordId: id })]);
  });
  redirect('/contractors');
}

export async function activateSyntheticContractorAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  const contractorId = uuid.parse(formData.get('contractorId'));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const incomplete = await db.query<{ count: string }>(`select count(*)::text count from contractor_onboarding_tasks where organization_id=$1 and contractor_id=$2 and status not in ('completed','not_applicable')`, [context.organizationId, contractorId]);
    if (Number(incomplete.rows[0]!.count) > 0) throw new Error('onboarding tasks remain incomplete');
    await db.query(`update contractors set status='active',activated_at=now(),updated_at=now() where organization_id=$1 and id=$2 and synthetic=true`, [context.organizationId, contractorId]);
    await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'synthetic_operational_activation','{}')`, [context.organizationId, contractorId, context.session.userId]);
    await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'contractor.synthetic_activation', entityType: 'contractor', entityId: contractorId }, db);
  });
  redirect('/contractors');
}


export async function recordContractorLifecycleTransitionAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  const parsed = z.object({
    contractorId: uuid,
    transition: z.enum(['voluntary_termination','default_review','default_cured','successful_completion','post_title_retention']),
    notes: z.string().min(5).max(2000)
  }).parse(Object.fromEntries(formData));
  const allowedSourceStates: Record<typeof parsed.transition, string[]> = {
    voluntary_termination: ['prospect', 'onboarding', 'active', 'suspended'],
    default_review: ['active'],
    default_cured: ['suspended'],
    successful_completion: ['active'],
    post_title_retention: ['completed']
  };
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const current = await db.query<{ status: string }>(`select status from contractors where organization_id=$1 and id=$2 and synthetic=true`, [context.organizationId, parsed.contractorId]);
    const sourceStatus = current.rows[0]?.status;
    if (!sourceStatus || !allowedSourceStates[parsed.transition].includes(sourceStatus)) redirect('/contractors?error=invalid-lifecycle-transition');
    let nextStatus: string | null = null;
    if (parsed.transition === 'voluntary_termination') nextStatus = 'terminated';
    if (parsed.transition === 'default_review') nextStatus = 'suspended';
    if (parsed.transition === 'default_cured') nextStatus = 'active';
    if (parsed.transition === 'successful_completion') nextStatus = 'completed';
    if (parsed.transition === 'post_title_retention') {
      const transferred = await db.query<{ count: string }>(
        `select count(*)::text count from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
         where ps.organization_id=$1 and ci.contractor_id=$2 and ps.title_transfer_status='transferred'`,
        [context.organizationId, parsed.contractorId]
      );
      if (Number(transferred.rows[0]!.count) === 0) redirect('/contractors?error=invalid-lifecycle-transition');
      nextStatus = 'post_title_retention';
    }
    const transitioned = await db.query<{ id: string }>(
      `update contractors set status=$3,terminated_at=case when $3='terminated' then coalesce(terminated_at,now()) else terminated_at end,updated_at=now()
       where organization_id=$1 and id=$2 and synthetic=true and status=$4 returning id`,
      [context.organizationId, parsed.contractorId, nextStatus, sourceStatus]
    );
    if (!transitioned.rows[0]) redirect('/contractors?error=invalid-lifecycle-transition');
    if (parsed.transition === 'voluntary_termination') {
      await db.query(`update equipment_assignments set status='ended',ended_at=coalesce(ended_at,now()) where organization_id=$1 and contractor_id=$2 and status='active'`, [context.organizationId, parsed.contractorId]);
    }
    await db.query(
      `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,$4,$5)`,
      [context.organizationId, parsed.contractorId, context.session.userId, parsed.transition, JSON.stringify({ notes: parsed.notes, manualReviewRequired: true })]
    );
    const lifecycleDocumentGeneration = await generateLifecycleTriggeredDocumentsForContractor(db, { organizationId: context.organizationId, contractorId: parsed.contractorId, userId: context.session.userId });
    await auditLog({ organizationId: context.organizationId, contractorId: parsed.contractorId, actorUserId: context.session.userId, actorType: 'management', action: `contractor.${parsed.transition}`, entityType: 'contractor', entityId: parsed.contractorId, afterHash: objectHash({ ...parsed, lifecycleDocumentGeneration }) }, db);
  });
  redirect('/contractors');
}

export async function updateEquipmentDetailsAction(formData: FormData) {
  const context = await requirePermission('equipment.write');
  const parsed = z.object({ equipmentId: uuid, acquisitionDate: z.string().optional(), acquisitionCostCents: z.coerce.number().int().min(0).optional(), financingSource: z.string().max(160).optional(), mileage: z.coerce.number().min(0).optional(), conditionStatus: z.enum(['unknown','serviceable','inspection_required','out_of_service','damaged','disposed']), warrantyExpiration: z.string().optional(), titleStatus: z.enum(['not_in_process','held_by_lessor','documentation_pending','lien_release_pending','transfer_ready','transferred','title_issue']) }).parse(Object.fromEntries(formData));
  if ((parsed.acquisitionDate && !isIsoDateString(parsed.acquisitionDate)) || (parsed.warrantyExpiration && !isIsoDateString(parsed.warrantyExpiration))) redirect('/equipment?error=invalid-equipment-dates');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`update equipment_units set acquisition_date=nullif($3,'')::date,acquisition_cost_cents=$4,financing_source=$5,mileage=$6,condition_status=$7,warranty_expiration=nullif($8,'')::date,title_status=$9,updated_at=now() where organization_id=$1 and id=$2`, [context.organizationId, parsed.equipmentId, parsed.acquisitionDate || '', parsed.acquisitionCostCents ?? null, parsed.financingSource || null, parsed.mileage ?? null, parsed.conditionStatus, parsed.warrantyExpiration || '', parsed.titleStatus]);
    await db.query(`insert into equipment_history_events(organization_id,equipment_unit_id,actor_user_id,event_type,mileage,cost_cents,condition_status,payload,synthetic) values($1,$2,$3,'acquisition',$4,$5,$6,$7,true)`, [context.organizationId, parsed.equipmentId, context.session.userId, parsed.mileage ?? null, parsed.acquisitionCostCents ?? null, parsed.conditionStatus, JSON.stringify({ financingSource: parsed.financingSource || null, titleStatus: parsed.titleStatus })]);
  });
  redirect('/equipment');
}

export async function addEquipmentHistoryEventAction(formData: FormData) {
  const context = await requirePermission('equipment.maintenance.write');
  const rawEvent = Object.fromEntries(formData);
  for (const key of ['mileage','costCents','valuationCents','conditionStatus','notes']) if (rawEvent[key] === '') delete rawEvent[key];
  const eventSchema = z.object({ equipmentId: uuid, eventType: z.enum(['valuation','mileage','condition','inspection','maintenance','tire','warranty','downtime','utilization','lease','payment','repossession','return','reconditioning','remarketing','disposition','title','cargo_claim','property_damage_claim','periodic_pm_inspection']), mileage: z.coerce.number().min(0).optional(), costCents: z.coerce.number().int().min(0).optional(), valuationCents: z.coerce.number().int().min(0).optional(), conditionStatus: z.string().optional(), notes: z.string().max(1000).optional() });
  const eventResult = eventSchema.safeParse(rawEvent);
  if (!eventResult.success) redirect('/equipment?error=invalid-equipment-event');
  const parsed = eventResult.data;
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const assignment = await db.query<{ id: string; contractor_id: string }>(
      `select id,contractor_id from equipment_assignments where organization_id=$1 and equipment_unit_id=$2 and contractor_id is not null and status='active' order by assigned_at desc limit 1`,
      [context.organizationId, parsed.equipmentId]
    );
    const contractorId = assignment.rows[0]?.contractor_id ?? null;
    const historyEvent = await db.query<{ id: string }>(
      `insert into equipment_history_events(organization_id,equipment_unit_id,contractor_id,actor_user_id,event_type,mileage,cost_cents,valuation_cents,condition_status,notes,synthetic) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true) returning id`,
      [context.organizationId, parsed.equipmentId, contractorId, context.session.userId, parsed.eventType, parsed.mileage ?? null, parsed.costCents ?? null, parsed.valuationCents ?? null, parsed.conditionStatus || null, parsed.notes || null]
    );
    if (parsed.mileage !== undefined || parsed.conditionStatus) await db.query(`update equipment_units set mileage=coalesce($3,mileage),condition_status=coalesce($4,condition_status),updated_at=now() where organization_id=$1 and id=$2`, [context.organizationId, parsed.equipmentId, parsed.mileage ?? null, parsed.conditionStatus || null]);
    const lifecycleTriggerEvent = parsed.eventType === 'return'
      ? 'equipment_return'
      : ['cargo_claim','property_damage_claim'].includes(parsed.eventType)
        ? 'cargo_or_property_damage_claim'
        : parsed.eventType === 'periodic_pm_inspection'
          ? 'periodic_pm_inspection'
          : null;
    if (lifecycleTriggerEvent && contractorId) {
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
         values($1,$2,$3,$4,$5::jsonb)`,
        [context.organizationId, contractorId, context.session.userId, lifecycleTriggerEvent, JSON.stringify({ assignmentId: assignment.rows[0]!.id, equipmentHistoryEventId: historyEvent.rows[0]!.id, equipmentUnitId: parsed.equipmentId, operationalSource: `equipment.history_${parsed.eventType}` })]
      );
      const lifecycleDocumentGeneration = await generateLifecycleTriggeredDocumentsForContractor(db, { organizationId: context.organizationId, contractorId, userId: context.session.userId });
      await auditLog({ organizationId: context.organizationId, contractorId, actorUserId: context.session.userId, actorType: 'management', action: `equipment.history_${parsed.eventType}_linked_lifecycle_trigger`, entityType: 'equipment_history_event', entityId: historyEvent.rows[0]!.id, afterHash: objectHash({ lifecycleDocumentGeneration }) }, db);
    }
  });
  redirect('/equipment?event=recorded');
}

export async function endEquipmentAssignmentAction(formData: FormData) {
  const context = await requirePermission('equipment.assign');
  const assignmentId = uuid.parse(formData.get('assignmentId'));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ equipment_unit_id: string; contractor_id: string }>(`update equipment_assignments set status='ended',ended_at=now() where organization_id=$1 and id=$2 and status in ('pending','active') returning equipment_unit_id,contractor_id`, [context.organizationId, assignmentId]);
    if (result.rows[0]) {
      await db.query(`update equipment_units set status='available',updated_at=now() where organization_id=$1 and id=$2`, [context.organizationId, result.rows[0].equipment_unit_id]);
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'equipment_return',$4::jsonb)`,
        [context.organizationId, result.rows[0].contractor_id, context.session.userId, JSON.stringify({ assignmentId, equipmentUnitId: result.rows[0].equipment_unit_id, operationalSource: 'equipment.assignment_ended' })]
      );
      const lifecycleDocumentGeneration = await generateLifecycleTriggeredDocumentsForContractor(db, { organizationId: context.organizationId, contractorId: result.rows[0].contractor_id, userId: context.session.userId });
      await auditLog({ organizationId: context.organizationId, contractorId: result.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'equipment.assignment_ended', entityType: 'equipment_assignment', entityId: assignmentId, afterHash: objectHash({ lifecycleDocumentGeneration }) }, db);
    }
  });
  redirect('/equipment');
}

export async function createPurchaseScheduleAction(formData: FormData) {
  const context = await requirePermission('purchase.manage');
  const reference = z.object({
    canonicalEconomicsReference: z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}:[0-9a-f]{64}$/i)
  }).parse(Object.fromEntries(formData)).canonicalEconomicsReference;
  const [contractInstanceId, canonicalEconomicsSha256] = reference.split(':');
  const parsed = { contractInstanceId: uuid.parse(contractInstanceId), canonicalEconomicsSha256: canonicalEconomicsSha256!.toLowerCase() };
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');
  let result: string | undefined;
  try {
    result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const transaction = await db.query<{
        contractor_id: string;
        tractor_equipment_unit_id: string;
        payload: ContractTransactionPayload;
        locked_at: Date | null;
      }>(
        `select cti.contractor_id,cti.tractor_equipment_unit_id,cti.payload,cti.locked_at
           from contract_transaction_inputs cti
           join contract_instances ci on ci.id=cti.contract_instance_id and ci.organization_id=cti.organization_id
          where cti.organization_id=$1 and cti.contract_instance_id=$2 and ci.synthetic=true
          for update of cti`,
        [context.organizationId, parsed.contractInstanceId]
      );
      const row = transaction.rows[0];
      if (!row?.locked_at) throw new Error('locked canonical transaction input is required before purchase-schedule creation');
      const payload = row.payload;
      if (payload.transactionType !== 'accelerated_lease_purchase') throw new Error('purchase schedules may exist only for canonical accelerated ownership transactions');
      const economics = payload.acceleratedOwnershipEconomics;
      if (!economics || economics.canonicalJsonSha256 !== parsed.canonicalEconomicsSha256) throw new Error('canonical economics hash does not match the locked transaction input');
      const validationErrors = validateContractTransactionPayload(payload);
      if (validationErrors.length) throw new Error(`canonical transaction input is invalid and cannot source a purchase schedule: ${validationErrors.join('; ')}`);
      if (!payload.equipmentAcquisition) throw new Error('evidence-bound equipment acquisition snapshot is required for canonical schedule creation');

      const artifacts = await loadActiveCanonicalTransactionArtifacts(db, {
        organizationId: context.organizationId,
        contractInstanceId: parsed.contractInstanceId,
        contractorId: row.contractor_id,
        tractorEquipmentUnitId: row.tractor_equipment_unit_id
      });
      if (payload.financingElection.artifactId !== artifacts.financingElection.artifactId || payload.financingElection.canonicalJsonSha256 !== artifacts.financingElection.canonicalJsonSha256) throw new Error('purchase schedule canonical economics do not match the active contractor financing-election artifact');
      if (payload.relatedPartyMatrix.artifactId !== artifacts.relatedPartyMatrix.artifactId || payload.relatedPartyMatrix.canonicalJsonSha256 !== artifacts.relatedPartyMatrix.canonicalJsonSha256) throw new Error('purchase schedule canonical economics do not match the active related-party matrix artifact');

      const equipmentUnitId = row.tractor_equipment_unit_id;
      const scheduleInput = {
        agreedEquipmentValueCents: economics.cashPriceCents,
        initialPaymentCents: economics.downPaymentCents,
        weeklyPaymentCents: economics.weeklyPaymentCents,
        termWeeks: economics.paymentCount,
        deferredPaymentWeeks: economics.startupDeferralWeeks,
        financingChargeCents: economics.financingChargeCents,
        purchaseOptionCents: economics.purchaseOptionAmountCents,
        residualObligationCents: economics.residualAmountCents
      };
      if (scheduleInput.financingChargeCents !== 0 || scheduleInput.purchaseOptionCents !== 0 || scheduleInput.residualObligationCents !== 0) throw new Error('canonical purchase schedule financing charge, purchase option, and residual obligation must be exactly zero');
      if (scheduleInput.deferredPaymentWeeks !== 2) throw new Error('canonical purchase schedule startup deferral must be exactly two weeks');
      if (scheduleInput.agreedEquipmentValueCents < 3_000_000 || scheduleInput.agreedEquipmentValueCents > 7_000_000) throw new Error('canonical cash price is outside the program range');
      if (scheduleInput.weeklyPaymentCents < 50_000 || scheduleInput.weeklyPaymentCents > 75_000) throw new Error('canonical weekly payment is outside the accelerated ownership range');
      const financedPrincipal = scheduleInput.agreedEquipmentValueCents - scheduleInput.initialPaymentCents;
      if (financedPrincipal <= 0) throw new Error('canonical accelerated ownership schedule requires positive financed principal');
      if (scheduleInput.termWeeks !== requiredLevelPaymentCount(financedPrincipal, scheduleInput.weeklyPaymentCents)) throw new Error('canonical economics payment count does not exactly amortize the cash price');
      const allocation = allocateLevelPayment(scheduleInput);
      const allocatedPrincipal = allocation.reduce((sum, installment) => sum + installment.principalCents, 0);
      const allocatedScheduled = allocation.reduce((sum, installment) => sum + installment.scheduledAmountCents, 0);
      if (allocation.length !== economics.paymentCount || allocatedPrincipal !== financedPrincipal || allocatedScheduled !== economics.scheduledPaymentTotalCents) throw new Error('canonical purchase-schedule installments do not sum exactly to the economics object');

      const maturity = await db.query<{ maturity: string }>(`select (current_date + (($1)::text || ' weeks')::interval)::date::text maturity`, [scheduleInput.termWeeks + scheduleInput.deferredPaymentWeeks]);
      const acquisitionEvidence = await db.query<{ equipment_unit_id: string | null; auction_purchase_price_cents: string; reconditioning_repairs_cents: string; total_landed_cost_cents: string }>(
        `select equipment_unit_id,auction_purchase_price_cents::text,reconditioning_repairs_cents::text,total_landed_cost_cents::text
           from equipment_acquisition_records
          where organization_id=$1 and id=$2 and status in ('inventory','inspection','reconditioning','ready_for_placement','placed')`,
        [context.organizationId, payload.equipmentAcquisition.equipmentAcquisitionRecordId]
      );
      const acquisitionRow = acquisitionEvidence.rows[0];
      if (!acquisitionRow) throw new Error('documented equipment acquisition record is required for canonical zero-charge schedule creation');
      if (acquisitionRow.equipment_unit_id !== equipmentUnitId) throw new Error('equipment acquisition record must evidence the same equipment unit as the canonical transaction input');
      if (Number(acquisitionRow.auction_purchase_price_cents) !== economics.documentedVehiclePurchaseCostCents || Number(acquisitionRow.reconditioning_repairs_cents) !== economics.documentedReconditioningCostCents) throw new Error('canonical economics evidence costs do not exactly match the acquisition record');
      const documentedAcquisitionCostBasisCents = Number(acquisitionRow.auction_purchase_price_cents) + Number(acquisitionRow.reconditioning_repairs_cents);
      if (documentedAcquisitionCostBasisCents !== economics.acquisitionCostBasisCents || documentedAcquisitionCostBasisCents % 4 !== 0) throw new Error('canonical acquisition-cost basis is not exactly supported by the acquisition record');
      const canonicalCashPriceCents = documentedAcquisitionCostBasisCents + documentedAcquisitionCostBasisCents / 4;
      if (scheduleInput.agreedEquipmentValueCents !== canonicalCashPriceCents || economics.markupAmountCents !== documentedAcquisitionCostBasisCents / 4) throw new Error('canonical cash price must equal documented cost plus exactly 25 percent markup');

      const inHouseFinancing = payload.financingProviderType === 'equipment_group_in_house';
      const equipmentGroup = inHouseFinancing ? await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC' limit 1`, [context.organizationId]) : { rows: [] as { id: string }[] };
      if (inHouseFinancing && !equipmentGroup.rows[0]) throw new Error('Equipment Group LLC legal entity is required for in-house financing');
      const schedule = await db.query<{ id: string }>(
        `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,'draft','counsel_unresolved','counsel_review_required',$12,$12,'blocked_legal_review',$13,$14,$15,'counsel_review_required',true,true,$16) returning id`,
        [context.organizationId, parsed.contractInstanceId, equipmentUnitId, scheduleInput.agreedEquipmentValueCents, scheduleInput.initialPaymentCents, scheduleInput.weeklyPaymentCents, scheduleInput.termWeeks, scheduleInput.deferredPaymentWeeks, scheduleInput.financingChargeCents, scheduleInput.purchaseOptionCents, scheduleInput.residualObligationCents, maturity.rows[0]!.maturity, payload.equipmentAcquisition.equipmentAcquisitionRecordId, equipmentGroup.rows[0]?.id ?? null, 0, inHouseFinancing]
      );
      const scheduleId = schedule.rows[0]!.id;
      if (inHouseFinancing) {
        await postEquipmentFinancingOriginationJournal(db, { organizationId: context.organizationId, actorUserId: context.session.userId, sessionTokenHash, entryDate: new Date().toISOString().slice(0, 10), purchaseScheduleId: scheduleId, contractorId: row.contractor_id, salePriceCents: scheduleInput.agreedEquipmentValueCents, initialPaymentCents: scheduleInput.initialPaymentCents, landedCostCents: Number(acquisitionRow.total_landed_cost_cents) });
      }
      for (const installment of allocation) {
        await db.query(
          `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents)
           values($1,$2,$3,(current_date + (($4)::text || ' weeks')::interval)::date,$5,$6,$7,0)`,
          [context.organizationId, scheduleId, installment.installmentNumber, installment.installmentNumber, installment.scheduledAmountCents, installment.principalCents, installment.financingChargeCents]
        );
      }
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'purchase.schedule_created', entityType: 'purchase_schedule', entityId: scheduleId, afterHash: objectHash({ contractInstanceId: parsed.contractInstanceId, canonicalEconomicsSha256: parsed.canonicalEconomicsSha256, equipmentUnitId, scheduleInput, installments: allocation.length }) }, db);
      return scheduleId;
    });
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error);
    if (message.includes('duplicate key')) redirect('/ownership-progress?error=duplicate-purchase-schedule');
    if (message.includes('foreign key')) redirect('/ownership-progress?error=invalid-schedule-reference');
    throw error;
  }
  if (!result) throw new Error('purchase schedule not created');
  redirect('/ownership-progress');
}

export async function recordPurchasePaymentAction(formData: FormData) {
  const context = await requirePermission('purchase.manage');
  const parsedResult = z.object({
    purchaseScheduleId: uuid,
    paymentDate: z.string().refine(isIsoDateString, 'payment date must be a valid ISO YYYY-MM-DD date'),
    amountCents: z.coerce.number().int().min(0).max(MAX_PURCHASE_PAYMENT_CENTS),
    principalCents: z.coerce.number().int().min(0).max(MAX_PURCHASE_PAYMENT_CENTS),
    interestCents: z.coerce.number().int().min(0).max(MAX_PURCHASE_PAYMENT_CENTS).default(0),
    feeCents: z.coerce.number().int().min(0).max(MAX_PURCHASE_PAYMENT_CENTS).default(0),
    sourceReference: z.string().max(120).optional(),
    idempotencyKey: z.string().min(16).max(128).regex(/^[A-Za-z0-9_-]+$/)
  }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) redirect('/ownership-progress?error=payment-invalid');
  const parsed = parsedResult.data;
  if (parsed.principalCents + parsed.interestCents + parsed.feeCents !== parsed.amountCents) redirect('/ownership-progress?error=payment-allocation');
  const sourceReference = parsed.sourceReference?.trim() || null;
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');
  let outcome;
  try {
    outcome = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => recordPurchasePayment(db, {
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      sessionTokenHash,
      purchaseScheduleId: parsed.purchaseScheduleId,
      paymentDate: parsed.paymentDate,
      amountCents: parsed.amountCents,
      principalCents: parsed.principalCents,
      interestCents: parsed.interestCents,
      feeCents: parsed.feeCents,
      sourceReference,
      idempotencyKey: parsed.idempotencyKey
    }));
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      try {
        await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'purchase.payment_conflict_rejected', entityType: 'purchase_payment_event', afterHash: objectHash({ purchaseScheduleId: parsed.purchaseScheduleId, idempotencyKey: parsed.idempotencyKey }) });
      } catch {
        // Conflict evidence must not mask the user-safe rejection.
      }
      redirect('/ownership-progress?error=payment-conflict');
    }
    throw error;
  }
  if (outcome.status === 'duplicate') redirect('/ownership-progress?duplicate=payment');
  if (outcome.status === 'conflict') redirect('/ownership-progress?error=payment-idempotency-conflict');
  redirect('/ownership-progress');
}

function candidateTitleTransferStatus(eventType: string, eventStatus: string) {
  if (eventType === 'legal_review') return eventStatus === 'completed' ? 'pending_final_payment' : eventStatus === 'rejected' ? 'title_issue' : 'blocked_legal_review';
  if (eventType === 'final_payment_confirmed') return eventStatus === 'completed' ? 'documentation_pending' : eventStatus === 'open' ? 'pending_final_payment' : 'title_issue';
  if (eventType === 'documentation_started') return eventStatus === 'open' || eventStatus === 'completed' ? 'documentation_pending' : 'title_issue';
  if (eventType === 'lien_release') return eventStatus === 'completed' ? 'transfer_ready' : eventStatus === 'open' ? 'lien_release_pending' : 'title_issue';
  if (eventType === 'title_submitted') return eventStatus === 'open' || eventStatus === 'completed' ? 'transfer_ready' : 'title_issue';
  if (eventType === 'title_transfer_completed') return eventStatus === 'completed' ? 'transferred' : eventStatus === 'open' ? 'transfer_ready' : 'title_issue';
  return 'title_issue';
}

function titleTransferStatusAfterEvent(currentStatus: string, candidateStatus: string) {
  if (currentStatus === 'transferred') return currentStatus;
  if (candidateStatus === 'title_issue' || currentStatus === 'title_issue') return candidateStatus;
  const progressionRank: Record<string, number> = {
    not_in_process: 0,
    blocked_legal_review: 1,
    pending_final_payment: 2,
    documentation_pending: 3,
    lien_release_pending: 4,
    transfer_ready: 5,
    transferred: 6
  };
  return (progressionRank[candidateStatus] ?? 0) >= (progressionRank[currentStatus] ?? 0) ? candidateStatus : currentStatus;
}

export async function recordTitleTransferEventAction(formData: FormData) {
  const context = await requirePermission('title.manage');
  const parsedResult = z.object({ purchaseScheduleId: uuid, eventType: z.enum(['legal_review','final_payment_confirmed','documentation_started','lien_release','title_submitted','title_transfer_completed','title_issue']), status: z.enum(['open','completed','blocked','rejected']), notes: z.string().max(1000).optional(), titleEventKey: z.string().min(16).max(128).regex(/^[A-Za-z0-9_-]+$/) }).safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) redirect('/ownership-progress?error=title-event-invalid');
  const parsed = parsedResult.data;
  const payloadHash = objectHash({ purchaseScheduleId: parsed.purchaseScheduleId, eventType: parsed.eventType, status: parsed.status, notes: parsed.notes ?? null });
  const outcome = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`select pg_advisory_xact_lock(hashtextextended($1,0))`, [`title-transfer-event:${context.organizationId}:${parsed.titleEventKey}`]);
    const existing = await db.query<{ id: string; payload_hash: string | null }>(
      `select id,payload_hash from title_transfer_events where organization_id=$1 and request_key=$2`,
      [context.organizationId, parsed.titleEventKey]
    );
    if (existing.rows[0]) {
      return existing.rows[0].payload_hash === payloadHash
        ? { kind: 'duplicate' as const, titleEventId: existing.rows[0].id }
        : { kind: 'conflict' as const, titleEventId: existing.rows[0].id };
    }
    const schedule = await db.query<{ id: string; title_transfer_status: string; contractor_id: string; contract_instance_id: string }>(
      `select ps.id,ps.title_transfer_status,ci.contractor_id,ci.id contract_instance_id
         from purchase_schedules ps
         join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
        where ps.organization_id=$1 and ps.id=$2 for update of ps`,
      [context.organizationId, parsed.purchaseScheduleId]
    );
    if (!schedule.rows[0]) redirect('/ownership-progress?error=purchase-schedule-not-found');
    const titleEvent = await db.query<{ id: string }>(
      `insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,actor_user_id,notes,request_key,payload_hash) values($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
      [context.organizationId, parsed.purchaseScheduleId, parsed.eventType, parsed.status, context.session.userId, parsed.notes || null, parsed.titleEventKey, payloadHash]
    );
    if (parsed.eventType === 'final_payment_confirmed' && parsed.status === 'completed') {
      const openCredit = await db.query<{ open_accrual_cents: string }>(
        `select coalesce(open_accrual_cents,0)::text from purchase_credit_open_balances where organization_id=$1 and purchase_schedule_id=$2`,
        [context.organizationId, parsed.purchaseScheduleId]
      );
      if (Number(openCredit.rows[0]?.open_accrual_cents ?? 0) > 0) {
        const sessionTokenHash = await getSessionTokenHash();
        if (!sessionTokenHash) throw new Error('Authenticated session token is required');
        await postPurchaseCreditResolution(db, {
          organizationId: context.organizationId,
          actorUserId: context.session.userId,
          sessionTokenHash,
          purchaseScheduleId: parsed.purchaseScheduleId,
          resolutionType: 'completion_application',
          entryDate: new Date().toISOString().slice(0, 10),
          sourceReference: `purchase-credit-completion-${titleEvent.rows[0]!.id}`
        });
      }
    }
    const candidateStatus = candidateTitleTransferStatus(parsed.eventType, parsed.status);
    const nextStatus = titleTransferStatusAfterEvent(schedule.rows[0].title_transfer_status, candidateStatus);
    await db.query(
      `update purchase_schedules set title_transfer_status=$3,lien_released_at=case when $4='lien_release' and $5='completed' then coalesce(lien_released_at,now()) else lien_released_at end where organization_id=$1 and id=$2`,
      [context.organizationId, parsed.purchaseScheduleId, nextStatus, parsed.eventType, parsed.status]
    );
    if (['final_payment_confirmed','title_transfer_completed'].includes(parsed.eventType) && parsed.status === 'completed') {
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'payoff_or_title_transfer',$4::jsonb)`,
        [context.organizationId, schedule.rows[0].contractor_id, context.session.userId, JSON.stringify({ purchaseScheduleId: parsed.purchaseScheduleId, contractInstanceId: schedule.rows[0].contract_instance_id, titleEventId: titleEvent.rows[0]!.id, operationalSource: parsed.eventType })]
      );
      const lifecycleDocumentGeneration = await generateLifecycleTriggeredDocumentsForContractor(db, { organizationId: context.organizationId, contractorId: schedule.rows[0].contractor_id, userId: context.session.userId });
      await auditLog({ organizationId: context.organizationId, contractorId: schedule.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'title_transfer.lifecycle_trigger_generated', entityType: 'title_transfer_event', entityId: titleEvent.rows[0]!.id, afterHash: objectHash({ lifecycleDocumentGeneration }) }, db);
    }
    return { kind: 'created' as const, titleEventId: titleEvent.rows[0]!.id };
  });
  if (outcome.kind === 'conflict') redirect('/ownership-progress?error=title-event-idempotency-conflict');
  redirect(outcome.kind === 'duplicate' ? '/ownership-progress?duplicate=title-event' : '/ownership-progress');
}

export async function submitContractorDisputeAction(formData: FormData) {
  const context = await requireContractorContext('dispute.create_self');
  const parsed = z.object({ category: z.enum(['settlement','equipment','maintenance','escrow','contract','safety','service','title','other']), subject: z.string().min(3).max(180), description: z.string().min(10).max(4000), priority: z.enum(['low','normal','high','urgent']).default('normal') }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal?error=contractor-not-active');
    const result = await db.query<{ id: string }>(`insert into contractor_disputes(organization_id,contractor_id,category,subject,description,priority,confidential,submitted_by) values($1,$2,$3,$4,$5,$6,true,$7) returning id`, [context.organizationId, context.contractorId, parsed.category, parsed.subject, parsed.description, parsed.priority, context.session.userId]);
    let settlementDisputeLifecycleEventId: string | null = null;
    if (parsed.category === 'settlement') {
      const lifecycleEvent = await db.query<{ id: string }>(
        `select public.contractor_record_settlement_dispute_lifecycle_event($1,$2,$3,$4) id`,
        [context.organizationId, context.contractorId, context.session.userId, result.rows[0]!.id]
      );
      settlementDisputeLifecycleEventId = lifecycleEvent.rows[0]!.id;
    }
    await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'dispute.submitted', entityType: 'contractor_dispute', entityId: result.rows[0]!.id, afterHash: objectHash({ category: parsed.category, subject: parsed.subject, priority: parsed.priority, settlementDisputeLifecycleEventId }) }, db);
  });
  redirect('/portal?dispute=submitted');
}

export async function updateDisputeStatusAction(formData: FormData) {
  const context = await requirePermission('dispute.manage');
  const parsed = z.object({ disputeId: uuid, status: z.enum(['open','under_review','resolution_proposed','resolved','closed','withdrawn']), resolutionSummary: z.string().max(2000).optional() }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ contractor_id: string; category: string }>(`update contractor_disputes set status=$3,resolution_summary=coalesce($4,resolution_summary),resolved_at=case when $3 in ('resolved','closed') then now() else resolved_at end,updated_at=now(),assigned_to=$5 where organization_id=$1 and id=$2 returning contractor_id,category`, [context.organizationId, parsed.disputeId, parsed.status, parsed.resolutionSummary || null, context.session.userId]);
    if (result.rows[0]) {
      await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'dispute_status_changed',$4)`, [context.organizationId, result.rows[0].contractor_id, context.session.userId, JSON.stringify({ disputeId: parsed.disputeId, status: parsed.status })]);
      if (result.rows[0].category === 'settlement') {
        const lifecycleDocumentGeneration = await generateLifecycleTriggeredDocumentsForContractor(db, { organizationId: context.organizationId, contractorId: result.rows[0].contractor_id, userId: context.session.userId });
        await auditLog({ organizationId: context.organizationId, contractorId: result.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'dispute.settlement_lifecycle_documents_generated', entityType: 'contractor_dispute', entityId: parsed.disputeId, afterHash: objectHash({ status: parsed.status, lifecycleDocumentGeneration }) }, db);
      }
    }
  });
  redirect('/disputes');
}
