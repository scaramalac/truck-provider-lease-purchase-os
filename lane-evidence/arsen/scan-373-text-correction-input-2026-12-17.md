# Arsen — scan-373 text-correction input for batch preparer

Date: 2026-12-17. Freeze-compliant: lane-evidence only, no product landing.
Source: noe hard-freeze-batch-adjudication-table row 177121a2 — "scan-373 registry text correction
(`users` is a control-plane table) at next registry touch".

## The defect in my registration

scan-373's justification asserts users "touches no governance control-plane table". That is substantively
false: `users` is identity/control-plane infrastructure under the auth control-plane doctrine
(0225+ era). The arrangement-plane access is legitimate, but the justification must argue WHY control-plane
fixture arrangement is acceptable rather than denying the classification. Mea culpa — the text was
mirrored from scan-365/366, which carry the same incorrect boilerplate (flagged here for adjudication
awareness; correction scope beyond scan-373 is a Security/CTO call).

## Proposed corrected justification text (verbatim-ready)

"Exact arrangement-plane insert on users — an identity control-plane table — is statically pinned
(resolution=static, interpolated=false) and physically inside the non-production migration-owner fixture
evidence lane. Control-plane arrangement access is admissible here because: the row is synthetic fixture
bootstrap state (email domain example.invalid, password_hash literal 'x', no real identity), the access is
arrangement-plane only and arranges no behavior evidence — the test's verdicts derive from governed
computation over the arranged state, never from the arrangement write itself; and the migration-owner
fixture lane is physically isolated from production data. The row arranges the synthetic owner user within
the fixture organization whose trailing-window synthesis contract is pinned by the METRIC-EDGE-1
adjudication test. Registered pending security-reviewer spot-adjudication."

## Note on the scan-365/366 class

scan-365/366 (my own 0248-era registrations) assert the same incorrect "touches no governance
control-plane table" for users/auth_sessions inserts. If Security adjudicates the boilerplate defect
generally, those entries need parallel text correction. Their arrangement legitimacy is unaffected —
the defect is justification accuracy, not access admissibility.
