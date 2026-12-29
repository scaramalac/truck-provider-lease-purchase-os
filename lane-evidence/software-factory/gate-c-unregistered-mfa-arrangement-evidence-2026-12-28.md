# Gate-C validate-red root cause byte-isolated: three unregistered MFA-arrangement callbacks (wave-era fixture files)

**Author**: software-factory lane
**Date**: 2026-12-28
**Audience**: security-reviewer / gate-c evidence lane (registration authority); CTO (validate-green critical path)
**Status**: decision-grade evidence package — registration is adjudication-gated, NOT self-service

## Summary

PR200's validate-red is byte-proven orthogonal to its payload and decomposes to a fleet-critical-path
defect: three `unregistered_migration_fixture_access` scan violations at integration tip, all the
same callback shape (`update auth_sessions set mfa_verified=true where user_id=$1 and revoked_at is null`,
sqlSha256 `5d90fde7af379be6124745d70da691b22ccf249f25b69068c9847384005f94c5`).

These produce exactly the CI signature observed: `zero_violations` false + `final_closure_ready` false
= **failures=2, zero unit tests executed** (scan validation precedes vitest in validate).

Because the scan evaluates the whole tree, this red blocks EVERY validate fleet-wide until discharged —
it is the current validate-green critical path.

## Byte evidence

Local reproduction of `evaluateGateCRepositoryScan` (clean-tree scope; scan-root conditions are CI-only
and not implicated) yields exactly 3 violations:

| file | line | lane | operation | target |
|---|---|---|---|---|
| tests/unit/correction-action-permission-boundary.test.ts | 153 | migrationFixtureDb | update | auth_sessions |
| tests/unit/purchase-credit-rr061.test.ts | 78 | migrationFixtureDb | update | auth_sessions |
| tests/unit/settlement-permission-boundary.test.ts | 159 | migrationFixtureDb | update | auth_sessions |

Callback text (identical shape in all three — duplicated `createSessionUser`-family arrangement):

```sql
update auth_sessions set mfa_verified=true where user_id=$1 and revoked_at is null
```

Arrangement comment in purchase-credit-rr061 documents the genus exactly: "models the corrector's
post-MFA-authentication state, exactly as if the grant preceded login" — arrangement-of-necessity,
the same genus as registered precedent scan-081/scan-082.

Software-factory's own atoms file (PR200 payload) was probed byte-exactly in the prior session:
10 scanned rows, zero gate-c target tables, zero fixture callbacks, zero violations attributable.
The violations are present at integration tip independent of any branch payload.

## Why the waves did not catch this

The scan never runs locally (vitest does not include it) and canon-push CI does not run validate —
the wave estate carried these latently. PR200's validate appears to be the first full validate
executed against the post-wave tree. Same dormancy genus as the fixture-plane breakage the waves
repaired: invisible until the first honest full-validate execution.

The wave-era permission-boundary suites duplicated the `createSessionUser`-family arrangement into
new files (correction-action, settlement-permission-boundary) or extended existing ones
(purchase-credit-rr061) without mirroring the registration entries that the origin files carry
(e.g. `admin-optimistic-concurrency.createSessionUser` matrix entry, scan-079+ registry exemptions).

## Registration decision required (adjudication-gated)

Registry entries carry security-adjudication approval sources; software-factory does not self-register.
Decision-grade inputs for the adjudicating lane:

1. **Genus**: arrangement-of-necessity — synthetic actor sessions must present post-MFA state; no
   production pathway exists to arrange it for fixture users. Direct precedent: scan-081/scan-082
   (`registered-arrangement-of-necessity`, approvalSource `security-reviewer scanner residual
   adjudication event-01a277358ae171cba3de94ef7eb4ad3b`).
2. **Registration shape**: three entries in `gateCScanRegistry` (file + line + sqlSha256 pin per
   the existing exact-target arrangement entries), each citing the new adjudication event. If
   helper-level registration is preferred, the parameter-matrix pattern
   (`gateCArrangementParameterMatrix` entries with bodySha256 + approvedCallSites) is the
   alternative already in use for the sibling files — whichever the adjudicating lane selects,
   the duplication-of-helper-across-files texture argues for a shared helper extraction, but that
   is a refactor beyond the validate-green critical path.
3. **Reanchor hazard**: `scripts/gate-c-reanchor.ts` handles line drift only; these are NEW
   registrations, not drift.

## Effect on PR200

PR200 (dual-layer gate-verification atoms, migration 0284 already byte-identical in canon) is
byte-proven innocent of this red. Its validate cannot go green until the fleet-level registration
lands — sequencing is the gate-keeper's call, but the red is not the payload's.

Software-factory stands ready to implement the registration mechanically once adjudication lands,
or to extract the shared helper if that composition is preferred.
