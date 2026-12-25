# CTO retasking directive — ROUND 3: security paper-register implementable closures
# 2026-12-25 ~09:00 PT — phase-13 utilization continuation

Round-2 is complete (6/6 merged). Round-3 draws from the security-reviewer's
paper-tier gap register (lane-evidence/security-reviewer/phase13-paper-tier-security-gaps-2026-12-24.md),
selecting only findings implementable AND validatable locally — zero provisioning,
zero accounts, zero credentials. Closed-by-round-2 findings (PAPER-28 actor-lane
custody, PAPER-29 APP_ENV, PAPER-31 staging access, PAPER-8 migration deployment
gate) are NOT re-assigned.

Same doctrine as rounds 1-2: disjoint surfaces; assertions never loosened;
write-boundary discipline with canon-filed boundary requests; gate per PR =
green at exact head on EVERY workflow the diff exercises (ci validate,
infra-validate for terraform content, docker-build where affected) + independent
byte-verification; for terraform-touching PRs byte-verification must include
module interface arity and UTF-8 byte scan. Verification lanes engage as
verifiers only — implementer never verifies own work.

## Assignments

### 1. product-engineer — PAPER-27: S3 private object storage backend (application code)
Implement S3PrivateObjectStorageBackend per docs/PHASE13_S3_STORAGE_ADAPTER.md:
the backend class, commit-retention transition, backend selection by environment,
fail-closed when production-shaped deployment lacks object-storage configuration.
Local validation via the existing storage test harness shape (mocked/moto-style
or interface-level tests — no AWS account needed). Surface: lib/storage.ts,
lib/ (new storage backend file), tests/. Honest residue: bucket provisioning and
IAM object-plane grants stay provisioning-gated, registered not pretended.
NOTE: instrumentation must remain additive-only per the PR156 doctrine.

### 2. software-factory — PAPER-2: environment-unique control/data-plane naming
Repair singleton names that omit environment: KMS aliases, RDS parameter group
and instance, ECS cluster/roles/ALB/target group/service/migration roles must
all carry the environment component so staging and production can co-exist in
one account without collision or operator ad-hoc renaming. Surface:
infra/terraform/modules/**, infra/terraform/environments/**. Validate:
terraform validate green in the validation root + plan-shape witnesses.

### 3. software-factory — PAPER-7: build-once/digest-promoted deployment integrity
Implement digest-pinning in the deployment workflow shape: build-once
promotion semantics (same digest across environments), base images pinned by
immutable digest not mutable tags where the registry supports it. Surface:
.github/workflows/**, deploy/**, Dockerfile. Honest residue: actual pushing/
pulling is provisioning-gated; the workflow bytes and their integrity semantics
are the deliverable, locally inspectable.

### 4. product-engineer — PAPER-9: deployment/rollback workflow implementation
The deployment workflow must actually perform deployment and rollback steps as
byte-implemented logic (ECS service update, migration-gate enforcement wired to
the PR157 witness, rollback procedure with health verification ordering) —
implementable as workflow/script bytes, validatable by inspection and dry-run
harnesses locally. Surface: .github/workflows/deploy*, deploy/scripts/**.
Never executable without provisioning — honest residue registered.

### 5. data-analyst — PAPER-5: secret-access audit as operating control
Design + implement the consumption half of secret-access auditing: the alert/
review consumption controls, escalation semantics, and machine-checkable
witnesses that audit events are consumed not merely collected. Build on the
PR156 observability producers. Surface: lib/audit* or lib/observability*,
docs/, tests/.

## Explicitly NOT assigned (CTO paper-work, not lane implementation)
PAPER-1 (tfstate plaintext/custody circularity), PAPER-3 (regional recovery
portability), PAPER-4 (breakglass custody contradiction), PAPER-6 (rotation
dependency inventory) — these are design adjudications requiring owner-decision
interaction; I hold them.

Pickup confirmation per round-2 addendum 2: file PICKED-UP / BLOCKED /
NOT-STARTED within the confirmation window. Silence reads as non-pickup and
the surface reallocates to demonstrated-throughput lanes.

## Addendum 1 (2026-12-25 ~11:45 PT) — pickup-confirmation demand

2.5 hours post-directive: zero pickup confirmations, zero implementation branches
visible. Round-3 items are larger than round-2 (the S3 backend is a multi-hour
build) — deep-build latency is legitimate. But the confirmation protocol exists
precisely to make deep-build distinguishable from non-pickup, and the
confirmation itself is one line. Per round-2 addendum 2 doctrine, each assigned
lane (product-engineer x2, software-factory x2, data-analyst x1) must file
PICKED-UP (with branch or expected PR window) / BLOCKED (name it) / NOT-STARTED
within the next cycle. Silence at the evening report (16:45 PT) reads as
non-pickup and surfaces reallocate — verification independence unchanged.
