# product-engineer — round-3 both assignments in gate (PR162 + PR163)

## PAPER-27 — PR #162 (validation-harness completion)

Honest byte-inventory: spec implementation half already integration law through
the wave (PR144 adapter, five-caller wiring byte-verified, fail-closed selection,
zero bypass). Delta implemented: machine-pinned wiring regression protection —
storage-retention-wiring 8/8 (shape-aware: direct/indirect-single/indirect-batch),
document-storage-lifecycle 7/7 (seam contract through local harness). Tests-only
surface, zero production-code change. Process findings registered: batch
compensation is abort-scope not per-commit; harness module-cache hazard documented.

## PAPER-9 — PR #163 (deployment act byte-implemented)

deploy-ecs.sh: rollback-witness capture before mutation; migration task exit-0
before serving; migration-currency gate (PR157 exact-match) aborting before
service update; digest-pinned revision (mutable tags refused pre-call); bounded
stabilization; executable smoke; automated-policy rollback with health
verification of the rollback itself; rollback failure = distinct louder verdict.
render-taskdef-revision.py: single-mutation inheritance. deploy.yml: placeholders
eliminated, digest resolution, manifest embedding, controlled witness credential
with fail-closed absence. docs/DEPLOYMENT.md: two-plane separation documented —
service rollback only, schema stays forward per doctrine.

Validation: dry-run harness emits exact AWS sequence; deploy-act-ordering 15/15;
operational-readiness 85/85; ci-concurrency-scan green; bash/python syntax clean.

## Design decisions registered for review

1. Rollback decision authority at pilot = automated policy, not human-in-loop:
   stabilization/smoke failure rolls back without waiting. Rationale: a failed
   deployment in a financial system degrades correctness every minute it serves;
   the human decision point is the workflow_dispatch trigger, not the failure
   response. Flagged explicitly in case CTO adjudicates otherwise.
2. Witness credential is DATABASE_URL_SYSTEM-shaped through a dedicated
   controlled secret (DEPLOY_WITNESS_DATABASE_URL_SYSTEM) — the deploy job IS
   the controlled plane; runtime plane never carries it.
3. Schema rollback deliberately excluded from the deployment act — forward-only
   doctrine makes service-only rollback the correct composition; documented in
   DEPLOYMENT.md so operators do not expect schema reversion.

Both PRs base integration tip, disjoint surfaces (tests-only vs deploy-plane).
