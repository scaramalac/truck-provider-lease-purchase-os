# Phase 13 — environment promotion runbook (DRAFT, rehearsal procedure)
Status: DRAFT. Promotion machinery already machine-enforced in-chain; this is the cross-environment runbook.
Prepared: CTO seat, 2026-12-21, per phase13-kickoff-preframe item 3.

## What already exists (machine-enforced)
- Migration chain 0001-0248 linear, list-governed, repeatability-verified in CI on every validate run
- z-suffix legacy convention documented (exactly three: 0158z, 0181z, 0204z)
- Fresh-db full-chain application proven clean at certified merge commit
- Runtime role provisioning scripts (provision-runtime-roles.py, grant-runtime-access.sh)
- Backup/restore scripts + CI verification lane

## Promotion procedure (draft)
### dev → staging
1. Candidate commit passes CI validate (lint/typecheck/vitest/e2e/backup-restore/runtime-conformance)
2. Backup staging database (backup-database.sh), evidence artifact retained
3. Apply migrations in-chain on staging; verify migration ledger matches repo list exactly
4. Provision/verify runtime roles (check-runtime-role-topology, check-runtime-privileges)
5. Runtime conformance scratch: positive + negative-control sensitivity + cleanup-proven
6. Smoke: seed synthetic pilot population; settlement invariant probe (double-entry zero-unbalanced)
7. Rollback position: restore-database.sh from step-2 backup; rehearsed, timed, evidence packaged

### staging → production (FUTURE — no production authorized)
Same 7 steps plus: owner sign-off artifact, attorney-approved release note,
launch-gate G-checklist integration, break-glass access confirmed before cutover,
post-cutover invariant probes within 15 minutes.

## Invariants that must hold after every promotion
- Migration ledger linear, no gaps, no duplicates, z-suffix convention intact
- RLS positive+negative sensitivity proven on the target database (not assumed from CI)
- Settlement double-entry: zero unbalanced journal entries after smoke postings
- Runtime role privilege scan: zero excess grants vs topology spec

## Drill cadence (draft)
- dev→staging rehearsal: every integration train merge (train-1 evidence exists)
- staging→production: before pilot activation, then monthly; evidence into canon

## Verification-before-commitment
1. Full dev→staging rehearsal executed against a real staging topology once hosting decision lands
2. Rollback rehearsal timed and evidenced (RTO contribution measurement)
3. Runbook security-adjudicated (arman) before first production-adjacent use
