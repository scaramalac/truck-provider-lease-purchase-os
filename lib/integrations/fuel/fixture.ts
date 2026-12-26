// Synthetic fuel-card fixture format — reference ingestion path.
// Extends the round-5 synthetic fixture pattern: newline-delimited JSON with a
// batch header declaring extraction position AND declared control totals; the
// ingestion path recomputes totals from parsed records and the ledger contract
// refuses divergence. Ingestion timestamp is stamped by the ingestor, never
// taken from the fixture.

import { createHash } from 'crypto';
import { parseFuelEnvelope, recomputeFuelControlTotals, type FuelEntityType, type FuelIngestionEnvelope, type FuelParseResult } from '@/lib/integrations/fuel/adapter';

export const SYNTHETIC_FUEL_FIXTURE_FORMAT = 'synthetic-fuel/v1';

function sha256Hex(text: string) {
  return createHash('sha256').update(text).digest('hex');
}

function canonicalize(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalize(v)}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(value);
}

export function hashFuelPayload(payload: Record<string, unknown>): string {
  return sha256Hex(canonicalize(payload));
}

export type SyntheticFuelBatchParse =
  | {
      status: 'parsed';
      sourceSystem: string;
      extractionTimestamp: string;
      envelopes: FuelIngestionEnvelope[];
      refusals: { line: number; detail: string }[];
      declaredControlTotals: Record<string, number>;
      actualControlTotals: Record<string, number>;
    }
  | { status: 'refused'; detail: string };

export function parseSyntheticFuelFixture(input: {
  fixtureText: string;
  ingestionTimestamp: string;
}): SyntheticFuelBatchParse {
  const lines = input.fixtureText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    return { status: 'refused', detail: 'fixture is empty — no header line present' };
  }
  let header: { fixtureFormat?: unknown; sourceSystem?: unknown; extractionTimestamp?: unknown; declaredControlTotals?: unknown };
  try {
    header = JSON.parse(lines[0]!); // length-checked above; noUncheckedIndexedAccess requires the assertion
  } catch {
    return { status: 'refused', detail: 'header line is not valid JSON' };
  }
  if (header.fixtureFormat !== SYNTHETIC_FUEL_FIXTURE_FORMAT) {
    return { status: 'refused', detail: `fixture format must be ${SYNTHETIC_FUEL_FIXTURE_FORMAT} — got ${JSON.stringify(header.fixtureFormat ?? null)}` };
  }
  if (typeof header.sourceSystem !== 'string' || header.sourceSystem.length === 0) {
    return { status: 'refused', detail: 'header sourceSystem missing or not a string' };
  }
  if (typeof header.extractionTimestamp !== 'string') {
    return { status: 'refused', detail: 'header extractionTimestamp missing or not a string' };
  }
  if (header.declaredControlTotals === null || typeof header.declaredControlTotals !== 'object' || Array.isArray(header.declaredControlTotals)) {
    return { status: 'refused', detail: 'header declaredControlTotals missing or not an object — a batch without declared totals is unattributable' };
  }
  const sourceSystem: string = header.sourceSystem;
  const extractionTimestamp: string = header.extractionTimestamp;
  const declaredControlTotals = header.declaredControlTotals as Record<string, number>;

  const envelopes: FuelIngestionEnvelope[] = [];
  const refusals: { line: number; detail: string }[] = [];
  for (let index = 1; index < lines.length; index++) {
    let record: { entityType?: unknown; recordIdentity?: unknown; payload?: unknown; payloadHash?: unknown };
    try {
      record = JSON.parse(lines[index]!); // loop-bounded index; noUncheckedIndexedAccess requires the assertion
    } catch {
      refusals.push({ line: index + 1, detail: 'record line is not valid JSON' });
      continue;
    }
    const parseResult: FuelParseResult = parseFuelEnvelope({
      entityType: record.entityType as FuelEntityType,
      provenance: {
        sourceSystem,
        extractionTimestamp,
        ingestionTimestamp: input.ingestionTimestamp,
        recordIdentity: record.recordIdentity,
      },
      payload: (record.payload ?? null) as Record<string, unknown>,
      payloadHash: record.payloadHash,
    });
    if (parseResult.status === 'refused') {
      refusals.push({ line: index + 1, detail: parseResult.detail });
      continue;
    }
    const actualHash = hashFuelPayload(parseResult.envelope.payload);
    if (actualHash !== parseResult.envelope.payloadHash) {
      refusals.push({
        line: index + 1,
        detail: `payload hash mismatch — declared ${parseResult.envelope.payloadHash}, canonical payload hashes to ${actualHash}; corruption or tamper refuses fail-closed`,
      });
      continue;
    }
    envelopes.push(parseResult.envelope);
  }
  // Control-total recomputation is total: if ANY fuel_transaction payload is
  // malformed for aggregation the batch refuses wholesale, because partial
  // totals are worse than no totals — they launder incompleteness into
  // apparent reconciliation.
  let actualControlTotals: Record<string, number>;
  try {
    actualControlTotals = recomputeFuelControlTotals(envelopes);
  } catch (error) {
    return { status: 'refused', detail: error instanceof Error ? error.message : String(error) };
  }
  return { status: 'parsed', sourceSystem, extractionTimestamp, envelopes, refusals, declaredControlTotals, actualControlTotals };
}

export function synthesizeFuelFixture(input: {
  sourceSystem: string;
  extractionTimestamp: string;
  records: { entityType: FuelEntityType; recordIdentity: string; payload: Record<string, unknown> }[];
}): string {
  const totals = { fuelTransactionCount: 0, totalFuelAmountCents: 0 };
  for (const record of input.records) {
    if (record.entityType === 'fuel_transaction') {
      totals.fuelTransactionCount += 1;
      totals.totalFuelAmountCents += record.payload['amountCents'] as number;
    }
  }
  const lines = [
    JSON.stringify({
      fixtureFormat: SYNTHETIC_FUEL_FIXTURE_FORMAT,
      sourceSystem: input.sourceSystem,
      extractionTimestamp: input.extractionTimestamp,
      declaredControlTotals: totals,
    }),
  ];
  for (const record of input.records) {
    lines.push(
      JSON.stringify({
        entityType: record.entityType,
        recordIdentity: record.recordIdentity,
        payload: record.payload,
        payloadHash: hashFuelPayload(record.payload),
      })
    );
  }
  return lines.join(String.fromCharCode(10));
}
