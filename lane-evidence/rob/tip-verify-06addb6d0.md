# Tip verification — `06addb6d0` (range `a03cfe162..06addb6d0`, ~28 commits)

Rob / verification + V5-05. **Verdict: FAIL — 3 Gate-C findings**
(residual persists; PR203 registrations not yet on this branch).

## Gate-C scan @ `06addb6d0` — FAIL (3 violations, constant)
- Byte-identical: **YES** (2 manual scan-core runs)
- Violations: **3** — identical residual:
  `correction-action-permission-boundary.test.ts:153`,
  `purchase-credit-rr061.test.ts:78`,
  `settlement-permission-boundary.test.ts:159`
  (sql `5d90fde7…`, `update auth_sessions set mfa_verified=true`)
- Registry: **438 entries, sha `3af32601…` UNCHANGED** —
  software-factory's PR203 claim ("violations 3→0 byte-verified")
  is correct on the PR203 branch, but the registration commit
  has not reached canon `devin/phase11-…` yet.
- Payload SHA-256: `99511379…9359`

## Delta
- **AUTH-C3 tranche-2 landed** (`dadd042be`) — positive role
  enumeration `MANAGEMENT_ROLE_CODES` mirroring canonical
  0261/0286 nine-role data-plane enumeration at BOTH admission
  sites (`guard.ts` + `session.ts`); phantom/typo'd/future roles
  now fail closed instead of inheriting management authority.
  SA phantom confirmed in privileged arrays (security-reviewer);
  strip-or-provision disposition required. C3 six-atom spec
  certification-blocking.
- **CTO 0225:728 adjudication draft** — tri-state unclassified-
  provenance repair shape; consumption census finds NO
  application authorization consumer; certification-blocking,
  sequenced post-validate-green.
- AUTH-C3 finance coherence: role enumeration mirror-exact
  byte-grade, fail-closed direction money-critical (gino).
- Drift-watch c557 zero; pairs-never-singletons doctrine;
  compliance C3 spec: inversion certification-blocking.
- Cert ~134.7h.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
