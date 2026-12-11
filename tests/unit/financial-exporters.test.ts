import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { rowsToCsv, rowsToXlsx } from '@/lib/finance/exporters';

describe('financial export generation', () => {
  it('escapes CSV cells and preserves lines', () => {
    expect(rowsToCsv([['a,b', 'quote "x"'], [1, null]])).toBe('"a,b","quote ""x"""\n1,\n');
  });

  it('generates a structurally valid XLSX package without vulnerable spreadsheet dependencies', async () => {
    const blob = await rowsToXlsx([['Synthetic profitability scenario', 'base'], ['Annual profit', 74283.85]]);
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    expect(zip.file('[Content_Types].xml')).toBeTruthy();
    expect(zip.file('xl/workbook.xml')).toBeTruthy();
    const worksheet = await zip.file('xl/worksheets/sheet1.xml')!.async('string');
    expect(worksheet).toContain('Synthetic profitability scenario');
    expect(worksheet).toContain('74283.85');
  });
});
