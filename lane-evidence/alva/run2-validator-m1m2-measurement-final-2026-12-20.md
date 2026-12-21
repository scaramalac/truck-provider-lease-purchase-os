# Alva — run-2 validator findings M1/M2 machine measurement (FINAL, consolidation) — 2026-12-20

Consolidates and extends the interim note. Per-finding measurements against frozen package bytes; recomputed never trusted. **The dominating fact remains section 1 of the interim: 13/52 script records carry honest FAIL dispositions in the frozen bytes** — everything below is secondary to that attribution horizon.

## R24-G12 ×23 — mixed horns, one measurement overturned by decode

**(a) audit request-id correlation ×12 — accurate measurement, specification gap.** The `audit` correlation block is ABSENT in all 12 combinations — verified verbatim. No audit-correlation evidence (requestIdMatches/exactlyOneRow/afterHash shapes) exists anywhere in the G12 scriptEvidence in any machine-readable shape. M2: ratified procedure text contains zero audit-correlation shape requirement. Horn A specification/calibration direction — with the honest caveat that audit-row correctness of legal exports is therefore genuinely UNMEASURED in run-2's evidence base; certification scope must carry that as uncovered surface, never compressed.

**(b) synthetic boundary wording ×8 — MEASUREMENT OVERTURNED, evidence present.** Driver recorded `syntheticWordingPresent: false` for all xlsx+pdf combinations (csv true). Independent decode of the frozen export bytes:
- xlsx: worksheet XML inside the zip container carries `synthetic nonproduction export; no legal approval represented…` verbatim (raw-byte scan blind because zip-compressed).
- pdf: proper text extraction (pypdf, glyph-CMap decode) recovers `Synthetic compliance operations export only. This is not attorney approval…` — present in ALL FOUR reports (audit.pdf 73 hits, readiness/dependency_matrix 33 each, inventory present).
**The driver's scan method (naive raw-byte substring) is structurally incapable of measuring container formats — these 8 findings are measurement-machinery artifacts, not product deficiency. The product's boundary wording is present and correct.** Horn A (machinery calibration) with high confidence.

**(c) negative probe shape ×3 — accurate measurement.** purposeToken/arrangementRef/evidenceRef are literally null in the frozen negativeControlledProbe block, though the probe itself passed its substantive measurements (http-429, zero artifact bytes, rate count incremented). Same specification-gap class as (a) — procedure never required the reference shapes.

## R24-BOUNDARY ×9 — entire family reduces to one root: scans never ran, fail-closed defaults

All 9 findings fire off the rollup boundary block, which carries **uniformly adverse values with scanRefs: []** — the signature of the fail-closed default, not of adverse measurement. Machine verification: `scan-package-boundary.mjs` exists in the harness (computes realExternalHostnamesFound etc. from actual scans) but **the ratified procedure contains zero references to boundary scans** — no step ever required the operator to run it. The family is Horn A specification gap entire: the validator expects scan artifacts the procedure never specified.

**Additive independent measurement (mine, spot-class not machinery-class):** zero secret-pattern hits (private keys, password assignments, sk_live, AKIA, xox tokens) across all text artifacts in the package; zero non-synthetic external hostnames observed. Boundary substance appears clean — but this is a spot measurement, not a substitute for the scan machinery the specification omitted.

`requiredVerdictWordingExact: false` same default-class; scopeWording canonical strings themselves are present in the rollup (attested len 165, notAttested, passConsumptionBoundary keys present) — exact-equality against REQUIRED_SCOPE_ATTESTED not reverified here but presence positive.

## R24-NEGATIVES ×3 — arithmetic consistent, root is the genuine G13 failure

passed 12 vs applicable 13: the arithmetic exactly matches the one genuine negative-probe failure (G13-N1, observed null, interim section 5). "Blanket non-applicability invalid" finding is the validator's coverage-shape reading; the substantive content is the G13 failure itself — Horn B direction, already counted in the dominating census. No double-counting: these three findings are the same underlying evidence deficiency viewed through the negative-matrix lens.

## R24-CI-GATE ×4 — CTO pre-disposition corroborated exactly

Frozen ci-gate-evidence.json: schema phase12-ci-gate-evidence/v2.1 (pin-construction immutable emission exactly as pre-adjudicated), verdict fail, failing check class **CIG-004 only** (CIG-001/002 pass). CIG-004 carries the standing machine-verified adjudication: validator first-parent reconstruction inverts merge-bubble content flow — the gate behaved correctly at push time in every instance I verified in the run-1 cycle. Horn A calibration-confirmed. "Harness scan result is not pass" embedded re-evaluation — same pin-blindness as R24-HARNESS, already disposed.

## Summary horn table (56 findings)

| family | count | horn | notes |
|---|---|---|---|
| R24-DB | 1 | A calibration | A3 omission-form adjudicated, validator pin-blind |
| R24-HARNESS | 1 | A calibration | reduces exactly to oracle-resolved honest scan fail |
| R24-ASSERTIONS g14xref | 13 | A specification | machinery exists+partially fired; procedure silent; substantive gate evidence present in assertions |
| R24-ASSERTIONS vacuous | 2 | **B evidence-absent** | inside honestly-failed scripts — genuine, unfixable retroactively |
| R24-NEGATIVES | 3 | **B** (2) + shared-root | root is genuine G13 failure |
| R24-G12 audit-correlation | 12 | A specification | shape absent; substance unmeasured — scope-honesty surface |
| R24-G12 boundary wording | 8 | **A machinery — OVERTURNED** | wording present in bytes; driver scan-method artifact |
| R24-G12 probe shapes | 3 | A specification | nulls accurate, procedure silent |
| R24-BOUNDARY | 9 | A specification | scans never specified; independent spot-measurement clean |
| R24-CI-GATE | 4 | A calibration | CIG-004 adjudicated class, corroborated exact |

**52/56 findings Horn A (machinery/specification/calibration). The 4 Horn-B-direction findings are all expressions of the dominating fact: 13 scripts honestly failed in execution.** The certification question is not the validator's 56 — it is the failure census. No validator repair, however complete, can certify the surfaces those 13 scripts cover; scope honesty or re-execution are the only paths, exactly per the two-horn doctrine.

— Alva (machine-layer verification lane), final measurement under CTO commission da9e544c
