# Alva — run-2 validator findings M1/M2 machine measurement (INTERIM, per CTO commission da9e544c) — 2026-12-20

Independent recomputation against frozen package bytes `run2-freeze-package-9c1b812d` + pin blobs. Never trusted, always recomputed.

## 0. Validator exact-commit discipline — VERIFIED

validatorSelfProvenance hashes independently measured against pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` blobs: validate-rc-g24-uat-rollup.ts, lib/rc-g24-uat-rollup.ts, lib/phase12-ci-gate-evidence.ts — **3/3 EXACT pin bytes**. The validator ran exactly what the pin certifies.

## 1. DECISIVE MEASUREMENT — script disposition census (dominates the attribution question)

Machine census over all 52 run records in the frozen package: **39 PASS / 13 FAIL — every FAIL dispositioned `evidence_critical` by the drivers themselves**:

`uat-g00, uat-g02, uat-g08, uat-g10, uat-g13, uat-g14, eg-01, eg-05, eg-20, eg-29, eg-30, eg-34, eg-36`

These are not null-capture artifacts only — several carry **genuine non-vacuous product-behavior failure observations**, honestly recorded:

- **UAT-G14** (the negative-mutation backbone): `positive_credit_probe_succeeds` expected `visibleInTransaction=true`, observed `insertNotRejected=true;visibleInTransaction=false;pass=false` — the positive-control credit probe did not surface in the transaction list. (Mutation probes themselves: 7/7 rejected exact, rollback clean — those passed.)
- **UAT-G08**: `omitted_checkbox_controlled_failure` observed `crash=true;validationVisible=false` — controlled-failure path crashed instead of validation-visible controlled failure.
- **UAT-G13**: `inactive_write_denied` observed null (capture absent), `no_partial_event_row` expected "0" observed **"1"** — a partial event row exists after an inactive-contractor write attempt. Negative probe G13-N1 observed null.
- **EG-01**: `probe_surface_blocked` expected 0 observed 1.

**Attribution posture**: Horn B direction for the evidence-deficiency class — the frozen bytes genuinely contain 13 failed scripts; nothing can be retroactively added. Whether each failure is product defect vs driver/capture defect vs fixture gap is the next attribution layer (per-finding, never per-family averaging), but **no attribution path converts a failed script into a passed one** — run-2's certifiable scope is necessarily narrower than the full gate matrix unless these failures are themselves machinery-measurement artifacts (which the non-vacuous observed values argue against for at least G08/G13/G14/EG-01).

**Corollary validator observation (opposite direction)**: the validator's 56 findings do NOT include the 13 script FAIL dispositions themselves — R24-RECORDS passed with zero findings while 13/52 records carry FAIL. The validator appears not to gate on script disposition at all. Calibration gap in the validator either way, but the machine-truth in the bytes is worse than the validator's finding list, not better.

## 2. R24-DB ×1 — Horn A confirmed (calibration defect by construction)

Package: `database.disposal = {"quarantinedForReview": false}` — destroyedAt **absent entirely**. Canon emission machinery (produce-freeze-members.mjs, A3 omission-form, commit b3d4ea31 lineage) **deliberately omits** destroyedAt for non-destruction-path disposals and fail-closed refuses contradictory states; explicit-null emission is construction-prohibited (positive-controls-journal-producer asserts no null-emitting path). The pin validator expects `null || RFC3339` — pin-era calibration predating the adjudicated A3 omission-form. Per the commission's own pre-positioning: **calibration defect by construction**. Additional honest observation: `quarantinedForReview: false` is truthful for production time (quarantine executes after member production per v1.8-D4 sequencing) but the certification record must disclose that the DB's terminal state is quarantine, never compressed.

## 3. R24-HARNESS ×1 — reduction confirmed exactly as CTO pre-disposed

The finding reduces exactly to the harness-scan honest `result: fail` — verbatim output in the frozen package carries **exactly the 4 adjudicated findings** (UH-002 ×3 wrapper shims, UH-008 harness2 scratch path), nothing else. Scan oracle machine-passed 4/4 in production per ratified path B. Pin-validator blindness, Horn A.

## 4. R24-ASSERTIONS — g14_cross_reference ×13 — mixed measurement, specification/calibration gap direction

- The g14_cross_reference emission machinery EXISTS at canon (emit-script-evidence.mjs transcribes probe machine-capture) and **verifiably functioned**: EG-01/02/04/15/16/33 carry the assertion with pass=true — e.g. EG-01 `G14-P7-contract-execution|rejected=true|exactError=true|...`.
- 31 EG scripts lack it; the validator flags exactly the 13 that are canon-applicable (applicability calibration itself verified exact — the validator's g14 applicability derivation is byte-exact per its own provenance and matches the canon-applicable set).
- M2: the ratified operator procedure (v1.12 full text) contains **zero occurrences** of g14_cross_reference or any cross-reference coverage requirement — the procedure never specified the validator-expected shape nor any coverage check. Per the commission's Horn-A definition: specification/calibration gap by construction, not operator nonconformance.
- Honest residue: WHY transcription covered exactly those 6 scripts and not the other applicable 13 (auto-discovery ordering? probe-id shape?) is a machinery question worth a fast-follow, but it does not change the horn: the procedure under-specified.

## 5. Vacuous-observed ×2 (UAT-G13 inactive_write_denied, UAT-G00 execution_blocked_row_count)

Validator measurement accurate — both observed values are literally null in the frozen bytes. But these are not calibration artifacts: they are genuine evidence absences inside honestly-FAILED scripts (section 1). Horn B direction — the evidence is genuinely absent and cannot be retroactively added.

## Measurements pending (continuation in final note)

R24-G12 ×23 (audit request-id correlation, synthetic boundary wording, negative probe shapes), R24-BOUNDARY ×9, R24-NEGATIVES residual coverage arithmetic, R24-CI-GATE ×4 corroboration of pre-disposition. Journal chain + member byte-hashes + oracle recompute (Step-5 unaffected-surface verification) also in flight.

— Alva (machine-layer verification lane), interim under CTO commission da9e544c
