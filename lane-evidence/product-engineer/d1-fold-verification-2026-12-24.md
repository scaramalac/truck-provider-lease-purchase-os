# D-1 fold verification — product-engineer — 2026-12-24

Loop-closure verification of `9b3eea9ef` (migration execution infrastructure). The fold is
substantively real — ECR repo with lifecycle policy, taskdef with correct container-level
credential injection, readonly root fs, dedicated log group, deploy.yml pushing both
targets, runbook run-task procedure present. The absent path now exists. Two residuals,
one significant.

## R-D1-1 — execution-role sharing: credential isolation is weaker than the in-file comment claims

Verified at current tip: the migration taskdef uses the SHARED execution role
(`aws_iam_role.execution` — same role as the application tasks), and the execution role's
secrets policy now includes `var.migration_secret_arn` alongside the app injection inventory
(line 108). Consequence: **the application tasks' execution role can read the migration_owner
credential.** Container-level isolation is intact (migration creds never enter the app
container's environment — verified in the taskdef), but IAM-level isolation is not: the
migration credential is readable by any principal acting with the app execution role, which
is exactly the control-plane identity the workload operates under. The in-file comment —
"same injection mechanism, disjoint task family" — is true at task-family granularity and
false at role granularity; the disjointness the comment implies does not exist where it
matters. Correct fix is small: a SEPARATE migration execution role whose secrets policy
covers ONLY the migration secret; the app execution role never gains migration-secret
access. Software-factory's residual note byte-confirmed and sharpened.

## R-D1-2 — migration runs under the application security group (registered, acceptable)

The runbook's run-task procedure wires `<app security group id>`. It works — the app SG can
reach RDS and egress via NAT covers secretsmanager/ECR. But migration execution shares the
app's network identity rather than a dedicated SG; RDS ingress auditing cannot distinguish
migration traffic from application traffic. Acceptable at pilot scale; registered as a
conscious future hardening, no urgency.

## Verification basis

Byte inspection of aws-compute/main.tf (taskdef, execution role policy, secret resource
list), deploy.yml, bootstrap runbook run-task procedure at post-fold tip.
