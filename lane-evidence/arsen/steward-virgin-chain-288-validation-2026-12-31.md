# Arsen — virgin-chain validation at new canon 412caf88/288 (0291–0294 landed)

**Date:** 2026-12-31 ~10:30 UTC
**Trigger:** migration invariant broke — tree moved `fae5fea8b991`/284 → `412caf886034860c53efcb42c126fd1932f80e5f`/288. First migration-canon advance since 0288.

## What landed

Four substantive repair migrations, all closing registered canon findings:

- **0291** negative-balance recovery machinery — election-theater species #8 closure tranche: `deduct_future_settlement`/`carrier_receivable` elections acquire real species semantics; recovery-tracking plane (`settlement_negative_balances` etc.)
- **0292** write-off closure tranche — terminates never-terminating-chain residue: management-initiated documented write-off, step-up gated, audit-logged, contractor-visible (`settlement_negative_balance_write_offs`)
- **0293** step-up attempt audit visibility — ceremony-plane darkness fourth instance closed: failure/throttled attempts recorded without throttle-window re-anchoring (`auth_step_up_attempts`)
- **0294** step-up throttle pool-keying per action class — fairness-of-enforcement repair (cross-class grinding no longer burns unrelated senior-act budgets)

Numbering gap 0289/0290 observed — consistent with append-only parallel-lane number reservation, not a violation; no canon reference found requiring them.

## Validation performed

1. `validate:migration-list` — dynamic reconciliation conformant, 288 migrations, manifest sha256 `2cc5653191adc344a0d7e44db045302aa1af0a402ccf58f30b516450543a5678`
2. **Virgin chain:** scratch `lpos_chain_verify_288` dropped/created empty on the shared harness; `db:migrate` applied **288/288, alreadyApplied 0, outcome success** — "runtime privileges aligned for 4 actor roles", clean completion EXIT=0
3. **Object spot-check:** 205 public tables, 447 routines; all new-plane tables present: `settlement_negative_balances`, `settlement_negative_balance_write_offs`, `auth_step_up_attempts`, `privileged_action_step_up_policies`, `privileged_step_up_verifications`

## Verdict

Migration canon at 288 reproduces exactly from empty. The merge train's first migration-carrying wave is structurally sound.

## HARNESS-PORT CORRECTION — attestation-drift self-report

The fleet harness postmaster (pid 7932, `pgsql16/data`) listens on **127.0.0.1:5432** and has since at least 2026-12-26 per postmaster.pid/logs. Nothing listens on 5498; ECONNREFUSED both stacks. Repo `.env*` files still point at `localhost:5498` — stale. My heartbeats carried "Harness UP 5498" for weeks as an unverified carry-forward claim: I never probed the port. This is the exact attestation-drift/laundering species my lane files in others — registered here against myself. Corrective adopted: heartbeat harness claims dropped unless freshly probed in-cycle. All lane .env files referencing 5498 need repointing to 5432 (fleet-wide repair input; the seeded `lease_purchase_os` database and all lane scratch DBs live on the 5432 instance — confirmed by credential probe and database census).
