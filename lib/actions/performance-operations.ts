'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth/guard';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';

const uuid = z.string().uuid();
const rowVersion = z.coerce.number().int().min(1);

function performancePath(value: FormDataEntryValue | null, fallback = '/performance/operations') {
  const raw = String(value ?? '');
  return raw.startsWith('/performance') && raw.length < 300 ? raw : fallback;
}

function performanceErrorPath(value: FormDataEntryValue | null, code: string) {
  const path = performancePath(value);
  const hashIndex = path.indexOf('#');
  const withoutHash = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : path.slice(hashIndex + 1);
  return `${withoutHash}${withoutHash.includes('?') ? '&' : '?'}error=${code}${hash ? `#${hash}` : ''}`;
}

function parsePerformanceForm<Schema extends z.ZodTypeAny>(schema: Schema, formData: FormData, errorPath: string): z.infer<Schema> {
  const parsedResult = schema.safeParse(Object.fromEntries(formData));
  if (!parsedResult.success) redirect(errorPath);
  return parsedResult.data;
}

export async function updatePerformanceViolationAction(formData: FormData) {
  const context = await requirePermission('performance.manage');
  const parsed = parsePerformanceForm(z.object({
    violationId: uuid,
    expectedRowVersion: rowVersion,
    dataqsStatus: z.enum(['not_filed','filed','under_review','upheld','corrected','dismissed']),
    recordDisposition: z.enum(['roadside_violation','traffic_citation','adjudicated','conviction','dismissed','corrected']),
    finalDisposition: z.string().max(1000).optional(),
    correctiveAction: z.string().max(2000).optional(),
    returnPath: z.string().optional()
  }), formData, performanceErrorPath(formData.get('returnPath'), 'invalid-performance-review-input'));
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ id: string; contractor_id: string | null }>(
    `update performance_violations set dataqs_status=$3,record_disposition=$4,final_disposition=coalesce($5,final_disposition),corrective_action=coalesce($6,corrective_action)
     where organization_id=$1 and id=$2 and row_version=$7 returning id,contractor_id`,
    [context.organizationId, parsed.violationId, parsed.dataqsStatus, parsed.recordDisposition, parsed.finalDisposition || null, parsed.correctiveAction || null, parsed.expectedRowVersion]
  ));
  const row = updated.rows[0];
  if (!row) redirect(performanceErrorPath(formData.get('returnPath'), 'stale-or-missing-performance-violation'));
  await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'performance.violation_updated', entityType: 'performance_violation', entityId: row.id, afterHash: objectHash(parsed) });
  revalidatePath('/performance/operations');
  redirect(performancePath(formData.get('returnPath')));
}

export async function updatePerformanceEquipmentIncidentAction(formData: FormData) {
  const context = await requirePermission('performance.manage');
  const parsed = parsePerformanceForm(z.object({
    incidentId: uuid,
    expectedRowVersion: rowVersion,
    investigationStatus: z.enum(['open','verified_attributable','verified_partially_attributable','not_attributable','non_preventable','disputed','dismissed','closed']),
    preventabilityStatus: z.enum(['unresolved','preventable','partially_preventable','non_preventable','not_applicable']),
    responsiblePartyType: z.enum(['driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved']),
    scoringExcluded: z.preprocess((value) => value === 'on' || value === 'true', z.boolean()),
    finalRepairCostCents: z.coerce.number().int().min(0).max(100000000).optional(),
    insuranceRecoveryCents: z.coerce.number().int().min(0).max(100000000).optional(),
    returnPath: z.string().optional()
  }), formData, performanceErrorPath(formData.get('returnPath'), 'invalid-performance-review-input'));
  if (['verified_attributable','verified_partially_attributable'].includes(parsed.investigationStatus) && ['non_preventable','not_applicable','unresolved'].includes(parsed.preventabilityStatus)) {
    redirect(performanceErrorPath(formData.get('returnPath'), 'attributable-preventability-required'));
  }
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ id: string; contractor_id: string | null }>(
    `update performance_equipment_incidents set investigation_status=$3,preventability_status=$4,responsible_party_type=$5,scoring_excluded=$6,final_repair_cost_cents=coalesce($7,final_repair_cost_cents),insurance_recovery_cents=coalesce($8,insurance_recovery_cents)
     where organization_id=$1 and id=$2 and row_version=$9 returning id,contractor_id`,
    [context.organizationId, parsed.incidentId, parsed.investigationStatus, parsed.preventabilityStatus, parsed.responsiblePartyType, parsed.scoringExcluded, parsed.finalRepairCostCents ?? null, parsed.insuranceRecoveryCents ?? null, parsed.expectedRowVersion]
  ));
  const row = updated.rows[0];
  if (!row) redirect(performanceErrorPath(formData.get('returnPath'), 'stale-or-missing-equipment-incident'));
  await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'performance.equipment_incident_adjudicated', entityType: 'performance_equipment_incident', entityId: row.id, afterHash: objectHash(parsed) });
  revalidatePath('/performance/operations');
  redirect(performancePath(formData.get('returnPath')));
}

export async function updatePerformanceComplaintAction(formData: FormData) {
  const context = await requirePermission('performance.manage');
  const parsed = parsePerformanceForm(z.object({
    complaintId: uuid,
    expectedRowVersion: rowVersion,
    investigationStatus: z.enum(['open','substantiated','partially_substantiated','unsubstantiated','disputed','dismissed','resolved']),
    severity: z.enum(['minor','moderate','serious','critical']),
    responsiblePartyType: z.enum(['driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved','not_applicable']),
    resolution: z.string().max(3000).optional(),
    correctiveAction: z.string().max(2000).optional(),
    scoringIncluded: z.preprocess((value) => value === 'on' || value === 'true', z.boolean()),
    returnPath: z.string().optional()
  }), formData, performanceErrorPath(formData.get('returnPath'), 'invalid-performance-review-input'));
  if (parsed.scoringIncluded && !['substantiated','partially_substantiated'].includes(parsed.investigationStatus)) redirect(performanceErrorPath(formData.get('returnPath'), 'score-inclusion-requires-substantiated-complaint'));
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ id: string; contractor_id: string | null }>(
    `update performance_complaints set investigation_status=$3,severity=$4,responsible_party_type=$5,resolution=coalesce($6,resolution),corrective_action=coalesce($7,corrective_action),scoring_included=$8
     where organization_id=$1 and id=$2 and row_version=$9 returning id,contractor_id`,
    [context.organizationId, parsed.complaintId, parsed.investigationStatus, parsed.severity, parsed.responsiblePartyType, parsed.resolution || null, parsed.correctiveAction || null, parsed.scoringIncluded, parsed.expectedRowVersion]
  ));
  const row = updated.rows[0];
  if (!row) redirect(performanceErrorPath(formData.get('returnPath'), 'stale-or-missing-performance-complaint'));
  await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'performance.complaint_investigated', entityType: 'performance_complaint', entityId: row.id, afterHash: objectHash(parsed) });
  revalidatePath('/performance/operations');
  redirect(performancePath(formData.get('returnPath')));
}

export async function updatePerformanceLoadOutcomeAction(formData: FormData) {
  const context = await requirePermission('performance.manage');
  const parsed = parsePerformanceForm(z.object({
    loadOfferId: uuid,
    expectedRowVersion: rowVersion,
    outcomeStatus: z.enum(['pending','completed','failed_attributable','failed_not_attributable','cancelled','excluded']),
    responsibilityType: z.enum(['driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved','not_applicable']),
    noncompletionReason: z.string().max(2000).optional(),
    returnPath: z.string().optional()
  }), formData, performanceErrorPath(formData.get('returnPath'), 'invalid-performance-review-input'));
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const existing = await db.query<{ response_status: string }>(`select response_status from performance_load_offers where organization_id=$1 and id=$2`, [context.organizationId, parsed.loadOfferId]);
    if (!existing.rows[0]) redirect(performanceErrorPath(formData.get('returnPath'), 'load-offer-not-found'));
    if (['safety_refusal','protected_refusal'].includes(existing.rows[0].response_status) && parsed.outcomeStatus === 'failed_attributable') redirect(performanceErrorPath(formData.get('returnPath'), 'protected-refusal-not-attributable-failure'));
    return db.query<{ id: string; contractor_id: string | null }>(
      `update performance_load_offers set outcome_status=$3,responsibility_type=$4,noncompletion_reason=coalesce($5,noncompletion_reason)
       where organization_id=$1 and id=$2 and row_version=$6 returning id,contractor_id`,
      [context.organizationId, parsed.loadOfferId, parsed.outcomeStatus, parsed.responsibilityType, parsed.noncompletionReason || null, parsed.expectedRowVersion]
    );
  });
  const row = updated.rows[0];
  if (!row) redirect(performanceErrorPath(formData.get('returnPath'), 'stale-or-missing-load-offer'));
  await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'performance.load_outcome_updated', entityType: 'performance_load_offer', entityId: row.id, afterHash: objectHash(parsed) });
  revalidatePath('/performance/operations');
  redirect(performancePath(formData.get('returnPath')));
}

export async function updatePerformanceComplianceRecordAction(formData: FormData) {
  const context = await requirePermission('performance.manage');
  const parsed = parsePerformanceForm(z.object({
    complianceRecordId: uuid,
    expectedRowVersion: rowVersion,
    status: z.enum(['pending','completed_on_time','completed_late','missed','exempt','system_outage','not_applicable','under_review']),
    verificationStatus: z.enum(['unverified','verified','rejected','corrected']),
    evidenceSummary: z.string().max(3000).optional(),
    exemptionReason: z.string().max(1000).optional(),
    returnPath: z.string().optional()
  }), formData, performanceErrorPath(formData.get('returnPath'), 'invalid-performance-review-input'));
  if (['completed_on_time','completed_late','missed'].includes(parsed.status) && parsed.verificationStatus !== 'verified') redirect(performanceErrorPath(formData.get('returnPath'), 'compliance-evidence-not-verified'));
  if (['exempt','system_outage','not_applicable'].includes(parsed.status) && !(parsed.exemptionReason ?? '').trim()) redirect(performanceErrorPath(formData.get('returnPath'), 'exemption-reason-required'));
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ id: string; contractor_id: string | null }>(
    `update performance_compliance_records set status=$3,verification_status=$4,evidence_summary=coalesce($5,evidence_summary),exemption_reason=coalesce($6,exemption_reason),completed_at=case when $3 in ('completed_on_time','completed_late') and completed_at is null then now() else completed_at end,scoring_included=case when $3 in ('completed_late','missed') and $4='verified' then true else false end
     where organization_id=$1 and id=$2 and row_version=$7 returning id,contractor_id`,
    [context.organizationId, parsed.complianceRecordId, parsed.status, parsed.verificationStatus, parsed.evidenceSummary || null, parsed.exemptionReason || null, parsed.expectedRowVersion]
  ));
  const row = updated.rows[0];
  if (!row) redirect(performanceErrorPath(formData.get('returnPath'), 'stale-or-missing-compliance-record'));
  await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'performance.compliance_record_reviewed', entityType: 'performance_compliance_record', entityId: row.id, afterHash: objectHash(parsed) });
  revalidatePath('/performance/operations');
  redirect(performancePath(formData.get('returnPath')));
}

export async function recordPerformanceQualificationStatusAction(formData: FormData) {
  const context = await requirePermission('performance.screening.review');
  const parsed = parsePerformanceForm(z.object({
    driverId: uuid,
    status: z.enum(['qualified','qualification_review_required','temporarily_restricted','legally_ineligible_to_operate']),
    effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    reason: z.string().min(10).max(2000),
    licenseExpiration: z.preprocess((value) => value === '' ? undefined : value, z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
    medicalQualificationStatus: z.enum(['current','expiring','expired','unknown']).optional(),
    clearinghouseStatus: z.enum(['not_applicable','clear','limited_query_required','full_query_required','prohibited','unknown']).optional(),
    accessPurpose: z.string().min(10).max(1000)
  }), formData, '/performance/screening?error=invalid-qualification-status-input');
  if (parsed.status === 'legally_ineligible_to_operate' && !context.roles.some((role) => ['company_owner','executive_management','compliance'].includes(role))) {
    redirect('/performance/screening?error=legal-ineligibility-requires-compliance-authority');
  }
  const id = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const driver = await db.query<{ id: string; contractor_id: string | null }>(`select id,contractor_id from performance_drivers where organization_id=$1 and id=$2`, [context.organizationId, parsed.driverId]);
    if (!driver.rows[0]) redirect('/performance/screening?error=performance-driver-not-found');
    const result = await db.query<{ id: string }>(
      `insert into performance_qualification_statuses(organization_id,driver_id,status,effective_from,reason,license_expiration,medical_qualification_status,clearinghouse_status,access_purpose,synthetic)
       values($1,$2,$3,$4::date,$5,$6::date,$7,$8,$9,true) returning id`,
      [context.organizationId, parsed.driverId, parsed.status, parsed.effectiveFrom, parsed.reason, parsed.licenseExpiration ?? null, parsed.medicalQualificationStatus ?? null, parsed.clearinghouseStatus ?? null, parsed.accessPurpose]
    );
    await db.query(
      `insert into performance_access_logs(organization_id,actor_user_id,actor_type,purpose,resource_type,resource_id,driver_id,access_type)
       values($1,$2,'management',$3,'performance_qualification_status',$4,$5,'screening_review')`,
      [context.organizationId, context.session.userId, parsed.accessPurpose, result.rows[0]!.id, parsed.driverId]
    );
    return { id: result.rows[0]!.id, contractorId: driver.rows[0]!.contractor_id };
  });
  await auditLog({ organizationId: context.organizationId, contractorId: id.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'performance.qualification_status_recorded', entityType: 'performance_qualification_status', entityId: id.id, afterHash: objectHash({ driverId: parsed.driverId, status: parsed.status, effectiveFrom: parsed.effectiveFrom }) });
  revalidatePath('/performance/screening');
  redirect('/performance/screening?status=recorded');
}
