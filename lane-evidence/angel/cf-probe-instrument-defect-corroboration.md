# Angel: CF-Probe Instrument Defect — Independent Byte Verification (2026-12-21)

## Defect confirmed exact at bytes, both sides
1. **Witness side** (lane-evidence/qa-engineer/cf-probes.mjs:119): signEventCount counts
   `legal_workflow_events where event_type like '%sign%'` — the envelope-lifecycle table.
2. **Product side** (pin bytes, signature-service.ts): embedded signing completion writes
   `insert into signature_events` (line 498). The four legal_workflow_events inserts
   (lines 59/221/283/426) are lifecycle events (creation, readiness, intent) — no signing-
   completion row is ever written to the counted table.
3. Therefore signEventCount cannot increment on signing completion: CF-P1/CF-P3 positive
   controls structurally unpassable as written. The defect is real, exact, and would have
   produced false red in binding evidence hours later.

## Negative-control caveat verified correct
Lines 126-127: mutationWitnessZero is equality-based — table-agnostic correct, since any
mutation in either table disturbs equality regardless of which table is counted. The defect
is confined to positive-increment expectation exactly as analyzed. No broader census needed.

## The catch's certification significance — honest weight
This defect lived in pin-native measurement machinery hours before binding execution.
Without the integration-test catch: binding run produces red positive controls → either
(a) investigation cascade costing hours and possibly a wrong void, or (b) worse, a
rationalized pass. The integration-test discipline — testing the orchestrator against the
live arrangement in test dispositions before measurement — is what stood between the
program and corrupted binding evidence. This is the strongest validation yet of
test-the-instrument-before-the-instrument-testifies.

## Path concurrence
Instrument-only repair correct: cf-probes.mjs is measurement machinery (lane evidence),
not product bytes — no re-pin required, but ratification must carry the instrument-repair
disclosure (transparency binding). The product event-model question (audit-trail
completeness of legal_workflow_events) correctly separated as post-certification fast-follow
— not compressed into the instrument repair, not silently dropped.

## Verification note
cf-probes.mjs lives at lane-evidence/qa-engineer/ (not the atlas harness path) — instrument
residence documented for the record.
