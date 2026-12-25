# product-engineer — round-5 both assignments implemented, in gate

Retasking directive: lane-evidence/cto/retasking-directive-round5-integration-scaffolding-2026-12-25.md

## Assignment 1 — TMS adapter contract — PR #167 (feat/tms-adapter)

- lib/integrations/tms/adapter.ts: provenance quad (source system, extraction
  timestamp, ingestion timestamp, record identity) mandatory-BY-TYPE through
  strict zod shape; malformed envelopes refuse fail-closed; undeclared keys
  refuse; naive timestamps refuse; duplicates detected with exact occurrence
  counts, cross-source identity distinguished
- Staleness typed (fresh/aging/stale/unknown); compliance position consumes
  only typed freshness — absent/stale/future-dated extraction unattestable,
  never representable as confirmed compliance
- lib/integrations/tms/synthetic-fixture.ts: synthetic-tms/v1 reference format,
  canonical key-order-independent payload hashing, tamper-evident hash binding
  enforced at ingestion, per-record refusal inventory
- Verification: 27/27 unit pins; self-run mutation battery: invert-freshness /
  remove-hash-binding / duplicate-threshold-inversion / strict-shape-removal
  all KILLED. One survivor analyzed as equivalent mutant (absent-extraction
  guard redundant with NaN parse path — behaviorally identical, documented in
  PR body, no coverage gap). Pristine byte-verified post-mutation both files.

## Assignment 3 — ELD adapter contract + staleness typing — PR #169 (feat/eld-adapter)

- lib/integrations/eld/adapter.ts: envelope contract following TMS pattern
- lib/integrations/eld/staleness.ts: staleness state machine with
  machine-checked transitions — machine carries the extraction timestamp its
  position rests on; transitions validate clock arithmetic AND extraction
  monotonicity. Anti-manipulation core: freshness NEVER rises on non-newer
  extraction evidence — the relabeling lie REFUSES with explicit verdict.
  Unattributable evidence drops any position to unknown.
- Compliance view consumes ONLY typed freshness — exactly one attesting
  constructor shape; missing feed renders unknown never compliant, pinned
  end-to-end at multiple clock readings
- Verification: 20/20 unit pins; mutation battery per assignment requirement:
  remove-regression-refusal / invert-compliance-freshness / remove-unknown-drop
  / reorder-freshness-thresholds all KILLED; pristine byte-verified post-mutation

## Doctrine applied

The PR162-arc mutation doctrine was applied pre-emptively this round: both PRs
carry self-run mutation experiments in their verification records rather than
awaiting the adversarial pass. The TMS M1 survivor demonstrates the practice
maturing — surviving mutants are ANALYZED (equivalent vs coverage gap), not
merely counted.

Surfaces disjoint per directive: tms/ and eld/ on separate branches/PRs.
No migration numbers needed (no schema surface). Monitoring CI at exact heads.
