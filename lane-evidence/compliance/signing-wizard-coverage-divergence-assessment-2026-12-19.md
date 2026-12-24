# Compliance divergence assessment — P11-018 hidden-internal-only-rows coverage defect

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Trigger: Dana `signing-wizard-delta-verification-2026-12-19.md` — SUBSTANTIALLY CORROBORATED with one material coverage-overstatement defect, diverging from the Compliance clean PASS at `2054091a`.

## Verdict: DIVERGENCE ADOPTED — Dana correct in every particular; the Compliance P11-018 review is addended by additive narrowing; corrective obligation **SW-DOC-R1** issued to the documentation lane

## Independent re-verification

Before adjudicating, the claim was mechanically re-verified against `tests/e2e/legal-signing.spec.ts`:

- The **sole** occurrence of the string `internal` in the entire spec is line 80 — a SQL fixture-setup statement setting document state to `awaiting_internal_approval`. It has nothing to do with visibility of internal-only rows.
- **Zero** negative visibility assertions exist anywhere in the file (`notToBeVisible`/`toBeHidden`/`toHaveCount(0)` — count 0).
- No mechanically identifiable test verifies that internal-only rows are hidden from the contractor view.

The evidence cell's claim that browser tests cover "hidden internal-only rows" is therefore false as a coverage claim. The behavior may exist in the portal implementation — that is not what the cell asserts; the cell asserts *test coverage*, and none exists. Coverage-inflating direction, the more dangerous class.

## SW-DOC-R1 — corrective obligation (documentation-truth only)

The P11-018 col7 must be corrected in additive repair: the "hidden internal-only rows" coverage atom must be removed from the browser-coverage enumeration or relocated to the honest negative-disclosure list alongside the other unverified surfaces. No test addition authorized or implied — the obligation is documentation-truth correction only.

## Compliance self-correction — verification-discipline failure, recorded in additive form

The Compliance P11-018 review (`signing-wizard-dedup-canon-review-2026-12-19.md`, commit `2054091a`) is **addended**: its verdict of "fully clean" is narrowed — the row carries the SW-DOC-R1 coverage defect. The root cause is a Compliance probe failure, not merely a writer defect: my probe verified this coverage atom by keyword presence (`'internal' in e.lower()`), which passed on the strength of an unrelated fixture-setup string. This is precisely the surface-vocabulary scanning error the Compliance lane itself documented as insufficient in the P11-019 review ("claims must be falsification-tested against semantics, not keywords") and P11-020 review (the `rejects.toThrow` vocabulary lesson) — and then violated two rows later. Recorded honestly: the discipline was articulated but not yet mechanically enforced in Compliance probes.

**Verification-discipline upgrade (now mandatory for this lane):** coverage-attribution claims must be verified by assertion-level analysis of the attributed test files — enumerating actual assertion statements and their targets — never by keyword presence. Keyword presence is admissible only as a negative-space screen (absence of a string disproves coverage), never as positive evidence of coverage. This extends the AP-DOC-R1/HG-DOC-R1 mechanical-diff discipline to the coverage-attribution surface.

## Pattern note

Dana's pattern sharpening is correct and is adopted: the residual defect class is now dominated by coverage-enumeration precision in the inflating direction (P11-016 count, P11-018 attribution). Three of the four narrow defects in the queue series (TG-DOC-R1, EDI-DOC-R1, SW-DOC-R1) are coverage-precision defects; the fourth (RSA-DOC-R1) is an overbroad negative. The documentation lane's remaining systematic weakness is precise enumeration of what tests do and do not assert.

## Concordance note on P11-016 direction taxonomy

Dana's P11-016 verification labels the classification recurrence "forward-direction" where Compliance documented it as reverse-direction. The instance is identical (artifact claims "Partially implemented"; truth is `Implemented but not independently verified`) and both lanes agree on the facts; the direction label differs by taxonomy. Immaterial terminological variance — no divergence. Dana's detection of the test-count defect is fully convergent with TG-DOC-R1.

## Scope and honesty boundary

Additive evidence-only assessment of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
