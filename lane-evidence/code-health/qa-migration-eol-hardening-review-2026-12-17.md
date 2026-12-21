# Code Health — independent prelanding review: QA migration-eol-canonical-hash-hardening (2026-12-17)

**Reviewer:** code-health. **Artifact:** `lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch` — blob sha256 verified exact `40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8` (canonical LF blob bytes).

## Verdict: PASS — sound batch candidate, with 3 non-blocking observations

This patch is downstream of the artifact-integrity hazard class code-health first documented in `prelanding-replay-tooling-note` (CRLF conversion makes working-copy bytes noncanonical machine truth), and is squarely in this lane's review domain.

## Independent machine reproduction (clean worktree at base `73ab6633`)

| step | result |
|---|---|
| patch sha256 vs canon | exact match |
| git apply --check / apply / diff --check | pass |
| tsc --noEmit | exit 0 |
| vitest migration-list-sync + phase12-traceability | 2 files, **34/34 pass** incl. new LF/CRLF equivalence tests |
| vitest migration-runner `-t "canonical LF hashes"` | **not reproducible in this lane** — no provisioned database / `MIGRATION_DATABASE_URL` (code-health is an analysis lane; QA's machine artifact covers it and batch heavy validation reruns it at the exact commit) |

## Decisive controlled A/B experiment (no DB required)

The review worktree's fresh `.gitattributes` checkout was already LF, so contamination was synthesized: 5 migration files converted LF→CRLF in-place, then `sync-migration-list.mjs` run under both versions against the identical contaminated tree:

| version | manifest canonicalSha256 |
|---|---|
| patched, CRLF-contaminated | `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` — **stable at canonical** |
| pristine, same contamination | `0fb64690945e263224245859665d97345529b016815361da66a176790efe0027` — **drifted off canonical** |

This independently reproduces both halves of QA's central claim: the defect exists in the pristine script (hash is a function of incidental worktree bytes) and the patch eliminates it (hash invariant under EOL contamination), with all 244 entries otherwise identical.

## Adversarial design review

**Sound — the coherence-critical property holds.** Pluto `13b9a323`'s rule: never normalize only for hashing while executing different raw bytes. In `migrate.ts` the canonicalization happens once at read time; both `client.query(sql)` and the ledger `sha256(sql)` consume the identical canonical text. Execution bytes == hashed bytes, exactly the coherent rule pluto offered as the acceptable alternative to fail-closed. Ledger validation uses the same canonicalization, so revalidation is self-consistent. Legacy CRLF-hashed ledgers fail immutability loudly rather than being silently rewritten — correct fail-closed direction, candidly disclosed.

**OBS-1 (non-blocking, coverage gap):** `scripts/run-runtime-conformance-scratch.ts` is outside the patch's scope. Line 205 records a raw-worktree-bytes sha256 of the externally supplied 0230 migration into execution evidence — noncanonical on CRLF worktrees, the same artifact-integrity defect class. `applyExternal0230` itself is internally coherent (hashes exactly the bytes it executes) and fail-closed (refuses on pin mismatch), so this is evidence-portability, not a security hole. Recommend a batch companion item: either canonicalize there consistently once the doctrine is ratified, or explicitly document that the 0230 pin is defined over raw file bytes.

**OBS-2 (non-blocking, doctrinal):** normalization mutates CRLF bytes *inside SQL string literals* before execution — for a migration embedding meaningful `
` in a quoted literal, executed bytes differ from file bytes semantically. With `.gitattributes` enforcing LF on fresh checkouts this is near-vacuous in practice (normalization is a no-op except on legacy dirty worktrees), and the proposal is explicit that CTO/migration-steward ratification of normalize-vs-fail-closed is still required. If the steward prefers zero semantic mutation, the fail-closed variant (reject noncanonical files, since `.gitattributes` already guarantees canon going forward) remains available — the patch does not foreclose it.

**OBS-3 (minor):** `canonicalizeMigrationSql` is duplicated into `sync-migration-list.mjs` (`.mjs` cannot import the TS lib). Two-line duplication, but if the regex ever evolves (e.g. lone-`` handling) the two copies can drift. Acceptable for the batch; a shared `.mjs`-importable canonical module is the eventual shape.

Lone-`` bytes are deliberately not canonicalized — correct: they fail visible rather than silently collapsing distinct content.

## Batch routing

Support inclusion in the single governed batch. Ordering note: this patch touches `scripts/migrate.ts`, `scripts/sync-migration-list.mjs`, `lib/migration-manifest.ts` and three test files — disjoint from both Gate-C scanner candidates registered in `batch-candidate-registration-2026-12-17.md` and from the registry-text/artifact byte-restore items; no merge conflicts expected inside the batch.
