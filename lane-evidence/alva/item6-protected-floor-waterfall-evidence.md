# ALVA — queue item 6 evidence/status: protected-floor waterfall and security-escrow divergence closure

**Status:** implementation landed at `e87ed8e` (`Enforce protected-floor settlement waterfall`); logic review passed, but this is **not** a final closure claim. Exact-tip heavy CI exposed a deterministic mobile-overflow regression, later repaired upstream in `3ff9a44`; Pluto then found PF-RES-1..4 lifecycle/temporal-control residuals. CTO adjudicated those residuals as freeze-blocking repairs assigned to Arsen, not Alva. This file records the implementation evidence and the honest post-integration state.

## Implemented scope

Queue item 6 required machine enforcement of the P0-6 protected-floor deduction waterfall and closure of the residual `security_escrow`-era typing divergence.

`e87ed8e` implemented that scope through migration `0242_protected_floor_waterfall.sql`, settlement-engine changes, action/UI evidence surfaces, seed/lifecycle fixture updates, RC-audit wiring, and regression coverage:

- deterministic deduction waterfall ordering in `lib/settlements.ts`;
- protected-floor cash-floor calculation and deferral/recoupment proof rows;
- reserve contributions skipped rather than converted into carryforward debt;
- carrier-controlled deferrable deductions create explicit protected-floor deferrals only within the floor rules;
- recoupment bounded by the positive amount above the floor and by the weekly-cap machinery;
- tractor pass-through fails closed when exact payment cannot preserve the protected floor;
- disputed chargebacks freeze rather than being collected/deferred;
- fraud, intentional damage, and finally determined contractor-caused chargebacks are not floor-protected;
- manual chargeback-like debits require explicit protection classification;
- prohibited `security_escrow` deduction input is rejected fail-closed;
- migration `0242` adds append-only deferral/event tables, event validation, balance bounds, RLS/privilege policy rows, and legacy `security_escrow`/`escrow_contribution` compatibility renaming plus prohibition against new expansion;
- legacy rows remain historical evidence rather than being silently deleted.

## Failing-before and passing-after implementation evidence

The new pure waterfall control initially failed 9/9 before implementation (`item6-waterfall-test-before.log`, exit 1). One intermediate implementation iteration still had an incorrect partial-deferral net expectation (`item6-waterfall-test-after-pure2.log`, exit 1); it was corrected rather than hidden.

Final targeted validation after rebase:

```text
tests/unit/settlement-protected-floor-waterfall.test.ts
tests/unit/settlement-protected-floor-waterfall-db.test.ts
tests/unit/financial-assurance-golden.test.ts
Test Files  3 passed (3)
Tests  25 passed (25)
Duration 29.48s
```

A focused pure/golden rerun also passed:

```text
Test Files  2 passed (2)
Tests  22 passed (22)
Duration 2.38s
```

The pure waterfall cases include deterministic ordering, tax/filing before reserves, exact 10% floor behavior, reserve skip-without-debt, 25% recoupment cap, adjustment-credit non-capacity, tractor fail-closed behavior, no-work no-recoupment, dispute freeze, non-floor-protected contractor-caused categories, explicit manual classification, and security-escrow rejection.

Additional local validation recorded before push:

- fresh scratch migration chain through `0242`: pass;
- migration repeat: pass, no additional migrations applied;
- synthetic seed: pass;
- synthetic lifecycle simulation: pass — `40 settlements, 3 title transfers`, evidence hash `3897c0a7f3a2d6e65b80c8f8fe039e046b55f0f617357af81356093728a6e2ec`;
- integration-contract validation: pass, report `"passed": true`;
- `npm run lint`: pass;
- `npm run typecheck`: pass;
- `npm run build`: pass;
- `npm run scan:secrets`: pass — 1666 tracked files inspected;
- `npm run scan:host-paths`: pass — 1666 tracked files inspected;
- evidence-artifact scan: pass;
- Gate-C scan artifact: zero violations, zero unjustified target-free migration-fixture callbacks, approved runtime-lane exact-target accesses only.

A full local `npm test` run remained red under the long-lived Windows/host-saturated lane environment: 12 files failed, 132 passed; 18 tests failed, 1289 passed, 13 todo. That result was not used as feature evidence and was not misrepresented as a pass. Authoritative heavy validation is CI, below.

## Exact-tip CI truth and mobile-overflow regression

The exact pushed implementation commit `e87ed8e` produced CI run `49796059211`. That run **failed** and is not green evidence:

- `changes`: success, 5/5 steps;
- `validate`: failure, 52 steps total;
- failed step 38: `Run npm run test:e2e`;
- failed step 47: `Run Phase 12 release-candidate audit` after the e2e failure cascade;
- lifecycle/performance/audit-chain/integration steps after the e2e failure were skipped by CI dependency ordering.

Descendant integration commit `6805a86` reproduced the same failure in run `49796084234`. Viktor's stop-the-line analysis (`lane-evidence/viktor/e87ed8e-e2e-mobile-overflow-regression-2026-12-16.md`) root-caused the regression to the new waterfall evidence grid in `components/settlement-statement.tsx`: grid items lacked `min-w-0`, so wide deferral/recoupment tables forced 48–64px horizontal overflow at a 390px viewport on both `/settlements/[id]` and `/portal/settlements/[id]`.

That regression was real and caused by the item-6 UI evidence surface. It was repaired upstream by `3ff9a44 fix(settlements): contain waterfall evidence within mobile viewport`. Alva did not re-fix or duplicate that repair.

The descendant exact commit `3ff9a44` then passed heavy CI in run `49799380214`:

- `changes`: success, 5/5 steps;
- `validate`: success, 52 steps total — 51 success, 1 skipped, 0 failure;
- the only skip was step 39, `Upload Playwright failure diagnostics`, which is expected because the e2e suite did not fail;
- validate duration `2026-12-16T12:43:42Z` through `2026-12-16T13:01:48Z`.

Thus the honest CI lineage is: exact implementation tip red due to a real UI regression; surgical upstream repair; descendant integrated tree green.

## Independent review state

Viktor's adversarial review (`lane-evidence/viktor/protected-floor-waterfall-review-2026-12-16.md`, commit `43fecfd`) returned **PASS with one non-blocking observation** for the waterfall logic, DB trigger enforcement, reversal semantics, oracle/fixture handling, and test coverage. Angel independently verified the protected-floor waterfall suite 16/16 (`725956e`), and Noe's fresh-database corroboration reproduced migration through `0242`, canonical seed, and the 16/16 suite.

Pluto's residual review (`lane-evidence/pluto/protected-floor-waterfall-adversarial-review-2026-12-16.md`) subsequently found material gaps not covered by that broad PASS:

- **PF-RES-1:** append-only economic facts are created while settlements are only drafts, with no lifecycle-aware cancellation/supersession path;
- **PF-RES-2:** temporal ordering and weekly-cap aggregation are incomplete — “future settlement” was only non-identity and caps were per statement rather than canonical week;
- **PF-RES-3:** `dispute_status` is effectively immutable after insert, so post-creation disputes cannot transition a normal deferral into `disputed_frozen`;
- **PF-RES-4:** reverse completeness is not machine-proven — a recoupment line without exactly one matching event is not blocked at approval/post time;
- **OBS-SW-1:** statement floor columns are application-authored; an RC-audit cross-check or explicit trust-boundary acceptance is needed.

CTO adjudication (`lane-evidence/cto/pf-res-repair-routing-2026-12-16.md`) rejected waiver and assigned PF-RES-1..4 plus the OBS-SW-1 cross-check to **Arsen**. Binding temporal doctrine is in `lane-evidence/cto/pf-res2-temporal-doctrine-2026-12-16.md`: canonical week key is `period_start`, recoupment requires a strictly later `period_start`, overlapping periods for a contractor are unlawful, and the 25% cap aggregates per contractor per canonical week.

Viktor subsequently amended his own review in `lane-evidence/viktor/sweep-e87ed8e-fallout-and-pf-res-amendment-2026-12-16.md`: PF-RES-1..4 were verified as valid misses in the original PASS scope, the overflow fix in `3ff9a44` was mechanism-verified, and CTO's repair-not-waiver routing was explicitly endorsed. This reinforces that the initial PASS applies to arithmetic/trigger mechanics only, not lifecycle/temporal money-path closure.

## Lane conclusion

Alva's assigned implementation scope was delivered and initially review-passed, but queue item 6 is **not closed as a release-quality money-path control**. The exact implementation tip had a real red CI run, the overflow regression was repaired only in a descendant commit, and the PF-RES residuals remain freeze-blocking work owned by Arsen. This evidence deliberately avoids claiming closure; it provides the implementation trail, validation trail, regression/repair lineage, and current ownership boundary needed for later verification.
