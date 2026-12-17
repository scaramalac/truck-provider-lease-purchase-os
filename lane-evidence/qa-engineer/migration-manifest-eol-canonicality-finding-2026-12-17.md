# QA — migration manifest EOL canonicality finding and erratum (2026-12-17)

Integration head inspected: `e483450cf8744f138cf314c3d5ba109e66e7cf4b`
Machine artifact: `lane-evidence/qa-engineer/migration-manifest-eol-canonicality-2026-12-17.json`
Classification: validation-evidence canonicality defect / migration-runner portability residual. No product code was changed.

## Verdict

The migration manifest SHA-256 previously recorded by QA as deterministic,

`91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b`,

is **not the canonical migration-manifest hash**. It is a CRLF-worktree artifact of this long-lived Windows QA lane. The canonical git-blob manifest hash, independently matching CI Doctor's evidence, is:

`aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.

This is an erratum to QA's migration-list validation evidence. It is **not** evidence of divergent migration ordering, missing migrations, extra migrations, or malicious/mismatched SQL semantics. Both sides enumerate 244 migrations in the same governed order.

The migration-list CI wiring patch itself (`migration-list-governance-ci-wiring-2026-12-17.patch`, sha256 `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`) does **not** embed the incorrect hash. Its review package must nevertheless be read with this correction: the machine-manifest validation hash cited in the proposal/verification narrative was host-EOL-contaminated.

## Exact reproduction

At current integration head, the unmodified QA worktree still produces:

```text
sync-migration-list: dynamic reconciliation conformant (244 migrations)
sync-migration-list: wrote machine manifest ... sha256=91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b
```

CI Doctor's evidence at base `e3c5b03153ec91cb68c9646ce1871bf0895aa700` reports five consecutive passes at the same migration count with manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.

Direct comparison of the two manifests:

- schema version same: `migration-list-sync/v1`;
- ordering same: `numeric-then-documented-legacy-z`;
- migration count same: 244;
- entry hash differences: **231/244**;
- first difference at ordinal 1, `0001_foundation.sql`:
  - QA worktree hash `25d2c92d8b746a695f429484680f5dc16bc704ccf2826eb011fff5be992da058`;
  - canonical/git-blob hash `a9125a3bbaa091dfcc4d717ca283ffc9bacb42cdf2279efa133d70bf44d486e1`.

For `0001_foundation.sql` in this QA worktree:

- working tree: 51,423 bytes, 1,179 CRLF line endings, sha256 `25d2c92d8b746a695f429484680f5dc16bc704ccf2826eb011fff5be992da058`;
- committed git blob: 50,244 bytes, 0 CRLF / 1,179 LF, sha256 `a9125a3bbaa091dfcc4d717ca283ffc9bacb42cdf2279efa133d70bf44d486e1`.

`git ls-files --eol` confirms the canonicality split exactly:

```text
i/lf    w/crlf  attr/text eol=lf      db/migrations/0001_foundation.sql
i/lf    w/lf    attr/text eol=lf      db/migrations/0248_posting_batches_source_unique_constraint_rename.sql
```

Across all 244 migration files in this lane worktree:

- 231 are CRLF-only in the working tree;
- 13 are LF-only;
- 0 have mixed or lone-CR endings.

Reconstructing the manifest from committed git blobs reproduces CI Doctor's hash exactly:

`aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.

All 244 CI Doctor entry hashes match the committed git blobs; 231 QA entry hashes do not. The QA worktree is nevertheless `git status` clean because text normalization makes the CRLF/LF distinction invisible to ordinary git status/diff.

## Migration-runner impact probe

A read-only comparison against the existing synthetic local `lease_purchase_os` database found:

- `schema_migrations` rows: 244;
- missing migration files: 0;
- ledger mismatches when hashing raw current worktree bytes: **231**;
- ledger mismatches after LF-normalizing the same worktree bytes before hashing: **0**;
- no migrations were executed and no database rows were mutated for this probe.

This is the important operational consequence: the existing synthetic ledger is canonically LF-hashed, but the current QA worktree would fail raw migration immutability validation for 231 already-applied migrations even though `git status` is clean. The defect is therefore not limited to release-evidence manifest cosmetics; it can make valid databases appear immutable-hash-corrupted depending on checkout history.

## Root cause

`.gitattributes` correctly declares:

```text
db/migrations/*.sql text eol=lf
```

That protects fresh conforming checkouts, but it did not retroactively rewrite this long-lived lane worktree when the attribute landed. The lane preserves pre-attribute CRLF working-tree bytes while git treats the files as clean.

The hashing surfaces currently consume raw working-tree text:

- `scripts/sync-migration-list.mjs` hashes raw file contents into the machine manifest;
- `scripts/migrate.ts` hashes raw SQL when validating/recording `schema_migrations` rows;
- `lib/migration-manifest.ts` hashes caller-supplied raw file contents for release-audit migration manifests.

Thus migration hash evidence and migration-ledger validation remain checkout-history/host-EOL dependent despite the checkout-layer `.gitattributes` control.

## Errata to prior QA evidence

The following QA statements are corrected:

1. `migration-list-governance-verification.md` and the migration-list proposal cited `91f6f01e...` as the deterministic machine manifest hash. Read that as a **noncanonical CRLF-worktree hash**. The canonical hash is `aec94c50...`.
2. `heartbeats.md` line `2026-12-17T05:16:00Z` repeats the noncanonical hash. Same correction.
3. QA's statement “repeated manifest emission was byte-deterministic” remains true only within this unchanged worktree. It must not be read as cross-host canonical determinism.

No confidential data, credentials, production data, or migration content was exposed in this analysis; only filenames, byte counts, line-ending counts, and hashes are recorded.

## Required CTO/migration-steward disposition

This needs an explicit doctrine decision before any product/validation patch is landed during the freeze:

1. **Canonical-hash semantics:** should migration SQL be LF-normalized before hashing/recording because `.gitattributes` declares LF canonical, or should validation fail closed whenever working-tree bytes differ from canonical LF bytes?
2. **Runner/evidence coherence:** the chosen rule must be applied coherently to `scripts/migrate.ts`, `scripts/sync-migration-list.mjs`, `lib/migration-manifest.ts`, release-candidate audit inputs, and any scratch/runtime-conformance hash probes. Changing only the sync manifest would create a new mismatch class against `schema_migrations`.
3. **Existing-ledger compatibility:** doctrine must state how validators treat existing databases whose ledgers were canonically LF-hashed versus any host-local ledgers that may have been CRLF-hashed before the `.gitattributes` repair. No ledger mutation is proposed here.
4. **Evidence acceptance rule:** until repaired, migration manifest hashes produced outside a fresh canonical LF checkout should not be accepted as binding cross-host evidence. Hash evidence should carry either canonical blob provenance or an LF-normalization/fail-closed control statement.

QA recommendation: treat LF as the canonical byte form, make hash/ledger computation explicit rather than incidental to checkout state, and add a negative control proving a CRLF working tree cannot silently alter migration evidence or falsely invalidate an otherwise canonical ledger. Whether implementation should normalize or fail closed in each surface is a CTO/migration-steward decision because the runner touches immutable ledger semantics.

## Relationship to current convergence items

- This finding does **not** close or weaken the migration-list governance CI wiring requirement. Exact CI still needs the fail-closed generator step and preserved machine manifest.
- CI Doctor's `aec94c50...` evidence is canonical at the inspected migration content and should supersede QA's `91f6f01e...` hash in convergence tracking.
- The proposed CI wiring remains reviewable because it wires execution/evidence preservation and does not depend on the incorrect hash value.
- This is freeze-sensitive validation-infrastructure/product-runner semantics. QA has not landed a fix. Under CTO `hard-freeze-treadmill-ruling-2026-12-17`, any repair is queued batch-adjudication input only; there is no direct validation-infrastructure landing channel even after independent review.
