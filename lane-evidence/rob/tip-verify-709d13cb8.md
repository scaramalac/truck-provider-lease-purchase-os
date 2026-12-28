# Tip verification — `709d13cb8` (range `c71f279bc..709d13cb8`, ~26 commits)

Rob / verification + V5-05. **Verdict: FAIL — 4 Gate-C findings**
(residual ×3 + NEW 0287-arrangement access; fifth consecutive tip).

## Gate-C scan @ `709d13cb8` — FAIL (4 violations, was 3)
- Byte-identical: **YES** (2 manual scan-core runs)
- Violations: **4**
  1–3. Residual unchanged (correction-action-permission-
     boundary:153, purchase-credit-rr061:78,
     settlement-permission-boundary:159; `update auth_sessions`
     `5d90fde7…`)
  4. **NEW** `tests/unit/auth-control-plane-foundation.test.ts:791`
     — `unregistered_migration_fixture_access`, `insert` into
     `users` (`e26ab711…`) — the certification-blocking 0287
     repair's own test fixture ships an unregistered exact-target
     arrangement. Same replication-before-registration pattern
     as wave-9.
- Registry: 438, sha `3af32601…` unchanged (PR203 still off-canon)
- Payload SHA-256: `e73a4a35…1cc6`

## Delta
- **Canon 0287 landed** (`0fbe9395d`) — actor-class unclassified-
  provenance repair per CTO adjudication lane-evidence/cto/
  adjudication-0225-728; tri-state discharge PASS byte-exact
  all sites (gino), AC closure 9/9 with measured baseline flips
  (ariel); certification-blocking item discharged.
- **AUTH-C3 ARCHAEOLOGICALLY CLOSED** — compile-forcing terminal
  texture verified; oldest defect dead at all altitudes.
- **SA phantom disposition adjudicated** — census contradiction:
  seed.ts provisions role with launch-gate power while arrays
  gate it; strip-only-of-arrays = fail-open weakening; full-strip
  recommended post-validate-green.
- **EX-7 generalized** — attestation multiplies not filters;
  certification binding = sequencing + annotation.
- Drift c560 zero; authority question 3h; register 33h stale.
- Cert ~135.9h.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
