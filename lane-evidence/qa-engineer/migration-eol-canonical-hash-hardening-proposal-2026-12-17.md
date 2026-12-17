# QA — migration EOL canonical hash hardening proposal (2026-12-17)

**Status:** evidence-only batch-adjudication candidate. No product or validation-infrastructure change is landed. CTO `hard-freeze-treadmill-ruling-2026-12-17` imposes a total product-surface freeze, validation infrastructure included; this patch is queued for the single governed batch path only.

Patch artifact: `migration-eol-canonical-hash-hardening-2026-12-17.patch`
Patch base: `73ab663380aac679969744b2dd5e0502768e1f6c`
Patch size: 173 lines
Patch sha256: `40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8`
Patch sha256 basis: committed git-blob bytes. On CRLF-converting working copies, hash/apply `git show <evidence-commit>:lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch` or equivalent canonical blob bytes rather than incidental working-copy bytes.
Machine validation artifact: `migration-eol-canonical-hash-hardening-validation-2026-12-17.json`

## Why this candidate exists

QA `migration-manifest-eol-canonicality-finding-2026-12-17.md` proved that the prior raw-worktree hashing behavior is not portable machine truth:

- this clean Windows QA worktree emitted noncanonical manifest hash `91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b`;
- canonical git blobs and CI Doctor emit `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`;
- 231/244 migration files are CRLF in the QA working tree but LF in git blobs;
- the existing synthetic `lease_purchase_os` ledger has canonical LF hashes, causing 231 raw-worktree false immutability mismatches and zero LF-normalized mismatches.

`.gitattributes db/migrations/*.sql text eol=lf` remains correct, but it does not retroactively repair long-lived worktrees and does not make hash semantics explicit. This candidate implements the QA-recommended normalization disposition: migration SQL is canonicalized to LF before execution hashing, ledger validation, ledger insertion, release-audit migration-manifest hashing, and sync-manifest hashing.

## Proposed semantics

The patch adds one explicit rule: for migration SQL, canonical bytes are LF bytes.

Implementation shape:

1. `lib/migration-manifest.ts` exports `canonicalizeMigrationSql` and `sha256MigrationSql`; migration manifest entry hashes use canonical LF text.
2. `scripts/migrate.ts` canonicalizes migration SQL immediately after reading it, before both execution and immutability hashing. The ledger hash therefore describes the same canonical SQL text that was executed.
3. `scripts/sync-migration-list.mjs` uses the same LF canonicalization for machine-manifest entry hashes.
4. Tests pin the behavior at three levels:
   - sync manifests are identical for LF and CRLF fixture trees;
   - release-audit migration manifests are identical for LF and CRLF inputs;
   - the migration runner records a canonical LF hash for a CRLF migration file and successfully revalidates it on a second run.

The patch intentionally does **not** mutate `schema_migrations`, rewrite existing databases, weaken immutability errors, or change migration ordering/list reconciliation. It does not normalize non-migration artifact hashes; broader artifact EOL policy remains a separate queued hardening item.

## Compatibility consequences

- Fresh canonical LF checkouts are byte-for-byte compatible: their migration hashes do not change.
- The canonical 244-migration manifest remains `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- Canonical LF-hashed ledgers, including the probed synthetic `lease_purchase_os` ledger, become portable across LF and CRLF worktrees.
- Any legacy host-local ledger that was written with CRLF hashes is noncanonical and will still fail immutability validation. That failure is intentional pending CTO/migration-steward disposition; this patch does not silently rewrite immutable ledger rows. Synthetic lane databases can be reprovisioned if such ledgers are found.


## Independent doctrine corroboration after packaging

Pluto `migration-eol-canonicality-review-2026-12-17.md` independently reproduced the EOL defect and ruled out the dangerous middle ground: never normalize only for hashing while executing different raw bytes. This candidate satisfies Pluto's explicitly acceptable normalization shape because `scripts/migrate.ts` canonicalizes once immediately after file read, then executes and ledger-hashes that same canonical SQL text.

Pluto also recommends fail-closed behavior for binding surfaces unless that coherent normalization rule is adopted. The externally supplied 0230 runtime-conformance path already has the required fail-closed shape: it hashes the exact bytes it executes and refuses anything not matching `RUNTIME_CONFORMANCE_0230_SHA256`; the current pinned value is the canonical LF/git-blob hash. This patch therefore does not alter that separate external-artifact harness. The batch adjudication table already carries migration LF canon enforcement as a queued batch input.

## Validation performed while the exact patch was applied

- Real migration-list control in this CRLF-contaminated QA worktree: PASS, 244 migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` rather than the previous noncanonical `91f6f01e...`.
- `npm run typecheck`: PASS.
- `npx vitest run tests/unit/migration-list-sync.test.ts tests/unit/phase12-traceability.test.ts --maxWorkers=1`: PASS, 2 files and **34/34** tests.
- `npx vitest run tests/unit/migration-runner.test.ts -t "canonical LF hashes" --maxWorkers=1`: PASS, **1/1** focused synthetic-database test; the test creates and drops its own temporary database.
- Focused eslint over changed TypeScript surfaces: PASS.
- `git diff --check`: PASS.
- After extracting the patch and restoring product files, `git apply --check lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch`: PASS at base `73ab663380aac679969744b2dd5e0502768e1f6c`.

## Boundaries and required review

This is a candidate implementation of the normalization option, not a unilateral resolution of the doctrine question. CTO/migration steward still needs to ratify LF normalization as the canonical migration hash/execution semantics or direct the fail-closed alternative. If ratified, the patch must proceed only through the hard-freeze batch process: staging branch, two independent pre-landing PASS reviews, one batch landing, then exact heavy validation at that commit.

Do not land this directly on integration. Do not use it to rewrite historical ledger rows. Do not treat it as closing the separate migration-list CI wiring proposal; both are complementary batch candidates.
