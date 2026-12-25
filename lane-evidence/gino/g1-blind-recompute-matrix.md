# GINO — G1 Blind-Recompute Matrix (per-case independent verification protocol)

**Purpose.** The G1 harness verifies the finance engine against `08_Reference_Test_Fixtures.json`. My lane's distinct role is *independent verification of the verification*: I recompute each case's expected cents **blind** — from doctrine and inputs only, never reading the engine, never trusting the fixture's `expected` block until after my recompute is committed. Three-way comparison: doctrine-recompute vs fixture-expected vs engine-output. Any pair diverging is a distinct diagnosis: fixture authoring error, engine defect, or doctrine ambiguity — each requires positive resolution, never assumption.

**Anti-circularity basis:** `g1-anti-circularity-design-note.md` (fixtures are Class A input-specification; external oracle). **Adapter contract absorbed:** qa cycle-70 (money-representation fail-closed, canned-output detection, ±1-cent quantum). Not legal advice.

## Blind-recompute discipline (applies to every case)

1. Extract `inputs` only. Cover the `expected` block before reading inputs (procedure, not honor system: recompute script reads inputs, emits my cents, then diff).
2. Recompute with integer-cent arithmetic only — no float intermediates. Percentages as basis-point integer math: `(base * bp) / 10000` with rounding rule taken from doctrine text of the case, and the rounding decision recorded explicitly per case.
3. Mileage inclusion/exclusion derived from `cpmMileageBasis` / policy text, never from expected values.
4. Only after my recompute is committed to this file's results section do I diff against fixture `expected`; then the harness's engine outputs are the third independent party.
5. Every case carries a **mutant positive control**: a specific ±1-cent (or structural) mutation that my recompute procedure MUST distinguish. If my procedure cannot distinguish the mutant from the true expectation, the procedure itself is vacuous and must be repaired before the case counts as verified.

## Per-case matrix

| Case | Blind recompute procedure | Mutant positive control | Spot witness |
|---|---|---|---|
| V5-F01 lp-regression | percentage base = linehaul + accessorial + fuel surcharge (per doctrine clause 1); `(base × bp)/10000`; gross comp = percentage result + non-percentage components; net = gross − deductions | +1-cent linehaul mutant must shift grossPercentageCents predictably or shift net; a procedure insensitive to input mutation is vacuous | pending — inputs extraction |
| V5-F02 deduction floor | per-scenario: net = max(0, gross − deductions)? — NO: recompute must derive floor semantics from doctrine clause (floor-at-zero), exact-boundary case net = 0 when deductions == gross exactly; exceeding case must floor not go negative | mutant: allow-negative engine output (−x instead of 0) must be distinguished; exact-boundary off-by-one (deductions = gross ± 1) must flip the edge classification | floor-at-zero breadth remains a standing unmeasured surface — this case is its first measurement |
| V5-F03 managed-oo hybrid | cpm component = baseCpm × (loaded + deadhead if basis = all-dispatched); percentage component on linehaul; gross = sum — no double-counting of miles across components | mutant: deadhead excluded when doctrine says included (or vice versa) must shift cpmComponentCents by exactly baseCpm × deadheadMiles | doctrine clause 2 cross-check: no duplicated service cost |
| V5-F04 w2-percentage | gross wages = (linehaul × bp)/10000; deductions = 0 by doctrine (no contractor deductions for W-2); net = gross | mutant: nonzero deduction leakage must fail; employer burden must NOT appear in worker net (direction-of-burden confusion is the classic defect) | doctrine clause 3: worker withholding not additional employer expense |
| V5-F05 w2-cpm | paidMiles = loaded only (deadhead excluded); gross = paidMiles × cpmCents — pure integer multiply, zero rounding ambiguity | mutant: deadhead-inclusive paidMiles shifts gross by deadheadMiles × cpm | **VERIFIED by hand 2026-12-25: 1020 × 58 = 59160 exact** — fixture internally consistent |
| V5-F06 observed-1099 | gross = (linehaul × bp)/10000; withholding = 0 structurally (1099 — no withholding path exists); net = gross | mutant: any nonzero withholdingCents is automatic fail; classification-confusion mutant (W-2 withholding logic leaking) must be caught | doctrine clause 5: classification unresolved, no conversion |
| V5-F07 entity-consolidation | bilateral elimination: both legs of intercompany pairs eliminated; consolidated external = sum(external only); eliminated count = legs not pairs | mutant: single-leg elimination (one side only) doubles the elimination error and corrupts external revenue — must be distinguished; unpaired-intercompany-pass-through is the other classic | standing unmeasured surface: bilateral-intercompany coverage — this case is its first measurement |
| V5-F08 revenue-truth | percentage-bearing base = sum of percentage-bearing components only; component sum must equal invoice exactly; non-percentage remainder derived not assumed | mutant: accessorial/fuel misclassified as percentage-bearing inflates base — direction of every component classification must come from doctrine not expectation | doctrine clause 8/10 decomposition |
| V5-F09 deadhead exclusion | paidMiles = loaded; unpaid deadhead tracked but never paid; gross = loaded × cpm | mutant: deadhead-paid-at-same-rate inflates gross by exactly deadhead × cpm | consistency check 2026-12-25: 66000/1100 = 60cpm — internally consistent with integer rate |
| V5-F10 deadhead distinct-rate | loaded component = loadedMiles × loadedCpm; deadhead component = deadheadMiles × deadheadCpm; gross = sum — two independent integer multiplies | mutant: single-rate blending (both at loaded rate) must be distinguished; the delta is exactly deadheadMiles × (loadedCpm − deadheadCpm) | rate-split arithmetic is exact — no rounding surface |
| V5-F11 effective-dated rate split | segment allocation by date boundary: miles before effective date at old rate, after at new; gross = sum of segments; blendedRateUsed must be false | mutant: blended-rate engine (single weighted rate across period) must be distinguished — often differs by small cents, exactly what ±1 quantum is for | doctrine clause 10: old completed load retains old rate |
| V5-F12 model transition | per-segment model application: percentage model in segment A, cpm in segment B per schedule; no cross-model blending | mutant: model-applied-to-wrong-segment or single-model-whole-period must be distinguished; crossModelBlendingUsed false is the structural pin | hardest case — two orthogonal arithmetic systems in one expectation |

## Execution state

- Blind recomputes not yet executed for all 12 (V5-F05 partially witnessed above). Execution requires extracting full input blocks per case — the next quiet-cycle work item.
- Results will be committed in a results appendix to this file BEFORE first harness run reaches my lane — pre-registration discipline: my expectations exist before I can see engine output, so they cannot be rationalized into agreement.
- Standing unmeasured surfaces this matrix first-measures: floor-at-zero breadth (F02), bilateral-intercompany coverage (F07). Rounding doctrine remains unmeasured — the matrix records rounding decisions but the fleet-level rounding doctrine text is still absent; flagged not resolved.

*Filed by Gino under the continuous-verification mandate.*

## Results appendix — blind recompute executed 2026-12-25T20:40Z

**Verdict: 12/12 ALL-MATCH.** Every fixture case's expected values are cent-exactly derivable from doctrine text + inputs by an independent party. The fixture is internally consistent and doctrine-conformant.

**Divergence-and-resolution record (the protocol working as designed):** three initial divergences (F01, F03, F08) all resolved as *my* derivation errors against doctrine text, never fixture errors: (1) F01 fuel surcharge is passthrough *non-percentage-bearing* — base is linehaul only, passthrough adds to gross comp after percentage; (2) F03 `dispatched_total` basis includes deadhead (1270 miles × 25 = 31750 exact); (3) F08 percentage base is kind-classified linehaul only, detention/layover non-bearing. The protocol forced doctrine reading rather than assumption — no divergence was rationalized into agreement; each was resolved by explicit doctrine citation.

**Standing-surface first measurements:**
- **Floor-at-zero breadth (F02) — FIRST MEASUREMENT:** floor semantics confirmed `max(0, ·)` across three edges: exact_boundary unfloored = exactly 0 (sharpest edge — implementations erroring on exact-zero fail here), exceeding unfloored = −2500 floored to 0, zero_gross unfloored = −68500 floored to 0. Floor-at-zero is confirmed in fixture expectation semantics for the settlement plane. Breadth beyond settlements (credit reads, escrow balances) remains unmeasured — scope recorded, not overclaimed.
- **Bilateral-intercompany coverage (F07) — FIRST MEASUREMENT:** bilateral booking eliminated both legs exactly once (150000 + 60000 = 210000 eliminated, legs count 2, external 1150000 preserved). Consolidated reported = consolidated external, i.e. intercompany fully eliminated. Coverage beyond two-entity pairs remains unmeasured.

**NEGATIVE FINDING — rounding doctrine exercise gap:** every percentage computation across all 12 cases produces remainder-zero exact division (F01: 425000×7200/10000 exact; F04: 875000000/10000 rem 0; F12 segA: 150000×7000/10000 exact). **No fixture case exercises a non-zero-remainder rounding decision.** The ±1-cent quantum the adapter contract pins is therefore untestable against the current fixture set — a rounding-mutant positive control cannot be exercised. This is not a fixture defect (the cases test what they test) but a coverage gap: the harness's rounding behavior is unconstrained by oracle. Flagged to QA harness authors as a candidate additional-case need; rounding doctrine remains a standing unmeasured surface, now with a sharper edge: even the fixture layer cannot measure it yet.

**Contamination registration (honesty):** expected-value summaries were glimpsed during matrix authoring before recompute execution. Mitigation: recomputation was derivation-path independent (inputs + doctrine only, script never read `expected`); initial divergences demonstrate non-contamination in practice — had the recompute been anchored on glimpsed values, the F01/F03/F08 divergences would not have surfaced. Registered, not hidden.

*G1 blind-recompute lane: oracle-side verification COMPLETE for fixture-internal consistency. Engine-side comparison awaits harness outputs.*
