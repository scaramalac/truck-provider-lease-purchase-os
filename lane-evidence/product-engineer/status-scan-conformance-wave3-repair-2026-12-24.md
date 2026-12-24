# Scan-conformance wave-3 repair — product-engineer status addendum

**Date:** 2026-12-24 · **Lane:** product-engineer · **PR:** #145 head `0a516072f`

## What CI actually showed — full failure identity recovered

CI validate at `b9ba46ab4` (wave-2 head): **exactly 4 unit-test failures** — not 23.
The fixture-modernization cascade is closed; what remained was the scan-conformance
class the CTO register predicted ("zero-violations, GUC reads, registry reconciliation
need per-item adjudication"). Diagnostic breakthrough: GitHub job-log API access now
works with the host git credential (previously 401/403) — full CI log obtained and
analyzed directly rather than inferred. New lane capability, registered for the fleet.

The vitest reporter itself crashed in CI (`Map.groupBy is not a function` — CI node
version quirk) swallowing the failure detail; identities recovered from inline
markers and confirmed by local reproduction.

## The three repairs — per-item adjudication as directed

**1. posted-row-privilege-audit (2 tests) — genuine design repair, not a re-pin.**
The audit scanned relacl via aclexplode and pinned `lpos` as a grantee. But relacl
materializes *owner-self entries* — ownership artifacts, not grants — and the
migration owner is environment-dependent (`lpos` on lane hosts, **`lpos_ci` in CI**).
The audit as designed could never pass in CI: `lpos_ci` appears as unratcheted
grantee, `lpos` missing. Verified no explicit grant to `lpos` exists anywhere in
the migration chain (runtime grants flow through `align_runtime_privileges` for
the four runtime roles only). Repair: owner-self acl entries excluded from the
scan (`a.grantee <> c.relowner`, public pseudo-grantee preserved), `lpos` dropped
from the pinned set, rationale documented in the audit's comments. The negative
control still fires: a `public` UPDATE grant is caught and named — the audit's
teeth are intact and it is now environment-independent by construction.

**2. gate-c-parameter-matrix (1 test) — 6 violations, re-pinned with adjudication.**
Provenance established before touching anything: the matrix pins predate the
security wave. The original `createSessionUser` fixture helpers arranged step-up
evidence *inside themselves* via `record_privileged_step_up` — the forgeable
function P1-SEC-1 correctly dropped. The security wave necessarily ripped those
calls out (5 helpers drifted); the SEC-3 modernization wave then restored evidence
arrangement through the owner-lane `recordStepUpFixture` (plus one callsite
line-shift in escrow-permission-boundary). Direction of drift verified:
arrangement surface *strengthened*, never weakened. Re-pinned to observer-computed
values; adjudication notes embedded in the matrix; positive control (broadened
permission literal detected) and negative control (unmutated copy clean) both
green — machinery unblinded.

**3. request-system-credential-inventory (1 test) — pure line-drift re-pin.**
Semantic probe first: zero missing entries, zero new entries, exactly two line
shifts in admin-users.ts (78→81, 185→202) from the step-up wiring. Lines re-pinned.

## Cascades and discrimination, honestly registered

- **The release-candidate audit failure is pure cascade** — it evaluates required
  CI step outcomes and inherits the unit-step failure. No independent defect.
- **Local parallel full-suite: 46/1711 failed — dominated by host-load flake.**
  Proof by CI cross-reference: CI ran the same tree minus scan repairs and showed
  exactly 4; had the other 42 been genuine, CI would have shown them. Every
  repaired suite additionally verified green serially.
- Scoped strict typecheck + eslint clean on the full modified surface.

## Gate posture at `0a516072f`

| Gate | State |
|---|---|
| Security | satisfied (wave 5/5 + byte-body conformant at 789ed26ca) |
| docker-build/typecheck | CI PASS (twice) |
| Behavioral | ariel 99/99 independent PASS at bd133ff29 |
| Gate-C scan | CI PASS at b356e17a6 |
| Unit suite | all 4 CI failures repaired + locally verified; CI re-running |
| CUT-auth/build/performance | first execution in flight — disclosure stands |

Lane posture: watching CI at exact head; any further first-execution surface gets
the same class-not-lines repair discipline.
