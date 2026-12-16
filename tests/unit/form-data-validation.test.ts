import { describe, expect, it } from 'vitest';
import { optionalNonnegativeIntegerCents, optionalString, requiredPositiveIntegerCents, requiredString } from '@/lib/form-data-validation';

describe('requiredString', () => {
  it('returns the trimmed value for present input', () => {
    expect(requiredString(form({ contractorId: '  abc-123  ' }), 'contractorId')).toBe('abc-123');
  });

  it('throws the keyed required error for empty input', () => {
    expect(() => requiredString(form({ contractorId: '' }), 'contractorId')).toThrow('contractorId is required');
  });

  it('throws for whitespace-only input', () => {
    expect(() => requiredString(form({ contractorId: '   ' }), 'contractorId')).toThrow('contractorId is required');
  });

  it('throws for a missing key', () => {
    expect(() => requiredString(form({}), 'contractorId')).toThrow('contractorId is required');
  });
});

describe('optionalString', () => {
  it('returns the trimmed value for present input', () => {
    expect(optionalString(form({ memo: '  note  ' }), 'memo')).toBe('note');
  });

  it('returns null for empty input', () => {
    expect(optionalString(form({ memo: '' }), 'memo')).toBeNull();
  });

  it('returns null for whitespace-only input', () => {
    expect(optionalString(form({ memo: '  ' }), 'memo')).toBeNull();
  });

  it('returns null for a missing key', () => {
    expect(optionalString(form({}), 'memo')).toBeNull();
  });
});


function form(entries: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(entries)) formData.set(key, value);
  return formData;
}

describe('requiredPositiveIntegerCents', () => {
  it('accepts a positive integer cents value', () => {
    expect(requiredPositiveIntegerCents(form({ amountCents: '12500' }), 'amountCents')).toBe(12500);
  });

  it('accepts values with surrounding whitespace after trimming', () => {
    expect(requiredPositiveIntegerCents(form({ amountCents: '  700  ' }), 'amountCents')).toBe(700);
  });

  it('accepts leading-zero integer representations', () => {
    expect(requiredPositiveIntegerCents(form({ amountCents: '007' }), 'amountCents')).toBe(7);
  });

  it('rejects zero', () => {
    expect(() => requiredPositiveIntegerCents(form({ amountCents: '0' }), 'amountCents')).toThrow('amountCents must be positive integer cents');
  });

  it('rejects negative values', () => {
    expect(() => requiredPositiveIntegerCents(form({ amountCents: '-500' }), 'amountCents')).toThrow('amountCents must be positive integer cents');
  });

  it('rejects non-integer numbers', () => {
    expect(() => requiredPositiveIntegerCents(form({ amountCents: '12.5' }), 'amountCents')).toThrow('amountCents must be positive integer cents');
  });

  it('rejects non-numeric input', () => {
    expect(() => requiredPositiveIntegerCents(form({ amountCents: 'abc' }), 'amountCents')).toThrow('amountCents must be positive integer cents');
  });

  it('rejects an empty string', () => {
    expect(() => requiredPositiveIntegerCents(form({ amountCents: '' }), 'amountCents')).toThrow('amountCents must be positive integer cents');
  });

  it('rejects a missing key', () => {
    expect(() => requiredPositiveIntegerCents(form({}), 'amountCents')).toThrow('amountCents must be positive integer cents');
  });
});

describe('optionalNonnegativeIntegerCents', () => {
  it('accepts zero as a legitimate amount', () => {
    expect(optionalNonnegativeIntegerCents(form({ linehaulCents: '0' }), 'linehaulCents')).toBe(0);
  });

  it('accepts a positive integer cents value', () => {
    expect(optionalNonnegativeIntegerCents(form({ linehaulCents: '250000' }), 'linehaulCents')).toBe(250000);
  });

  it('returns the default fallback of zero for an empty string', () => {
    expect(optionalNonnegativeIntegerCents(form({ linehaulCents: '' }), 'linehaulCents')).toBe(0);
  });

  it('returns the default fallback of zero for a missing key', () => {
    expect(optionalNonnegativeIntegerCents(form({}), 'linehaulCents')).toBe(0);
  });

  it('returns the default fallback for whitespace-only input', () => {
    expect(optionalNonnegativeIntegerCents(form({ linehaulCents: '   ' }), 'linehaulCents')).toBe(0);
  });

  it('honors a custom fallback for absent input', () => {
    expect(optionalNonnegativeIntegerCents(form({}), 'linehaulCents', 999)).toBe(999);
  });

  it('rejects negative values even though the field is optional', () => {
    expect(() => optionalNonnegativeIntegerCents(form({ linehaulCents: '-1' }), 'linehaulCents')).toThrow('linehaulCents must be nonnegative integer cents');
  });

  it('rejects non-integer numbers', () => {
    expect(() => optionalNonnegativeIntegerCents(form({ linehaulCents: '10.5' }), 'linehaulCents')).toThrow('linehaulCents must be nonnegative integer cents');
  });

  it('rejects non-numeric input', () => {
    expect(() => optionalNonnegativeIntegerCents(form({ linehaulCents: 'abc' }), 'linehaulCents')).toThrow('linehaulCents must be nonnegative integer cents');
  });
});
