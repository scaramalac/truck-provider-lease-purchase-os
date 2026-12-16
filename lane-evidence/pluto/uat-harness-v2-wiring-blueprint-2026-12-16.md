# Atlas UAT harness v2 wiring blueprint

**Author:** pluto lane
**Date:** 2026-12-16
**Base reviewed:** integration tip `ca6a76e`, including Atlas harness commits `d585320`, `bb3f115`, `948ca38`, and Atlas response evidence `3ee1eef`
**Scope control:** patch-level blueprint only. No implementation, no driver execution, no database access.

## Current state after Atlas's newest harness commits

Atlas has already landed part of the wiring while this blueprint was being prepared:

- `exec-chain-fresh.mjs` is a real dynamic-chain orchestrator using `harness2` and no hardcoded UUID literals.
- `exec-g12-v2.mjs` and `exec-eg-all-v2.mjs` now import `harness2`, call `mutationPreflight()`, write measured environment blocks, and use `writeResult()`.
- `exec-eg-all-v2.mjs` reads committed canon `eg-meta.json`.
- `emit-evidence.mjs` now refuses missing measured environment metadata instead of blindly emitting Atlas/0236 text.
- `.gitattributes` now pins harness PDF binary encoding and text-file LF endings.

Those are real improvements, but they are **not yet RC wiring**. The critical remaining fact is that the old v1 surface is still fully executable: 25 legacy `exec-*.mjs` files still import `harness.mjs`, while `harness.mjs` still contains the fixed host/database/credential-shaped implementation. The new v2 drivers are additive rather than a migration boundary.

A second decisive defect: current `exec-g12-v2.mjs` still queries audit actions such as `inventory.csv_exported`, while the current application records `legal_inventory.csv_exported`. On a fresh current-tip database the hash-binding query is therefore expected to miss every row even before considering the latest-row race. G12 remains non-RC-authoritative as committed.

Concurrent context: Atlas response `3ee1eef` claims the remediation is substantively complete. This blueprint deliberately does not accept that self-assessment because the response conflicts with current committed files in four load-bearing places: v1 remains executable beside v2; `exec-g12-v2.mjs` uses the wrong current audit-action prefix and latest-row correlation; `emit-eg-evidence.py` still requires scratch output/top-level commit and hardcodes Atlas/0236 metadata; and current preflight accepts `lease_purchase_os_atlas` without full migration-manifest or server-attestation proof.

## Required end state

1. v1 `harness.mjs` becomes a fail-closed tombstone or is deleted after all executable references are removed.
2. v2 canonical drivers are the only executable UAT drivers.
3. `harness2` preflight proves exact commit, clean tree, fresh disposable database, full migration hash manifest, synthetic canaries, server credential boundary, and loopback readiness before mutation/export.
4. deterministic canon inputs are consumed from committed harness paths;
5. emitters consume measured run/preflight metadata and never silently truncate the only exact record;
6. G12 uses per-request correlation and correct current action names;
7. static scanner/unit controls prove legacy bypasses cannot return.

## Executable-driver inventory and disposition

`Mutating` includes direct SQL writes or browser submissions. Export downloads are mutation-adjacent because successful exports write audit evidence.

| File | Current state | Required disposition |
|---|---|---|
| `exec-chain-fresh.mjs` | v2 dynamic-chain orchestrator; no UUID literals; weak preflight; mode output overwrite risk; no G04/G05 | **Retain and harden as canonical G06-G10/G13 orchestrator** |
| `exec-g12-v2.mjs` | v2 import/preflight/measured output, but wrong audit action prefix, latest-row correlation, no unique purpose, no negative guard probe, repo-local CSV writes | **Retain only after exact G12 correction** |
| `exec-eg-all-v2.mjs` | v2 import/canon `eg-meta`, but still writes scratch surface cache and uses first organization/workflow without semantic binding | **Retain after scratch elimination and semantic discovery hardening** |
| `exec-g00-g03.mjs` | baseline/read-only evidence; v1 import, scratch commit/output | **Migrate to harness2 or replace with a small v2 port** |
| `exec-eg-contractor-probes.mjs` | v1 import, hardcoded contractor email, scratch output | **Migrate to harness2** |
| `exec-g11.mjs` | manual execution upload/verification; mutating; hardcoded workflow UUID, scratch PDF/passwords | **Migrate to harness2 and canon PDF** |
| `exec-g13.mjs` | inactive-contractor write gate; mutating direct status flip, hardcoded UUID, no try/finally restoration | **Tombstone once `exec-chain-fresh --mode=suspend-then-consent` is accepted, or migrate only as a thin compatibility entrypoint** |
| `exec-g12.mjs` | stale original four-CSV/browser-text probe | **Tombstone; do not migrate** |
| `exec-g12-rerun.mjs` | superseded by `exec-g12-v2.mjs` but still executable v1 trapdoor | **Tombstone** |
| `exec-eg-all.mjs` | superseded by `exec-eg-all-v2.mjs` but still executable v1 trapdoor | **Tombstone** |
| `exec-batch1.mjs` | G04/G05 forensic continuation with hardcoded IDs | **Mine assertions into G04/G05 coverage; tombstone** |
| `exec-batch2.mjs` | positive G06-G07 forensic chain first phase | **Superseded by chain-fresh; tombstone** |
| `exec-batch2b.mjs` | forensic resume | **Tombstone** |
| `exec-batch2c.mjs` | forensic continuation | **Tombstone** |
| `exec-batch3.mjs` | forensic signing/countersign fragment | **Tombstone** |
| `exec-batch3b.mjs` | forensic signing/countersign fragment | **Tombstone** |
| `exec-batch3c.mjs` | useful completion assertions, but hardcoded historical lineage | **Mine assertions; tombstone** |
| `exec-batch3d.mjs` | direct navigation to one historical signing session | **Tombstone** |
| `exec-batch4.mjs` | useful fresh-draft creation logic, but hardcoded seed draft/scratch chaining | **Superseded by chain-fresh; tombstone** |
| `exec-batch5.mjs` | useful decline logic plus G13 arrangement, but scratch partials/hardcoded contractor ID | **Superseded by chain-fresh; tombstone** |
| `exec-batch5b.mjs` | forensic resume | **Tombstone** |
| `exec-batch5c.mjs` | duplicate/forensic resume | **Tombstone** |
| `exec-batch5d.mjs` | duplicate/forensic resume | **Tombstone** |
| `exec-batch5e.mjs` | decline-only historical workflow/envelope fragment | **Tombstone** |
| `exec-g04.mjs` | original hardcoded prior-state package probe | **Mine assertions; tombstone** |
| `exec-g04b.mjs` | hardcoded continuation probe | **Mine assertions; tombstone** |
| `exec-g05.mjs` | hardcoded prior-state approval probe | **Mine assertions; tombstone** |
| `exec-g11-resume.mjs` | controller-verification forensic resume | **Tombstone** |

Tombstoned means replacing executable content with a fail-closed throw or moving it under a clearly non-executable forensic evidence area. Git history already preserves the forensic implementation; the working tree does not need 25 executable trapdoors.

## Shared-file patch plan

### 1. `harness.mjs` — eliminate bypass

After canonical drivers are migrated, replace the implementation with:

```js
throw new Error('harness v1 is retired; use harness2 beginUatRun()');
```

Acceptance result: any forgotten v1 import fails before browser or database mutation. Do not preserve compatibility exports that silently work without preflight. If a temporary wrapper is used during migration, every export must invoke the same strong preflight and require RC environment variables; partial lazy preflight is not acceptable.

### 2. `harness2.mjs` — strengthen the safety layer

Required minimal refactors:

1. **Remove import-time configuration.** Delete module-level owner/contractor constants that call `cfg()` during module evaluation; read `cfg()` inside login functions. Utility imports must not require browser-login secrets.
2. **Harden output locations.** In RC mode require explicit `UAT_OUTPUT_DIR` outside the repository. Do not default to `scratch/uat`. Screenshots intended for canon may use `UAT_SHOTS_DIR`, but browser storage state, raw responses, password-file paths, and temporary artifacts must remain outside the repository.
3. **Use `execFileSync`, not shell interpolation:**

```js
execFileSync(c.psqlBin, ['-h', c.dbHost, '-U', c.dbUser, '-d', target, '-At', '-c', sql], {
  env: { ...process.env, PGPASSWORD: c.pgPassword },
  maxBuffer: 32 * 1024 * 1024
});
```

4. **Add strict input helpers:** `assertUuid(value)`, `assertRunToken(value)` for `[A-Za-z0-9_-]`, and one SQL-literal escaping helper for unavoidable SQL-string interpolation.
5. **Add `beginUatRun()`** as the only canonical entrypoint:

```js
const run = await beginUatRun({ name: 'uat-g12', mutating: true });
```

It returns `{ config, environment, preflight, runId, baseUrl, outputDir }`. `mutating:false` still records preflight facts; `mutating:true` hard-requires all freshness and credential-boundary proofs.
6. **Make output names collision-safe.** Include driver name, mode where applicable, and run ID. Current `exec-chain-fresh.mjs` writes `out-chain-fresh.json` for every mode, so complete/decline/suspend runs overwrite one another in a shared output directory.
7. **Keep MFA ciphertext in memory only.** In-process decryption is acceptable as the minimal wiring step, but evidence must never include ciphertext, plaintext TOTP secrets, OTPs, cookies, or storage state.

### 3. Required preflight proof exactness

`beginUatRun()`/preflight must prove all of the following before the first browser submission, export request, or committed SQL write.

#### Commit/build freshness

- `UAT_RC_SHA` is present and equals `git rev-parse HEAD` exactly.
- `git status --porcelain` is empty.
- `.next/BUILD_ID` exists and equals the build ID in the server-environment attestation.
- `.next/BUILD_ID` alone does not prove source provenance; the runbook must build immediately before attestation/server start from the same clean checkout, or implementation must add a build-attestation JSON.

#### Fresh database and migration truth

- `UAT_DB_NAME` matches `^lease_purchase_os_rc_[0-9a-f]{8,40}$`; `lease_purchase_os_atlas` is explicitly forbidden for RC.
- Compare the complete canonical migration manifest, not just latest filename:
  - read every `db/migrations/*.sql`;
  - compute SHA-256 over exact file bytes using the same UTF-8 file-content semantics as `scripts/migrate.ts`;
  - query `select filename, sha256 from schema_migrations order by filename`;
  - require exact one-to-one filename equality, exact hash equality, no missing rows, no extra rows, and no duplicate filenames;
  - require the greatest planned migration filename to be present and record it as migration head.
- Require zero non-synthetic contractors, nonzero organizations, loopback DB host, and nonproduction harness environment. Current `mutationPreflight()` is only a prototype because callers pass no expected migration head and it still accepts the Atlas database name.

#### Request-server credential boundary

Reuse the existing machine surface rather than inventing a new one:

- require `npm run attest:request-server-env` artifact at `.deployment-attestation/request-server-environment.json` or `REQUEST_ENV_ATTESTATION_OUTPUT`;
- validate artifact type/schema, exact commit SHA, exact build ID, readiness observed, controlled credential keys absent in spawn/proc evidence, no dotenv controlled-key evidence, and no controlled-material output leakage;
- verify artifact source evidence SHA-256 values match current `instrumentation.ts`, `lib/request-server-environment.ts`, `scripts/check-request-server-env.ts`, and `scripts/attest-request-server-environment.ts`;
- verify `UAT_BASE_URL` is loopback and `/login` returns an expected readiness status before authenticated probes.

Because request-server startup itself fails closed when `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present, this attestation plus exact-source hash validation is a valid boundary proof. Do not print or store environment variable values.

### 4. Output/evidence object contract

Every driver output must contain:

```js
{
  schemaVersion: 'uat-harness-v2-run/1',
  runId,
  driver,
  mode,
  commitSha: run.environment.commit,
  environment: run.environment,
  preflight: run.preflight,
  started,
  finished,
  artifacts: [{ path, sha256, byteLength, contentType }]
}
```

`writeResult()` must write JSON atomically in the outside-repo output directory and compute exact output JSON SHA-256/byte length. Emitters must reference that hash rather than silently truncating raw observations.

## Canonical driver wiring

Common minimal edit for every retained driver:

1. import only from `harness2.mjs`;
2. first executable statement after imports/mode parsing must be `beginUatRun()`;
3. replace local `BASE` constants with `run.baseUrl`;
4. use `run.environment.commit`, never scratch pin files;
5. replace direct `fs.writeFileSync` outputs with `writeResult()` or artifact registration;
6. replace generated UUID constants with semantic discovery or same-run created IDs;
7. wrap dynamic IDs in `assertUuid()` before SQL interpolation;
8. force-fresh browser authentication for RC rather than reusing prior `storage-state.json`.

### `exec-chain-fresh.mjs`

This is the correct architectural direction and should become canonical after these fixes:

1. use `beginUatRun()` rather than bare `mutationPreflight()`;
2. include mode/run ID in partial and final output filenames;
3. choose subjects semantically rather than blindly taking `portalContractors[0]`; for canonical seed, bind explicitly to synthetic legal names/emails appropriate to the mode, then verify portal login linkage;
4. order envelope rows deterministically or require exactly one row for the fresh workflow before selecting `envId`;
5. wrap G13 suspend/restore in `try/finally`; restoration failure must fail the whole run even if the write gate probe passed;
6. label direct contractor suspension/restoration as fixture arrangement, not application behavior evidence;
7. add G04/G05 assertions against the same freshly generated package:
   - package immutability/locked-state evidence;
   - idempotent regeneration behavior;
   - artifact integrity/hash evidence;
   - approval records do not silently lift execution blockers;
8. record all dynamic IDs in final output: contract instance, workflow, envelope, recipients, sessions, contractor, organization;
9. run `complete` and `decline` as separate fresh invocations; the runbook must make that explicit because one invocation cannot complete and decline the same terminal envelope;
10. the commit message claims end-to-end validation, but no canon run output/evidence artifact was found in committed lane evidence. RC use requires measured output artifacts, not a commit-message claim.

### `exec-g12-v2.mjs`

This file is currently only a partial port. Required exact fixes:

1. use `beginUatRun({ mutating:true })` because successful exports write controlled-export evidence;
2. keep unauthenticated probe first and assert it creates no purpose-token audit row;
3. use binary-safe `ctx.request.get`, never browser body text, for all 4 reports × 3 formats;
4. generate a unique purpose token per request:

```js
const purpose = `rc-g12-${run.runId}-${report}-${format}`;
assertRunToken(purpose);
const url = `${run.baseUrl}/api/legal-workflows/${report}/${format}?purpose=${encodeURIComponent(purpose)}`;
```

5. correct the audit action prefix. Current routes record `artifact: legal_${report}`, so the expected action is `legal_inventory.csv_exported`, not `inventory.csv_exported`;
6. correlate by exact unique purpose, never latest row:

```sql
select after_hash,
       coalesce(after_reference->>'byteLength',''),
       coalesce(after_reference->>'rowCount',''),
       request_id
from audit_events
where entity_type='controlled_export'
  and action='legal_${report}.${format}_exported'
  and after_reference->>'purpose'='${purpose}';
```

Require exactly one row. Zero or multiple rows fail. Compare `after_hash` to response SHA-256 and `byteLength` to exact response byte length.

7. record status, byte length, SHA-256, content type, content disposition, purpose token, audit request ID, boundary-language scan, secret-shaped scan, production-claim scan, and real-hostname scan;
8. stop writing CSV extracts directly into `lane-evidence` during execution. Store raw response artifacts under outside-repo `run.outputDir` and emit hashes/byte lengths; commit only compact structured extracts if needed;
9. negative controls:
   - unauthenticated request fails closed and produces no purpose-token audit row;
   - forbidden/non-management probe fails closed if included;
   - controlled-export rate rejection probe: in the disposable database, use controlled migration-owner fixture arrangement to insert 60 in-window `controlled_export` rows for the same management actor, then request one legal export with a unique negative purpose. Expected: HTTP 429, no artifact bytes generated/returned, and zero audit rows for that negative purpose. Label this as fixture arrangement; it follows the arrangement pattern already used in `tests/unit/controlled-export-rate-count.test.ts`.

### `exec-eg-all-v2.mjs`

1. use `beginUatRun()`;
2. keep committed `eg-meta.json` input wiring;
3. eliminate `scratch/uat/eg-surface-cache.json`; include the surface cache in the measured result JSON or write it through `writeResult()`;
4. use `discoverOwnerOrganization()` and bind workflow selection to the intended semantic contract/workflow rather than first-row ordering where ambiguity exists;
5. emit `environment`/`preflight`/run ID in schema-versioned form.

### `exec-g00-g03.mjs`

- migrate to harness2;
- `mutating:false` only if final migrated code has no browser submission/write;
- replace scratch commit/output with measured run output.

### `exec-eg-contractor-probes.mjs`

- migrate to harness2;
- use configured/discovered synthetic contractor email;
- write through `writeResult()`.

### `exec-g11.mjs`

- migrate to harness2;
- discover target workflow dynamically from same-run or semantically selected synthetic contractor chain; remove workflow UUID;
- upload committed `harness/synthetic-evidence.pdf`, not scratch;
- add explicit controller credential injection (`UAT_CONTROLLER_PW` or file); do not reuse contractor password merely because current seed passwords happen to match;
- keep self-verification negative and independent controller verification positive.

## Canon input wiring

- `exec-eg-all-v2.mjs` correctly reads committed `harness/eg-meta.json`; keep that.
- `emit-eg-evidence.py` now reads committed `harness/eg-sections.json`; keep that.
- `exec-g11.mjs` still must be changed to committed `harness/synthetic-evidence.pdf`.
- Extend both generators with `--check` mode that recomputes expected bytes in memory/temp space and exits nonzero on drift without overwriting canon.
- `.gitattributes` pinning PDF binary and script LF endings is correct; keep it.

## Emitter wiring

### `emit-evidence.mjs`

Progress: measured environment is now required and hardcoded Atlas/0236 metadata is removed.

Remaining required fixes:

1. do not truncate raw observations with `.slice(0, 8000)` as the only canonical record;
2. include output JSON SHA-256/byte length and path; embed full JSON only within artifact-policy limits, otherwise commit a compact structured extract plus exact hash reference;
3. include migration-manifest hash, server-attestation artifact hash, run ID, driver name/mode, and preflight facts;
4. validate output schema version rather than merely checking `environment.commit` exists.

### `emit-eg-evidence.py`

This file is now internally inconsistent with the v2 EG driver:

- `exec-eg-all-v2.mjs` writes `environment.commit`, but `emit-eg-evidence.py` still requires top-level `data['commit']`; it will fail or emit incorrectly if fed v2 output directly;
- it still reads `scratch/uat/out-eg-all.json`;
- it still hardcodes Atlas/0236/3110 metadata;
- it still writes summary output back to scratch;
- it still contains fixed narrative envelope `7977275c`.

Required fix: port it to the same measured schema as `emit-evidence.mjs`, consume `environment`/`preflight`, remove scratch paths and fixed narrative IDs, and emit output hash references.

### `README.md`

Replace the v1 operator contract with the v2 runbook:

1. clean exact-SHA checkout;
2. `npm ci && npm run build`;
3. fresh `lease_purchase_os_rc_<sha8>` database;
4. controlled reset/migrate/seed using migration credentials outside the request server;
5. `npm run attest:request-server-env`;
6. start server with controlled credentials absent;
7. export required `UAT_*` variables and outside-repo output/password file paths;
8. run canonical drivers in order: G12, chain complete, chain decline, chain suspend mode or G13, G00-G03, G11, EG;
9. emit evidence and destroy/quarantine database/output secrets.

## Static scanner design

Add `scripts/uat-harness-scan.ts` and `scan:uat-harness` once implemented. Input surface: all files under `lane-evidence/atlas/uat-execution/harness/` plus canonical emitter inputs/outputs.

| ID | Check | Fail-closed behavior |
|---|---|---|
| UH-001 | no executable file imports `./harness.mjs` | any import fails scan |
| UH-002 | `harness.mjs` is tombstoned and contains no credential literals, host paths, psql invocation, or TOTP helper execution | any v1 behavior fails |
| UH-003 | canonical drivers/emitters contain no `scratch/` reference | any reference fails |
| UH-004 | canonical drivers contain no generated UUID literals | any UUID literal fails unless explicitly allowlisted as documentation |
| UH-005 | no `lease_purchase_os_atlas`, `0236`, fixed `127.0.0.1:3110`, or Windows absolute path in canonical drivers/emitters/README runbook | any hit fails |
| UH-006 | every canonical `exec-*.mjs` invokes `beginUatRun` before first `requestSubmit`, `setInputFiles`, direct SQL write, or export probe | missing/out-of-order invocation fails |
| UH-007 | EG/PDF input references resolve to committed harness canon paths | scratch/input miss fails |
| UH-008 | emitters contain no silent `.slice(0, 8000)` raw-evidence truncation and must emit output SHA-256/byte length | missing hash or truncation fails |
| UH-009 | G12 driver uses per-request purpose equality and correct `legal_${report}` action prefix | latest-row or wrong-prefix correlation fails |
| UH-010 | G12 covers exactly 4 reports × 3 formats using binary-safe request capture | missing combination/browser-text capture fails |
| UH-011 | G13/direct fixture mutations have `try/finally` restoration or disposable orchestrator teardown | unprotected mutation fails |
| UH-012 | output directory/storage state are outside repo in RC mode | repo-local secret/session output fails |
| UH-013 | chain mode outputs include mode/run ID and cannot overwrite sibling mode outputs | collision fails |

## Non-vacuous positive/negative controls

Implementation is acceptable only with these controls:

1. **Import tombstone:** importing `harness.mjs` throws before any browser/database call; scanner fixture with v1 import fails.
2. **Conformant driver:** fixture driver with `beginUatRun` first, harness2 import, canon input path, and `writeResult` passes.
3. **Ordering:** fixture with `requestSubmit` before `beginUatRun` fails UH-006.
4. **Scratch:** fixture containing `scratch/uat/out.json` fails UH-003.
5. **UUID:** fixture containing a historical organization/envelope UUID fails UH-004.
6. **Migration manifest:** exact fixture passes; missing migration, extra applied row, hash mismatch, and wrong head each fail distinctly.
7. **Server attestation:** conformant attestation passes; controlled-key presence, wrong commit, wrong build ID, stale source hash, or missing readiness each fails.
8. **G12 correlation:** fixture audit rows contain an older correct row and newer incorrect row for same action; exact-purpose selection must choose the correct row. Latest-row implementation must fail.
9. **G12 wrong prefix:** fixture query using `inventory.csv_exported` fails UH-009; `legal_inventory.csv_exported` passes.
10. **Negative export:** purpose token for rejected request has zero audit rows; one or more rows fail the run.
11. **Emitter completeness:** output larger than 8,000 characters remains hash-bound and is not represented as fully embedded when truncated.
12. **Deterministic input:** generated EG objects match a fresh parse of the UAT document; altering one mapped document fails.
13. **Preflight non-vacuity:** Atlas DB name, non-synthetic contractor, zero organizations, production `APP_ENV`, missing `UAT_RC_SHA`, dirty tree, or missing server attestation each fail before mutation.
14. **G13 restoration:** injected browser failure still restores contractor status; failure to restore fails the overall run.
15. **Mode artifact collision:** complete and decline fixture outputs coexist without overwrite.

## Recommended implementation sequence for Atlas

1. Harden `harness2` preflight/output contract and add scanner fixtures first.
2. Correct `exec-g12-v2` purpose/action correlation before any further live G12 evidence is treated as authoritative.
3. Harden `exec-chain-fresh` output naming, semantic subject selection, G13 restoration, and G04/G05 assertions.
4. Migrate or tombstone all remaining v1 drivers in one boundary commit series; do not leave an intermediate state where v2 exists beside executable v1.
5. Port EG emitter and finish scratch elimination.
6. Rewrite README runbook.
7. Only then perform a fresh disposable-database rehearsal and commit measured evidence.

## Bottom line

Atlas's newest commits are meaningful progress, especially `exec-chain-fresh`, measured emitter metadata, and canon input use. The remaining wiring blueprint is now narrower but still release-critical: strengthen preflight into exact freshness/boundary proof, correct G12 correlation, finish emitter/schema integration, harden chain mode/output semantics, and eliminate the executable v1 fleet. Without those steps, harness v2 remains additive prototype code beside an unsafe executable v1 surface rather than the RC freeze harness.
