import crypto from 'crypto';
import { z } from 'zod';


export function integrationIdentityKey(entityType: string, externalRecordId: string, revisionIdentifier?: string | null) {
  return JSON.stringify([entityType, externalRecordId, revisionIdentifier || 'original']);
}

export function sha256Text(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let afterQuote = false;
  const closeField = () => { row.push(field); field = ''; afterQuote = false; };
  const closeRow = () => { closeField(); rows.push(row); row = []; };
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!;
    const next = text[index + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') { field += '"'; index += 1; }
      else if (char === '"') { inQuotes = false; afterQuote = true; }
      else field += char;
      continue;
    }
    if (afterQuote) {
      if (char === ',') closeField();
      else if (char === '\n') closeRow();
      else if (char !== '\r') throw new Error('Malformed CSV: characters follow a closing quote');
      continue;
    }
    if (char === '"') {
      if (field !== '') throw new Error('Malformed CSV: quote inside an unquoted field');
      inQuotes = true;
    } else if (char === ',') closeField();
    else if (char === '\n') closeRow();
    else if (char !== '\r') field += char;
  }
  if (inQuotes) throw new Error('Malformed CSV: unclosed quoted field');
  closeRow();
  const nonEmpty = rows.filter((line) => line.some((value) => value.trim() !== ''));
  const headers = nonEmpty[0]?.map((header) => header.trim()) ?? [];
  if (!headers.length) return [];
  const duplicateHeader = headers.find((header, index) => headers.indexOf(header) !== index);
  if (duplicateHeader !== undefined) throw new Error(`Malformed CSV: duplicate header ${duplicateHeader || '(empty)'}`);
  for (const [index, line] of nonEmpty.slice(1).entries()) {
    if (line.length !== headers.length) throw new Error(`Malformed CSV: row ${index + 2} has ${line.length} fields; expected ${headers.length}`);
  }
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
  const validated = rows.map((row, index) => {
    const errors: string[] = [];
    const parsed = baseSchema.safeParse(row);
    if (!parsed.success) errors.push(...parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`));
    const entityType = row.entity_type ?? '';
    for (const required of requirements[entityType] ?? []) {
      if (!row[required]) errors.push(`${required}: required for ${entityType}`);
    }
    if (entityType === 'settlement_line') errors.push('settlement_line: import processing is not implemented; failing closed rather than marking unimported rows linked');
    if (row.model_year && !/^\d{4}$/.test(row.model_year)) errors.push('model_year: must be four digits');
    if (row.gross_amount_cents && !/^-?\d+$/.test(row.gross_amount_cents)) errors.push('gross_amount_cents: must be integer cents');
    if (row.amount_cents && !/^-?\d+$/.test(row.amount_cents)) errors.push('amount_cents: must be integer cents');
    if (row.accessorial_cents && !/^-?\d+$/.test(row.accessorial_cents)) errors.push('accessorial_cents: must be integer cents');
    if (row.transaction_date && !/^\d{4}-\d{2}-\d{2}$/.test(row.transaction_date)) errors.push('transaction_date: must use YYYY-MM-DD');
    if (row.delivery_documents_submitted_at && !/^\d{4}-\d{2}-\d{2}$/.test(row.delivery_documents_submitted_at)) errors.push('delivery_documents_submitted_at: must use YYYY-MM-DD');
    if (row.assigned_at && Number.isNaN(Date.parse(row.assigned_at))) errors.push('assigned_at: must be a valid timestamp');
    for (const mileageField of ['loaded_miles', 'empty_miles']) {
      if (row[mileageField] && (!/^\d+(\.\d{1,2})?$/.test(row[mileageField]) || Number(row[mileageField]) < 0)) errors.push(`${mileageField}: must be nonnegative miles with at most two decimals`);
    }
    if (row.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) errors.push('email: invalid format');
    return { row, index: index + 2, errors };
  });
  const freightIds = new Set(rows.filter((row) => row.entity_type === 'freight_transaction').map((row) => row.external_record_id));
  const documentedFreightIds = new Set(rows.filter((row) => row.entity_type === 'delivery_document').map((row) => row.freight_external_record_id));
  return validated.map((entry) => {
    const errors = [...entry.errors];
    if (entry.row.entity_type === 'freight_transaction' && !documentedFreightIds.has(entry.row.external_record_id)) errors.push('delivery_document: required for freight_transaction settlement approval evidence');
    if (entry.row.entity_type === 'delivery_document' && !freightIds.has(entry.row.freight_external_record_id ?? '')) errors.push('freight_external_record_id: must reference a freight_transaction in the same CSV');
    return { ...entry, errors };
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
