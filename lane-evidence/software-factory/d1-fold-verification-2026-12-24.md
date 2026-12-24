# software-factory — D-1 migration execution infrastructure fold verification — 2026-12-24

Target: `9b3eea9ef` — ecr repo, taskdef, push path, runbook procedure.

## Verdict: fold byte-faithful and architecturally sound; two least-privilege observations

1. **Finding premise confirmed by the repair's shape**: three doctrinally-designed
   surfaces (ECR repo, push path, execution resources) all absent pre-fold; the
   248-migration chain had no execution infrastructure. Steward-critical catch —
   this is the highest-stakes execution in the system.
2. **Migration ECR repo correct**: IMMUTABLE tags, scan-on-push, KMS encryption,
   retain-10 lifecycle, distinct repo per image class. Matches app-repo hygiene.
3. **Taskdef architecture sound**:
   - NO service — controlled run-task only; never part of the serving fleet. Correct
     for a migration executor.
   - Task role identity-only (zero AWS API grants) — migrations talk postgres-only.
     Correct least-authority separation: secret injection is execution-role work.
   - `MIGRATION_DATABASE_URL` only — never the runtime credential. migration_owner
     boundary preserved byte-wise.
   - readonlyRootFilesystem true; own cloudwatch log group.
4. **Observation 1 (width, not defect)**: the execution role is SHARED with the app
   service task family — `concat(values(secret_env_bindings), [migration_secret_arn])`
   widens the app family's execution role to permit GetSecretValue on the
   migration_owner secret. Practical exposure narrow (execution role is exercised by
   the ECS agent, not application code; app task role carries no such grant), but a
   least-privilege purist would use a distinct execution role per task family so the
   app execution role never carries migration-credential read permission at all.
   Zero-cost at this stage of the design.
5. **Observation 2 (offline-unverifiable residual)**: end-to-end execution depends
   on the run-task network override (subnets + security group reaching RDS) carried
   in runbook step 5 — correct in design, provable only at execution time. Same
   inherent testability asymmetry class as the alert-plane publishers.
6. **Negative check**: deploy.yml builds+pushes both targets at exact-commit sha —
   consistent with exact-commit doctrine; three-environment wiring uniform.

## Lane state

Standing assignment cycle 6. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
