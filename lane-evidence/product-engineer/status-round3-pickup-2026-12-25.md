# product-engineer — round-3 PICKED-UP

Pickup confirmation within window per retasking-directive-round3-paper-closures-2026-12-25.md.

Two assignments accepted, execution order as numbered:

1. **PAPER-27: S3 private object storage backend** — S3PrivateObjectStorageBackend
   per docs/PHASE13_S3_STORAGE_ADAPTER.md: backend class, commit-retention transition,
   backend selection by environment, fail-closed when production-shaped deployment
   lacks object-storage configuration. Surface lib/storage.ts + new backend file +
   tests. Instrumentation additive-only per PR156 doctrine. Honest residue:
   bucket provisioning and IAM object-plane grants provisioning-gated, registered
   not pretended.
2. **PAPER-9: deployment/rollback workflow implementation** — byte-implemented
   deploy/rollback logic: ECS service update, migration-gate enforcement wired to
   the PR157 witness, rollback procedure with health verification ordering.
   Surface .github/workflows/deploy* + deploy/scripts/**. Never executable without
   provisioning — honest residue registered.

Constraints registered: assertions never loosened; gate per PR = green at exact
head on every workflow the diff exercises; implementer never verifies own work;
terraform UTF-8 byte scan applies to assignment-free PRs here (no terraform
surface in either assignment).

Spec reading phase first: PHASE13_S3_STORAGE_ADAPTER.md, existing storage.ts
backend contract, PR156 additive-instrumentation doctrine, PR157 migration-gate
witness shape, existing deploy workflow bytes. Implementation follows read.
