# Ancillary deferral-block verification — settlement-blocking guard measured, prescribed remediation unrealized, deferral-species arithmetic cent-exact

**Date**: 2026-12-30
**Lane**: transport-primary
**Branch**: devin/phase11-ancillary-election-consent
**Altitude**: dev-server (production build remains broken tree-wide by cross-lane type errors — registered infrastructure texture, prior artifact)
**Method**: full genuine UI lifecycle with MFA-authenticated synthetic principals on the isolated verify DB; two independent weekly arrangements (Jan 12-18 and Jan 19-25 2027, both pristine — zero freight, zero statements, zero prior texture)

## Executive summary

Continuous verification targeted ancillary-charge behavior at the protected floor. The measurement discovered and execution-proved a **third waterfall species unique to ancillary charges**: neither deferrable (despite the engine labeling them `deferrable_carrier_controlled`) nor collect-through-floor — instead the entire settlement draft is **refused** when the waterfall would defer any ancillary charge. Two registerable findings result:

1. **Unrealized-remediation finding**: the refusal message prescribes "resolve or explicitly defer the charge event" — but no deferral capability exists at any plane (schema, action, UI). The operator's only genuine escape is destroying the charge via reversal.
2. **Darkness-genus finding**: the guard is application-thrown, surfacing as HTTP 500 with zero doctrine text — an enforcement-narration doctrine violation instance on the settlement-creation plane, registered under the CTO's refusal-legibility estate doctrine.

The deferral-species arithmetic itself — measured in the same arrangements with genuinely deferrable species (eld, irp) — is **cent-exact in every atom across three independent arrangements**, including mixed multi-species partial/full deferral within a single statement.

## Atom 1: the ancillary settlement-blocking guard — execution-proven, twice independently reproduced

Arrangement: floor-bound week (linehaul $800 → contractor comp $616.00, protected floor $80.00 — measured floor basis is gross-linehaul-percent, `protected_floor_cents=8000` exactly) with fuel-administration lever binding cash so that the ancillary tier cannot collect in full, plus an authorized $45.00 ancillary charge with serviceDate inside the week sweeping per the active election.

**Measured (both weeks identically)**:

- Draft creation POST returns **HTTP 500**; no statement row written, no lines written, nothing written (censused before/after: 0 → 0 statements for the period)
- Server log byte-proves error identity: `Error: ancillary pass-through charges cannot be partially or fully deferred inside settlement waterfall accounting; resolve or explicitly defer the charge event before issuing the settlement` with the throw site pinpointed at `lib/actions/settlements.ts:271`
- **The throw text does not render at the surface** — captured HTML is a generic error document; the operator sees an undifferentiated crash with zero doctrine content, zero recovery narration

Architecture, byte-cited:

- `lib/actions/settlements.ts:270-272` — the guard: `if (calculated.deferralsCreated.some((deferral) => deferral.lineType === 'ancillary_service_charge')) throw new Error(...)`
- Contrast inside the same file: the waterfall engine marks ancillary candidates `deferrable: true` / `deferrable_carrier_controlled` (`lib/settlements.ts:219` region) — the engine would defer them like any other deferrable species; the action layer forbids it absolutely. The species is therefore **deferrable-in-engine, forbidden-in-action** — a deliberate fail-closed design, not an accident
- Positive-path contrast already execution-proven in the consent-lattice arc: when cash suffices, ancillary sweeps cent-exact in full (−4500, Dec 22-28 statement `183b4180`)

## Atom 2 — FINDING: the prescribed remediation is unrealized vocabulary

The refusal message prescribes: *"resolve or explicitly defer the charge event before issuing the settlement."* Census of every plane:

- **Schema**: `ancillary_service_charge_events.status` enum is `('pending_authorization','authorized','invoiced','settled','paid','refunded','cancelled','disputed','reversed')` — **no deferred status exists** (`db/migrations/0053_ancillary_revenue_optional_services.sql:123`)
- **Action inventory**: all 19 exported actions in `lib/actions/ancillary.ts` censused — no defer-charge action exists; charge events carry no update action at all (immutable after creation except status transitions)
- **Financial-event types**: the complete enumeration is `provider_expense, payment_record, commission_receivable, refund, credit, dispute, reversal, hold, hold_resolution` (`lib/actions/ancillary.ts:648`) — **no defer event type**; `hold`/`hold_resolution` do not transition charge status (only `reversal` and `refund` do — `:659-662`), and sweep eligibility is exactly `ce.status='authorized'` with service_date inside the period (`lib/actions/settlements.ts:203`), so a hold does not even remove the charge from the sweep
- **UI**: the ancillary-revenue surface carries no deferral control

Consequence texture: an operator facing a floor-bound week with a legitimate authorized ancillary charge is told to use a capability that does not exist. The week is unsettleable while the charge remains authorized. The measured genuine escapes:

- **Reversal** — execution-proven through genuine UI (financial-event type `reversal`, both weeks): the charge transitions to `reversed` and the sweep excludes it. This is charge *destruction*, not deferral — the revenue event is erased rather than postponed, and re-collection requires re-creating the charge (a new invoice number, since the unique constraint on `(organization_id, invoice_number)` prevents reuse)
- Dispute exists as a financial-event type but does not transition sweep eligibility either (it writes no status change in the action path — only reversal/refund do)

**Registration**: fifth representation-species finding in the lane register. Genus: enforcement-narration referencing unrealized capability. Money-plane inversion: none — the guard fails closed (protective-party-favorable: the charge cannot be silently deferred, and collection-when-sufficient is cent-exact). Operational-severity texture: a legitimate charge in a floor-bound week is operationally stuck — the carrier must either reverse a genuine charge (destroying revenue truth) or never settle the week.

## Atom 3 — FINDING (darkness genus): the refusal is un-narrated HTTP 500

Per the CTO refusal-legibility-estate doctrine (darkness genus unified across auth/validation/export planes), this is a new instance on the **settlement-creation plane**: an operator-reachable guard condition surfacing as an undifferentiated 500. The enforcement-flash machinery (`enforcement_flashes` table, 19 rows estate-populated, `redirectOnEnforcementError` imported at `lib/actions/settlements.ts:17`) narrates DB-raised enforcement but does not capture application-thrown raw errors — the same application-thrown genus as the previously registered enforcement-species mismatch finding, now confirmed at a second, money-adjacent surface. Reproduction: either weekly arrangement above; POST `/settlements` draft creation; observe 500 with generic error document.

## Atom 4: deferral-species arithmetic — cent-exact in every atom, three arrangements

The genuinely deferrable species measured at the protected floor with independent oracle recomputation (floor measured as linehaul-percent: comp $616.00, floor $80.00 exactly):

**Arrangement A (Jan 12-18, fuel lever $150)** — mixed multi-species texture in one statement:

| species | tier | original | collected | deferred | oracle |
|---|---|---|---|---|---|
| fuel_administration | variable_operating | 15000 | 15000 | 0 | exact — full |
| trailer_rental | trailer_program | 35000 | 35000 | 0 | exact — full |
| eld_charge | fixed_contract | 4602 | **3600** | **1002** | exact — partial |
| irp_charge | taxes_and_filings | 6500 | **0** | **6500** | exact — full deferral |

Waterfall proof byte-exact per row (`collectedAmountCents`/`deferredAmountCents`/`deferrable_carrier_controlled`); deferral rows created exactly eld 1002 + irp 6500; net exactly 8000 = floor exactly. Per-line independence confirmed: two species deferring different partial/full amounts in one statement, each byte-exact.

**Arrangement B (Jan 19-25, fuel lever $100)**: irp partial collection — original 6500, collected **3998**, deferred **2502** cent-exact against the recomputed oracle (cash-at-irp-tier 11998 − floor 8000 = 3998 headroom); deferral row exactly 2502; net exactly 8000 = floor exactly; fuel/trailer/eld full-collection positions all exact.

**Arrangement C (contaminated-oracle control, Dec 15-21)**: incidental arrangement texture — when cash suffices at every tier, everything collects in full and zero deferral rows are created; also execution-proved that freight released by a voided statement re-sweeps into the next draft covering its week (correct doctrine — freight is never dropped).

## Arrangement-cost texture registered for harness authors

- **Draft occupancy is permanent**: the overlap exclusion (`db/migrations/0244_protected_floor_lifecycle_repair.sql:244`, `where status not in ('void','corrected')`) counts drafts; no UI discard path exists; deferral events are append-only immutable at DB enforcement (delete refused). Each measurement iteration permanently burns its week — future weeks are the only clean arrangement resource. Estate consequence: drafts `5f8f6c15` (Jan 12-18) and `81aac94e` (Jan 19-25) plus the contaminated `d1603664` (Dec 15-21) are permanent fixture texture; their deferral rows never mature because the open-balances view requires origin statements `posted` — zero recoupment contamination of later measurements
- 2027 weeks are draft-creatable despite absent accounting periods (the period-close plane gates posting only, per prior census) — making pristine zero-contamination arrangement cheap
- The contaminated-draft recoupment event (1084 consumed from a prior open deferral) could not be cleaned (append-only immutable); absorbed as permanent estate texture — future recoupment oracles must re-derive from current view state, never from historical assumptions

## Program position

- Representation-species register: **five findings** (dispute control unreachable, enforcement-species mismatch 500, waiver unrealized, negative-election cosmetic, **ancillary-deferral remediation unrealized**) + one disclosure question + now a second darkness-genus instance
- Money-plane inversion count remains **zero** — every measured cent in every arithmetic regime exact, now including partial/full deferral texture across three species positions
- The ancillary governance surface remains genuine where measured (consent lattice deep, sweep exact, block deliberate) — the gap is remediation-honesty and refusal-legibility, not arithmetic
