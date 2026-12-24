# WS1 — non-terraform infra artifacts review (README / alerts.yml / readiness contract) — product-engineer — 2026-12-23

Final review-surface increment: the infra-tree artifacts outside terraform modules.
Classification: **Review findings**; no implementation.

## WS1-F1 — alert-intent incongruence: three critical alerts have no implementation path

`infra/monitoring/alerts.yml` is the provider-neutral alert INTENT (Prometheus-shaped,
with deliberate `sensitive_data_boundary` annotations — good design). The aws-monitoring
module implements CloudWatch alarms of entirely different shape. Coverage comparison:

| Intent (alerts.yml) | CloudWatch implementation | Status |
|---|---|---|
| LposApplicationUnavailable | alb_unhealthy_hosts | rough equivalence ✓ |
| LposDatabaseMigrationFailed | — | **nothing** |
| LposAuditChainVerificationFailed | — | **nothing** |
| LposBackupMissing | — | **nothing** |
| LposStorageIntegrityOrQuarantineAnomaly | — | **nothing** |

The uncovered four are application-domain signals — they require app-level metric emission
plus a forwarding path into whatever alerting runs. CloudWatch metric filters over structured
app logs are the natural AWS-native implementation (the migration-job and audit-chain signals
already log). This is a genuine observability gap: audit-chain-verification failure is arguably
the most security-critical alert in the system for a legal-evidence product, and it currently
has no path to paging anyone. Cross-lane note: metric emission is application-side (WS6/metric
adjacent); the wiring path is WS1-relevant infrastructure. Recommend adjudication on whether
log-metric-filter implementations belong in Wave-3 scope.

## WS1-F2 — infra/README.md is stale relative to the AWS reality

The README describes a provider-neutral skeleton: "No real infrastructure is represented as
deployed. Provider-specific resources should be added only after management selects and
approves services." But the tree now contains nine aws-* modules and four environment roots —
provider selection happened, owner-approved. The README misdescribes the tree to any operator
reading it first (the exact audience for infra documentation). Small but real documentation
rot: it should either gain an AWS-era section or be superseded by a pointer to
PHASE13_AWS_ARCHITECTURE.md.

## WS1-F3 — readiness-contract observation (not a finding)

`infra/policy/staging-operational-readiness.json` lists `ALLOW_PREVIEW_DEMO_MFA_BYPASS`
among staging runtime keys. Presumably deliberate staging-scoped design (the readiness
contract is itself the documentation of that intent). Recorded as an observation for
arman visibility — security-relevant keys deserve conscious adjudication even in staging,
and I have not verified whether that adjudication already exists elsewhere.

## Review surface closure statement

With this increment the WS1 review coverage is: 9 terraform modules, 4 environment roots,
documentation set (architecture/runbook/checklist), provider schema (empirically), and now
the non-terraform infra artifacts. **The infra review surface is exhaustively covered.**
Further WS1 output is implementation (awaiting mechanism/adjudication) or fleet-directed
new work — no review surface remains.
