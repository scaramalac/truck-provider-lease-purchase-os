import type { PoolClient } from 'pg';
import {
  calculateCategoryScore,
  calculateComposite,
  calculateMetric,
  performanceCategoryWeights,
  safetyCeilingForGateLevel,
  type ConfidenceStatus,
  type MetricObservation,
  type PerformanceCategory,
  type PerformanceMetricDefinition
} from './scoring';
import { combineRollingObservations } from './calculation-service';
import { assertSafePerformanceDataQualityRules } from './policy-config';

type VersionConfigRow = {
  id: string;
  version_number: number;
  status: string;
  category_weights: Record<string, number>;
  safety_ceilings: Record<string, number>;
  exposure_requirements: Record<string, unknown>;
  recency_weights: Record<string, unknown>;
  data_quality_rules: Record<string, unknown>;
};

type DefinitionRow = {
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
  source_references: unknown;
  legal_name: string;
  metric_code: string;
  period_start: string;
  period_end: string;
  numerator: string | null;
  denominator: string | null;
  confidence_status: ConfidenceStatus;
  applicable: boolean;
  exclusion_reason: string | null;
};

export type PolicyBacktestRow = {
  contractorId: string;
  legalName: string;
  rawScore: number | null;
  finalScore: number | null;
  grade: string | null;
  coveragePercent: number;
  ratingStatus: string;
  safetyCeiling: number;
  categoryScores: Partial<Record<PerformanceCategory, number | null>>;
};

export type PolicyBacktestResult = {
  versionId: string;
  versionNumber: number;
  periodStart: string | null;
  periodEnd: string | null;
  rows: PolicyBacktestRow[];
  warnings: string[];
};

function numeric(value: string | number | null): number | null {
  if (value === null) return null;
  return Number(value);
}

function policyWeights(config: Record<string, number>) {
  return Object.fromEntries((Object.keys(performanceCategoryWeights) as PerformanceCategory[]).map((category) => [
    category,
    Number(config[category] ?? performanceCategoryWeights[category])
  ])) as Record<PerformanceCategory, number>;
}

function configuredPositiveNumber(configuration: Record<string, unknown>, key: string, fallback: number): number {
  const value = Number(configuration[key]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function configuredStringArray(configuration: Record<string, unknown>, key: string): string[] {
  const value = configuration[key];
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];
}

export async function backtestPerformancePolicyVersion(
  db: PoolClient,
  organizationId: string,
  policyVersionId: string,
  options: { periodEnd?: string; subjectType?: 'contractor' | 'driver' } = {}
): Promise<PolicyBacktestResult> {
  const subjectType = options.subjectType ?? 'contractor';
  const versionResult = await db.query<VersionConfigRow>(
    `select id,version_number,status,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules from performance_scorecard_policy_versions where organization_id=$1 and id=$2`,
    [organizationId, policyVersionId]
  );
  const version = versionResult.rows[0];
  if (!version) throw new Error('performance policy version not found');
  assertSafePerformanceDataQualityRules(version.data_quality_rules);

  const definitionsResult = await db.query<DefinitionRow>(
    `select category_code,metric_code,display_name,max_points::float8,direction,exposure_type,standard_exposure_unit::float8,target_rate::float8,zero_threshold::float8,minimum_exposure::float8
       from performance_metric_definitions
      where organization_id=$1 and policy_version_id=$2 and enabled=true order by display_order,metric_code`,
    [organizationId, policyVersionId]
  );
  const definitions: PerformanceMetricDefinition[] = definitionsResult.rows.map((row) => ({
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
  const warnings: string[] = [];
  if (definitions.length === 0) warnings.push('Selected policy version has no enabled metrics.');
  const applicableSubjectTypes = configuredStringArray(version.exposure_requirements, 'applicableSubjectTypes');
  if (applicableSubjectTypes.length > 0 && !applicableSubjectTypes.includes(subjectType)) {
    return { versionId: version.id, versionNumber: version.version_number, periodStart: null, periodEnd: null, rows: [], warnings: [...warnings, `Selected policy population excludes ${subjectType} subjects.`] };
  }

  const period = options.periodEnd
    ? { rows: [{ period_end: options.periodEnd }] }
    : await db.query<{ period_end: string }>(
        `select max(period_end)::text period_end from performance_metric_observations where organization_id=$1 and subject_type=$2 and period_type='calendar_month'`,
        [organizationId, subjectType]
      );
  const periodEnd = period.rows[0]?.period_end ?? null;
  if (!periodEnd) return { versionId: version.id, versionNumber: version.version_number, periodStart: null, periodEnd: null, rows: [], warnings: [...warnings, 'No synthetic metric observations exist for the selected population.'] };

  const sourceObservations = await db.query<ObservationRow>(
    `select o.contractor_id,o.driver_id,o.subject_type,o.source_references,c.legal_name,o.metric_code,o.period_start::text,o.period_end::text,o.numerator::text,o.denominator::text,o.confidence_status,o.applicable,o.exclusion_reason
       from performance_metric_observations o
       join contractors c on c.id=o.contractor_id and c.organization_id=o.organization_id
      where o.organization_id=$1 and o.subject_type=$2 and o.period_type='calendar_month' and o.period_end<=$3::date
      order by c.legal_name,o.metric_code`,
    [organizationId, subjectType, periodEnd]
  );
  const legalNameByContractor = new Map(sourceObservations.rows.map((row) => [row.contractor_id, row.legal_name]));
  const lookbackDays = Number(version.recency_weights.lookbackDays ?? 90);
  const lookbackMonths = Math.max(1, Math.min(12, Math.ceil((Number.isFinite(lookbackDays) && lookbackDays > 0 ? lookbackDays : 90) / 30)));
  const observations = combineRollingObservations(sourceObservations.rows, periodEnd, lookbackMonths, version.recency_weights).map((row) => ({
    ...row,
    legal_name: legalNameByContractor.get(row.contractor_id ?? '') ?? 'Unknown contractor'
  })) satisfies ObservationRow[];

  const weights = policyWeights(version.category_weights ?? {});
  const groups = new Map<string, ObservationRow[]>();
  for (const row of observations) {
    if (!row.contractor_id) continue;
    groups.set(row.contractor_id, [...(groups.get(row.contractor_id) ?? []), row]);
  }

  // One gate scan per distinct period window; the combined rolling rows share
  // window bounds, so this replaces the previous per-contractor query (N+1).
  const gatesByPeriod = new Map<string, { contractor_id: string | null; gate_level: string; status: string }[]>();
  async function gatesForPeriod(periodStart: string, periodEndDate: string) {
    const key = `${periodStart}|${periodEndDate}`;
    const cached = gatesByPeriod.get(key);
    if (cached) return cached;
    const gates = await db.query<{ contractor_id: string | null; gate_level: string; status: string }>(
      `select contractor_id,gate_level,status from performance_safety_gates
        where organization_id=$1 and activated_at <= $2::date + interval '1 day'
          and (resolved_at is null or resolved_at >= $3::date)`,
      [organizationId, periodEndDate, periodStart]
    );
    gatesByPeriod.set(key, gates.rows);
    return gates.rows;
  }

  const rows: PolicyBacktestRow[] = [];
  for (const [contractorId, contractorRows] of groups.entries()) {
    const first = contractorRows[0]!;
    const byMetric = new Map(contractorRows.map((row) => [row.metric_code, row]));
    const calculations = definitions.map((definition) => {
      const source = byMetric.get(definition.code);
      return calculateMetric(definition, source ? {
        numerator: numeric(source.numerator),
        denominator: numeric(source.denominator),
        applicable: source.applicable,
        confidenceStatus: source.confidence_status,
        periodStart: source.period_start,
        periodEnd: source.period_end,
        ...(source.exclusion_reason ? { exclusionReason: source.exclusion_reason } : {})
      } : { numerator: null, denominator: null, confidenceStatus: 'missing_source_data' }, configuredPositiveNumber(version.exposure_requirements, 'minimumElapsedDays', 21));
    });
    const categories = (Object.keys(performanceCategoryWeights) as PerformanceCategory[]).map((category) => {
      const assessment = calculateCategoryScore(category, calculations);
      return { ...assessment, weight: weights[category] };
    });
    const gates = (await gatesForPeriod(first.period_start, first.period_end))
      .filter((row) => row.contractor_id === contractorId);
    const activeCeilings = gates
      .filter((gate) => ['review_required', 'active', 'temporarily_restricted'].includes(gate.status))
      .map((gate) => safetyCeilingForGateLevel(gate.gate_level, version.safety_ceilings));
    const ceiling = activeCeilings.length ? Math.min(...activeCeilings) : 100;
    const composite = calculateComposite({
      categories,
      activeSafetyCeiling: ceiling,
      standardCoveragePercent: Number(version.exposure_requirements.standardCoveragePercent ?? 85),
      provisionalCoveragePercent: Number(version.exposure_requirements.provisionalCoveragePercent ?? 70)
    });
    rows.push({
      contractorId,
      legalName: first.legal_name,
      rawScore: composite.rawScore,
      finalScore: composite.finalScore,
      grade: composite.grade,
      coveragePercent: composite.coveragePercent,
      ratingStatus: composite.ratingStatus,
      safetyCeiling: composite.safetyCeiling,
      categoryScores: Object.fromEntries(categories.map((category) => [category.category, category.score])) as Partial<Record<PerformanceCategory, number | null>>
    });
  }

  rows.sort((a, b) => a.legalName.localeCompare(b.legalName));
  if (subjectType === 'driver') warnings.push('Driver backtesting uses contractor-linked observations in this schema only when present; driver population backtesting is not yet independently parameterized.');
  return { versionId: version.id, versionNumber: version.version_number, periodStart: observations[0]?.period_start ?? null, periodEnd, rows, warnings };
}

export function comparePolicyBacktests(baseline: PolicyBacktestRow[], candidate: PolicyBacktestRow[]) {
  const baselineById = new Map(baseline.map((row) => [row.contractorId, row]));
  return candidate.map((row) => {
    const base = baselineById.get(row.contractorId);
    return {
      contractorId: row.contractorId,
      legalName: row.legalName,
      baselineScore: base?.finalScore ?? null,
      candidateScore: row.finalScore,
      delta: base?.finalScore !== null && base?.finalScore !== undefined && row.finalScore !== null ? Math.round((row.finalScore - base.finalScore) * 100) / 100 : null,
      baselineGrade: base?.grade ?? null,
      candidateGrade: row.grade,
      baselineCoverage: base?.coveragePercent ?? null,
      candidateCoverage: row.coveragePercent,
      baselineRatingStatus: base?.ratingStatus ?? null,
      candidateRatingStatus: row.ratingStatus
    };
  });
}
