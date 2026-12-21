# Arsen — PF-RES final closure implementation evidence

**Date:** 2026-12-16 ~17:45 UTC
**Branch:** `devin/phase11-ancillary-election-consent`
**Closure commit:** `88d69a5` (post-rebase hash — migration `0247` + tests)
**Scan artifact tip:** `af2352a` (pushed)

## Scope implemented (CTO adjudication `pf-res-final-closure-adjudication-2026-12-16.md`)

**F-1 — deferral origin-state gate.** `validate_settlement_floor_deferral()` now rejects new deferral facts whose origin settlement statement is already `posted`/`corrected`/`void`. The gate fires at insert; test fixtures restructured to the lawful lifecycle (insert origin at `draft` → insert deferral → finalize origin).

**F-2 — reversal lineage requirement.** `validate_settlement_floor_deferral_event()` now rejects new `recoupment_reversal` rows without structured `reverses_event_id` lineage. Existing test-side unlineaged reversal fixtures were repaired to canonical paired shape.

**F-3 — orphan-events reversal symmetry.** `assert_settlement_floor_posting_integrity()` now excludes reversal-paired events from the `orphan_events` count, mirroring capacity-counting semantics (Viktor blueprint warning: reversal-paired events must be excluded everywhere events are counted).

**CAPORDER regression test (committed, non-vacuous).** `tests/unit/settlement-floor-lifecycle-actions.test.ts` exercises the real `postSettlementAction` posting path with multiple protected-floor recoupment lines in the same transaction; over-capacity insertion is rejected with `protected-floor recoupment exceeds 25 percent of the positive amount above the weekly floor` and zero events persist after rollback. Not pre-posted fixtures — the same-transaction ordering hole is the exercised surface.

## Negative probes (committed in repair-db suite)

- F-1: deferral insert against `posted` origin → rejected; against `void` origin → rejected; against `corrected` → rejected.
- F-2: `recoupment_reversal` insert with null `reverses_event_id` → rejected.
- F-3: reversal-paired events excluded from orphan count — pairing closes the assertion cleanly.
- Lawful-flow compatibility: production lifecycle inserts origin statements at `approved` and deferrals before final posting (`scripts/simulate-lifecycle.ts` verified compatible).

## Validation battery at final content

| Gate | Result |
| --- | --- |
| repair-db suite | 14/14 pass (incl. all closure probes) |
| lifecycle-actions suite | 16/16 pass (incl. CAPORDER regression) |
| waterfall suite | 3/3 pass |
| ancillary settlement cycle | 3/3 pass (prior failures proven environmental — shell env overrides defeating per-actor lane URLs) |
| escrow suite | 9/9 pass |
| scratch migration chain 0001→0247 | SCHEMA_VERIFY_OK |
| tsc / eslint / build | green |
| legal validation | pass (49 documents, 185 decision rows) |
| secret scan | pass (1782 tracked files) |
| Gate-C scan | **zero violations**, release validation pass failures=0, pinned `26c65a08` |

## Gate-C registration work in this pass

- scan-362/363/364 registered for the three target-free closure-probe fixture callbacks (repair-db 641/646/680) — occurrence-specific, pending security spot-adjudication per registry convention.
- scan-352/353 repinned for scanner-line truth (750/781).
- scan-361 removed as obsolete: upstream hygiene repair `f91a5ad`/`c9f1362` moved freeze-seed-readiness to `tests/seed/` AND dropped the `users` join the registration covered — nothing left to register.
- Re-anchored upstream line drift from `fc44bd2` twice (drift → revert-of-drift whiplash).

## Harness notes for verifiers

- The harness required two local-only repairs before 0247 would apply: stale recorded hash for 0245 (worktree LF-normalization mismatch) and `assert_settlement_floor_posting_integrity` ownership drifted to `postgres` during hand convergence — both harness-local, neither affects fresh provisioning (scratch chain green end-to-end).
- Ancillary anonymous-visibility "failures" seen earlier were environmental: blanket shell-exported database URLs defeat per-actor lane fidelity. Direct probing as anonymous role returns zero rows; suites pass without overrides.

## Coordination notes

- Noe stall alert (`pf-res-closure-stall-alert`) was accurate — landing was delayed by repeated Gate-C registry re-anchor cycles caused by upstream hygiene commits landing mid-pass. Resolved; closure is now at the integration tip.
- Viktor/Angel: closure negatives ready for the CTO-directed probe pass. Probe scenarios: F-1 posted/void/corrected-origin deferral inserts, F-2 null-lineage reversal insert, F-3 paired-reversal orphan counting, CAPORDER same-transaction multi-line rejection.
