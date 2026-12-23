# Phase 13 docker CI wiring and post-deploy smoke verification design (WS2)

Status: design. deploy.yml is an inert OIDC skeleton (workflow_dispatch only); nothing runs automatically. This document is the wiring design for when the owner approves provisioning.

## Current state verified

- Dockerfile: multi-stage, non-root, stateless; verified building locally and booting in production mode against migrated pg16.
- `scripts/phase13-container-smoke.sh`: repeatable local harness, SMOKE-PASS end-to-end — build, migration execution in-container with full lane choreography (MIGRATION_DATABASE_URL distinct, four runtime roles pre-provisioned, system credential excluded from serving process), health probe, negative control.
- deploy.yml: OIDC-only, immutable image tags (github.sha), workflow_dispatch only.

## CI wiring design (three gates)

### Gate 1 — docker build verification (CI, no AWS)
Add a `docker-build` job to the existing CI workflow (not deploy.yml): builds the image on every PR touching Dockerfile/package files. Key design decisions:
- Docker Hub anonymous rate limits in GitHub-hosted runners: the mirror substitution pattern from the smoke harness (`mirror.gcr.io/library/node:20-alpine` in a temp copy) is the documented fallback — implement as a build script that tries canonical first, falls back to mirror with a loud warning. Never commit the mirror reference into the canonical Dockerfile: provenance clarity matters for a financial system.
- No push anywhere in this gate — build-only verification. ECR push belongs exclusively to deploy.yml.
- Cache strategy: docker layer caching via GitHub Actions cache; acceptable because the image contains no secrets (verified: secrets arrive only via environment at runtime).

### Gate 2 — migration smoke (CI, no AWS)
Run `phase13-container-smoke.sh` in CI with a postgres service container. This is the pre-merge proof that the migration chain + boot choreography still works. Cost: a few minutes of runner time. Value: catches migration-chain breakage, credential choreography drift, and health-probe regressions before they reach main. The harness is already repeatable; the CI job is a thin wrapper. Negative-control stage must remain witness-only with the content-leak hard fail — no weakening to make CI pass.

### Gate 3 — post-deploy smoke (deploy.yml, after provisioning)
After ECS service update completes:
1. Poll the environment health endpoint (`/api/health`) through the ALB — expect 200 within the circuit-breaker grace window.
2. Content-free assertion only: status 200 with `{"status":"ok"}`, `cache-control: no-store`. Any payload beyond that shape is a failure — the probe contract is pinned.
3. If health never reaches 200: report failure and STOP. The ECS circuit breaker performs rollback automatically — the workflow must not interfere with rollback-in-progress (mirrors runbook RB-1).
4. Emit the deployment evidence record: image digest, task definition revision, health verdict, timestamps. Evidence artifact in the workflow run; durable copy to the private evidence location post-provisioning.

## Interaction with circuit-breaker semantics (open adjudication)

Registered honestly: the app currently serves content-free 200 at `/api/health` even against an unmigrated database (liveness vs readiness question, lane-evidence/cto/smoke-negative-control-finding-2026-12-22.md). Until arman-reviewed adjudication lands, the post-deploy smoke verifies liveness only and the design does NOT claim schema-level readiness verification. If adjudication adds a readiness distinction, gate 3 extends to consume it — no retrofit needed elsewhere.

## Fail-closed rules

- No docker push outside deploy.yml. No mutable tags. No `latest`.
- The mirror substitution never enters the canonical Dockerfile or the pushed image's provenance.
- CI gates verify; they never provision, migrate real infrastructure, or rotate credentials.

## Addendum 2026-12-23 — R2-1/R2-2/R2-3 adversarial findings folded (product-engineer review)

**R2-1 — single-root validate (C1 class survives): ACCEPTED, repaired.** infra-validate now loops init-backendless/validate over ALL FOUR environment roots (production, staging, staging-aws, validation) — C1 was invisible precisely because only production passed `certificate_arn=""`; root-composition defects live in the roots that differ. The structural hole is closed, not just the instance.

**R2-2 — node version skew (CI 22 vs production 20): ACCEPTED, aligned to 20.** CI now verifies on the runtime that actually ships. Green previously certified a counterfactual. Registered decision: any future jump is a conscious joint upgrade (image + CI together), never drift.

**R2-3 — migration image never built in CI: ACCEPTED, repaired.** docker-ci-build.sh now builds `--target migration` explicitly after the runtime build passes. Worst operational-criticality-to-verification ratio in the pipeline, fixed with one line — exactly as the review said.
