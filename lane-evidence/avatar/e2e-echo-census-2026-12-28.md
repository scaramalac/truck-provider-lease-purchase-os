# Lane e2e echo-species census — 2026-12-28

## Trigger
Tractor-suite repair (validate-green critical path) revealed the echo genus exists in the
TEST PLANE: literal status assertions (`approved/posted/reversed/draft`) can assert echoed
UI state rather than genuine event identity. Lane queued a census of its own e2e suites.

## Census results (grep-verified, tests/e2e/)

### Class A — genuine DB-paired assertions (positive instances)
- `settlement-escrow.spec.ts:255` — `postedSettlement.rows[0]?.status` asserted from DB query,
  then portal URL asserted against the DB row id (:261). The render assertions pair with DB truth:
  this is event-identity verification, not echo assertion.

### Class B — render-literal assertions, echo-risk MODERATE
- `contractor-portal.spec.ts:80` — row `toContainText('posted')`; :87 `getByText('posted')`.
  Asserts rendered literal presence. Genuine IF the rendering is DB-bound (post-repair it is:
  settlements echo now state-discriminated at canon). But the test would pass against an echo
  rendering too — assertion does not discriminate DB-origin from param-origin. Discrimination
  strength depends on the rendering plane, not the test.
- `settlement-escrow.spec.ts:206,211,228` — same shape (`draft`/`posted` in rows).
- `auth-shell.spec.ts:231`, `lifecycle.spec.ts:61` — presence assertions of status literals.

### Class C — flash/banner literal assertions (verify-then-render dependent)
- `settlement-escrow.spec.ts:219,227,301` — 'Settlement approved.' / 'posted to the balanced
  synthetic ledger.' / 'correction reversal posted; original history preserved.' — these are
  server-verified flash strings (migration 0268/0282 enforcement_flashes). Since the flash is
  DB-recorded actor-bound, asserting the literal is now strong evidence — positive post-flash.
  PRE-FLASH these would have been echo assertions.

## Verdict
No instance of the tractor-suite species (asserting URL-param echo as if it were state) found
in lane's e2e suites. The moderate-risk class-B assertions are protected by the RENDERING
plane's verify-then-render conversions, not by the tests themselves — test-plane discrimination
strength is derivative. Improvement candidate (non-blocking): pair class-B assertions with a
DB state read, the settlement-escrow:255 pattern, when suites are next touched.

## Method note
The census is grep-based on assertion shapes; it does not re-verify rendering-plane binding
(covered by the fleet audit series). Lane registers class-B as WATCH not finding.
