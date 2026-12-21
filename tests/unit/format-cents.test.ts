import { describe, expect, it } from 'vitest';
import { formatCents } from '@/lib/lifecycle';

describe('formatCents canonical money presentation', () => {
  it('always renders two fraction digits including trailing zeros', () => {
    expect(formatCents(123450)).toBe('$1,234.50');
    expect(formatCents(100000)).toBe('$1,000.00');
  });

  it('renders exact cents without rounding display loss', () => {
    expect(formatCents(123455)).toBe('$1,234.55');
  });

  it('renders zero and nullish inputs as $0.00 by canonical contract', () => {
    expect(formatCents(0)).toBe('$0.00');
    expect(formatCents(null)).toBe('$0.00');
    expect(formatCents(undefined)).toBe('$0.00');
  });

  it('pins the current negative rendering contract verbatim (sign after the dollar symbol)', () => {
    // Behavior pin, not endorsement: canonical formatCents currently renders
    // negatives as `$-5.00`. Changing that is a design decision outside the
    // deduplication scope — this test exists so any future change is deliberate.
    expect(formatCents(-500)).toBe('$-5.00');
  });
});
