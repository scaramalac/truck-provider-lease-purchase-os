# Phase 13 — hosting topology decision record (DRAFT, options analysis only)
Status: DRAFT for owner decision. No provisioning, no commitment, no cost incurred.
Prepared: CTO seat, 2026-12-21, per phase13-kickoff-preframe item 1.

## Decision required
Production hosting topology for HaulStrata: application tier + PostgreSQL,
backup/PITR policy, RTO/RPO targets. This record frames options; the owner decides.

## Constraints already fixed by the system as built
- PostgreSQL is mandatory (RLS is load-bearing; double-entry ledger enforced in-database; 244-migration chain)
- Next.js application tier (Node runtime)
- Backup-restore machinery already implemented and CI-verified (test:backup-restore)
- Runtime role topology enforced (lpos_runtime_* least-privilege, machine-checked)
- No paid provisioning authorized yet — this record precedes any spend

## Options

### Option A — Vercel + Neon (managed serverless)
- App: Vercel (Next.js native). DB: Neon Postgres (managed, PITR built-in, branching)
- Pros: least operational surface; Neon branching fits rehearsal drills; PITR continuous
- Cons: RLS correctness depends on session-variable discipline over pooled connections
  (Neon pooled connections require careful transaction-scoped set_config usage — the
  system already uses transaction-scoped RLS context, must verify); vendor lock-in both tiers;
  cold-start latency on serverless for heavy settlement jobs
- Cost shape: low fixed + usage-scaled; cheapest at pilot scale
- RTO/RPO: RPO near-zero (WAL streaming PITR), RTO minutes-hours (redeploy + restore-verify)

### Option B — AWS ECS/Fargate + RDS PostgreSQL (managed classic)
- App: ECS/Fargate containers. DB: RDS Postgres (managed, automated backups + PITR window)
- Pros: full connection control (no pooling surprises), mature compliance posture,
  predictable performance for ledger-heavy workloads; portability (standard containers)
- Cons: highest operational surface of the three; VPC/IAM/security-group complexity;
  fixed baseline cost even at zero traffic
- Cost shape: highest fixed (~$100-300/mo minimal real topology)
- RTO/RPO: RPO 5min (automated snapshots + WAL archive), RTO hours (snapshot restore + cutover)

### Option C — Single VPS (Hetzner/DigitalOcean) + self-managed Postgres
- Pros: cheapest fixed cost; full control
- Cons: YOU are the backup/HA/security operator; PITR is hand-built; single point of
  failure everything; fails the "boring reliability" bar for a financial ledger system
- Verdict: NOT recommended for a system holding real escrow money movement records

## Recommendation shape (not a decision)
For controlled pilot (phase 16): Option A — operational surface minimal while pilot
population is small; verify the RLS-over-pooled-connections correctness question FIRST
(synthetic harness already exists — runtime conformance scratch can run against Neon branch).
For scale or if the pooled-connection answer is adverse: Option B.
Option C excluded for financial-ledger duty.

## Verification-before-commitment requirements
1. Runtime conformance scratch + RLS isolation probes passing against the actual
   managed-postgres topology chosen (connection pooling included) — synthetic, before any real data
2. Backup-restore drill executed against the chosen topology with evidence packaged into canon
3. Secrets custody design (item 2 of pre-frame) decided before any production secret exists
4. MFA key-custody design (item 7, named production blocker) security-adjudicated before contractor-facing production

## RTO/RPO targets (draft for owner ratification)
- RPO: 5 minutes maximum data loss (WAL-archive PITR granularity)
- RTO: 4 hours maximum restoration time (restore-verify-cutover drill must demonstrate)
- Drill cadence: monthly restore drill minimum, evidence into canon

## What this record is NOT
Not a provisioning authorization. Not a vendor commitment. Not production activation.
