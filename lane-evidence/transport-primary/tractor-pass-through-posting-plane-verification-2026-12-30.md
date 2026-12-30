# Tractor pass-through posting-plane verification — journal texture byte-decisive, payment chain cent-exact end-to-end

**Date**: 2026-12-30 (same-day completion of the dormancy census + execution probe cycle)
**Lane**: transport-primary
**Branch**: devin/phase11-ancillary-election-consent
**Altitude**: dev-server + isolated verify DB; full genuine UI lifecycle (controller approval + accounting posting, MFA step-up ceremonies)
**Subject**: settlement `02aec220` (Jan 26-Feb 1 2027, linehaul $3,000) — the tractor-sweep probe draft from the dormancy cycle, now posted end-to-end

## Executive summary

The dormant tractor pass-through machinery — execution-probed at draft altitude in the companion artifact — is now verified through the **posting plane**: journal texture, payment-event chain, installment consumption, and recoupment activation all cent-exact or byte-exact. The deepest texture: the pass-through deduction crystallizes into a **dedicated liability account entirely distinct from carrier economics** — the truth-in-leasing "pass-through is not carrier revenue" doctrine is ledger-shaped, not just disclosed.

## Atoms (all measured through genuine UI lifecycle: draft → controller approval → accounting posting, both step-up ceremonies executed)

- **P1/P2**: approval and posting execute through genuine step-up ceremonies (the canonized OTP monotonic-consumption hazard required the harness-level step-reset pattern — infrastructure note below)
- **P3**: journal balanced — 4 lines, debits 231000 = credits 231000 exactly
- **P4 — byte-decisive journal texture**:
  - dr 231000 "Contractor compensation expense"
  - cr 97424 "Contractor settlement payable" (net, cent-exact to the draft oracle)
  - cr 68576 "Contractor deductions clearing" — independently verified exact: trailer 35000 + eld 4602 + irp 6500 + recoupments 22474 = 68576
  - cr **65000 "Equipment financing pass-through payable"** — memo "Equipment financing pass-through payable; contractor pa[ss-through]" — the tractor payment never touches carrier revenue or deduction-clearing economics: it crystallizes as a pure liability transit in a dedicated account. The disclosed doctrine (`passThroughNotCarrierRevenue` in the election validation lattice) is ledger-shaped
- **P5**: payment event exact — 65000 = principal 64102 + interest/financing 898 + fee 0, channel `settlement_pass_through`, type `payment`, written at posting with settlement-line lineage (byte-cited write path `lib/actions/settlements.ts:1374-1383`)
- **P6**: installment #2 transitioned `scheduled` → `paid` at posting (deterministic earliest-unconsumed consumption completing the draft-altitude intent)
- **P7**: payment application row exact — 65000/64102 linked to the settlement line (exact-application-coverage trigger plane live)
- **P8 — in-house gating texture byte-confirmed live**: zero purchase-credit accruals arose for this schedule because accrual insertion is gated on `ps.in_house_financing=true` (`lib/lifecycle/purchase-payment-allocation.ts:170` region) — the ownership-credit plane only exists for in-house financing. Doctrine-coherent: third-party-financed equipment carries no carrier-side ownership credit to forfeit. Consequence for the final-settlement forfeiture plane: it is reachable only for in-house schedules, and the estate's single schedule is third-party — the forfeiture leg remains unexercisable on this estate without deeper arrangement (registered as honest limit)
- **P9**: recoupment activation events exact at posting — 3253 + 4602 + 14619 = 22474 byte-matching the draft's recoupment lines (posting-activation write species confirmed: events are immutable ledger facts written only at posting, matching the PF-RES-1 design comment that draft-altitude recoupment is staging-only)
- **Posting-time election continuity revalidation** (`lib/actions/settlements.ts:1348-1354` region): the posting plane re-verifies the pass-through election is continuously effective for the settlement period — enforcement deepens rather than degrades at the money-crystallization point

## Infrastructure notes

- The posting-plane arrangement required fixture-extending `accounting_periods` into Jan/Feb 2027 (periods are pure seed rows with zero application creation paths — same fixture-genus as the MFA/counsel arrangements; the period-close plane's enforcement was verified genuine in the flash cycle). The period lookup keys on `statement.period_end` (`lib/actions/settlements.ts:824` region) — a settlement spanning month-end needs the *ending* month open
- The OTP step-up harness pattern now canonized-complete: step-reset + single-submit + full-navigation waits + `step_up=recorded` → re-navigate and re-click the action button. The ceremony is a two-phase flow (record ceremony, then retry action), not a single form
- Harness schema lessons: journal table is `journal_lines`/`ledger_accounts` (not `journal_entry_lines`/`accounts`)

## Program position

The tractor pass-through channel — application-unreachable per the census finding — is now verified **cent-exact and byte-exact at every measurable plane** when objects exist: draft arithmetic, waterfall species, allocation decomposition, installment ordering, journal liability texture, payment-event chain, posting-time continuity enforcement, recoupment activation. If the repair wave implements the enrollment surfaces, zero money-plane repair risk remains in the channel itself. Money-plane inversion count across the transport domain remains zero.
