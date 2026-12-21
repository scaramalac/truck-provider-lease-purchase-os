import type { PoolClient } from 'pg';
import {
  calculateCategoryScore,
  calculateComposite,
  calculateMetric,
  performanceCategoryWeights,
  safetyCeilingForGateLevel,
  stableCalculationHash,
  type CategoryAssessment,
  type ConfidenceStatus,
  type MetricObservation,
  type PerformanceCategory,
  type PerformanceMetricDefinition
} from './scoring';
import { assertSafePerformanceDataQualityRules } from './policy-config';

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

export type PerformanceSourceObservationRow = {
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
  driver_type?: string | null;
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

function configuredNumber(configuration: Record<string, unknown> | undefined, key: string, fallback: number): number {
  const value = Number(configuration?.[key]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function configuredNonNegativeNumber(configuration: Record<string, unknown> | undefined, key: string, fallback: number): number {
  const value = Number(configuration?.[key]);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function monthIndex(periodEnd: string): number {
  const [year = 0, month = 0] = periodEnd.slice(0, 7).split('-').map(Number);
  return year * 12 + month;
}

function rollingPeriodStart(periodEnd: string, lookbackMonths: number): string {
  const [year = 0, month = 1] = periodEnd.slice(0, 7).split('-').map(Number);
  return new Date(Date.UTC(year, month - lookbackMonths, 1)).toISOString().slice(0, 10);
}

function recencyWeight(monthsAgo: number, recencyWeights: Record<string, unknown>): number {
  if (monthsAgo <= 0) return configuredNonNegativeNumber(recencyWeights, 'days0To30', 1);
  if (monthsAgo === 1) return configuredNonNegativeNumber(recencyWeights, 'days31To60', 0.75);
  if (monthsAgo === 2) return configuredNonNegativeNumber(recencyWeights, 'days61To90', 0.5);
  return configuredNonNegativeNumber(recencyWeights, 'days91Plus', 0.25);
}

function configuredStringArray(configuration: Record<string, unknown> | undefined, key: string): string[] {
  const value = configuration?.[key];
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];
}

function populationAllowsSubject(row: PerformanceSourceObservationRow, exposureRequirements: Record<string, unknown>): boolean {
  const subjectTypes = configuredStringArray(exposureRequirements, 'applicableSubjectTypes');
  if (subjectTypes.length > 0 && !subjectTypes.includes(row.subject_type)) return false;
  if (row.subject_type === 'contractor') return true;
  const driverTypes = configuredStringArray(exposureRequirements, 'applicableDriverTypes');
  return driverTypes.length === 0 || driverTypes.includes(row.driver_type ?? '');
}

export function combineRollingObservations(rows: PerformanceSourceObservationRow[], periodEnd: string, lookbackMonths: number, recencyWeights: Record<string, unknown>): PerformanceSourceObservationRow[] {
  const endMonth = monthIndex(periodEnd);
  const grouped = new Map<string, PerformanceSourceObservationRow[]>();
  for (const row of rows) {
    const age = endMonth - monthIndex(row.period_end);
    if (age < 0 || age >= lookbackMonths) continue;
    const key = [row.subject_type, row.contractor_id ?? '', row.driver_id ?? '', row.metric_code].join('|');
    grouped.set(key, [...(grouped.get(key) ?? []), row]);
  }
  const periodStart = rollingPeriodStart(periodEnd, lookbackMonths);
  return [...grouped.values()].map((group) => {
    const first = group[0]!;
    let numerator = 0;
    let denominator = 0;
    let hasNumerator = false;
    let hasDenominator = false;
    const sourceReferences: unknown[] = [];
    for (const row of group) {
      const weight = recencyWeight(endMonth - monthIndex(row.period_end), recencyWeights);
      const evidenceUsable = !['missing_source_data', 'under_investigation', 'disputed', 'excluded', 'not_applicable'].includes(row.confidence_status);
      if (evidenceUsable && row.numerator !== null) {
        numerator += Number(row.numerator) * weight;
        hasNumerator = true;
      }
      if (evidenceUsable && row.denominator !== null) {
        denominator += Number(row.denominator) * weight;
        hasDenominator = true;
      }
      if (Array.isArray(row.source_references)) sourceReferences.push(...row.source_references);
    }
    const applicable = group.some((row) => row.applicable);
    const completeRows = group.filter((row) => row.confidence_status === 'complete').length;
    const confidenceStatus: ConfidenceStatus = !applicable
      ? 'not_applicable'
      : group.some((row) => row.confidence_status === 'under_investigation')
        ? 'under_investigation'
        : group.some((row) => row.confidence_status === 'disputed')
          ? 'disputed'
          : completeRows === group.length && group.length >= lookbackMonths
            ? 'complete'
            : group.some((row) => row.confidence_status === 'missing_source_data') && completeRows === 0
              ? 'missing_source_data'
              : 'provisional';
    return {
      contractor_id: first.contractor_id,
      driver_id: first.driver_id,
      subject_type: first.subject_type,
      metric_code: first.metric_code,
      period_start: periodStart,
      period_end: periodEnd,
      numerator: hasNumerator ? String(Math.round(numerator * 1_000_000) / 1_000_000) : null,
      denominator: hasDenominator ? String(Math.round(denominator * 1_000_000) / 1_000_000) : null,
      confidence_status: confidenceStatus,
      applicable,
      exclusion_reason: group.find((row) => row.exclusion_reason)?.exclusion_reason ?? null,
      source_references: [...sourceReferences, { recencyWeighting: recencyWeights, windowMonths: lookbackMonths, sourcePeriods: group.map((row) => row.period_end) }]
    } satisfies PerformanceSourceObservationRow;
  });
}

const equalCalendarWeights = { days0To30: 1, days31To60: 1, days61To90: 1, days91Plus: 1 };

function monthNumber(periodEnd: string): number {
  return Number(periodEnd.slice(5, 7));
}

function yearNumber(periodEnd: string): number {
  return Number(periodEnd.slice(0, 4));
}

export function combineCalendarObservations(rows: PerformanceSourceObservationRow[], periodType: string, endPeriod: string): PerformanceSourceObservationRow[] {
  if (periodType === 'calendar_quarter') {
    if (![3, 6, 9, 12].includes(monthNumber(endPeriod))) return [];
    return combineRollingObservations(rows, endPeriod, 3, equalCalendarWeights);
  }
  if (periodType === 'year_to_date') {
    const elapsedMonths = monthNumber(endPeriod);
    const yearRows = rows.filter((row) => yearNumber(row.period_end) === yearNumber(endPeriod));
    return combineRollingObservations(yearRows, endPeriod, elapsedMonths, equalCalendarWeights);
  }
  if (periodType === 'lifetime') {
    const earliestPeriodEnd = rows.map((row) => row.period_end).sort()[0] ?? endPeriod;
    const lookbackMonths = Math.max(1, monthIndex(endPeriod) - monthIndex(earliestPeriodEnd) + 1);
    return combineRollingObservations(rows, endPeriod, lookbackMonths, equalCalendarWeights).map((row) => {
      const earliest = rows
        .filter((source) => source.subject_type === row.subject_type && source.contractor_id === row.contractor_id && source.driver_id === row.driver_id && source.metric_code === row.metric_code)
        .map((source) => source.period_start)
        .sort()[0];
      return earliest ? { ...row, period_start: earliest } : row;
    });
  }
  return [];
}

const rollingPeriodDays: Record<string, number> = {
  rolling_30: 30,
  rolling_90: 90,
  rolling_180: 180,
  rolling_365: 365
};

/**
 * Point-in-time performance snapshot contract (CTO adjudication `1c148df`, Security-countersigned):
 * the semantics are as-of — "what would the performance computation have produced as of an
 * arbitrary periodEnd." When the requested periodEnd has NO exact source observation end,
 * the function SYNTHESIZES a trailing-window aggregate: for rolling periods it combines the
 * observations whose period_end month falls inside the lookback window ending at the requested
 * end month (age 0..lookbackMonths-1, recency-weighted). Observations after the requested end
 * are always excluded; emitting zero rows for an unobserved as-of end is NOT the contract.
 * Regression coverage: tests/unit/performance-trailing-window-contract.test.ts
 */
export async function calculatePerformanceSnapshots(
  db: PoolClient,
  organizationId: string,
  options: { periodType?: string; periodEnd?: string; subjectType?: 'driver' | 'contractor' } = {}
): Promise<PerformanceCalculationSummary> {
  const periodType = options.periodType ?? 'calendar_month';
  const policy = await db.query<{ id: string; policy_id: string; category_weights: Record<string, number>; safety_ceilings: Record<string, number>; exposure_requirements: Record<string, unknown>; recency_weights: Record<string, unknown>; data_quality_rules: Record<string, unknown> }>(
    `select id,policy_id,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules from performance_scorecard_policy_versions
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
  assertSafePerformanceDataQualityRules(policyVersion.data_quality_rules);

  const isRollingPeriod = periodType in rollingPeriodDays;
  const isMonthlyAggregatePeriod = isRollingPeriod || ['calendar_quarter', 'year_to_date', 'lifetime'].includes(periodType);
  const sourcePeriodType = isMonthlyAggregatePeriod ? 'calendar_month' : periodType;
  const observationSelectBase = `select o.contractor_id,o.driver_id,o.subject_type,o.metric_code,o.period_start::text,o.period_end::text,o.numerator::text,o.denominator::text,o.confidence_status,o.applicable,o.exclusion_reason,pd.driver_type,o.source_references
       from performance_metric_observations o left join performance_drivers pd on pd.id=o.driver_id and pd.organization_id=o.organization_id
      where o.organization_id=$1 and o.period_type=$2`;
  const observationOrder = ' order by o.subject_type,o.contractor_id,o.driver_id,o.period_end,o.metric_code';
  // Aggregate period types combine earlier calendar months, so a requested periodEnd
  // bounds the fetch to the window's history (<=) instead of a single month (=).
  const observationPeriodClause = options.periodEnd
    ? isMonthlyAggregatePeriod ? ' and o.period_end <= $3::date' : ' and o.period_end = $3::date'
    : '';
  const observationParams: (string | undefined)[] = [organizationId, sourcePeriodType];
  if (options.periodEnd) observationParams.push(options.periodEnd);
  if (options.subjectType) observationParams.push(options.subjectType);
  const observations = await db.query<PerformanceSourceObservationRow>(
    observationSelectBase + observationPeriodClause + (options.subjectType ? ` and o.subject_type = $${observationParams.length}` : '') + observationOrder,
    observationParams
  );
  const populationFilteredObservations = observations.rows.filter((row) => populationAllowsSubject(row, policyVersion.exposure_requirements));
  const observationRows = isMonthlyAggregatePeriod
    ? (options.periodEnd ? [options.periodEnd] : [...new Set(populationFilteredObservations.map((row) => row.period_end))].sort()).flatMap((endPeriod) => {
        if (isRollingPeriod) {
          const lookbackDays = periodType === 'rolling_90'
            ? configuredNumber(policyVersion.recency_weights, 'lookbackDays', 90)
            : rollingPeriodDays[periodType] ?? 90;
          const lookbackMonths = Math.max(1, Math.min(12, Math.ceil(lookbackDays / 30)));
          return combineRollingObservations(populationFilteredObservations, endPeriod, lookbackMonths, policyVersion.recency_weights);
        }
        return combineCalendarObservations(populationFilteredObservations, periodType, endPeriod);
      })
    : populationFilteredObservations;

  const groups = new Map<string, PerformanceSourceObservationRow[]>();
  for (const row of observationRows) {
    const key = [row.subject_type, row.contractor_id ?? '', row.driver_id ?? '', row.period_start, row.period_end].join('|');
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  let snapshotsInserted = 0;
  let metricResultsInserted = 0;
  let snapshotsAlreadyExisting = 0;

  // Safety-gate evidence is shared across subjects in the same window; fetch once
  // per distinct period instead of once per snapshot group.
  const gatesByPeriod = new Map<string, { contractor_id: string | null; driver_id: string | null; gate_level: string; status: string }[]>();
  async function gatesForPeriod(periodStart: string, periodEnd: string) {
    const key = `${periodStart}|${periodEnd}`;
    const cached = gatesByPeriod.get(key);
    if (cached) return cached;
    const gates = await db.query<{ contractor_id: string | null; driver_id: string | null; gate_level: string; status: string }>(
      `select contractor_id,driver_id,gate_level,status from performance_safety_gates
        where organization_id=$1 and activated_at <= $2::date + interval '1 day'
          and (resolved_at is null or resolved_at >= $3::date)`,
      [organizationId, periodEnd, periodStart]
    );
    gatesByPeriod.set(key, gates.rows);
    return gates.rows;
  }

  for (const rows of groups.values()) {
    const first = rows[0]!;
    const byMetric = new Map(rows.map((row) => [row.metric_code, row]));
    const metricCalculations = definitions.map((definition) => {
      const row = byMetric.get(definition.code);
      const input: MetricObservation = row
        ? {
            numerator: numeric(row.numerator),
            denominator: numeric(row.denominator),
            periodStart: row.period_start,
            periodEnd: row.period_end,
            applicable: row.applicable,
            confidenceStatus: row.confidence_status,
            ...(row.exclusion_reason ? { exclusionReason: row.exclusion_reason } : {}),
            sourceReferences: Array.isArray(row.source_references) ? row.source_references : []
          }
        : { numerator: null, denominator: null, confidenceStatus: 'missing_source_data' };
      return calculateMetric(definition, input, configuredNumber(policyVersion.exposure_requirements, 'minimumElapsedDays', 21));
    });

    const categories = (Object.keys(performanceCategoryWeights) as PerformanceCategory[]).map((category) => {
      const assessment = calculateCategoryScore(category, metricCalculations);
      return { ...assessment, weight: Number(policyVersion.category_weights?.[category] ?? performanceCategoryWeights[category]) };
    }) satisfies CategoryAssessment[];

    const subjectGateId = first.subject_type === 'driver' ? first.driver_id : first.contractor_id;
    const gates = !subjectGateId ? [] : (await gatesForPeriod(first.period_start, first.period_end))
      .filter((row) => first.subject_type === 'driver' ? row.driver_id === subjectGateId : row.contractor_id === subjectGateId);
    const configuredCeilings = gates
      .filter((row) => ['review_required', 'active', 'temporarily_restricted'].includes(row.status))
      .map((row) => safetyCeilingForGateLevel(row.gate_level, policyVersion.safety_ceilings));
    const ceiling = configuredCeilings.length ? Math.min(...configuredCeilings) : 100;
    const composite = calculateComposite({
      categories,
      activeSafetyCeiling: ceiling,
      standardCoveragePercent: configuredNonNegativeNumber(policyVersion.exposure_requirements, 'standardCoveragePercent', 85),
      provisionalCoveragePercent: configuredNonNegativeNumber(policyVersion.exposure_requirements, 'provisionalCoveragePercent', 70)
    });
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
      exposureRequirements: policyVersion.exposure_requirements,
      recencyWeights: policyVersion.recency_weights,
      dataQualityRules: policyVersion.data_quality_rules,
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

    const metricRows = metricCalculations.flatMap((result) => {
      const definitionId = definitions.find((definition) => definition.code === result.definition.code)?.id;
      if (!definitionId) return [];
      const sourceRow = byMetric.get(result.definition.code);
      return [[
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
      ]];
    });
    if (metricRows.length > 0) {
      const columnCount = 20;
      const placeholders = metricRows.map((_, rowIndex) => `(${metricRows[rowIndex]!.map((_, colIndex) => `$${rowIndex * columnCount + colIndex + 1}${colIndex === 17 ? '::jsonb' : ''}`).join(',')})`).join(',');
      const insertedMetrics = await db.query<{ id: string }>(
        `insert into performance_metric_results(
           organization_id,contractor_id,snapshot_id,metric_definition_id,category_code,metric_code,max_points,earned_points,lost_points,
           numerator,denominator,observed_value,target_rate,zero_threshold,confidence_status,exclusion_reason,reason_codes,source_references,calculation_formula,improvement_explanation
         ) values${placeholders}
         on conflict do nothing returning id`,
        metricRows.flat()
      );
      metricResultsInserted += insertedMetrics.rows.length;
    }
  }

  return { policyVersionId: policyVersion.id, periodType, snapshotsInserted, metricResultsInserted, snapshotsAlreadyExisting };
}
