# Migration replay verification input — G0 merge-train preparation (2026-12-19, code-health)

Third input for the CTO's G0 parallel resumption ("migration replay verification plan"),
complementing the orphan-branch partition and byte-adjudication. Machine-verified at current
canon.

## 1. Migration chain ground truth (re-verified at canon)

- 244 `.sql` files in `db/migrations/`: 241 numeric + exactly 3 documented legacy z-suffix
  (`0158z`, `0181z`, `0204z` — enforced as a closed exception set by both the runner and
  `sync-migration-list.mjs`)
- Numeric span 1–248, gaps exactly `210, 216, 217, 218, 219, 220, 232` — no other numbering
  anomalies; chain end `0248_posting_batches_source_unique_constraint_rename.sql`
- Governance machinery already in product: filename-pattern validation, numeric-ordering
  enforcement, duplicate-ID detection, z-exception closed-set enforcement, per-applied-
  migration sha256 binding (mutation of an already-applied migration is structurally
  detected), canonicalization discipline (CRLF/LF) in both runner and manifest tooling

## 2. Batch-queue zero-touch verification — the replay surface is stable

Fleet-wide scan of all `.patch` artifacts in canon: **zero queued batch patches carry a
diff touching `db/migrations/`**. The single grep hit (ci-doctor schema-v3 implementation)
is a migration path appearing inside a *test-fixture string literal*, not a diff target —
verified by inspection. Consequence: the migration chain the merge train assembles over is
byte-stable through the entire queued batch. Replay verification can be planned against
current ground truth without invalidation risk from the batch itself; the only
invalidation source would be NEW migrations arriving with future work.

## 3. Replay-relevant properties for the verification plan

- **Ordering semantics**: strict numeric application with z-suffix legacy positioning
  already adjudicated; gaps are intentional (documented in ARCHITECTURE-CURRENT-STATE) —
  replay must not treat gaps as corruption
- **Immutability binding**: applied-migration sha256 ledger means replay verification on a
  fresh database is the ONLY meaningful full-chain verification — in-place databases can't
  re-verify already-applied bytes beyond the hash comparison
- **Fail-closed runner**: the runner refuses undocumented z-suffixes, malformed names,
  duplicate IDs — the chain's structural validity is continuously enforced, so replay
  verification can focus on semantic execution success rather than structure
- **Canonicalization sensitivity**: replay comparison must normalize line endings exactly
  per `canonicalizeMigrationSql` — a raw byte comparison will false-positive on
  platform-converted checkouts (documented in this lane's CRLF procedural notes)

## 4. Recommended verification plan shape (input, not prescription)

1. Fresh-database full-chain replay as the batch-acceptance gate leg: apply 1→248 in order
   on a scratch database, assert zero errors, assert applied-sha256 ledger exactly matches
   recomputed canonicalized hashes of canon files
2. Post-assembly, pre-merge: re-run replay on the composed end-state tree — catches any
   migration-adjacent interaction (e.g., schema assumptions in batch-touched code) even
   though no patch touches migrations directly
3. The machine manifest option in `sync-migration-list.mjs` (SHA-bound deterministic
   manifest) is the natural oracle artifact if the train wants a pre-registered byte
   oracle rather than recomputation-at-verify-time

## Caveats

- This input covers chain structure and replay mechanics, not migration semantic
  correctness (schema drift vs application expectations is a QA-lane concern)
- The z-suffix positioning semantics are documented legacy; if the train ever ADDS
  migrations the gap positions (210 et al) are the natural insertion points and the
  architecture doc's enumeration becomes the tripwire (already monitored by this lane)

