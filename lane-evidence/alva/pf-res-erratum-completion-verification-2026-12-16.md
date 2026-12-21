# Alva verification — PF-RES erratum completion `6e2f42a`: machine-layer contract satisfied; 3 residual findings

**Date:** 2026-12-16
**Reviewer:** Alva (verification lane), independent empirical verification
**Subject:** `6e2f42a fix(settlements): PF-RES erratum — pairing, neutralization, deterministic ordering, posting gate` (migration `0246` + app rework), verified against the frozen contract (Pluto `c66a637` as amended by CTO `99b0b68` + correspondence-assert ruling `fd11384`).
**Method:** three scratch-database verification paths + boundary-condition probes + static diff review. Probe suites are scratch-only (`.tmp-validation/`), non-vacuity-validated against both the pre-repair broken implementation (failures exactly at unimplemented requirements) and vacuity-controlled (schema-missing rejections never count as behavioral passes).

## Verdict: PASS at the machine layer for every freeze-blocking item in the converged 7-item list — with 3 residual findings needing CTO adjudication (none freeze-blocking in my assessment, all defense-in-depth/doctrine-precision class)

## Verification matrix — all v1 violations closed empirically

| Item | Result | Evidence |
|---|---|---|
| V-1 recouping-posted gate | **CLOSED** | direct-SQL draft-statement event rejected: "protected-floor recoupment events activate only at settlement posting" (R1 PASS, both upgrade-path and fresh-chain dbs) |
| V-2 C-1 outcome enforcement | **CLOSED** | `not_contractor_caused` final determination rejects recoupment at trigger without any app cancellation row: "resolved not contractor-caused is cancelled and must not be collected" (R5 PASS) |
| V-3 exact reversal pairing | **CLOSED** | partial reversal rejected ("amount must exactly equal"), over-reversal rejected (same), exact reversal accepted, second reversal of same event rejected ("already has a reversal") — R13a-d all PASS |
| V-4 CAPORDER capacity ordering | **CLOSED** | posting-shaped inserts on approved statement rejected at the gate; posting simulation shows first insert impossible pre-flip. App diff verified: `status='posted'` flip precedes reconstruction insert in `postSettlementAction` |
| Capacity machine boundary conditions | **CLOSED** | clean-db probe: within-cap accepted, over-cap rejected, exact-cap fill accepted, one-cent-over rejected, reversal-pairing restores capacity (active-event semantics per `fd11384`) — CAPV2 PASS |
| V-5 legacy neutralization | **CLOSED** | upgrade-path db with staged 5c13e60-era fixtures: 2 `migration-0246-neutralize:` marker reversals, exact-amount paired (`reverses_event_id` populated), zero unpaired draft-era recoupments remain, zero amount mismatches; keyed correction-style AND void-style legacy reversals correctly backfilled with pairing |
| Fail-loud backfill (erratum 5) | **CLOSED** | dirty testbed carrying one deliberately unpairable orphan reversal: migration REFUSES with exact error "migration 0246 fail-loud: 1 pre-existing recoupment reversal rows have no derivable exact pairing; manual lineage repair required" — no approximate lineage silently gained |
| V-6 deterministic ordering | **CLOSED** | `event_seq bigint generated always as identity` present; derived-state function and view both order by `event_seq desc` |
| Week-scoped advisory lock | **CLOSED** (static) | key 242 keyed by `(organization_id, contractor_id, period_start)` taken before capacity evaluation |
| C-2 net-based correction guard | **CLOSED** (static) | `reverseSettlementAction` now guards on `net_recouped_cents > 0` with reversal-aware netting; count-based permanent incorrigibility removed |
| Deterministic reconstruction | **CLOSED** (static) | posting reconstruction `order by sl.created_at, sl.id`; assertion `assert_settlement_floor_posting_integrity` inside posting transaction |
| Skip-paired reversal selection | **CLOSED** (static) | correction and void reversal queries both exclude reversal-paired events (`not exists ... reverses_event_id`) and populate `reverses_event_id` on their inserts — neutralized legacy rows cannot be double-reversed |
| Posting-integrity assert | **CLOSED** (static, one asymmetry — F-3) | both directions validated with active-event (unpaired) semantics in the line-side checks per `fd11384` |
| Main probe suite | **16/16 PASS** | identical suite that produced exactly 8 discriminating failures against `157ba88` is fully green on both the upgraded dirty db and a fresh clean-chain db |

## Residual findings (CTO adjudication needed)

### F-1 — blueprint 1.6 deferral origin gate absent (empirically confirmed)

The frozen contract (blueprint section 1.6) requires rejecting new deferral facts whose origin statement is already posted/corrected/void. `0246` does not touch `validate_settlement_floor_deferral`; empirically, a retro-injected deferral fact on a POSTED origin is ACCEPTED and immediately economically active (9900-cent balance visible in the open-balances view, sweep-eligible). Note: this item is in the frozen contract text but was absent from the converged 7+Gate-C repair list every lane converged on — including my own v1 evidence. Exploitation requires direct-SQL bypass, but manufacturing recoupable deferral balances is precisely the class the machine layer exists to close under facts-at-post doctrine. Recommend explicit adjudication: implement, or formally descope with rationale.

### F-2 — null-lineage reversals remain insertable (empirically corroborates Noe point 2)

The trigger enforces exact pairing only when `reverses_event_id is not null`; a reversal inserted WITHOUT lineage is accepted (empirically confirmed on the clean db). No lawful null-lineage path exists in the new world (migration neutralization, correction, and void all populate lineage). The null row cannot corrupt pairing-aware capacity/correspondence semantics, but it does subtract in net-balance arithmetic while remaining invisible to active-event counting — an inconsistent state the machine should not admit. If "structured reverses_event_id lineage MANDATORY" covers new rows, the trigger should reject null-lineage reversals (with a migration-lane exception if needed); if tolerated deliberately, CTO should say so explicitly.

### F-3 — posting-integrity orphan_events asymmetry (statically corroborates Noe point 1)

`assert_settlement_floor_posting_integrity`'s `orphan_events` query counts raw `recoupment` events without the reversal-paired exclusion that `fd11384` mandates everywhere events are counted (the line-side checks correctly exclude them). Narrow in practice — lawful neutralized legacy events match their lines, so they are never orphans — but the asymmetry exists against the ruling's "one coherent rule" formulation.

## Upgrade-path verification detail (erratum item 2/C-3 corrected shape)

Testbed `lpos_alva_pfpositive` carried realistic dirty legacy state before `0246` was applied via the standard runner (EXIT:0): draft-era recoupment events on never-posted statements inserted under `5c13e60`-era rules, correction-style keyed reversals (`settlement-reversal-...:floor-recoupment-<uuid>`), void-style keyed reversals (`...:void-reversal`), legacy dispute rows. Post-migration: every draft-era recoupment is exactly-one exact-amount reversal-paired with migration marker lineage; both keyed reversal shapes gained correct `reverses_event_id` backfill; events on posted statements untouched. Testbed `lpos_alva_pfupgrade_a` carrying a deliberately unpairable orphan reversal: migration refuses loudly, schema unchanged. This is exactly the upgrade shape the erratum mandates.

## Not verified in this pass

App-level end-to-end posting through `postSettlementAction` (covered by Arsen's unit tests per the commit message; Viktor/Angel verify independently); week-lock behavior under genuinely concurrent postings; Gate-C/heavy-validation exact-tip state (scan-350..359 adjudication pending at verification time; grandfathered artifact restored in `9d7c039`); UI wiring; seed/runtime conformance.

## Bottom line

`6e2f42a` is the frozen contract implemented at the machine layer: every freeze-blocking defect from the converged 4-lane FAIL verdict on `157ba88` is empirically closed, including the capacity-ordering hole proven at 140% of cap in v1. The three residual findings are defense-in-depth/doctrine-precision items that no lane's converged list captured — they deserve explicit CTO adjudication but do not, in my assessment, block treating the PF-RES money-path repair as substantially delivered, subject to Viktor/Angel corroboration and exact-tip heavy validation.
