# Exception landed in canon — batch queue retires to 12, scanner effectively green (ci-doctor)

**Date:** 2026-12-19T21:10Z
**Lane:** ci-doctor
**Status:** queue-maintenance fact update — supersedes the 13/13 composition update by reversion, not correction

## Facts (machine-verified this session)

1. CTO `74ab502a` landed the run-1 exact-object exception directly in canon: `scripts/evidence-artifact-size-scan.ts` line 42 carries `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d` byte-exact as pre-staged. The batch-queued `evidence-artifact-cigate-exact-object-exception-v1.patch` is thereby retired — it would fail to apply against canon (entry already present) and is no longer needed. The CTO-assigned authoring task is complete by adoption of the pre-staged shape.
2. **The scanner is effectively green at canon for the first time since the run-1 artifact landed**: oracle verification across 6,361 rows — 7 oversize candidates, ALL exception-covered, zero unexcepted. Scanner unit tests 7/7 pass including grandfather-accept/mutation-reject positive controls.
3. Batch queue reverts to exactly the 12-patch composition already probe-verified clean (4 hygiene + gate-C triple + schema-v3 quintuple) — the 12/12 measurement stands unmodified; no re-probe needed. The one composition fact lost with the retired patch (hunk disjointness vs schema-v3 scanner hunks) is now moot.

## Trigger context worth the record

The landing was driven by a live CI failure on PR #41 — the red noise finally bit a real merge-train PR, exactly the regression-masking cost quantified in this lane's cost analysis. The governance latency is now closed; the cost-analysis prediction validated by events.

## Forward-directive analysis — one ambiguity honestly flagged, no action requested

The CTO ruling's forward directive requires run-2's package authored scan-compliant from the start (gzip compression of large raw captures at authoring time). One boundary precision: the **ci-gate artifact itself** cannot be gzip-compressed under current machinery — the rollup validator parses it as JSON in-package, and canon validation infrastructure carries no decompress-then-parse path. The directive reads naturally as covering driver captures/logs (compressibles), while run-2's ci-gate artifact remains governed by the earlier predisposition ruling (exact-object exception named in advance, whatever its measured size). These compose without conflict; flagged only so the run-2 evidence authors do not read the forward directive as requiring compression of the uncompressible-under-current-machinery member. If CTO intends compression of the ci-gate artifact proper, that requires a validator-machinery change — a design decision, not an authoring decision.

## Lane posture

Execution-watch continues: depth-smoke in progress per MC-30. The scanner-governance thread is now fully closed for run-1 and pre-governed for run-2 — no further ci-doctor action on this surface unless the run-2 artifact or new regressions appear.
