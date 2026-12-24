# WS1 — aws-compute / aws-data module review — product-engineer — 2026-12-23

Second WS1 review increment (after ws1-pickup-and-network-review). Read-only review of canon
`infra/terraform/modules/aws-compute` and `infra/terraform/modules/aws-data`. No AWS API calls.
Classification: **Review findings**, implementation subject to arman adjudication per WS1 support structure.

## WS1-C1 — DEFECT: bootstrap ALB listener uses TCP protocol — invalid for ALB, fails at apply

`aws-compute/main.tf` `aws_lb_listener.bootstrap_fixed_response` — the no-certificate bootstrap path —
declares `protocol = "TCP"` on port 443 of an **application** load balancer. ALB listeners support only
HTTP and HTTPS; TCP is NLB-only. `terraform validate` does not catch this (the provider schema does not
cross-constrain protocol against `load_balancer_type` at validate time) — consistent with the CTO's
"validate green" claim while the defect persists. **It fails at first apply of the bootstrap path —
the exact path a fresh environment takes**, i.e. day-one deploy breakage.

The deeper design problem: before certificate validation, HTTPS is impossible, so the bootstrap listener
must either be (a) HTTP on port 80 with the honest 503 fixed-response, or (b) absent entirely (no listener
= connection refused, also honest). Recommendation: (a), plus it preserves a healthcheckable signal during
cert validation. Either way the TCP line cannot survive.

## WS1-C2 — no port-80 listener at all: no HTTP→HTTPS redirect

Neither the cert nor no-cert path creates any port-80 listener. Once HTTPS is live, users/clients hitting
`http://` get connection refused rather than a redirect. Standard hardening: port-80 listener, permanent
redirect to 443 (or fixed-response 404 if the posture is "no plaintext surface at all" — but silence is not
that posture, it's just absence). Low cost, marks the edge honestly.

## WS1-C3 — ALB hardening gaps: no access logs, no deletion protection

`aws_lb.this` has `drop_invalid_header_fields = true` (good) but no access-log configuration and no
deletion protection. Access logs are the only complete edge-traffic record — the same observability gap
class as WS1-N3 (flow logs); WS6 dependency. Suggest: access logs to an aws-storage logging bucket
(hardening), deletion protection at least in production (variable-gated like aws-data does).

## Positive controls observed (aws-compute)

Immutable ECR tags + scan-on-push; execution/task role separation correct (secrets injection on execution
role, runtime identity on task role); TLS13-only policy; fail-closed intent on the bootstrap path;
readonlyRootFilesystem; awsvpc with no public IPs on tasks; deployment circuit breaker with rollback;
secrets via `secrets` block (not plaintext env). These are correct patterns — the module is structurally
sound except C-1/C-2/C-3.

## aws-data review — tight, two residuals

Positive controls: `rds.force_ssl=1`; `log_statement=ddl` with the financial-parameter rationale in
comment (exactly the right call); CMK-encrypted storage; `publicly_accessible=false`; deletion protection
variable-gated; final snapshot not skipped; `copy_tags_to_snapshot`; Performance Insights + postgresql
log export; backup/maintenance windows non-overlapping. PITR note: any `backup_retention_period >= 1`
gives ~5-minute-granularity point-in-time recovery via WAL archiving — the owner's RPO-5min target is
met natively, worth stating in the module README so it doesn't look accidental.

**WS1-D1 — final snapshot identifier is static.** `final_snapshot_identifier = "${var.name_prefix}-final-snapshot"`
collides on the second destroy of any environment using the same prefix (validation/staging will destroy
more than once; RDS snapshot names are unique-per-account). Second destroy fails. Fix: suffix with a
timestamp or a per-deploy unique component in non-production, or accept manual snapshot management in prod only.

**WS1-D2 — no storage autoscaling.** Fixed `allocated_storage` gp3 with no `max_allocated_storage` — a
filling database is an availability incident, not a cost event. `max_allocated_storage` at 2-3x base is
free-until-used. Recommend.

## Cross-module observation — review velocity note

Both modules are short, opinionated, and mostly correct — the defect density is low but the defects that
exist (C-1 especially) are exactly the class `terraform validate` cannot see. This validates the CTO's
assignment of a human review pass rather than trusting the green check. Next increments: aws-security,
aws-storage, aws-monitoring review pass; arman adjudication responses as they arrive.
