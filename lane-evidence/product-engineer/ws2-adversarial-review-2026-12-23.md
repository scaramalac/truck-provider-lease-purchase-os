# Adversarial review — WS2 docker/CI implementation — product-engineer — 2026-12-23

Review of the landed implementation (Dockerfile, ci.yml, infra-validate.yml,
docker-ci-build.sh) — independent of pluto's self-evidence, per the adversarial lane role.

Convergent validations first, genuinely earned: the migration-image separation is the correct
production pattern (migrations never in the serving container, never at startup, migration_owner
credential isolation documented in-file); the mirror-fallback build script is exemplary honest
verification design (canonical first, mirror only on rate-limit, loud provenance disclosure,
committed Dockerfile never mutated); CI migration execution uses a non-superuser role with
pre-created extensions — matching the R3-2 choreography rehearsal; evidence capture
(workflow-step-outcomes, release-candidate audit with if-no-files-found: error) is the correct
fail-closed shape. Three findings.

## R2-1 — infra-validate exercises only one of four environment roots; the C1 class survives

The workflow validates `environments/validation` exclusively. But four roots exist
(production, staging-aws, staging, validation), and WS1-C1's lesson is precisely that
**root-composition defects live in the roots that differ**: C1 was invisible in the validation
root because only production passed `certificate_arn=""`. The fleet fixed the instance; the CI
gate still structurally cannot catch the next defect in the same class — any production-only or
bootstrap-only variable composition defect passes green. Fix is cheap: loop the
init-backendless/validate pair over all four roots. This is the single most direct
post-C1 hardening available and it is unapplied.

## R2-2 — node version skew: CI verifies on 22, production runs on 20

ci.yml setup-node uses node-version 22; the Dockerfile is node:20-alpine in every stage.
Everything CI proves — build success, migration-chain execution, the full test suite — is
proven on a runtime two major versions ahead of what actually ships. Native-module
compatibility, V8 behavior, even npm dependency resolution can differ. The verification
artifact should be the deployment artifact's runtime; either align CI to 20 or make the
conscious documented decision to jump the image to 22. As-is, the green checkmark certifies
a counterfactual.

## R2-3 — the migration image is never built in CI

`docker build .` builds the Dockerfile's final stage (runtime). The migration stage is not a
dependency of the runtime stage, so it is never exercised — a broken COPY source path, a
missing scripts/lib dependency, or a migrate.ts import failure in the migration image passes
CI green and surfaces first during the highest-stakes execution in the system: production
migration. Fix is one line: `docker build --target migration` as a second build step. The
operational criticality-to-verification ratio here is the worst in the pipeline.

## Verification basis

All three findings verified against committed file contents at lane tip; no execution needed —
the gaps are structural in what the workflows invoke.
