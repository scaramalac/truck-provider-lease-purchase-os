# G1 prep: portal hybrid-model (LP/OO/W-2) awareness inventory — 2026-12-29
Read-only analysis per mission item 3. Byte-verified against canon post-AP-W2 mega-merge.

## Foundation-plane discovery (inventory-critical)
`contract_instances.transaction_type` (0001:296) is **free-text with no check constraint**,
defaulting to `'counsel_unresolved'`. The hybrid-model discrimination column at the contract
plane is unconstrained: any string is storable. Meanwhile the performance plane (0098:8)
carries a rich constrained taxonomy — driver_type in (company_driver, owner_operator,
lease_purchase_contractor, contractor_owned_tractor, additional_contractor_driver,
team_driver) — and acquisition payloads (0250:72) carry 'accelerated_lease_purchase'.
The model vocabulary is fragmented across three planes with three different type-system
strengths: constrained enumeration (performance), payload-convention (acquisition),
unconstrained free-text (contract foundation). G1 hybrid awareness will require model-vocabulary
unification BEFORE portal surfaces can discriminate honestly.

## Surface-by-surface inventory

### 1. Portal home `/portal` (app/portal/page.tsx)
- Contracts query (:35) SELECTS transaction_type but NEVER RENDERS it. The contractor cannot
  see which model their contract is. **Gap G1-P1: model-invisible rendering** — the single most
  important hybrid awareness surface is currently model-silent.
- Compensation rendering is uniform: contractor_percent + accessorial passthrough disclosure.
  Under hybrid models this rendering is correct for LP/OO percent-of-linehaul but WRONG SHAPE
  for W-2 (wages, not percentage) — **G1-P2: uniform compensation composition assumes
  percent-of-linehaul semantics for all models**.
- Weekly operating records (:37) render financing_principal/financing_expense/depreciation —
  LP-specific economic components displayed without model-conditioning. For OO these are
  absent-or-different; for W-2 inapplicable. **G1-P3: LP-flavored financial rendering unconditioned**.
- Trailer rent/tires columns — LP/OO-relevant, W-2-inapplicable, rendered unconditionally.

### 2. Portal agreements `/portal/agreements`
- Financing election artifacts carry `structure` field (:101) — the LP-critical artifact,
  already model-aware at the data plane. Positive instance: financing election IS the
  LP-discriminating artifact and its consent-plane integrity is now verified (echo repair era).
- Onboarding lifecycle order (:34) is uniform across models — hybrid awareness will need
  model-conditioned lifecycle stages (W-2 has no equipment_assignment/payoff_transfer).
  **G1-P4: uniform lifecycle ordering**.

### 3. Portal performance `/portal/performance`
- Disputes + performance data render uniformly. The 0098 taxonomy EXISTS at this plane's
  data foundation but the portal queries do not discriminate populations.
  **G1-P5: performance plane has model taxonomy at data altitude, none at render altitude** —
  the inverse of the usual fabrication pattern; here truth EXISTS but is not surfaced.

### 4. Settlement detail `/portal/settlements/[id]`
- Compensation composition: gross_linehaul + accessorial_pass_through + deductions + net.
  Cent-exact verified (positive-control surface). Under W-2 this entire surface shape is wrong —
  no settlement exists for wage employment. **G1-P6: settlement surface existence itself is
  model-conditioned** — hybrid awareness determines whether the surface should exist at all
  for a given contractor, the deepest conditioning class.

### 5. Statement CSV export `/portal/statement.csv`
- Uniform columns across settlements+escrow+purchase payments. Purchase payment events
  (principal/interest/fee) are LP-purchase-program-specific. **G1-P7: export plane carries
  LP-purchase artifacts unconditionally**.

## Frozen-snapshot interaction (CTO charge-vs-snapshot adjudication)
The frozen execution snapshot is contractual truth. Under hybrid models the SNAPSHOT SHAPE
itself is model-conditioned: LP snapshots carry financing/depreciation components, OO
snapshots carry none, W-2 has no settlement snapshot at all. Blind-derivation verification
(gino's G1 protocol) will need model-conditioned oracle derivation — the oracle cannot derive
expected compensation without knowing the model, and the model itself must come from
verify-then-render truth, never param/echo.

## Summary grading
| Surface | Current awareness | G1 conditioning depth |
|---|---|---|
| Portal home contracts | model-invisible (G1-P1) | render |
| Compensation composition | uniform-assumes-percent (G1-P2) | composition shape |
| Weekly financials | LP-flavored unconditioned (G1-P3) | component presence |
| Agreements lifecycle | uniform ordering (G1-P4) | stage existence |
| Performance | taxonomy-at-data-not-render (G1-P5) | population scope |
| Settlement detail | existence-conditioned (G1-P6) | surface existence |
| Statement CSV | LP-artifacts unconditional (G1-P7) | column presence |

Seven gaps, three conditioning classes: render-conditioning (P1/P5), composition-conditioning
(P2/P3/P7), existence-conditioning (P4/P6). Existence-conditioning is the deepest — G1 cannot
be retrofitted as render-branching alone; surface routing itself is model-dependent.
Prerequisite: model-vocabulary unification across the three fragmented planes.
