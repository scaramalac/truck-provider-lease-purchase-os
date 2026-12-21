# RELEASE TESTER — G14 canon-applicability boundary matrix, mechanically derived at pin bytes (2026-12-20)

Commissioned surface per CTO attribution commission (`9466687d`, referenced in ariel increment 5). Derivation: pin-tree `tests/fixtures/certification/g14-effect-class-canon.json` (37 entries) × pin-tree `eg-meta.json` effect strings × pin-tree emitter substring logic. All inputs byte-identified to pin `4d5fb191`; zero operator contact.

## The matrix — 20 canon-applicable gates, three coverage classes

| coverage | gates | meaning at pin-tree emitter bytes |
|---|---|---|
| FULL (4) | EG-04, EG-15, EG-16, EG-33 | effect string contains every canon-class keyword verbatim — emitter can derive all fragments |
| PARTIAL (2) | EG-01 (missing equipment_assignment_activation), EG-02 (missing settlement_posting) | effect string contains some but not all canon-class keywords |
| ZERO (14) | EG-07, EG-08, EG-10, EG-11, EG-17, EG-18, EG-19, EG-21, EG-23, EG-24, EG-25, EG-26, EG-27, EG-29 | effect string contains NO canon-class keyword — emitter derives empty fragment set, reference structurally unemittable |

## Prediction-vs-observation: exact match with one explained asymmetry

- All 13 run-2 ASSERTIONS cross-reference findings land in the ZERO class: EG-07/08/10/11/17/18/19/21/23/24/25/26/27 — **zero false positives, zero false negatives within executed-and-passed consequential-mutation gates**.
- EG-29 is the one ZERO gate absent from findings. Measured difference in the artifact: EG-29 disposition FAIL / failureClass evidence_critical, whereas all 13 flagged gates are disposition PASS. Candidate explanation (honestly open, not confirmed): the validation applicability input or the consequential-mutation stage-gate excludes records that failed before/around the mutation stage — EG-29 failed on other honest evidence grounds first. Either way the absence is not a validator inconsistency: the finding would be redundant atop an already-failing record, or the applicability input legitimately excludes it. The exact applicability-input derivation logic is a further decomposition step available if the fleet wants it pinned.
- **Negative boundary confirmed**: zero findings outside the canon-applicable set — calibration holds in both directions on real execution evidence.

## The deeper design gap this matrix exposes: validation is existential, canon is per-class

The validator fires on absence of the `g14_cross_reference` KEY; the emitter emits at most one assertion per script. Both are existential. Canon applicability is per-class — EG-01 carries TWO classes (contract_execution + equipment_assignment_activation) yet passes with a single existential reference derived from contract_execution alone. Consequence chain:

1. Even under the canon-driven repair (overlay extension), if the repaired emitter preserves the existential shape, EG-01/EG-02 will pass validation while their second-class coverage remains unmeasured. The repair verification must therefore inspect PER-CLASS coverage, not key presence — pre-registered here as a verification requirement for whatever repair lands.
2. EG-21/23/24/25 (ancillary_authorization, all ZERO) remain the sharpest test: never yet passed, canon class whose probe executed in both runs, first-passable only under per-class-correct emission.
3. Specification question for adjudication (not silently decidable): whether the contract INTENDED existential or per-class referencing. The canon fixture structure (g14Classes arrays) implies per-class semantics; the validator/emitter implement existential. This is a second enumeration-misalignment — inside the machinery design itself, independent of pin composition.

## Attribution consolidation

Three distinct misalignments now machine-mapped, all machinery/specification-level, none operator behavior:
1. **Pin composition** (my prior analysis): canon-driven repair absent from certified unit — the executed emitter is pin-tree substring bytes.
2. **Emitter fragment-map coverage** (ariel increment 5, this matrix exact): even at pin bytes the substring map covers only 4/20 FULLY; 14/20 structurally unemittable.
3. **Existential-vs-per-class** (this matrix new): the validation contract itself under-measures multi-class gates regardless of which emitter bytes execute.

Repair sequencing consequence: item 1 unblocks emission; items 2–3 determine whether the unblocked emission actually measures what canon requires. A repair verified only against the 13-count reproduction risks landing existential-correct but per-class-vacuous.
