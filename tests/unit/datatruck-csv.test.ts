import { describe, expect, it } from 'vitest';
import { controlTotals, parseCsv, validateDatatruckCsvRows } from '@/lib/integrations/csv';

describe('Datatruck CSV adapter foundation', () => {
  it('parses quoted commas and escaped quotes', () => {
    const rows = parseCsv('entity_type,external_record_id,legal_name\ncontractor,c-1,"Smith, ""Alex"""\n');
    expect(rows[0]?.legal_name).toBe('Smith, "Alex"');
  });
  it('validates entity-specific required fields and integer cents', () => {
    const rows = validateDatatruckCsvRows(parseCsv('entity_type,external_record_id,gross_amount_cents\nfreight_transaction,f-1,10.50\n'));
    expect(rows[0]?.errors.join(' ')).toMatch(/transaction_date/);
    expect(rows[0]?.errors.join(' ')).toMatch(/integer cents/);
  });
  it('rejects unsupported entity types fail closed', () => {
    const rows = validateDatatruckCsvRows([{ entity_type: 'unknown', external_record_id: 'x' }]);
    expect(rows[0]?.errors.join(' ')).toMatch(/entity_type/);
  });
  it('calculates control totals without rounding floating point values', () => {
    const totals = controlTotals([
      { entity_type: 'freight_transaction', external_record_id: '1', gross_amount_cents: '100' },
      { entity_type: 'freight_transaction', external_record_id: '2', gross_amount_cents: '-25' }
    ]);
    expect(totals.row_count).toBe(2);
    expect(totals.gross_amount_cents).toBe('75');
    expect(totals.entity_counts).toEqual({ freight_transaction: 2 });
  });

  it('rejects unclosed quoted fields instead of swallowing records', () => {
    expect(() => parseCsv('entity_type,external_record_id,legal_name\ncontractor,c-1,"Unclosed name\ncontractor,c-2,Valid Name\n')).toThrow(/unclosed quoted field/);
  });

  it('rejects malformed quotes and inconsistent record width', () => {
    expect(() => parseCsv('entity_type,external_record_id\ncontractor,"c-1"extra\n')).toThrow(/characters follow a closing quote/);
    expect(() => parseCsv('entity_type,external_record_id\ncontractor,c-1,unexpected\n')).toThrow(/expected 2/);
  });
});
