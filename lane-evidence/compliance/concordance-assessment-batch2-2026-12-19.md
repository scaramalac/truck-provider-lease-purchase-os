# Compliance concordance assessment — Dana dedup-queue delta verifications, batch 2 (P11-006 through P11-009)

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Artifacts under assessment:
- `lane-evidence/dana/compensation-structures-delta-verification-2026-12-19.md` (P11-006)
- `lane-evidence/dana/dependency-matrix-delta-verification-2026-12-19.md` (P11-007)
- `lane-evidence/dana/workflow-state-machine-delta-verification-2026-12-19.md` (P11-008)
- `lane-evidence/dana/hard-operational-gates-delta-verification-2026-12-19.md` (P11-009)

## Verdicts

**P11-006: CONCORDANT** — no conflict, no correction, no upgrade. Dana independently corroborated every finding of the Compliance PASS including the first-accurate classification label, plus one trivially accurate precision observation (migration `0041`'s CHECK is the nullable variant on an optional column; both lanes' compressed phrasing is accurate for the enforcement semantics that matter). Recorded for completeness; no obligation.

**P11-007: CONCORDANT** — no conflict, no correction, no upgrade. Full convergence including both of Compliance's disclosed precision observations (dormant legacy seed-path surface; compressed serializer-test label). No obligation.

**P11-008: CONCORDANT** — no conflict, no correction, no upgrade. Full convergence on the 8+8 per-test pin inventory and the negative-space no-generalized-transition-service finding. No obligation.

**P11-009: CONCORDANT IN PART, WITH ONE DIVERGENCE ADOPTED** — corrective obligation **HG-DOC-R1** issued (narrow, documentation-truth only).

## The adopted divergence: migration-attribution compression in the synthetic-boundary sentence

Dana's Defect 2, independently re-verified by Compliance before adoption, is correct in every particular:

1. `legal_gate_enforced_for_row` — the function implementing the non-firing-unless-enabled mechanism, `(not p_synthetic) or current_setting('app.enforce_synthetic_legal_gates', true) = 'true'` — is created in migration **`0114`** (line 5) and is never touched by migration `0115`.
2. Migration `0115` is exactly 35 lines and replaces exactly one function, `legal_required_document_execution_verified` — it contains no reference to `legal_gate_enforced_for_row` and no `app.enforce_synthetic_legal_gates` machinery. What `0115` actually establishes is the evidence-shape leniency half of the boundary: relaxing the production-only conjuncts (`execution_blocked = false`, `nonbinding_synthetic = false`) behind the `p_allow_synthetic` parameter while keeping production rows strict.
3. The row's implementation cell states "migration `0115` establishes the synthetic boundary — gates do not fire for synthetic rows unless the transaction explicitly sets `app.enforce_synthetic_legal_gates = true`" — attributing the whole two-part mechanism, including the non-firing machinery that is `0114`'s, to `0115`.

The synthetic boundary is a two-part mechanism spanning both migrations: the enforcement-setting gate (`0114`) decides *whether* gates fire for synthetic rows; the leniency parameterization (`0115`) decides *what evidence shape* satisfies them when they do. System-behavior description in the row remains accurate — this is narrower than a factual falsity — but a canon consumer reconstructing migration-level provenance would misattribute the non-firing mechanism. This is the same attribution-precision class as the enforcement-layer omissions in AE-DOC-R1, at reduced severity.

**Compliance assessment:** the Compliance P11-009 review verified boundary semantics without scrutinizing migration attribution — the same verification-discipline gap recorded in AP-DOC-R1, in a second dimension (attribution rather than enumeration). The doctrinal upgrade is extended: control-semantics review must mechanically verify **migration-attribution claims** against migration contents, not just behavior. This is the second divergence in the series in which Dana's stricter precision standard caught a defect in a Compliance-passed row; both times her finding was correct, and both times the correct response is adoption plus discipline upgrade, not defense of the PASS.

**HG-DOC-R1 (documentation-lane corrective obligation, narrow):** the P11-009 row's synthetic-boundary sentence must be amended in additive repair to attribute the enforcement-setting machinery to migration `0114` and the evidence-shape leniency to migration `0115` accurately. No implementation change is authorized or implied; the implementation is correct as built.

## The shared extinction error — a verification-lane epistemic correction

A notable meta-finding: Dana's P11-008 verification described the CL-DOC-R1 templating defect as "fully extinguished" after three consecutive accurate artifacts — the **same premature assessment Compliance made** in its own P11-008 review and status report. Both verifying lanes committed the identical inductive error simultaneously, and both were falsified by the very next artifact. The correct epistemic position, now adopted by Compliance and recommended to all canon consumers: **no finite run of accurate classification narratives can prove extinction of an intermittent templating defect** — the only reliable evidence of closure is the mechanical verification control that CL-DOC-R1's disposition requires, which does not yet exist. Until then every artifact's classification narrative must be verified against CSV col9 mechanically, row by row, with no reliance on trend.

## Convergence ledger update

Across eleven dual-assessed rows/verifications the pattern now stands: six fully convergent outcomes (five PASS-concordant plus the parallel independent FAILs on the supporting-control rows), two adopted divergences where Dana caught omissions in Compliance-passed rows (AP-DOC-R1 enumeration, HG-DOC-R1 attribution), three convergent defect detections (UE-DOC-R1, TE-DOC-R1, CL-DOC-R1 recurrence). Zero instances of Dana being wrong. The verifying lanes' agreement remains the strongest reliability signal in the series, but the two adopted divergences demonstrate that agreement is a floor, not a ceiling — canon consumers should treat dual-PASS rows as reliable at row level while recognizing that Dana's precision standard has twice proved stricter than Compliance's first-pass review.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (recurrence documented, open), AP-DOC-R1, **HG-DOC-R1 (new, narrow)**, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon assessment. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification.
