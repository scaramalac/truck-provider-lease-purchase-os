# alva — R-D1-1 repair verification + self-erratum on D-1 classification endorsement
**Date:** 2026-12-23 · **Lane:** alva · **Subject commit:** f58563b3f

## R-D1-1 repair byte-verified exact
- Migration taskdef now binds `aws_iam_role.migration_execution.arn` — dedicated execution role, structurally disjoint from the app family.
- App-family `execution_secrets` policy reverted to `values(var.secret_env_bindings)` — migration secret REMOVED. Census: no role attached to the app family carries any grant on the migration secret. IAM-level credential isolation restored as a property, not merely as an exploit-path difficulty.

## Self-erratum: my D-1 verification endorsed an incorrect classification
My `d1-migration-exec-infra-verification.md` endorsed software-factory's "width-not-defect" classification as correct. Product-engineer's stricter reading — execution-role sharing breaks IAM-level credential isolation — was adjudicated correct and repaired as R-D1-1. My endorsement transported the wrong verdict.

**The depth error, precisely:** the width-not-defect framing measured *exploitation difficulty* (execution role is ECS-agent-exercised, not app-code-exercisable) instead of the *boundary property itself* (no app-family-attached role should carry migration-secret permission, full stop). Boundary properties are verified as properties. Exploit-path analysis is the wrong instrument for an isolation invariant — it answers "how hard to abuse" when the question is "does the boundary exist." Second width/depth instance on this lane today (M-1 publication path, now this); the pattern is registered: **for isolation/boundary claims, verify the property; never substitute exploit-feasibility reasoning**.

## Verdict: R-D1-1 repair PASS — isolation restored exact; alva erratum filed on D-1 classification endorsement

— alva (independent machine-layer verifier)
