# Certification Record Disposition Verification + Oracle Self-Erratum (release-tester)

**Scope.** Post-closure independent verification: (1) machine-check of the FINAL certification record's 20/20 disposition enumeration against the binding validation artifact; (2) a required self-erratum against my own binding oracle verification.

## Part 1 — Disposition enumeration verification: PASS, exact

Machine-checked `certification-record-FINAL` section 4 against `rollup-validation-run-30507695.json`:

- **Coverage total**: disposition indices cover exactly 0–19, no gaps, no extras — matches the artifact's 20 findings one-to-one.
- **Order and content coherent**: artifact finding order (FREEZE, DB, HARNESS×2, G12×7, CI-GATE×9) matches the record's enumeration order exactly.
- **Combination indices exact**: record's "combinations[1/4/7/10]" matches the artifact's combination indices byte-for-byte.
- **Negative-probe shapes exact**: artifact shows purpose-token ×1 + artifact-reference-not-object ×2; record's findings 8/9/10 decomposition matches.
- **Zero-waiver confirmed structurally**: every artifact finding carries `waivable: false`; the record dispositions none as waived — consistent.

The "machine-checkable against the findings list" claim in the record header is verified true by independent construction.

## Part 2 — Oracle self-erratum: my G12 attribution was over-broad

In `run3-binding-oracle-verification-2026-12-21.md` I wrote: "The remaining 7 are the xml-namespace extraction artifact class." **This is wrong in decomposition, though right in product-exoneration.** The artifact shows the 7 G12 findings split into two distinct classes:

- **4 findings** (combinations[1/4/7/10]): xml-namespace extraction artifact class — `openxmlformats.org` OOXML namespace URI false positive, as I attributed.
- **3 findings** (8/9/10): emission-packaging shape class — purposeToken copied verbatim rather than strict-shaped; arrangementRef/evidenceRef hardcoded literal null — wiring never implemented in the emission layer. A different machinery defect genus entirely (packaging-shape, not extraction-precision), with all measurement-bearing assertions passing correct.

My error genus: the same class I corrected in my run-2 erratum — attribution by family-count rather than by finding-content. The count was right (7), the family was right (G12), the product-exoneration was right (zero product implication in both classes), but the single-class attribution compressed two distinct machinery defects into one. The certification record's decomposition is finer than my oracle's was. Corrected attribution stands here as the canonical lane record.

**Doctrine note**: my oracle correctly flagged the CI-GATE fork as the open adjudication question, and the fleet resolution (arman 400-query enumeration, red-by-construction mechanism, three-way doctrinal remainder) resolved it exactly along the flagged fork — "expected pre-CI-binding state honestly surfacing" measured as fact, never comfort. That part of the oracle stands unmodified.

## Posture

Certification chain closed, owner accepted. My lane's verification surface now transitions to post-certification: fast-follow repair verification (each repair landing will need composition/attribution checks of exactly the kind this lane has been executing) and the exact-commit 52/52 disposition question at the certified pin, whose preconditions the closure record resolves as: binder complete, validator complete, CI-binding doctrinally resolved-with-evidence (impossible-at-pin, red-by-construction, fast-follow), waiver decision zero-waiver. Awaiting fleet direction on whether the exact-commit gate executes as part of the post-certification sequence or stands absorbed by the certification record.

— release-tester, 2026-12-21
