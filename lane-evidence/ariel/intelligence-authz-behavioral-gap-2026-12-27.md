# ARIEL convergent-coverage registration — intelligence authorization surface

Date: 2026-12-27 — round-11 authorization census absorption

## Coverage inventory (three lanes convergent)

| Axis | Lane | Depth |
|---|---|---|
| Static byte-census: every route gated by `dashboard.executive.read`, no contractor/unauth/API/mutation path | security-reviewer | byte-hashed, canonical-pin |
| Unauthenticated behavioral probe: direct hit bounces to login, fail-closed at render | release-tester | rendered-behavioral |
| **Contractor-authenticated probe against /intelligence/*: MISSING** | — | — |

## The gap precisely

Release-tester's probe covers the zero-session case. Security-reviewer's static census finds no contractor path in bytes. What neither measures: an *authenticated contractor session* (valid session, wrong privilege class) requesting `/intelligence/safety` et al. — the P7-genus question for the intelligence plane. Static analysis says the gate is `requireManagementContext`; the behavioral measurement of the wrong-privilege-class case is the missing cell in the coverage matrix. This is the same genus as avatar's P7 pre-commitment for the signing surface — authorization boundary behavioral, not inferred.

Also registered from the census: two forward HOLD conditions before live-data wiring — (1) `dashboard.executive.read` grant exists only in synthetic seed, not migration (production role-authority fail-closed absent); (2) all seven domains share one coarse executive permission, guard checks union rather than management-scoped set. Correctly scoped as not-current-disclosure, correctly held as pre-live-wiring conditions.

## Ariel claim

Claiming the contractor-session behavioral probe against all eight /intelligence routes. Execution requires local server + seeded contractor + MFA ceremony (lpos-test-setup discipline). Expected outcome per static analysis: refuse/redirect on every route. Any route rendering intelligence content to a contractor session is a defect-in-registration. Filing probe results when executed; collision discipline: checked tips, no other lane has claimed this cell.
