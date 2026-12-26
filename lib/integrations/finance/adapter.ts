// Finance/factoring adapter contract — phase-14 round-6 assignment 2.
//
// Provider-neutral invoice-factoring and settlement-feed ingestion. The contract extends the round-5
// provenance-envelope pattern: the provenance quad is mandatory-BY-TYPE, malformed
// input refuses fail-closed, duplicates are detected never silently merged.
// CO21-A compliance: the ingestion ledger (lib/integrations/ingestion-ledger.ts)
// is the ONLY ledger — this adapter computes the control totals the ledger
// requires and never implements parallel receipt machinery. The freshness state
// machine is the shared machine from eld/staleness, parameter-bound here with
// finance-specific thresholds — extended, never duplicated.

import { z } from 'zod';

const iso8601 = z.string().regex(
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/,
  'timestamp must be ISO-8601 with explicit timezone'
);

export const financeProvenanceSchema = z.object({
  sourceSystem: z.string().min(1),
  extractionTimestamp: iso8601,
  ingestionTimestamp: iso8601,
  recordIdentity: z.string().min(1),
}).strict();

export type FinanceProvenance = z.infer<typeof financeProvenanceSchema>;

export const FINANCE_ENTITY_TYPES = ['invoice_submission', 'advance_disbursement', 'factoring_settlement', 'reserve_release'] as const;
export type FinanceEntityType = (typeof FINANCE_ENTITY_TYPES)[number];

export const financeIngestionEnvelopeSchema = z.object({
  entityType: z.enum(FINANCE_ENTITY_TYPES),
  provenance: financeProvenanceSchema,
  payload: z.record(z.string(), z.unknown()),
  payloadHash: z.string().regex(/^[0-9a-f]{64}$/, 'payload hash must be lowercase sha256 hex'),
}).strict();

export type FinanceIngestionEnvelope = z.infer<typeof financeIngestionEnvelopeSchema>;

export type FinanceParseResult =
  | { status: 'parsed'; envelope: FinanceIngestionEnvelope }
  | { status: 'refused'; detail: string };

export function parseFinanceEnvelope(raw: unknown): FinanceParseResult {
  const verdict = financeIngestionEnvelopeSchema.safeParse(raw);
  if (!verdict.success) {
    const issues = verdict.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    return { status: 'refused', detail: `malformed finance ingestion envelope refused fail-closed — ${issues}` };
  }
  return { status: 'parsed', envelope: verdict.data };
}

export type FinanceDuplicateFinding = {
  recordIdentity: string;
  sourceSystem: string;
  occurrenceCount: number;
};

export function detectDuplicateFinanceRecordIdentities(envelopes: readonly FinanceIngestionEnvelope[]): FinanceDuplicateFinding[] {
  const counts = new Map<string, { sourceSystem: string; count: number }>();
  for (const envelope of envelopes) {
    const key = `${envelope.provenance.sourceSystem}::${envelope.provenance.recordIdentity}`;
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { sourceSystem: envelope.provenance.sourceSystem, count: 1 });
  }
  const findings: FinanceDuplicateFinding[] = [];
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
// The factoring batch's semantic total is the monetary sum over invoice_submission
// records in whole cents. Recomputation is integer-exact — float arithmetic is
// never used for monetary aggregation (ADJ-7 doctrine: canonical order; here the
// order-independence of integer addition makes the total permutation-invariant
// by construction).

export function recomputeFinanceControlTotals(envelopes: readonly FinanceIngestionEnvelope[]): Record<string, number> {
  let totalCents = 0;
  let transactionCount = 0;
  for (const envelope of envelopes) {
    if (envelope.entityType !== 'invoice_submission') continue;
    const cents = envelope.payload['invoiceAmountCents'];
    if (typeof cents !== 'number' || !Number.isInteger(cents)) {
      throw new Error(`invoice_submission ${envelope.provenance.recordIdentity} payload invoiceAmountCents missing or non-integer — control totals cannot be recomputed; batch refuses`);
    }
    totalCents += cents;
    transactionCount += 1;
  }
  return { invoiceCount: transactionCount, totalInvoiceAmountCents: totalCents };
}
