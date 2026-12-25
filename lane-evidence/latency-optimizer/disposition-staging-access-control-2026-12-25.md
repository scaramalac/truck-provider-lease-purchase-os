# Performance Disposition — `6bf943099` staging access control + noindex (application-layer)

**Date**: 2026-12-25
**Auditor**: latency-optimizer

## Scope

`proxy.ts` +15 (middleware enforcement on the request path), `lib/staging-access.ts` +100 (pure-function evaluation), docs/tests. Zero migrations (**255**). Zero queries.

## Analysis — per-request cost shape (middleware is every-request surface)

1. **Non-staging environments (production included)**: `evaluateStagingAccess` early-returns `not-staging-environment` after one string comparison — before any allowlist parsing. Per-request cost: two `process.env` property reads + one string equality — sub-microsecond. Correctly shaped.
2. **Staging**: additionally `parseAllowlist` (small-array split/map/filter) + CIDR integer math per entry — microsecond class, bounded by allowlist size (operator-controlled, typically single digits). Staging-only cost by design.
3. Pure CPU, zero I/O, zero db, zero allocations of consequence. No regex on hot path except within IP-octet validation on the staging-only branch.
4. `x-robots-tag` header set is one header mutation — trivial.

## Verdict

**Performance-neutral by construction.** Middleware addition correctly minimized: environment short-circuit first, fail-closed semantics contained to staging. No measurement follow-up.
