// Synthetic TMS fixture format — reference implementation of the adapter contract.
//
// The fixture format is newline-delimited JSON with a mandatory header line
// declaring the batch extraction position, followed by one record per line.
// This is the synthetic stand-in for a real vendor pull format: the adapter
// contract is exercised end-to-end (parse -> validate -> provenance binding ->
// duplicate detection) without any external system.
//
//   {"fixtureFormat":"synthetic-tms/v1","sourceSystem":"tms-synthetic","extractionTimestamp":"2026-12-25T12:00:00Z"}
//   {"entityType":"dispatch_order","recordIdentity":"do-1001","payload":{...},"payloadHash":"<sha256 of canonical payload>"}
//
// Ingestion timestamp is NEVER taken from the fixture — it is stamped by the
// ingestor at parse time, because provenance means the ingesting system's own
// attestation, not the source file's claim about it.

import { createHash } from 'crypto';
import {
  parseTmsEnvelope,
  type TmsEntityType,
  type TmsIngestionEnvelope,
  type TmsParseResult,
} from '@/lib/integrations/tms/adapter';

export const SYNTHETIC_TMS_FIXTURE_FORMAT = 'synthetic-tms/v1';

function sha256Hex(text: string) {
  return createHash('sha256').update(text).digest('hex');
}

// Canonical serialization for payload hashing: sorted keys, no whitespace —
// the same bytes always hash the same regardless of fixture-file key order.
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

export function hashTmsPayload(payload: Record<string, unknown>): string {
  return sha256Hex(canonicalize(payload));
}

export type SyntheticTmsBatchParse =
  | {
      status: 'parsed';
      sourceSystem: string;
      extractionTimestamp: string;
      envelopes: TmsIngestionEnvelope[];
      refusals: { line: number; detail: string }[];
    }
  | { status: 'refused'; detail: string };

// Parse a synthetic fixture batch. Records that fail envelope validation are
// refused individually and reported — the batch parse is honest about partial
// refusal rather than either silently dropping or failing wholesale, because
// the ingestion ledger downstream needs the exact refusal inventory.
export function parseSyntheticTmsFixture(input: {
  fixtureText: string;
  ingestionTimestamp: string;
}): SyntheticTmsBatchParse {
  const lines = input.fixtureText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    return { status: 'refused', detail: 'fixture is empty — no header line present' };
  }
  let header: { fixtureFormat?: unknown; sourceSystem?: unknown; extractionTimestamp?: unknown };
  try {
    header = JSON.parse(lines[0]!); // length-checked above; noUncheckedIndexedAccess requires the assertion
  } catch {
    return { status: 'refused', detail: 'header line is not valid JSON' };
  }
  if (header.fixtureFormat !== SYNTHETIC_TMS_FIXTURE_FORMAT) {
    return { status: 'refused', detail: `fixture format must be ${SYNTHETIC_TMS_FIXTURE_FORMAT} — got ${JSON.stringify(header.fixtureFormat ?? null)}` };
  }
  if (typeof header.sourceSystem !== 'string' || header.sourceSystem.length === 0) {
    return { status: 'refused', detail: 'header sourceSystem missing or not a string' };
  }
  if (typeof header.extractionTimestamp !== 'string') {
    return { status: 'refused', detail: 'header extractionTimestamp missing or not a string' };
  }
  // Narrowing extraction: bind validated header fields to consts — property
  // narrowing on a mutable let does not survive loop boundaries under strict TS.
  const sourceSystem: string = header.sourceSystem;
  const extractionTimestamp: string = header.extractionTimestamp;

  const envelopes: TmsIngestionEnvelope[] = [];
  const refusals: { line: number; detail: string }[] = [];
  for (let index = 1; index < lines.length; index++) {
    let record: { entityType?: unknown; recordIdentity?: unknown; payload?: unknown; payloadHash?: unknown };
    try {
      record = JSON.parse(lines[index]!); // loop-bounded index; noUncheckedIndexedAccess requires the assertion
    } catch {
      refusals.push({ line: index + 1, detail: 'record line is not valid JSON' });
      continue;
    }
    const parseResult: TmsParseResult = parseTmsEnvelope({
      entityType: record.entityType as TmsEntityType,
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
    // Payload-integrity binding: the declared hash must match the canonical
    // payload bytes — a mismatch means the record was corrupted or tampered
    // between extraction and ingestion, and it refuses fail-closed.
    const actualHash = hashTmsPayload(parseResult.envelope.payload);
    if (actualHash !== parseResult.envelope.payloadHash) {
      refusals.push({
        line: index + 1,
        detail: `payload hash mismatch — declared ${parseResult.envelope.payloadHash}, canonical payload hashes to ${actualHash}; corruption or tamper refuses fail-closed`,
      });
      continue;
    }
    envelopes.push(parseResult.envelope);
  }
  return {
    status: 'parsed',
    sourceSystem,
    extractionTimestamp,
    envelopes,
    refusals,
  };
}

// Fixture synthesis for tests and harness consumers: produce a well-formed
// fixture batch with correct hashes from plain record inputs.
export function synthesizeTmsFixture(input: {
  sourceSystem: string;
  extractionTimestamp: string;
  records: { entityType: TmsEntityType; recordIdentity: string; payload: Record<string, unknown> }[];
}): string {
  const lines = [
    JSON.stringify({
      fixtureFormat: SYNTHETIC_TMS_FIXTURE_FORMAT,
      sourceSystem: input.sourceSystem,
      extractionTimestamp: input.extractionTimestamp,
    }),
  ];
  for (const record of input.records) {
    lines.push(
      JSON.stringify({
        entityType: record.entityType,
        recordIdentity: record.recordIdentity,
        payload: record.payload,
        payloadHash: hashTmsPayload(record.payload),
      })
    );
  }
  return lines.join('\n');
}
