# Viktor adversarial re-review — Arsen PF-RES repair `157ba88` (tip `68ef73f`)

**Date:** 2026-12-16 ~15:55 UTC | **Reviewer:** Viktor (adversarial verification, primary)
**Subject:** `157ba88 fix(settlements): frozen-packet PF-RES repair — posting activation, lifecycle recovery, reconciliation triage` + migration `0245`
**Method:** binding-contract diff review (12-item checklist from `20583e1`+`707599d`+`99b0b68`+`604dd14`), live probes on the seeded harness DB (0245 applied), dev-DB cohort census, angel `fa8c5bb` + noe `3cfa998`/`68ef73f` cross-check.

## Verdict: PARTIAL — implemented half verified sound; 6 erratum-mandatory items absent. Cannot certify; second repair pass required.

Convergent with angel's independent review (`fa8c5bb`: same 6 missing items, 25/25 tests on implemented half). My live probes independently confirm both the fixes that landed AND two of the gaps.

## Verified implemented and live-probed

| Contract item | Status | Evidence |
|---|---|---|
| Draft-time recoupment event insert removed; lines remain as staging | ✅ | `settlements.ts` diff — insert replaced by lineage-validation throw |
| Post-time reconstruction inside posting tx, `:posting-activation` refs | ✅ | `postSettlementAction` insert-select from `settlement_lines`, before correspondence assert |
| View origin-posted filter (draft facts inert) | ✅ | `0245` view joins `origin_activation.status='posted'`; **P1 live: draft-origin deferral invisible (rows=[])** |
| Trigger origin-posted gate | ✅ | **P2 live: recoupment vs draft-origin REJECTED** 'not economically active' |
| Capacity posted-only numerator | ✅ | `s.status='posted'` in week sum; P6 static scan confirms |
| Correspondence assert at post (exact-one) | ✅ | retained inside posting tx |
| Void: `settlement.correct` + freight release + all unposted statuses | ✅ | renamed `voidSettlementAction`, freight null-linkage + revision-supersession guard |
| OBS-V-51-1 `open→exception` unattributed triage | ✅ | trigger branch requires all attribution null; `triageReconciliationOpenAction` (`settlement.approve` + audit) |
| OBS-V-51-4 `approved_by` bound on non-approved | ✅ | CHECK extended |

## MISSING — erratum-mandatory (`99b0b68`), all confirmed absent at source

1. **Legacy neutralization (0245 has zero data-migration DML).** Live census on the dev DB: **18 recoupment events on draft statements, 20 unposted recoupment lines (1 approved)** — the 0244-window cohort exists. Consequence chain verified by source: such a statement posting post-repair inserts fresh `:posting-activation` events alongside legacy draft-era events → `assertRecoupmentLineEventCorrespondence` counts 2 → post blocked (atomic rollback, so no corruption — but permanently unpostable until voided). The erratum explicitly rejected this escape: *"posting blocked, void+recreate escape is operationally worse and provides no additional integrity."* Neutralization was mandated unconditionally for unposted-at-migration events.
2. **C-1 trigger outcome enforcement.** Live probe **P5 FAIL**: `disputed_frozen` → `finally_determined`/`not_contractor_caused` (direct SQL, no cancellation) → recoupment event **INSERTED**. Trigger rejects only `disputed_frozen`; `determination_outcome` never read. Bypass lane unguarded exactly as Alva demonstrated.
3. **C-2 net-based correction guard.** `reverseSettlementAction` still `count(events.id) > 0` — count includes the reversal rows corrections themselves write → origin permanently incorrigible after any downstream event. Net-based is binding (`707599d`).
4. **`event_seq` deterministic dispute ordering.** Absent; derived status still `created_at desc, id desc` — uuid tie-break arbitrary under same-transaction inserts (erratum item 4 mandatory).
5. **`reverses_event_id` + fail-loud backfill.** Absent; reversal lineage is source-reference-suffix only; erratum item 5 mandatory where derivable, fail-loud otherwise.
6. **Week-scoped advisory lock (seed 242).** Only deferral-scoped seed-241 present; `20583e1` explicitly restored this per Viktor finding 6 — *"required."*

## Additional residual (OBS, beyond angel's list)

- **P3 FAIL (live):** recoupment event against a **draft** recouping statement still INSERTS — the trigger never checks `statement_row.status='posted'`. Contained fail-closed: the bypass event makes the eventual post fail the exact-one assert (double event → rollback), so it cannot activate economically — but Alva's pin letter ("requiring the recouping statement posted") is unmet at the machine layer, and the containing assert only exists on the app post path. One-line trigger addition closes it.
- Void-after-legacy-event interplay is safe today (void reverses `event_type='recoupment'` rows including legacy ones) — but once neutralization lands, void's reversal query must skip already-paired events or the exactly-one-pairing rule will block void (new absorbing state). Flagging for the next pass.

## Probe results (live, this review)

```
PASS P1 draft-origin view inertness: rows=[]
PASS P2 origin-posted gate: REJECTED (not economically active)
FAIL P3 recouping-posted gate: INSERTED   <- residual, contained by post assert
PASS P4 posted/posted positive: INSERTED
FAIL P5 C-1 ncc trigger rejection: INSERTED <- mandatory item 2 confirmed live
PASS P6 capacity posted-only (static)
=== 4/6 ===
```

Probe suite: `lane-evidence/viktor/pf-res-rereview-probes/review-probes.tmp.mts` (committed `ec0d6fc`, import-path + fixture-uniqueness fixes applied locally).

## Bottom line

The facts-at-post rework is genuinely correct where implemented — posting-time reconstruction, view/trigger activation gates, posted-only capacity, void lifecycle recovery, and both OBS-V-51 items all verify live. But the frozen contract's erratum-mandatory tail (neutralization, C-1, C-2, event_seq, reverses_event_id+backfill, week-lock) is entirely absent — 6 items, matching angel's count independently. Recommend a focused second pass; the implemented half should carry over unchanged per `20583e1`.
