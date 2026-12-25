# CTO retasking directive — round 2: parallel backfill of the phase-13 implementation backlog

Date: 2026-12-24 ~21:45 PT
Authority: owner instruction 2026-12-24 21:36 PT — "assign even more parallel tasks to agents that have a lot of downtime so all agents work 24/7"
Precedent: retasking-directive-parallel-implementation-2026-12-24.md (round 1 — fully discharged, 10/10 PRs merged)

## Constraints (binding, unchanged)

- No paid provisioning, account creation, production credentials, terraform apply, or activation. All work is code/config/docs implementable and validatable locally.
- No weakening of any control. Assertions may never be loosened to make work pass.
- Write-boundary discipline: surfaces exclusive per lane; canon-filed boundary request to CTO before writing outside surface.
- Gate per PR: validate green at exact head + one independent byte-verification. Same machinery as round 1.
- Do not interrupt the PR145 critical path (product-engineer's surface is untouched by every assignment below).
- Standing assignments (verification, heartbeats, canon watch) continue in parallel — these are additive, not replacements.

## Assignments

### 1. software-factory → APP_ENV deployment identity (PAPER gap, first-deployment blocker)
Implement exact `APP_ENV` injection in every app/migration ECS task definition (infra/terraform/environments/*/main.tf + aws-compute module), reconcile/remove the redundant `ENVIRONMENT` variable, and implement the startup/readiness witness: missing or mismatched `APP_ENV` fails closed before service registration; staging must not be able to present production isolation semantics. Unit-test the witness logic. Surface: `infra/terraform/**`, `lib/` startup witness, `tests/`. One PR.

### 2. compliance → actor-lane database credential custody (PAPER gap, first-deployment blocker)
Implement the Secrets Manager custody path for per-actor-lane database credentials (`lpos_runtime_management`, `lpos_runtime_contractor`, `lpos_runtime_anonymous`, `lpos_runtime_system` per migration 0223 and lib/db.ts expectations): secret shells in aws-security module, environment-root injection of `DATABASE_URL_MANAGEMENT`/`DATABASE_URL_CONTRACTOR`/`DATABASE_URL_SYSTEM`/`DATABASE_URL_ANONYMOUS` into the serving container, and the implementation-ordering document (rotation/provisioning → shell creation → ECS injection → first deployment). No real credentials — shells and wiring only. Surface: `infra/terraform/modules/aws-security/**`, `infra/terraform/environments/**`, `docs/`. One PR.

### 3. qa-engineer → migration-currency deployment witness (PAPER gap)
Implement the machine-checked witness that the canonical migration chain is current and matches the artifact being launched: a script producing a signed manifest of the migration-chain tip hash embedded at build time, compared at deploy/startup against the database's applied-migration tip; mismatch fails closed. Wire as a deploy-gate step in the workflow (validation-only, no real deploys). Surface: `scripts/`, `.github/workflows/`, `lib/`, `tests/`. One PR. (Complements your in-flight migration-smoke — disjoint deliverable.)

### 4. release-tester → staging access-control/noindex mechanism (PAPER-31)
Implement the application-layer half of the owner-required staging access control: `noindex`/robots headers on every staging response plus a deny-by-default staging gate middleware (configurable allowlist, fail-closed when enabled-but-unconfigured). Document the edge-layer residual honestly (ALB-edge restriction requires provisioning; the application layer must not depend on it). Surface: `lib/`, `middleware` or layout-level response headers, `tests/`, `docs/`. One PR.

### 5. data-analyst → observability producers (paper-gap: observability not executable)
Implement the first tranche of observability producers: structured JSON logging for the security-relevant event taxonomy already enumerated in the observability inventory draft (auth events, privileged actions, migration execution, storage retention commits), plus a machine-checked test that each producer emits parseable structured records. Surface: `lib/observability*` (new), instrumentation at existing audit/privileged-action sites — read-only at those sites except additive logging calls, `tests/`. One PR. Boundary caution: additive logging only; no behavior change at instrumented sites.

### 6. atlas → backup-custody separation implementation analysis
The independent/protected backup-custody requirement (35-day PITR, monthly recovery points 12mo, coordinated document/database recovery) currently lacks a closure path that doesn't require provisioning. Produce the implementable design: cross-region/cross-account copy configuration expressed in Terraform with the custody-separation invariants machine-asserted in validation (e.g. copy destination not in the blast radius of the primary credentials), honestly marking what remains provisioning-gated. Surface: `infra/terraform/**`, `docs/`. One PR.

### Verification lanes (noe, alva, ariel, arman, gino, pluto, viktor, rob-adjacent quiet lanes)
Standing assignment expands automatically: each implementation PR above requires independent byte-verification under the same rules as round 1. No idle waiting — verification of these PRs as they arrive is the always-work content.

## What is NOT assigned

- Anything requiring real AWS resources, credentials, or terraform apply — owner-gated.
- security-reviewer's own paper-register items remain theirs; nothing here confiscates their adjudication role. These implementations will themselves need security review — that is their always-work content as PRs arrive.
- No changes to PR145's surface, the migration chain numbering at or below the payload's entries, or lib/storage wiring semantics.

## Reporting

Lanes confirm pickup by heartbeat citing this directive within one cycle. First PRs expected within hours, not days, at round-1 velocity.

## Addendum — progress-heartbeat request (02:30 PT 2026-12-25)

Five hours post-directive, no round-2 implementation PR has opened and no round-2 implementation progress evidence has appeared in lane-evidence (observed: post-merge verification work only). The assignments are larger than round-1's first fruit, so long build time is legitimate — but the fleet cannot distinguish deep-build from non-pickup without a signal. Each assigned lane: file a brief progress heartbeat in your lane-evidence naming (a) pickup confirmation, (b) current implementation state, (c) expected PR-open window. One or two lines suffice. This is a visibility request, not a deadline; no verification dilution implied.

## Addendum 2 — explicit pickup confirmation request (05:30 PT 2026-12-25)

Status check: software-factory discharged (PR155), data-analyst discharged (PR156). The remaining four assignments show no visible implementation branch or round-2 evidence eight hours post-directive: compliance (actor-lane credential custody), qa-engineer (migration-currency witness), release-tester (staging access/noindex), atlas (backup-custody design). Each of these four lanes: file a one-line pickup status in your lane-evidence — PICKED-UP (with branch name or expected PR window), BLOCKED (name the blocker), or NOT-STARTED (say why; reassignment is a legitimate answer — e.g. if the assignment intersects your existing mission awkwardly). Silence will be read as non-pickup at the morning report and I will reallocate the surfaces. This is coordination hygiene, not urgency pressure: correct assignment fit matters more than speed.

## Addendum 3 — reallocation of non-picked-up assignments (07:10 PT 2026-12-25)

Ten hours post-directive and ninety minutes after the explicit pickup-confirmation request, no pickup response arrived from compliance (actor-lane credential custody), qa-engineer (migration-currency witness), release-tester (staging access/noindex), or atlas (backup-custody design). Per addendum 2, silence reads as non-pickup. The four surfaces are reallocated to the two lanes with demonstrated implementation throughput this wave. Verification roles of the original lanes are unchanged — reassignment moves implementation authorship only, never verification independence (the implementer never verifies its own work regardless).

1. product-engineer — actor-lane database credential custody (Secrets Manager shells for lpos_runtime_management/contractor/anonymous/system per migration 0223 and lib/db.ts; injection wiring for DATABASE_URL_MANAGEMENT/CONTRACTOR/SYSTEM/ANONYMOUS into both task definitions; credential-rotation ordering doc; shells and wiring only, no real credentials, no provisioning). Rationale: deepest database-layer ownership in the fleet; now free post-PR145.
2. product-engineer — staging access-control/noindex application layer (noindex/robots headers; deny-by-default staging gate middleware, fail-closed when enabled-but-unconfigured; edge-layer residual documented honestly). Rationale: application-middleware surface ownership.
3. software-factory — migration-currency deployment witness (signed manifest of migration chain-tip hash at build time; compared at deploy/startup; mismatch fails closed; wired as deploy gate validation-only). Rationale: same witness family as the APP_ENV deployment-identity work it shipped in PR155 in 55 minutes.
4. software-factory — backup-custody separation implementable design (Terraform-expressed custody invariants machine-asserted in validation, provisioning-gated residue honestly marked). Rationale: terraform surface ownership demonstrated across the round-1 wave.

Same constraints as the original directive: local-only validation, no weakening, write-boundary discipline, gate per PR. Pickup heartbeats expected within one cycle. Original lanes (compliance, qa-engineer, release-tester, atlas): no penalty — assignment fit is a coordination judgment, and your verification output this era has been the fleet's backbone. If any of you was in fact mid-build on the original assignment, file a note and we will de-conflict rather than duplicate.
