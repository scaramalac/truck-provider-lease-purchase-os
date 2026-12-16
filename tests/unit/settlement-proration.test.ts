import { describe, expect, it } from 'vitest';
import { inclusiveUtcDayCount, monthProratedCents, weekProratedCents } from '@/lib/settlements';

// Oracle: the exact inline expressions used in lib/actions/settlements.ts before
// the deduplication refactor. Pinning equivalence against them proves the
// extraction is behavior-preserving rather than merely plausible.
function oracleDayCount(startIso: string, endIso: string) {
  return Math.round((new Date(`${endIso}T00:00:00Z`).getTime() - new Date(`${startIso}T00:00:00Z`).getTime()) / 86400000) + 1;
}
function oracleWeekProrated(weeklyCents: number, startIso: string, endIso: string) {
  return Math.round(weeklyCents * oracleDayCount(startIso, endIso) / 7);
}
function oracleMonthProrated(monthlyCents: number, startIso: string, endIso: string) {
  return Math.round(monthlyCents * oracleDayCount(startIso, endIso) * 12 / 365);
}

const periods: Array<[string, string]> = [
  ['2026-01-05', '2026-01-11'],
  ['2026-01-05', '2026-01-05'],
  ['2026-01-05', '2026-01-18'],
  ['2026-02-01', '2026-02-28'],
  ['2024-02-01', '2024-02-29'],
  ['2026-12-28', '2027-01-03'],
  ['2026-03-01', '2026-03-31'],
  ['2026-06-15', '2026-06-21']
];
const amounts = [0, 1, 6500, 20000, 33333, 999999];

describe('inclusiveUtcDayCount', () => {
  it('counts both endpoints inclusively', () => {
    expect(inclusiveUtcDayCount('2026-01-05', '2026-01-05')).toBe(1);
    expect(inclusiveUtcDayCount('2026-01-05', '2026-01-11')).toBe(7);
  });

  it('matches the pre-refactor inline oracle across a period matrix', () => {
    for (const [start, end] of periods) {
      expect(inclusiveUtcDayCount(start, end)).toBe(oracleDayCount(start, end));
    }
  });
});

describe('weekProratedCents', () => {
  it('returns exactly the weekly rate for a seven-day period', () => {
    expect(weekProratedCents(6500, '2026-01-05', '2026-01-11')).toBe(6500);
  });

  it('matches the pre-refactor inline oracle across a period/amount matrix', () => {
    for (const [start, end] of periods) {
      for (const amount of amounts) {
        expect(weekProratedCents(amount, start, end)).toBe(oracleWeekProrated(amount, start, end));
      }
    }
  });
});

describe('monthProratedCents', () => {
  it('prorates by twelfths of a 365-day year for a seven-day period', () => {
    expect(monthProratedCents(20000, '2026-01-05', '2026-01-11')).toBe(Math.round(20000 * 7 * 12 / 365));
  });

  it('matches the pre-refactor inline oracle across a period/amount matrix', () => {
    for (const [start, end] of periods) {
      for (const amount of amounts) {
        expect(monthProratedCents(amount, start, end)).toBe(oracleMonthProrated(amount, start, end));
      }
    }
  });
});
