import { createHash } from 'node:crypto';

export const performanceCategoryWeights = {
  safety: 35,
  compliance: 15,
  reliability: 15,
  equipment: 10,
  productivity: 15,
  financial: 5,
  conduct: 5
} as const;

export const performanceCategoryColors = {
  safety: '#2563EB',
  compliance: '#7C3AED',
  reliability: '#06B6D4',
  equipment: '#F59E0B',
  productivity: '#10B981',
  financial: '#6366F1',
  conduct: '#EC4899'
} as const;

export type PerformanceCategory = keyof typeof performanceCategoryWeights;
export type MetricDirection = 'lower_is_better' | 'higher_is_better' | 'severity_model';
export type ConfidenceStatus =
  | 'complete'
  | 'provisional'
  | 'insufficient_exposure'
  | 'missing_source_data'
  | 'not_applicable'
  | 'under_investigation'
  | 'disputed'
  | 'excluded';

export interface PerformanceMetricDefinition {
  category: PerformanceCategory;
  code: string;
  displayName: string;
  maxPoints: number;
  direction: MetricDirection;
  exposureType: string;
  standardExposureUnit: number;
  targetRate: number;
  zeroThreshold: number;
  minimumExposure: number;
}

export interface MetricObservation {
  numerator: number | null;
  denominator: number | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  applicable?: boolean;
  confidenceStatus?: ConfidenceStatus;
  exclusionReason?: string;
  appliedRecencyWeight?: number;
  reasonCodes?: string[];
  sourceReferences?: unknown[];
}

export interface MetricCalculation {
  definition: PerformanceMetricDefinition;
  metricScore: number | null;
  earnedPoints: number | null;
  lostPoints: number | null;
  observedValue: number | null;
  confidenceStatus: ConfidenceStatus;
  exclusionReason: string | null;
  reasonCodes: string[];
  formula: string;
}

export interface CategoryAssessment {
  category: PerformanceCategory;
  weight: number;
  score: number | null;
  confidenceStatus: ConfidenceStatus;
  metricResults: MetricCalculation[];
  dataCoveragePercent?: number;
}

export interface CompositeInput {
  categories: CategoryAssessment[];
  activeSafetyCeiling?: number | null;
  disputed?: boolean;
  standardCoveragePercent?: number;
  provisionalCoveragePercent?: number;
}

export interface CompositeResult {
  rawScore: number | null;
  finalScore: number | null;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' | null;
  classification:
    | 'elite_performance'
    | 'excellent_performance'
    | 'good_performance'
    | 'improvement_needed'
    | 'high_concern'
    | 'critical_review_required'
    | 'provisional'
    | 'insufficient_data'
    | 'not_applicable'
    | 'safety_review_required'
    | 'disputed_score';
  safetyCeiling: number;
  coveragePercent: number;
  ratingStatus: 'standard' | 'provisional' | 'insufficient_data' | 'not_applicable' | 'safety_review_required' | 'disputed';
  lowerBoundScore: number | null;
  upperBoundScore: number | null;
  explanation: {
    methodology: string;
    categoryContributions: Array<{ category: PerformanceCategory; weight: number; score: number | null; weightedContribution: number | null }>;
    safetyCeilingApplied: boolean;
    missingDataRule: string;
    prohibitedUseRule: string;
  };
}

export const defaultPerformanceMetricDefinitions: PerformanceMetricDefinition[] = [
  metric('safety', 'roadside_violations_weighted', 'Weighted roadside violations', 12, 'lower_is_better', 'monitored_miles', 1000, 0, 10, 5000),
  metric('safety', 'preventable_accidents_weighted', 'Weighted preventable accidents', 8, 'lower_is_better', 'monitored_miles', 1000, 0, 0.5, 5000),
  metric('safety', 'speeding_events_weighted', 'Weighted speeding events', 6, 'lower_is_better', 'monitored_miles', 1000, 0, 5, 5000),
  metric('safety', 'hos_unsafe_operation_weighted', 'HOS and unsafe-operation events', 5, 'lower_is_better', 'driving_hours', 100, 0, 2, 20),
  metric('safety', 'telematics_behavior_weighted', 'Harsh, distraction and seatbelt events', 4, 'lower_is_better', 'monitored_miles', 1000, 0, 8, 5000),
  metric('compliance', 'inspection_compliance_rate', 'Required inspection completion', 5, 'higher_is_better', 'inspection_opportunities', 100, 100, 75, 5),
  metric('compliance', 'cargo_securement_compliance_rate', 'Cargo securement completion', 4, 'higher_is_better', 'applicable_opportunities', 100, 100, 75, 5),
  metric('compliance', 'logs_document_completion_rate', 'Log and document completion', 3, 'higher_is_better', 'required_documents', 100, 100, 80, 10),
  metric('compliance', 'qualification_training_completion_rate', 'Qualification and training completion', 3, 'higher_is_better', 'applicable_opportunities', 100, 100, 80, 2),
  metric('reliability', 'on_time_pickup_delivery_rate', 'On-time pickup and delivery', 6, 'higher_is_better', 'completed_loads', 100, 98, 70, 10),
  metric('reliability', 'accepted_commitment_fulfillment_rate', 'Accepted commitment fulfillment', 5, 'higher_is_better', 'accepted_commitments', 100, 100, 70, 5),
  metric('reliability', 'substantiated_complaints_weighted', 'Substantiated service complaints', 4, 'lower_is_better', 'completed_loads', 100, 0, 5, 10),
  metric('equipment', 'trailer_damage_weighted', 'Preventable trailer damage', 5, 'lower_is_better', 'equipment_days', 1000, 0, 2, 30),
  metric('equipment', 'tractor_damage_weighted', 'Preventable tractor/equipment damage', 3, 'lower_is_better', 'equipment_days', 1000, 0, 1, 30),
  metric('equipment', 'maintenance_defect_reporting_rate', 'Required defect reporting completion', 2, 'higher_is_better', 'applicable_opportunities', 100, 100, 50, 2),
  metric('productivity', 'weekly_gross_revenue_attainment', 'Gross revenue target attainment', 7, 'higher_is_better', 'eligible_active_weeks', 100, 100, 50, 4),
  metric('productivity', 'loaded_rpm_attainment', 'Loaded RPM target attainment', 5, 'higher_is_better', 'eligible_active_weeks', 100, 100, 50, 4),
  metric('productivity', 'controllable_deadhead_rate', 'Controllable deadhead rate', 3, 'lower_is_better', 'driving_miles', 100, 8, 25, 100),
  metric('financial', 'payment_timeliness_rate', 'Payment timeliness', 4, 'higher_is_better', 'payment_obligations', 100, 100, 80, 4),
  metric('financial', 'material_overdue_balance_rate', 'Material overdue balance rate', 1, 'lower_is_better', 'payment_obligations', 100, 0, 20, 4),
  metric('conduct', 'material_contract_breach_weighted', 'Material contract breaches', 3, 'lower_is_better', 'applicable_opportunities', 100, 0, 10, 4),
  metric('conduct', 'dishonesty_unauthorized_conduct_weighted', 'Verified dishonesty or unauthorized conduct', 2, 'lower_is_better', 'applicable_opportunities', 100, 0, 5, 4)
];

function metric(
  category: PerformanceCategory,
  code: string,
  displayName: string,
  maxPoints: number,
  direction: MetricDirection,
  exposureType: string,
  standardExposureUnit: number,
  targetRate: number,
  zeroThreshold: number,
  minimumExposure: number
): PerformanceMetricDefinition {
  return { category, code, displayName, maxPoints, direction, exposureType, standardExposureUnit, targetRate, zeroThreshold, minimumExposure };
}

export function round6(value: number): number {
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export const defaultSafetyCeilings: Record<string, number> = { serious: 79, major: 59, critical: 39 };

/**
 * Resolves the active score ceiling imposed by a safety gate level.
 *
 * Canonical implementation shared by live scoring (calculation-service) and
 * policy backtesting (policy-backtest) — the two must never diverge, or
 * backtest results stop being predictive of production scoring. Configured
 * ceilings are clamped to [0, 100]; unknown levels default to 100 (no
 * ceiling) and non-finite configuration falls back to the level default.
 */
export function safetyCeilingForGateLevel(level: string, ceilings: Record<string, number> | null | undefined): number {
  const fallback = defaultSafetyCeilings[level] ?? 100;
  const value = Number(ceilings?.[level] ?? fallback);
  return Number.isFinite(value) ? clamp(value, 0, 100) : fallback;
}

export function calculateMetric(definition: PerformanceMetricDefinition, observation: MetricObservation, minimumElapsedDays = 0): MetricCalculation {
  const explicitStatus = observation.confidenceStatus ?? 'complete';
  const base = {
    definition,
    metricScore: null,
    earnedPoints: null,
    lostPoints: null,
    observedValue: null,
    confidenceStatus: explicitStatus,
    exclusionReason: observation.exclusionReason ?? null,
    reasonCodes: observation.reasonCodes ?? [],
    formula: ''
  };
  if (observation.applicable === false || explicitStatus === 'not_applicable' || explicitStatus === 'excluded') {
    return { ...base, confidenceStatus: explicitStatus === 'complete' ? 'not_applicable' : explicitStatus, formula: 'metric not applicable or explicitly excluded' };
  }
  if (['under_investigation', 'disputed', 'missing_source_data'].includes(explicitStatus)) {
    return { ...base, formula: 'metric withheld because evidence is unresolved, disputed or missing' };
  }
  if (observation.numerator === null || observation.denominator === null) {
    return { ...base, confidenceStatus: 'missing_source_data', formula: 'metric withheld because numerator or denominator is missing' };
  }
  const elapsedDays = observation.periodStart && observation.periodEnd
    ? Math.floor((Date.parse(observation.periodEnd) - Date.parse(observation.periodStart)) / 86_400_000) + 1
    : 0;
  if (!Number.isFinite(elapsedDays) || elapsedDays < minimumElapsedDays || observation.denominator <= 0 || observation.denominator < definition.minimumExposure) {
    return { ...base, confidenceStatus: 'insufficient_exposure', formula: 'metric withheld because elapsed time or eligible exposure is below the configured minimum' };
  }

  const observedValue = round6((observation.numerator / observation.denominator) * definition.standardExposureUnit);
  const ratio = definition.direction === 'higher_is_better'
    ? (observedValue - definition.zeroThreshold) / (definition.targetRate - definition.zeroThreshold)
    : (definition.zeroThreshold - observedValue) / (definition.zeroThreshold - definition.targetRate);
  const metricScore = round6(clamp(ratio, 0, 1) * 100);
  const earnedPoints = round6((metricScore * definition.maxPoints) / 100);
  const lostPoints = round6(definition.maxPoints - earnedPoints);
  return {
    definition,
    metricScore,
    earnedPoints,
    lostPoints,
    observedValue,
    confidenceStatus: explicitStatus,
    exclusionReason: observation.exclusionReason ?? null,
    reasonCodes: observation.reasonCodes ?? [],
    formula: definition.direction === 'higher_is_better'
      ? `clamp((observed ${observedValue} - zero ${definition.zeroThreshold}) / (target ${definition.targetRate} - zero ${definition.zeroThreshold}), 0, 1) * 100`
      : `clamp((zero ${definition.zeroThreshold} - observed ${observedValue}) / (zero ${definition.zeroThreshold} - target ${definition.targetRate}), 0, 1) * 100`
  };
}

export function calculateCategoryScore(category: PerformanceCategory, results: MetricCalculation[]): CategoryAssessment {
  const relevant = results.filter((result) => result.definition.category === category);
  const scored = relevant.filter((result) => result.earnedPoints !== null && result.metricScore !== null);
  const knownMax = scored.reduce((sum, result) => sum + result.definition.maxPoints, 0);
  const earned = scored.reduce((sum, result) => sum + (result.earnedPoints ?? 0), 0);
  const score = knownMax > 0 ? round6((earned / knownMax) * 100) : null;
  const applicableResults = relevant.filter((result) => !['not_applicable', 'excluded'].includes(result.confidenceStatus));
  const scoredApplicable = applicableResults.filter((result) => result.earnedPoints !== null && result.metricScore !== null);
  const confidenceStatus: ConfidenceStatus = applicableResults.length === 0
    ? 'not_applicable'
    : scoredApplicable.length === applicableResults.length
      ? 'complete'
      : scoredApplicable.length > 0
        ? 'provisional'
        : applicableResults.some((result) => result.confidenceStatus === 'missing_source_data')
          ? 'missing_source_data'
          : 'insufficient_exposure';
  const applicableMax = applicableResults.reduce((sum, result) => sum + result.definition.maxPoints, 0);
  const scoredApplicableMax = scoredApplicable.reduce((sum, result) => sum + result.definition.maxPoints, 0);
  const dataCoveragePercent = applicableMax > 0 ? round6((scoredApplicableMax / applicableMax) * 100) : 0;
  return { category, weight: performanceCategoryWeights[category], score, confidenceStatus, metricResults: relevant, dataCoveragePercent };
}

export function gradeForScore(score: number | null): CompositeResult['grade'] {
  if (score === null) return null;
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

export function classificationForGrade(grade: CompositeResult['grade']): CompositeResult['classification'] {
  switch (grade) {
    case 'A+': return 'elite_performance';
    case 'A': return 'excellent_performance';
    case 'B': return 'good_performance';
    case 'C': return 'improvement_needed';
    case 'D': return 'high_concern';
    case 'F': return 'critical_review_required';
    default: return 'insufficient_data';
  }
}

export function calculateComposite(input: CompositeInput): CompositeResult {
  const applicable = input.categories.filter((category) => category.confidenceStatus !== 'not_applicable' && category.confidenceStatus !== 'excluded');
  const totalWeight = applicable.reduce((sum, category) => sum + category.weight, 0);
  const scored = applicable.filter((category) => category.score !== null);
  const knownWeight = scored.reduce((sum, category) => sum + category.weight, 0);
  const weightedKnown = scored.reduce((sum, category) => sum + ((category.score ?? 0) * category.weight), 0);
  const coveragePercent = totalWeight === 0 ? 0 : round6(
    applicable.reduce((sum, category) => sum + category.weight * (category.dataCoveragePercent ?? (category.score === null ? 0 : 100)), 0) / totalWeight
  );
  const rawScore = knownWeight > 0 ? round6(weightedKnown / knownWeight) : null;
  const activeSafetyCeiling = input.activeSafetyCeiling ?? 100;
  const finalScore = rawScore === null ? null : round6(clamp(Math.min(rawScore, activeSafetyCeiling), 0, 100));
  const grade = gradeForScore(finalScore);
  const lowerBoundScore = totalWeight === 0 ? null : round6(weightedKnown / totalWeight);
  const upperBoundScore = totalWeight === 0 ? null : round6((weightedKnown + (totalWeight - knownWeight) * 100) / totalWeight);

  const standardCoveragePercent = input.standardCoveragePercent ?? 85;
  const provisionalCoveragePercent = input.provisionalCoveragePercent ?? 70;
  let ratingStatus: CompositeResult['ratingStatus'] = 'standard';
  if (input.disputed) ratingStatus = 'disputed';
  else if (totalWeight === 0) ratingStatus = 'not_applicable';
  else if ((input.activeSafetyCeiling ?? 100) < 100) ratingStatus = 'safety_review_required';
  else if (coveragePercent < provisionalCoveragePercent) ratingStatus = 'insufficient_data';
  else if (coveragePercent < standardCoveragePercent) ratingStatus = 'provisional';
  else if (input.categories.some((category) => ['provisional', 'insufficient_exposure', 'missing_source_data', 'under_investigation', 'disputed'].includes(category.confidenceStatus))) ratingStatus = 'provisional';

  const classification: CompositeResult['classification'] = input.disputed
    ? 'disputed_score'
    : ratingStatus === 'insufficient_data'
      ? 'insufficient_data'
      : ratingStatus === 'not_applicable'
        ? 'not_applicable'
        : ratingStatus === 'provisional'
          ? 'provisional'
          : classificationForGrade(grade);

  const resultWithoutHash = {
    rawScore,
    finalScore,
    grade,
    classification,
    safetyCeiling: activeSafetyCeiling,
    coveragePercent,
    ratingStatus,
    lowerBoundScore,
    upperBoundScore,
    explanation: {
      methodology: 'Truck Provider proprietary explainable deterministic performance methodology; not an official FMCSA/CSA/SMS, insurance or government rating',
      categoryContributions: input.categories.map((category) => ({
        category: category.category,
        weight: category.weight,
        score: category.score,
        weightedContribution: category.score === null ? null : round6((category.score * category.weight) / 100)
      })),
      safetyCeilingApplied: rawScore !== null && activeSafetyCeiling < rawScore,
      missingDataRule: 'Known applicable categories are transparently normalized for the current score while coverage, provisional status and lower/upper bounds disclose uncertainty; missing data is never treated as zero violations or perfect performance.',
      prohibitedUseRule: 'The composite must not be the sole basis for termination, repossession, compensation withholding, financing repricing or other adverse action.'
    }
  } satisfies CompositeResult;
  return resultWithoutHash;
}

export function stableCalculationHash(value: unknown): string {
  return createHash('sha256').update(stableStringify(value)).digest('hex');
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  const object = value as Record<string, unknown>;
  return `{${Object.keys(object).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(object[key])}`).join(',')}}`;
}

export function validateDefaultPolicy(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const categoryTotals = new Map<PerformanceCategory, number>();
  for (const definition of defaultPerformanceMetricDefinitions) {
    categoryTotals.set(definition.category, round6((categoryTotals.get(definition.category) ?? 0) + definition.maxPoints));
    if (definition.targetRate === definition.zeroThreshold) errors.push(`${definition.code}: target equals zero threshold`);
    if (definition.standardExposureUnit <= 0) errors.push(`${definition.code}: invalid exposure unit`);
  }
  for (const [category, weight] of Object.entries(performanceCategoryWeights) as Array<[PerformanceCategory, number]>) {
    if (round6(categoryTotals.get(category) ?? 0) !== weight) errors.push(`${category}: metric total ${categoryTotals.get(category) ?? 0} does not equal category weight ${weight}`);
  }
  const weightTotal = Object.values(performanceCategoryWeights).reduce((sum, weight) => sum + weight, 0);
  if (weightTotal !== 100) errors.push(`category weights total ${weightTotal}, expected 100`);
  const unique = new Set(defaultPerformanceMetricDefinitions.map((definition) => definition.code));
  if (unique.size !== defaultPerformanceMetricDefinitions.length) errors.push('duplicate metric codes');
  return { valid: errors.length === 0, errors };
}
