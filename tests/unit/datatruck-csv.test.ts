import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { controlTotals, parseCsv, sha256Text, validateDatatruckCsvRows } from '@/lib/integrations/csv';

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
  it('validates dates, mileage precision, accessorial cents, and email format', () => {
    const rows = validateDatatruckCsvRows([
      { entity_type: 'freight_transaction', external_record_id: 'f', transaction_date: '12/11/2026', gross_amount_cents: '100', accessorial_cents: '1.5', loaded_miles: '-4', contractor_external_record_id: 'c' },
      { entity_type: 'contractor', external_record_id: 'c', legal_name: 'Carrier', email: 'not-an-email' }
    ]);
    expect(rows[0]?.errors.join(' ')).toMatch(/transaction_date/);
    expect(rows[0]?.errors.join(' ')).toMatch(/accessorial_cents/);
    expect(rows[0]?.errors.join(' ')).toMatch(/loaded_miles/);
    expect(rows[1]?.errors.join(' ')).toMatch(/email/);
  });


  it('keeps the governed lifecycle fixture private, hash-pinned, synthetic, and valid', () => {
    const directory = path.resolve('scripts/fixtures');
    const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'synthetic-datatruck-lifecycle.manifest.json'), 'utf8')) as { sha256: string; syntheticOnly: boolean };
    const fixture = fs.readFileSync(path.join(directory, 'synthetic-datatruck-lifecycle.csv'), 'utf8');
    expect(manifest.syntheticOnly).toBe(true);
    expect(sha256Text(fixture.replace(/\r\n/g, '\n'))).toBe(manifest.sha256);
    expect(fs.existsSync(path.resolve('public/uat/synthetic-datatruck-lifecycle.csv'))).toBe(false);
    const rows = validateDatatruckCsvRows(parseCsv(fixture));
    expect(rows.every((row) => row.errors.length === 0)).toBe(true);
    expect(rows.filter((row) => row.row.entity_type === 'delivery_document')).toHaveLength(3);
  });


  it('requires in-file delivery evidence lineage for freight rows', () => {
    const rows = validateDatatruckCsvRows([
      { entity_type: 'freight_transaction', external_record_id: 'f-1', transaction_date: '2026-12-11', gross_amount_cents: '100', contractor_external_record_id: 'c-1' },
      { entity_type: 'delivery_document', external_record_id: 'd-1', freight_external_record_id: 'missing-freight', document_type: 'proof_of_delivery' }
    ]);
    expect(rows[0]?.errors.join(' ')).toMatch(/delivery_document: required/);
    expect(rows[1]?.errors.join(' ')).toMatch(/must reference a freight_transaction/);
  });


  it('fails settlement-line rows closed until settlement import processing exists', () => {
    const rows = validateDatatruckCsvRows([{ entity_type: 'settlement_line', external_record_id: 's-1', settlement_external_record_id: 'stmt-1', line_type: 'linehaul', amount_cents: '100' }]);
    expect(rows[0]?.errors.join(' ')).toMatch(/not implemented/);
  });

});
