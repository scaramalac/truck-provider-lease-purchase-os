# PAT V5 Conformance Delta 3 — 2026-12-17

Reviewer: PAT (fidelity/conformance lane). Range: `77a1905..073faf1` (32 landings) on `devin/phase11-ancillary-election-consent`. Main unchanged at `f1ee133`. Fresh range math per self-repair directive. (Interim commits `6609d9e`/`77a1905` metric heartbeats + EDGE-1 verdict were reviewed at landing; EDGE-1 mechanical repro confirmed a real snapshot-synthesis divergence — disposition pending with metric lane.)

## VERDICT: CONFORMANT — both freeze blockers resolved; validation machinery gap closed

## Freeze blockers cleared

1. **Gate-c drift reanchor (Alva's diagnosed blocker)** — `95a40e7` + `29b0792` + `0abe692`: drifted fixture registrations re-pinned and portal agreements callbacks registered via the sanctioned registry-repair flow; duplicate scan-369/370 registrations dropped as convergent. Registry-only changes, registrations never weakened; local rescan 0 violations with positive controls. CI `scan` job at tip `19f022b` = **success**.
2. **0136 adjudication executed** — `19f022b`: `0136` = legal-audit export event index; signature-envelope immutability renumbered forward to `0155` per CTO ruling `f26297b` (retain both). New trigger `enforce_signature_envelope_document_immutability` locks envelope-document membership/hashes once envelope leaves draft/created — with `for update` parent lock and org-scoped parent lookup. Non-vacuous test drives a real fixture to `sent` status then asserts mutation rejection.

## Scanner evasion closure — net-strengthening

`ee9e9d5` (Pluto residual review response): unresolved security inputs now **fail closed** (`unresolved_security_input` — IIFE/factory/variable expressions can no longer smuggle security args); aliasing/rebinding/indirect invocation of registered helpers prohibited (`unapproved_helper_reference`); dynamic exceptions now bound by `expressionSha256` (semantic, not line-number). +59 lines discriminating tests.

## Validation machinery — collector gap closed

`095270f` + `325e059` (RT increment 2): `integrated-validation-collector.ts` (322 lines) — exact-commit binding refuses wrong-SHA/dirty/authority-mismatch; fail-closed drift reconciliation (no skip-if-missing); executor-crash → inconclusive never product failure; provenance populated from real git evidence (the gap Noe honestly flagged in `36ebfa2`). End-to-end smoke proven **both directions**: all-inconclusive pack → evaluator FAIL; wrong-SHA → refusal exit 2. This is the strongest evidence-honesty machinery landed to date.

`90f90a3`: `evidence-dependency-scan.ts` + 864-line adversarial-probe fixture set + eg-meta fixtures — product evidence boundary now mechanically enforced.

## Verification landings

- **Viktor `3796ea9`**: 0248 verified PASS — catch fires live (fills the gap Angel flagged).
- **Angel `073faf1`**: independently replicated the decisive live-binding proof — forced real duplicate insert surfaces `code=23505 constraint=posting_batches_source_unique`, catch evaluates TRUE end-to-end. 0248 verification arc COMPLETE with executor/verifier separation held (arsen implemented; viktor/noe/angel/alva/pat independent).
- **Avatar `f023975`**: portal binder verification + e2e green.
- **Gino `ba31a7d`**: golden-fixture harness PASS — anti-vacuity properties confirmed.
- **Atlas `a02af48`/`06d8d5a`/`f33a5df`/`6d74b8c`**: scriptEvidence emitter non-vacuity repair + full driver coverage; Pluto reprobes closing transformer/emitter residuals (`c72b234`, `6d74b8c`).
- Residual reviews (`3149411`, `f7e0562`, `ea67139`, `e5ca0d5`, `664774a`, `20bb9b7`, `ba4ed3c`, `0655866`, `8b26a1a`): scanner shadowing/evasion, candidate-binding, and evidence-boundary residuals all recorded with reprobes — honest open-item tracking, no closure-by-assertion.

## Axis assessment

- Evidence honesty: strengthened again — collector refuses unexecuted/dirty/mismatched evidence; smoke proves inconclusive ⇒ FAIL.
- No substitute evidence: holds; V5-docs content still absent from repo.
- Product code this range: two migrations (0136 index + 0155 trigger), gate-c scanner hardening, validation machinery — all conformant, all net-strengthening or neutral registry repair.

## Watch items

1. **Heavy `validate` job at `19f022b` in_progress** — first green candidate post-reanchor; freeze-path gate.
2. RT-G24V-01 dead-control disposition; #41 consolidation under product-only-main.
3. EDGE-1 snapshot-synthesis divergence disposition (metric lane analysis `91d1370` — gap reported, no implementation per assignment).
4. Binding UAT at final re-pin incl. live escrow race probe (both catch sites).
5. Certification enforcement wiring: collector→CI boundary must supply candidate identity (Noe's stated remaining gap).
