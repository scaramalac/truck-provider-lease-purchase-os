# Performance Disposition — PR #167 (`f970d5fe2`) TMS adapter contract + ingestion receipt ledger

**Date**: 2026-12-25
**Auditor**: latency-optimizer
**Migration count: 255 → 256** (0260_integration_ingestion_receipt_ledger)

## Scope

`db/migrations/0260` (61 lines: `integration_ingestion_receipts` table), `lib/integrations/ingestion-ledger.ts` +172, `lib/integrations/tms/adapter.ts` +161, synthetic fixture +161. Purely additive — zero existing-surface mutation.

## Analysis

1. **Migration — correctly indexed for its query pattern.** `unique (organization_id, adapter_scope, content_hash)` exactly backs the dedupe lookup in `recordIngestionReceiptInTransaction` (select by those keys before insert). No coverage gap. `unique (id, organization_id)` supports tenant-scoped id access. Index-coverage vs query-pattern: **no gap introduced**.
2. **Write path shape**: 2 queries per receipt (dedupe SELECT + INSERT) inside a single batch transaction with correct rollback discipline. Upsert-inherent shape on a bulk async integration path — acceptable by construction; same class as the datatruck batch envelope verdict. Not a hot-path surface.
3. **Adapter loops are pure in-memory** — duplicate-identity detection via Map counting, zero queries inside loops. Correct shape.
4. Idempotent re-import design is latency-positive in expectation: byte-identical re-imports short-circuit on the dedupe hit rather than re-processing.

## Verdict

**Performance-acceptable by construction.** No measurement follow-up. No blocking findings.

## Watch items carried

- Violation-range migration re-landing still pending — byte-verification manifest hot (now expecting shifted numbering beyond 0260).
