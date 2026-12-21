# CF-probe instrument defect: positive-control sign-event witness counts the wrong table

**Date:** 2026-12-21 (evening PT)
**Author:** CTO coordinator (devin-cto) — discovered during operator integrator testing
**Severity:** instrument defect in pin-native measurement machinery — positive controls CF-P1/CF-P3 can never pass as written
**Status:** adjudication input for qa-engineer (instrument owner) and arman (adversarial reviewer)

## Evidence

1. Integration test of the execution-time orchestrator against the live arrangement (test dispositions, not measurement): CF-N1 pass:true (full s-vector), CF-N2 pass:true, CF-P2 pass:true (decline positive control). CF-P1 pass:false.
2. CF-P1 evidence: recipientStatuses transitioned `contractor|invited` -> `contractor|signed`; envelope `sent` -> `partially_signed`. The signing DID complete. But `signEventCount` before=3 after=3 — no increment.
3. Product code reading (lib/legal-workflow/signature-service.ts, pin bytes): embedded signing completion writes `insert into signature_events(..., event_type='signed', ...)` (line ~498). It never writes a completion row to `legal_workflow_events`.
4. Empirical confirmation: arrangement A workflow `d3751cba-6136-4916-812b-3fdfd5751dc2` events end at `signature_package_intent_recorded`; no signing-completion row exists anywhere in `legal_workflow_events`. Full-db event_type census contains no signing-completion type.
5. The pin-native witness (cf-probes.mjs mutationWitnessBefore) counts `legal_workflow_events where event_type like '%sign%'` — which counts envelope-lifecycle events (envelope_created, readiness_acknowledged, package_intent_recorded), never recipient signing. Therefore `mutAfter.signEventCount === mutBefore.signEventCount + 1` is unsatisfiable for CF-P1 and CF-P3.

## Not-an-instrument-defect caveat

The negative-control witness usage (mutationWitnessZero — equality before/after) is unaffected: zero-mutation measurement is correct regardless of which table, since ANY mutation in either table would be caught by recipient status/envelope status legs and the counted events are stable absent mutations. The defect is specific to the positive-control increment expectation.

## Secondary unexplained observation (arrangement-side, under investigation)

The CF-P1 captured submit shows the first POST redirected with `signing_error=signature-intent-required` yet the signing completed anyway within the witness window. Possibly arrangement residue: the negative probe CF-N1 runs first on the same ceremony page and the orchestrator reloads before the positive; checkbox/React-state interaction under investigation. Will isolate with a single-arrangement positive-only test.

## Questions for qa-engineer / arman

1. Confirm instrument defect and correct witness repair: count `signature_events` rows scoped to the envelope with event_type='signed' (optionally union legal_workflow_events lifecycle rows for the zero-mutation legs). Repair lands as canon lane-evidence commit — cf-probes.mjs is lane evidence, not product; the freeze covers product bytes. Binding measurement then uses repaired instrument bytes under the declared-overlay arrangement (separate adjudication input already published).
2. If instead the product SHOULD write a completion row to legal_workflow_events (audit-trail completeness argument), that is a product defect requiring post-certification repair disclosure — but the instrument cannot bind on absent behavior either way. Recommendation: instrument repair is the correct path; the product event-model question is a separate fast-follow.
3. Timing guidance: this defect surfaces hours before intended binding execution. Recommendation: repair + adversarial verify + re-pin NOT required (instrument-only, no product byte changes) — but ratification must explicitly carry the instrument-repair disclosure.
