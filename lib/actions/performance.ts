'use server';

import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { auditLog, objectHash } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { requireWritableContractorStatus } from '@/lib/contractor-write-gate';
import { performanceCategoryWeights } from '@/lib/performance/scoring';
import { assertSafePerformanceDataQualityRules, validatePerformancePolicyConfiguration } from '@/lib/performance/policy-config';
import { isIsoDateString } from '@/lib/validation-guards';

const uuid = z.string().uuid();
const rowVersion = z.coerce.number().int().min(1);
const returnPathSchema = z.string().max(300).refine((value) => value.startsWith('/performance'), 'invalid return path');

function safeReturnPath(value: FormDataEntryValue | null, fallback = '/performance') {
  const parsed = returnPathSchema.safeParse(String(value ?? ''));
  return parsed.success ? parsed.data : fallback;
}

function hash(value: unknown) {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export async function createPerformanceCoachingPlanAction(formData: FormData) {
  const context = await requirePermission('performance.coach');
  const parsed = z.object({
    contractorId: uuid,
    driverId: z.preprocess((value) => value === '' ? undefined : value, uuid.optional()),
    snapshotId: z.preprocess((value) => value === '' ? undefined : value, uuid.optional()),
    coachingType: z.enum(['safety','cargo_securement','equipment_stewardship','regulatory_compliance','financial_obligation_support','operational_reliability','revenue_optimization','documentation_assistance']),
    planClassification: z.enum(['legally_required_corrective_action','voluntary_business_development']),
    identifiedIssue: z.string().min(10).max(2000),
    evidenceSummary: z.string().min(10).max(4000),
    applicableStandard: z.string().min(3).max(1000),
    agreedCorrectiveAction: z.string().min(10).max(3000),
    targetCompletionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    returnPath: z.string().optional()
  }).parse(Object.fromEntries(formData));
  if (!isIsoDateString(parsed.targetCompletionDate)) redirect('/performance?error=invalid-target-date');
  if (parsed.planClassification === 'legally_required_corrective_action' && !context.roles.some((role) => ['company_owner','executive_management','compliance'].includes(role))) {
    redirect('/performance?error=legally-required-coaching-needs-compliance-authority');
  }
  const id = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractor = await db.query(`select 1 from contractors where organization_id=$1 and id=$2`, [context.organizationId, parsed.contractorId]);
    if (!contractor.rows[0]) redirect('/performance?error=contractor-not-found');
    if (parsed.driverId) {
      const driver = await db.query(`select 1 from performance_drivers where organization_id=$1 and id=$2`, [context.organizationId, parsed.driverId]);
      if (!driver.rows[0]) redirect('/performance?error=driver-not-found');
    }
    const subject = await db.query<{ contractor_id: string }>(
      `select contractor_id from performance_score_snapshots where organization_id=$1 and id=$2`,
      [context.organizationId, parsed.snapshotId ?? '']
    );
    if (parsed.snapshotId && subject.rows[0]?.contractor_id !== parsed.contractorId) redirect('/performance?error=coaching-snapshot-mismatch');
    const result = await db.query<{ id: string }>(
      `insert into performance_coaching_plans(organization_id,contractor_id,driver_id,coaching_type,plan_classification,identified_issue,evidence_summary,applicable_standard,agreed_corrective_action,responsible_reviewer_user_id,target_completion_date,status)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::date,'open') returning id`,
      [context.organizationId, parsed.contractorId, parsed.driverId ?? null, parsed.coachingType, parsed.planClassification, parsed.identifiedIssue, parsed.evidenceSummary, parsed.applicableStandard, parsed.agreedCorrectiveAction, context.session.userId, parsed.targetCompletionDate]
    );
    return result.rows[0]!.id;
  });
  await auditLog({ organizationId: context.organizationId, contractorId: parsed.contractorId, actorUserId: context.session.userId, actorType: 'management', action: 'performance.coaching_plan_created', entityType: 'performance_coaching_plan', entityId: id, afterHash: objectHash(parsed) });
  revalidatePath('/performance');
  redirect(safeReturnPath(formData.get('returnPath')));
}

export async function updatePerformanceCoachingPlanAction(formData: FormData) {
  const context = await requirePermission('performance.coach');
  const parsed = z.object({
    coachingPlanId: uuid,
    expectedRowVersion: rowVersion,
    status: z.enum(['in_progress','completed','verified_improvement','overdue','cancelled']),
    completionEvidence: z.string().max(3000).optional(),
    followUpReview: z.string().max(3000).optional(),
    measuredImprovement: z.string().max(1000).optional(),
    returnPath: z.string().optional()
  }).parse(Object.fromEntries(formData));
  if (['completed','verified_improvement'].includes(parsed.status) && !parsed.completionEvidence?.trim()) redirect('/performance?error=completion-evidence-required');
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ id: string; contractor_id: string | null }>(
    `update performance_coaching_plans set status=$3,completion_evidence=coalesce($4,completion_evidence),follow_up_review=coalesce($5,follow_up_review),measured_improvement=coalesce($6,measured_improvement),updated_at=now()
      where organization_id=$1 and id=$2 and row_version=$7 returning id,contractor_id`,
    [context.organizationId, parsed.coachingPlanId, parsed.status, parsed.completionEvidence || null, parsed.followUpReview || null, parsed.measuredImprovement || null, parsed.expectedRowVersion]
  ));
  const row = updated.rows[0];
  if (!row) redirect('/performance?error=stale-or-missing-coaching-plan');
  await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'performance.coaching_plan_updated', entityType: 'performance_coaching_plan', entityId: row.id, afterHash: objectHash(parsed) });
  revalidatePath('/performance');
  redirect(safeReturnPath(formData.get('returnPath')));
}

export async function submitPerformanceDisputeAction(formData: FormData) {
  const context = await requireContractorContext('performance.read_self');
  const parsed = z.object({
    snapshotId: z.preprocess((value) => value === '' ? undefined : value, uuid.optional()),
    metricResultId: z.preprocess((value) => value === '' ? undefined : value, uuid.optional()),
    canonicalEventId: z.preprocess((value) => value === '' ? undefined : value, uuid.optional()),
    disagreementText: z.string().min(10).max(4000),
    supportingEvidence: z.string().max(4000).optional()
  }).parse(Object.fromEntries(formData));
  const id = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    await requireWritableContractorStatus(db, context.organizationId, context.contractorId, '/portal/performance?error=contractor-not-active');
    if (parsed.snapshotId) {
      const snapshot = await db.query(`select id from performance_score_snapshots where organization_id=$1 and id=$2 and contractor_id=$3`, [context.organizationId, parsed.snapshotId, context.contractorId]);
      if (!snapshot.rows[0]) redirect('/portal/performance?error=dispute-reference-not-found');
    }
    if (parsed.metricResultId) {
      const metric = await db.query(`select 1 from performance_metric_results where organization_id=$1 and id=$2`, [context.organizationId, parsed.metricResultId]);
      if (!metric.rows[0]) redirect('/portal/performance?error=dispute-reference-not-found');
    }
    if (parsed.canonicalEventId) {
      const event = await db.query(`select 1 from performance_canonical_events where organization_id=$1 and id=$2`, [context.organizationId, parsed.canonicalEventId]);
      if (!event.rows[0]) redirect('/portal/performance?error=dispute-reference-not-found');
    }
    const result = await db.query<{ id: string }>(
      `insert into performance_score_disputes(organization_id,contractor_id,snapshot_id,metric_result_id,canonical_event_id,submitted_by_user_id,disagreement_text,supporting_evidence,acknowledgment_due_at,initial_review_due_at,target_resolution_due_at)
       values($1,$2,$3,$4,$5,$6,$7,$8,now()+interval '2 days',now()+interval '10 days',now()+interval '30 days') returning id`,
      [context.organizationId, context.contractorId, parsed.snapshotId ?? null, parsed.metricResultId ?? null, parsed.canonicalEventId ?? null, context.session.userId, parsed.disagreementText, parsed.supportingEvidence || null]
    );
    return result.rows[0]!.id;
  });
  await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'performance.dispute_submitted', entityType: 'performance_score_dispute', entityId: id, afterHash: objectHash({ snapshotId: parsed.snapshotId, metricResultId: parsed.metricResultId }) });
  revalidatePath('/portal/performance');
  redirect(`/portal/performance?dispute=${encodeURIComponent(id)}`);
}

export async function reviewPerformanceDisputeAction(formData: FormData) {
  const context = await requirePermission('performance.dispute.review');
  const parsed = z.object({
    disputeId: uuid,
    expectedRowVersion: rowVersion,
    status: z.enum(['acknowledged','initial_review','complex_extension','decision_issued','appeal_review','resolved_corrected','resolved_unchanged','closed']),
    decisionText: z.string().max(4000).optional(),
    extensionReason: z.string().max(1000).optional(),
    returnPath: z.string().optional()
  }).parse(Object.fromEntries(formData));
  if (['decision_issued','resolved_corrected','resolved_unchanged','closed'].includes(parsed.status) && (parsed.decisionText ?? '').trim().length < 10) redirect('/performance?error=dispute-decision-required');
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const existing = await db.query<{ submitted_by_user_id: string | null }>(`select submitted_by_user_id from performance_score_disputes where organization_id=$1 and id=$2`, [context.organizationId, parsed.disputeId]);
    if (!existing.rows[0]) redirect('/performance?error=dispute-not-found');
    if (existing.rows[0].submitted_by_user_id === context.session.userId) redirect('/performance?error=independent-dispute-review-required');
    return db.query<{ id: string; contractor_id: string | null }>(
      `update performance_score_disputes set status=$3,decision_text=coalesce($4,decision_text),extension_reason=coalesce($5,extension_reason),reviewer_user_id=$6,decided_at=case when $3 in ('decision_issued','resolved_corrected','resolved_unchanged','closed') then now() else decided_at end,updated_at=now()
        where organization_id=$1 and id=$2 and row_version=$7 returning id,contractor_id`,
      [context.organizationId, parsed.disputeId, parsed.status, parsed.decisionText || null, parsed.extensionReason || null, context.session.userId, parsed.expectedRowVersion]
    );
  });
  const row = updated.rows[0];
  if (!row) redirect('/performance?error=stale-or-missing-performance-dispute');
  await auditLog({ organizationId: context.organizationId, contractorId: row.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'performance.dispute_reviewed', entityType: 'performance_score_dispute', entityId: row.id, afterHash: objectHash(parsed) });
  revalidatePath('/performance');
  redirect(safeReturnPath(formData.get('returnPath')));
}

function numericField(formData: FormData, name: string, fallback: number, options: { min?: number; max?: number } = {}) {
  const raw = String(formData.get(name) ?? '').trim();
  const value = raw === '' ? fallback : Number(raw);
  if (!Number.isFinite(value) || value < (options.min ?? -1_000_000) || value > (options.max ?? 1_000_000)) throw new Error(`invalid numeric performance policy field ${name}`);
  return value;
}

export async function createPerformancePolicyDraftAction(formData: FormData) {
  const context = await requirePermission('performance.manage');
  const parsed = z.object({
    sourceVersionId: uuid,
    effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  }).parse(Object.fromEntries(formData));
  const versionId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const source = await db.query<{
      id: string; policy_id: string; version_number: number; category_weights: Record<string, number>; safety_ceilings: Record<string, number>; exposure_requirements: Record<string, unknown>; recency_weights: Record<string, unknown>; data_quality_rules: Record<string, unknown>; prohibited_use_rules: Record<string, unknown>;
    }>(`select id,policy_id,version_number,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules from performance_scorecard_policy_versions where organization_id=$1 and id=$2`, [context.organizationId, parsed.sourceVersionId]);
    const sourceRow = source.rows[0];
    if (!sourceRow) throw new Error('source performance policy version not found');
    const next = await db.query<{ next: string }>(`select coalesce(max(version_number),0)+1 next from performance_scorecard_policy_versions where organization_id=$1 and policy_id=$2`, [context.organizationId, sourceRow.policy_id]);
    const categoryWeights = Object.fromEntries(Object.keys(performanceCategoryWeights).map((category) => [category, numericField(formData, `weight:${category}`, Number(sourceRow.category_weights[category] ?? 0), { min: 0, max: 100 })]));
    const weightTotal = Object.values(categoryWeights).reduce((sum, value) => sum + value, 0);
    if (Math.abs(weightTotal - 100) > 0.0001) throw new Error('performance category weights must total 100');
    const safetyCeilings = {
      serious: numericField(formData, 'ceiling:serious', Number(sourceRow.safety_ceilings.serious ?? 79), { min: 0, max: 100 }),
      major: numericField(formData, 'ceiling:major', Number(sourceRow.safety_ceilings.major ?? 59), { min: 0, max: 100 }),
      critical: numericField(formData, 'ceiling:critical', Number(sourceRow.safety_ceilings.critical ?? 39), { min: 0, max: 100 })
    };
    const exposureRequirements: Record<string, unknown> = {
      ...sourceRow.exposure_requirements,
      minimumElapsedDays: numericField(formData, 'exposure:minimumElapsedDays', Number(sourceRow.exposure_requirements.minimumElapsedDays ?? 21), { min: 1, max: 365 }),
      standardCoveragePercent: numericField(formData, 'quality:standardCoveragePercent', Number(sourceRow.exposure_requirements.standardCoveragePercent ?? 85), { min: 50, max: 100 }),
      provisionalCoveragePercent: numericField(formData, 'quality:provisionalCoveragePercent', Number(sourceRow.exposure_requirements.provisionalCoveragePercent ?? 70), { min: 0, max: 100 })
    };
    if (Number(exposureRequirements.provisionalCoveragePercent) >= Number(exposureRequirements.standardCoveragePercent)) {
      throw new Error('provisional coverage threshold must be below the standard coverage threshold');
    }
    const applicableSubjectTypes = ['driver', 'contractor'].filter((subject) => formData.get(`population:subject:${subject}`) === 'on');
    if (applicableSubjectTypes.length === 0) throw new Error('at least one performance subject population must remain applicable');
    const driverTypeChoices = ['company_driver','owner_operator','lease_purchase_contractor','contractor_owned_tractor','additional_contractor_driver','team_driver'];
    const applicableDriverTypes = driverTypeChoices.filter((driverType) => formData.get(`population:driver:${driverType}`) === 'on');
    if (applicableSubjectTypes.includes('driver') && applicableDriverTypes.length === 0) throw new Error('at least one driver population must remain applicable when driver scoring is enabled');
    exposureRequirements.applicableSubjectTypes = applicableSubjectTypes;
    exposureRequirements.applicableDriverTypes = applicableDriverTypes;
    const recencyWeights: Record<string, unknown> = {
      ...sourceRow.recency_weights,
      lookbackDays: numericField(formData, 'recency:lookbackDays', Number(sourceRow.recency_weights.lookbackDays ?? 90), { min: 30, max: 365 }),
      days0To30: numericField(formData, 'recency:days0To30', Number(sourceRow.recency_weights.days0To30 ?? 1), { min: 0, max: 1 }),
      days31To60: numericField(formData, 'recency:days31To60', Number(sourceRow.recency_weights.days31To60 ?? 0.75), { min: 0, max: 1 }),
      days61To90: numericField(formData, 'recency:days61To90', Number(sourceRow.recency_weights.days61To90 ?? 0.5), { min: 0, max: 1 }),
      days91Plus: numericField(formData, 'recency:days91Plus', Number(sourceRow.recency_weights.days91Plus ?? 0.25), { min: 0, max: 1 })
    };
    if (!(Number(recencyWeights.days0To30) >= Number(recencyWeights.days31To60) && Number(recencyWeights.days31To60) >= Number(recencyWeights.days61To90) && Number(recencyWeights.days61To90) >= Number(recencyWeights.days91Plus))) {
      throw new Error('recency weights must be non-increasing for older periods');
    }
    const dataQualityRules: Record<string, unknown> = {
      ...sourceRow.data_quality_rules,
      missingData: 'provisional_or_insufficient',
      noPerfectScoreForOutages: true,
      outageExposureHandling: 'exclude_unverified_numerator_and_denominator',
      duplicateEventHandling: 'merge_canonical_before_scoring',
      protectedEventHandling: 'exclude_from_score'
    };
    validatePerformancePolicyConfiguration({ categoryWeights, safetyCeilings, exposureRequirements, recencyWeights });
    assertSafePerformanceDataQualityRules(dataQualityRules);
    const version = await db.query<{ id: string }>(
      `insert into performance_scorecard_policy_versions(organization_id,policy_id,version_number,status,effective_from,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,config_hash,created_by)
       values($1,$2,$3,'draft',$4::date,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9::jsonb,$10::jsonb,'pending',$11) returning id`,
      [context.organizationId, sourceRow.policy_id, Number(next.rows[0]!.next), parsed.effectiveFrom, JSON.stringify(categoryWeights), JSON.stringify(safetyCeilings), JSON.stringify(exposureRequirements), JSON.stringify(recencyWeights), JSON.stringify(dataQualityRules), JSON.stringify(sourceRow.prohibited_use_rules), context.session.userId]
    );
    const newVersionId = version.rows[0]!.id;
    const definitions = await db.query<{
      id: string; category_code: string; metric_code: string; display_name: string; max_points: string; direction: string; exposure_type: string; standard_exposure_unit: string; target_rate: string; zero_threshold: string; minimum_exposure: string; severity_weight_map: unknown; enabled: boolean; display_order: number;
    }>(`select * from performance_metric_definitions where organization_id=$1 and policy_version_id=$2 order by display_order,metric_code`, [context.organizationId, parsed.sourceVersionId]);
    const metricConfigurations: Array<Record<string, unknown>> = [];
    for (const definition of definitions.rows) {
      const prefix = `metric:${definition.metric_code}`;
      const metricConfiguration = {
        metricCode: definition.metric_code,
        maxPoints: numericField(formData, `${prefix}:maxPoints`, Number(definition.max_points), { min: 0.0001, max: 100 }),
        targetRate: numericField(formData, `${prefix}:targetRate`, Number(definition.target_rate)),
        zeroThreshold: numericField(formData, `${prefix}:zeroThreshold`, Number(definition.zero_threshold)),
        minimumExposure: numericField(formData, `${prefix}:minimumExposure`, Number(definition.minimum_exposure), { min: 0 }),
        enabled: formData.get(`${prefix}:enabled`) === 'on'
      };
      metricConfigurations.push(metricConfiguration);
      await db.query(
        `insert into performance_metric_definitions(organization_id,policy_version_id,category_code,metric_code,display_name,max_points,direction,exposure_type,standard_exposure_unit,target_rate,zero_threshold,minimum_exposure,severity_weight_map,enabled,display_order)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15)`,
        [
          context.organizationId, newVersionId, definition.category_code, definition.metric_code, definition.display_name,
          metricConfiguration.maxPoints,
          definition.direction, definition.exposure_type, definition.standard_exposure_unit,
          metricConfiguration.targetRate,
          metricConfiguration.zeroThreshold,
          metricConfiguration.minimumExposure,
          JSON.stringify(definition.severity_weight_map ?? {}), metricConfiguration.enabled, definition.display_order
        ]
      );
    }
    const copied = await db.query<{ category_code: string; total: string }>(`select category_code,sum(max_points)::text total from performance_metric_definitions where organization_id=$1 and policy_version_id=$2 and enabled=true group by category_code`, [context.organizationId, newVersionId]);
    for (const row of copied.rows) {
      if (Math.abs(Number(row.total) - Number(categoryWeights[row.category_code] ?? 0)) > 0.0001) throw new Error(`enabled metric points for ${row.category_code} must equal category weight`);
    }
    const configHash = hash({ categoryWeights, safetyCeilings, exposureRequirements, recencyWeights, dataQualityRules, metrics: metricConfigurations, effectiveFrom: parsed.effectiveFrom });
    await db.query(`update performance_scorecard_policy_versions set config_hash=$3 where organization_id=$1 and id=$2`, [context.organizationId, newVersionId, configHash]);
    return newVersionId;
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'performance.policy_draft_created', entityType: 'performance_scorecard_policy_version', entityId: versionId });
  revalidatePath('/performance/policy');
  redirect('/performance/policy?draft=created');
}

export async function transitionPerformancePolicyVersionAction(formData: FormData) {
  const context = await requirePermission('performance.manage');
  const parsed = z.object({ policyVersionId: uuid, expectedRowVersion: rowVersion, transition: z.enum(['submit','approve_synthetic','reject']) }).parse(Object.fromEntries(formData));
  const updated = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const existing = await db.query<{ status: string; created_by: string | null; category_weights: Record<string, number>; safety_ceilings: Record<string, number>; exposure_requirements: Record<string, unknown>; recency_weights: Record<string, unknown>; data_quality_rules: Record<string, unknown> }>(`select status,created_by,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules from performance_scorecard_policy_versions where organization_id=$1 and id=$2`, [context.organizationId, parsed.policyVersionId]);
    const row = existing.rows[0];
    if (!row) throw new Error('performance policy version not found');
    validatePerformancePolicyConfiguration({ categoryWeights: row.category_weights, safetyCeilings: row.safety_ceilings, exposureRequirements: row.exposure_requirements, recencyWeights: row.recency_weights });
    assertSafePerformanceDataQualityRules(row.data_quality_rules);
    if (parsed.transition === 'submit' && row.status !== 'draft') throw new Error('only draft policy versions can be submitted');
    if (['submit','approve_synthetic'].includes(parsed.transition)) {
      const consistency = await db.query<{ weight_total: string; mismatched_categories: string; enabled_total: string }>(
        `select
          (select coalesce(sum(value::numeric),0) from jsonb_each_text(category_weights))::text weight_total,
          (select count(*) from (select category_code,sum(max_points) metric_total from performance_metric_definitions where organization_id=$1 and policy_version_id=$2 and enabled=true group by category_code) metrics where abs(metric_total - coalesce((select category_weights->>metrics.category_code from performance_scorecard_policy_versions where organization_id=$1 and id=$2)::numeric,0)) > 0.0001)::text mismatched_categories,
          (select coalesce(sum(max_points),0) from performance_metric_definitions where organization_id=$1 and policy_version_id=$2 and enabled=true)::text enabled_total
         from performance_scorecard_policy_versions where organization_id=$1 and id=$2`,
        [context.organizationId, parsed.policyVersionId]
      );
      const check = consistency.rows[0];
      if (!check || Math.abs(Number(check.weight_total) - 100) > 0.0001 || Number(check.mismatched_categories) !== 0 || Math.abs(Number(check.enabled_total) - 100) > 0.0001) {
        throw new Error('performance policy category weights and enabled metric points must each total 100');
      }
    }
    if (parsed.transition === 'approve_synthetic') {
      if (row.status !== 'pending_management_approval') throw new Error('policy version must be pending approval');
      if (row.created_by === context.session.userId) throw new Error('policy creator cannot approve the same version');
    }
    if (parsed.transition === 'reject' && !['draft','pending_management_approval'].includes(row.status)) throw new Error('only draft or pending policy versions can be rejected');
    const status = parsed.transition === 'submit' ? 'pending_management_approval' : parsed.transition === 'approve_synthetic' ? 'approved_for_synthetic_modeling' : 'rejected';
    return db.query<{ id: string }>(
      `update performance_scorecard_policy_versions set status=$3,management_approved_by=case when $3='approved_for_synthetic_modeling' then $4 else management_approved_by end,management_approved_at=case when $3='approved_for_synthetic_modeling' then now() else management_approved_at end,immutable=case when $3='approved_for_synthetic_modeling' then true else immutable end
       where organization_id=$1 and id=$2 and row_version=$5
         and (($3='pending_management_approval' and status='draft') or ($3='approved_for_synthetic_modeling' and status='pending_management_approval') or ($3='rejected' and status in ('draft','pending_management_approval')))
       returning id`,
      [context.organizationId, parsed.policyVersionId, status, context.session.userId, parsed.expectedRowVersion]
    );
  });
  if (!updated.rows[0]) throw new Error('performance policy version changed or transition is no longer valid');
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: `performance.policy_${parsed.transition}`, entityType: 'performance_scorecard_policy_version', entityId: updated.rows[0]?.id ?? parsed.policyVersionId, afterHash: objectHash(parsed) });
  revalidatePath('/performance/policy');
  redirect('/performance/policy?policy=updated');
}
