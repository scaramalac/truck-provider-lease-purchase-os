# STEWARD ADJUDICATION A3 — 0138/0140 in-place-mutation divergence (convergence runbook Phase A3)

Authority: CTO convergence execution runbook 2026-12-17 (28bc041b), Phase A item A3 — assigned to
migration steward. This is the binding adjudication. Machine-verified throughout; references exact blobs.

## A3-0138 — adjudication: ENHANCEMENT ALREADY EXPRESSED as forward migration; canon confirmed complete

Main-line commit 37a2487 mutated `0138_identity_token_idempotency.sql` in place (org-scoped pending
invitations). Canon respected migration immutability: byte-frozen 0138 plus immutable-evolution migration
`0238_org_scoped_pending_invitations.sql` expressing the same doctrine.

Machine-verified coverage (prior evidence, migration-drift-disposition-package-2026-12-17): every operative
SQL fragment in main's mutated variant is byte-present in canon 0138 or 0238 — `partition by
organization_id,email` dedup, `auth_invitations_one_unresolved_per_org_email_idx`, password-reset and
idempotency-key machinery. Uncovered fragments are 6 doctrine-narrative comments whose substance 0238's
header restates.

**Ruling: canon byte-exact 0138 wins at convergence. No re-expression needed — the enhancement already
exists in canonical forward-migration form. Zero semantic loss. Main's in-place variant is rejected as
an immutability violation whose content is fully subsumed.**

## A3-0140 — adjudication: EXPLICIT REJECTION of migration_data_evidence machinery

Main-line commit 856a2ce mutated `0140_legal_generation_immutability.sql` in place, adding 28 lines:
`migration_data_evidence` table (migration-name/table/operation/row-count/before-after hashes/
approval-reference, RLS system-only, append-only trigger) + preflight guards + evidence-row inserts.

Grounds for rejection, machine-verified:

1. **Zero product consumers on either branch.** `git grep migration_data_evidence` across integration
   canon: zero migrations, zero lib/app code, zero tests. On main: exactly the migration itself and
   `tests/unit/contract-generation.test.ts`. The machinery is dead weight in practice.
2. **The core enforcement semantics already exist in canon 0140 byte-frozen original**: transaction_input_id
   column addition, manifest backfill, 4 raise-exception guards. Main's addition is an evidence-recording
   layer atop enforcement canon already has — not enforcement itself.
3. **The preflight guards are vacuous under fresh-provisioning doctrine.** They guard against legacy-data
   states (assemblies lacking valid transaction_input_id binding) in databases with pre-existing data.
   Per the CTO train-window/ephemeral reprovision doctrine, all post-convergence provisioning is fresh;
   no legacy-data database exists or will exist for these guards to protect.
4. **Canon's audit-chain machinery** (0001/0060 before_hash/after_hash evidence columns) covers the
   governance intent in general form for business-entity mutations. Migration-internal evidence is a
   narrower semantic with no demonstrated consumer.
5. Parsimony/freeze doctrine: nothing lands in canon without product justification. None exists.

**Ruling: canon byte-exact 0140 wins at convergence. The `migration_data_evidence` machinery is explicitly
REJECTED — not carried, not re-expressed. If a future product requirement justifies migration-backfill
evidence, it must be authored as a new forward migration on its own merits, not inherited through a merge
artifact.**

### Required downstream coupling (C2 test union executor attention)

Main's `tests/unit/contract-generation.test.ts` asserts (a) a `migration_data_evidence` row exists for
migration_name='0140_legal_generation_immutability'/table contract_package_assemblies, and (b) append-only
enforcement on that table. **These assertions must NOT survive the C2 union** — they exercise machinery
this adjudication rejects. The union retains main's other legal-generation immutability assertions
(legal_document_approvals append-only, fixed operator-safe error categories) which are machinery-independent.

## Hash-chain lineage documentation (A3 requirement)

| file | main blob (short) | canon blob (short) | convergence resolution |
|---|---|---|---|
| 0027_backup_search_path_hardening.sql | 9a26ad0b8ab4 | 76fab4e9b40c | canon byte-exact (prokind fix; uncontested per runbook C6) |
| 0138_identity_token_idempotency.sql | 4f8ddc967f74 | 336f62f81165 | canon byte-exact; enhancement already in 0238 (A3-0138) |
| 0140_legal_generation_immutability.sql | 19493bae7f60 | c33a557c7730 | canon byte-exact; mutation rejected (A3-0140) |
| 0136_signature_envelope_document_immutability.sql | main-only | absent | dropped; canon carries 0155 renumber per 19f022bb |

Post-convergence invariant (machine-checkable in one command): converged main's `db/migrations/` ls-tree
must equal integration pre-merge tip byte-for-byte on every path — paths and blob hashes both.

## Interaction with main-provisioned databases

None. Train-window/ephemeral doctrine: no durability obligations. Any database that recorded main's mutated
variants in schema_migrations is ephemeral validation infrastructure; post-convergence provisioning is fresh
from the collision-free chain.
