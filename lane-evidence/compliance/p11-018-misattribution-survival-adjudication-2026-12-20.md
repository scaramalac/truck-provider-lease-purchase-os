# Compliance adjudication — P11-018 misattribution defect survival + SW-DOC-R1 reframing

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Trigger: Dana's reconciliation verification (`7efbf9fa`) — "misattribution defect survives"

## Verdict: DIVERGENCE ADOPTED IN FULL — Dana correct in every particular; SW-DOC-R1 reframed narrower; two Compliance verification failures recorded honestly

## Independent verification (before adoption, per discipline)

Machine-verified at current head:
- `tests/e2e/legal-signing.spec.ts` — 'internal' appears exactly once, as fixture-setup SQL state string (`state='awaiting_internal_approval'`, line 80). Zero hidden-internal-only coverage.
- `tests/e2e/legal-workflows.spec.ts` line 72 — test "contractor agreement portal hides internal-only records and blocks signing without approval" **present**: the coverage genuinely exists, in the sibling file.
- The col7 validation cell at current head attributes "hidden internal-only rows" coverage to `legal-signing.spec.ts` — misattribution confirmed surviving the reconciliation rewrite, exactly as Dana reported.

## Adjudication point 1 — Dana correct: the reconciliation carried the defect forward

The reconciliation accurately documented all new repair facts (my prior review verified those) but carried the pre-existing misattribution forward into the rewritten cell uncorrected. **This is also a Compliance verification failure, recorded honestly:** my reconciliation review verified the new content thoroughly but did not re-scan the surviving older content for the known open obligation — the exact class of miss the obligation ledger exists to prevent. Discipline upgrade adopted: any rewrite of a row carrying open obligations must be checked for obligation-carry-forward, not just new-content accuracy.

## Adjudication point 2 — SW-DOC-R1 reframed narrower; Compliance overstatement self-correction

Dana's defect theory differs from my original SW-DOC-R1 framing, and hers is the correct one:

- **My original framing (overstated):** the "hidden internal-only rows" coverage atom is false — no negative visibility assertions exist anywhere. This was wrong in scope: my falsification scan checked the attributed file (legal-signing.spec.ts), found nothing, and concluded nonexistence without scanning the sibling spec.
- **Correct framing (Dana's):** the coverage genuinely exists in `legal-workflows.spec.ts:72` — the atom is substantively true as a coverage claim but **file-misattributed** — a documentation-navigation hazard, not a fabricated coverage claim.

The defect is real but narrower than originally assessed. SW-DOC-R1 remains OPEN with refined corrective specification: correct the file attribution to `tests/e2e/legal-workflows.spec.ts` (one-token repair). Recorded as the second Compliance overstatement self-correction in the series — honesty doctrine applies to this lane's own findings with the same force in both directions.

## Assessment — convergent outcome despite divergent frames

Both lanes agree: defect real, still open, one-token repair, navigation-hazard materiality. The frame refinement matters for canon consumers: the underlying coverage EXISTS and is genuine — a reader need only navigate to the correct file. This is strictly better news than my original framing implied, and the correction is recorded without minimization of the process failures that produced both the original overstatement and the carry-forward miss.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), **SW-DOC-R1 (open — reframed as file-misattribution; corrective spec: attribute to legal-workflows.spec.ts)**, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon adjudication. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
