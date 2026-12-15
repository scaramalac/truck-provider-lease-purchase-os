'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { requireWritableContractorStatus } from '@/lib/contractor-write-gate';
import { postPurchaseCreditResolution } from '@/lib/lifecycle/purchase-credit';
import { allocateLevelPayment } from '@/lib/lifecycle';
import { financingRateEquivalentPercent } from '@/lib/finance/equipment-group';
import { postEquipmentFinancingOriginationJournal } from '@/lib/finance/equipment-group-accounting';
import { isIsoDateString, MAX_PURCHASE_PAYMENT_CENTS, recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';

const uuid = z.string().uuid();
const optionalUuid = z.preprocess((value) => value === '' || value === null ? undefined : value, z.string().uuid().optional());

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
    disclosureNotes: z.string().max(3000).optional()
  });
  const applicationResult = applicationSchema.safeParse(rawApplication);
  if (!applicationResult.success) redirect('/contractors?error=invalid-application');
  const parsed = applicationResult.data;
  const id = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,email,phone,status,synthetic) values($1,$2,$3,$4,'prospect',true) returning id`, [context.organizationId, parsed.legalName, parsed.email || null, parsed.phone || null]);
    const contractorId = contractor.rows[0]!.id;
    const count = await db.query<{ count: string }>(`select count(*)::text count from contractor_applications where organization_id=$1`, [context.organizationId]);
    const application = await db.query<{ id: string }>(
      `insert into contractor_applications(organization_id,contractor_id,application_number,status,business_entity_type,dot_number,mc_number,years_experience,program_interest,agreement_selection,financial_disclosure,synthetic)
       values($1,$2,$3,'submitted',$4,$5,$6,$7,$8,$8,$9,true) returning id`,
      [context.organizationId, contractorId, `SYN-APP-${String(Number(count.rows[0]!.count) + 1).padStart(4, '0')}`, parsed.businessEntityType || null, parsed.dotNumber || null, parsed.mcNumber || null, parsed.yearsExperience ?? null, parsed.programInterest ?? null, JSON.stringify({ disclosureNotes: parsed.disclosureNotes || '', synthetic: true })]
    );
    await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'application_submitted',$4)`, [context.organizationId, contractorId, context.session.userId, JSON.stringify({ applicationId: application.rows[0]!.id })]);
    return application.rows[0]!.id;
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contractor.application_submitted', entityType: 'contractor_application', entityId: id, afterHash: objectHash(parsed) });
  redirect('/contractors');
}

export async function reviewContractorApplicationAction(formData: FormData) {
  const context = await requirePermission('contractor.onboarding.manage');
  const parsed = z.object({ applicationId: uuid, decision: z.enum(['qualified','rejected','approved','onboarding']), notes: z.string().max(2000).optional() }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const app = await db.query<{ id: string; contractor_id: string }>(`update contractor_applications set status=$3,reviewed_by=$4,reviewed_at=now(),decision_notes=$5 where organization_id=$1 and id=$2 returning id,contractor_id`, [context.organizationId, parsed.applicationId, parsed.decision, context.session.userId, parsed.notes || null]);
    const row = app.rows[0];
    if (!row?.contractor_id) throw new Error('application not found');
    const contractorStatus = parsed.decision === 'rejected' ? 'prospect' : parsed.decision === 'approved' || parsed.decision === 'onboarding' ? 'onboarding' : 'prospect';
    await db.query(`update contractors set status=$3,onboarding_started_at=case when $3='onboarding' then coalesce(onboarding_started_at,now()) else onboarding_started_at end,updated_at=now() where organization_id=$1 and id=$2`, [context.organizationId, row.contractor_id, contractorStatus]);
    if (parsed.decision === 'approved' || parsed.decision === 'onboarding') {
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
    await auditLog({ organizationId: context.organizationId, contractorId: parsed.contractorId, actorUserId: context.session.userId, actorType: 'management', action: `contractor.${parsed.transition}`, entityType: 'contractor', entityId: parsed.contractorId, afterHash: objectHash(parsed) }, db);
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
  const eventSchema = z.object({ equipmentId: uuid, eventType: z.enum(['valuation','mileage','condition','inspection','maintenance','tire','warranty','downtime','utilization','lease','payment','repossession','return','reconditioning','remarketing','disposition','title']), mileage: z.coerce.number().min(0).optional(), costCents: z.coerce.number().int().min(0).optional(), valuationCents: z.coerce.number().int().min(0).optional(), conditionStatus: z.string().optional(), notes: z.string().max(1000).optional() });
  const eventResult = eventSchema.safeParse(rawEvent);
  if (!eventResult.success) redirect('/equipment?error=invalid-equipment-event');
  const parsed = eventResult.data;
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`insert into equipment_history_events(organization_id,equipment_unit_id,actor_user_id,event_type,mileage,cost_cents,valuation_cents,condition_status,notes,synthetic) values($1,$2,$3,$4,$5,$6,$7,$8,$9,true)`, [context.organizationId, parsed.equipmentId, context.session.userId, parsed.eventType, parsed.mileage ?? null, parsed.costCents ?? null, parsed.valuationCents ?? null, parsed.conditionStatus || null, parsed.notes || null]);
    if (parsed.mileage !== undefined || parsed.conditionStatus) await db.query(`update equipment_units set mileage=coalesce($3,mileage),condition_status=coalesce($4,condition_status),updated_at=now() where organization_id=$1 and id=$2`, [context.organizationId, parsed.equipmentId, parsed.mileage ?? null, parsed.conditionStatus || null]);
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
      await auditLog({ organizationId: context.organizationId, contractorId: result.rows[0].contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'equipment.assignment_ended', entityType: 'equipment_assignment', entityId: assignmentId }, db);
    }
  });
  redirect('/equipment');
}

export async function createPurchaseScheduleAction(formData: FormData) {
  const context = await requirePermission('purchase.manage');
  const parsed = z.object({ contractInstanceId: uuid, equipmentUnitId: uuid, agreedEquipmentValueCents: z.coerce.number().int().min(0), initialPaymentCents: z.coerce.number().int().min(0).default(0), weeklyPaymentCents: z.coerce.number().int().min(0), termWeeks: z.coerce.number().int().min(1).max(260), deferredPaymentWeeks: z.coerce.number().int().min(0).default(0), financingChargeCents: z.coerce.number().int().min(0).default(0), purchaseOptionCents: z.coerce.number().int().min(0).default(0), residualObligationCents: z.coerce.number().int().min(0).default(0), transactionStructure: z.enum(['counsel_unresolved','true_lease','purchase_option_lease','secured_financing']).default('counsel_unresolved'), equipmentAcquisitionRecordId: optionalUuid, inHouseFinancing: z.preprocess((value) => value === 'on' || value === 'true' || value === true, z.boolean()).default(false) }).parse(Object.fromEntries(formData));
  if (parsed.financingChargeCents !== 0) redirect('/ownership-progress?error=nonzero-finance-charge-legacy-only');
  try {
    allocateLevelPayment(parsed);
  } catch {
    redirect('/ownership-progress?error=inconsistent-schedule');
  }
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');
  let result: string | undefined;
  try {
    result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const maturity = await db.query<{ maturity: string }>(`select (current_date + (($1)::text || ' weeks')::interval)::date::text maturity`, [parsed.termWeeks + parsed.deferredPaymentWeeks]);
    const financedPrincipal = Math.max(0, parsed.agreedEquipmentValueCents - parsed.initialPaymentCents);
    const rate = financingRateEquivalentPercent({ financedBalanceCents: financedPrincipal, weeklyPaymentCents: parsed.weeklyPaymentCents, termWeeks: parsed.termWeeks, startupDeferralWeeks: parsed.deferredPaymentWeeks });
    const equipmentGroup = parsed.inHouseFinancing ? await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC' limit 1`, [context.organizationId]) : { rows: [] as { id: string }[] };
    if (parsed.inHouseFinancing && !equipmentGroup.rows[0]) throw new Error('Equipment Group LLC legal entity is required for in-house financing');
    if (parsed.inHouseFinancing && !parsed.equipmentAcquisitionRecordId) throw new Error('documented equipment acquisition record is required for in-house financing');
    if (parsed.inHouseFinancing && ![52, 78, 104, 130, 156].includes(parsed.termWeeks)) throw new Error('in-house financing term must correspond to 12, 18, 24, 30, or 36 months');
    const schedule = await db.query<{ id: string }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,'draft',$12,'counsel_review_required',$13,$13,'blocked_legal_review',$14,$15,$16,'counsel_review_required',true,true,$17) returning id`,
      [context.organizationId, parsed.contractInstanceId, parsed.equipmentUnitId, parsed.agreedEquipmentValueCents, parsed.initialPaymentCents, parsed.weeklyPaymentCents, parsed.termWeeks, parsed.deferredPaymentWeeks, parsed.financingChargeCents, parsed.purchaseOptionCents, parsed.residualObligationCents, parsed.transactionStructure, maturity.rows[0]!.maturity, parsed.equipmentAcquisitionRecordId ?? null, equipmentGroup.rows[0]?.id ?? null, Math.round(rate.effectiveAnnualRateEquivalentPercent * 100), parsed.inHouseFinancing]
    );
    const scheduleId = schedule.rows[0]!.id;
    if (parsed.inHouseFinancing) {
      const acquisition = await db.query<{ total_landed_cost_cents: string }>(`select total_landed_cost_cents::text from equipment_acquisition_records where organization_id=$1 and id=$2`, [context.organizationId, parsed.equipmentAcquisitionRecordId]);
      const contract = await db.query<{ contractor_id: string }>(`select contractor_id from contract_instances where organization_id=$1 and id=$2`, [context.organizationId, parsed.contractInstanceId]);
      if (!acquisition.rows[0]) throw new Error('equipment acquisition record not found in organization');
      await postEquipmentFinancingOriginationJournal(db, { organizationId: context.organizationId, actorUserId: context.session.userId, sessionTokenHash, entryDate: new Date().toISOString().slice(0, 10), purchaseScheduleId: scheduleId, contractorId: contract.rows[0]?.contractor_id ?? null, salePriceCents: parsed.agreedEquipmentValueCents, initialPaymentCents: parsed.initialPaymentCents, landedCostCents: Number(acquisition.rows[0]!.total_landed_cost_cents) });
    }
    const allocation = allocateLevelPayment(parsed);
    for (const row of allocation) {
      await db.query(
        `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents)
         values($1,$2,$3,(current_date + (($4)::text || ' weeks')::interval)::date,$5,$6,$7,0)`,
        [context.organizationId, scheduleId, row.installmentNumber, row.installmentNumber, row.scheduledAmountCents, row.principalCents, row.financingChargeCents]
      );
    }
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'purchase.schedule_created', entityType: 'purchase_schedule', entityId: scheduleId, afterHash: objectHash({ parsed, installments: allocation.length }) }, db);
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

export async function recordTitleTransferEventAction(formData: FormData) {
  const context = await requirePermission('title.manage');
  const parsed = z.object({ purchaseScheduleId: uuid, eventType: z.enum(['legal_review','final_payment_confirmed','documentation_started','lien_release','title_submitted','title_transfer_completed','title_issue']), status: z.enum(['open','completed','blocked','rejected']), notes: z.string().max(1000).optional() }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const titleEvent = await db.query<{ id: string }>(`insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,actor_user_id,notes) values($1,$2,$3,$4,$5,$6) returning id`, [context.organizationId, parsed.purchaseScheduleId, parsed.eventType, parsed.status, context.session.userId, parsed.notes || null]);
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
    const status = parsed.eventType === 'title_transfer_completed' && parsed.status === 'completed' ? 'transferred' : parsed.eventType === 'lien_release' ? 'lien_release_pending' : parsed.eventType === 'title_issue' ? 'title_issue' : 'documentation_pending';
    await db.query(`update purchase_schedules set title_transfer_status=$3,lien_released_at=case when $4='lien_release' and $5='completed' then now() else lien_released_at end where organization_id=$1 and id=$2`, [context.organizationId, parsed.purchaseScheduleId, status, parsed.eventType, parsed.status]);
  });
  redirect('/ownership-progress');
}

export async function submitContractorDisputeAction(formData: FormData) {
  const context = await requireContractorContext('dispute.create_self');
  const parsed = z.object({ category: z.enum(['settlement','equipment','maintenance','escrow','contract','safety','service','title','other']), subject: z.string().min(3).max(180), description: z.string().min(10).max(4000), priority: z.enum(['low','normal','high','urgent']).default('normal') }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal?error=contractor-not-active');
    const result = await db.query<{ id: string }>(`insert into contractor_disputes(organization_id,contractor_id,category,subject,description,priority,confidential,submitted_by) values($1,$2,$3,$4,$5,$6,true,$7) returning id`, [context.organizationId, context.contractorId, parsed.category, parsed.subject, parsed.description, parsed.priority, context.session.userId]);
    await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'dispute.submitted', entityType: 'contractor_dispute', entityId: result.rows[0]!.id, afterHash: objectHash({ category: parsed.category, subject: parsed.subject, priority: parsed.priority }) }, db);
  });
  redirect('/portal?dispute=submitted');
}

export async function updateDisputeStatusAction(formData: FormData) {
  const context = await requirePermission('dispute.manage');
  const parsed = z.object({ disputeId: uuid, status: z.enum(['open','under_review','resolution_proposed','resolved','closed','withdrawn']), resolutionSummary: z.string().max(2000).optional() }).parse(Object.fromEntries(formData));
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ contractor_id: string }>(`update contractor_disputes set status=$3,resolution_summary=coalesce($4,resolution_summary),resolved_at=case when $3 in ('resolved','closed') then now() else resolved_at end,updated_at=now(),assigned_to=$5 where organization_id=$1 and id=$2 returning contractor_id`, [context.organizationId, parsed.disputeId, parsed.status, parsed.resolutionSummary || null, context.session.userId]);
    if (result.rows[0]) await db.query(`insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload) values($1,$2,$3,'dispute_status_changed',$4)`, [context.organizationId, result.rows[0].contractor_id, context.session.userId, JSON.stringify({ disputeId: parsed.disputeId, status: parsed.status })]);
  });
  redirect('/disputes');
}
