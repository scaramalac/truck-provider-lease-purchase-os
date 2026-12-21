import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { validateKpiReportingPeriod } from '../../lib/kpi';
import { calculateComposite, calculateMetric, defaultPerformanceMetricDefinitions, performanceCategoryWeights, stableCalculationHash, validateDefaultPolicy, type CategoryAssessment, type PerformanceCategory } from '../../lib/performance/scoring';

function category(categoryName: PerformanceCategory, score: number | null, confidenceStatus: CategoryAssessment['confidenceStatus'] = 'complete'): CategoryAssessment {
  return { category: categoryName, weight: performanceCategoryWeights[categoryName], score, confidenceStatus, metricResults: [] };
}
function throwsMatching(fn: () => void, pattern: RegExp) {
  try { fn(); return false; } catch (error) { return error instanceof Error && pattern.test(error.message); }
}

const kpiPeriodControls = {
  validMonthlyAccepted: !throwsMatching(() => validateKpiReportingPeriod('2000-01-01', '2000-01-31', 'monthly'), /.*/),
  incompleteMonthRejected: throwsMatching(() => validateKpiReportingPeriod('2000-01-02', '2000-01-31', 'monthly'), /complete calendar month/),
  validQuarterAccepted: !throwsMatching(() => validateKpiReportingPeriod('2000-01-01', '2000-03-31', 'quarterly'), /.*/),
  invalidQuarterRejected: throwsMatching(() => validateKpiReportingPeriod('2000-01-01', '2000-02-29', 'quarterly'), /complete calendar quarter/),
  validYearToDateAccepted: !throwsMatching(() => validateKpiReportingPeriod('2000-01-01', '2000-12-15', 'year_to_date'), /.*/),
  wrongYearToDateStartRejected: throwsMatching(() => validateKpiReportingPeriod('2000-02-01', '2000-12-15', 'year_to_date'), /year-to-date/),
  reversedPeriodRejected: throwsMatching(() => validateKpiReportingPeriod('2000-02-01', '2000-01-01', 'selected_date_range'), /invalid KPI reporting period/)
};
kpiPeriodControls.pass = Object.values(kpiPeriodControls).every((value) => value === true);

const regression = calculateComposite({
  categories: [
    category('safety', 95),
    category('compliance', 100),
    category('reliability', 90),
    category('equipment', 95),
    category('productivity', 92),
    category('financial', 100),
    category('conduct', 100)
  ]
});
const ceiling = calculateComposite({
  categories: [
    category('safety', 50),
    category('compliance', 80),
    category('reliability', 95),
    category('equipment', 90),
    category('productivity', 100),
    category('financial', 100),
    category('conduct', 100)
  ],
  activeSafetyCeiling: 59
});
const insufficient = calculateComposite({
  categories: [
    category('safety', 90),
    category('compliance', null, 'missing_source_data'),
    category('reliability', null, 'missing_source_data'),
    category('equipment', null, 'missing_source_data'),
    category('productivity', null, 'missing_source_data'),
    category('financial', null, 'missing_source_data'),
    category('conduct', null, 'missing_source_data')
  ]
});
const disputed = calculateComposite({ categories: [category('safety', 90)], disputed: true });
const scoringControls = {
  defaultPolicyValid: validateDefaultPolicy().valid === true && validateDefaultPolicy().errors.length === 0,
  weightsTotalExactly100: Object.values(performanceCategoryWeights).reduce((sum, weight) => sum + weight, 0) === 100,
  regressionRawExact: regression.rawScore === 95.05,
  regressionGradeExact: regression.grade === 'A+' && regression.classification === 'elite_performance',
  safetyRawBeforeCeilingExact: ceiling.rawScore === 77.75,
  safetyCeilingAppliedExact: ceiling.finalScore === 59 && ceiling.grade === 'F',
  safetyReviewRequired: ceiling.ratingStatus === 'safety_review_required' && ceiling.explanation.safetyCeilingApplied === true,
  sparseCoverageInsufficient: insufficient.coveragePercent === 35 && insufficient.ratingStatus === 'insufficient_data' && insufficient.classification === 'insufficient_data',
  disputedNotStandard: disputed.ratingStatus === 'disputed' && disputed.classification === 'disputed_score',
  missingDataRulePresent: insufficient.explanation.missingDataRule.includes('missing data is never treated as zero violations or perfect performance'),
  prohibitedUseRulePresent: insufficient.explanation.prohibitedUseRule.includes('must not be the sole basis for termination')
};
scoringControls.pass = Object.values(scoringControls).every((value) => value === true);

function metricDefinition(code: string) {
  const found = defaultPerformanceMetricDefinitions.find((item) => item.code === code);
  if (!found) throw new Error(`missing metric ${code}`);
  return found;
}
const roadside = calculateMetric(metricDefinition('roadside_violations_weighted'), { numerator: 5, denominator: 5000 });
const twiceExposureSameRate = calculateMetric(metricDefinition('roadside_violations_weighted'), { numerator: 10, denominator: 10000 });
const missingMetric = calculateMetric(metricDefinition('roadside_violations_weighted'), { numerator: null, denominator: 1000, confidenceStatus: 'missing_source_data' });
const exposureControls = {
  adverseRateExact: roadside.observedValue === 1 && roadside.metricScore === 90 && roadside.earnedPoints === 10.8,
  exposureNormalizationExact: twiceExposureSameRate.metricScore === 90,
  missingMetricWithheld: missingMetric.metricScore === null && missingMetric.earnedPoints === null
};
exposureControls.pass = Object.values(exposureControls).every((value) => value === true);

const hashOne = stableCalculationHash({ b: 2, a: [1, { z: true, y: null }] });
const hashTwo = stableCalculationHash({ a: [1, { y: null, z: true }], b: 2 });
const determinismControls = {
  stableHashKeyOrderIndependent: hashOne === hashTwo,
  stableHashShape: /^[0-9a-f]{64}$/.test(hashOne)
};
determinismControls.pass = Object.values(determinismControls).every((value) => value === true);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure local CO06-adjacent KPI/performance-control primitives; no DB-backed KPI, evidence UX, autonomous runtime, recipe, entitlement, or partner workflow certified',
  positiveControls: {
    kpiPeriodControls,
    scoringControls,
    exposureControls,
    determinismControls
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);
fs.writeFileSync('lane-evidence/dana/probe-output/co-operational-latergate-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-operational-latergate-positive.json', pass: result.pass }));
