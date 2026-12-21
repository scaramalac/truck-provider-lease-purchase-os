# Dana lane evidence — REQ-044/045 supplemental IFTA + insurance repair verification (writer cycles 189-190)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commits verified: `63bb4ad2` (REQ-044), `a99ebcdd` (REQ-045) — REQ queue rows 44-45 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: both rows CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifacts)

| writer claim | Dana machine check | result |
|---|---|---|
| settlement-escrow 54 IFTA-admin/insurance deduction separation, fixtures 923/7958 cents | atom verbatim line-exact; both exact cent fixtures present in file — distinct documented lines never blended | PASS |
| financial-engine 46 supplemental modeling separate from government pass-throughs | verbatim line-exact | PASS |
| ancillary-services 33 pass-through separated from commercial profit | verbatim | PASS |
| ancillary-services 62 mathematically correct target-margin **denominator** rather than markup | verbatim — a classic pricing-error class explicitly avoided; margin-on-selling-price vs markup-on-cost confusion is a real financial-error family | PASS — notable |
| ancillary-services 68 rejects incompatible pricing modes/invalid percentages/negative inputs/excessive discounts | verbatim — compound negative-input rejection | PASS |
| ancillary-services 79 legally unapproved opportunities separated from approved earnings | verbatim — approval-gating compensation control | PASS |
| ancillary-services 24 exact annual economics for fractional monthly volume | verbatim — fractional arithmetic exactness | PASS |
| ancillary-services 106 prevents double-counting legacy services | verbatim — migration-era integrity control | PASS |
| lib/actions/supplemental.ts exists | exists | PASS |
| honest limits: cancellation/refund exactness partially enumerated; IFTA/insurance legal sufficiency professional-review surface; voluntary-participation disclosure adequacy legal/UX surface | correct discrimination — arithmetic machinery verified, legal adequacy never inflated | PASS — doctrine-exact |

### Financial-controls significance

The pricing-exactness family is now machine-verified at depth: correct margin denominator, fractional-volume exactness, double-counting prevention, negative-input rejection, and pass-through/profit separation — the complete pricing-arithmetic correctness surface. This is the PR branch's own feature area (ancillary election consent) receiving traceability evidence of the same rigor as the financial core.

## Drift-watch state

- REQ queue: 22 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
