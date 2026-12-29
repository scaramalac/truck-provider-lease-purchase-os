# Settlement lifecycle execution + populated deferral rendering — PASS — last unmeasured money render path closed

**Date:** 2026-12-29 · **Lane:** transport-primary · **Branch state:** canon tip, verify DB aligned
**Class:** continuous verification / registered-boundary discharge · **Result:** PASS — lifecycle genuine, populated deferral cent-exact; rich harness forensics registered

## Mission context

Yesterday's enforcement-plane audit registered the exact boundary: populated deferral rendering is measurable only through the genuine path — a deferral arranged at draft time whose origin statement then posts through the real lifecycle. This cycle executed that path end-to-end. Two independent firsts: **the first full draft→approved→posted lifecycle ever driven through the genuine UI in this lane**, and **the first populated deferral render measurement** — closing the last unmeasured money render path on the document plane.

## Lifecycle execution — genuine UI, three-way SoD topology

Draft `8685871c` (seed-native, Synthetic Contractor 1 LLC, net $10,413.98) advanced through real operator actions:

| transition | principal | role topology | result |
|---|---|---|---|
| prepared (seed) | `synthetic.owner` | company_owner | pre-existing |
| draft → **approved** | `synthetic.controller` | financial_controller (`settlement.approve`) | `approved_by=37c12a6d…` attributed, audit-logged |
| approved → **posted** | `synthetic.accounting` | accounting+fc (`settlement.post`) | journal entry composed |

Three distinct principals in three distinct SoD slots — the three-way separation (poster ≠ preparer ≠ approver) satisfied exactly as the control requires, executed through real clicks with real step-up ceremonies.

**Journal truth**: entry balanced — 3 lines, debits = credits = $10,875.00 cent-exact.

## Populated deferral rendering — the payoff measurement

The deferral arranged in yesterday's positive control ($1,000.00, trailer_rental/trailer_program_rent, not_disputed) became render-visible at posting exactly as the view gate requires. Document render measured byte-for-byte:

| measurement | result |
|---|---|
| LC4 deferral visible in actor-scoped open-balances at posting | **PASS** — exactly one row, correct truth texture |
| D1 populated columns cent-exact | **PASS** — original `$1,000.00` / recouped `$0.00` / waived-cancelled `$0.00` / outstanding `$1,000.00` all byte-exact vs view truth; source line type + dispute status exact |
| D2 derivation arithmetic consistency | **PASS** — original−recouped−waived = outstanding holds |
| D3 populated replaces empty copy | **PASS** — the honest absence copy is gone when real rows exist; no contradictory texture |

**Program significance**: the protected-floor carryforward plane is now verified at every layer — enforcement plane refuses fabrication (yesterday, 7/7), derivation arithmetic exact, empty-state honest, populated-state cent-exact. The document plane has no remaining unmeasured money render path.

## Harness forensics — the step-up ceremony anatomy (fleet-valuable, hard-won)

This cycle cost several failed runs to sequencing artifacts worth registering precisely:

1. **The privileged step-up is a precondition ceremony, not an interstitial**: privileged actions refuse with redirect `?error=privileged-step-up-required`; the error surface renders `StepUpForm` (input `name="code"` — NOT `otp`; button "Verify"); the operator verifies there, lands at `?step_up=recorded`, then **retries the original action** within the freshness window (financial_approval: 600s — byte-verified in `privileged_action_step_up_policies`).
2. **URL reads lie during server-action navigation**: `page.url()` read 5s after a click can still show the pre-navigation URL — the error surface may already be rendering. Element-based detection (`input[name="code"]` presence) is the reliable shape, with `waitForSelector` not fixed sleeps.
3. **A completed ceremony persists**: the first successful verification (audit log `auth.step_up_verified` outcome=success) remained valid across later runs inside its freshness window — a harness that "fails" after completing the ceremony may find the next run needs no ceremony at all. Diagnose via the audit log, not the UI texture.
4. **Double-click hazard**: re-clicking the privileged action while the first error navigation is still in flight submits from the error page and confuses all subsequent detection. One click, then wait for the error surface explicitly.
5. **Actor-gated views require actor-correct oracles** (the deepest oracle lesson): `settlement_floor_deferral_open_balances` filters by `runtime_actor_role_policy` actor class + `app_current_organization_id()` — superuser `postgres` resolves to `anonymous` and sees **zero rows** even though rows exist and render. Truth oracles for actor-scoped views must connect as the runtime role (`lpos_runtime_management`) with `set_config('app.organization_id', …)` — measuring as superuser produces phantom "missing data" failures. Bonus texture verified: the same view scopes contractors to their own deferrals only — RLS composition at the view plane, defense in depth behind the page-level scoping.

## Reproduction

Stage harnesses `.tmp-stage-approve.ts` / `.tmp-stage-post.ts` (lifecycle), `.tmp-measure-deferral.ts` + `.tmp-oracle-fix.ts` (render + actor-correct oracle). Credential arrangement `.tmp-tp-rearrange-creds.ts` — note `/tmp` is cleaned between host cycles on this machine; credentials must be re-arranged from the verify estate each session (idempotent script).

## Registered remainder

Portal cross-altitude measurement of the populated deferral (the protected party seeing their own carryforward debt) requires credentials for Synthetic Contractor 1 LLC's portal principal — arrangement registered for a future cycle. The management-plane measurement here is complete and uncompromised without it.
