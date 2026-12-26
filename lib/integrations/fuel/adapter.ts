// Fuel-card adapter contract — phase-14 round-6 assignment 1.
//
// Provider-neutral fuel transaction ingestion. The contract extends the round-5
// provenance-envelope pattern: the provenance quad is mandatory-BY-TYPE, malformed
// input refuses fail-closed, duplicates are detected never silently merged.
// CO21-A compliance: the ingestion ledger (lib/integrations/ingestion-ledger.ts)
// is the ONLY ledger — this adapter computes the control totals the ledger
// requires and never implements parallel receipt machinery. The freshness state
// machine is the shared machine from eld/staleness, parameter-bound here with
// fuel-specific thresholds — extended, never duplicated.

import { z } from 'zod';

const iso8601 = z.string().regex(
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/,
  'timestamp must be ISO-8601 with explicit timezone'
);

export const fuelProvenanceSchema = z.object({
  sourceSystem: z.string().min(1),
  extractionTimestamp: iso8601,
  ingestionTimestamp: iso8601,
  recordIdentity: z.string().min(1),
}).strict();

export type FuelProvenance = z.infer<typeof fuelProvenanceSchema>;

export const FUEL_ENTITY_TYPES = ['fuel_transaction', 'card_unit_mapping', 'ifta_summary'] as const;
export type FuelEntityType = (typeof FUEL_ENTITY_TYPES)[number];

export const fuelIngestionEnvelopeSchema = z.object({
  entityType: z.enum(FUEL_ENTITY_TYPES),
  provenance: fuelProvenanceSchema,
  payload: z.record(z.string(), z.unknown()),
  payloadHash: z.string().regex(/^[0-9a-f]{64}$/, 'payload hash must be lowercase sha256 hex'),
}).strict();

export type FuelIngestionEnvelope = z.infer<typeof fuelIngestionEnvelopeSchema>;

export type FuelParseResult =
  | { status: 'parsed'; envelope: FuelIngestionEnvelope }
  | { status: 'refused'; detail: string };

export function parseFuelEnvelope(raw: unknown): FuelParseResult {
  const verdict = fuelIngestionEnvelopeSchema.safeParse(raw);
  if (!verdict.success) {
    const issues = verdict.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    return { status: 'refused', detail: `malformed fuel ingestion envelope refused fail-closed — ${issues}` };
  }
  return { status: 'parsed', envelope: verdict.data };
}

export type FuelDuplicateFinding = {
  recordIdentity: string;
  sourceSystem: string;
  occurrenceCount: number;
};

export function detectDuplicateFuelRecordIdentities(envelopes: readonly FuelIngestionEnvelope[]): FuelDuplicateFinding[] {
  const counts = new Map<string, { sourceSystem: string; count: number }>();
  for (const envelope of envelopes) {
    const key = `${envelope.provenance.sourceSystem}::${envelope.provenance.recordIdentity}`;
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { sourceSystem: envelope.provenance.sourceSystem, count: 1 });
  }
  const findings: FuelDuplicateFinding[] = [];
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

// --- control totals for the ingestion ledger ---------------------------------
// The ledger contract requires declared-vs-recomputed totals to match exactly.
// The fuel batch's semantic total is the monetary sum over fuel_transaction
// records in whole cents. Recomputation is integer-exact — float arithmetic is
// never used for monetary aggregation (ADJ-7 doctrine: canonical order; here the
// order-independence of integer addition makes the total permutation-invariant
// by construction).

export function recomputeFuelControlTotals(envelopes: readonly FuelIngestionEnvelope[]): Record<string, number> {
  let totalCents = 0;
  let transactionCount = 0;
  for (const envelope of envelopes) {
    if (envelope.entityType !== 'fuel_transaction') continue;
    const cents = envelope.payload['amountCents'];
    if (typeof cents !== 'number' || !Number.isInteger(cents)) {
      throw new Error(`fuel_transaction ${envelope.provenance.recordIdentity} payload amountCents missing or non-integer — control totals cannot be recomputed; batch refuses`);
    }
    totalCents += cents;
    transactionCount += 1;
  }
  return { fuelTransactionCount: transactionCount, totalFuelAmountCents: totalCents };
}
