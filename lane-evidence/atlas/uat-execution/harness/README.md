# UAT Execution Harness v2 - canon reproduction infrastructure for RC-G24 evidence

**Owner:** atlas lane | **Version:** harness v2 (per pluto `uat-harness-v2-wiring-blueprint`)
**Purpose:** reproducible execution of the phase11 execution-gate UAT scripts at the RC freeze commit, by any lane, from committed canon alone - no dependence on any operator's machine state, scratch files, or hardcoded subjects.

## Architecture (v2)

- `harness2.mjs` is the only shared library. **`beginUatRun({ name, mutating, mode })` is the only canonical entrypoint** - it hard-requires the freshness/boundary proofs below before any browser submission, export probe, or committed SQL write. `harness.mjs` is a tombstone that throws on import; the legacy `exec-batch*`/`exec-g04*`/`exec-g05*`/`exec-g12.mjs`/`exec-g12-rerun.mjs`/`exec-eg-all.mjs`/`exec-g13.mjs`/`exec-g11-resume.mjs` drivers are tombstoned fail-closed stubs (forensic implementations preserved in git history).
- Drivers are playwright+psql hybrids: UI paths exercised in browser; expected-state verification in SQL against the same synthetic database. All SQL goes through `execFileSync` (no shell interpolation); dynamic ids pass `assertUuid()`; string literals pass `sqlLiteral()`.
- Every driver output is schema-versioned (`uat-harness-v2-run/1`), atomically written, collision-safe (driver/mode/runId in filename), carries measured environment + preflight facts, and is sha256/byte-length recorded. Emitters refuse anything else.

## What `beginUatRun` enforces for mutating runs

| Proof | Mechanism |
|---|---|
| exact commit | `UAT_RC_SHA` env must equal `git rev-parse HEAD` |
| clean tree | `git status --porcelain` must be empty |
| fresh disposable database | `UAT_DB_NAME` must match `lease_purchase_os_rc_[0-9a-f]{8,40}`; the long-lived atlas database is explicitly forbidden |
| migration truth | exact one-to-one filename + sha256 equality between `db/migrations/*.sql` (UTF-8 semantics of `scripts/migrate.ts`) and `schema_migrations` rows; mismatches fail closed |
| synthetic boundary | zero non-synthetic contractors; nonzero organizations; loopback db host; `APP_ENV!=production` |
| server credential boundary | `attest:request-server-env` artifact validated: correct type/schema, matching commit SHA + build ID, readiness observed, all controlled-credential presence flags false, source-evidence hashes match live files |
| server readiness | `/login` responds at the loopback base URL |
| output isolation | `UAT_OUTPUT_DIR` must be set and outside the repository |

Non-mutating drivers (`mutating:false`, read-only probes) record the same facts without enforcing freshness proofs.

## Canon inputs (committed, deterministic)

| Input | Generator | Check mode |
|---|---|---|
| `eg-meta.json` / `eg-sections.json` | `gen-eg-inputs.mjs` parses `docs/phase11-execution-gate-uat-scripts.md`; refuses output unless 37/37 sections parse | `node gen-eg-inputs.mjs --check` |
| `synthetic-evidence.pdf` | `gen-synthetic-evidence-pdf.mjs` deterministic byte-identical minimal valid PDF | `node gen-synthetic-evidence-pdf.mjs --check` |

## Canonical driver map

| Scripts | Driver | mutating |
|---|---|---|
| UAT-G00..G03 | `exec-g00-g03.mjs` | yes (G03 recalculate submission) |
| UAT-G04..G10, G13 core | `exec-chain-fresh.mjs --mode=complete` / `--mode=decline` / `--mode=suspend-then-consent` | yes |
| UAT-G11 | `exec-g11.mjs` | yes |
| UAT-G12 | `exec-g12-v2.mjs` | yes (export evidence writes) |
| EG-01..EG-37 | `exec-eg-all-v2.mjs` + `exec-eg-contractor-probes.mjs` | no (read-only) |
| UAT-G14 | `exec-g14-v2.mjs` - executable transaction-local SQL mutation-gate probes with rollback, absence proofs, identical rolled-back absent-gate positive controls, nonwaivable-credit/exemption controls, machine verdict | yes |
| Evidence emission | `emit-evidence.mjs <out-json> <script-id> [observed-summary-file]`, `emit-eg-evidence.py <out-eg-all-json>` | n/a |

## RC execution runbook (freeze-time sequence)

1. clean exact-SHA checkout of the freeze commit; `git status` empty
2. `npm ci && npm run build`
3. fresh database `lease_purchase_os_rc_<sha8>`; controlled reset/migrate/seed using migration credentials outside the request server trust lane. If a persona password is not deterministically seed-configured (currently the synthetic controller), provision only that test credential hash through the controlled migration lane immediately after seeding; record it as credential provisioning, not application behavior or role-model fixture arrangement
4. `npm run attest:request-server-env` (produces `.deployment-attestation/request-server-environment.json`)
5. start the request server with controlled credentials absent (`npm start` or equivalent `next start`) on an operator-allocated free loopback high port; do not reuse a shared lane port blindly, and confirm the captured server log is emitted by the intended checkout before executing drivers
6. export harness configuration (operator shell only, never committed):
   - `UAT_RC_SHA` = freeze commit SHA
   - `UAT_DB_NAME=lease_purchase_os_rc_<sha8>`, `UAT_DB_HOST=localhost`, `UAT_DB_USER`, `UAT_PSQL_BIN`, `PGPASSWORD`
   - `UAT_CONTRACTOR_DATABASE_URL` (or existing `DATABASE_URL_CONTRACTOR`) for the registered contractor runtime role; drivers rebind its database name to the disposable UAT database and never print the credential
   - `UAT_BASE_URL` loopback on that allocated port (for example `http://127.0.0.1:3110` only when it is verifiably the intended server)
   - `UAT_OUTPUT_DIR` **outside the repository** (raw artifacts, storage state, result JSON)
   - `UAT_OWNER_PW`/`UAT_CONTRACTOR_PW`/`UAT_CONTROLLER_PW` or `*_FILE` paths outside the repository
   - do **not** set `UAT_CONTRACTOR_EMAIL` for ordered multi-mode chain execution unless intentionally pinning one subject; an explicit pin defeats the driver's consent-clean subject rotation across complete/decline/suspend modes. `UAT_CONTRACTOR_PW` remains shared seed credential material for the synthetic portal subjects
   - `AUTH_SECRET` (in-process MFA decryption only; never printed, never in evidence)
   - `PRIVATE_STORAGE_ROOT` inside `UAT_OUTPUT_DIR` but outside the repository, exported identically to the attestation/server processes so uploaded bytes do not accumulate in `.storage`
   - `UAT_SERVER_LOG` outside the repository when running G11; start the server with stdout/stderr appended there. Production client error pages are intentionally generic, so the harness correlates only the new log window for the exact scan-rejection error and records its hash/byte length, never the log content
7. run canonical drivers in order: `exec-chain-fresh --mode=complete` -> `--mode=decline` -> `--mode=suspend-then-consent` -> `exec-g00-g03` -> `exec-g11` -> `exec-g14-v2` -> `exec-eg-all-v2` -> `exec-eg-contractor-probes` -> `exec-g12-v2` last (its rate-rejection fixture intentionally saturates the owner actor export window)
   - complete and decline MUST be separate invocations: one invocation cannot both complete and decline the same terminal envelope
8. emit evidence via the emitters; verify `scan:uat-harness` clean
9. destroy or quarantine the disposable database and the outside-repo output directory per the incident/evidence doctrine

## Static conformance

`scripts/uat-harness-scan.ts` (wired as `npm run scan:uat-harness`) enforces UH-001..UH-019: no v1 imports, tombstone integrity, no scratch references/fallbacks in canonical runtime files, no generated UUID literals, no host/db hardcodings, `beginUatRun` before mutations, canon input paths, executable/non-vacuous G14 probes, G11 quarantine/download controls, artifact identity binding, emitter authority contracts, G12 request/negative exactness, lexical G13 restoration, exclusion of reserved UAT fixture contractors from portal-subject discovery, portable/non-host evidence path rendering, portable CRLF/LF SQL row normalization, unpaginated EG checklist visibility capture, and contractor-portal access-boundary classification. `--self-test` mutates a copied harness and must detect every ratcheted rule.

## Boundary (absolute)

Synthetic/nonproduction only. No real contractor data, no production authorization, no legal approval implied by any artifact this harness produces.
