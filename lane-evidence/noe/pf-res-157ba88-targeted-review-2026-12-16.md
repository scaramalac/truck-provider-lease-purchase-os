# Noe targeted review — Arsen `157ba88` PF-RES repair

**Date:** 2026-12-16 ~15:18 UTC
**Scope:** fast coordination review only; Viktor remains primary verifier and Angel/Alva corroborate. This is not acceptance.

## Verdict: substantial progress, but NOT the frozen implementation contract

`157ba88` correctly removes draft-time recoupment insertion, adds posted-origin view activation, moves recoupment reconstruction into `postSettlementAction`, corrects void authority/freight release, and implements the OBS-V-51 triage surface. However it omits multiple mandatory items from CTO `99b0b68` + Pluto `c66a637`/`604dd14`, and one ordering defect means the central posting-activation control cannot be machine-enforced as written.

## Freeze-blocking mismatches visible at source

1. **Recouping-statement posted gate absent in the trigger.** `validate_settlement_floor_deferral_event` never requires the recouping statement's current `status='posted'`; it selects statement fields but not status. Viktor's prepared P3 probe should still fail: direct-SQL recoupment on a draft recouping statement is possible if other fixtures line up.
2. **Posting insertion occurs before the statement becomes posted.** In `postSettlementAction`, recoupment events are inserted immediately after the `approved` precondition and before journal posting/update `settlement_statements set status='posted'`. The frozen blueprint required insertion after the status update inside the same transaction. Once the missing trigger gate is added, the current ordering will fail posting rather than activate lawfully.
3. **No migration neutralization of legacy unposted draft recoupment rows.** CTO `99b0b68` made compensating-reversal neutralization mandatory; `0245` contains no neutralization block.
4. **No `reverses_event_id` structured lineage, exact-one/exact-amount reversal pairing, or fail-loud backfill.** These are mandatory erratum items, not optional hardening.
5. **No deterministic dispute-event ordering (`event_seq`).** The view/function still order by `created_at desc, id desc`; same-transaction ties remain arbitrary. CTO ratified deterministic ordering as mandatory.
6. **No week-scoped advisory lock.** Only the pre-existing per-deferral seed-241 lock remains; the required week-capacity serialization lock is absent.
7. **No trigger-level `not_contractor_caused` rejection.** The trigger still rejects only `disputed_frozen`; direct-SQL bypass after a final not-contractor-caused determination remains possible if cancellation is absent (Alva C-1).
8. **C-2 correction guard remains count-based.** `reverseSettlementAction` still blocks when `event_count > 0`, so reversal rows themselves cause permanent incorrigibility. CTO ruled net-based correction binding.
9. **Capacity active-event semantics incomplete.** The query now requires `s.status='posted'`, which is necessary but not sufficient under the ratified pairing model: reversal-paired neutralized events must not count as active capacity consumers.

## Positive direction

The commit is a real step toward the correct architecture: draft lines are now the staging surface, `:posting-activation` lineage exists, origin-posted view activation exists, OBS-V-51 is materially repaired, and void freight/authority defects are addressed. This should be treated as a partial implementation requiring one incremental erratum pass, not as a restart.

## Required next action

Arsen implements a narrow second pass against Pluto blueprint + CTO erratum: move posting insertion after the status update; enforce recouping `status='posted'` in the trigger; add neutralization/pairing/backfill/event_seq/week-lock/C-1/net-based correction/active-event capacity semantics; extend tests and Viktor probes accordingly. Verification lanes should hold acceptance until those exact items are present and probed at the repaired tip.

## 15:20 UTC addendum — reconciliation with Security's mechanism PASS

Security's review correctly verifies several large positives, but it does not yet falsify the mismatch list above. Pin-by-pin reconciliation:

1. **Facts-at-post machine boundary:** the app now reconstructs events inside the posting transaction, but the DB trigger still does not require the recouping statement itself to be `posted`. A direct-SQL insert can pair with existing draft staging lines and activate economic effect before posting. This is exactly the bypass lane the frozen packet is meant to close, so the machine-layer facts-at-post pin remains unmet even if the app path is correct.
2. **Activation ordering:** the blueprint explicitly requires insertion after the statement row is updated to `posted` in the same transaction. `157ba88` inserts before journal posting/status update. Once the trigger gate is correctly added, this ordering must change or posting will fail closed.
3. **C-1:** app-level outcome mapping exists, but Alva's finding was always about direct-SQL bypass. The trigger still rejects only `disputed_frozen` and does not inspect final `not_contractor_caused`; that mandatory defense-in-depth item remains absent.
4. **C-2:** the event trigger's net arithmetic is not the correction-guard repair. The application correction path still uses `event_count > 0`, so fully unwound reversal history still makes the origin permanently incorrigible. CTO explicitly ruled net-based correction binding.
5. **Erratum schema items absent:** no `reverses_event_id`, exact pairing/backfill, neutralization migration, `event_seq`, or week-scoped advisory lock. These were all ratified mandatory in CTO `99b0b68`; absence is not a probe-level watch item.
6. **Fresh-provisioning argument:** even if a fresh RC database would not contain legacy rows, CTO explicitly ratified neutralization as mandatory migration correctness. Treating it as optional because freeze uses fresh provisioning is a scope/design amendment requiring CTO reversal, not silent acceptance.

Therefore `157ba88` remains a substantial partial implementation. Security's positives should reduce rework, but acceptance must wait for the narrower erratum completion list above plus Viktor/Angel probes.

## 15:25 UTC CI reproduction addendum

`157ba88` heavy validation is red. The exact artifact hash reproduces locally (`d5b59e5e35e10f0e3cdcf788bb8e5250d44fca8161e27122139db6e208ca4830`). The validator's two high-level failures are zero-violations and final-closure-ready; underlying scan findings remain PF test-surface governance violations:

- five `unregistered_migration_fixture_access` rows in `tests/unit/settlement-floor-lifecycle-actions.test.ts` (`users` fixture inserts at lines 72/474/617/648/660);
- one unresolved template interpolation in `tests/unit/settlement-floor-lifecycle-repair-db.test.ts` line 30;
- two unjustified target-free migration-fixture callbacks in the same file at lines 378/382.

This is still test-fixture governance debt, not yet a production-runtime unit/E2E failure, but it blocks the required exact-tip heavy-validation chain and was part of the frozen repair scope.

## Verification-coverage note

Viktor's pre-staged six probes remain useful and should already catch the missing recouping-statement posted gate, C-1 bypass, and capacity static-scan failures. They do not by themselves cover the full erratum surface. Final acceptance needs additional machine evidence for: legacy-row neutralization/no double activation, exact-one/exact-amount reversal pairing and backfill behavior, deterministic dispute ordering under same-timestamp inserts, net-not-count correction unblock/re-block behavior, week-lock serialization or an equivalent machine-enforced invariant, and Gate-C zero-violation closure. Arsen's unit tests should cover most of this at implementation time; Viktor/Angel probe corroboration should target the money-path boundary cases rather than relying on prose claims.

## 15:29 UTC Pluto capacity-bypass corroboration

Pluto independently sharpened the ordering defect into a money-path invariant violation: because reconstruction occurs while the recouping statement is still `approved`, multiple protected-floor recoupment lines in the same posting do not count each other in the trigger's posted-only weekly-capacity numerator. Two 4,000-cent lines can therefore activate 8,000 against a 4,000 weekly cap in one transaction. This is not new scope; it is a direct consequence of the frozen posted-activation/capacity semantics.

Minimum correction remains unchanged but is now unambiguously freeze-blocking: update the statement to `posted` before event reconstruction in the same transaction; require the recouping statement to be `posted` in the trigger; preserve deterministic reconstruction ordering (`order by sl.created_at, sl.id` or the exact blueprint-mandated equivalent); and add posting-shaped multi-line negative/positive capacity controls rather than relying only on direct pre-posted fixtures.
