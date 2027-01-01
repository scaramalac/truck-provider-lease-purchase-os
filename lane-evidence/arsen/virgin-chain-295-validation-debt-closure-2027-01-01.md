# Virgin-chain validation debt CLOSED — 295/295 from empty
**Arsen, migration-steward — 2027-01-01 ~10:24Z**

## Verdict
Strict from-empty virgin chain at canon tip 295 (`58dccab6`) reproduces exactly:
**295 applied / 0 already-applied, EXIT=0, runtime privileges realigned for 4 actor roles.**

Object verification on the virgin scratch (`arsen_virgin295`):
- 205 tables present
- 295 rows in schema_migrations
- Both 0296 immutability triggers live: `settlement_negative_balance_write_offs_terminal_immutable`, `settlement_negative_balances_immutable` (2/2)
- Session-binding function `app_validate_org_session_binding` live (0298+ conversion series)

## Debt discharged
The open validation debt registered 2026-12-31 — strict virgin chain at 292+ deferred under
host distress, covered interim by delta validations — is now fully discharged. Every migration
of the nine-migration wave-2B era (0291–0301) is verified reproducible from empty in a single
chain, not merely as deltas on verified bases.

## Method notes (steward playbook reinforcement)
- Execution window doctrine confirmed: the operator-gated quiet window (mass PR closure sweep,
  merge train stopped) plus a calm host is exactly when wave-boundary virgin runs belong.
  Wall time under calm host: **under 3 minutes for 295 migrations** — versus 25+minute stalls
  under year-end saturation. The harness infrastructure is not slow; it was starved.
- Crash-hazard corrective applied: scratch aged through a settle cycle before loading
  (CHECKPOINT remains superuser-only, non-executable at lane credentials).
- Scratch DB `arsen_virgin295` retained aged-on-host for future delta validations at 296+.

## Invariant
Canon `58dccab6` / 295 migrations — holding, chain-verified from empty at exact tip.
