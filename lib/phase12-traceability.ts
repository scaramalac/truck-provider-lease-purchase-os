export const phase12Classifications = [
  'Fully implemented and verified',
  'Implemented but not independently verified',
  'Partially implemented',
  'Missing',
  'Blocked by an external dependency',
  'Awaiting management approval',
  'Awaiting legal or professional approval'
] as const;

export type TraceabilityRow = Record<string, string>;

export type TraceabilityValidationResult = {
  rows: TraceabilityRow[];
  issues: string[];
  counts: Record<string, number>;
};

export const requiredTraceabilityColumns = [
  'requirement_id',
  'original_source',
  'requirement_summary',
  'implementation_location',
  'database_dependencies',
  'application_interface',
  'associated_tests',
  'verification_evidence',
  'current_status',
  'phase12_classification',
  'next_validation_action',
  'release_candidate_blocker',
  'remaining_defects',
  'external_dependencies',
  'required_management_approval',
  'required_professional_approval',
  'audit_notes'
] as const;

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]!;
    if (quoted) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          value += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        value += character;
      }
      continue;
    }
    if (character === '"') {
      quoted = true;
    } else if (character === ',') {
      row.push(value);
      value = '';
    } else if (character === '\n') {
      row.push(value);
      rows.push(row);
      row = [];
      value = '';
    } else if (character !== '\r') {
      value += character;
    }
  }
  if (quoted) throw new Error('unterminated quoted CSV value');
  if (value.length || row.length) {
    row.push(value);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim().length > 0));
}

export function validatePhase12Traceability(csvText: string): TraceabilityValidationResult {
  const parsed = parseCsv(csvText);
  const issues: string[] = [];
  if (!parsed.length) {
    return { rows: [], issues: ['traceability matrix is empty'], counts: {} };
  }
  const headers = parsed[0]!;
  const missingColumns = requiredTraceabilityColumns.filter((column) => !headers.includes(column));
  for (const column of missingColumns) issues.push(`missing required column ${column}`);
  const rows = parsed.slice(1).map((cells, index) => {
    const row: TraceabilityRow = {};
    for (const [columnIndex, header] of headers.entries()) row[header] = cells[columnIndex] ?? '';
    if (cells.length !== headers.length) issues.push(`row ${index + 2}: expected ${headers.length} cells, found ${cells.length}`);
    return row;
  });
  const seenIds = new Map<string, number>();
  const classifications = new Set<string>(phase12Classifications);
  for (const [index, row] of rows.entries()) {
    const line = index + 2;
    for (const column of ['requirement_id', 'original_source', 'requirement_summary', 'current_status', 'phase12_classification', 'next_validation_action'] as const) {
      if (!row[column]?.trim()) issues.push(`row ${line}: ${column} is blank`);
    }
    const id = row.requirement_id ?? '';
    if (id) {
      if (seenIds.has(id)) issues.push(`row ${line}: duplicate requirement_id ${id} also appears on row ${seenIds.get(id)}`);
      seenIds.set(id, line);
    }
    if (!classifications.has(row.phase12_classification ?? '')) issues.push(`row ${line}: invalid phase12_classification ${row.phase12_classification ?? '(blank)'}`);
    if (!['yes', 'no'].includes(row.release_candidate_blocker ?? '')) issues.push(`row ${line}: release_candidate_blocker must be yes or no`);
    if (row.phase12_classification === 'Blocked by an external dependency' && !row.external_dependencies?.trim()) {
      issues.push(`row ${line}: externally blocked row lacks external dependency detail`);
    }
    if (row.phase12_classification === 'Fully implemented and verified' && !row.verification_evidence?.trim()) {
      issues.push(`row ${line}: fully verified row lacks verification evidence`);
    }
  }
  const counts: Record<string, number> = {};
  for (const row of rows) {
    const key = row.phase12_classification || '(blank)';
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return { rows, issues, counts };
}
