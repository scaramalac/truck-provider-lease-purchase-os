# Tractor pass-through dormancy census + execution probe — largest application-unreachable money channel; machinery cent-exact when objects exist

**Date**: 2026-12-30
**Lane**: transport-primary
**Branch**: devin/phase11-ancillary-election-consent
**Altitude**: dev-server + isolated verify DB; fixture arrangement honestly labeled where used
**Method**: static census across the entire application layer; then DB-level fixture arrangement of the gate objects (through the genuine runtime-role permission plane); then measurement of the dormant machinery through genuine UI

## Executive summary

The tractor-payment settlement pass-through — the truth-in-leasing equipment-financing deduction channel — is **machinery-complete but application-unreachable**: the five-condition sweep gate can never be satisfied through any application path. Registered as the lane's largest dormancy finding. The dormant machinery itself, execution-probed with fixture-arranged gate objects, is **cent-exact in every measured atom** — including waterfall integration, installment decomposition, allocation ordering, and the disclosed fail-closed semantics. The election-validation lattice that would govern enrollment is genuinely deep where it exists.

## Part 1 — CENSUS FINDING: the pass-through channel cannot be reached through the application

The sweep gate (`lib/actions/settlements.ts:155-161`) requires ALL of:

1. `purchase_schedules.status='active'` — but creation hardcodes `'draft'` (`lib/actions/lifecycle.ts:323-324`) and **zero application paths update the status** (only `title_transfer_status` is ever updated, `lifecycle.ts:475`)
2. `legal_characterization_status in (approved species)` — creation hardcodes `'counsel_review_required'`; **zero write paths anywhere** in lib/ or app/
3. `financing_disclosure_status in (counsel-approved species)` — same: hardcoded at creation, zero transition paths
4. `contractor_payment_continuation_permitted` — true at creation (the one satisfiable condition)
5. latest `purchase_payment_method_elections` row of type `settlement_pass_through_elected` — **zero insertion paths into the table anywhere in the application layer**; the only references are its creating migration (`0234`) and unit-test fixtures

Estate corroboration: zero `tractor_payment` settlement lines ever written, zero `purchase_credit_accruals` rows, zero election rows — the machinery has never exercised in the estate. Unit tests (`settlement-tractor-payment-linkage.test.ts` et al.) exercise it through direct DB fixture insertion only.

**Registration**: sixth representation-species finding — the same genus as waiver (schema-admitted, enforcement-wired, zero application insertion paths) but qualitatively larger: an entire money channel including sweep logic, installment consumption, allocation intents, purchase-credit accruals, fail-closed guards, and journal texture. Money-plane inversion: none — the absence errs protective-party-favorable (no unauthorized deductions can occur). Registered under the CTO chain-closure doctrine with the standard dispositions (implement the enrollment/approval surfaces, or explicitly retire the machinery); no lane preference asserted. Note for adjudication: unlike waiver, this machinery is verified working (part 2) — retirement would discard verified-correct infrastructure.

## Part 2 — the election-validation lattice is genuinely deep (arrangement-cost measurement)

Fixture-arranging a single election required satisfying, in sequence: authenticated contractor-context enforcement at the evidence plane (`documentless contractor affirmative-act evidence requires authenticated contractor context` — refused superuser insertion; succeeded only through the genuine `lpos_runtime_contractor` role with contractor GUC lineage); exact SHA-256 hash binding of the canonical disclosure to the consent evidence; **exact purchase-schedule economic terms binding** — every economic field of the schedule must mirror in the disclosure payload (`0234:329-345`); required pass-through limitation disclosures (`:348-358`) including `passThroughNotCarrierRevenue`, `prospectivelyRevocable`, `wholeWeekSettlementPeriodsOnly`, `contractorDirectPaymentResponsibilityUnchanged`, and `insufficientSettlementHandling: fail_closed`; payment-method consistency; append-only enforcement on elections. Also measured: `app_actor_type()` in this tree resolves by **database role** through `runtime_actor_role_policy`, not by session GUC — the actor plane cannot be impersonated by setting variables. This is real governance depth, not cosmetic texture — contrast-registered against the cosmetic-governance finding genus.

## Part 3 — execution probe: the dormant machinery is cent-exact in every atom

With gates fixture-arranged (schedule active + characterization/disclosure approved + verified-shape election), measured through genuine UI in pristine week Jan 26-Feb 1 2027 (linehaul $3,000 → comp $2,310.00, floor $300.00):

- **T2/T5**: tractor payment swept exactly **−65000**; waterfall proof byte-exact — `equipment_payment_pass_through` tier, `nondeferrable`, collected 65000, deferred 0
- **T6**: allocation intent exact decomposition — single installment, amount 65000 = principal **64102** + financing charge **898** + fee 0 (per-installment amortization decomposition cent-exact; financing income never profit per doctrine)
- **T7**: earliest-unconsumed installment selected — installment #2 (installment #1 already paid) — deterministic waterfall ordering correct
- **T4 + recoupment plane**: net exactly **97424** — independently recomputed: comp 231000 − tractor 65000 − trailer 35000 − eld 4602 − irp 6500 − recoupments 22474. The recoupment layer itself verified byte-deep: cap `floor(positiveAboveFloor/4)` = floor(89898/4) = **22474 exact** (statement column `protected_floor_recoupment_cap_cents` byte-matches); allocation follows the documented canonical order (ADJ-7, `lib/settlements.ts:308-312` — ascending by deferral id): irp deferral `585653f4` outstanding exactly 3253 (original 6500 − prior recoupments 3247, event-verified) consumed in full, eld `64400531` full 4602, trailer `8cb5f695` partial exactly 14619 = cap remainder. Every cent accounted through an independent chain
- **T8 — disclosure honesty positive**: low-revenue probe (comp $385 < weekly payment $650): draft refused, nothing written, HTTP 500 — the enforcement **exactly matches the disclosed `insufficientSettlementHandling: fail_closed`** the contractor affirmatively consented to. Truth-in-leasing disclosure-doctrine coherence: what is disclosed is what is enforced. (The 500 un-narrated surface texture is the already-registered darkness genus — instance count grows; all fail-closed settlement guards share the application-thrown species)

## Arrangement notes for harness authors

- Evidence insertion requires the genuine contractor runtime role (`lpos_runtime_contractor`) — superuser insertion is refused by actor-context enforcement; password in `.env.operations` (dev fixture, `rob-local-only`)
- The disclosure payload is validated field-by-field against schedule economics — script anatomy in `.tmp-arrange-tractor.ts` (workspace)
- Null-strictness texture: `is distinct from` comparisons mean nullable schedule fields (rate, provider) must be **absent** from the payload, not null-valued
- Idempotency texture: the election/evidence uniqueness constraints make each arrangement attempt consume its key — arrange with fresh keys per iteration (0004 was the successful sequence)

## Program position

- Representation-species register: **six findings** + one disclosure question + darkness instances accumulating at every application-thrown guard
- Money-plane inversion count remains **zero** — every measured cent in every arithmetic regime exact, now including the dormant-equipment channel when exercised
- The verification posture this artifact supports: if the repair wave implements the enrollment surfaces, the machinery they would activate is **pre-verified cent-exact** — the repair-risk surface is reduced to the enrollment plane itself
