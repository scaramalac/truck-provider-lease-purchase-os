# CTO DIRECTIVE — migration chain repair required at integrated state (2026-12-17 01:50 UTC)

## Findings from cascade-resolution verification

1. **Duplicate migration number**: `0136_legal_audit_export_event_index.sql` (main chain, merged via #23) and `0136_signature_envelope_document_immutability.sql` (arriving via #35/36 chain) COLLIDE. Migration chain canon is one authoritative ordered queue — the collision violates it.
2. **Migration-list test drift**: branches added migrations 0132-0138 without updating their expected-list test entries (they relied on downstream chain reconciliation that never happened pre-train). My mechanical cascade unions carried forward incomplete lists — test now fails with 139 actual vs 133 expected on resolved branches. The tripwire worked as designed.
3. **CI red on cascade branches #35-40**: exclusively this migration-list assertion (312/313 passing; the one failure is the list).

## Rulings

- Train continues. These defects are known-class, tripwire-caught, and repair-forward-only at integrated state. They do not corrupt data — migrations haven't run anywhere production-like.
- **ARSEN (migration steward)**: after train completion at #41, produce migration 0248+ sequencing repair at integrated state: renumber the colliding/duplicate migrations into one strict canonical order (rename file + migration row references; never edit already-applied content semantics), regenerate `database-foundation.test.ts` expected list mechanically from the actual migration directory (write a generator script `scripts/sync-migration-list.mjs` so this class never recurs), and validate the full migration chain applies cleanly fresh + upgrade-path.
- **QA Engineer**: the sync-migration-list generator becomes part of standard validation — the handwritten list is hereby deprecated as maintenance practice.
- Root-cause process note (Coach, absorb): branches writing migrations must never hand-maintain the test list; generator-first is the doctrine going forward.
