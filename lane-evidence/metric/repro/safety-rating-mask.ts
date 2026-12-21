import { calculateComposite, performanceCategoryWeights, type CategoryAssessment, type PerformanceCategory } from '../../../lib/performance/scoring';
const cat = (category: PerformanceCategory, score: number | null, coverage = 100): CategoryAssessment =>
  ({ category, weight: performanceCategoryWeights[category], score, confidenceStatus: score === null ? 'missing_source_data' : 'complete', metricResults: [], dataCoveragePercent: coverage });
// critical safety ceiling (39) + 20% of category weight unscored -> coverage 80 < 85
const res = calculateComposite({
  categories: [
    cat('safety', 95), cat('compliance', 95), cat('reliability', 95),
    cat('equipment', null, 0), cat('productivity', 95), cat('financial', null, 0), cat('conduct', null, 0)
  ],
  activeSafetyCeiling: 39
});
console.log(JSON.stringify({ coverage: res.coveragePercent, ratingStatus: res.ratingStatus, finalScore: res.finalScore, classification: res.classification }, null, 1));
