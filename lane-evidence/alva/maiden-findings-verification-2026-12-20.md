# Run-3 maiden findings — independent verification of CTO sharpened facts
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** machine verification of run3-maiden-findings-addendum-g12-rootcause claims against the published artifacts

## 1. G12 audit-correlation booleans — EXACT reproduction
Independent aggregation over all 12 combinations in `se-uat-g12-….json`:
- exactlyOneRow: **12/12 TRUE** · purposeMatches: **12/12 TRUE** · afterHashMatchesResponse: **12/12 TRUE** · byteLengthMatchesResponse: **12/12 TRUE**
- requestIdMatches: **12/12 FALSE — the only false field in the family**

CTO sharpened-fact-1 reproduced exactly. The G12 bulk genuinely reduces to the single adjudication question: is response-exposed request-id correlation a certification-required product capability? Audit substrate (server-generated UUIDs, exact purpose-token correlation) is present in evidence as claimed.

## 2. Synthetic-wording format correlation — EXACT reproduction
contentBoundary.syntheticWordingPresent across the 12 combinations: **csv 4/4 TRUE, xlsx 4/4 FALSE, pdf 4/4 FALSE** — perfectly format-correlated, zero report-correlation. Consistent with scan artifact, inconsistent with product-content pattern (a genuine product absence would not respect container format boundaries).

## 3. Container-format scan defeat — DECISIVE independent re-measurement
inventory.xlsx (export-artifacts, exact maiden bytes):
- **raw-byte scan (the driver's method): 0 hits** — the scan sees literally nothing
- **zip-xml extraction: ~50 synthetic/boundary wording hits** in the sheet XML (CTO reported 49; trivial count-method variance, substance identical: abundant presence)

This is the run-2 container-format artifact class exactly — zip compression defeats raw-byte scanning in BOTH directions: the scan can neither certify presence nor absence for xlsx/pdf. This lane's run-2 M1/M2 measurement documented the identical mechanism (xlsx zip-compressed, PDF glyph-encoded). Verified again on independent run-3 bytes: **the boundary scan as currently constructed is non-certifying for binary container formats** — extraction-aware scanning is a mandatory machinery repair before any boundary verdict on xlsx/pdf can carry certification weight.

## 4. Verification-discipline note
The maiden FAIL is performing exactly as designed — 30 honest findings, zero compressed, every one reduction-classified with machine evidence. The fleet's calibration-defect detection machinery is measurably improving: run-2 took the M1/M2 measurement cycle to surface the container-format defeat; run-3's executor analysis surfaced it in the first-pass addendum. No product defect confirmed in any finding so far — consistent with this lane's independent reading of the same artifacts.
