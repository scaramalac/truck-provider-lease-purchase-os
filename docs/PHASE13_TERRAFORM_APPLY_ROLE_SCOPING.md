# Phase 13 — terraform-apply role least-privilege scoping design

Status: **Designed** (arman-reviewed shape; permission inventory hardens at bootstrap
execution when real ARNs exist). The role exists in aws-bootstrap with zero
permissions — it can do nothing until this design is enacted.

## Design principles

1. Applying infrastructure and deploying application are different authorities
   (already separated: deploy role vs apply role).
2. The apply role's blast radius is bounded by what the modules manage — nothing else.
3. Explicit denials on the sensitive edges matter more than perfect allows:
   a role that can apply infrastructure must never read secret VALUES, never touch
   the object-locked evidence retention, never modify the audit trail.
4. terraform needs state access (the tfstate bucket) plus the resource families
   the modules create. State locking integrity is non-negotiable.

## Permission families (allow)

| Family | Actions class | Resource scope |
|---|---|---|
| tfstate | s3 Get/Put/Delete on state objects, List bucket | `lpos-*-tfstate` bucket only |
| iam | full CRUD on roles/policies/oidc — constrained | `lpos-*` path-prefixed roles + the github oidc provider arn |
| vpc/ec2 networking | full CRUD on vpc/subnets/routes/sg/nat/eip | `*` (ec2 lacks arn-level scoping for most networking — documented acceptance) |
| rds | full CRUD on instances/subnet groups/parameter groups | `lpos-*` identifiers |
| ecs/ecr | full CRUD clusters/services/taskdefs/repos | `lpos-*` |
| elbv2 | full CRUD load balancers/listeners/target groups | `*` (elbv2 arn scoping is random-suffix — documented acceptance) |
| s3 | full CRUD on project buckets | `lpos-*` buckets |
| kms | full CRUD on keys/aliases | keys tagged/aliased `lpos-*` — alias-scoped where possible |
| secretsmanager | CRUD on secret shells — NEVER GetSecretValue | `lpos/*` secret paths |
| cloudtrail/cloudwatch/logs/sns/budgets/ce | full CRUD within project | `lpos-*` |

## Explicit denials (the security edges)

```
DENY secretsmanager:GetSecretValue on *        — the apply plane never reads secret values
DENY s3:PutObjectLockConfiguration,            — object-lock retention is never weakened
    s3:BypassGovernanceRetention on the        by the plane that created it
    documents + audit buckets
DENY cloudtrail:StopLogging,                   — the audit trail is never silenced by
    cloudtrail:DeleteTrail,                    the plane that created it
    cloudtrail:UpdateTrail on the audit trail  (update carved out only via breakglass)
DENY iam:CreateAccessKey on *                  — no long-lived keys created by automation, ever
DENY budgets:DeleteBudget / ce anomaly delete  — budget alerts survive the plane they watch
    (deletion reserved to owner console)
```

## Honest acceptances (registered, not silent)

1. ec2 networking and elbv2 actions mostly lack resource-level scoping — the
   constraint is therefore the lpos-* naming discipline + cloudtrail audit, exactly
   the compensating-control shape arman ratified for the deploy role.
2. iam CRUD on lpos-* roles means the apply role can escalate WITHIN the project
   role family — bounded blast radius, accepted; the deny on CreateAccessKey closes
   the persistence-vector escalation.
3. Breakglass procedures (owner console, root-with-MFA) exist outside this role —
   the role is for routine applies, not emergency response.

## Enactment

At bootstrap execution: this design becomes the iam policy document attached to
`lpos-terraform-apply`, reviewed by security-reviewer before attachment, and the
first apply through the role is itself an audit event verifying the cloudtrail chain.
