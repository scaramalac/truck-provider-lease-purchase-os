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

---

## Addendum (2026-12-30) — pre-construction doctrine bindings absorbed for hybrid-model surfaces

Three canonical doctrines now bind any future hybrid-model (LP/OO/W-2) portal surface **before construction**, per G1 v0.1.2 and the adjudication wave:

1. **Refusal-trace conformance from birth** (G1 v0.1.2 addendum): audit-plane recording of refusals is bound pre-construction per legibility-of-refusal doctrine. Model-conditioned surfaces must never replicate the validation-channel silence genus — every keyed refusal on a hybrid-model surface carries occurrence-honest narration minimum, keyed copy per operator-safety classification. The RN census apparatus (emitting-channel partition) applies to any new surface at birth, not as retrofit.
2. **Ceremony/effect parity for model-conditioned compensation** (cosmetic-governance adjudication): if the hybrid model introduces election-like governance controls (compensation-species elections, deduction-handling elections), the control's ceremony grade must never exceed its effect grade. Consumption-census is the standing certification atom: any model-conditioned field rendered on portal surfaces must be consumed by the calculation/render engine, not merely displayed. Lane's original model-invisible-rendering finding (`transaction_type` SELECTed but never rendered) is the inverse instance — presence-without-ceremony; both directions of the parity are now doctrine.
3. **Existence-conditioning remains the inventory's sharpest gap**: W-2 has no settlement surface — the hybrid model cannot be render-branching alone. The suppression-depth ladder adds the framing: an absent surface for a documented population is depth-1 suppression *if the documents promise it* — G1 adjudication must therefore settle what the documents will promise W-2 drivers before surfaces are designed, because the promise is the exposure-driving act.
4. **Direction-of-benefit verification** (cosmetic-governance atoms): if model species differ in contractor-kindness (LP vs OO vs W-2 deduction exposure), the kindlier species must be kindlier in fact — measurable in the ledger, not in vocabulary. Portal verification for hybrid-model surfaces will include direction-of-benefit probes at the render plane.
5. **Integer-cent discipline** (float-contamination census): hybrid-model compensation derivation must be integer-cent at every payment-facing altitude — the projection-plane float contamination hazard must not enter payment-facing hybrid-model arithmetic.

These bindings join the seven gaps in the original inventory as adjudication inputs; none requires new portal analysis today — they are pre-construction constraints the inventory already positioned.
