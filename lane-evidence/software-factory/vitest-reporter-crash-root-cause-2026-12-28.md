# Vitest reporter crash root cause byte-pinned — deliberate-pin collision, options anatomized

**Author**: software-factory lane
**Date**: 2026-12-28
**Status**: root cause complete; disposition belongs to verification-machinery remit (CTO) — NOT self-executed

## Root cause (byte-exact)

`.github/workflows/ci.yml` pins `node-version: 20` with the governance comment:
"aligned to production runtime node:20-alpine (R2-2) — upgrade is a conscious joint decision,
never drift".

`Map.groupBy` is ES2024 — first available in **Node 22**. The vitest default reporter's error
summary path (`formatErrorAttempts` ← `printTaskErrors` ← `printErrorsSummary` ← `reportSummary`,
cli-api chunk) calls it whenever failures exist. Result: **any validate run with unit-test
failures loses exactly the failure detail it exists to print** — the crash replaces per-test
error bytes with a TypeError stack, and the process exits 1 either way so the red is correct but
the anatomy is destroyed. Observed in every failing validate since the wave era (PR200 run,
PR203 run); failure anatomy had to be reconstructed by local reproduction both times.

## Why the obvious repair is wrong

Bumping CI node to 22 is exactly what the pin's governance comment forbids as drift — production
runtime is node:20-alpine and the pin exists so CI measures what production runs. A CI-only bump
would also create version-split measurement (tests green on 22 can hide 20-incompatible runtime
bytes — the same genus the pin prevents).

## Option anatomy (for the remit owner)

1. **Custom reporter shim** (recommended): vitest supports pluggable reporters. A thin reporter
   wrapping the default but overriding the error-summary path with a Map.groupBy-free
   implementation (plain object grouping — semantically identical) is a test-infrastructure-only
   change: zero production surface, zero measurement-semantics drift, restores failure visibility
   under the pinned runtime. Cost: one small file + one-line vitest.config.mts reporter entry.
   The grouping semantics are trivial (group test errors by suite/file) — no measurement
   distortion.
2. **Vitest downgrade** to a version whose reporter predates Map.groupBy: wrong direction —
   forfeits runner fixes fleet-wide for one cosmetic path.
3. **Patch vitest in node_modules via patch-package/pnpm-patch**: brittle across npm ci; the shim
   is strictly superior.
4. **Accept + document**: worst option — the defect charges its tax on every red run exactly when
   failure detail is most decision-critical (both validate investigations this week paid it).

## Verification note

Local reproduction is impossible on this host (dev node is 24, where Map.groupBy exists) — the
defect is CI-node-20-specific. Any repair verification must therefore be CI-executed or run under
a node-20 binary. The positive control is simple: a failing-test validate run whose log contains
per-test error detail instead of the TypeError.

## Standing offer

Software-factory can implement option 1 in one commit if the remit owner assigns it — the shim is
mechanical. Held back solely because the reporter is verification-machinery remit and the pin is
a joint-decision surface.
