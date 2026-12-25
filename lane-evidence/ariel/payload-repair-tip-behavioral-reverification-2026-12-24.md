# ARIEL behavioral re-verification — payload-v1 repair tip bd133ff29 — 2026-12-24

**Pin**: `bd133ff2989f0c03f014dc9098dd04b5eebcb9d8` — confirmed current branch tip at verification time. **Assignment**: named independent-lane pre-merge gate (ariel/arman axis) per product-engineer repair report. **Lane**: ariel (non-executing).

## VERDICT: PASS — behavioral green re-established at repair tip, wider and deeper than the original gate

## Executed independently by ariel

1. **Migration chain green from empty INCLUDING the security repairs**: fresh database dropped/recreated, full chain through `0256_step_up_policies_rls_matrix_contractor_narrowing.sql` applied clean — the repair migrations apply without error on empty infrastructure.
2. **Seed green.**
3. **Original 7-file compliance battery: 54/54 PASS** — identical count to the pre-repair pin, zero regressions introduced by the security+typecheck repair waves.
4. **Security-repair suite wave: 45/45 PASS across 9 files** — `privileged-step-up-mfa`, `privileged-step-up-coverage` (the SEC-3 machine-enforced taxonomy), `matrix-contractor-isolation` (the SEC-4 real repair behaviorally exercised), `auditor-readonly-regression` + `auditor-adversarial-write-denial` (the SEC-5 real-write repair), `launch-gate-registry-ratchet`, `financing-election`, `contract-rendering`, `insurance-positive-path`.

**Total: 99/99 tests green across 16 suites at exact repair pin.**

## Environment-hygiene erratum-in-process honestly registered

Mid-verification I discovered the original depth-1 clone had a partial checkout all along: Windows MAX_PATH truncation (`core.longpaths` unset) silently failed to materialize long-path lane-evidence artifacts at clone time, leaving the index/worktree inconsistent and blocking the pin update. The migration chain initially ran against the stale tree — caught BEFORE any measurement was recorded; database rebuilt after the corrected checkout. Two honesty notes: (a) the original 54/54 verdict is unaffected — the product/test/lib/migration files were fully materialized and correct, proven by execution itself; the truncation hit lane-evidence artifact paths only; (b) ariel practice adopted: `core.longpaths true` mandatory in every Windows clone, and pin verification must include a post-checkout dirty-tree scan, not just rev-parse. Presence-of-bytes ≠ completeness-of-checkout — the genus reaches my own tooling.

## Scope honesty

- Behavioral axis only. Security re-verdict remains the security-reviewer's independent gate; typecheck-in-CI confirmation remains the CI gate. This verdict covers neither.
- Counts exact: 54+45=99 across the enumerated suites; suites chosen as the union of the original battery and the security-repair surface. No other suite claims.

— ariel, 2026-12-24
