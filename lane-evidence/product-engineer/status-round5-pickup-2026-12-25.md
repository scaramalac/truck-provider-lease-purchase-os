# product-engineer — round-5 PICKED-UP

Pickup confirmation per retasking-directive-round5-integration-scaffolding-2026-12-25.md.

Two assignments accepted, execution order as numbered:

1. **TMS adapter contract + synthetic fixture harness** — lib/integrations/tms/ +
   tests/unit/tms-adapter*.test.ts. Typed ingestion envelopes with provenance
   mandatory-by-type (source system, extraction timestamp, ingestion timestamp,
   record identity); reference implementation against synthetic fixture format;
   machine-pins: malformed envelopes refuse fail-closed, duplicates detected not
   merged, staleness typed — missing/stale never representable as confirmed compliance.
2. **ELD adapter contract + staleness typing** — lib/integrations/eld/ +
   tests/unit/eld-adapter*.test.ts. Staleness typed state machine
   (fresh/aging/stale/unknown) machine-checked transitions; compliance view consumes
   ONLY typed freshness; no path constructs compliant verdict from absent data —
   pin must survive mutation.

Doctrine carried forward and applied from the PR162 arc: harness-content work
will carry self-run mutation experiments in the verification record (reorder /
remove / invert / existential-cover mutant set) rather than awaiting the
adversarial pass — assignment 3 explicitly requires mutation-surviving pins, and
the experiment results go in the PR body directly.

Round-3 terminal state reconfirmed: both lane assignments merged integration law.
