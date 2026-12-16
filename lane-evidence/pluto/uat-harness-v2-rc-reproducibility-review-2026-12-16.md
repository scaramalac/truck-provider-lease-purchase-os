# Atlas UAT harness v2 RC-freeze reproducibility re-review

**Author:** pluto lane
**Date:** 2026-12-16
**Reviewed integration tip:** `0e3b780` (harness content unchanged since initial inspection at `ca5a940`; the five intervening upstream commits do not touch the harness path)
**Reviewed harness commits:** `50b3fa4` (`harness2.mjs`) and `34c69a5` (deterministic canon inputs); no newer harness-path commit exists at reviewed tip.
**Scope control:** static review only. No mutating UAT driver executed; no database touched. `node --check` syntax validation only.

## Verdict

**Harness v2 is not sufficient for RC-freeze execution on a fresh disposable database.** It is best characterized as an unused foundation library plus correct deterministic input fixtures, not as an operational harness migration.

The decisive fact is that **zero committed drivers import or invoke `harness2.mjs`**. A repository-wide search found no `harness2.mjs`, `from './harness2'`, or `mutationPreflight(` references outside `harness2.mjs` itself and Pluto evidence. Every executable driver still imports v1 `harness.mjs`, including the improved `exec-g12-rerun.mjs`. Therefore none of the v2 safety improvements are actually enforced in the current runnable surface.

**Original high-level blockers fully closed: 0 of 6.** Several subcomponents now exist in library or fixture form, but no blocker is operationally closed.

## What improved

- `harness2.mjs` is syntax-valid and substantially redesigns configuration: parameterized loopback-only base URL/database host, explicit `UAT_DB_NAME`, injected PostgreSQL password, owner/contractor password injection, configurable psql binary/output paths, and no hardcoded PostgreSQL password in the new file (`harness2.mjs:15-43`).
- `harness2.mjs` computes TOTP in-process using AES-256-GCM decryption compatible with `lib/crypto.ts`; ciphertext no longer appears on a `node scratch/totp.mjs` command line (`harness2.mjs:123-157`).
- `mutationPreflight()` exists and fail-closes on some unsafe conditions: non-loopback host, missing disposable-marker name segment, non-synthetic contractors, empty organization canary, optional migration-head mismatch, and `APP_ENV=production` in the harness process (`harness2.mjs:72-121`).
- Dynamic-discovery helper prototypes exist for organizations, portal contractors, and reusable contract chains (`harness2.mjs:181-200`).
- `measureEnvironment()` records commit, clean/dirty state, Node version, platform, base URL, database name, migration head, build ID, and timestamp (`harness2.mjs:202-225`).
- Canon deterministic inputs now exist and independently match the current UAT document parse: 37/37 EG sections in both `eg-meta.json` and `eg-sections.json`; generator syntax is valid. SHA-256 values: `eg-meta.json` `692531732bf35d613a496509ef228110c8c49fa95357542e1f11f4282d6b3bc5`, `eg-sections.json` `dd9dfbeae9b203bc70eda13aef1139be9c22d0ddbebee815a92fa0300116b002`, `synthetic-evidence.pdf` `95ec25375ba033fa1a9bd4e48a16d85bfdb128be53eec6f16520d3167a0ba839`.

## Decisive remaining defects

1. **The v2 harness is dead code in the runnable surface.** All `exec-*.mjs` drivers still import `./harness.mjs`; none import `harness2.mjs`. This single fact prevents operational closure of secret injection, preflight, dynamic discovery, measured metadata, and in-process TOTP improvements.
2. **The original v1 secret/host hazards remain in canon.** `harness.mjs` still has fixed `BASE`, repo-relative password files, Windows-only psql path, hardcoded Atlas database default, committed credential-shaped PostgreSQL password literal, command-line ciphertext/TOTP helpers, and repo-relative storage state (`harness.mjs:7-16`, `40-47`, `204-221`). This review intentionally does not repeat the literal password.
3. **Deterministic canon inputs are not consumed by drivers.** `exec-eg-all.mjs` still reads `scratch/uat/eg-meta.json` and `scratch/uat-commit.txt`; `emit-eg-evidence.py` still reads `scratch/uat/eg-sections.json`; `exec-g11.mjs` still uploads `scratch/uat/synthetic-evidence.pdf`. The committed canon copies under `lane-evidence/atlas/uat-execution/harness/` are currently unused.
4. **Mutation preflight is not invoked anywhere.** Even if perfect, it cannot protect the current drivers. It is also incomplete for RC freshness: it accepts `lease_purchase_os_atlas` explicitly, does not require a unique fresh RC database, checks only latest migration filename rather than full filename/hash manifest truth, treats any nonzero organization count as seeded, cannot verify server credential topology, and cannot prove fresh build/commit provenance.
5. **Dynamic IDs are still unresolved operationally.** The v2 helpers only discover existing subjects or reusable chains; they do not construct a fresh G06-G10 contract/workflow/envelope/session chain, and no driver uses them. Hardcoded generated UUIDs remain throughout the executable drivers.
6. **G12 remains insufficient for RC authority.** `exec-g12-rerun.mjs` has the right all-format byte/hash concept, but still imports v1 `harness.mjs`, depends on `scratch/tip-pin.txt`, writes output only to `scratch/uat/out-g12-rerun.json`, lacks v2 preflight/freshness enforcement, and compares against latest audit rows per artifact/format. That latest-row comparison remains vulnerable when nondeterministic binary exports are generated repeatedly; RC evidence needs per-request artifact/evidence correlation and a negative guard-rejection probe.
7. **Emitters still emit stale false metadata at RC.** Both emitters hardcode `lease_purchase_os_atlas`, migrations through `0236`, and port `3110`; `emit-eg-evidence.py` also hardcodes envelope `7977275c` in narrative text. `measureEnvironment()` is not wired into either emitter.
8. **Secret lifecycle is still unsafe around scratch outputs.** `scratch/` is not ignored by canonical `.gitignore`; `harness2` still defaults `UAT_OUTPUT_DIR` to `scratch/uat`, including browser `storage-state.json`. Password-file injection is improved, but file paths are not constrained outside the repository and v1 remains operational.
9. **Direct MFA ciphertext readback remains the authentication model.** Moving decryption in-process removes command-line exposure but does not provide the narrowly scoped test-only MFA interface recommended in the original review. The harness still queries `mfa_enrollments.secret_ciphertext` directly during sign-in.
10. **README/operator contract still describes v1.** It still points operators at `scratch/owner-pw`, `scratch/contractor-pw`, fixed database `lease_purchase_os_atlas`, and hardwired psql behavior. There is no executable v2 runbook or environment-variable checklist.

Additional implementation brittleness: `harness2.mjs` evaluates `cfg()` at module import time through module-level owner/contractor constants (`harness2.mjs:235-236`), so even non-mutating utility imports require full secret configuration. Its psql helper also interpolates database/user/binary/SQL into a shell command with limited escaping; acceptable for a tightly controlled prototype, but not a robust RC operator interface.

## Original findings closure matrix

| Original finding | Current status | Exact reason |
|---|---|---|
| HARNESS-REPRO-1 canon depends on scratch/host | **Open; partially prototyped** | Canon EG/PDF inputs now exist and match source docs, but drivers still read scratch paths; v2 config is unused; scratch remains unignored. |
| HARNESS-REPRO-2 hardcoded machine/port/db/credentials | **Open; partially prototyped** | v2 parameterizes these and removes the literal in the new file, but v1 hazards remain in canon and every driver still uses v1. |
| HARNESS-REPRO-3 Atlas-instance UUIDs | **Open** | Discovery helpers exist only as unused prototypes; no fresh-chain constructor/orchestrator; hardcoded UUID drivers unchanged. |
| HARNESS-ISO-1 synthetic-only boundary unenforced | **Open; partially prototyped** | fail-closed preflight exists but is never invoked, accepts the long-lived Atlas DB name, and lacks full freshness/server-boundary proof. |
| HARNESS-FRESH-1 stale long-lived environment | **Open** | No fresh-provisioning orchestration or full migration hash manifest verification exists. |
| HARNESS-COVERAGE-1 G12/chain/EG/emitter coverage insufficient | **Open; partial G12/input progress** | all-format byte capture exists in the old-harness rerun driver, but RC-grade correlation, freshness, preflight, canon output, negative probe, fresh-chain execution, and measured emitters remain missing. |

## 27-item operational checklist status

Status definitions: **Open** means not meaningfully implemented; **Partial** means some mechanism exists but is incomplete or not integrated; **Library-only** means a useful primitive exists in `harness2.mjs` but has no effect because no driver uses it. **No item is operationally closed.**

| # | Status | Assessment |
|---|---|---|
| 1 exact freeze commit clean tree | Partial | measured, not enforced against an expected input SHA. |
| 2 full environment metadata | Partial | useful measured subset; missing branch, PostgreSQL client/server, Playwright version, and build provenance. |
| 3 fresh `npm ci`/build exact tree | Open | no preflight or execution orchestration. |
| 4 branch advancement cannot invalidate SHA | Partial | commit captured, but no proof `.next/BUILD_ID` came from that commit. |
| 5 unique fresh disposable DB, no Atlas reuse | Open | explicit DB required, but `lease_purchase_os_atlas` is accepted and no uniqueness/freshness proof exists. |
| 6 controlled reset credentials only in job shell | Open | server credential topology is not provisioned or verified. |
| 7 guarded reset/migrate/seed | Open | no canon orchestrator or preflight integration. |
| 8 full migration filename/hash freshness | Partial | latest filename only; no full manifest/hash verification. |
| 9 fail-closed synthetic canaries | Partial | several canaries exist, but they are unused and incomplete. |
| 10 redacted environment baseline | Partial | measured object avoids explicit secrets, but emitters and teardown remain unwired. |
| 11 request server has no controlled credentials | Open | not implemented. |
| 12 parameterized loopback base URL/port | Library-only | implemented in v2 config, unused by drivers. |
| 13 unauthenticated export rejection first | Partial | present in G12 rerun driver, but still on v1 unsafe scaffolding. |
| 14 parameterize host/db/psql/output/secrets | Library-only | substantially implemented in v2, but v1 remains the executable path. |
| 15 secrets out of repo scratch / protected | Open | env/file injection exists, but scratch remains unignored and session state defaults there; v1 scratch-password contract remains. |
| 16 canon replacements for totp/PDF/EG inputs | Partial | in-process TOTP and correct canon inputs exist, but drivers still use scratch inputs. |
| 17 dynamic IDs / fresh chain | Partial | discovery helpers only; no creation/orchestration/use. |
| 18 enforced mutation preflight before writes | Partial | helper exists but is never invoked and is RC-incomplete. |
| 19 no MFA ciphertext command lines | Library-only with residual | in-process decryption fixes command-line exposure, but direct ciphertext readback remains and no test-only MFA interface exists. |
| 20 measured emitter metadata | Partial | measurement helper exists; both emitters unchanged/stale. |
| 21 G12 exact all-format bytes/hash/audit correlation | Partial | byte/hash capture exists in rerun driver, but old harness/scratch/latest-row correlation/no negative probe remain. |
| 22 orchestrated fresh G06-G10 chain | Open | unchanged. |
| 23 G04/G05 on fresh chain | Open | unchanged hardcoded prior-state drivers. |
| 24 EG-01..37 using canon inputs | Partial | canon inputs are correct but unused by driver/emitter. |
| 25 G14 rollback-only SQL probes | Open | no v2 integration or lifecycle enforcement. |
| 26 evidence emitted from measured output/environment | Open | stale hardcoded emitters remain. |
| 27 destroy/quarantine DB and scratch state | Open | no teardown/quarantine contract. |

## RC-freeze acceptance boundary

Harness v2 can be treated as **useful phase-1 source material**, especially its configuration shape, in-process TOTP implementation, preflight concept, measured-environment concept, and deterministic EG/PDF inputs. It cannot yet be treated as the RC execution harness.

Minimum additional work before credible RC-freeze use:

1. migrate every driver to `harness2` or remove/quarantine v1 so the credential/host/literal path is not executable canon;
2. wire canon EG/PDF inputs directly from committed paths and eliminate scratch input dependence;
3. implement and invoke mutation preflight before every browser mutation or committed SQL write;
4. require a fresh unique `lease_purchase_os_rc_<sha>`-style database, forbid `lease_purchase_os_atlas` for RC, verify full migration filename/hash manifest freshness, and record build provenance;
5. implement fresh-chain creation/orchestration for G04-G10 rather than hardcoded/reused terminal chains;
6. implement per-request G12 artifact/evidence correlation, negative guard-rejection capture, binary-safe artifact retention policy, and measured emitter metadata;
7. provide a v2 runbook and teardown/quarantine procedure that keeps cookies/storage state/password files outside commit-reachable scratch or explicitly protected/destroyed.

Until those exist, RC-freeze execution on a fresh disposable DB cannot be reproduced from canon using Atlas's harness v2 as committed.
