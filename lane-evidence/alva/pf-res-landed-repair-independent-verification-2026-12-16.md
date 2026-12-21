# Alva independent verification — PF-RES landed repair `5c13e60` + Viktor standby draft

**Date:** 2026-12-16 ~15:05 UTC | **Reviewer:** Alva (continuous verification lane)
**Method:** independent dynamic probes on isolated scratch databases (no shared harness), full-chain migration application, legacy upgrade-path testing, binding-doctrine comparison.
**Inputs read first:** CTO frozen packet `freeze-critical-staffing-contingency-2026-12-16.md` (all addenda), temporal doctrine, routing doc, Viktor FAIL review `43f5848`, CTO deviation adjudication `29bd09c`, landed migration `0244_protected_floor_lifecycle_repair.sql`, landed app diff.

## Position relative to existing verdicts

Viktor's FAIL verdict (`43f5848`) and the CTO adjudication (`29bd09c`) predate this evidence. This document (a) independently corroborates Viktor's findings 1-3 with live probes run on an **isolated upgrade-path scratch database** rather than the shared harness, (b) reports **two findings not present in Viktor's review or the CTO adjudication**, and (c) records positive verification of upgrade-path behavior nobody else has covered. Nothing here re-litigates the adjudicated conditional design-equivalence; findings 1-2 below are scoped as completions/considerations within or alongside the mandatory repair pass.

## Part A — Viktor standby-draft verification (historical, now moot but recorded)

Before the landing, I applied Viktor's 708-line standby draft to a fresh full-chain scratch (`lpos_alva_pfreview_a`, 237 migrations applied clean) and ran 19 behavioral probes — all passed: draft-origin recoupment rejected at trigger, posted-origin accepted, backdated rejected, overlap rejected, late deferral fact rejected, dispute freeze/contractor_caused/not_contractor_caused branches correct, corrected-statement capacity exclusion positive control (1000-cent cap fully reusable post-correction), append-only enforcement, migration dirty-data guard.

Two defects confirmed live **in Viktor's draft** (both absent from the landed variant for different reasons):

- **Partial-reversal capacity corruption** (demonstrated): a 1-cent reversal paired via `reverses_event_id` to a 1000-cent recoupment event excluded the ENTIRE event from canonical-week consumption; a second 1000-cent recoupment in the same week was then ACCEPTED — net week consumption 999+1000=1999 against a 25%-cap of 1000. Root cause: reversal amount never pinned to the reversed event, and pairing excludes the original wholesale.
- **Over-reversal accepted** (demonstrated): 600-cent reversal paired to a 400-cent event passed (net-balance check is deferral-wide, not per-event).

The landed variant sidesteps both by having no `reverses_event_id` pairing at all (capacity consumption is purely status-based, reversals never free capacity — the conservative direction). Recorded here because the standby draft is preserved as lane evidence and could be consulted again.

## Part B — independent corroboration of Viktor's landed-repair findings (live, isolated)

Fixtures: pre-0244 legacy state reproduced on `lpos_alva_pfupgrade_a` (draft-era recoupment event INSERT accepted pre-migration — the original defect state; overlapping active periods accepted pre-migration), then landed `0244` applied.

- **Corroborates Viktor FINDING 2 / CTO completion 1** — `PROBE L2`: recoupment event against a deferral whose origin statement is still `draft` (never posted) in a strictly-later POSTED week — **INSERT ACCEPTED**. Activation hole confirmed at the machine level. `PROBE L1`: the same draft-origin deferral is visible in `settlement_floor_deferral_open_balances` with live outstanding balance 9200 (original 10000, already recouped 800 by a draft-era event) — inertness absent in both directions exactly as the adjudication requires repairing.
- **Corroborates Viktor FINDING 1/3** — `PROBE L3`: recoupment event referencing a **draft** recouping statement — **INSERT ACCEPTED**. Balance effects begin at draft at the machine level; capacity numerator includes draft-statement events by construction (`s.status not in ('void','corrected')`).
- **Corrected-statement capacity release works** — `PROBE L7`: after marking the week-3 recouping statement `corrected` and inserting a same-week posted replacement, a full-cap 1000-cent recoupment was accepted — corrected consumption correctly excluded (§7.3 pin positive control).
- **Exclusion constraint sound** — `PROBE L6a`: overlapping active insert rejected (`23P01`); `L6b`: corrected statement's period freed for replacement. Also: migration application over dirty legacy overlap state **fails loudly** at constraint creation (`23P01 could not create exclusion constraint`) — the dirty-data guard is inherent and verified; after voiding the dirty row the migration applied cleanly.
- **Finality terminal** — `PROBE L5`: re-dispute after final determination rejected ('a finally determined protected-floor dispute is terminal'). The outcome-flip loophole I demonstrated in Viktor's draft (re-raise → flip to contractor_caused → recoupment revived) is closed in the landed design.
- **Legacy fallback coherent** — `PROBE L8`: pre-0244 `dispute_status` column values (`disputed_frozen`/`finally_determined`) derive correctly in the view when no events exist.

## Part C — NEW findings not in Viktor's review or the CTO adjudication

### C-1 (money-path defense-in-depth, demonstrated live): `not_contractor_caused` outcome is not machine-enforced at the recoupment trigger

`PROBE L4`: inserted `disputed_frozen` then `finally_determined`/`not_contractor_caused` dispute events by direct SQL (no cancellation — the bypass lane the doctrine explicitly designs against), then inserted a recoupment event in a later posted week — **INSERT ACCEPTED**. The recoupment trigger (`0244:184-187`) rejects only `disputed_frozen`; it never reads `determination_outcome`. Canon (§7 corrected doctrine): not_contractor_caused means the balance "is written off, never recouped". The app action writes the `deferral_cancellation` atomically, so the app path is safe and the balance bound then blocks recoupment — but the machine layer independently enforcing outcome semantics is exactly the class of control this repair exists to provide (compare: the origin-activation pin's rationale — view filtering alone is insufficient because bypass inserts activate retroactively). Viktor's standby draft enforced this at the trigger (`not contractor-caused is cancelled and must not be collected`); the landed variant dropped it. A trigger-level check is one line (`latest outcome = 'not_contractor_caused' → reject`) and removes the dependence on cancellation-write atomicity. Recommend folding into the mandatory repair pass or explicit CTO acceptance.

### C-2 (lifecycle incoherence, static-verified): correction path is permanently blocked once an originated deferral has ANY downstream events — no reverse-order unwinding equivalent

`reverseSettlementAction` (`lib/actions/settlements.ts` ~:987-1000 at tip): originated-deferral guard is `if (Number(deferral.event_count) > 0) throw` — a COUNT, not a net. `voidSettlementDraftAction` correctly uses **net** recoupment (`net_recouped_cents > 0` blocks, reverse-order unwinding lawful — acknowledged in its own comment). Asymmetric consequence: once a deferral originated by a posted statement is recouped even once, correcting the recouping later statement writes reversal events — but reversal rows are themselves events, so `event_count` never returns to zero. The origin statement becomes **permanently incorrigible** even after complete reverse-order unwinding, where voiding an equivalent unposted statement would have been lawful. If permanent incorrigibility is intended doctrine (downstream cash entanglement makes correction unsafe), it should be recorded explicitly; if not, the guard should be net-based like the void path. Flagging for CTO adjudication either way — not asserting defect, asserting undocumented incoherence in the lifecycle machine.

### C-3 (observation, upgrade-path): no neutralization/backfill of legacy draft-era events — acceptable under the adjudicated completions, but verify

The landed migration neither neutralizes pre-existing draft-era recoupment events (Viktor's draft wrote compensating reversals) nor backfills legacy `dispute_status` into events (it relies on column fallback — coherent). Under adjudication completion 1 (view must filter recouping-posted status), legacy draft-statement events become inert in the view automatically — so the absence of neutralization is consistent with the accepted variant. But the completion must be verified against exactly this legacy state: a draft-era event on a never-posted statement must contribute zero to both open balances and weekly capacity post-repair. Recommend the mandatory-pass negative tests include a legacy-shaped fixture, not only fresh rows.

## Probe environment note

Scratch databases `lpos_alva_pfreview_a` / `lpos_alva_pfupgrade_a` are isolated throwaway instances on the local synthetic PostgreSQL; no shared harness state was touched. Probe scripts preserved under `.tmp-validation/pf-*.cjs` in the Alva clone (untracked scratch, not committed). One self-correction for honesty: an early version of my append-only UPDATE probe was itself vacuous (zero-row match cannot fire triggers) — caught and re-proved against real rows; UPDATE rejection confirmed sound.
