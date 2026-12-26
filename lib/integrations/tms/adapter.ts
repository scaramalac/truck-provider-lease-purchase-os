// TMS adapter contract — phase-14 integration adapter scaffolding (round-5 assignment 1).
//
// The intelligence-overlay era ingests from external TMS systems through
// provider-neutral adapters. This module defines the typed ingestion envelope
// contract: provenance is mandatory-BY-TYPE, not by convention — an envelope
// without complete provenance is not constructible in the type system, and any
// malformed input refuses fail-closed at the parse boundary.
//
// Doctrine carried from the compliance era: missing or stale data is NEVER
// representable as confirmed compliance. Staleness is a typed state, not a
// boolean or an absent field — the compliance position derivation has no path
// from absent data to a compliant verdict.

import { z } from 'zod';

// --- provenance quad ---------------------------------------------------------
// Every ingested record carries the full provenance quad as required typed
// fields: which system produced it, when the source extraction ran, when this
// system ingested it, and the source-stable record identity. ISO-8601 timestamps
// as strings at the boundary; parsing validates shape, not clock truth.

const iso8601 = z.string().regex(
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/,
  'timestamp must be ISO-8601 with explicit timezone'
);

export const tmsProvenanceSchema = z.object({
  sourceSystem: z.string().min(1),
  extractionTimestamp: iso8601,
  ingestionTimestamp: iso8601,
  recordIdentity: z.string().min(1),
}).strict();

export type TmsProvenance = z.infer<typeof tmsProvenanceSchema>;

// --- ingestion envelope ------------------------------------------------------

export const TMS_ENTITY_TYPES = ['dispatch_order', 'load_tender', 'settlement_export'] as const;
export type TmsEntityType = (typeof TMS_ENTITY_TYPES)[number];

export const tmsIngestionEnvelopeSchema = z.object({
  entityType: z.enum(TMS_ENTITY_TYPES),
  provenance: tmsProvenanceSchema,
  payload: z.record(z.string(), z.unknown()),
  payloadHash: z.string().regex(/^[0-9a-f]{64}$/, 'payload hash must be lowercase sha256 hex'),
}).strict();

export type TmsIngestionEnvelope = z.infer<typeof tmsIngestionEnvelopeSchema>;

export type TmsParseResult =
  | { status: 'parsed'; envelope: TmsIngestionEnvelope }
  | { status: 'refused'; detail: string };

// Parse boundary: malformed envelopes refuse fail-closed. Never partial, never
// best-effort — a record whose provenance cannot be attested is not ingested
// at all, because downstream compliance derivation would otherwise inherit an
// unattributable evidence position.
export function parseTmsEnvelope(raw: unknown): TmsParseResult {
  const verdict = tmsIngestionEnvelopeSchema.safeParse(raw);
  if (!verdict.success) {
    const issues = verdict.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    return { status: 'refused', detail: `malformed TMS ingestion envelope refused fail-closed — ${issues}` };
  }
  return { status: 'parsed', envelope: verdict.data };
}

// --- duplicate record identity detection --------------------------------------
// Duplicate record identities are DETECTED, never silently merged: two records
// claiming the same source-system identity within one ingestion batch are a
// source-system anomaly the reconciliation surface must see, not a collision
// the adapter papers over.

export type TmsDuplicateFinding = {
  recordIdentity: string;
  sourceSystem: string;
  occurrenceCount: number;
};

export function detectDuplicateRecordIdentities(envelopes: readonly TmsIngestionEnvelope[]): TmsDuplicateFinding[] {
  const counts = new Map<string, { sourceSystem: string; count: number }>();
  for (const envelope of envelopes) {
    const key = `${envelope.provenance.sourceSystem}::${envelope.provenance.recordIdentity}`;
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { sourceSystem: envelope.provenance.sourceSystem, count: 1 });
  }
  const findings: TmsDuplicateFinding[] = [];
  for (const [key, entry] of counts) {
    if (entry.count > 1) {
      findings.push({
        recordIdentity: key.split('::').slice(1).join('::'),
        sourceSystem: entry.sourceSystem,
        occurrenceCount: entry.count,
      });
    }
  }
  return findings;
}

// --- staleness as a typed state -----------------------------------------------
// Staleness is a typed state with explicit derivation, never an absent field
// or a boolean. 'unknown' covers every case where the extraction position
// cannot be attested — including absent data — and unknown is NEVER compliant.

export type TmsFeedStaleness = 'fresh' | 'aging' | 'stale' | 'unknown';

export const TMS_STALENESS_THRESHOLDS_MS = {
  freshWithinMs: 60 * 60 * 1000, // extraction within the hour
  agingWithinMs: 24 * 60 * 60 * 1000, // within the day; beyond is stale
} as const;

export function deriveTmsFeedStaleness(input: {
  extractionTimestamp: string | null | undefined;
  nowMs: number;
  freshWithinMs?: number;
  agingWithinMs?: number;
}): TmsFeedStaleness {
  if (!input.extractionTimestamp) return 'unknown';
  const extractionMs = Date.parse(input.extractionTimestamp);
  if (!Number.isFinite(extractionMs)) return 'unknown';
  const ageMs = input.nowMs - extractionMs;
  if (ageMs < 0) return 'unknown'; // extraction timestamp in the future is unattributable clock state, not freshness
  const freshWithin = input.freshWithinMs ?? TMS_STALENESS_THRESHOLDS_MS.freshWithinMs;
  const agingWithin = input.agingWithinMs ?? TMS_STALENESS_THRESHOLDS_MS.agingWithinMs;
  if (ageMs <= freshWithin) return 'fresh';
  if (ageMs <= agingWithin) return 'aging';
  return 'stale';
}

// --- compliance position ------------------------------------------------------
// The compliance position consumes ONLY typed freshness. There is no path from
// absent data to a compliant verdict: absent extraction position derives
// 'unknown', and only 'fresh'/'aging' feed states can carry a positioned
// verdict at all. 'stale' and 'unknown' are explicit non-compliance-attesting
// states — they say nothing about underlying reality, only that THIS SYSTEM
// cannot attest it.

export type TmsCompliancePosition =
  | { status: 'positioned'; feedStaleness: 'fresh' | 'aging'; detail: string }
  | { status: 'unattestable'; feedStaleness: 'stale' | 'unknown'; detail: string };

export function deriveTmsCompliancePosition(input: {
  extractionTimestamp: string | null | undefined;
  nowMs: number;
}): TmsCompliancePosition {
  const staleness = deriveTmsFeedStaleness(input);
  if (staleness === 'fresh' || staleness === 'aging') {
    return {
      status: 'positioned',
      feedStaleness: staleness,
      detail: `extraction position attestable at ${input.extractionTimestamp} — feed state ${staleness}`,
    };
  }
  return {
    status: 'unattestable',
    feedStaleness: staleness,
    detail: staleness === 'unknown'
      ? 'extraction position absent or unattributable — compliance is unknown, never defaulted to compliant'
      : 'extraction position is stale — the system cannot attest current compliance from aged data',
  };
}
