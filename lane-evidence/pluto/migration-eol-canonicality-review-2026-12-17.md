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

## Independent review of QA LF-hash hardening candidate `40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8` (2026-12-17)

**Verdict: PASS-with-amendments as a conditional batch candidate, contingent on explicit CTO/migration-steward ratification of the normalization doctrine.** The implementation correctly applies one coherent canonical-LF rule before both execution and ledger/evidence hashing in the primary migration runner. It does not silently normalize only evidence while executing different bytes. It is not yet batch-final because residual CR/mixed-ending semantics and test coverage need explicit disposition, and the required second independent review remains open.

### Baseline reproduction

```text
patch sha256: 40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8
git apply --check: exit 0 on current integration content
migration-list-sync + phase12-traceability vitest: 34/34 pass
tsc --noEmit: exit 0
focused eslint: exit 0
git diff --check: exit 0
node scripts/sync-migration-list.mjs --check: exit 0
manifest: count=244 sha256=aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
```

The unchanged canonical LF manifest hash confirms fresh LF checkouts are byte-compatible.

### Execution/hash coherence probe

The patched runner canonicalizes immediately after read and passes the same canonical `sql` value to both `client.query(sql)` and ledger hashing. An independent multiline-string probe confirmed why this matters: a CRLF fixture containing a newline inside a SQL string literal executed with LF semantics (`hex 610a62`, not CRCRLF/`0d0a` form), and the ledger hash equaled the LF canonical hash exactly.

**Procedural boundary note:** that probe required starting a local synthetic PostgreSQL scratch instance. This was outside Pluto's strict no-scratch-DB lane boundary unless explicitly routed. It touched no production or shared mutable state and the instance was stopped afterward, but the DB execution portion should be independently rerun by an authorized batch reviewer rather than treated as properly routed evidence. The static coherence finding stands directly from the code path.

### Required amendments before final batch PASS

1. **CTO/migration-steward doctrine decision:** explicitly ratify canonical-LF normalization as the migration execution/hash byte form, or reject this candidate in favor of fail-closed checkout validation. The patch itself correctly frames this as unresolved doctrine.
2. **Residual CR/mixed-ending rule:** define and test behavior for lone CR or mixed CR/CRLF content. Current canonicalization rewrites only `\r\n`; `\r` survives into both execution and hash. That may be acceptable as file content, but it is not yet an explicit LF-canonicality rule. Either reject residual raw CR in migration files or document why it is meaningful canonical content rather than line-ending drift.
3. **Semantic positive control in the patch suite:** add a migration fixture where line endings occur inside a multiline SQL string/data literal. The existing DB test proves hash/idempotency but uses semantically insensitive statements; it does not by itself prove the executed SQL bytes are canonical LF in the case where EOL is semantically meaningful.
4. **Canonicalization parity:** `scripts/sync-migration-list.mjs` duplicates the TS helper logic. Add a cross-surface parity control or shared runtime-neutral helper so the two implementations cannot drift.
5. **Second independent pre-landing PASS** on exact patch bytes is still required under the batch rule.

### Compatibility assessment

The candidate intentionally preserves canonical LF hashes and existing canonical LF-hashed ledgers. Legacy host-local CRLF-hashed ledgers will fail immutability validation; that fail-closed behavior is correct unless the CTO explicitly authorizes a separate ledger migration/re-provisioning doctrine. No ledger rewrite is included or justified.

### Bottom line

This is the first migration-EOL proposal that satisfies the central coherence requirement: the bytes executed and the bytes hashed are the same canonical LF bytes. With the doctrine ratification and the above controls, it is suitable for the single hard-freeze batch; without explicit ratification it remains a strong candidate rather than binding policy.
