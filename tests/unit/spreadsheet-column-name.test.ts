import { describe, expect, it } from 'vitest';
import { spreadsheetColumnName } from '@/lib/finance/exporters';

// Oracle: verbatim copy of the pre-refactor columnName implementation shared
// by the three cloned copies (variable names differed; arithmetic identical).
function oracleColumnName(index: number) {
  let value = index + 1;
  let output = '';
  while (value > 0) {
    const remainder = (value - 1) % 26;
    output = String.fromCharCode(65 + remainder) + output;
    value = Math.floor((value - 1) / 26);
  }
  return output;
}

describe('spreadsheetColumnName', () => {
  it('maps zero-based indices to spreadsheet column letters', () => {
    expect(spreadsheetColumnName(0)).toBe('A');
    expect(spreadsheetColumnName(25)).toBe('Z');
    expect(spreadsheetColumnName(26)).toBe('AA');
    expect(spreadsheetColumnName(27)).toBe('AB');
    expect(spreadsheetColumnName(51)).toBe('AZ');
    expect(spreadsheetColumnName(52)).toBe('BA');
    expect(spreadsheetColumnName(701)).toBe('ZZ');
    expect(spreadsheetColumnName(702)).toBe('AAA');
  });

  it('matches the pre-refactor oracle across the realistic export width range', () => {
    for (let index = 0; index < 2000; index += 1) {
      expect(spreadsheetColumnName(index)).toBe(oracleColumnName(index));
    }
  });
});
