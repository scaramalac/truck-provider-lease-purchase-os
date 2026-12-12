export type PerformancePolicyConfigurationInput = {
  categoryWeights: Record<string, number>;
  safetyCeilings: Record<string, number>;
  exposureRequirements: Record<string, unknown>;
  recencyWeights: Record<string, unknown>;
};

function numeric(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function validatePerformancePolicyConfiguration(input: PerformancePolicyConfigurationInput): void {
  const weightTotal = Object.values(input.categoryWeights).reduce((sum, value) => sum + value, 0);
  if (Math.abs(weightTotal - 100) > 0.0001) throw new Error('performance category weights must total 100');

  const serious = numeric(input.safetyCeilings.serious, 79);
  const major = numeric(input.safetyCeilings.major, 59);
  const critical = numeric(input.safetyCeilings.critical, 39);
  if (!(serious >= major && major >= critical)) throw new Error('more severe safety ceilings cannot be higher than less severe ceilings');

  const minimumElapsedDays = numeric(input.exposureRequirements.minimumElapsedDays, 21);
  if (minimumElapsedDays < 1 || minimumElapsedDays > 365) throw new Error('minimum elapsed days must be between 1 and 365');
  const standardCoverage = numeric(input.exposureRequirements.standardCoveragePercent, 85);
  const provisionalCoverage = numeric(input.exposureRequirements.provisionalCoveragePercent, 70);
  if (standardCoverage < 50 || standardCoverage > 100 || provisionalCoverage < 0 || provisionalCoverage > 100) throw new Error('coverage thresholds must be within their safe numeric bounds');
  if (provisionalCoverage >= standardCoverage) throw new Error('provisional coverage threshold must be below the standard coverage threshold');

  const lookbackDays = numeric(input.recencyWeights.lookbackDays, 90);
  if (lookbackDays < 30 || lookbackDays > 365) throw new Error('lookback days must be between 30 and 365');

  const currentWeight = numeric(input.recencyWeights.days0To30, 1);
  const middleWeight = numeric(input.recencyWeights.days31To60, 0.75);
  const olderWeight = numeric(input.recencyWeights.days61To90, 0.5);
  const extendedWeight = numeric(input.recencyWeights.days91Plus, 0.25);
  if (!(currentWeight >= middleWeight && middleWeight >= olderWeight && olderWeight >= extendedWeight)) throw new Error('recency weights must be non-increasing for older periods');

  const subjectTypes = Array.isArray(input.exposureRequirements.applicableSubjectTypes) ? input.exposureRequirements.applicableSubjectTypes : ['driver', 'contractor'];
  const driverTypes = Array.isArray(input.exposureRequirements.applicableDriverTypes) ? input.exposureRequirements.applicableDriverTypes : ['company_driver', 'owner_operator', 'lease_purchase_contractor', 'contractor_owned_tractor', 'additional_contractor_driver', 'team_driver'];
  if (subjectTypes.length === 0) throw new Error('at least one performance subject population must remain applicable');
  if (subjectTypes.includes('driver') && driverTypes.length === 0) throw new Error('at least one driver population must remain applicable when driver scoring is enabled');
}

export function assertSafePerformanceDataQualityRules(rules: Record<string, unknown>): void {
  if ((rules.missingData ?? 'provisional_or_insufficient') !== 'provisional_or_insufficient') throw new Error('unsafe performance policy: missing data must produce provisional or insufficient ratings');
  if ((rules.noPerfectScoreForOutages ?? true) !== true) throw new Error('unsafe performance policy: outage-affected data cannot produce perfect scores');
  if ((rules.outageExposureHandling ?? 'exclude_unverified_numerator_and_denominator') !== 'exclude_unverified_numerator_and_denominator') throw new Error('unsafe performance policy: unverified outage exposure must be excluded');
  if ((rules.duplicateEventHandling ?? 'merge_canonical_before_scoring') !== 'merge_canonical_before_scoring') throw new Error('unsafe performance policy: duplicate source events must be merged before scoring');
  if ((rules.protectedEventHandling ?? 'exclude_from_score') !== 'exclude_from_score') throw new Error('unsafe performance policy: protected events must be excluded from scoring');
}
