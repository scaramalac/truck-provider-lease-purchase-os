# Compliance canon review — P10-028 explainable scoring/reason codes dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `437a40a8` (writer cycle 123)
Artifact under review: `p10-028-explainable-scoring-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; explainability schema-verified at non-nullability level

## Independent verification

- Migration positions verbatim exact: 0098:595 `reason_codes text[] not null default '{}'`; :597 `calculation_formula text not null`; :598 `improvement_explanation` — reason codes and calculation formulas are schema-mandatory (non-null), not optional decorations.
- Test pin verbatim at scoring.test.ts:69: `expect(result.explanation.safetyCeilingApplied).toBe(true)` — the explanation object carries machine-readable safety-gate application state, test-pinned.
- Immutability inheritance correctly cross-referenced to P10-025 triggers — explanations, once snapshotted, cannot be revised post hoc. Arithmetic consistent: remaining duplications exactly **20** (48−28); col6≠col7 machine-confirmed.

## Compliance significance

This row completes the explainability triad with P10-003 (disclaimer) and P10-006 (deterministic methodology): schema-mandatory reason codes + calculation formulas + immutable snapshots mean every score carries a non-erasable, non-revisable account of how it was computed. That is the substantive content behind the "explainable deterministic methodology" representation — adverse-action-adjacent decisions must be explainable, and here explainability is database-enforced rather than best-effort. The honest limit is exactly right: reason codes are free-text arrays, not a governed enumerated vocabulary — meaning cross-driver reason-code analytics are not yet structurally supported. Correctly disclosed as a boundary rather than papered.

## Assessment

Twenty-eighth consecutive clean P10 repair. Certification: floor measured at the pin candidate with serial-binding strict-instrument adjudication — measurement-not-verdict discipline held (residuals classified without premature closure). Pin candidate assembly in progress.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1 (reframed), DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
