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
