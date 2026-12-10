import crypto from 'crypto';
import { z } from 'zod';

export function sha256Text(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!;
    const next = text[index + 1];
    if (quoted) {
      if (char === '"' && next === '"') { field += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(field); field = ''; }
    else if (char === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (char !== '\r') field += char;
  }
  row.push(field);
  rows.push(row);
  const nonEmpty = rows.filter((line) => line.some((value) => value.trim() !== ''));
  const headers = nonEmpty[0]?.map((header) => header.trim()) ?? [];
  return nonEmpty.slice(1).map((line) => Object.fromEntries(headers.map((header, index) => [header, line[index]?.trim() ?? ''])));
}

const baseSchema = z.object({
  entity_type: z.enum(['contractor','truck','trailer','equipment_assignment','freight_transaction','settlement_line','delivery_document']),
  external_record_id: z.string().min(1),
  revision_identifier: z.string().optional()
});
const requirements: Record<string, string[]> = {
  contractor: ['legal_name'],
  truck: ['unit_number','model_year'],
  trailer: ['unit_number','model_year'],
  equipment_assignment: ['truck_external_record_id','contractor_external_record_id','assigned_at'],
  freight_transaction: ['transaction_date','gross_amount_cents','contractor_external_record_id'],
  settlement_line: ['settlement_external_record_id','line_type','amount_cents'],
  delivery_document: ['freight_external_record_id','document_type']
};

export function validateDatatruckCsvRows(rows: Record<string, string>[]) {
  return rows.map((row, index) => {
    const errors: string[] = [];
    const parsed = baseSchema.safeParse(row);
    if (!parsed.success) errors.push(...parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`));
    const entityType = row.entity_type ?? '';
    for (const required of requirements[entityType] ?? []) {
      if (!row[required]) errors.push(`${required}: required for ${entityType}`);
    }
    if (row.model_year && !/^\d{4}$/.test(row.model_year)) errors.push('model_year: must be four digits');
    if (row.gross_amount_cents && !/^-?\d+$/.test(row.gross_amount_cents)) errors.push('gross_amount_cents: must be integer cents');
    if (row.amount_cents && !/^-?\d+$/.test(row.amount_cents)) errors.push('amount_cents: must be integer cents');
    return { row, index: index + 2, errors };
  });
}

export function payloadHash(row: Record<string, string>) {
  const normalized = Object.keys(row).sort().map((key) => [key, row[key] ?? '']);
  return sha256Text(JSON.stringify(normalized));
}

export function controlTotals(rows: Record<string, string>[]) {
  const entityCounts: Record<string, number> = {};
  let grossAmountCents = 0n;
  for (const row of rows) {
    entityCounts[row.entity_type ?? 'missing'] = (entityCounts[row.entity_type ?? 'missing'] ?? 0) + 1;
    if (/^-?\d+$/.test(row.gross_amount_cents ?? '')) grossAmountCents += BigInt(row.gross_amount_cents!);
  }
  return { row_count: rows.length, entity_counts: entityCounts, gross_amount_cents: grossAmountCents.toString() };
}
