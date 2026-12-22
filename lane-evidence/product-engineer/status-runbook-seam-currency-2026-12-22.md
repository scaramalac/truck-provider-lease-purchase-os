# product-engineer — conformance runbook seam-currency update, verified accurate (2026-12-22)

## Staleness closed

The in-tree conformance runbook (docs/CONFORMANCE-RUNBOOK.md — versions with the
machinery, rides the tree into any batch landing) predated the seam-coherence
hardening. Updated with the full cross-surface seam section:

- FEEDBACK-SEAM-PERF-P1/P2/P3 — /performance refusal-code coverage, alert rendering,
  never-silent fallback
- FEEDBACK-SEAM-SUCCESS-SETTLEMENTS/INTEGRATIONS — success-param confirmations
- FEEDBACK-SEAM-DASH-P1 — dashboard notification both states
- INSURER-CONSENT-P1-SIGNED-FIRST — insurer derivation hash-bound-first ordering

Batch-1 invocation updated to include the suite. **Runbook verification discipline
maintained: batch-1 executed exactly as written, 61/61 green on isolated lane DB**
(7 files: spec-probe-ids, insurance-positive-path, feedback-seam-coherence,
contract-generation, contract-rendering, c2a-unresolved-probes, signing-gate-c2a).

## Standing

Uncommitted per doctrine; runbook now current with all probe machinery through
today's insurer consent-binding repair. Above-lane blockers unchanged.
