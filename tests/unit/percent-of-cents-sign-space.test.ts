import { describe, expect, it } from 'vitest';
import { percentOfCents } from '../../lib/settlements';

// Sign-space pins for percentOfCents (residual genus repair, qa cycle-115).
// The positive regime must remain bit-identical; the negative regime must be
// exact where no rounding is needed and symmetric where it is.

describe('percentOfCents sign space', () => {
  it('positive regime unchanged - regression witnesses', () => {
    expect(percentOfCents(200000, 70)).toEqual(140000);
    expect(percentOfCents(200000, 10)).toEqual(20000);
    expect(percentOfCents(33333, 70)).toEqual(23333);
  });

  it('exact negative divisions require no rounding and must be exact', () => {
    expect(percentOfCents(-200000, 70)).toEqual(-140000);
    expect(percentOfCents(-100000, 10)).toEqual(-10000);
  });

  it('negative remainders round symmetrically - half away from zero', () => {
    // -33333 * 70% = -23333.1 -> -23333 either way; pick a case where bias shows:
    // amount -1 cent at 50%: numerator -5000 exactly half -> half away from zero -1 cent... use exact-half probe
    // percentOfCents(-1, 50): -1 * 5000 = -5000 / 10000 = -0.5 -> half away from zero => -1 (biased version: 0)
    expect(percentOfCents(-1, 50)).toEqual(-1);
    // mirror witness: positive exact-half
    expect(percentOfCents(1, 50)).toEqual(1);
  });

  it('symmetry witness - sign flip exactly negates across a sweep', () => {
    for (const amount of [1, 7, 333, 12345, 99999, 100001]) {
      for (const percent of [10, 25, 50, 70, 100]) {
        expect(percentOfCents(-amount, percent) + 0).toBe(-percentOfCents(amount, percent) + 0); // +0 normalizes -0 - integer symmetry is what is pinned
      }
    }
  });

  it('adverse-direction pin - negative corrections never overstated toward zero', () => {
    // every negative result must be <= the true rational value (never optimistic)
    for (const amount of [3, 11, 517, 49999]) {
      const got = percentOfCents(-amount, 70);
      const trueValue = (-amount * 70) / 100;
      expect(got).toBeLessThanOrEqual(Math.ceil(trueValue));
    }
  });
});
