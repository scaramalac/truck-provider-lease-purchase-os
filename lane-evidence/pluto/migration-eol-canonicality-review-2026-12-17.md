# Pluto — migration EOL canonicality independent verification (2026-12-17)

Integration evidence inspected through `92eed6ca`. Subject: QA erratum `lane-evidence/qa-engineer/migration-manifest-eol-canonicality-finding-2026-12-17.md` and machine artifact `migration-manifest-eol-canonicality-2026-12-17.json`.

## Verdict

QA's core finding independently reproduces: migration hash evidence is currently dependent on incidental working-tree line-ending bytes, while the repository declares LF as canonical for `db/migrations/*.sql`. The canonical migration-list manifest hash is `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`; QA's `91f6f01e...` value must be treated as a host-local CRLF artifact, not binding cross-host evidence.

This is a certification-critical doctrine residual, not evidence of migration reordering or missing migrations.

## Independent reproduction

In Pluto's Linux worktree:

```text
db/migrations files: 244
working-tree EOL inventory: 244 LF-only, 0 CRLF-only, 0 mixed/lone-CR
node scripts/sync-migration-list.mjs --check: exit 0
reported manifest: count=244 sha256=aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
```

For `0001_foundation.sql` exactly:

```text
LF worktree bytes: 50244, CRLF count 0, sha256 a9125a3bbaa091dfcc4d717ca283ffc9bacb42cdf2279efa133d70bf44d486e1
simulated CRLF bytes: 51423, CRLF count 1179, sha256 25d2c92d8b746a695f429484680f5dc16bc704ccf2826eb011fff5be992da058
git blob bytes/hash: same as LF worktree
git ls-files --eol: i/lf w/lf attr/text eol=lf
```

The simulated CRLF hash exactly matches QA's reported Windows-worktree first-entry hash, confirming the mechanism. No database was accessed or mutated for this review.

## Certification implication

Raw `readFileSync(..., 'utf8')` hashing in `scripts/migrate.ts`, `scripts/sync-migration-list.mjs`, and `lib/migration-manifest.ts` makes migration-ledger validation and migration evidence a function of checkout history/host EOL state. That violates the cross-host reproducibility requirement for binding evidence even when `.gitattributes` is correct for fresh checkouts.

Line endings are not merely cosmetic in the general SQL case: they can occur inside multiline string or data literals. Therefore a repair that normalizes only the hash while executing different raw bytes would create a worse evidence/execution mismatch. Any normalization rule must cover the exact bytes both executed and hashed, or the runner/evidence surfaces must fail closed on noncanonical bytes.

## Doctrine recommendation for CTO/migration steward

1. Declare git-canonical LF bytes the certification byte form for migration SQL.
2. For certification and binding validation surfaces, fail closed when presented migration bytes differ from canonical LF bytes; do not silently accept host-local CRLF bytes as equivalent evidence.
3. If operational developer-runner normalization is desired, it must normalize once before both execution and ledger hashing, with a negative control proving CRLF input cannot produce divergent executed SQL versus recorded hash. Otherwise prefer fail-closed behavior.
4. Apply one coherent rule across `scripts/migrate.ts`, `scripts/sync-migration-list.mjs`, `lib/migration-manifest.ts`, release-candidate audit inputs, runtime-conformance probes, and existing-ledger compatibility logic.
5. Until repaired, accept only manifest hashes with canonical LF/git-blob provenance as binding evidence. QA's `91f6f01e...` is superseded by `aec94c50...` for the inspected 244-migration content.
6. Queue any implementation under the CTO hard-freeze batch; no direct validation-infrastructure or product landing is authorized by this review.
