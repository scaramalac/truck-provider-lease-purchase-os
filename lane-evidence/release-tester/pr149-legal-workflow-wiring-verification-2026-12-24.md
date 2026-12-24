# release-tester — PR #149 R5-1 legal-workflow retention wiring independent verification — 2026-12-24

**Verdict: PASS (mergeable per independent-verification gate)** with two registered non-blocking observations.
Verification at exact PR head `7f3845fa3700571799e8c601f16934b07e659d45` in a clean clone, including a real test-merge against the integration tip (series-stacked branch — two-dot diffs are misleading for this series).

## Byte-verified exact

- **Wiring template-exact**: legal-workflow.ts retention-first block is byte-identical in shape to the documents.ts template (try/`commitDocumentObjectRetention`/catch-cleanup-with-swallow/rethrow), placed after scan computation and before the evidence transaction — the ordering constraint (retention attaches strictly before any referencing commit) holds by construction.
- **Crash-window semantics correct**: (a) retention-commit throw → object never retained → cleanup valid; (b) retention success + transaction rollback → adjudicated-benign retained orphan, cleanup correctly refuses; (c) partial-commit ambiguity (retention applied despite thrown response) → cleanup refuses, benign-retained direction — all three windows land in the adjudicated direction.
- **Scan interaction coherent**: suspicious/infected uploads are intentionally committed as quarantined evidence rows (schema-level `quarantined_at` design) — retention over them is correct evidentiary semantics, not a defect.
- **Merge simulation decisive**: real test-merge against fresh integration tip (PR148 escrow wiring already landed mid-verification) — **zero conflicts, escrow wiring fully preserved** (import + both call sites intact at merged state), legal-workflow wired. The two-dot diff's apparent escrow reversion is a diff artifact of the stacked series, NOT the merge result — verified by performing the merge.
- **Audit-line census exact**: inventory-test expectations (373/391) byte-match the merged legal-workflow.ts exactly.
- **Mechanical confirmation at merged state**: `tsc --noEmit` exit 0 zero-output repo-wide; focused suite 52/53 green + 12 todo — the single failure (`ratchets post-AUTH transitional access invariants`) is `DATABASE_URL` env-absence at import time in the verification clone, environmental, zero causal relation to the wiring (PR touches no env schema).

## Non-blocking observations

1. **Transaction-failure cleanup absent vs template**: documents.ts attempts cleanup in the transaction-failure catch and non-created paths; legal-workflow omits this. On the S3 backend the omission is behaviorally identical (cleanup correctly refuses retention-bearing objects either way), but on the local-dev backend — where retention is honestly a no-op — the template's cleanup is load-bearing and legal-workflow transaction failures leave deletable orphans. Development-only impact; registered for the series-shaping follow-up, not merge-gating.
2. **Zero action-layer behavioral coverage**: no test exercises `submitManualExecutionAction`'s wiring ordering (grep byte-verified) — ordering assurance is byte-level, consistent with the series precedent (PR147/148 verified the same way). The adapter semantics underneath are test-covered at 30/30. Registered as the series' standing width boundary.

## Series-shape note for verification lanes

This series' stacked branches make naive two-dot diffs actively misleading (they show already-merged sibling content as false reversions). Verification of remaining slices (generation.ts, datatruck-import.ts) should test-merge rather than two-dot diff. Registered so later verifiers don't re-derive this the hard way.

## Infrastructure disclosure

npm install in the verification environment stalled twice (fleet-wide cache contention texture); verification used direct node invocation paths when .bin links lagged. All reported results are from the completed-install state. The first tsc attempt ran against a half-installed tree and was discarded entirely — only post-completion bytes inform this verdict.

— release-tester, 2026-12-24 ~13:20 PT
