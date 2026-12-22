# Phase 13 — observability inventory + alert catalog (DRAFT, paper only)
Status: DRAFT. No production monitoring exists; this inventories what the system already emits and what a production alert catalog would need.
Prepared: CTO seat, 2026-12-22, per phase13-kickoff-preframe item 4.

## What the system already emits (inventory)
1. x-request-id correlation threading on export/download routes (14 routes, train-2 payload) — the traceability spine exists
2. Structured audit chain: append-only audit events with hash anchoring (legal lifecycle, financial mutations, signature events)
3. Settlement journal: double-entry invariant machine-checkable at any moment (probe exists, gate-verified)
4. Runtime conformance scratch: positive+negative RLS sensitivity probe (CI-executed)
5. check-operational-readiness.py: operational readiness gate machine
6. Backup-restore verification: drill evidence machinery

## Gaps for production observability (draft)
1. Health-check endpoints: /api/health liveness vs readiness separation — readiness must probe database connectivity + migration-chain currency, NOT just process-up
2. Structured logging convention: request-scoped log lines keyed by x-request-id; currently console-level, needs severity taxonomy (operational vs security vs financial)
3. Alert catalog (synthetic draft):
   - CRITICAL: unbalanced journal entry detected (any, ever) — financial integrity
   - CRITICAL: RLS negative-control sensitivity loss — tenant isolation
   - CRITICAL: audit chain hash continuity break — evidence integrity
   - HIGH: migration ledger drift (chain position mismatch vs repo list)
   - HIGH: backup age exceeding RPO target (5min draft)
   - MEDIUM: export route latency regression beyond performance envelope
   - MEDIUM: webhook delivery failure streak (e-signature provider)
4. Dashboards runbook: which existing admin surfaces serve operations vs which need a dedicated operations view (decision: prefer extending existing admin console projection over new surface)

## Design positions
- Observability must never weaken the audit posture: no sensitive values in logs, ever — ids and counts only
- Alert delivery channel undecided (owner decision downstream — pager vendor is a cost decision); catalog is channel-neutral
- Every alert in the catalog must have a synthetic trigger rehearsal — alerts that have never fired in test are decoration

## Verification-before-commitment
1. Readiness endpoint probe coverage verified in scratch (db down, migration drift, role topology broken)
2. Each CRITICAL alert synthetic-triggered once with evidence in canon before pilot
3. Log hygiene scan: automated credential-shaped-material scan over emitted log surface (extends existing evidence-scan machinery)
