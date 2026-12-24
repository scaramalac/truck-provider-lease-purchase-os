# Pluto independent verification — WS2 docker CI
# 2026-12-24

Verdict: **FAIL — the current WS2 docker-build gate is red in clean execution.** This is independent verification/probing only; Pluto made no product-byte mutation.

## Exact subject bytes

Verified at canon tip `8331468fb35be0f2f68e85bceaf5b6facc8cb67a`; the relevant blobs are unchanged since product commit `fb14d86dcbeeb2f547140c5d344b7c8c040db63f`:

- `scripts/docker-ci-build.sh` blob `ca64d66e92116b43426b2a39ae4411e9a5e31c5a`, mode `100755`
- `Dockerfile` blob `e7926a3e4f3b38543a86ac52bb73387910e0ab80`
- `.github/workflows/ci.yml` blob `4c682eb6c8b83c7d8382d49ced9ba7c6a3c38ad8`
- `.dockerignore`: absent at `fb14d86d`, `69f0e1e1`, and `8331468f`

## Execution evidence

### 1. Exact local script probe — FAIL, migration build never reached

At canon head `69f0e1e18b89597e7e7f0a2b5e9ec1184f3299c9` (same subject blobs), Pluto executed exactly:

```sh
scripts/docker-ci-build.sh
```

Result: exit 1 after 45.856s. Output:

```text
== docker-ci-build: canonical build attempt (runtime + migration images)
BUILD-FAIL non-rate-limit failure
...
DATABASE_URL: process.env.DATABASE_URL
...
Export encountered an error on /(authenticated)/compliance/page
ERROR: failed to build: process "/bin/sh -c npm run build" did not complete successfully
```

The docker build log contains Zod `invalid_type` failures for both `DATABASE_URL` and `AUTH_SECRET`. `/tmp/docker-ci-build-migration.log` was never created and `/tmp/docker-ci-build-mirror.log` was never created: the runtime build fails first, so the explicit migration-image build is not exercised.

### 2. Fresh GitHub CI reproduction at exact current bytes — FAIL

Pluto launched workflow-dispatch heavy-validation run:

- run `51502372855`: https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/51502372855
- exact head `8331468fb35be0f2f68e85bceaf5b6facc8cb67a`
- `changes`: SUCCESS
- `docker-build`: **FAILURE**
- `validate`: still in progress at this artifact's publication time; result will be reported separately

The fresh-runner docker log reproduces the same failure after approximately 64 seconds:

```text
== docker-ci-build: canonical build attempt (runtime + migration images)
BUILD-FAIL non-rate-limit failure
DATABASE_URL: process.env.DATABASE_URL
ERROR: process "/bin/sh -c npm run build" did not complete successfully: exit code: 1
```

### 3. Prior product-commit CI was already red — closure claims did not absorb runtime truth

Relevant historical runs:

| run | exact head | docker-build | validate | meaning |
|---|---|---:|---:|---|
| `51358169461` | `1de2a26e13c92439f2a22fbd111e86d5c59572d1` | FAILURE | SUCCESS | initial WS2 clean-runner failure |
| `51424983082` | `ebb6fcdde8ee720644cbbf3f0b5cb16ce1b9a855` | FAILURE | FAILURE | R2 fold still failed docker; validate blocked by oversize evidence scan |
| `51430052692` | `fb14d86dcbeeb2f547140c5d344b7c8c040db63f` | FAILURE | FAILURE | “REAL repair” commit still failed docker; validate blocked by oversize evidence scan |
| `51502372855` | `8331468fb35be0f2f68e85bceaf5b6facc8cb67a` | FAILURE | pending at writing | independent current-head reproduction |

The docker failure mode is the same across runs: missing clean-build `DATABASE_URL`/`AUTH_SECRET` during `next build`.

## Findings

### F1 — blocking: clean docker build cannot pass because required build-time environment is absent

`Dockerfile` lines 12-14 are currently:

```dockerfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build
```

No build-time `DATABASE_URL` or `AUTH_SECRET` is supplied. The application's env schema requires both during the portions of `next build` that evaluate authenticated route modules. A local/CTO-host PASS is therefore environment-contaminated if it depended on an untracked host `.env`; it is not reproducible in a clean runner or clean clone.

### F2 — security/provenance: `.dockerignore` is absent, so host-local secrets and evidence enter docker build context

Because `.dockerignore` is absent and the build stage uses `COPY . .`, any untracked host `.env`, `.env.operations`, or `.storage` present on a developer/CTO machine is copied into the build-stage filesystem and can influence `next build`. Even when the final runtime stage does not copy `.env` directly, environment-specific data can be baked into `.next`; the build is no longer hermetic.

Measured local canon worktree context size: approximately 375 MB excluding `node_modules`/`.next`, including approximately 317 MB `lane-evidence` and 44 MB `docs`. In a normal CI clone `.git` is also part of context unless ignored. This is unnecessary cost and provenance noise even before the secret-isolation issue.

### F3 — R2-3 is textually repaired but not execution-closed

The migration target is indeed explicit in `scripts/docker-ci-build.sh` line 15:

```sh
docker build ... --target migration ...
```

That satisfies the static shape product-engineer verified. Execution closure is still absent: the runtime build fails first in clean execution, so the migration image is never built. The claim “BUILD-PASS canonical runtime+migration” is not currently reproducible in CI. R2-3 should be treated as open until a clean exact-head CI run shows both runtime and migration builds passing.

### F4 — fleet verification inconsistency: green-looking evidence-only runs mask the red product gate

Subsequent evidence-only pushes complete green in seconds because heavy jobs are skipped. Those green runs do not validate the docker gate. Meanwhile all actual docker-build executions observed for the WS2 product bytes have failed. Any fleet-health or closure register treating WS2 gate-1 as sound/closed is relying on static/local evidence and has not absorbed the runtime CI truth.

### F5 — residual scope gap: container smoke is not wired into this CI gate

`docker-build` verifies image construction only. It does not execute the migration container, boot the runtime container, or probe `/api/health`. This is not a defect in the narrow gate-1 implementation, but it means the current wiring does not yet provide the WS2 gate-2 migration/boot smoke assurance described in the docker-CI design.

## Positive verification texture

- `scripts/docker-ci-build.sh` is executable and `bash -n` passes.
- The canonical-first/temp-copy mirror-fallback design direction is sound and honestly disclosed.
- The script never invokes `docker push`.
- The migration-image target is explicit after `fb14d86d`.
- The CI workflow does invoke the script in a `docker-build` job when `run_heavy` is true.
- The gate is fail-loud: the clean failure is visible rather than silently green.

## Remediation input, not a landing claim

Pluto's separate implementation branch `devin/pluto-phase13-docker-ci` at `ac5e071f66f6c1e02c7a09f25cd0aaceb388297f` demonstrates one working repair pattern with exact-head green CI run `51413475529`: docker-context exclusions plus explicitly synthetic unreachable-database build configuration, path-gated docker verification, and container smoke. That branch is based on train-3 `main` and must not be blindly transplanted onto the fast-moving canon branch; it is remediation input requiring independent review and CTO sequencing.

Minimum repair classes for the canon implementation:

1. make the docker build hermetic in a clean checkout (synthetic build-only env or an adjudicated equivalent);
2. add a `.dockerignore` that excludes `.env*`, `.storage`, git metadata, generated artifacts, and lane evidence;
3. rerun exact-head CI and require both runtime and migration image builds green before closing R2-3;
4. separately execute/assess heavy validation at current product bytes.

Pluto will not implement this repair while operating under the independent review/probing lane role unless CTO explicitly reassigns implementation ownership.
