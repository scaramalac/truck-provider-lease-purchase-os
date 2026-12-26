import { describe, expect, it } from 'vitest';
import { inclusiveUtcDayCount, monthProratedCents, weekProratedCents } from '@/lib/settlements';

/**
 * W9 discharge pins — temporal-proration rounding regime (fourth-axis doctrine).
 * Proration outputs are settlement CHARGE inputs deducted from contractor
 * compensation; the protected party is the contractor, so exact fractional
 * cents round DOWN toward zero — never up into an overcharge.
 *
 * Mutation-verification design: every discriminating pin separates floor from
 * round-half-up AND from ceil — direction-flip mutants (floor→round,
 * floor→ceil) must die against these cases. Exact-half cases are included
 * where the divisor parity permits them; where odd divisors make exact halves
 * arithmetically impossible with integer numerators, that impossibility is
 * itself registered rather than a fake tie case fabricated.
 */

describe('inclusiveUtcDayCount', () => {
  it('counts both endpoints inclusively', () => {
    expect(inclusiveUtcDayCount('2026-01-05', '2026-01-05')).toBe(1);
    expect(inclusiveUtcDayCount('2026-01-05', '2026-01-11')).toBe(7);
  });
});

describe('weekProratedCents — contractor-favorable floor regime', () => {
  it('returns exactly the weekly rate for a seven-day period — exact division unchanged across regimes', () => {
    expect(weekProratedCents(6500, '2026-01-05', '2026-01-11')).toBe(6500);
  });

  it('DOCTRINE PIN — fractional cent above half rounds DOWN: 1 cent weekly x 4 days = 4/7 = 0.571 cents -> 0, never 1', () => {
    // the discriminating case that kills floor->round and floor->ceil mutants:
    // round-half-up gives 1 (overcharge), ceil gives 1 (overcharge), floor gives 0
    expect(weekProratedCents(1, '2026-01-05', '2026-01-08')).toBe(0);
  });

  it('DOCTRINE PIN — real-shape discrimination: IRP charge 6500 weekly over 4 days', () => {
    // 6500*4/7 = 3714.2857 -> floor 3714; round gives 3714 as well here — use the exact figure either way
    expect(weekProratedCents(6500, '2026-01-05', '2026-01-08')).toBe(3714);
    // 6500*3/7 = 2785.714 -> floor 2785; round-half-up would give 2786 — mutant discriminating
    expect(weekProratedCents(6500, '2026-01-05', '2026-01-07')).toBe(2785);
  });

  it('exact-half impossibility registered honestly: divisor 7 is odd, so x.5 ties never occur with integer numerators — no fabricated tie case exists', () => {
    // numerator = rate * days; tie requires numerator/7 = k + 0.5 -> numerator = 7k + 3.5 — impossible in integers.
    // the strongest discriminating texture available is near-half fractions, pinned above and below:
    // 3/7 = 0.4286 -> 0 both regimes; 4/7 = 0.571 -> THE discriminating case, already pinned
    expect(weekProratedCents(1, '2026-01-05', '2026-01-07')).toBe(0); // 3/7 -> 0
  });

  it('zero rate prorates to zero — never a charge from nothing', () => {
    expect(weekProratedCents(0, '2026-01-05', '2026-01-11')).toBe(0);
  });

  it('negative rates refuse — charge proration has no negative domain shape', () => {
    expect(() => weekProratedCents(-1, '2026-01-05', '2026-01-11')).toThrow(/nonnegative integer cents/);
  });

  it('non-integer rates refuse — silent coercion is the refused species', () => {
    expect(() => weekProratedCents(6500.5, '2026-01-05', '2026-01-11')).toThrow(/nonnegative integer cents/);
  });

  it('inverted spans refuse — empty or backwards proration is not a domain shape', () => {
    expect(() => weekProratedCents(6500, '2026-01-11', '2026-01-05')).toThrow(/positive integer/);
  });
});

describe('monthProratedCents — contractor-favorable floor regime', () => {
  it('DOCTRINE PIN — production ELD shape discriminates: 20000 monthly x 31 days floors the fractional cent', () => {
    // 20000*31*12/365 = 7440000/365 = 20383.561... -> floor 20383; round-half-up gives 20384 — mutant-killing
    expect(monthProratedCents(20000, '2026-03-01', '2026-03-31')).toBe(20383);
  });

  it('DOCTRINE PIN — 7-day ELD span: 20000 monthly floors fractional remainder', () => {
    // 20000*7*12/365 = 1680000/365 = 4602.7397 -> floor 4602; round gives 4603 — mutant-killing
    expect(monthProratedCents(20000, '2026-01-05', '2026-01-11')).toBe(4602);
  });

  it('exact division case stable across regimes', () => {
    // 36500 monthly x 365 days = full year exactly: 36500*365*12/365 = 438000 exact
    expect(monthProratedCents(36500, '2026-01-01', '2026-12-31')).toBe(438000);
  });

  it('exact-half impossibility registered honestly: divisor 365 is odd — same parity argument as weekly', () => {
    // numerator = monthly * days * 12; tie requires numerator/365 = k+0.5 -> numerator = 365k + 182.5 — impossible in integers
    // near-half discriminating texture pinned instead (see doctrine pins above)
    expect(monthProratedCents(1, '2026-01-05', '2026-01-05')).toBe(0); // 1*1*12/365 = 0.0329 -> 0 both regimes, trivially consistent
  });

  it('negative and non-integer inputs refuse fail-closed', () => {
    expect(() => monthProratedCents(-100, '2026-01-05', '2026-01-11')).toThrow(/nonnegative integer cents/);
    expect(() => monthProratedCents(100.5, '2026-01-05', '2026-01-11')).toThrow(/nonnegative integer cents/);
  });
});

describe('regime exactness — integer arithmetic end-to-end', () => {
  it('large rates stay exact — no float precision loss at scale', () => {
    // 999999 weekly x 14 days: exact integer result 1999998 * 7/7-scaled: 999999*14/7 = 1999998 exact
    expect(weekProratedCents(999999, '2026-01-05', '2026-01-18')).toBe(1999998);
  });

  it('DOCTRINE PIN — accumulated bias direction: every fractional cent in a multi-line settlement shrinks toward zero, never grows', () => {
    // systematic half-cent upward bias was the W9 defect; floor regime makes residual error
    // strictly contractor-favorable (undercharge direction) — pin the direction property itself
    // across a spread of real shapes: floor output is NEVER greater than the exact rational value
    const shapes: Array<[number, string, string]> = [
      [6500, '2026-01-05', '2026-01-08'],
      [20000, '2026-02-01', '2026-02-28'],
      [33333, '2026-06-15', '2026-06-21']
    ];
    for (const [rate, start, end] of shapes) {
      const days = inclusiveUtcDayCount(start, end);
      const exact = (rate * days) / 7;
      const floored = weekProratedCents(rate, start, end);
      expect(floored).toBeLessThanOrEqual(exact);
      expect(floored).toBeGreaterThan(exact - 1); // never loses more than the fractional residue
    }
  });
  it('never overcharges across a month-proration period/amount matrix — output never exceeds the exact quotient', () => {
    const matrixPeriods: Array<[string, string]> = [
      ['2026-01-05', '2026-01-11'],
      ['2026-01-05', '2026-01-05'],
      ['2026-02-01', '2026-02-28'],
      ['2024-02-01', '2024-02-29'],
      ['2026-12-28', '2027-01-03'],
      ['2026-03-01', '2026-03-31']
    ];
    const amounts = [0, 1, 6500, 20000, 33333, 999999];
    for (const [start, end] of matrixPeriods) {
      for (const amount of amounts) {
        const result = monthProratedCents(amount, start, end);
        const exactQuotient = (amount * inclusiveUtcDayCount(start, end) * 12) / 365;
        expect(result).toBeLessThanOrEqual(exactQuotient);
        expect(result).toBeGreaterThan(exactQuotient - 1);
        expect(Number.isInteger(result)).toBe(true);
      }
    }
  });
});
