import type { PoolClient } from 'pg';
import {
  calculateCategoryScore,
  calculateComposite,
  calculateMetric,
  performanceCategoryWeights,
  stableCalculationHash,
  type CategoryAssessment,
  type ConfidenceStatus,
  type MetricObservation,
  type PerformanceCategory,
  type PerformanceMetricDefinition
} from './scoring';

type DbMetricDefinition = PerformanceMetricDefinition & { id: string };

type DbMetricDefinitionRow = {
  id: string;
  category_code: PerformanceCategory;
  metric_code: string;
  display_name: string;
  max_points: number;
  direction: PerformanceMetricDefinition['direction'];
  exposure_type: string;
  standard_exposure_unit: number;
  target_rate: number;
  zero_threshold: number;
  minimum_exposure: number;
};

type ObservationRow = {
  contractor_id: string | null;
  driver_id: string | null;
  subject_type: 'driver' | 'contractor';
  metric_code: string;
  period_start: string;
  period_end: string;
  numerator: string | null;
  denominator: string | null;
  confidence_status: ConfidenceStatus;
  applicable: boolean;
  exclusion_reason: string | null;
  source_references: unknown;
};

export type PerformanceCalculationSummary = {
  policyVersionId: string;
  periodType: string;
  snapshotsInserted: number;
  metricResultsInserted: number;
  snapshotsAlreadyExisting: number;
};

function numeric(value: string | number | null): number | null {
  if (value === null) return null;
  return Number(value);
}

export async function calculatePerformanceSnapshots(
  db: PoolClient,
  organizationId: string,
  options: { periodType?: string; periodEnd?: string; subjectType?: 'driver' | 'contractor' } = {}
): Promise<PerformanceCalculationSummary> {
  const periodType = options.periodType ?? 'calendar_month';
  const policy = await db.query<{ id: string; policy_id: string; category_weights: Record<string, number>; safety_ceilings: Record<string, number> }>(
    `select id,policy_id,category_weights,safety_ceilings from performance_scorecard_policy_versions
      where organization_id=$1 and status in ('approved_for_synthetic_modeling','approved_for_shadow','active')
        and exists(select 1 from performance_metric_definitions md where md.organization_id=performance_scorecard_policy_versions.organization_id and md.policy_version_id=performance_scorecard_policy_versions.id and md.enabled=true)
      order by effective_from desc, version_number desc limit 1`,
    [organizationId]
  );
  const policyVersion = policy.rows[0];
  if (!policyVersion) throw new Error('no approved performance scorecard policy version');

  const definitionsResult = await db.query<DbMetricDefinitionRow>(
    `select id,category_code,metric_code,display_name,max_points::float8,direction,exposure_type,standard_exposure_unit::float8,target_rate::float8,zero_threshold::float8,minimum_exposure::float8
       from performance_metric_definitions
      where organization_id=$1 and policy_version_id=$2 and enabled=true
      order by display_order,metric_code`,
    [organizationId, policyVersion.id]
  );
  const definitions: DbMetricDefinition[] = definitionsResult.rows.map((row) => ({
    id: row.id,
    category: row.category_code,
    code: row.metric_code,
    displayName: row.display_name,
    maxPoints: Number(row.max_points),
    direction: row.direction,
    exposureType: row.exposure_type,
    standardExposureUnit: Number(row.standard_exposure_unit),
    targetRate: Number(row.target_rate),
    zeroThreshold: Number(row.zero_threshold),
    minimumExposure: Number(row.minimum_exposure)
  }));
  if (definitions.length === 0) throw new Error('performance policy has no enabled metric definitions');

  const params: unknown[] = [organizationId, periodType];
  let filters = '';
  if (options.periodEnd) {
    params.push(options.periodEnd);
    filters += ` and period_end = $${params.length}::date`;
  }
  if (options.subjectType) {
    params.push(options.subjectType);
    filters += ` and subject_type = $${params.length}`;
  }
  const observations = await db.query<ObservationRow>(
    `select contractor_id,driver_id,subject_type,metric_code,period_start::text,period_end::text,numerator::text,denominator::text,confidence_status,applicable,exclusion_reason,source_references
       from performance_metric_observations
      where organization_id=$1 and period_type=$2 ${filters}
      order by subject_type,contractor_id,driver_id,period_end,metric_code`,
    params
  );

  const groups = new Map<string, ObservationRow[]>();
  for (const row of observations.rows) {
    const key = [row.subject_type, row.contractor_id ?? '', row.driver_id ?? '', row.period_start, row.period_end].join('|');
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  let snapshotsInserted = 0;
  let metricResultsInserted = 0;
  let snapshotsAlreadyExisting = 0;

  for (const rows of groups.values()) {
    const first = rows[0]!;
    const byMetric = new Map(rows.map((row) => [row.metric_code, row]));
    const metricCalculations = definitions.map((definition) => {
      const row = byMetric.get(definition.code);
      const input: MetricObservation = row
        ? {
            numerator: numeric(row.numerator),
            denominator: numeric(row.denominator),
            applicable: row.applicable,
            confidenceStatus: row.confidence_status,
            ...(row.exclusion_reason ? { exclusionReason: row.exclusion_reason } : {}),
            sourceReferences: Array.isArray(row.source_references) ? row.source_references : []
          }
        : { numerator: null, denominator: null, confidenceStatus: 'missing_source_data' };
      return calculateMetric(definition, input);
    });

    const categories = (Object.keys(performanceCategoryWeights) as PerformanceCategory[]).map((category) => {
      const assessment = calculateCategoryScore(category, metricCalculations);
      return { ...assessment, weight: Number(policyVersion.category_weights?.[category] ?? performanceCategoryWeights[category]) };
    }) satisfies CategoryAssessment[];

    const gateParams = [organizationId, first.period_end, first.period_start];
    let subjectFilter = '';
    if (first.subject_type === 'driver') {
      gateParams.push(first.driver_id ?? '');
      subjectFilter = 'and driver_id=$4';
    } else {
      gateParams.push(first.contractor_id ?? '');
      subjectFilter = 'and contractor_id=$4';
    }
    const gates = await db.query<{ gate_level: string; status: 'review_required' | 'active' | 'temporarily_restricted' | 'resolved' | 'expired' | 'dismissed' }>(
      `select gate_level,status from performance_safety_gates
        where organization_id=$1 and activated_at <= $2::date + interval '1 day'
          and (resolved_at is null or resolved_at >= $3::date)
          ${subjectFilter}`,
      gateParams
    );
    const configuredCeilings = gates.rows
      .filter((row) => ['review_required', 'active', 'temporarily_restricted'].includes(row.status))
      .map((row) => {
        const fallback = { serious: 79, major: 59, critical: 39 }[row.gate_level as 'serious' | 'major' | 'critical'] ?? 100;
        const configured = Number(policyVersion.safety_ceilings?.[row.gate_level] ?? fallback);
        return Number.isFinite(configured) ? Math.max(0, Math.min(100, configured)) : fallback;
      });
    const ceiling = configuredCeilings.length ? Math.min(...configuredCeilings) : 100;
    const composite = calculateComposite({ categories, activeSafetyCeiling: ceiling });
    const calculationHash = stableCalculationHash({
      policyVersionId: policyVersion.id,
      subjectType: first.subject_type,
      contractorId: first.contractor_id,
      driverId: first.driver_id,
      periodType,
      periodStart: first.period_start,
      periodEnd: first.period_end,
      categoryWeights: policyVersion.category_weights,
      safetyCeilings: policyVersion.safety_ceilings,
      definitions: definitions.map((definition) => ({ code: definition.code, maxPoints: definition.maxPoints, targetRate: definition.targetRate, zeroThreshold: definition.zeroThreshold })),
      observations: rows.map((row) => ({ metric: row.metric_code, numerator: row.numerator, denominator: row.denominator, confidence: row.confidence_status, applicable: row.applicable })),
      composite
    });

    const inserted = await db.query<{ id: string }>(
      `insert into performance_score_snapshots(
         organization_id,contractor_id,driver_id,subject_type,policy_version_id,period_type,period_start,period_end,
         raw_score,final_score,grade,classification,safety_ceiling,coverage_percent,rating_status,lower_bound_score,upper_bound_score,
         calculation_hash,explanation,synthetic
       ) values($1,$2,$3,$4,$5,$6,$7::date,$8::date,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb,true)
       on conflict do nothing returning id`,
      [
        organizationId,
        first.contractor_id,
        first.driver_id,
        first.subject_type,
        policyVersion.id,
        periodType,
        first.period_start,
        first.period_end,
        composite.rawScore,
        composite.finalScore,
        composite.grade,
        composite.classification,
        composite.safetyCeiling,
        composite.coveragePercent,
        composite.ratingStatus,
        composite.lowerBoundScore,
        composite.upperBoundScore,
        calculationHash,
        JSON.stringify(composite.explanation)
      ]
    );
    const snapshotId = inserted.rows[0]?.id;
    if (!snapshotId) {
      snapshotsAlreadyExisting += 1;
      continue;
    }
    snapshotsInserted += 1;

    for (const result of metricCalculations) {
      const definitionId = definitions.find((definition) => definition.code === result.definition.code)?.id;
      if (!definitionId) continue;
      const sourceRow = byMetric.get(result.definition.code);
      const insertedMetric = await db.query<{ id: string }>(
        `insert into performance_metric_results(
           organization_id,contractor_id,snapshot_id,metric_definition_id,category_code,metric_code,max_points,earned_points,lost_points,
           numerator,denominator,observed_value,target_rate,zero_threshold,confidence_status,exclusion_reason,reason_codes,source_references,calculation_formula,improvement_explanation
         ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18::jsonb,$19,$20)
         on conflict do nothing returning id`,
        [
          organizationId,
          first.contractor_id,
          snapshotId,
          definitionId,
          result.definition.category,
          result.definition.code,
          result.definition.maxPoints,
          result.earnedPoints,
          result.lostPoints,
          numeric(sourceRow?.numerator ?? null),
          numeric(sourceRow?.denominator ?? null),
          result.observedValue,
          result.definition.targetRate,
          result.definition.zeroThreshold,
          result.confidenceStatus,
          result.exclusionReason,
          result.reasonCodes,
          JSON.stringify(Array.isArray(sourceRow?.source_references) ? sourceRow?.source_references : []),
          result.formula,
          result.lostPoints && result.lostPoints > 0 ? `Potential recoverable points: ${result.lostPoints}. Review verified reason codes and source evidence; do not treat unresolved or protected records as penalties.` : null
        ]
      );
      if (insertedMetric.rows[0]) metricResultsInserted += 1;
    }
  }

  return { policyVersionId: policyVersion.id, periodType, snapshotsInserted, metricResultsInserted, snapshotsAlreadyExisting };
}
