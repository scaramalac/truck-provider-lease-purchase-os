# QA — independent replay review: migration EOL canonical-hash hardening v2 (2026-12-17)

**Verdict:** **PASS — mechanical replay and DB-backed validation** for exact patch `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`.
**Scope boundary:** this is QA's independent patch-level mechanical replay. It does **not** replace Pluto's doctrine/semantic review, CTO/Noe batch-scope authority, or the later required dual PASS review of the exact composed batch tree.

## Exact artifact and claim

- Candidate: `lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch`
- Canonical patch sha256: `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`
- Canonical patch size: 13,122 bytes
- Validation base: `08092d5e592253d7298686c3084c7033f1273351`
- Claim: `migration-eol-v2-independent-mechanical-replay`, published before execution in QA heartbeat commit `08092d5e` at `2026-12-17T12:30:43Z`.
- Exactness control: `git show` canonical blob bytes hashed to the candidate sha256; after applying those bytes, `git diff --binary` also hashed to the exact same candidate sha256. The working-copy patch file hash differs on this Windows host because of CRLF conversion and was not used.

## Doctrine/mechanical assessment

1. **Normalize-once is implemented coherently.** `scripts/migrate.ts` canonicalizes migration SQL immediately after reading it, then uses that same normalized string for execution and for the `schema_migrations` hash.
2. **Lone-CR/mixed-ending inputs fail closed.** The shared scanner accepts uniform LF and uniform CRLF, rejects any lone CR, and rejects content combining bare LF with CRLF endings.
3. **The positive CRLF control is non-vacuous.** Its multiline SQL string fixture proves the executed payload is exactly `line-one\nline-two` and contains no `\r`; a hash-only normalization regression would fail this control.
4. **Both candidate paths are covered.** Runner execution/revalidation and manifest/sync hashing use the same canonicalization rule, with tests at runner, sync CLI, and manifest-builder levels.
5. **Historical immutable ledgers are not rewritten.** That remains correct. A legacy CRLF-hashed host-local ledger must fail closed or be reprovisioned under steward doctrine; the patch does not silently mutate history.

No blocking findings.

## Independent validation replay

| check | result |
|---|---|
| canonical patch sha256 verification | PASS — `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` |
| `git apply --check` before application | PASS |
| post-apply `git diff --binary` identity | PASS — exact same sha256, 13,122 bytes |
| `git diff --check` | PASS |
| `npm run typecheck` | PASS, exit 0 |
| focused eslint over all changed TS/JS surfaces | PASS, exit 0 |
| `npx vitest run tests/unit/migration-list-sync.test.ts tests/unit/phase12-traceability.test.ts --reporter=dot` | PASS, 2 files, **36/36** tests |
| `npx vitest run tests/unit/migration-runner.test.ts --reporter=dot` | PASS, 1 file, **16/16** tests using synthetic temporary databases |
| `npm run validate:migration-list` | PASS, 244 migrations, canonical manifest `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| `npm run scan:secrets` | PASS, 2,450 tracked files |
| `npm run scan:host-paths` | PASS, 2,450 tracked files |
| composition spot-check: v2 then migration-list wiring `610e844b...` | PASS, `git apply --check` |

## Additional QA side-effect probe

Because the candidate's negative runner fixture uses `select` statements, QA additionally ran a scratch-only probe with side-effecting DDL as the first statement in both noncanonical inputs. The probe is not part of the patch and is not committed.

Machine output sha256: `636fbc39f7d20dbf85e14773e2524a59ed573ccc1d83cffe060d50263c9f48dc`

| case | required refusal observed | side-effect table present |
|---|---:|---:|
| lone CR | yes | no |
| mixed LF/CRLF | yes | no |

Both cases failed before execution with `migration SQL line endings are noncanonical: lone-CR or mixed LF/CRLF content is refused`; the temporary probe database was dropped.

## Boundaries

QA did not land product or validation-infrastructure changes. The candidate remains batch material only. This PASS supports the Noe batch-manifest requirement for an authorized DB-backed replay/mechanical review, but final landing still requires CTO/Noe authoritative assembly, Pluto's doctrine/semantic review, the second independent review set required by batch doctrine, and exact composed-tree heavy validation.
