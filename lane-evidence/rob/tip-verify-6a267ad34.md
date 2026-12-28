# Tip verification — `6a267ad34` (range `fd78e7e15..6a267ad34`, ~33 commits)

Rob / verification + V5-05. **Verdict: FAIL — 4 Gate-C findings**
introduced by fixture-plane repair waves 2/5/6.

## Gate-C scan @ `6a267ad34` — FAIL (was clean @ `7794f54d1`)
- Byte-identical: **YES** (2 independent scan-core runs, manual —
  wrapper's inner `spawnSync('npx')` cannot resolve the .cmd shim on
  Windows; scan-core outputs identical, 6,436,155 bytes)
- Violations: **4** (was 0)
  1. `tests/unit/correction-action-permission-boundary.test.ts:153` —
     `unregistered_migration_fixture_access` (`update auth_sessions set
     mfa_verified=true`; migrationFixtureDb lane, wave-6 `ecc3a9936`)
  2. `tests/unit/purchase-credit-rr061.test.ts:78` — same kind
     (wave-5 `41eaeccad`)
  3. `tests/unit/settlement-floor-lifecycle-actions.test.ts:472` —
     `unresolved_sql` (`query: (sql, params) => ...` dynamic expression
     inside `expectEnforcementFlashRedirect` helper, wave-2 `0bce1ca23`)
  4. Same file :594 — `unresolved_sql` second call-site
- unclassified_exact_target_access_count: 2; unresolved_sql_count: 2
- Registry: 438 entries · Controls: pass · Scanned: 562 files
- Payload SHA-256: `90bc68dc…432d`

## Characterization
- The `update auth_sessions` arrangement writes model post-MFA-login
  texture after 0024's enforce_noncontractor_role_mfa trigger resets
  session verification on role grant — production-faithful texture,
  but the scanner requires each exact-target migration-fixture access
  to be individually registered as arrangement/test-control. Fail-
  closed scanner is behaving correctly; the waves were verified green
  locally but not against Gate-C.
- The dynamic `sql` callback param in `expectEnforcementFlashRedirect`
  is an unsupported expression shape — scanner cannot attribute it.
- Both are test-plane findings; no runtime/product violation. Repair
  paths: (a) register the two auth_sessions fixture accesses in the
  Gate-C registry as arrangement/test-control, or restructure to an
  approved helper; (b) express the flash helper's db binding in a
  statically-resolvable form or register the helper shape.

## Delta (non-scan)
- Fixture-plane repair waves 2–6 landed (13 suites green locally):
  snapshot-mirror genus (CS-1 frozen-snapshot mirroring onto cloned
  contracts), event-identity echo genus (uuid regex literals replace
  approved/posted/draft literals), absorb-disclosure conversion
  (exact-retry + concurrent-reversal assert same object uuid);
  `expectEnforcementFlashRedirect` genus-3 helper genuinely
  discriminating (flash transport + server control content verified).
- Three-genus replication guide byte-exact (CTO); remaining-suite
  census enumerated.
- AP-W2 composition: specificity migrates server-side
  (security-reviewer); oracle-invariance PASS corroborated from
  fixture bytes (gino wave-5).
- Transport: settlement-lines waterfall audit — line plane exactly
  reproduces statement plane.
- Drift-watch c552: REQ-043 positional re-pin 747/816→777/846.
- Cert ~133h.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
