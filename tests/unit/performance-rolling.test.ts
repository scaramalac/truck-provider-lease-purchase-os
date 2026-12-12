import { describe, expect, it } from 'vitest';
import { combineCalendarObservations, combineRollingObservations, type PerformanceSourceObservationRow } from '@/lib/performance/calculation-service';
import { assertSafePerformanceDataQualityRules, validatePerformancePolicyConfiguration } from '@/lib/performance/policy-config';

function row(month: string, numerator: number, denominator: number, confidenceStatus: PerformanceSourceObservationRow['confidence_status'] = 'complete'): PerformanceSourceObservationRow {
  return {
    contractor_id: '11111111-1111-1111-1111-111111111111',
    driver_id: null,
    subject_type: 'contractor',
    metric_code: 'speeding_events_weighted',
    period_start: `${month}-01`,
    period_end: month === '2026-09' ? '2026-09-30' : month === '2026-08' ? '2026-08-31' : '2026-07-31',
    numerator: String(numerator),
    denominator: String(denominator),
    confidence_status: confidenceStatus,
    applicable: true,
    exclusion_reason: confidenceStatus === 'missing_source_data' ? 'synthetic outage' : null,
    source_references: [{ month }]
  };
}

describe('rolling 90-day performance observation aggregation', () => {
  it('weights recent numerators and eligible exposure denominators equivalently', () => {
    const [result] = combineRollingObservations([
      row('2026-07', 10, 8000),
      row('2026-08', 20, 8000),
      row('2026-09', 30, 8000)
    ], '2026-09-30', 3, { days0To30: 1, days31To60: 0.75, days61To90: 0.5 });
    expect(result).toBeDefined();
    expect(Number(result!.numerator)).toBe(50);
    expect(Number(result!.denominator)).toBe(18000);
    expect(result!.period_start).toBe('2026-07-01');
    expect(result!.confidence_status).toBe('complete');
  });

  it('does not fabricate numerator or exposure from provider-outage months', () => {
    const [result] = combineRollingObservations([
      row('2026-07', 10, 8000),
      row('2026-08', 20, 8000, 'missing_source_data'),
      row('2026-09', 30, 8000)
    ], '2026-09-30', 3, { days0To30: 1, days31To60: 0.75, days61To90: 0.5 });
    expect(Number(result!.numerator)).toBe(35);
    expect(Number(result!.denominator)).toBe(12000);
    expect(result!.confidence_status).toBe('provisional');
    expect(JSON.stringify(result!.source_references)).toContain('recencyWeighting');
  });
});

describe('calendar aggregate performance observation windows', () => {
  it('aggregates calendar quarters without rolling recency decay', () => {
    const rows = [row('2026-07', 10, 8000), row('2026-08', 20, 8000), row('2026-09', 30, 8000)];
    const [result] = combineCalendarObservations(rows, 'calendar_quarter', '2026-09-30');
    expect(Number(result!.numerator)).toBe(60);
    expect(Number(result!.denominator)).toBe(24000);
    expect(result!.period_start).toBe('2026-07-01');
  });

  it('uses the earliest observed lifetime period start rather than a fabricated fixed lookback', () => {
    const rows = [row('2026-07', 10, 8000), row('2026-09', 30, 8000)];
    const [result] = combineCalendarObservations(rows, 'lifetime', '2026-09-30');
    expect(result!.period_start).toBe('2026-07-01');
    expect(Number(result!.numerator)).toBe(40);
  });
});

describe('performance policy configuration safety validation', () => {
  const valid = {
    categoryWeights: { safety: 35, compliance: 15, reliability: 15, equipment: 10, productivity: 15, financial: 5, conduct: 5 },
    safetyCeilings: { serious: 79, major: 59, critical: 39 },
    exposureRequirements: { standardCoveragePercent: 85, provisionalCoveragePercent: 70, applicableSubjectTypes: ['driver', 'contractor'], applicableDriverTypes: ['owner_operator'] },
    recencyWeights: { lookbackDays: 90, days0To30: 1, days31To60: 0.75, days61To90: 0.5 }
  };

  it('accepts the default rolling 90-day configuration', () => {
    expect(() => validatePerformancePolicyConfiguration(valid)).not.toThrow();
  });

  it('rejects unsafe missing-data, duplicate or protected-event data-quality rules', () => {
    expect(() => assertSafePerformanceDataQualityRules({
      missingData: 'provisional_or_insufficient',
      noPerfectScoreForOutages: true,
      outageExposureHandling: 'exclude_unverified_numerator_and_denominator',
      duplicateEventHandling: 'merge_canonical_before_scoring',
      protectedEventHandling: 'exclude_from_score'
    })).not.toThrow();
    expect(() => assertSafePerformanceDataQualityRules({ missingData: 'treat_as_clean' })).toThrow();
    expect(() => assertSafePerformanceDataQualityRules({
      missingData: 'provisional_or_insufficient',
      noPerfectScoreForOutages: true,
      outageExposureHandling: 'exclude_unverified_numerator_and_denominator',
      duplicateEventHandling: 'count_every_source_independently',
      protectedEventHandling: 'exclude_from_score'
    })).toThrow();
  });

  it.each([
    ['inverted recency weights', { ...valid, recencyWeights: { ...valid.recencyWeights, days31To60: 1, days0To30: 0.5 } }],
    ['inverted coverage thresholds', { ...valid, exposureRequirements: { ...valid.exposureRequirements, provisionalCoveragePercent: 85, standardCoveragePercent: 85 } }],
    ['no applicable population', { ...valid, exposureRequirements: { ...valid.exposureRequirements, applicableSubjectTypes: [] } }],
    ['inverted severity ceilings', { ...valid, safetyCeilings: { serious: 39, major: 59, critical: 79 } }]
  ])('rejects %s', (_label, candidate) => {
    expect(() => validatePerformancePolicyConfiguration(candidate)).toThrow();
  });
});
