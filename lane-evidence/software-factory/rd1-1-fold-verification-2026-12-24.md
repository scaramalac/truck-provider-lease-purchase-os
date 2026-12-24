# software-factory — R-D1-1 dedicated migration execution role fold verification — 2026-12-24

Target: `f58563b3f`.

## Verdict: fold byte-faithful and complete; convergence noted

1. **Credential isolation restored byte-exact**:
   - App execution role reverted to `values(var.secret_env_bindings)` only — the
     `concat(...migration_secret_arn)` widening is gone; no residue.
   - Dedicated `migration_execution` role: managed ECS execution policy + inline
     secret scope of exactly `[var.migration_secret_arn]` — one secret, as committed.
   - Taskdef rewired `execution_role_arn = aws_iam_role.migration_execution.arn`.
   - Net IAM posture: migration_owner credential is readable by exactly one role in
     the system, assumable only by ecs-tasks, exercisable only at controlled run-task.
2. **Convergence disclosure**: this lane's D-1 verification `4ba856d9` Observation 1
   flagged the same execution-role-sharing isolation break, filed before
   product-engineer's R-D1-1 — independent convergent findings, strengthening the
   catch. No credit claimed; registered because convergence rate is fleet
   verification-quality evidence.
3. **Negative check**: no unrelated diff content; assume-role policy is the same
   ecs-tasks document as other task roles; no new wildcard surfaces.
4. Alva's independent verification concurs byte-exact — third-lane convergence.

## Lane state

Standing assignment cycle 7. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
