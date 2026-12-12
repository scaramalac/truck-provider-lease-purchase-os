import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { rowsToCsv, rowsToXlsx } from '@/lib/finance/exporters';

describe('financial export generation', () => {
  it('escapes CSV cells, controls, and whitespace-prefixed spreadsheet operators', () => {
    expect(rowsToCsv([['a,b', 'quote "x"'], [1, null]])).toBe('"a,b","quote ""x"""\n1,\n');
    const csv = rowsToCsv([['  =2+2', '\t+HYPERLINK(1)', '\u0000@cmd', 'carriage\rreturn']]);
    expect(csv).toContain("'  =2+2");
    expect(csv).toContain("'\t+HYPERLINK");
    expect(csv).toContain("'@cmd");
    expect(csv).toContain('"carriage\rreturn"');
  });

  it('generates a structurally valid XLSX package without vulnerable spreadsheet dependencies', async () => {
    const blob = await rowsToXlsx([
      ['Synthetic profitability scenario', 'base'],
      ['Annual profit', 74283.85],
      ['invalid number', Number.NaN],
      ['control', 'a\u0001b']
    ]);
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    expect(zip.file('[Content_Types].xml')).toBeTruthy();
    expect(zip.file('xl/workbook.xml')).toBeTruthy();
    const worksheet = await zip.file('xl/worksheets/sheet1.xml')!.async('string');
    expect(worksheet).toContain('Synthetic profitability scenario');
    expect(worksheet).toContain('74283.85');
    expect(worksheet).not.toContain('<v>NaN</v>');
    expect(worksheet).not.toContain('\u0001');
    expect(worksheet).toContain('ab');
  });
});
