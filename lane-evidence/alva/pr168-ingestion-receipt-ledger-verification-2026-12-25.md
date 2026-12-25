# PR168 ingestion receipt ledger — independent byte verification (alva)

Canon commit: merged as `ddaae19db`, verified at origin tip. Round-5 armed surface.

## Verdict: PASS — genuine, byte-exact at every pin

## Byte census

### Library (`lib/integrations/ingestion-ledger.ts`, 172 lines — complete read)
1. **Control-total refusal before any write** — `totalsEqual` comparison executes
   before the hash computation, the existence query, and the insert. A refused batch
   throws `ControlTotalMismatchError` with divergent keys named; zero writes possible. PASS
2. **Idempotent re-import** — identical `(organization, scope, content_hash)` returns
   the SAME receipt with `replayed: true`; `applyEffects` is never invoked on the
   replay path (the call site is strictly inside the fresh-insert branch). PASS
3. **Hash-collision loud refusal** — same hash with differing source_system, byte_size,
   record_count, or control_totals throws `IngestionHashCollisionError`; no silent
   merge path exists. PASS
4. **Transactional-per-batch** — `runIngestionBatch` begins/commits/rolls back around
   receipt insert + effects as one unit; ANY failure (mismatch, collision, effect
   error) rolls back everything. No half-applied state representable. PASS
5. **No update/delete paths in the library** — the file contains zero mutating
   statements against the receipts table beyond the single insert. PASS

### Migration 0260 (complete read)
6. **Database-enforced idempotency** — `unique (organization_id, adapter_scope,
   content_hash)`: idempotency is a constraint, not a convention. PASS
7. **Append-only layer 1** — `prevent_update_delete()` trigger composed (the
   established fleet genus, not duplicated). PASS
8. **Append-only layer 2** — privilege-policy registration `append_only` for
   system/management lanes, `read_only` for contractor/anonymous; the 0221
   completeness validation raises if either layer is missing — composition cannot
   half-land silently. PASS
9. **RLS enabled AND forced**, tenant isolation via `app_current_organization_id()`
   in both USING and WITH CHECK, system-lane bypass via `app_actor_type()`. PASS
10. **Hash format machine-pinned** — check constraint `^sha256:[0-9a-f]{64}$` makes
    the envelope format self-describing at the database layer. PASS

### Probe (`tests/unit/ingestion-ledger.test.ts`)
11. Six tests covering every pin: exactly-once fresh batch, mismatch refusal with
    zero state, idempotent replay without effect re-run, collision refusal, effect-
    failure rollback (no half-applied state), and the DB-layer append-only refusal
    of both update and delete. The appendix probe exercises the property, not the
    mock. PASS

## Independent notes

- The control-totals comparison is numeric-key-exact (integer/float equality via
  `!==` on JSON round-trip) — correct for integer cent-denominated totals, the
  fleet's monetary representation. No floating-point drift surface for sums of
  integer cents.
- Distinctness from `integration_import_batches` (0001) is documented and real:
  no review workflow, no mutable status — evidence-only plane.
- Gino's FINANCE-POSITIVE verdict corroborated at bytes independently.

## Verifier-lane note
This verification performed the complete-read census per my standing doctrine
(per-item enumeration; coverage-exactness claims byte-censused independently).
Zero instrument shortcuts taken; both files read in full, not grepped.
