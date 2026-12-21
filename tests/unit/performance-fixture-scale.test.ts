import { describe, expect, it } from 'vitest';
import { performanceFixtureScale } from '@/scripts/performance-seed';

describe('performance fixture scale controls', () => {
  it('keeps the deterministic default lifecycle-scale fixture', () => {
    expect(performanceFixtureScale({})).toEqual({ contractorCount: 30, monthCount: 12 });
  });

  it('accepts bounded synthetic scale-up dimensions', () => {
    expect(performanceFixtureScale({ PERFORMANCE_FIXTURE_CONTRACTORS: '100', PERFORMANCE_FIXTURE_MONTHS: '24' })).toEqual({ contractorCount: 100, monthCount: 24 });
    expect(performanceFixtureScale({ PERFORMANCE_FIXTURE_CONTRACTORS: '250', PERFORMANCE_FIXTURE_MONTHS: '48' })).toEqual({ contractorCount: 250, monthCount: 48 });
  });

  it('rejects non-integer or unsafe fixture dimensions', () => {
    for (const env of [
      { PERFORMANCE_FIXTURE_CONTRACTORS: '29' },
      { PERFORMANCE_FIXTURE_CONTRACTORS: '251' },
      { PERFORMANCE_FIXTURE_CONTRACTORS: 'many' },
      { PERFORMANCE_FIXTURE_MONTHS: '11' },
      { PERFORMANCE_FIXTURE_MONTHS: '49' },
      { PERFORMANCE_FIXTURE_MONTHS: '12.5' }
    ]) {
      expect(() => performanceFixtureScale(env)).toThrow(/PERFORMANCE_FIXTURE_(CONTRACTORS|MONTHS)/);
    }
  });
});
