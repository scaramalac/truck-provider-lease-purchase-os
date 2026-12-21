import fs from 'node:fs';
import { execSync } from 'node:child_process';
import {
  calculateComposite,
  calculateMetric,
  defaultPerformanceMetricDefinitions,
  performanceCategoryWeights,
  stableCalculationHash,
  validateDefaultPolicy,
  type CategoryAssessment,
  type PerformanceCategory
} from '../../lib/performance/scoring';
import {
  availabilityScoringTreatment,
  equipmentIncidentScoringExcluded,
  loadOfferScoringTreatment,
  positiveInspectionCannotClearCriticalGate,
  telematicsConfidence
} from '../../lib/performance/engine';
import { estimatePerformanceBenefit } from '../../lib/performance/analytics';

const passObject = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);
const category = (categoryName: PerformanceCategory, score: number | null, confidenceStatus: CategoryAssessment['confidenceStatus'] = 'complete'): CategoryAssessment => ({
  category: categoryName,
  weight: performanceCategoryWeights[categoryName],
  score,
  confidenceStatus,
  metricResults: []
});
const definition = (code: string) => {
  const found = defaultPerformanceMetricDefinitions.find((item) => item.code === code);
  if (!found) throw new Error(`missing metric ${code}`);
  return found;
};

const regressionA = calculateComposite({
  categories: [
    category('safety', 95), category('compliance', 100), category('reliability', 90), category('equipment', 95), category('productivity', 92), category('financial', 100), category('conduct', 100)
  ]
});
const regressionB = calculateComposite({
  categories: [
    category('safety', 50), category('compliance', 80), category('reliability', 95), category('equipment', 90), category('productivity', 100), category('financial', 100), category('conduct', 100)
  ],
  activeSafetyCeiling: 59
});
const deterministicPolicyAndComposite = {
  defaultPolicyValid: validateDefaultPolicy().valid === true,
  weightsSum100: Object.values(performanceCategoryWeights).reduce((sum, weight) => sum + weight, 0) === 100,
  metricCount22: defaultPerformanceMetricDefinitions.length === 22,
  regressionAExact: regressionA.rawScore === 95.05 && regressionA.finalScore === 95.05 && regressionA.grade === 'A+' && regressionA.classification === 'elite_performance',
  regressionBCeilingExact: regressionB.rawScore === 77.75 && regressionB.finalScore === 59 && regressionB.ratingStatus === 'safety_review_required' && regressionB.explanation.safetyCeilingApplied === true,
  prohibitedUseDisclosed: regressionA.explanation.prohibitedUseRule.includes('must not be the sole basis') && regressionA.explanation.missingDataRule.includes('never treated as zero')
};
deterministicPolicyAndComposite.pass = passObject(deterministicPolicyAndComposite);

const reducedCoverageCeiling = calculateComposite({
  categories: [
    category('safety', 95), category('compliance', 95), category('reliability', 95), category('equipment', null, 'missing_source_data'), category('productivity', 95), category('financial', null, 'missing_source_data'), category('conduct', null, 'missing_source_data')
  ],
  activeSafetyCeiling: 39
});
const insufficientNoCeiling = calculateComposite({
  categories: [category('safety', 90), category('compliance', null, 'missing_source_data'), category('reliability', null, 'missing_source_data'), category('equipment', null, 'missing_source_data'), category('productivity', null, 'missing_source_data'), category('financial', null, 'missing_source_data'), category('conduct', null, 'missing_source_data')]
});
const provisional = calculateComposite({
  categories: [category('safety', 90), category('compliance', 90), category('reliability', 90), category('equipment', null, 'missing_source_data'), category('productivity', null, 'missing_source_data'), category('financial', 100), category('conduct', 100)]
});
const missingDataCoverageAndSafetyControls = {
  reducedCoverageDoesNotMaskSafetyCeiling: reducedCoverageCeiling.coveragePercent === 80 && reducedCoverageCeiling.finalScore === 39 && reducedCoverageCeiling.ratingStatus === 'safety_review_required',
  lowCoverageWithoutCeilingInsufficient: insufficientNoCeiling.coveragePercent === 35 && insufficientNoCeiling.ratingStatus === 'insufficient_data' && insufficientNoCeiling.classification === 'insufficient_data',
  provisionalCoverageDisclosed: provisional.coveragePercent === 75 && provisional.ratingStatus === 'provisional' && (provisional.lowerBoundScore ?? 999) < (provisional.rawScore ?? -1) && (provisional.upperBoundScore ?? -1) > (provisional.rawScore ?? 999)
};
missingDataCoverageAndSafetyControls.pass = passObject(missingDataCoverageAndSafetyControls);

const roadside = calculateMetric(definition('roadside_violations_weighted'), { numerator: 5, denominator: 5000 });
const roadsideDoubleExposure = calculateMetric(definition('roadside_violations_weighted'), { numerator: 10, denominator: 10000 });
const withheldInputs = [
  { numerator: null, denominator: 1000, confidenceStatus: 'missing_source_data' as const },
  { numerator: 1, denominator: 1000, confidenceStatus: 'disputed' as const },
  { numerator: 1, denominator: 1000, confidenceStatus: 'under_investigation' as const },
  { numerator: 1, denominator: 100 }
].map((input) => calculateMetric(definition('roadside_violations_weighted'), input));
const exposureNormalizationAndWithholding = {
  exposureRateExact: roadside.observedValue === 1 && roadside.metricScore === 90 && roadside.earnedPoints === 10.8,
  doubledExposureSameScore: roadsideDoubleExposure.metricScore === 90,
  missingDisputedInvestigationInsufficientWithheld: withheldInputs.every((result) => result.metricScore === null && result.earnedPoints === null),
  noMissingAsZeroOrPerfect: withheldInputs.every((result) => result.metricScore !== 0 && result.metricScore !== 100)
};
exposureNormalizationAndWithholding.pass = passObject(exposureNormalizationAndWithholding);

const protectedFairnessControls = {
  protectedAvailabilityExcluded: availabilityScoringTreatment('planned_home_time') === 'excluded_protected' && availabilityScoringTreatment('legally_required_rest') === 'excluded_protected',
  nonAttributableDowntimeExcluded: availabilityScoringTreatment('weather_downtime') === 'excluded_not_attributable' && availabilityScoringTreatment('customer_delay') === 'excluded_not_attributable',
  unsafeLoadRefusalProtected: loadOfferScoringTreatment({ responseStatus: 'safety_refusal', outcomeStatus: 'pending' }) === 'protected_excluded',
  ordinaryDeclineNotApplicable: loadOfferScoringTreatment({ responseStatus: 'declined', outcomeStatus: 'pending' }) === 'not_applicable',
  unresolvedEquipmentAllegationExcluded: equipmentIncidentScoringExcluded({ priorDocumentedDamage: false, normalWear: false, manufacturerDefect: false, carrierOrLessorMaintenanceFailure: false, outsideContractorControl: false, investigationStatus: 'open' }) === true,
  telematicsOutageMissingNotClean: telematicsConfidence({ outagePercent: 25, verifiedSpeedLimitPercent: 100, gpsAccuracyAcceptablePercent: 100 }) === 'missing_source_data',
  cleanInspectionDoesNotClearCriticalGate: positiveInspectionCannotClearCriticalGate({ cleanInspectionCount: 2, activeCriticalOrMajorGate: true }) === true
};
protectedFairnessControls.pass = passObject(protectedFairnessControls);

const hashA = stableCalculationHash({ b: 2, a: [1, { z: true, y: null }] });
const hashB = stableCalculationHash({ a: [1, { y: null, z: true }], b: 2 });
const scenario = estimatePerformanceBenefit({
  verifiedGrossCents: 100000000,
  verifiedRepairCostCents: 5000000,
  estimatedClaimExposureCents: 8000000,
  administrativeCostCents: 2000000,
  preventableDamageReductionPercent: 20,
  claimExpenseReductionPercent: 10,
  onTimeImprovementPercent: 5,
  deadheadReductionPercent: 10,
  productivityImprovementPercent: 5,
  retentionImprovementPercent: 15
});
const evidenceDeterminismAndScenarioBoundary = {
  stableHashKeyOrderIndependent: hashA === hashB && /^[0-9a-f]{64}$/.test(hashA),
  scenarioArithmeticExact: scenario.damageBenefit === 1000000 && scenario.claimBenefit === 800000 && scenario.serviceBenefit === 100000 && scenario.deadheadBenefit === 150000 && scenario.productivityBenefit === 150000 && scenario.retentionBenefit === 300000 && scenario.totalBenefit === 2500000,
  scenarioShapeDoesNotClaimActualOrRealizedProfit: !Object.keys(scenario).some((key) => /actual|realized|profit/i.test(key))
};
evidenceDeterminismAndScenarioBoundary.pass = passObject(evidenceDeterminismAndScenarioBoundary);

const canonicalReferenceOracle = (() => {
  const weights = { financial: 25, fleet: 15, safety: 20, contractor: 10, equipment: 10, freight: 10, data: 5, growth: 5 };
  const scores = { financial: 70, fleet: 75, safety: 60, contractor: 72, equipment: 85, freight: 80, data: 80, growth: 70 };
  const weighted = Object.entries(weights).reduce((sum, [key, weight]) => sum + weight * scores[key as keyof typeof scores], 0) / 100;
  return { weights, scores, weighted };
})();

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure synthetic CO06-adjacent performance/evidence primitives; no DB-backed KPI, UI/browser/API equality, tenant-negative, restore, analytics/AI quota, or executive intercompany consolidation behavior certified',
  positiveControls: {
    deterministicPolicyAndComposite,
    missingDataCoverageAndSafetyControls,
    exposureNormalizationAndWithholding,
    protectedFairnessControls,
    evidenceDeterminismAndScenarioBoundary
  },
  observations: {
    canonicalBusinessHealthReferenceOracle: canonicalReferenceOracle,
    canonicalOracleBoundary: 'The 71.95 weighted result is a Dana reference calculation from the CO06 acceptance example only. It is not product implementation evidence unless a product surface implements the canonical business-health weights and score contract.',
    absentCanonObjects: ['canonical business health index weight catalog', 'intercompany elimination executive consolidation acceptance', 'revenue-stage/recognized-versus-cash KPI bridge', 'missing fuel/labor incomplete net-margin state', 'export/API/UI equality proof', 'stale source lag display proof', 'evidence drawer as a unified component', 'analytics freshness/queue/provenance/AI quota controls', 'tabletop SOP execution evidence']
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co06-health-evidence-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co06-health-evidence-positive.json', pass: result.pass }));
