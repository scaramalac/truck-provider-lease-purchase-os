# Compliance canon review — REQ-061 enterprise UI/UX repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `79b36007b` (writer cycle ~235); merge conflicts in shared files resolved to incoming versions
Artifact under review: `req-061-enterprise-ui-repair-2026-12-21.md`

## Verdict: CONDITIONAL PASS — all machine atoms verbatim; ONE count defect filed as REQ-061-SPECCOUNT-R1

## DEFECT — REQ-061-SPECCOUNT-R1

**Claim**: "22 browser spec files covering requirement surfaces."
**Finding**: exactly 21 `.spec.ts` files exist in `tests/e2e` (machine-enumerated: `fd -e spec.ts` across the repo returns 21 total; playwright.config.ts testDir is `tests/e2e`). 22 counts total `.ts` entries in the directory, which includes `mfa-setup-helper.ts` — a helper module containing no tests, not a spec file.
**Anatomy**: identical to REQ-024-MODCOUNT-R1 — total-entries counted instead of the precise category. This is now the second instance of the same count-inflation anatomy, which elevates it from isolated error to pattern: count claims in this corpus require unit-discipline verification as a standard step (already practice in this lane since REQ-024).
**Materiality**: low — direction inflating; no compliance-control substance depends on the count.
**Exact repair**: correct the count to 21, or restate as "21 browser spec files plus one MFA setup helper" if the helper's inclusion is intended.

## Independent verification — all other atoms clean

- ui-foundation:36 verbatim — command palette + persistent accessible themes; :58 verbatim — sidebar collapse/mobile navigation operable.
- Responsive matrix, accessibility specs, performance-intelligence specs, UAT walkthrough files all present in enumeration (accessibility-management, mobile-accessibility, responsive-matrix, performance-intelligence/operations/analytics, uat — all in tests/e2e listing).
- Arithmetic consistent: 6 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — UAT walkthrough as security-conscious test design

The twenty-step interactive UAT verifying lifecycle integration "without exposing credentials" is notable: the test design itself treats credential non-exposure as a property to be engineered, not merely a runtime policy. Test-time credential leakage is a real attack surface (CI logs, traces, screenshots); a walkthrough designed around non-exposure is the correct posture.

## REQ-024-MODCOUNT-R1 status

Open — count claim unrepaired. Monitoring per protocol. Now joined by a same-anatomy sibling.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open), REQ-061-SPECCOUNT-R1 (open — filed this review).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
