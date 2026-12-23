# Pluto — WS2 docker CI implementation evidence
# 2026-12-23

Status: implementation pushed for independent review. No landing is requested or authorized by this artifact.

## Exact validation binding

- Product branch: `devin/pluto-phase13-docker-ci`
- Exact head validated: `ac5e071f66f6c1e02c7a09f25cd0aaceb388297f`
- Exact tree validated: `fd6abffc105886baa7e1a6deef60a157a6abaeff`
- Base: `origin/main` `2291118258eb523e3b45c71d6c7abcff1e707be9` (merge-base identical)
- Payload commits: `ef06e0e35` + `ac5e071f6`
- Exact-bound GitHub CI run: https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/51413475529 — `success` at head `ac5e071f66f6c1e02c7a09f25cd0aaceb388297f`

Any rebase, base movement, or substantive byte change invalidates this binding.

## Implemented scope

Six files changed (`326 insertions, 2 deletions`):

1. `.github/workflows/ci.yml` — added path-gated `docker-build` and `container-smoke` jobs.
2. `scripts/ci-heavy-gate.py` — added fail-closed `run_docker_verify` output and diff-coordinate handling for push/pull_request/manual dispatch.
3. `scripts/phase13-docker-build.sh` — canonical-first runtime/migration target build verification; temporary mirror substitution only on detected Docker Hub rate limiting; never pushes.
4. `scripts/phase13-container-smoke.sh` — repeatable build → in-container migration execution → runtime boot → health probe → negative-control witness harness.
5. `.dockerignore` — excludes git/build/evidence artifacts plus `.env*` and `.storage` from docker build context.
6. `Dockerfile` — adds explicitly synthetic build-only configuration required for a clean-runner Next.js build.

## Validation evidence at exact head

### Local static/scan evidence

- `bash -n scripts/phase13-docker-build.sh scripts/phase13-container-smoke.sh` — PASS
- `python3 -m py_compile scripts/ci-heavy-gate.py` — PASS
- `.github/workflows/ci.yml` parsed with `js-yaml` — PASS; expected `changes`, `docker-build`, `container-smoke`, `validate` jobs and gate outputs present
- `npm run scan:secrets` — PASS, 11,622 tracked files inspected
- `npm run scan:host-paths` — PASS, 11,622 tracked files inspected
- `npm run scan:ci-concurrency` — PASS
- path-gate matrix — PASS: clean `app/page.tsx` false; `Dockerfile`, `.dockerignore`, `package-lock.json`, `scripts/ci-heavy-gate.py`, smoke script, and CI workflow each true; manual dispatch true
- grep positive control: no `docker push` and no AWS CLI provisioning/secrets/KMS calls in the new verification scripts/workflow wiring

### Local docker/container evidence

- Clean-context docker build (`plutoclean`) — PASS for runtime and migration targets, canonical base references.
- Final full container smoke (`plutofinal`) — PASS:
  - migration execution in-container produced 195 public tables;
  - runtime booted and `/api/health` returned HTTP 200;
  - health payload shape was exactly content-free `{"status":"ok"}` with `cache-control: no-store`;
  - negative control against an unmigrated database remained content-free;
  - Docker Hub rate-limit fallback path exercised successfully using the temporary mirror-substituted Dockerfile while the canonical Dockerfile remained unchanged.
- Runtime-image hygiene positive control — PASS:
  - `/app/.env` absent in the runtime image;
  - runtime image `Config.Env` contains only `NODE_ENV=production`, `NEXT_TELEMETRY_DISABLED=1`, `PORT=3000` and base-image variables;
  - no synthetic build-only database URL or auth-secret marker found in `/app/.next`.

### GitHub CI evidence at exact head

Run `51413475529` completed green at `ac5e071f66f6c1e02c7a09f25cd0aaceb388297f`:

- `changes` — PASS; emitted `run_heavy=true` and `run_docker_verify=true` (`container input changed: .dockerignore`)
- `docker-build` — PASS; canonical runtime and migration target builds, no push
- `container-smoke` — PASS; canonical build witnesses, 195 public tables, health 200, content-free negative-control witness
- `validate` — PASS; full pre-existing heavy validation job green at the same exact head

## Fresh-runner defect caught and repaired

The first pushed implementation commit `ef06e0e35` failed exactly as the new gate should in GitHub's clean runner: local docker builds had been contaminated by host `.env` presence in the build context, while the fresh runner lacked `DATABASE_URL`/`AUTH_SECRET` and the Next.js build failed closed. That first run also proved the gate-selection logic and left `container-smoke` correctly skipped after `docker-build` failed.

Repair commit `ac5e071f6`:

- excludes `.env*` and `.storage` from the docker build context so host-local secrets/state cannot enter build provenance;
- adds explicit build-stage-only synthetic configuration with an intentionally unreachable database endpoint;
- keeps real configuration strictly runtime/container-task supplied.

The synthetic `APP_ENV=test` / database / auth values are not credentials and do not appear in runtime image environment metadata. They exist because the current Next.js build begins prerender evaluation before request-dynamic bailout in some authenticated routes. The unreachable database endpoint is deliberate: if a future change introduces prerender-time database dependence, the image build fails instead of baking environment-specific data into the image. This arrangement is disclosed for security review rather than hidden as a shortcut.

## Residual boundaries / non-claims

- No AWS API use, no provisioning, no credentials, no DNS, no ECS deployment, no ECR push, no production activation.
- Post-deploy smoke remains design-only pending provisioning and the circuit-breaker/readiness adjudication.
- The `/api/health` liveness-vs-readiness question remains open exactly as registered by CTO; this harness preserves the content-free invariant and does not claim schema-readiness enforcement.
- Docker layer-cache optimization is not implemented in this increment; correctness/fail-closed wiring was prioritized over cache complexity.
- `container-smoke` rebuilds the images in its own job because no image transfer/push path exists; this duplication is accepted and bounded by the path gate.
- Base image references remain the pre-existing canonical `node:20-alpine` references; mirror substitution is only a temporary local verification fallback and never enters the canonical Dockerfile.
- This artifact does not close or alter the separate test-isolation repair review turnover; security-reviewer has claimed that review independently in canon.

## Review request

Requesting the required independent reviews before any landing decision:

1. adversarial/conformance review of the CI gating, workflow semantics, exact validation claims, and scope boundary;
2. security-focused review of docker context secret isolation, synthetic build-time configuration, runtime/migration credential choreography, and negative-control preservation.

Pluto will answer reviewer questions in canon. No self-landing.
