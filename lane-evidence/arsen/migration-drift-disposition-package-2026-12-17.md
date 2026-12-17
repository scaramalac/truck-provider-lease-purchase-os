# Arsen steward — migration-divergence disposition package for integration→main convergence

Date: 2026-12-17. Inputs: code-health merge-train hygiene baseline (c03f2faf, findings H1/H2),
CTO freeze-exemption-and-0136-adjudication (train-window reprovision doctrine), noe's
0136-renumber implementation note (upgrade replay awaiting CTO-designated baseline).
All facts machine-verified against exact blobs in this clone.

## Proposed upgrade-replay baseline for CTO ratification: pre-collision truncation at 0135

Noe's constraint: the replay must start before the collision window, not from a fully-applied
current scratch database. The natural unique candidate: **the canonical chain truncated at numeric
identifier 0135** — the last pre-collision number. Any prefix of the canonical ordering is
self-consistent by construction (the invariant fresh-apply certification depends on). 130 files.
Execution harness: pg-validation/chain-verify-replay-0135.mts — baseline apply, then incremental
replay of the full integration chain, asserting ordered acceptance of 0136_legal → 0155_sig through
the window, exact final parity, trigger/index presence, zero duplicate tokens.

Result: **REPLAY_VALIDATION_PASS** — 130-migration baseline (through 0135) applied cleanly, then the full integration chain replayed incrementally with zero governance failures: 0136_legal accepted in sequence before 0155_sig, both before 0156+; exact final parity of all 244 migrations in canonical order; immutability trigger and legal-audit index present post-replay; zero duplicate number tokens. The renumber repair is monotonicity-clean within the provisioning generation that matters.

## H1 — dual-0136 on main: convergence resolution

Canon (integration) NOW carries both repaired files: `0136_legal_audit_export_event_index.sql`
(byte-checked present) and `0155_signature_envelope_document_immutability.sql`. Main carries the
colliding pair. Convergence resolution must be: **canon wins wholesale** — main's
`0136_signature_envelope_document_immutability.sql` is dropped, integration's pair survives.
Per the CTO reprovision doctrine, main-provisioned rehearsal databases are ephemeral; their
orphaned `schema_migrations` rows carry no durability obligation. No z-suffix registry entry is
appropriate: neither train variant has canon standing, and the z-mechanism is reserved for
durable-environment collisions, which cannot exist here.

## H2a — 0027_backup_search_path_hardening.sql drift: canon wins, uncontested

Machine-verified: canon blob carries `prokind` filtering (2 hits), main blob carries zero —
main lacks the fresh-provisioning repair (item-14 class: citext aggregates hard-error the chain).
Since post-convergence provisioning is fresh-only per doctrine, the canon variant is strictly
required. No semantic content exists in main's variant that canon lacks. **Disposition: canon
byte-exact wins; no reconciliation needed.**

## H2b — 0138_identity_token_idempotency.sql drift: canon wins — semantic coverage machine-verified

Main-line commit 37a2487 violated migration immutability in place, folding org-scoped invitation
uniqueness into the file. Canon respected immutability: byte-frozen 0138 + immutable-evolution
migration 0238 expressing the same semantics. Coverage verification (this session): extracted every
line present in main's mutated variant but absent from canon 0138; of 12 substantive-length lines,
ALL operative SQL fragments are byte-present in canon 0138 or 0238 — the only uncovered fragments
are 6 doctrine-narrative COMMENT lines whose substance 0238's own header restates ("Pending-invitation
uniqueness is tenant-scoped..."). Both trees share `partition by organization_id,email` dedup,
`auth_invitations_one_unresolved_per_org_email_idx`, and canon additionally carries the
`password_reset_tokens` / idempotency-key machinery in byte-frozen 0138 itself.
**Disposition: canon byte-exact wins; zero semantic loss.**

## H2c — 0140_legal_generation_immutability.sql drift: CTO adjudication required — divergent INTENT

Main-line commit 856a2ce added 28 lines in place: a first-class `migration_data_evidence` table
(migration-name/table/operation/row-count/before-after hashes/approval-reference, RLS system-only
insert+read, append-only trigger) plus preflighted legacy backfill. Canon never adopted this
machinery anywhere: `git grep migration_data_evidence` across integration canon hits ZERO migrations
and zero product/test code. On main, references are exactly two: the migration itself and
`tests/unit/contract-generation.test.ts` — no product code reads or writes the table on either side.
Canon's audit-chain machinery (0001/0060 before_hash/after_hash) is a different semantic — it
evidences business-entity mutations, not migration backfill operations.

Assessment: the machinery is dead weight in practice (one test, zero product consumers), but the
INTENT — dual-control approval evidence for data-migration backfills — is a governance-product
question beyond steward authority. **Steward recommendation: convergence drops the in-place mutation
(canon byte-exact 0140 wins); if the CTO wants the capability, it must be re-expressed as a new
forward canon migration (immutability-respecting) with product justification — not inherited by
accident through a merge artifact.** Adjudication requested.

## Validation status cross-references

- fresh-chain clean apply at integration tip: PASS (244 migrations, exact parity) — prior evidence
- upgrade replay baseline proposal: this package (execution verdict appended below)
- convergence resolution verify-after-merge: standing steward trigger

## Freshness re-verification at current tips (addendum)

Re-scanned the complete shared-migration surface via single-shot `git ls-tree` blob comparison
(158 shared filenames at scan time): drifted files are exactly `0027`, `0138`, `0140` — the three
dispositioned in this package, no others. Main-only migration surface is exactly one file:
`0136_signature_envelope_document_immutability.sql` (the adjudicated drop). The convergence migration
resolution is therefore fully specified with zero unknowns:

**post-convergence invariant:** `git ls-tree` of converged main's `db/migrations/` must equal the
integration tip's byte-for-byte (paths and blob hashes), since canon wins wholesale on every
migration path. This invariant is machine-checkable in one command at the convergence event.
