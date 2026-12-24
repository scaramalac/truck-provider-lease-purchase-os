# Deep verification — migration execution path — product-engineer — 2026-12-24

Standing-assignment continuation. The migration path is the highest-stakes execution in the
system (248-migration chain against production RDS); verified end-to-end at runtime-function
depth. Result: **the path is doctrinally designed but infrastructurally absent — a dead-end
of the B-1 species, larger because the missing pieces are resources, not just sequencing.**

## D-1 — no infrastructure exists for migration execution anywhere in terraform

Byte-verified at current tip:

1. **One ECR repository exists** (`lpos-app`, correctly IMMUTABLE/scan-on-push/KMS) — and no
   repository for the migration image. The Dockerfile builds a careful migration stage;
   there is nowhere to push it.
2. **Nothing pushes the migration image**: deploy.yml builds only the default (runtime)
   target; docker-ci-build.sh builds `--target migration` for CI VERIFICATION only (R2-3
   fix — build-only, never pushes, correctly). The migration image bytes never leave CI.
3. **Zero migration execution resources in aws-compute**: no migration task definition, no
   migration task role, no run-task mechanism. Migration references in terraform exist only
   in aws-security (credential shells). The bootstrap runbook's step 6 — "the migration lane
   executes via migration_owner role" as a controlled one-off ECS task, the pattern the
   Dockerfile comment correctly mandates (never in the serving container, never at startup) —
   has no infrastructure to execute against.

Composition: bootstrap step 6 as written cannot be performed. The correct doctrine is
present in three places (Dockerfile comments, WS3 analysis, bootstrap runbook) and the
infrastructure in none — an inversion of the usual documentation-decay pattern: here the
DOCS are right and the RESOURCES are missing. Same verification lesson as M-1/B-1:
existence of correct design language is not evidence of executable path.

Resolution shape (design-only, for adjudication): one additional ECR repository (or a
tag-namespace decision within the existing one — but a distinct repo keeps lifecycle
policies clean); a migration task definition wiring the migration_owner secret with the
correct network placement; a documented run-task procedure in the bootstrap runbook with
the exact override command; deploy.yml extended to build+push both targets. The terraform
surface is small — the gap is its absence, not its complexity.

Honest registration: this survived my own WS1 module review, the WS2/WS3/WS6 review series,
and every fold verification to date — the widest-scoped miss of the deep-verification era
precisely because each review verified its own layer correctly while the cross-layer PATH
went unexamined. The deep-verification program exists for exactly this species.

## Verification basis

Infra-wide enumeration: ECR repository resources (1), migration resource grep across all
modules, deploy.yml and docker-ci-build.sh byte inspection, bootstrap runbook step-6 text.
No execution required — absence is structural.
