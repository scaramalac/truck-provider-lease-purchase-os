import { describe, expect, it } from 'vitest';
import { inclusiveUtcDayCount, monthProratedCents, weekProratedCents } from '@/lib/settlements';

// W9 doctrine pins (CTO w9-discharge-directive-proration-rounding-2026-12-26):
// temporal proration of charges deducted from contractor compensation rounds
// TOWARD ZERO in exact integer arithmetic — the prorated charge never rounds up
// against the contractor. These pins are mutation-discriminating by construction:
// a floor->round or floor->ceil mutant flips at least one verdict below.
//
// Note on the exact-half case the directive names: with odd integer divisors
// (7 and 365) and integer numerators, an exact half-cent quotient is
// structurally impossible (n/d = k + 1/2 would require 2n = d(2k+1), impossible
// for odd d). The discriminating cases below therefore use the smallest
// fractions strictly above one half (4/7 and 192/365), which is where
// round-half-up and truncation-toward-zero diverge.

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

function expectedWeekProrated(weeklyCents: number, startIso: string, endIso: string) {
  return Math.trunc((weeklyCents * inclusiveUtcDayCount(startIso, endIso)) / 7);
}
function expectedMonthProrated(monthlyCents: number, startIso: string, endIso: string) {
  return Math.trunc((monthlyCents * inclusiveUtcDayCount(startIso, endIso) * 12) / 365);
}

describe('inclusiveUtcDayCount', () => {
  it('counts both endpoints inclusively', () => {
    expect(inclusiveUtcDayCount('2026-01-05', '2026-01-05')).toBe(1);
    expect(inclusiveUtcDayCount('2026-01-05', '2026-01-11')).toBe(7);
  });
});

describe('weekProratedCents — W9 temporal-proration rounding regime', () => {
  it('returns exactly the weekly rate for a seven-day period (exact quotient preserved)', () => {
    expect(weekProratedCents(6500, '2026-01-05', '2026-01-11')).toBe(6500);
  });

  it('never rounds a prorated charge up against the contractor — 4/7 fraction truncates to zero where round-half-up would overcharge (kills floor->round mutant)', () => {
    // 1 cent/week over 4 days: exact quotient 4/7 ≈ 0.571. round-half-up yields 1
    // (overcharge); ceiling yields 1 (overcharge); the regime requires 0.
    expect(weekProratedCents(1, '2026-01-05', '2026-01-08')).toBe(0);
  });

  it('rounds toward zero at the largest proper fraction — 6/7 truncates down where round and ceil both overcharge (kills floor->round and floor->ceil mutants)', () => {
    // 1 cent/week over 6 days: exact quotient 6/7 ≈ 0.857. round yields 1; ceil
    // yields 1; the regime requires 0.
    expect(weekProratedCents(1, '2026-01-05', '2026-01-10')).toBe(0);
  });

  it('preserves the full cent when the quotient is an exact integer (no downward bias beyond the fractional part)', () => {
    // 7 cents/week over 5 days: exact quotient 5.0 — regime must yield exactly 5.
    expect(weekProratedCents(7, '2026-01-05', '2026-01-09')).toBe(5);
  });

  it('never overcharges across a period/amount matrix — output never exceeds the exact quotient', () => {
    const amounts = [0, 1, 6500, 20000, 33333, 999999];
    for (const [start, end] of periods) {
      for (const amount of amounts) {
        const result = weekProratedCents(amount, start, end);
        const exactQuotient = (amount * inclusiveUtcDayCount(start, end)) / 7;
        expect(result).toBeLessThanOrEqual(exactQuotient);
        expect(result).toBeGreaterThan(exactQuotient - 1);
        expect(result).toBe(expectedWeekProrated(amount, start, end));
        expect(Number.isInteger(result)).toBe(true);
      }
    }
  });

  it('negative adjustment shapes truncate toward zero (documented sign-aware behavior, re-adjudication required at introduction)', () => {
    // No negative-shape call site exists in canon; this pins the documented
    // sign-aware semantics so any future introduction is deliberate.
    expect(weekProratedCents(-7, '2026-01-05', '2026-01-09')).toBe(-5);
    expect(weekProratedCents(-1, '2026-01-05', '2026-01-08')).toBe(0);
  });
});

describe('monthProratedCents — W9 temporal-proration rounding regime', () => {
  it('never rounds a prorated charge up against the contractor — 192/365 fraction truncates to zero where round-half-up would overcharge (kills floor->round mutant)', () => {
    // 1 cent/month over 16 days: exact quotient 192/365 ≈ 0.526. round-half-up
    // yields 1 (overcharge); the regime requires 0.
    expect(monthProratedCents(1, '2026-01-01', '2026-01-16')).toBe(0);
  });

  it('rounds toward zero where ceiling would overcharge on a small proper fraction (kills floor->ceil mutant)', () => {
    // 1 cent/month over 1 day: exact quotient 12/365 ≈ 0.033. ceil yields 1;
    // the regime requires 0.
    expect(monthProratedCents(1, '2026-01-01', '2026-01-01')).toBe(0);
  });

  it('prorates a realistic ELD charge in exact integer arithmetic without overcharge', () => {
    // 20000 cents/month over 7 days: exact quotient 20000*84/365 ≈ 4602.74.
    // round-half-up yields 4603 (overcharge); the regime requires 4602.
    expect(monthProratedCents(20000, '2026-01-05', '2026-01-11')).toBe(4602);
  });

  it('never overcharges across a period/amount matrix — output never exceeds the exact quotient', () => {
    const amounts = [0, 1, 6500, 20000, 33333, 999999];
    for (const [start, end] of periods) {
      for (const amount of amounts) {
        const result = monthProratedCents(amount, start, end);
        const exactQuotient = (amount * inclusiveUtcDayCount(start, end) * 12) / 365;
        expect(result).toBeLessThanOrEqual(exactQuotient);
        expect(result).toBeGreaterThan(exactQuotient - 1);
        expect(result).toBe(expectedMonthProrated(amount, start, end));
        expect(Number.isInteger(result)).toBe(true);
      }
    }
  });
});
