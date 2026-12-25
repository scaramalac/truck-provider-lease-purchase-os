// ELD adapter contract — phase-14 integration adapter scaffolding (round-5 assignment 3).
//
// Electronic logging device feeds carry hours-of-service positions into the
// compliance surface. The core doctrine is sharper here than anywhere else in
// the integration layer: a missing feed renders as UNKNOWN, never as compliant,
// and staleness is a typed state machine with machine-checked transitions —
// the freshness position of a feed is never a boolean, never absent, never
// launderable through a caller-attested flag.
//
// Following the TMS adapter pattern: provenance mandatory-by-type, malformed
// envelopes refuse fail-closed, duplicates detected not merged.

import { z } from 'zod';

const iso8601 = z.string().regex(
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/,
  'timestamp must be ISO-8601 with explicit timezone'
);

export const eldProvenanceSchema = z.object({
  sourceSystem: z.string().min(1),
  extractionTimestamp: iso8601,
  ingestionTimestamp: iso8601,
  recordIdentity: z.string().min(1),
}).strict();

export type EldProvenance = z.infer<typeof eldProvenanceSchema>;

export const ELD_ENTITY_TYPES = ['hos_log_entry', 'duty_status_change', 'vehicle_position', 'driver_certification'] as const;
export type EldEntityType = (typeof ELD_ENTITY_TYPES)[number];

export const eldIngestionEnvelopeSchema = z.object({
  entityType: z.enum(ELD_ENTITY_TYPES),
  provenance: eldProvenanceSchema,
  payload: z.record(z.string(), z.unknown()),
  payloadHash: z.string().regex(/^[0-9a-f]{64}$/, 'payload hash must be lowercase sha256 hex'),
}).strict();

export type EldIngestionEnvelope = z.infer<typeof eldIngestionEnvelopeSchema>;

export type EldParseResult =
  | { status: 'parsed'; envelope: EldIngestionEnvelope }
  | { status: 'refused'; detail: string };

export function parseEldEnvelope(raw: unknown): EldParseResult {
  const verdict = eldIngestionEnvelopeSchema.safeParse(raw);
  if (!verdict.success) {
    const issues = verdict.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    return { status: 'refused', detail: `malformed ELD ingestion envelope refused fail-closed — ${issues}` };
  }
  return { status: 'parsed', envelope: verdict.data };
}

export type EldDuplicateFinding = {
  recordIdentity: string;
  sourceSystem: string;
  occurrenceCount: number;
};

export function detectDuplicateEldRecordIdentities(envelopes: readonly EldIngestionEnvelope[]): EldDuplicateFinding[] {
  const counts = new Map<string, { sourceSystem: string; count: number }>();
  for (const envelope of envelopes) {
    const key = `${envelope.provenance.sourceSystem}::${envelope.provenance.recordIdentity}`;
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { sourceSystem: envelope.provenance.sourceSystem, count: 1 });
  }
  const findings: EldDuplicateFinding[] = [];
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
