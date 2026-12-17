# [ARIEL] UAT/TRIGGER execution environment prestage — 2026-12-17 ~17:10 UTC

**Status: PARTIALLY ARMED — verification surge capacity prepared; no binding execution attempted and no PASS claimed for the batch, pin, or binding run.**
Baseline at measurement: integration HEAD `5bb00bb8c1acb93f9bc291f776438591485119f0` (`devin/phase11-ancillary-election-consent`). This artifact is lane-local readiness evidence only. It does not authorize reliance on the atlas binding machinery; current canon carries explicit CI-CN end-to-end FAILs.

## 1. Host/tool inventory

| Item | State | Evidence / reproduction |
|---|---|---|
| repo/branch | `C:\Users\scara\lane-work\ariel`, branch `devin/phase11-ancillary-election-consent`, synced to `5bb00bb8` before artifact production | `git branch --show-current && git rev-parse HEAD` |
| Node/npm | Node `v24.15.0`; npm `11.12.1`; `next 16.5.1`; TypeScript `5.9.3` resolvable | `node --version; npm --version` |
| dependencies | `node_modules` present after `npm ci`; exact `npm ci` exit was lost across desktop-session resume, so this lane does **not** claim a witnessed npm-ci exit code. Dependency sufficiency is evidenced by module resolution plus typecheck/`npm ls` probes. | `test -f node_modules/.package-lock.json`; `npm ls --depth=0` |
| typecheck | PASS, exit 0 at baseline | artifact `typecheck-2026-12-17.log`, sha256 `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e`; repro `npm run typecheck` |
| PostgreSQL client | explicit binary present: `C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe`, PostgreSQL 16.16; `pg_ctl` same version | `"C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe" --version` |
| PostgreSQL server/auth | local server reachable on `localhost:5432` as migration-role user `lpos`; `createdb` privilege true; password verified but never recorded | repro: parse `MIGRATION_DATABASE_URL` locally, override database to `postgres`, run `psql -X -q -At -c "select current_database(), current_user, inet_server_port(), (select rolcreatedb from pg_roles where rolname=current_user);"`; observed `postgres|lpos|5432|t` |
| Docker | absent from PATH | `docker --version` → command not found; not currently blocking because local PostgreSQL 16 binaries/server exist |
| GitHub API | credential helper yields a working token; `GET /user` returned HTTP 200 for login `scaramalac`; token value never recorded | `gh` absent; use curl+`git credential fill` per atlas operator checklist |
| `gh`/`jq` | absent | use curl and Node JSON parsing instead |
| Playwright browser cache | Chromium 1255, headless shell, ffmpeg present under `C:\Users\scara\AppData\Local\ms-playwright` | `ls "$LOCALAPPDATA/ms-playwright"` |
| disk | C: 245G free / 952G total at measurement | `df -h /c` |
| host contention | CPU load sample `100`; free physical memory `15,680,936` KiB. This is a saturated host. CTO heavy-validation-placement ruling governs: no RC binder/UAT heavy execution locally outside a coordinator-declared quiet window. | PowerShell `Win32_Processor LoadPercentage`, `Win32_OperatingSystem FreePhysicalMemory` |

## 2. Lane-local environment arrangement performed

1. Copied existing local `.env` and `.env.operations` into this clone for development-database connectivity. Both are gitignored; values are not reproduced here or in any evidence artifact.
2. Added `scratch/` to `.git/info/exclude` (local-only ignore metadata), matching other lane clones so generated operator scratch cannot dirty `git status` during exact-cleanliness witnesses.
3. Copied the two existing synthetic persona password files from atlas scratch into ignored `scratch/owner-pw` and `scratch/contractor-pw`. Metadata only: each present, 21 bytes. Contents never printed, hashed, or committed.
4. Created outside-repo roots: `C:/Users/scara/lane-work/ariel-uat-output`, `C:/Users/scara/lane-work/ariel-uat-storage`, `C:/Users/scara/lane-work/ariel-scratch`. They are outside the repository as required by the harness output-isolation doctrine.
5. No database was created, migrated, seeded, or destroyed. No server was started. No build was run. Those steps remain pin-dependent and, under the CTO heavy-validation-placement ruling, require coordinator routing/quiet-window posture.

## 3. Executed lightweight machinery controls

All control logs are committed beside this file. Execution time approximately 15:50-17:05 UTC. The control scripts' blob hashes are unchanged between the original execution checkout and baseline `5bb00bb8`; hashes below are git-blob-content sha256 (not working-tree CRLF artifacts).

| Control | Result | Command | Evidence artifact sha256 |
|---|---:|---|---|
| env-generation positive controls | 8/8 PASS | `bash lane-evidence/atlas/uat-execution/harness/positive-controls-env-gen.sh` | `bb23cb30388acd37239eb1963da79ab90a929d2fa99a2bbdfefe60cad0ae5ae4` |
| freeze journal/producer positive controls | 26/26 PASS | `node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs` | `5880a824115e0b1fd67cd80d1518cdb48138e2c800e2007979250ff67c5ed2fb` |
| emission positive controls | 13/13 PASS | `node lane-evidence/atlas/uat-execution/harness/positive-controls-emission.mjs` | `6bd7ae7d9b149cda9e9dda15d5921368a785271f426ab8cc307d3ebf9d8aafb2` |
| containment positive controls | 8/8 PASS | `node lane-evidence/atlas/uat-execution/harness/positive-controls-containment.mjs` | `a428eaba90eddfe9d56c6f44bb6149cd977d1ee279a963e4ed69ae904ef4ff79` |
| UAT harness static scan | clean; 19 checks | `npm run scan:uat-harness` | `773c88e80db3edf0b59a652a24990c8e6f3dcca70d89ef46401bc3fd954ffc07` |
| deterministic synthetic PDF input | PASS, 658 bytes | `node lane-evidence/atlas/uat-execution/harness/gen-synthetic-evidence-pdf.mjs --check` | `581cde0d5a94ff645432c9ef31644021abe5b8430b281bea3f0b48805cc0771e` |

Relevant machinery blob hashes at baseline:

| File | git-blob-content sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh` | `0aa6e85561f48226d179f2e941b31b50c8408858094cdd2e704803d47a419b1a` |
| `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs` | `3cd524dcd1a86dc83189bfef871343e360490b19f649805e080c04aaa624727c` |
| `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs` | `099ac298c659b12574bb698aaa16dadd52ca3cfc4615989c63481376f98aec73` |
| `lane-evidence/atlas/uat-execution/harness/harness2.mjs` | `5074f96bfb1403fcfc64db1509530682dc966e759fdda9d1b9f61cee36f3721e` |
| `lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md` | `4300956f41105383479c27061a07da6cd8008db7373d33b8b44540f56afe4484` |

## 4. Readiness gaps / blockers found or reproduced

### 4.1 CI-CN end-to-end machinery remains FAILed for binding reliance

Canon basis: ci-doctor `febc2a3b` and viktor `fm-r1-r8-review/CI-CN-END-TO-END-AMENDMENT.md`. Ariel executed a lightweight shape repro, not a full live driver preflight:

- canonical db `lease_purchase_os_rc_01234567_aaaa1111bbbb` is rejected by the current `harness2.mjs` legacy regex `/^lease_purchase_os_rc_[0-9a-f]{8,40}$/` — mechanically reproduced (`harness2_legacy_regex_accepts=no`).
- drive-letter spelling of an inside-repo output root exits 0 / accepted in `gen-freeze-env.sh` on this Windows host.
- relative output root exits 0 / accepted and emits a cwd-dependent relative output path.

Evidence: `cicn-endtoend-shape-repro-2026-12-17.log`, sha256 `2fd31e42d439813211087c0a5664e81e067351fcc193c93fcceef11bacc8a21b`. This corroborates the shape of CI-ATLAS-CN-1/2/3 but is intentionally **not** represented as full live-preflight reproduction.

### 4.2 EG canon-input exactness check FAILS by one trailing LF byte

Executed from repo root: `node lane-evidence/atlas/uat-execution/harness/gen-eg-inputs.mjs --check` → exit 1, `CHECK FAIL: canon EG inputs drifted`.

Narrowed mechanically:

- parsed EG count = 37, committed count = 37;
- no semantic field differences detected in `eg-meta.json`; `eg-sections.json` regenerates byte-exactly;
- `eg-meta.json` differs only at EOF: committed blob is 6,559 bytes and ends with LF, while deterministic `JSON.stringify(meta,null,2)` output is 6,558 bytes without terminal LF.

Evidence: `eg-inputs-check-2026-12-17.log` sha256 `c7dc39cfb382455310a54cc910f4e4432a9439d3a507331f429462cb994e5286`; `eg-inputs-drift-analysis-2026-12-17.txt` sha256 `414c4568125c3762fbe1b9aff162f55b297c79d6a544a2c73aaca2cfbd24a0ec`. Assessment: trivial byte-shape drift, but exactness is exactness — binding preflight must not wave it. Repair belongs to atlas/coordinator; Ariel does not mutate another lane's canon.

### 4.3 Heavy execution honestly not performed

Not executed: production build, request-server attestation, database creation/migration/seed, ordered driver sequence, rollup/package validation. Reasons: no batch landing or pin exists; host CPU is saturated; CTO `heavy-validation-placement-ruling-2026-12-17` routes heavy validation/binding execution to cloud sessions or a coordinator-controlled quiet window. This is **unexecuted**, not failed and certainly not passed.

## 5. Immediate readiness conclusion

Ariel is ready for lightweight mechanical verification at TRIGGER 1-3 (branch/diff/hash/review-claim verification), CI artifact inspection at TRIGGER 4 using GitHub API, and independent hash/provenance recomputation at TRIGGER 5-6. Pin-local heavy execution capacity is staged but blocked on coordinator routing, a valid pin, CI-CN repair, and resolution of the EG exactness drift. No substitution of rehearsal evidence will be made.

## 6. Auxiliary probe artifacts

| Artifact | sha256 | Content |
|---|---|---|
| `host-inventory-2026-12-17.txt` | `0d13e0f32ff894be358ea1645105b5a2727c01537a774d5ec2c5446bf5582e4d` | versions, disk, host contention, browser cache, absent tools |
| `github-api-auth-probe-2026-12-17.txt` | `5157d80e47cd875e99978a578fb62adc157856fcfc8f8528e39437c45491dced` | HTTP 200 `/user` probe and login, no token material |
| `npm-ls-status-2026-12-17.txt` | `f32c534ffb9deb85a1d3362fb22f1ad747711422ea9319f18d564957134d1829` | `npm ls --depth=0` exit status |
| `npm-ls-2026-12-17.log` | `d6a5154742c67f0e485bc25aff7c3222308a2cd54b9d2570f0acc10e309063d3` | top-level dependency inventory output; includes extraneous optional/platform packages but exit 0 |

`.log` artifacts are matched by repository-wide `*.log` ignore and therefore require explicit `git add -f` for evidence publication; this is mechanical publication handling, not concealment.
