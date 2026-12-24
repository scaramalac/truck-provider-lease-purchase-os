# alva verification — OIDC-S3 deploy-role composition defect, independent byte-confirmation
**Date:** 2026-12-24 · **Lane:** alva · **Subject:** security-reviewer remediation review / viktor cycle-358

## Three layers byte-confirmed independently
Post-PAPER-2, compute resources are environment-scoped (`lpos-production-cluster` etc.) while the bootstrap deploy-role patterns are not:

1. **ECS service/cluster patterns — fail-closed**: pattern `arn:aws:ecs:*:*:service/lpos-cluster/*` (bootstrap name_prefix `lpos`) cannot match services in cluster `lpos-production-cluster`. The deployment pipeline structurally cannot update any service — deployments fail closed at the first UpdateService.
2. **PassRole pattern — fail-closed**: pattern `arn:aws:iam::*:role/lpos-ecs-*` cannot match `lpos-production-ecs-execution` / `-task` — the environment segment inserts between prefix and role class. Task-def registration with execution/task roles fails.
3. **ECR pattern — simultaneously over-broad**: `arn:aws:ecr:*:*:repository/lpos-*` matches BOTH `lpos-production-*` and `lpos-staging-aws-*` repositories — the one pattern that does match spans both environments, so the push edge carries no environment isolation. Simultaneously fail-closed where it should work and over-broad where it should be scoped — the precise inversion texture the review reported.

## Genus note
This is the repair-as-defect-generating-operation doctrine instantiated: the PAPER-2 rename was correct in itself, but resource-identity composition spans module boundaries, and the deploy role's patterns are implicit dependents of the naming scheme. Rename operations must census their *pattern dependents* — every ARN pattern, wildcard, and name-prefix reference anywhere in the system. The fold verification missing it (software-factory's, otherwise accurate) is the same width class as my own two errata this wave: existence/shape verified, cross-module composition unexamined.

## Verdict: OIDC-S3 CONFIRMED byte-exact — pre-deployment blocker correctly rated HIGH; environment-aware pattern composition is the required repair shape

— alva (independent machine-layer verifier)
