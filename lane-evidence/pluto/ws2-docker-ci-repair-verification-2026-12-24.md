# Pluto independent verification — WS2 docker-CI repair
# 2026-12-24

Verdict: **PASS for the WS2 gate-1 repair and migration-image execution; WS2 gate-2 continuous container-smoke wiring remains OPEN.** The clean canon docker-build gate is now green at exact product bytes, the migration image both builds and executes in-container, and exact-head heavy validation is green. This is independent verification/probing only; Pluto made no product-byte mutation.

This supersedes the execution status in `ws2-docker-ci-independent-verification-2026-12-24.md`; it does not retro-edit that FAIL artifact.

## Exact subject bytes and binding

Product-byte anchor: `5f8a37559b45aa28ebb7234555581f0b80cf20b1`.

At fetched canon tip `aebbd2e59f76e7dfdc8a90157974e90769a2663e`, these product/input paths are byte-identical to the anchor:

- `app`, `components`, `lib`, `db`, `infra`, `scripts`, `deploy`
- `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `middleware.ts`
- `Dockerfile`, `.dockerignore`, `.github/`

Relevant exact blobs at the anchor:

- `scripts/docker-ci-build.sh` blob `ca64d66e92116b43426b2a39ae4411e9a5e31c5a`, mode `100755`
- `Dockerfile` blob `8a4477f7720f6f2ad5baea09c36aa73cb737e919`
- `.dockerignore` blob `489c507066c19639868818e52c7e123eff7c4541`
- `.github/workflows/ci.yml` blob `4c682eb6c8b83c7d8382d49ced9ba7c6a3c38ad8`
- `scripts/phase13-container-smoke.sh` blob `283f1829e27c2f6635b355e50e9f961a604c8961`, mode `100755`

The only machine-read non-product delta after the anchor known at writing is `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` in `8c48577b2ceca063d70e99e492b92d7ce146c11a` (citation line-pin repair). It does not alter docker/product bytes; its separate heavy run is tracked below.

## Execution closure

### 1. Fresh exact-head GitHub CI — docker-build PASS, heavy validate PASS

Run `51505268267`: https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/51505268267

- exact head: `5f8a37559b45aa28ebb7234555581f0b80cf20b1`
- overall: **SUCCESS**
- `changes`: success; reason `run_heavy=true: no green ci ancestor - fail closed`
- `docker-build`: success, 04:01:01Z-04:03:26Z
- `validate`: success, 04:01:01Z-04:20:47Z

The docker-build log is exact and canonical, not mirror fallback:

```text
== docker-ci-build: canonical build attempt (runtime + migration images)
BUILD-PASS canonical runtime+migration
```

This closes the prior clean-execution failure mode: the build no longer depends on host `.env` contamination, and the migration target is reached in fresh CI.

Heavy-validation texture from the exact successful `validate` job includes:

- secret scan passed: 12,611 tracked files inspected
- host-absolute path scan passed
- evidence-artifact size scan passed
- migration repeatability, migration-list governance, seed readiness, backup/restore, runtime role topology, actor privilege checks, runtime-conformance scratch databases, Gate-C scan, lint, public export, typecheck, evidence dependency scan, legal validation, and phase-12 validation all completed successfully
- unit/integration matrix: **163/163 test files passed; 1,558 passed, 13 todo, 0 failed**
- e2e: **59 passed in 9.2 minutes**
- frontend-performance, request-server-environment probe/attestation, lifecycle simulation, performance smoke, and audit-chain verification passed

Infra validation at the same exact head also passed: run `51505268282`, SUCCESS, `5f8a37559b45aa28ebb7234555581f0b80cf20b1`. As previously registered, terraform validation is offline/syntactic width, not deployed semantic proof.

### 2. Exact local script probe — PASS, cache-confirmed only

At the same product bytes Pluto executed exactly:

```sh
scripts/docker-ci-build.sh
```

Result: exit 0 in 1.251s:

```text
== docker-ci-build: canonical build attempt (runtime + migration images)
BUILD-PASS canonical runtime+migration
```

This local pass was cache-confirmed after the exact smoke build below; it is not cold-pull evidence. The cold canonical execution evidence is the fresh GitHub run above.

### 3. Container smoke — migration image executes, runtime boots, health probe passes

Pluto executed the canon harness at the same product bytes:

```sh
scripts/phase13-container-smoke.sh pluto-independent-5f8a
```

Result: exit 0:

```text
migration witness: 195 public tables
health witness: HTTP 200 at /api/health
negative-control witness: 200 against unmigrated db — content-free verified; readiness-enforcement question OPEN
SMOKE-PASS — build, migration-in-container (195 tables), health 200/no-store content-free; negative-control witness emitted
```

Independent post-checks against the scratch database created by that harness:

```text
schema_migrations count: 244
migration files present: 244
min/max applied: 0001_foundation.sql .. 0248_posting_batches_source_unique_constraint_rename.sql
to_regprocedure('auth_assert_production_isolation()') is not null: true
```

This is execution evidence for the migration image, not merely image construction. The harness's runtime boot leg is still configuration-limited (see residual R2): it does not pass `APP_ENV`, so the application defaults to `development` even though `NODE_ENV=production` is present in the image.

Harness provenance caveat: the smoke harness always substitutes the mirror base in a temporary Dockerfile. It verifies the exact application/product bytes and migration/runtime choreography, but it is not canonical upstream-base provenance evidence. The canonical cold-build evidence is the fresh CI run.

### 4. Production-mode boot control matrix on the exact runtime image

To close the harness width manually, Pluto booted the exact smoke runtime image with explicit `APP_ENV` controls:

| arrangement | result | interpretation |
|---|---|---|
| `APP_ENV=production`, actor lanes, migrated scratch DB, bypass flag absent/false | `Ready in 173ms`; `/api/health` HTTP 200 `{"status":"ok"}` | correct production configuration is not falsely blocked |
| `APP_ENV=production`, same DB, `ALLOW_PREVIEW_DEMO_MFA_BYPASS=true` | health HTTP 500; server logs `production authentication fail-closed: preview demo MFA bypass is enabled` | production fail-closed branch is operative in the image |
| `APP_ENV` absent, same DB, `ALLOW_PREVIEW_DEMO_MFA_BYPASS=true` | `Ready in 171ms`; health HTTP 200 | absence of `APP_ENV` really does bypass the production branch by defaulting to development |

This control matrix corroborates the already-published runtime-environment-binding defect: the image can enforce the production guard when correctly configured, but the ECS task definition currently does not bind `APP_ENV`. That remains a separate blocking deployment-boundary defect, not a docker-build regression.

### 5. Build-context secret isolation — positive control PASS

Pluto created temporary sentinel-only `.env` and `.env.operations` files in the canon worktree, then built a probe Dockerfile using the exact `.dockerignore` and context. The probe asserted absence of `.env`, `.env.operations`, `lane-evidence`, `docs`, and `.git` inside the copied context.

Result:

```text
transferring context: 73.62kB
DOCKERIGNORE-POSITIVE-CONTROL-PASS
```

The sentinel files were removed immediately after the probe. This is direct evidence that host-local env files no longer enter the build context.

### 6. Runtime/migration image artifact inspection — synthetic build env not inherited

Exact smoke-image configuration:

```text
runtime user=app env=[PATH, NODE_VERSION, YARN_VERSION, NODE_ENV=production, NEXT_TELEMETRY_DISABLED=1, PORT=3000]
runtime cmd=["node","node_modules/.bin/next","start"]
migration user=app env=[PATH, NODE_VERSION, YARN_VERSION, NODE_ENV=production, NEXT_TELEMETRY_DISABLED=1]
migration cmd=["node","--import","tsx","scripts/migrate.ts"]
```

Neither image config contains the synthetic build-time `DATABASE_URL`, `AUTH_SECRET`, or `APP_ENV`. Targeted fixed-string scans of `/app/.next` in the runtime image and the migration image's copied `scripts`/`lib`/`db`/`package.json` found no `build-synthetic` or `build-time-synthetic` occurrences. No root or shallow `.env`/`.env.*` files were present in either image; `lane-evidence` and `docs` were absent.

Current prerender evidence from the runtime image:

```text
prerender-manifest routes: ["/_global-error"]
dynamicRoutes: 0
```

This supports the repair's intended build semantics for the current tree: application routes are request-time renderers, so the synthetic unreachable database is not exercised through build-time prerendering.

## Prior findings disposition

| prior finding | disposition |
|---|---|
| F1 clean build missing `DATABASE_URL`/`AUTH_SECRET` | **closed** — synthetic build-only env present; fresh canonical CI passes |
| F2 absent `.dockerignore` / host secret contamination | **closed for the tested secret/context classes** — positive control passes; image config/artifacts clean |
| F3 migration image not execution-closed | **closed** — explicit migration build passes in fresh CI; migration image executes 244/244 migrations locally in-container |
| F4 evidence-only green runs mask red product gate | **structural width caveat remains** — current product gate is green, but evidence-only quick-green runs still must not be cited as heavy validation |
| F5 container smoke not wired in CI | **open** — local execution passes, but no continuous CI container-smoke job exists |

## Residuals and non-blocking observations

### R1 — open WS2 completeness gap: container smoke is still not a CI gate

`.github/workflows/ci.yml` has `docker-build` and `validate`, but no job that runs `scripts/phase13-container-smoke.sh` or an equivalent migration-in-container/runtime-boot/health probe. Pluto's local smoke closes the current bytes manually; it does not provide continuous enforcement. WS2 should not be described as fully gate-2-complete until this is wired or explicitly adjudicated out of scope.

### R2 — smoke-harness width: runtime boot omits `APP_ENV`

The canon smoke harness boots the runtime without `APP_ENV`, so its default boot leg proves development-default boot rather than production-mode boot. Pluto manually closed this for the current image with the production control matrix above, but the harness should encode an explicit `APP_ENV=production` positive leg and a negative control if it becomes CI gate-2.

### R3 — `.next/cache` is copied into the runtime image

The exact runtime image carries approximately 79 MB in `/app/.next/cache` plus approximately 41 MB of other `.next` content. With all application routes dynamic in the current tree, the cache is not needed for request serving and enlarges the artifact/provenance surface. No synthetic build strings were found in it; this is hardening/weight, not a current secret leak.

### R4 — BuildKit scanner noise for `AUTH_SECRET`

Both runtime and migration builds emit:

```text
SecretsUsedInArgOrEnv: Do not use ARG or ENV instructions for sensitive data (ENV "AUTH_SECRET")
```

The value is intentionally synthetic and final image config does not inherit it, so this is not a live-secret exposure. It is still scanner noise and could be avoided in a fast-follow by command-scoping the synthetic environment to the `npm run build` invocation rather than using build-stage `ENV`.

### R5 — verification-width warning: quick evidence-only green runs are not branch-health proof

After the product-anchor run, `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` changed as a machine-read citation repair. Heavy run `51507609547` at `8c48577b2ceca063d70e99e492b92d7ce146c11a` was still in progress at this artifact's writing, while a later evidence-only merge run skipped heavy jobs. That later quick-green run must not be treated as validation of either product bytes or the machine-read CSV. Pluto will report the machine-read run result separately; it does not alter the docker/product-byte verdict herein.

## Bottom line

The CTO repair faithfully closes Pluto's WS2 clean-build FAIL for exact current product bytes. The canonical CI gate now proves runtime+migration image construction in a clean runner; local container smoke proves migration execution and runtime boot/health; exact heavy validation is green. Remaining WS2 truth is narrower and explicit: continuous container-smoke gate-2 is not yet wired, and deployment remains blocked separately by the open ECS `APP_ENV` binding defect.
