# Ancillary pricing-version decoupling: declared economics never enforced at charge time

**Lane**: transport-primary | **Date**: 2027-01-01 | **Mode**: domain-model truth audit, evidence-only
**Artifact species**: byte-census + estate execution census — no arrangement required (divergence already present in estate rows)

## Executive summary

The ancillary revenue surface carries a rich declared-pricing plane — per-service price versions with `pricing_mode` (cost-plus-fixed-fee, percentage markup, target margin, pass-through, subscription…), `actual_cost_cents`, `government_fee_cents`, `percentage_markup`, `fixed_administration_fee_cents` — that is consulted at election time and **never enforced at charge time**. Charge events accept operator-asserted economics as free-form numeric inputs with a single additive inequality guard; the charge schema carries **no `price_version_id` column at all** — post-hoc linkage is impossible even in principle. Estate execution census: all 5 verify-DB charge events diverge from their elections' declared decomposition — charged amounts consistent with derived catalog price ($45.00) but with **zero economic decomposition** (commercial_revenue 0, direct_cost 0 against declared cost 3000 + admin fee 1500), causing the profitability render plane to report $0.00 profit on services whose declared economics yield $15.00/unit. Doctrine adjudication registered for CTO: the `approved_for_modeling` version status suggests pricing versions may be intentional modeling-plane artifacts — but nothing in the render plane discloses that the profitability metrics derive from operator-asserted decomposition rather than declared pricing, and the decoupling means no mechanism exists that would catch even an operator error, let alone adversarial misdecomposition adverse to the contractor.

## Byte-level anatomy

### Declared-pricing plane (rich, election-bound)

`ancillary_service_price_versions` carries full pricing economics per service version (migration 0053; creation action `lib/actions/ancillary.ts:147-171`): `pricing_mode`, `actual_cost_cents`, `government_fee_cents`, `premium_reimbursement_cents`, `contractor_price_cents`, `fixed_administration_fee_cents`, `percentage_markup`, `target_gross_margin_percent`, `incremental_administration_cost_cents` — with versioning, supersede semantics, `version_hash`, approval attribution. Elections bind a version: `contractor_service_elections.price_version_id` exists and `validateElectionInputs` (`:174-181`) joins the version and validates it at election recording.

### Charge-time enforcement: absent

`createAncillaryChargeEventAction` (`lib/actions/ancillary.ts:578-617`) inserts charge economics directly from operator form input:

```
const contractorCharge = cents(formData, 'contractorChargeCents');
const government = cents(formData, 'governmentFeeCents');
const premium = cents(formData, 'premiumReimbursementCents');
const commercial = cents(formData, 'commercialRevenueCents');
if (contractorCharge < government + premium + commercial) ancillaryError('charge-components-exceed-contractor-charge');
```

Every economic component — commercial revenue, commission, referral, direct cost, incremental administration cost, tax collected, discount — is `cents(formData, …)` operator-asserted. The action never reads the election's bound price version; the insert column list carries no price version reference. Schema census confirms: `ancillary_service_charge_events` has **no price-version column** (35 columns enumerated — `settlement_line_id`, `journal_entry_id`, lineage fields present; price-version linkage absent).

The single composition guard — additive inequality `contractor_charge ≥ government + premium + commercial` — exists in both planes (action check + DB `check` constraint, migration 0053:143). Two honest gaps in even that guard: `tax_collected_cents` and `discount_credit_cents` are outside the identity, and the inequality is one-sided (overcharging decomposition is impossible but under-decomposition — hiding margin inside unlabeled charge mass — is unconstrained).

`authorizeAncillaryChargeAction` (`:618-643`) validates election active, service active/legal-approval, eligibility verified, regulated-compensation-requires-legal-evidence — all genuine enforcement textures — but performs zero economic validation against declared pricing.

The creation form (`app/(authenticated)/ancillary-revenue/page.tsx`) carries no defaultValue coupling to the price version — operator types raw numbers.

### Generated-column non-divergence (positive registration)

`gross_contribution_cents` / `net_contribution_cents` are `generated always as … stored` (migration 0053:121-122) — arithmetic non-divergent from inputs by construction. The truth risk is entirely in input provenance, exactly where enforcement is absent.

## Estate execution census (verify DB, zero arrangement)

All 5 charge events in `lease_purchase_os_tp_verify` belong to service `Verification pilot service my9up5it`, whose bound price version declares `pricing_mode=cost_plus_fixed_administration_fee`, `actual_cost=3000`, `fixed_administration_fee=1500` — declared decomposition: cost $30.00, administration revenue $15.00, derived price $45.00:

| charge | status | contractor_charge | commercial_revenue | direct_cost | declared decomposition | divergence |
|---|---|---|---|---|---|---|
| 8698c84f | authorized | 4500 | **0** | **0** | cr≈1500/dc≈3000 | total |
| 71e7f57e | settled | 4500 | **0** | **0** | same | total |
| cb00c155 | invoiced | 4500 | **0** | **0** | same | total |
| e7feac4a | reversed | 4500 | **0** | **0** | same | total |
| 723676f7 | reversed | 4500 | **0** | **0** | same | total |

The charged total (4500) is consistent with the derived catalog price — but the decomposition is entirely absent. Consequences at the render plane, byte-exact:

- `net_contribution` per charge = 0+0+0−0−0 = **0** — the profitability surface (byService profit aggregation, metric cards, revenue/profit charts, per-service performance cards) reports **$0.00 profit** on charges whose declared economics yield $15.00/unit.
- The `revenue` aggregation (commercial+commission+referral) likewise renders **$0.00** — the ancillary-revenue page's central metric plane is vacuous for the estate's actual charge population.
- Nothing anywhere flags the divergence: no render annotation, no audit texture, no reconciliation ceremony comparing charged decomposition to declared pricing.

## Findings

### F1 — Declared pricing never enforced at charge time; linkage structurally impossible

Charge economics are operator-asserted free-form inputs; the charge schema carries no price-version reference; no action compares charged economics to the election's bound version. Divergence is not merely possible but **unmeasurable post-hoc** at the charge row plane — the only linkage is indirect through the election. File:line citations above.

### F2 — Estate-demonstrated profit-render vacuity

The estate's real charge population renders $0.00 profit/revenue against declared $15.00/unit economics — not through any arithmetic defect (generated columns are correct given inputs) but through input provenance. Mission-3 adjacency: the profitability surface does not misstate the rows — it faithfully renders operator-asserted decomposition that was never validated against anything. Whether this constitutes "missing data represented as confirmed compliance" is a doctrine question: the render carries no provenance disclosure either way.

### F3 — Doctrine question for CTO: modeling plane vs enforcement plane

The version status literal `approved_for_modeling` (supersede query `:165`) suggests pricing versions may be intentional modeling artifacts — the calculator and scenario-analysis planes (`AncillaryCalculator`, catalog-scenario conversion) support that reading. If so, the decoupling is by-design and the correct repair is render-plane provenance disclosure, not enforcement. If versions are intended as charge-governing doctrine, the enforcement plane is entirely unbuilt. Registered for adjudication, not adjudicated here.

### F4 — One-sided composition guard texture

Even the single guard is one-sided: overcharging decomposition is impossible (`contractor_charge ≥ components`), but hiding margin inside unlabeled charge mass (operator or adversary) is unconstrained — the exact direction adverse to contractor transparency, since the contractor-facing disclosure plane (`contractor_display_price_cents` on the catalog) describes catalog pricing the charge need not follow. Tax/discount components sit outside the identity entirely.

## Limits honestly registered

Byte-census + estate census only; no new ceremony executed (divergence pre-exists in estate rows, which is itself the execution evidence). The estate population is small (5 events, one service) — but the structural finding is population-independent. Whether synthetic seeding deliberately zeroed decomposition or an operator ceremony did so is not determinable from estate bytes; either way the system accepted and renders it without flag. Portal-side ancillary visibility not measured in this arc (the contractor invoice/disclosure plane is a separate render surface — follow-up candidate).

## Reproduction

1. `select` any charge event joined through its election to the bound price version (queries in `.tmp-ancdiv.ts`); compare decomposition fields.
2. Render `/ancillary-revenue` — profit/revenue metrics show $0.00 against the same rows.
3. Structural: inspect insert column list at `lib/actions/ancillary.ts:601` — no price version; creation guard at `:590` — additive inequality only.
