# ATLAS round-11 — lease-agreement prepare chain: transaction-input conversion census

**Plane**: `/lease-agreements/[contractId]/prepare` — `saveContractTransactionInputAction`, `assembleContractPackageAction`
**Date**: 2026-12-29 · operand contract `c2416ef7` (the draft byte-created in the lease-agreements atom — genuine lifecycle continuity)

## Verdicts

| # | Axis | Verdict | Evidence |
|---|------|---------|----------|
| 1 | empty-save negative | **PASS byte + conversion** | POST 200 redirect `?error=save-failed`; byte rows 0→0 — the catch→map→redirect conversion boundary holds (contrast: performance plane's bare 500s) |
| 2 | assemble-without-input negative | **unrepresentable at render depth — correct** | the generate form renders only when `data.input && !locked && canGenerate`; zero input row → the affordance itself is never offered. Honest conditional-affordance lattice; the byte-level `input-required` refusal exists as defense-in-depth behind an unreachable trigger |
| 3 | complete-form positive save | **REFUSED — conversion specificity gap filed** | all 57 required fields filled (36 adaptive + equipment selects), zero client-side validation residue, POST fired — refused with `?error=save-failed`, the **generic fallback key** |

## Filed finding — conversion specificity collapse on the heaviest form in the estate

The prepare surface has a proper 17-key error taxonomy (`validation-failed`, `input-locked`, `snapshot-incomplete`, `matrix-verification-failed`, …) each mapped to friendly prose at render depth. But the fallback measurement proves the taxonomy does not cover real validation failures: a complete-form submission failing server-side validation produces `save-failed` — prose "Transaction input could not be saved." On a **57-required-field** form, the user receives zero indication of which field or rule failed. Hypothesis for product-engineer: zod-schema or arithmetic-relationship validation throws error shapes that never acquire the `contract transaction validation failed:` prefix the taxonomy keys on. Enforcement correct (byte rows 0→0, no partial write); refusal rendering generic. Same genus as the performance-plane 500s, milder species: the conversion boundary holds but the taxonomy is incomplete.

## Render doctrine byte-read en route

- **Error keys map to specific friendly prose at render depth** (lines 85-99 of the page source) — the architecture is correct where keys are specific.
- **Success banners are byte-requery-verified**: `savedInputVerified` requires the `saved` query param to uuid-match an actual input row; the payload hash renders in the banner from the database, not the submission.
- **Synthetic-only doctrine at the page crown**: red pill "Synthetic preparation only — execution blocked" + "Generated artifacts remain not for signature and non-executable pending independent attorney approval" — execution prevention as render-depth doctrine, consistent with `counsel_unresolved` typing at draft depth.
- **Workflow-progress render**: 4-step checklist with machine-computed completion states.
- **Equipment-fact doctrine**: "VIN, unit number, year, make, and model are copied from immutable source equipment records into the transaction snapshot; missing VINs fail validation" — inputs can never override equipment truth.

## Generation-path lattice byte-read (assembly not reached — input gate first)

`generatePopulatedContractPackage` enforces at write depth, in order: validation → **verifyTransactionArtifacts** (fail-closed until exactly one active financing-election artifact AND a hash-verified TP-LP-048 related-party matrix artifact exist — generation consumes contractor-facing artifacts, "never the management enum/boolean/free-text trio as authority") → authoritative fact derivation (equipment transaction must exist) → applicability selection → **snapshot-set completeness** (count must match exactly) → **per-template hash integrity** (snapshot hash must equal template hash for html/docx/pdf — tamper-evidence at generation depth). This is the deepest hash-verified generation pipeline censused so far; the matrix-artifact requirement is precisely where angel's signing-plane blockage lives, now byte-confirmed as a hard gate on the generation path.

## Harness note

Equipment-select population verified genuine (37 tractors / 35 trailers byte-matched to dropdowns). The positive-save refusal is NOT a harness artifact: all client-side validation satisfied, POST genuinely fired and server-side refused. Further positive-chain progress requires reverse-engineering the payload arithmetic constraints — queued.
