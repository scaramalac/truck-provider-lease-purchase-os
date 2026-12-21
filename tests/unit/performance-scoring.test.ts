import { describe, expect, it } from 'vitest';
import {
  calculateComposite,
  calculateMetric,
  defaultPerformanceMetricDefinitions,
  performanceCategoryWeights,
  stableCalculationHash,
  validateDefaultPolicy,
  type CategoryAssessment,
  type PerformanceCategory
} from '@/lib/performance/scoring';

function category(categoryName: PerformanceCategory, score: number | null, confidenceStatus: CategoryAssessment['confidenceStatus'] = 'complete'): CategoryAssessment {
  return { category: categoryName, weight: performanceCategoryWeights[categoryName], score, confidenceStatus, metricResults: [] };
}

function definition(code: string) {
  const found = defaultPerformanceMetricDefinitions.find((item) => item.code === code);
  if (!found) throw new Error(`missing metric ${code}`);
  return found;
}

describe('performance scoring deterministic policy', () => {
  it('uses the exact seven mandated category weights and metric allocations', () => {
    expect(validateDefaultPolicy()).toEqual({ valid: true, errors: [] });
    expect(Object.values(performanceCategoryWeights).reduce((sum, weight) => sum + weight, 0)).toBe(100);
    expect(defaultPerformanceMetricDefinitions).toHaveLength(22);
    expect(defaultPerformanceMetricDefinitions.find((item) => item.code === 'roadside_violations_weighted')?.maxPoints).toBe(12);
    expect(defaultPerformanceMetricDefinitions.find((item) => item.code === 'dishonesty_unauthorized_conduct_weighted')?.maxPoints).toBe(2);
  });

  it('calculates regression example A exactly as 95.05 and A+', () => {
    const result = calculateComposite({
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
    expect(result.rawScore).toBe(95.05);
    expect(result.finalScore).toBe(95.05);
    expect(result.grade).toBe('A+');
    expect(result.classification).toBe('elite_performance');
    expect(result.coveragePercent).toBe(100);
    expect(result.ratingStatus).toBe('standard');
  });

  it('calculates regression example B raw 77.75 and applies a major safety ceiling of 59', () => {
    const result = calculateComposite({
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
    expect(result.rawScore).toBe(77.75);
    expect(result.finalScore).toBe(59);
    expect(result.grade).toBe('F');
    expect(result.ratingStatus).toBe('safety_review_required');
    expect(result.explanation.safetyCeilingApplied).toBe(true);
  });

  it('does not let reduced coverage mask an active safety ceiling', () => {
    const result = calculateComposite({
      categories: [
        category('safety', 95),
        category('compliance', 95),
        category('reliability', 95),
        category('equipment', null, 'missing_source_data'),
        category('productivity', 95),
        category('financial', null, 'missing_source_data'),
        category('conduct', null, 'missing_source_data')
      ],
      activeSafetyCeiling: 39
    });
    expect(result.coveragePercent).toBe(80);
    expect(result.finalScore).toBe(39);
    expect(result.ratingStatus).toBe('safety_review_required');
    const insufficientCoverage = calculateComposite({
      categories: [
        category('safety', 95),
        category('compliance', null, 'missing_source_data'),
        category('reliability', null, 'missing_source_data'),
        category('equipment', null, 'missing_source_data'),
        category('productivity', null, 'missing_source_data'),
        category('financial', null, 'missing_source_data'),
        category('conduct', null, 'missing_source_data')
      ],
      activeSafetyCeiling: 39
    });
    expect(insufficientCoverage.coveragePercent).toBe(35);
    expect(insufficientCoverage.ratingStatus).toBe('safety_review_required');
  });

  it('calculates adverse metric rates by exposure rather than raw counts', () => {
    const roadside = calculateMetric(definition('roadside_violations_weighted'), { numerator: 5, denominator: 5000 });
    expect(roadside.observedValue).toBe(1);
    expect(roadside.metricScore).toBe(90);
    expect(roadside.earnedPoints).toBe(10.8);
    const twiceExposureSameRate = calculateMetric(definition('roadside_violations_weighted'), { numerator: 10, denominator: 10000 });
    expect(twiceExposureSameRate.metricScore).toBe(90);
  });

  it('withholds missing, disputed, under-investigation and insufficient-exposure metrics', () => {
    for (const input of [
      { numerator: null, denominator: 1000, confidenceStatus: 'missing_source_data' as const },
      { numerator: 1, denominator: 1000, confidenceStatus: 'disputed' as const },
      { numerator: 1, denominator: 1000, confidenceStatus: 'under_investigation' as const },
      { numerator: 1, denominator: 100 }
    ]) {
      const result = calculateMetric(definition('roadside_violations_weighted'), input);
      expect(result.metricScore).toBeNull();
      expect(result.earnedPoints).toBeNull();
    }
  });

  it('marks substantial missing data provisional or insufficient and produces score bounds', () => {
    const provisional = calculateComposite({
      categories: [
        category('safety', 90),
        category('compliance', 90),
        category('reliability', 90),
        category('equipment', null, 'missing_source_data'),
        category('productivity', null, 'missing_source_data'),
        category('financial', 100),
        category('conduct', 100)
      ]
    });
    expect(provisional.coveragePercent).toBe(75);
    expect(provisional.ratingStatus).toBe('provisional');
    const highCoverageProvisional = calculateComposite({ categories: [category('safety', 98, 'provisional'), category('compliance', 100), category('reliability', 100), category('equipment', 100), category('productivity', 100), category('financial', 100), category('conduct', 100)] });
    expect(highCoverageProvisional.coveragePercent).toBe(100);
    expect(highCoverageProvisional.ratingStatus).toBe('provisional');
    expect(provisional.lowerBoundScore).toBeLessThan(provisional.rawScore ?? 0);
    expect(provisional.upperBoundScore).toBeGreaterThan(provisional.rawScore ?? 100);

    const insufficient = calculateComposite({
      categories: [category('safety', 90), category('compliance', null, 'missing_source_data'), category('reliability', null, 'missing_source_data'), category('equipment', null, 'missing_source_data'), category('productivity', null, 'missing_source_data'), category('financial', null, 'missing_source_data'), category('conduct', null, 'missing_source_data')]
    });
    expect(insufficient.coveragePercent).toBe(35);
    expect(insufficient.ratingStatus).toBe('insufficient_data');
    expect(insufficient.classification).toBe('insufficient_data');
  });

  it('uses explicit unrounded score boundary rules', () => {
    expect(calculateComposite({ categories: [category('safety', 94.999999), category('compliance', 94.999999), category('reliability', 94.999999), category('equipment', 94.999999), category('productivity', 94.999999), category('financial', 94.999999), category('conduct', 94.999999)] }).grade).toBe('A');
    expect(calculateComposite({ categories: [category('safety', 95), category('compliance', 95), category('reliability', 95), category('equipment', 95), category('productivity', 95), category('financial', 95), category('conduct', 95)] }).grade).toBe('A+');
    expect(calculateComposite({ categories: [category('safety', 59.999999), category('compliance', 59.999999), category('reliability', 59.999999), category('equipment', 59.999999), category('productivity', 59.999999), category('financial', 59.999999), category('conduct', 59.999999)] }).grade).toBe('F');
  });

  it('produces deterministic calculation hashes independent of object key order', () => {
    const first = stableCalculationHash({ b: 2, a: [1, { z: true, y: null }] });
    const second = stableCalculationHash({ a: [1, { y: null, z: true }], b: 2 });
    expect(first).toBe(second);
    expect(first).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('performance canonical event and protection engine', () => {
  it('weights verified adverse events by severity, recency and attribution', async () => {
    const { weightedEventTotal } = await import('@/lib/performance/engine');
    const periodEnd = new Date('2026-03-31T00:00:00Z');
    const total = weightedEventTotal([
      { id: 'recent', eventType: 'speeding', severity: 'moderate', occurredAt: new Date('2026-03-20T00:00:00Z'), attributionStatus: 'verified_attributable', scoringIncluded: true },
      { id: 'old', eventType: 'speeding', severity: 'serious', occurredAt: new Date('2026-02-01T00:00:00Z'), attributionStatus: 'verified_partially_attributable', attributionPercent: 50, scoringIncluded: true },
      { id: 'excluded', eventType: 'speeding', severity: 'critical', occurredAt: new Date('2026-03-20T00:00:00Z'), attributionStatus: 'disputed', scoringIncluded: false }
    ], ['speeding'], periodEnd);
    expect(total).toBe(5.25);
  });

  it('deduplicates telematics, roadside and citation records into one canonical scoring incident', async () => {
    const { mergeSourceRecordsByCanonicalKey } = await import('@/lib/performance/engine');
    const merged = mergeSourceRecordsByCanonicalKey([
      { sourceType: 'telematics', sourceIdentifier: 'tel-1', canonicalKey: 'speeding-1', payloadHash: 'a' },
      { sourceType: 'roadside_inspection', sourceIdentifier: 'road-1', canonicalKey: 'speeding-1', payloadHash: 'b' },
      { sourceType: 'traffic_citation', sourceIdentifier: 'cite-1', canonicalKey: 'speeding-1', payloadHash: 'c' }
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.duplicateCount).toBe(2);
    expect(merged[0]?.scoringEventCount).toBe(1);
  });

  it('protects planned home time, required rest and non-attributable downtime from penalties', async () => {
    const { availabilityScoringTreatment } = await import('@/lib/performance/engine');
    expect(availabilityScoringTreatment('planned_home_time')).toBe('excluded_protected');
    expect(availabilityScoringTreatment('voluntary_time_off')).toBe('excluded_protected');
    expect(availabilityScoringTreatment('legally_required_rest')).toBe('excluded_protected');
    expect(availabilityScoringTreatment('weather_downtime')).toBe('excluded_not_attributable');
    expect(availabilityScoringTreatment('driving')).toBe('applicable_exposure');
  });

  it('protects unsafe load refusal and unaccepted freight decisions', async () => {
    const { loadOfferScoringTreatment } = await import('@/lib/performance/engine');
    expect(loadOfferScoringTreatment({ responseStatus: 'safety_refusal', outcomeStatus: 'excluded' })).toBe('protected_excluded');
    expect(loadOfferScoringTreatment({ responseStatus: 'protected_refusal', outcomeStatus: 'excluded' })).toBe('protected_excluded');
    expect(loadOfferScoringTreatment({ responseStatus: 'declined', outcomeStatus: 'pending' })).toBe('not_applicable');
    expect(loadOfferScoringTreatment({ responseStatus: 'accepted', outcomeStatus: 'failed_attributable' })).toBe('accepted_commitment_applicable');
  });

  it('excludes preexisting defects and unresolved equipment allegations', async () => {
    const { equipmentIncidentScoringExcluded } = await import('@/lib/performance/engine');
    expect(equipmentIncidentScoringExcluded({ priorDocumentedDamage: true, normalWear: false, manufacturerDefect: false, carrierOrLessorMaintenanceFailure: false, outsideContractorControl: false, investigationStatus: 'closed' })).toBe(true);
    expect(equipmentIncidentScoringExcluded({ priorDocumentedDamage: false, normalWear: false, manufacturerDefect: false, carrierOrLessorMaintenanceFailure: false, outsideContractorControl: false, investigationStatus: 'disputed' })).toBe(true);
    expect(equipmentIncidentScoringExcluded({ priorDocumentedDamage: false, normalWear: false, manufacturerDefect: false, carrierOrLessorMaintenanceFailure: false, outsideContractorControl: false, investigationStatus: 'verified_attributable' })).toBe(false);
  });

  it('marks substantial telematics outage as missing data rather than perfect performance', async () => {
    const { telematicsConfidence } = await import('@/lib/performance/engine');
    expect(telematicsConfidence({ outagePercent: 40, verifiedSpeedLimitPercent: 100, gpsAccuracyAcceptablePercent: 100 })).toBe('missing_source_data');
    expect(telematicsConfidence({ outagePercent: 3, verifiedSpeedLimitPercent: 80, gpsAccuracyAcceptablePercent: 100 })).toBe('provisional');
    expect(telematicsConfidence({ outagePercent: 0, verifiedSpeedLimitPercent: 99, gpsAccuracyAcceptablePercent: 99 })).toBe('complete');
  });

  it('does not let clean inspections erase active critical safety gates', async () => {
    const { activeSafetyCeiling, positiveInspectionCannotClearCriticalGate } = await import('@/lib/performance/engine');
    expect(activeSafetyCeiling([{ status: 'active', ceilingScore: 39 }])).toBe(39);
    expect(positiveInspectionCannotClearCriticalGate({ cleanInspectionCount: 4, activeCriticalOrMajorGate: true })).toBe(true);
  });
});

describe('performance telematics ingestion validation', () => {
  it('validates synthetic CSV rows, rejects precise off-duty location, and summarizes deduplication', async () => {
    const { validatePerformanceTelematicsCsv, summarizeTelematicsIngestion, telematicsSpeedLimitDataQuality } = await import('@/lib/performance/ingestion');
    const csv = [
      'source_identifier,canonical_key,contractor_reference,driver_reference,event_type,occurred_at,severity,operational_status,provider,generalized_location,posted_speed_mph,observed_speed_mph,speed_limit_confidence,duration_seconds',
      'tel-1,speed-1,SPC01,SPD01,speeding,2026-10-01T15:30:00Z,moderate,driving,synthetic,,65,73,verified,300',
      'tel-2,speed-1,SPC01,SPD01,speeding,2026-10-01T15:31:00Z,moderate,driving,synthetic,,65,73,verified,240',
      'tel-3,offduty-1,SPC01,SPD01,idling,2026-10-01T18:00:00Z,minor,personal_conveyance,synthetic,synthetic home area,,,,'
    ].join('\n');
    const validated = validatePerformanceTelematicsCsv(csv);
    expect(validated).toHaveLength(3);
    expect(validated[2]?.errors.join(' ')).toMatch(/location/i);
    const summary = summarizeTelematicsIngestion(validated);
    expect(summary.validRows).toBe(2);
    expect(summary.rejectedRows).toBe(1);
    expect(summary.canonicalEvents).toBe(1);
    expect(summary.duplicateRows).toBe(1);
    expect(telematicsSpeedLimitDataQuality(validated[0]!.parsedRow!)).toBe('complete');
  });
});
