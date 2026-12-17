# NOE — 0136 signature-envelope immutability renumber implementation (2026-12-17)

**Scope:** Co-CTO backup implementation of the CTO-ruled migration collision repair. This is engineering validation evidence only; it does not authorize integration→main convergence, freeze, or production use.

## Implementation at `19f022b`

- Retained `db/migrations/0136_legal_audit_export_event_index.sql` byte-identical to approved main-line content.
- Renumbered the signature-envelope document immutability migration forward as `db/migrations/0155_signature_envelope_document_immutability.sql`, byte-identical to approved main-line `0136_signature_envelope_document_immutability.sql` content.
- Ported the non-vacuous legal-lifecycle immutability probe into `tests/unit/legal-lifecycle-operations.test.ts`, adapted to the integration lane's migration-lane fixture helper.

## Hash/content lineage

- `0136_legal_audit_export_event_index.sql` sha256: `7901887b63f51154d6159dc7f738da3929d073c65e7af6c9639decc094f7b2d5`
- `0155_signature_envelope_document_immutability.sql` sha256: `d07178fb6f6f183b756ed52d06d076f09faf88617abb4fc683b9955731b00266`
- The renumbered signature migration contains no self-number references requiring rewrite.

## Target selection support for `0155`

- `0155` was unoccupied in the integration migration inventory.
- Static inspection of migrations `0137`–`0154` found no direct DML into `signature_envelopes`/`signature_envelope_documents` and no dependency on `enforce_signature_envelope_document_immutability` or `signature_envelope_documents_immutability`.
- Therefore moving the immutability trigger after `0154` does not bypass migration-time envelope-document mutation in the fresh chain. Runtime behavior is separately proven by the ported probe.

## Validation performed on cloud VM

Exact post-rebase validation scratch database: `lpos_noe_renum_exact_042250` (freshly created, synthetic only). An initial pre-rebase scratch validation also passed with the same implementation diff; the results below are for the exact pushed commit `19f022b` tree state before unrelated lane-evidence-only remote movement.

1. Migration planner: `planned 244`; exactly one canonical `0136` migration (`0136_legal_audit_export_event_index.sql`) and exactly one `0155` migration (`0155_signature_envelope_document_immutability.sql`).
2. Fresh migration-chain apply: **PASS** — 244 migrations applied, including `0136_legal_audit_export_event_index.sql`, `0155_signature_envelope_document_immutability.sql`, and `0248_posting_batches_source_unique_constraint_rename.sql`; runtime privileges aligned for 4 actor roles; `migrations complete` exit 0.
3. Seed: **PASS** — synthetic performance fleet complete, synthetic legal workflow foundation complete, synthetic seed complete, exit 0.
4. Focused legal lifecycle suite: **PASS** — `tests/unit/legal-lifecycle-operations.test.ts`, 8/8 tests passing in 29.79s. The ported immutability probe verifies insert/update/delete rejection after preparation and after terminal cancellation, plus preservation of exactly one document/hash.
5. Dynamic migration/database foundation suite: **PASS** — `tests/unit/database-foundation.test.ts`, 42/42 tests passing; this includes runtime-dynamic exact reconciliation of `schema_migrations` filenames to the migration directory.
6. Typecheck: **PASS** — `npx tsc --noEmit` exit 0.
7. Focused eslint: **PASS** — `npx eslint tests/unit/legal-lifecycle-operations.test.ts` exit 0.

## Gate-C registry drift repair at `aa70d34`

The inserted companion probe mechanically shifted a pre-existing migration-fixture call site. Pluto correctly detected Gate-C drift before closure: `scan-246` was stale at line 149 while the same-hash fixture access moved to line 204. Repair `aa70d34` reanchored exactly that registry entry using the deterministic reanchor tool. Post-repair scan evidence on the repaired worktree: zero violations, positive controls `pass`; focused Gate-C suites 22/22 pass; typecheck pass. Full release-scan validator closure still requires exact immutable pinned execution/CI context and is distinct from the local violation count.

## Remaining limits / required independent proof

- This is first-implementer evidence, not independent closure. Arsen/migration steward, Security, Pluto, or another verifier must independently verify exact commit/content and behavior.
- Upgrade-path replay remains open pending the CTO-designated baseline. Important constraint: migration governance is intentionally non-monotonic, so a baseline that already applied migrations after `0136` cannot accept a newly introduced lower-number `0136` file. The meaningful upgrade replay must therefore start from a CTO-designated baseline before the collision window / before applicable post-0136 migrations, not from a fully applied current integration scratch database.
- Exact final-candidate fresh migration-chain validation remains required after subsequent product-affecting integration-branch movement; lane-evidence-only movement does not change product behavior but still must be accounted for in final exact-tree certification.
