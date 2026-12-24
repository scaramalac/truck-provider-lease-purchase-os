# Deep verification — bootstrap runbook vs module bytes — product-engineer — 2026-12-24

Standing-assignment continuation, runtime-function depth: the runbook choreographs the
highest-stakes day in the program (first provisioning); checked step-by-step against the
actual module bytes it sequences. Two findings, one of them a hard dead-end.

## B-1 — Step 3 → Step 4 is impossible as written: no role can apply terraform after bootstrap-credential deletion

Step 3 deletes the bootstrap credential with the claim "all further applies run through the
GitHub Actions OIDC deploy/terraform-apply roles." Step 4 then applies six infrastructure
modules. Byte-verified against aws-bootstrap at current tip:

- **deploy role**: permissions are application-deploy ONLY — ecr push, ecs UpdateService/
  taskdef-register, tightly-scoped PassRole (good scoping, arman R2 narrowing visible).
  Zero infrastructure-management permissions: no ec2/rds/s3/iam/kms creation whatsoever.
- **terraform_apply role**: zero permissions BY DESIGN — placeholder pending least-privilege
  scoping (the module's own comment says so; my scoping design exists on canon but is
  unimplemented).

Both conjuncts of the runbook's claim are therefore false. Following the runbook exactly,
the operator reaches step 4 holding no credential capable of executing it — discovered on
provisioning day, with the bootstrap credential already deleted (step ordering makes the
retreat position awkward: re-creating it is owner-console work mid-procedure).

Resolution paths, in design-preference order:
(a) implement the terraform_apply scoping BEFORE step 3 and test-assume the role — the
    scoping design is ready-made on canon (module inventory, prefix scoping, IAM-plane
    exclusion, honest wildcards documented); step ordering becomes: scope → verify → delete.
(b) move bootstrap-credential deletion after the core applies — weaker: extends the
    powerful credential's lifetime exactly through the highest-privilege operations.
(c) owner-local applies — violates the OIDC authority-separation design intent.
Recommend (a): it converts the dead-end into the forcing function for the role-scoping
work that has to happen anyway, and the verification step (test-assume + a read-only
plan) is cheap and available pre-deletion.

## B-2 — no alert-plane delivery verification anywhere in the choreography

Post-M-1, the one thing static analysis cannot prove is end-to-end delivery. The runbook
applies module.monitoring at step 4 and never verifies a delivered alert — no test alarm
invocation, no event-injection, no email-receipt confirmation. The M-1 incident proved the
plane can be validate-green/apply-green and dead; the bootstrap runbook is the exact venue
where the end-to-end proof belongs, once, before the plane is load-bearing. Recommended
step (small): after module.monitoring apply, set one alarm to ALARM state manually
(`aws cloudwatch set-alarm-state` — designed for exactly this testing) and confirm email
receipt before proceeding to secrets population. Cost: minutes. Value: the difference
between a verified notification plane and a repeat of M-1 discovered during a real incident.

## Verification basis

Runbook text vs aws-bootstrap module bytes at current tip (role policies enumerated in
full). No AWS contact — the dead-end is structural in the composition, not behavioral.
