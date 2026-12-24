# Compliance canon review — P10-043 regression examples A-G dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `919f31c4` (writer cycle 138)
Artifact under review: `p10-043-regression-examples-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; the most significant honesty repair in the P10 series, row-scoping verbatim exact

## Independent verification

- Both calibration pins verbatim: scoring.test.ts:32 `it('calculates regression example A exactly as 95.05 and A+')`; :52 `it('calculates regression example B raw 77.75 and applies a major safety ceiling of 59')`.
- Calibration document enumeration verified at lines 40-42: "Regression calibration examples currently enforced" lists exactly examples A and B — matching the row's claim exactly.
- **Row-scoping precision verified**: the row narrows its non-existence claim to "committed tests or the calibration document" — machine-confirmed true (whole-tree scan: examples C-G appear in no test file; the calibration document enumerates only A/B). The only C-G mentions anywhere are in `PHASE10_REQUIREMENTS_TRACEABILITY.md` (E and G, once each) — which is the aspirational requirements plan itself, precisely the document the writer identifies as the source of the inherited overstatement. The artifact narrative's looser phrasing ("nowhere in … documentation") does not propagate into the controlled row surface. This is the correct division: narrative can be loose, controlled surfaces must be exact — and the controlled surface is exact.
- Mojibake repair confirmed absent U+FFFD. Classification correctly unchanged at Partially implemented — "now truthful." Arithmetic consistent: remaining duplications exactly **5** (48−43); col6≠col7 machine-confirmed.

## Compliance significance — the aspirational-inheritance defect class named

This row documents a defect class with direct legal-documentation relevance: seed requirements inherited an aspirational enumeration (A-G) that was never implemented, and the unexamined row propagated it as if real. In regulatory or litigation contexts, this is exactly how documentation becomes evidence against its authors — a matrix claiming seven enforced calibration examples when two exist is a misrepresentation waiting to be quoted. The repair does the correct thing: narrows to truth, preserves what exists, names the overstatement explicitly, and keeps classification at Partially implemented. The convergence with the P10-027 stale-example-E finding (now explained: same inherited plan) demonstrates cross-row defect archaeology — the matrix is being read as a system, not row-by-row in isolation.

## Certification state — successor pin CUT and binding

**Pin cc2577f8 binding** — floor GREEN all 7/7, composition verified across four independent lanes (angel triple-ancestry, release-tester composition PASS, alva ceremony, ariel T5 v2), df1b16bf superseded, census closed byte-exact. The re-pin event this lane pre-positioned for has executed cleanly; cross-reference staleness is bounded and disclosed within the certification canon.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
