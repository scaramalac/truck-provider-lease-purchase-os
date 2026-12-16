# Fee and Deduction Taxonomy — Authoritative Consolidation

Status: ATLAS specification/docs draft — finance-team-facing companion to the counsel matrix
Date: 2026-12-16
Verification basis: extracted directly from `db/migrations/0040`, `0047`, `0053`, `0235` and `0242` (settlement_lines type-check evolution), `lib/settlements.ts` (`SETTLEMENT_DEDUCTION_TYPES`), `lib/actions/settlements.ts` (posting codes), and the `enforce_settlement_line_basis()` trigger text. **Zero invention: any entry not traceable to code or migration truth is marked as such.**
Boundary: synthetic/pre-production. This catalog describes what the machine implements. It does not establish that any charge is lawful, contractually authorized, or counsel-approved — all 49 catalog documents remain execution-blocked per `docs/counsel-decision-matrix-rr026.md`. This document authorizes nothing.

## 1. How to read this catalog

- **Ledger accounts** are the chart-of-accounts codes actually posted in `lib/actions/settlements.ts` — verified, not designed.
- **Waterfall position** is the computation order in `lib/settlements.ts` — revenue first, compensation, then deductions, then adjustments.
- **Machine-enforcement status** cites the exact trigger/constraint behavior of `enforce_settlement_line_basis()` as of migration `0242` (the latest amendment of the type-check and trigger).
- **Contractual authority** cites the TP-LP document that would supply the legal basis *if counsel-approved* — currently all execution-blocked, so every authority is provisional.
- **CDM linkage** cites the counsel-decision item whose resolution governs the charge type's legality.

## 2. Settlement line types — the complete machine truth

The type-check constraint as of migration `0242` admits exactly these 25 line types. Nothing else can exist in `settlement_lines`. The protected-floor waterfall computation orders deduction candidates as variable usage/fuel, equipment pass-through, trailer rent, fixed ELD/insurance, ancillary optional services, taxes/filings, contractor-owned mileage reserves, chargebacks/other debits, and protected-floor recoupment last; post-waterfall adjustment credits do not create deduction or recoupment capacity.

### 2.1 Revenue and compensation lines (never negative — trigger-enforced)

| Line type | Meaning | Waterfall | Ledger posting | Contractual authority | CDM linkage | Machine enforcement |
|---|---|---|---|---|---|---|
| `linehaul_revenue` | documented all-in linehaul gross revenue | 1 — source input | revenue recognition per posting batch | TP-LP-002/TP-LP-006 (compensation addendum), TP-LP-030 (Part 376 Schedule A allocation) | CDM-009 (transaction facts) | amount must not be negative (trigger) |
| `accessorial_pass_through` | customer-billed accessorials passed through at 100% | 1 — source input | pass-through outside percentage split | TP-LP-006; TP-LP-030 | CDM-009 | amount must not be negative; computation uses 100% pass-through by construction in `lib/settlements.ts` line 88-89 |
| `contractor_compensation` | contractor percentage of linehaul plus 100% accessorial | 2 — derived | offset against payable | TP-LP-001/TP-LP-006 | CDM-009; interacts with CDM-003 (compensation structure in recharacterization analysis) | must not be negative |
| `adjustment_credit` | documented credit adjustment | 4 — adjustments | per posting | TP-LP-007 (settlement deduction/charge-back authorization framework) | CDM-009 | must not be negative; requires documented basis operationally (runbook) |
| `reversal_credit` | reversal artifact credit leg | correction workflow only | reversal journals | n/a — correction mechanics, not a charge type | n/a | must not be negative; reversals reference original lineage |

### 2.2 Deduction lines (must be negative AND must carry contractual basis — both trigger-enforced)

The trigger text is exact: `deduction, reserve contribution, and purchase-credit forfeiture lines must be negative amounts` and `require documented contractual or legal basis`. This is the machine enforcement row for every entry below.

| Line type | Meaning | Waterfall | Ledger posting (verified codes) | Contractual authority | CDM linkage | Machine enforcement beyond trigger |
|---|---|---|---|---|---|---|
| `tractor_payment` | equipment payment pass-through, whole-week exact installments | 3 — deductions | pass-through clearing; interacts with purchase-schedule linkage | TP-LP-002/TP-LP-003/TP-LP-005 (equipment schedule), TP-LP-038/039/040 (purchase/financing election family) | CDM-001 (equity capture — payment application), CDM-003 (recharacterization), CDM-009 | posting fails closed: machine-readable purchase-schedule linkage required, active schedule, legal characterization and financing disclosure approval states required, no unreconciled payment events (settlement runbook §3.5 verified against posting code) |
| `trailer_rental` | trailer program rental charge | 3 | `2200` other authorized deductions clearing | TP-LP-013 (trailer interchange/rental), TP-LP-031 (trailer program selection/cost disclosure) | CDM-009 | negative + basis required |
| `irp_charge` | IRP registration cost pass-through | 3 | `2200` | TP-LP-037 (ancillary tax/permit schedule) | CDM-009 | negative + basis |
| `eld_charge` | ELD service charge | 3 | `2200` | TP-LP-037; TP-LP-036 (optional services election) | CDM-007 (anti-preselection), CDM-009 | negative + basis; ancillary election-linkage reconciliation when integration-sourced |
| `fuel_administration_charge` | fuel program administration | 3 | `2200` | TP-LP-012 (fuel card/toll/advance) | CDM-007, CDM-009 | negative + basis; fuel-deduction election linkage reconciliation unconditional at integration boundary (signed affirmative election, exact grain/amount) |
| `insurance_charge` | insurance program charge | 3 | `2200` | TP-LP-011 (insurance elections/certificates) | CDM-007, CDM-009; insurance compensation classification separately constrained (`compensation_classification` governance) | negative + basis |
| `ifta_administration_charge` | IFTA administration service fee | 3 | revenue in `4100` IFTA administration revenue (per migration 0047 account creation) | TP-LP-033 (IFTA administration service addendum) | CDM-007, CDM-009 | negative + basis; migration 0047 notes configurable administration and gated approval |
| `supplemental_insurance_charge` | supplemental insurance participation charge | 3 | clearing in `2210` supplemental insurance clearing — migration 0047: premiums remain clearing amounts until insurer/counsel-approved allocation exists; **not automatically carrier profit** | TP-LP-034 (supplemental insurance participation) | CDM-007, CDM-009; insurer licensing/compensation review | negative + basis; clearing-account treatment is machine+policy enforced |
| `ancillary_service_charge` | optional ancillary service charge | 3 | commercial revenue `4200` in responsible entity; commission/referral `4210`/`1150` when externally compensated; clearing `2230`/`1200` for intercompany | TP-LP-036 (optional services election), TP-LP-037 (ancillary terms schedule) | CDM-007 (anti-preselection — affirmative election required), CDM-009 | trigger requires `ancillary_service_charge_event_id` non-null — every ancillary line is machine-linked to a charge event; activation requires election/pricing/legal approval chain |
| `authorized_deduction` | documented miscellaneous authorized deduction | 3 | `2200` | TP-LP-007 (deduction/charge-back authorization) | CDM-009 | negative + basis — the basis text is the control; runbook requires defensibility review |
| `maintenance_reserve_contribution` | contractor-owned maintenance reserve funding | 3 | `2120` contractor-owned maintenance reserve liability | TP-LP-008 (maintenance reserve agreement) | CDM-006 (reserve characterization/refunds) | negative + basis; posts to contractor-owned liability, never carrier revenue — reserve is contractor property |
| `tire_reserve_contribution` | contractor-owned tire reserve funding | 3 | `2130` contractor-owned tire reserve liability | TP-LP-009 (tire reserve agreement) | CDM-006 | negative + basis; contractor-owned liability |
| `legacy_security_escrow_contribution` | pre-migration historical security-escrow evidence only | not usable in new settlements | `2100` only when posting already-migrated historical evidence | TP-LP-010 is a not-used controlled form; canon prohibits security escrow collection | CDM-006 | new insertion is trigger-rejected absolutely as prohibited security-escrow deduction typing; existing rows were rewritten to this legacy type rather than deleted |
| `protected_floor_recoupment` | capped recovery of an earlier protected-floor deferral | 3 — final deduction tier, after chargebacks/other debits | `2200` other authorized deductions clearing | protected-floor deferral ledger and TP-LP-006/TP-LP-029 floor canon | CDM-006/CDM-009 interaction | negative + basis + exact `floor_deferral_id` lineage required; append-only recoupment events must match the settlement line exactly, may occur only in a future protected-floor settlement, remain frozen when disputed, and are database-capped at 25% of positive cash above the weekly floor |

### 2.3 Purchase-credit lines (RR-061 deferred-application accounting)

Migration `0235` header states the doctrine verbatim: receipts create a liability-class purchase-credit obligation; the obligation applies to the financing receivable only at completion/early payoff, or reverses into contractually retained income only on actual equipment-transaction termination. Append-only, strictly per unit.

| Line type | Meaning | Sign rule (trigger-verified) | Ledger interaction | Contractual authority | CDM linkage |
|---|---|---|---|---|---|
| `purchase_credit_accrual` | liability-class purchase-credit obligation accrual | must be **positive** exact credit amounts | liability-class obligation per 0235 doctrine | TP-LP-038/039/040 financing family | CDM-001 — the accrual is the value at risk in the equity-capture analysis |
| `purchase_credit_application` | application of credit to financing receivable at completion/payoff | must be **positive** exact credit amounts | applies against `1310` equipment financing receivable | TP-LP-038/039; TP-LP-020 (title transfer) | CDM-001, CDM-003 |
| `purchase_credit_forfeiture` | forfeiture recognition on termination | must be **negative** AND must carry contractual basis (in the deduction trigger list — verified in 0235 trigger text) | reverses into contractually retained income **only on actual equipment-transaction termination** per 0235 doctrine | TP-LP-041 (default/cure/repossession procedure) | **CDM-001 — TOP counsel item: FMCSA equity capture.** Operations doctrine: informational/noncash in final settlement display; never reduces cash settlement, escrow, or reserve refunds; enforcement blocked pending counsel |

### 2.4 Remaining adjustment/reversal types

| Line type | Sign rule | Notes |
|---|---|---|
| `adjustment_debit` | must not be positive (trigger) | documented debit adjustment; counted in total deductions per `lib/settlements.ts` line 112 |
| `reversal_debit` | must not be positive | correction-workflow artifact |
| `final_settlement_adjustment` | no sign constraint in trigger | final settlement mechanics; governed by final-settlement doctrine in runbook §4 |

### 2.5 Net settlement posting lines (verified in posting code)

`lib/actions/settlements.ts` lines 1058–1068 post: net contractor payable to `2000`; negative-settlement contractor receivable to `1100`; pre-migration legacy security-escrow principal liability `2100` only when historical evidence is being posted; maintenance reserve `2120`; tire reserve `2130`; other authorized deductions clearing `2200`. Verified verbatim.

## 3. Reserve/escrow account doctrine

| Account | Code | Character | Authority | CDM |
|---|---|---|---|---|
| Security escrow principal | `2100` | contractor-owned liability for pre-migration legacy evidence only; new security-escrow accounts are database-prohibited | TP-LP-010 — canon: not used | CDM-006 |
| Maintenance reserve | `2120` | contractor-owned liability — never carrier revenue | TP-LP-008 | CDM-006 |
| Tire reserve | `2130` | contractor-owned liability | TP-LP-009 | CDM-006 |

Interest: escrow/reserve interest accrual exists (`lib/actions/escrow.ts`) with persisted evidence carrying `legalStatus: 'provisional synthetic calculation; production methodology requires counsel approval'` — interest methodology is itself unresolved pending counsel **[CDM-006]**.

## 4. Equipment/financing revenue and expense accounts (ancillary to settlement waterfall)

Verified in migrations: `1300` equipment inventory, `1310` equipment financing receivable, `4300` equipment sale revenue, `4310` equipment financing income, `6300` equipment expected credit loss expense, `6310` equipment repossession/recovery expense, `6320` equipment cost of capital expense, `6100` ancillary direct service costs, `1200` intercompany ancillary receivable, `2230` ancillary collections/intercompany clearing. These serve the equipment-financing ledger cycle, not per-settlement deduction types — listed here for finance-team completeness. Financing-income characterization interacts with CDM-003 (recharacterization/licensing).

## 5. Governance rules for this catalog

1. **Zero invention is a standing requirement.** Any migration adding a line type or account must update this catalog in the same change — treat as machine-checkable documentation governance (implementation-lane action when authorized; same pattern as privacy-spec inventory maintenance).
2. **A line type existing in code is not authority to charge it.** Authority requires: counsel-approved contractual document + completed transaction-specific disclosure + machine enforcement active. Currently zero line types have completed legal authority.
3. **New deduction types require the full chain:** counsel review (does it implicate CDM items?) → contractual document approval → machine trigger update (sign/basis rules) → ledger account mapping → this catalog update → validation evidence.
4. **Anything not in this catalog cannot be charged.** If a charge cannot be mapped to a line type here, it does not exist in the system, and inventing ad-hoc charges through `authorized_deduction` without documented basis is blocked by the trigger's basis requirement plus operational review.

## 6. Counsel-decision dependency summary

| CDM item | Charge types blocked on it |
|---|---|
| CDM-001 (FMCSA equity capture) | purchase_credit_forfeiture enforcement; tractor_payment application doctrine; accrual/application framing |
| CDM-003 (recharacterization/licensing) | tractor_payment, purchase-credit family, financing income (`4310`) |
| CDM-006 (reserve/escrow characterization) | both reserve contributions, prohibited legacy security-escrow evidence handling, interest methodology |
| CDM-007 (anti-preselection/consent) | all optional service charges: eld, fuel administration, insurance, ifta administration, supplemental insurance, ancillary_service_charge |
| CDM-009 (transaction facts/consistency) | every line — exact disclosure completion is a universal precondition |

## 7. Non-authorization restatement

This catalog consolidates machine truth for the finance team. It authorizes no charge, no deduction, no enrollment in any program, and no use of any document. Every entry's contractual authority is provisional pending counsel decisions in the matrix. The machine enforcement described here is necessary but nowhere near sufficient for lawful charging.
