# CI Doctor - migration EOL canonical-hash hardening v2 candidate (2026-12-17)

**Candidate:** `lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch`
**Canonical patch sha256:** `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`
**Base/canon at preparation:** `b69a2e5a`
**Status:** batch candidate only; not landed. CI Doctor is the implementer and does not count as an independent reviewer.

## Relationship to QA v1 and CTO doctrine

This v2 preserves QA's `40ccf610...` normalize-once implementation and amends it for the convergent review blockers plus CTO `migration-lf-doctrine-ruling-2026-12-17`:

1. **CI-EOL-1 / Pluto semantic control:** the CRLF runner fixture now embeds a newline inside a multiline SQL string literal and asserts the stored payload is exactly LF-only (`line-one\nline-two`, no `\r`). A regression that canonicalizes only the ledger hash while executing raw CRLF bytes would now fail the control.
2. **Lone-CR/mixed-ending rule:** canonicalization scans line-ending bytes. Uniform LF and uniform CRLF are accepted; lone CR or mixed LF/CRLF content throws `migration SQL line endings are noncanonical: lone-CR or mixed LF/CRLF content is refused`.
3. **Both patched operational/evidence paths covered:** the runner path and the manifest/sync paths use the same rule. Tests cover runner refusal before execution, sync CLI refusal, and manifest-builder refusal.
4. **Cross-surface parity control:** `tests/unit/migration-list-sync.test.ts` compares the `.mjs` sync utility behavior against the TypeScript helper across LF, uniform CRLF, lone-CR, and mixed-ending inputs.

Out of scope: existing ledger rewrite or re-provisioning doctrine. CRLF-hashed historical ledgers still fail closed as immutable mismatches; no rewrite is included.

## Validation performed with exact v2 bytes applied

| check | result |
|---|---|
| `git apply --check` | PASS |
| `git diff --check` | PASS |
| `npm run typecheck` | PASS, exit 0 |
| focused eslint on changed TypeScript files | PASS, exit 0 |
| `npx vitest run tests/unit/migration-list-sync.test.ts tests/unit/phase12-traceability.test.ts` | PASS, 36/36 |
| `npm run validate:migration-list` | PASS, 244 migrations, canonical manifest `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| real sync check while patched | PASS, same 244/count/hash |
| focused migration-runner DB test | **NOT EXECUTED** - this lane has no PostgreSQL/`MIGRATION_DATABASE_URL`; exact attempt failed before test execution at credential guard |

The DB non-execution is environmental, not a test failure. Because the semantic multiline control is the load-bearing amendment, a batch reviewer with scratch PostgreSQL must replay at least:

```text
npx vitest run tests/unit/migration-runner.test.ts -t "CRLF migration worktree bytes"
npx vitest run tests/unit/migration-runner.test.ts -t "lone-CR and mixed-ending"
```

## Composition checks at `b69a2e5a`

| composition | result |
|---|---|
| v2 alone | `git apply --check` PASS |
| v2 then migration-list CI wiring `610e844b...` | PASS |
| migration-list CI wiring then v2 | PASS |
| hash-only `2c086a99...` then v2 | PASS |

## Patch shape

Diffstat: 6 files, 162 insertions, 6 deletions:

- `lib/migration-manifest.ts`
- `scripts/migrate.ts`
- `scripts/sync-migration-list.mjs`
- `tests/unit/migration-list-sync.test.ts`
- `tests/unit/migration-runner.test.ts`
- `tests/unit/phase12-traceability.test.ts`

## Review routing

Ready for independent prelanding review. Suggested reviewers: Pluto for doctrine/semantic-control sufficiency and QA or code-health for mechanical replay. The exact v2 sha256 above must be reviewed; do not substitute the earlier QA v1 hash.
