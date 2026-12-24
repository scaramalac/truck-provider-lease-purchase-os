import { describe, it, expect } from 'vitest';
import { assertV5ReferenceFixtureCoverage, requireIntegerCentAmount, V5_REFERENCE_CASE_IDS } from '../helpers/v5-golden-fixtures';

const mkCase = (id: string) => ({ id, domain: 'x', description: 'x', inputs: {}, expected: {} });
const fullCoverage = { status: 'synthetic', cases: V5_REFERENCE_CASE_IDS.map(mkCase) } as never;

// Direct adversarial unit tests for functions previously covered only transitively
// (registered as enhancement candidates in qa-engineer cycle-13 coverage-of-coverage analysis;
// behavior verification evidence in cycle-14 temp-probe execution).
describe('assertV5ReferenceFixtureCoverage direct coverage', () => {
  it('passes on exact 12/12 coverage', () => {
    expect(() => assertV5ReferenceFixtureCoverage(fullCoverage)).not.toThrow();
  });
  it('fails loud on a missing case (silent omission intolerable)', () => {
    const broken = { status: 'synthetic', cases: V5_REFERENCE_CASE_IDS.slice(1).map(mkCase) } as never;
    expect(() => assertV5ReferenceFixtureCoverage(broken)).toThrow(/coverage mismatch/);
  });
  it('fails loud on an extra unexpected case (silent injection intolerable)', () => {
    const broken = { status: 'synthetic', cases: [...V5_REFERENCE_CASE_IDS.map(mkCase), mkCase('V5-F99')] } as never;
    expect(() => assertV5ReferenceFixtureCoverage(broken)).toThrow(/coverage mismatch/);
  });
});

describe('requireIntegerCentAmount direct coverage', () => {
  it('accepts safe integers, integer-strings, zero, and negatives (settlement-domain adjustments)', () => {
    expect(requireIntegerCentAmount(100, 'x')).toBe(100);
    expect(requireIntegerCentAmount('100', 'x')).toBe(100);
    expect(requireIntegerCentAmount(0, 'x')).toBe(0);
    expect(requireIntegerCentAmount(-500, 'x')).toBe(-500);
  });
  it('rejects floats — the money-representation enforcement edge', () => {
    expect(() => requireIntegerCentAmount(100.5, 'x')).toThrow(/safe integer/);
    expect(() => requireIntegerCentAmount(0.1, 'x')).toThrow(/safe integer/);
  });
  it('rejects unsafe magnitudes, NaN, and non-numeric input', () => {
    expect(() => requireIntegerCentAmount(2 ** 53, 'x')).toThrow(/safe integer/);
    expect(() => requireIntegerCentAmount(NaN, 'x')).toThrow(/safe integer/);
    expect(() => requireIntegerCentAmount('abc', 'x')).toThrow(/safe integer/);
    expect(() => requireIntegerCentAmount(undefined, 'x')).toThrow(/safe integer/);
  });
});
