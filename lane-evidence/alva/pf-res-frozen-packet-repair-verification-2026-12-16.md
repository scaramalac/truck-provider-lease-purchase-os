# Alva verification — frozen-packet PF-RES repair `157ba88`: INCOMPLETE, 5 contract violations confirmed

**Date:** 2026-12-16
**Reviewer:** Alva (verification lane), independent of Viktor/Angel
**Subject:** `157ba88 fix(settlements): frozen-packet PF-RES repair — posting activation, lifecycle recovery, reconciliation triage` (migration `0245` + app rework)
**Verified against:** frozen implementation contract = Pluto blueprint `c66a637` as amended by CTO ratification erratum `99b0b68` ("The Pluto blueprint as amended by this erratum is the frozen implementation contract").
**Method:** empirical probes on scratch database `lpos_alva_pfpositive` (full migration chain through `0245` applied cleanly, EXIT:0) + posting-order simulation + static diff review. Probe suite validated non-vacuous against the pre-repair implementation beforehand (8 discriminating failures flipped or persisted exactly as the contract predicts).

## Verdict: FAIL — repair incomplete; 5 frozen-contract violations empirically confirmed, 3 further mandatory items absent

The landed repair implements roughly the view/triage half of the contract. Facts-at-post app plumbing exists and the origin-activation/view machinery works. But mandatory trigger-level enforcement and the entire erratum hardening layer (items 2/3/4/5) are missing, and a new severe capacity-enforcement hole was introduced by the posting-transaction ordering.

## Probe results (15-probe suite + capacity-ordering simulation)

| Probe | Result | Meaning |
|---|---|---|
| R2 unposted-origin recoupment rejected | PASS | origin-activation gate enforced at trigger |
| R3a draft-origin invisible in view | PASS | PF-RES-1 view half works |
| R3b/R2b posted-origin positive controls | PASS | lawful recoupment still works |
| R4 corrected-statement capacity excluded | PASS | corrected consumption reusable |
| R6 over-cap rejection (posted statement) | PASS | accumulation works once posted |
| R7a disputed_frozen rejection | PASS | freeze enforced |
| R7b contractor_caused restoration | PASS | collectible path works |
| R8 open→exception triage allowed | PASS | OBS-V-51-1 implemented |
| R8b open→approved_exception rejected | PASS | OBS-V-51-4 two-hop enforced |
| **R1 draft-statement recoupment event rejected** | **FAIL — ACCEPTED** | violation 1 |
| **R5 not_contractor_caused recoupment rejected** | **FAIL — ACCEPTED** | violation 2 |
| **R13a/b/c reversal pairing** | **FAIL — SCHEMA-MISSING** | violation 3 |
| **CAPORDER multi-line posting capacity** | **FAIL — both accepted** | violation 4 |

## Confirmed frozen-contract violations

### V-1 (R1): recouping-statement-posted trigger check missing — facts-at-post not machine-enforced

Frozen contract 1.2.1: "when `settlement_statement_id` is present, lock/read that statement and require current `status='posted'`; draft/pending/approved events are impossible at insert time." The `0245` trigger reads the recouping statement `for update` but never checks its status. Empirically, a direct-SQL recoupment event on a `draft` recouping statement is still ACCEPTED (`FAIL R1 ... ACCEPTED (draft-era activation persists)`). Facts-at-post currently rests entirely on app-path discipline — exactly the inertness-by-filter/never-written-enforcement gap the CTO's withdrawal of facts-at-draft rejected. A bypass-inserted draft-statement event reduces the view balance immediately and poisons the later posting (exact-one assertion counts it, blocking or duplicating).

### V-2 (R5): C-1 outcome enforcement missing — `not_contractor_caused` does not reject recoupment

CTO `707599d` binding: "outcome enforcement must exist in the DB trigger. Latest `not_contractor_caused` must reject recoupment just like `disputed_frozen`; app-path atomic cancellation is insufficient because bypass lanes exist." The trigger checks only `derived_dispute_status='disputed_frozen'`; after a `finally_determined`/`not_contractor_caused` event the derived status is no longer frozen, so recoupment is ACCEPTED (`FAIL R5 ... ACCEPTED (outcome not machine-enforced)`), relying wholly on the app-written cancellation event. Direct bypass of the app action defeats the write-off protection.

### V-3 (R13): exact-amount/exactly-one reversal pairing and structured lineage entirely absent

Erratum items 3+5 (MANDATORY): "Exact-amount / exactly-one-reversal pairing" and "Structured `reverses_event_id` lineage + fail-loud backfill". Migration `0245` adds no `reverses_event_id` column at all (probe: `column "reverses_event_id" of relation "settlement_floor_deferral_events" does not exist`). The partial/over-reversal capacity-corruption class I proved against Viktor's draft (partial reversal frees cap incorrectly; over-reversal pairing across net balances) remains open in the landed machine.

### V-4 (CAPORDER, new finding): 25% weekly capacity unenforced inside the posting transaction

`postSettlementAction` inserts reconstructed recoupment events (line ~1223) BEFORE `update settlement_statements set status='posted'` (line ~1405 of the function flow). The capacity numerator counts only events whose recouping statement `status='posted'` — therefore none of the posting statement's own events accumulate during the transaction. Empirical simulation of the exact app ordering: two 7000-cent recoupment lines against cap 10000 (cash 50000, floor 10000) are BOTH ACCEPTED — aggregate 14000, 140% of cap. Control on an already-posted statement: first accepted, second correctly rejected — isolating the defect to the event-before-status ordering. The sweep caps staging at draft time, so the standard app path stays within cap only by app discipline; any bypass-injected extra recoupment line in a draft defeats the cap completely at posting. The blueprint's ordering (status update first, then reconstruction, then assertion) was load-bearing and is inverted here. Note: the week-scoped advisory lock (Angel item 6) is separately absent, though the overlap exclusion constraint makes cross-statement same-week races impossible; the within-transaction accumulation this finding proves is the live capacity surface.

### V-5: legacy neutralization absent — erratum item 2 (corrected, MANDATORY)

`0245` contains no compensating-reversal neutralization of pre-existing draft-era recoupment rows. My pre-staged upgrade testbed rows (draft-era events inserted under `5c13e60`-era rules) remain fully active post-upgrade: the migration applied cleanly precisely because it does nothing about them. The double-count scenario the erratum describes is live: when such a statement later posts, posting reconstruction adds fresh `:posting-activation` events alongside the economically active legacy rows — two active recoupment events per line, double balance reduction. (The exact-one assertion counts legacy events keyed to the same line, so posting may instead hard-block — either way the lifecycle deadlocks or double-counts.)

### V-6: deterministic dispute-event ordering absent — erratum item 4 (MANDATORY)

No `event_seq` surface added; the view's derived dispute state still orders `created_at desc, id desc` — same-transaction inserts tie arbitrarily (uuid ordering), exactly the correctness prerequisite the erratum calls mandatory.

## Verified-working surfaces (credit where due)

- View origin-posted filter implemented exactly as specified, tenant/actor filtering preserved.
- Trigger origin-activation rejection with precise error message.
- Line/event exact correspondence validation in trigger (statement, type, amount sign, deferral lineage).
- App facts-at-post plumbing: draft-time event insertion removed; approval-time assertion correctly relaxed; posting reconstruction with `:posting-activation` suffix; exact-one assertion in posting transaction (line→event direction; the reverse direction is implicitly guaranteed by the trigger's mandatory line match).
- Void lifecycle recovery: renamed `voidSettlementAction`, `settlement.correct` permission, freight release with revision-supersession guard, ancillary restoration, net-based originated-deferral guard (C-2 shape present in void path).
- OBS-V-51-1/4 complete: triage transition unattributed + governed action + audit + UI; CHECK extended to `approved_by is null` on non-approved rows; management-context actor binding on dispositions.
- Correction/void/reversal machinery uses outstanding-balance cancellation amounts.

## Not verified in this pass

- Correction-path net guard behavior (C-2 in `reverseSettlementAction` specifically), concurrent posting races, app-level UI permission wiring, heavy-validation/Gate-C state, test-suite outcomes. Viktor's independent 6-probe suite and Angel corroboration should be consulted for convergence.

## Bottom line

The repair is a substantial correct step — the activation/view/reconciliation spine works. But the frozen contract is explicitly the blueprint **as amended by the erratum**, and the erratum layer is entirely missing, the C-1 trigger requirement is unmet, the recouping-posted check is unmet, and the capacity machine is broken in the one transaction where all real recoupments activate. Recommend: FAIL back to Arsen for the completion pass; the probe suite (`.tmp-validation/pf-repair-verify.cjs`, 15 probes, non-vacuity-validated) plus the capacity-ordering simulation re-run green is the acceptance gate, together with the legacy-neutralization upgrade proof.
