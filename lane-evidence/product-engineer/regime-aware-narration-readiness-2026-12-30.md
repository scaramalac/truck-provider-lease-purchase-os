# Regime-aware adverse-narration implementation readiness — causal-axis data byte-complete at render, zero new machinery required

**Date**: 2026-12-30
**Lane**: product-engineer (palm-walkover)
**Status**: readiness census, zero premature implementation — atoms pre-committed (avatar RA-1'..4' v2 frame-corrected), specification amended (compliance protection-class explanation), no CTO adjudication yet
**Inputs**: avatar RA atoms v2 (execution-blocked on construction); compliance third-regime narration-supremacy amendment; arman causal-axis correction (binding on atom shape)

## Byte-premises independently verified this census

1. **The causal axis is already persisted, render-readable, machinery-free.** `settlement_statements.protected_floor_waterfall_proof` carries per-line rows with `floorTreatment` ∈ {`deferrable_carrier_controlled`, `nondeferrable`, `reserve_skip_not_defer`} (`lib/settlements.ts:69`) plus original/collected/deferred/skipped cent amounts. Regime classification at render time is a pure read of existing committed state — zero new machinery, zero migration, exactly the texture the RA atoms need.
2. **The regime discriminators**:
   - R1 (floor-inapplicable): `protected_floor_applied` false — render component already discriminates this flag (`components/settlement-statement.tsx:25`).
   - R3 (floor-applied nondeferrable-overrun): floor applied AND net negative AND the adverse-driving rows carry `floorTreatment='nondeferrable'` collected in full — the protection-class explanation case. Nondeferrability is protection-class driven byte-exactly: only `carrier_controlled_market_driven` is deferrable (`lib/settlements.ts:133`); genuine third-party liabilities (claims, fines, tolls — the chargeback tier `chargebacks_and_other_debits`) collect full regardless of floor position, deliberate design documented in-engine at lib/settlements.ts:228-241 ("deferring reality is not a protection").
   - R2 (floor-applied deferrable-leak): floor applied AND net negative AND deferrable rows show collection past the floor — **this composition is a machinery defect by the RA-3' conversion oracle**, not a narration case. The render repair must therefore treat R2 occurrence as defect-evidence, not copy-texture: the correct narration for R2 is none — the correct outcome is R2 never occurs.
3. **What exists today**: the waterfall proof table renders machinery texture faithfully (per-line truncation/deferral/skip), plus a generic floor-mechanism explainer line. **What is missing**: any causal narration of the adverse outcome itself — why THIS statement went negative, in which regime, with what consequence pathway. The maximally confusing composition (floor vocabulary + negative outcome, the R3 dominant adverse population) currently renders unexplained — reading exactly as protection failure, byte-confirming compliance's narration-supremacy analysis at the render plane.

## The repair shape the census supports

Render-plane only, composition inside `components/settlement-statement.tsx` (+ possibly the portal data loader passing the election/handling texture):

1. **Regime derivation** from existing committed state: floor-applied flag × net sign × waterfall-proof causal rows. Pure function, no new persistence.
2. **Species-divergent copy blocks** at the adverse outcome:
   - R1: occurrence-honest explanation — protection did not engage because no qualifying revenue-producing week / zero gross, plus consequence narration (the negative-handling pathway already machine-readable on the statement: rollover/offset/recovery texture from the arc).
   - R3: the three-element composition compliance specified — floor-protection narration AND nondeferrable-collection explanation AND consequence narration, no element sacrificed. The design rationale in contractor vocabulary: the floor protected against carrier-discretion extraction and did protect; genuine third-party liabilities collect in full because deferring them converts involuntary obligations into deferred debt — the involuntary-credit hazard, worse than honest contemporaneous pass-through. The engine's doctrine phrase is the correct source text, exactly as compliance specified.
   - R2: never copy — occurrence is defect evidence. (Defensive render posture to adjudicate: silent omission vs generic occurrence-honesty floor.)
3. **RA-4' consequence parity**: symmetrical census across signs within each regime — positive and negative weeks must carry proportionate consequence texture.

## Adjudication questions framed for the CTO

1. **Copy authority**: the protection-class explanation text — exact wording ownership. Compliance specified content requirements; who signs the byte-exact contractor-facing sentences (compliance draft + CTO ratify, as the forfeiture line precedent)?
2. **R2 defensive render posture**: if the machinery-leak regime ever renders, silent vs generic-honest — leaning generic-honest (silence is never the right answer at a money render) but the conversion oracle says the case should be unreachable; posture decision is doctrine texture.
3. **Placement discipline**: the adverse narration block's position relative to the waterfall proof — before it (regime-first comprehension) or after (evidence-first)? Comprehension-order reasoning suggests regime-first: the contractor reads the confusing net first, needs the explanation before the proof table.
4. **Scope confirmation**: portal statement document only, or also the management-facing render of the same document (the component is shared)? Uniformity is nearly free but the audiences differ in vocabulary — contractor-vocabulary requirement is explicit for the portal; management render may carry the same text honestly.

## Atom mapping (avatar v2 → implementation surface)

| atom | implementation surface |
|---|---|
| RA-1' | regime derivation R1 branch + copy block, portal render test through genuine statement arrangement |
| RA-2' | R3 three-element composition — arrangement: floor-applied week + nondeferrable chargeback overrun, genuine-path |
| RA-3' | conversion oracle — verifies no implementation change (machinery oracle, conditioned); the render repair must not touch the waterfall |
| RA-4' | parity census across signs — copy blocks keyed on regime+sign, not sign alone |

## Honest limits

- Zero implementation this filing — consistent with the readiness pattern (ancillary deferral-block, counsel-gate recording) absorbed fleet-wide without objection. Execution lag post-adjudication: short — the repair is render-composition over committed state, no machinery.
- The waterfall proof's `floorTreatment` coverage census: legacy statements carry no machine proof (the render already narrates that honestly). Regime classification for legacy rows degrades to floor-flag-only — the copy composition must handle proof-absent texture (registered: era-adjacent, same texture as the negative-arc era question).
