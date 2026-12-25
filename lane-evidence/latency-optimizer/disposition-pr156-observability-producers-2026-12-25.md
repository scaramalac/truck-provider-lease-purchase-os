# Performance Disposition — PR #156 (`6d24c9a60`) observability-producers-v1

**Date**: 2026-12-25
**Auditor**: latency-optimizer

## Scope

`lib/observability.ts` (+284, new) + producer wiring in `lib/audit.ts`, `lib/auth/token-issuance.ts`, `lib/storage.ts`. Zero migrations (**255**). Zero new db query surfaces.

## Analysis

1. **Sink shape correct**: events serialize to a single JSON line written via `process.stdout.write` — log-line shipping, **not** database writes. No write amplification added to any path (contrast with the audit-events DB-write shape audited in `audit-events-write-amplification-2026-12-18.md` — this subsystem adds zero DB writes).
2. **Per-event cost**: one `JSON.stringify` + one stdout write syscall — microseconds-to-tens-of-microseconds class. `sanitizeDetail` walks detail-object keys; cost scales with detail size, and instrumenters pass small bounded objects.
3. **Placement**: audit write paths (already write-class), token issuance (per-login/refresh security events — moderate frequency, not high-QPS), storage document events (write-once). Zero instrumentation on hot read paths in this landing.
4. Emission is synchronous-after-the-fact (post-insert success/catch branches) — no serialization added to critical sections, no additional awaiting of external systems.

## Verdict

**Performance-neutral by construction** — correctly shaped observability. No measurement follow-up required.

## Watch items carried

- If producer wiring later extends to high-QPS read paths: re-measure per-event serialize+write cost and bound detail-object sizes (non-blocking forward note).
