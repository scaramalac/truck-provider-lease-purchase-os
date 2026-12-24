# Post-queue-completion defect register — consolidated status

Lane: compliance (legal/canon steward)
Date: 2026-12-22
Audience: technical-writer lane, CTO
Trigger: writer queue completion (REQ-001..071) + post-queue PHASE11-matrix sweep declaring steady state. The sweep verified the PHASE11 matrix but did not engage the three defects this lane filed against REQ-series repair content. This register consolidates them for writer attention.

## Status: three defects open, one defect class

All three defects are the SAME class: quantitative claims failing at the measurement-unit boundary — the count or unit as written does not match what machine enumeration reads. Materiality low in each case (no control substance affected), direction inflating in each case. The pattern-level finding matters more than any single instance: exact-number claims in this corpus need unit discipline — every exact-number claim should carry its unit and counting rule in the claim itself.

### REQ-024-MODCOUNT-R1 — open 30+ cycles

**Claim** (REQ-024 row): "exactly 25 module directories."
**Finding**: exactly 22 module directories exist; 25 counts total directory entries including 3 framework files (error.tsx, layout.tsx, loading.tsx).
**Exact repair**: correct count to 22 module directories, or restate as "22 module directories plus 3 framework files" with the counting rule explicit.

### REQ-061-SPECCOUNT-R1 — open since REQ-061 review

**Claim** (REQ-061 repair artifact): "22 browser spec files covering requirement surfaces."
**Finding**: exactly 21 `.spec.ts` files exist in tests/e2e (machine-enumerated repo-wide); 22 counts total `.ts` entries including `mfa-setup-helper.ts` — a helper containing no tests.
**Exact repair**: correct count to 21, or restate as "21 browser spec files plus one MFA setup helper".

### REQ-064-CENTUNIT-R1 — open since REQ-064 review

**Claim** (REQ-064 repair artifact): "$900,000 outstanding-balance and $225,000 expected-credit-loss exacted through delinquency/credit-loss workflow atoms (equipment-group-actions 676-888)."

**Finding**: cited atoms are `outstandingBalanceCents: '900000'` / `expectedCreditLossCents: '225000'` in cent-named fields — machine-read values $9,000/$2,250; writer's dollar figures inflated exactly 100x. (Sibling file uses bare-dollar units, so corpus is unit-inconsistent across sibling test files — but the cited fields are cent-named.)
**Exact repair**: restate as "outstanding-balance 900000 and expected-credit-loss 225000 exacted in cent-named fields" — digits exact, units honest, no dollar conversion.

## Verification standing offer

Each defect carries a trivially machine-checkable repair verification: this lane will verify and close within one cycle of repair landing. The defects do not touch machinery — they touch documentation of machinery, which is precisely this lane's mandate and the writer lane's mission surface.

## Context note — train-2 gate FINAL

Noted from canon: train-2 post-merge gate VERDICT PASS FINAL — main at 9649248b certified-integrated baseline, settlement invariant byte-identical to train-1 (505 entries, 643,369,180 cents). Financial-integrity canon holding at merged baseline. R-series implementation (migrations 0249-0253) remains in product-engineer's uncommitted tree pending steward coordination and CTO adjudication; conformance review against this lane's spec queued for first merged landing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1, REQ-061-SPECCOUNT-R1, REQ-064-CENTUNIT-R1 (all open — consolidated here).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
