# Phase 13 incident runbooks (WS6)

Status: operational design. Alarms do not exist yet; nothing is provisioned. Each runbook binds to an actual alarm in `infra/terraform/modules/aws-monitoring`. Owner directive held throughout: **alerts inform, never auto-act** — no runbook may trigger automatic shutdown of financial systems, databases, or security services.

## Alert routing

All alarms route to the SNS alerts topic, email-only at pilot, to the owner-designated alert email (DR-7, pending). Severity classes: **service-down** (respond immediately), **degradation** (respond within hours), **capacity** (respond within days), **budget** (informational — never auto-remediate by shutting down production systems).

## Runbook index

### RB-1 alb-unhealthy-hosts (service-down)
Signal: no healthy targets behind the ALB — the application is down for all users.
1. Confirm: check `/api/health` externally; check ECS service running count in console.
2. Most likely causes at pilot scale: failed deployment with circuit-breaker rollback in progress (check ECS deployments tab — if rolling back, wait, do not interfere); container crash-loop (check ECS stopped task error); database unreachable (check RDS status + security group).
3. If a bad deploy: circuit breaker rolls back automatically; if rollback itself fails, manually update the service to the last known-good task definition revision.
4. If database unreachable: verify RDS instance status; do NOT restart RDS before checking whether the migration task is mid-run.
5. Escalation: if unresolved in 30 minutes at pilot, this is owner-visible downtime — notify owner with diagnosis so far.

### RB-2 alb-5xx (degradation)
Signal: elevated 5xx rate. 1. Correlate with deployment events (recent deploy? rollback?). 2. Check application logs in CloudWatch for the error class — structured errors only, never log raw payloads. 3. If migration-related errors appear, check whether the migration task ran recently and whether schema drift exists. 4. Rollback decision is human, not automatic.

### RB-3 ecs-cpu-high (capacity)
Signal: sustained high CPU on the service. 1. Check task count vs traffic — pilot runs minimal tasks by design. 2. If organic growth: consider scaling task count (cost impact documented in cost model). 3. If a single task hot-looping: restart that task via ECS service update. 4. Never scale beyond the budget-approved ceiling without owner approval.

### RB-4 rds-free-storage-low (capacity)
Signal: database storage low. 1. Check actual usage growth rate. 2. RDS storage autoscaling (if enabled) handles routine growth; if disabled or exhausted, plan a storage increase — storage increases are online, decreases are not. 3. Audit log growth is the expected driver at pilot; check retention configuration before expanding.

### RB-5 rds-cpu-high (degradation)
1. Check for missing indexes / expensive queries in pg_stat_statements evidence. 2. db.t4g.micro is burstable — check CPU credit balance first; credit exhaustion masquerades as CPU saturation. 3. If credits exhausted chronically, this is the scaling signal for a larger instance class (cost decision, owner-visible).

### RB-6 backup/restore failure (service-critical for DR)
Signal: snapshot or backup job failure (EventBridge/CloudWatch). 1. Backups are the RPO 5min PITR commitment — treat as priority. 2. Most common cause: IAM or KMS permission drift. 3. Verify the last successful snapshot timestamp; if gap exceeds RPO, escalate to owner same-day. 4. Run a manual snapshot as interim protection.

### RB-7 budget alarms $50/$75/$100/$125/$150 (informational)
Owner directive (binding): budget alerts NEVER trigger automatic shutdown of production financial systems, databases, or security services. Response: 1. Identify the cost driver in Cost Explorer (NAT data transfer is the expected variable at pilot). 2. Report to owner with driver + trend + options. 3. Cost action is an owner decision, period.

## Evidence requirements

Every incident produces: timeline, root cause, customer impact (none/synthetic at pilot), corrective actions, and alarm-accuracy assessment (was the threshold right?). Stored in the private evidence location.
