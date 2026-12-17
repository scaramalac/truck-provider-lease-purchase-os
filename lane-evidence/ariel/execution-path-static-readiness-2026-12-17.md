# [ARIEL] Binding execution path — static readiness addendum (2026-12-17)

**Status: STATICALLY READY WITH EXPLICIT UNEXECUTED HEAVY STEPS.** This is an operator/verifier aid for Ariel's TRIGGER surge role, not certification evidence and not a substitute for atlas's binding-run checklist. No database was created, migrated, seeded, reset, or dropped; no build or server was run.

Measurement baseline: local HEAD `47cd2b11733331df4e0d6d3915704aa773080e90` while integration continued advancing evidence-only. Product-surface delta count since prestage baseline remained zero at measurement.

## Source bytes inspected (git blob sha256)

| Source | sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md` | `4300956f41105383479c27061a07da6cd8008db7373d33b8b44540f56afe4484` |
| `scripts/attest-request-server-environment.ts` | `4b52afe0e7d1f716ec3621622a5fd3b81a6bc537a79d9ebbf533c4fbdf2c5c6d` |
| `scripts/migrate.ts` | `d80194d405b9fa24d9657863da0eeaa57e5808be952bbacae68505deb4d151ab` |
| `scripts/seed.ts` | `ebc86cf7fa7f19353db3fa194309d1d5879ca2ae8ec01df62ab9dadaf7a29cce` |
| `scripts/migration-database-url.ts` | `8da9ef03fe953e3c0715eb0a8abd37cb358df0834debfd408d11c64e7a2d23c6` |
| `scripts/migration-env.ts` | `68dc766e9ff552f7221285f39a36fd0fd7d4d2bd0d2791d1d837b6a88a1a9b56` |
| `lib/request-server-environment.ts` | `0cfdb46f875d7b73f0929adbaff627b2aecb986fbe4687f17f87412197db0ba4` |
| `package.json` | `0f85c9d0f8ef91efbaff4ca12047586dfd2ed901659706d4e8705c00d0f9f931` |

## Database lane readiness

Evidence artifact: `db-environment-probe-2026-12-17.txt`, canonical git-blob sha256 `76a099c2c1639ef03ebe6f626c7dcf10e4617902cd79a1f735e5fcd4360ff368`.

Mechanically established without recording secrets:

1. `.env` contains runtime/request keys and **does not** contain controlled keys `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL`; `.env.operations` contains exactly those controlled keys. This matches the request-server isolation design.
2. All current database URLs point to the pre-existing development database `lpos_angel_tip2`; therefore they are **not** binding-run inputs unchanged. For a pin run every lane URL must be rewritten to the fresh canonical `UAT_DB_NAME`.
3. PostgreSQL role shape is suitable for the lane split: migration role `lpos` has `createdb=true`, `super=false`, `bypassrls=false`; runtime anon/management/contractor/system roles all have `createdb=false`, `super=false`, `bypassrls=false`.
4. Explicit PostgreSQL 16.16 `createdb.exe`, `dropdb.exe`, and `psql.exe` binaries exist. No Docker dependency is needed for database provisioning on this host, though `npm run db:up` itself is Docker-backed and therefore unavailable here.
5. `scripts/migration-database-url.ts` fail-closes if `MIGRATION_DATABASE_URL` is absent: runtime `DATABASE_URL` is explicitly not a migration fallback. `scripts/env-files.ts` only sets dotenv keys absent from the process environment, so exported canonical fresh-database URLs correctly override local dotenv values.

## Pin-time database transformation template

Do not print/commit generated values. After `gen-freeze-env.sh` emits `UAT_DB_NAME`, create ignored `scratch/uat-db-env.sh` by parsing `.env`/`.env.operations`, preserving scheme/user/password/host/port/query, and replacing only the URL path with `/$UAT_DB_NAME` for:

- `DATABASE_URL`
- `DATABASE_URL_MANAGEMENT`
- `DATABASE_URL_CONTRACTOR`
- `DATABASE_URL_SYSTEM`
- `MIGRATION_DATABASE_URL`

Then `source scratch/uat-db-env.sh` before migration/seed/server execution. The override works because dotenv loading never replaces already-exported keys. The generated file contains credentials and must remain ignored local scratch only.

Provisioning posture for Ariel verification:

1. witness `db-absent` before creation; if false, do not improvise — void/rename per coordinator instruction;
2. create the canonical database with explicit PostgreSQL 16.16 `createdb.exe` using migration-role connection parameters;
3. run `npm run db:migrate` and `npm run db:seed` with verbatim transcripts;
4. witness `db-present` after provisioning;
5. independently compare migration count/head and transcript completeness; never treat an existing dev database or incremental reseed as binding freshness.

## Build/server attestation readiness

Static source inspection results:

1. `npm run build` is `next build`; `.next` was absent at environment inventory, so no known killed-build cache residue existed then. Build remains UNEXECUTED.
2. `npm run attest:request-server-env` requires a completed `.next/BUILD_ID`; it allocates an ephemeral loopback port, spawns `next start --hostname 127.0.0.1`, probes `/login` for a 15-second readiness window, and writes `.deployment-attestation/request-server-environment.json` unless overridden.
3. The spawn environment is constructed through `withoutControlledRequestCredentials`, stripping `DATABASE_URL_SYSTEM` and `MIGRATION_DATABASE_URL` while retaining runtime lane credentials. Runtime URLs therefore must already have been rewritten to the fresh canonical database before attestation.
4. `/proc/<pid>/environ` is unavailable on Windows, but the inspected script explicitly supports the alternative proof path `spawn-env-construction-plus-readiness-guard`: readiness plus startup guard evidence can prove controlled-key absence when proc readback is unavailable. Thus Windows is not inherently blocking, but artifact review must verify `procEnvironmentReadbackAvailable=false` and the exact declared proof path rather than treating absence as a Linux-style proc witness.
5. `.env` controlled-key separation is already correct on this host, so the attestation dotenv evidence check should not fail on that axis. This is a static readiness fact, not an executed attestation PASS.
6. Host CPU saturation and the 15-second readiness window mean execution remains coordinator/quiet-window dependent under CTO heavy-validation placement doctrine.

## Verification posture at trigger time

Ariel can independently verify: exact pin/checkout cleanliness, journal genesis/append-only hash chain, db absent/present witnesses, migration transcript existence/count/head, seed transcript, build ID/commit equality, attestation proof path/readiness/status/artifact exclusions, single `UAT_RUN_ID` propagation, output containment, driver ordering with G12 last, emitter/member/package/rollup hash lineage, and quarantine. Ariel does not treat any local rehearsal output as binding evidence.
