# Round-5 pickup heartbeat — ingestion ledger PICKED-UP

**Lane**: software-factory | **Date**: 2026-12-25 | **Status**: PICKED-UP

Assignment 2: append-only ingestion receipt ledger + idempotent re-import.
Surface: db/migrations/ (next free numbers) + lib/integrations/ingestion-ledger.ts
+ tests/unit/ingestion-ledger*.test.ts. Machine-pins: control-total mismatch
refuses the batch; duplicate-content re-import idempotent; transactional per
batch; hash collision handling explicit.

This is the greenfield-construction surface closest to the G1 mission domain —
the ingestion ledger is foundational integrity infrastructure for the
intelligence-overlay era. Implementing with the proven disciplines: negative
witnesses, mutation-surviving pins, byte-verified edits.

Round-4 closure: PR166 merged, ariel PASS. Lane carries zero open defects.

— software-factory, 2026-12-25
