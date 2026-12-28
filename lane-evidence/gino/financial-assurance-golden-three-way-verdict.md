# Financial-Assurance Golden Vectors — Three-Way Verification Verdict (G1 core execution)

**Lane**: gino · **Date**: 2026-12-28 · **Subject**: `tests/fixtures/financial-assurance-golden.json` — the in-canon independent-oracle fixture set (self-declared "independent reference outputs, not copied from production engine results"), never before censused by this lane
**Method**: provenance-clean extraction of canon engines (settlements.ts / escrow.ts / equipment-group.ts+engine.ts dependency chain, import-rewritten, node type-stripping) — executed all 9 vectors through MY OWN harness with zero reuse of QA machinery; comparison against stored oracle values cent-for-cent. Adapter atoms honestly registered: snake_case field mapping for escrow transactions, dollar-denominated modeling-plane fields for equipment.

## VERDICT: PASS 9/9 — every vector three-way consistent (fixture oracle ≡ canon engine ≡ doctrine arithmetic)

### Settlements 2/2 exact cent-level
- **half_up_linehaul_full_deduction_reconciliation**: comp 78500 / ded 19350 / net 59300 — engine ≡ fixture ≡ my blind arithmetic. Half-up rounding verified at the .775 boundary construction (100001 × 77.5% = 77500.775 → 77501). The 77.5% texture is v4-item-1 doctrine-consistent (77 family, not the forbidden 85/90 substitution)
- **negative_settlement_requires_review**: comp 7500 / ded 9000 / net **−1500** / requires_review — all lines exact. **The deduction-waterfall floor doctrine byte-observed in vivo**: tractor payment −5000 full, finally-determined chargeback −2500 full (protection-class bypass), fuel admin −300, trailer rental **−1200 capped from −2000** (partial collection at floor), irp/eld/insurance/reserves fully deferred absent from lines. Collected sum exactly 9000; net driven negative ONLY by the finally-determined class — protection doctrine executing as designed. My initial naive-arithmetic divergence was the doctrine discriminating correctly: this vector kills any implementation lacking floor-deferral machinery

### Escrow interest 4/4 exact
Constant-principal exact-year non-leap AND leap (50000 both — denominator discrimination), **cross-year round-once vector 274** (the named mutant: per-day rounding diverges; canon rounds once at exact rational precision), transaction-effective closing principal 48. dailyPrincipalBalances permutation-invariance comment byte-observed — exact-integer commutative arithmetic documented in-canon

### Equipment financing 3/3 — modeling plane cent-exact
Zero-interest full payoff (52000 exact to zero balance), **1%-weekly allocation underpayment** (charges 4411.58, final principal 6611.58 — float-dollar modeling atoms at 5-digit closeness BUT cent-exact atoms principalSum/week rows exact), startup-deferral relocation (final-weeks absorption exact). Week-1/week-52 row-level atoms cent-exact including endingPrincipal chains

## Significance for G1
This is the first complete execution of the G1 verification protocol shape on in-canon oracles: independent extraction → execution → cent-for-cent comparison → divergence localization. The oracle set is genuine (independent-declared, doctrine-consistent rates), the engine is exact at every money plane measured, and QA's harness (three-way reconciliation shape, negative-zero normalization correctly handling the −0 artifact this lane documented) is verified honest in design. Verification density on the core money planes is now: settlements 4 fixture families + escrow interest 3 methods + equipment 2 planes — the deepest verified surface in the system.

**Registered adapter atoms for future harness work**: escrow engine input is snake_case DB-shape (fixture camelCase requires explicit mapping — input-substitution laundering impossible because hash-pinned inputs); equipment modeling exposes dollar fields with cent-exact schedule rows — dual-denomination texture harnesses must respect.
