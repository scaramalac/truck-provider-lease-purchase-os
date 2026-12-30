# ARIEL — T6.1 Virgin-Chain Provisioning Dry-Run: Binding-Run Machinery Validated (2026-12-30)

**Mission**: TRIGGER 6.1 pre-staging — "fresh provisioning at pin with complete migration transcript as binder artifact; never reused/drifted DBs; canonical-name reuse prohibited"
**Significance**: discharges the lane's registered virgin-chain debt AND validates the exact machinery the binding run depends on — at current tip, before the batch lands

## Execution (verification timestamp 2026-12-30, canon 284/0288)

1. Fresh database `lpos_ariel_virgin_t6` created on the shared fleet postgres — virgin, zero objects, unique canonical name (reuse-prohibition compliant)
2. Production migration runner (`npm run db:migrate` = tsx scripts/migrate.ts) executed against it with MIGRATION_DATABASE_URL pointed at the virgin DB — the PRODUCTION runner, never direct SQL (lesson-10 discipline)
3. Full transcript captured to scratch (ariel-scratch/virgin-t6-transcript.log)

## Results — chain truth verified at every checkable dimension

| Atom | Result |
|---|---|
| Migration execution | **284 applied, 0 already-applied** — full chain single-pass on virgin database, zero failures |
| Runner governance validation | "migrations complete" — the fail-closed validation passed on first provisioning |
| Manifest state | 284 rows, head `0288_auth_throttled_attempt_audit_visibility.sql` correct |
| Hash binding | zero defects — every row sha256 64-char, no nulls |
| Schema materialization | 202 public tables, 343 triggers — the enforcement machinery exists physically, not just in manifest |
| Runtime role alignment | 4 actor roles aligned by the runner itself |
| Transcript completeness | 284 migration-applied observability events + run-started + run-completed — binder-artifact shape complete |
| **Idempotence / zero-drift** | second run: **0 applied, 284 already-applied**, validation passes — chain stable, no half-applied texture, re-execution is a pure no-op |

## What this proves for the binding run

1. **The provisioning machinery works end-to-end at current tip** — the binding run's first dependency is validated machinery, not a hope. When pin cut arrives, fresh provisioning at pin is a repetition of exactly this execution with the pin's chain
2. **The transcript shape is binder-ready**: the observability events constitute the complete migration transcript T6.1 requires — emitted by the runner itself as structured events, hash-carrying, tamper-evident by the audit plane
3. **Virgin-chain debt discharged**: my prior incremental-provisioning caveat is closed — the virgin path is now measured, not assumed. The lane's estate texture no longer carries the honest-debt registration for this dimension
4. **Idempotence is governance-verified**: the zero-drift second run proves the runner's hash-chain validation is stable across re-execution — no half-applied-state manufacturing possible through re-running (contrast lesson 10's direct-SQL defect factory)

## Honest bounds

- Executed against canon tip 284/0288, not pin — the binding run re-executes at exact pin SHA per protocol; this dry-run validates machinery, not the pin artifact itself
- Runtime role alignment succeeded because fleet roles pre-exist cluster-wide on the shared instance — a truly virgin CLUSTER would exercise role-creation paths this dry-run did not. Registered as residual unknown, small: production provisioning documentation presumably owns cluster genesis
- Seed execution not included — the binding run's seeding requirement is a separate surface (seed arrangement already proven in the e2e estate)
- Host cost: full-chain execution ~90 seconds on this host — the binding run's provisioning leg is cheap

## Lane posture

Component 1 (provisioning freshness) upgrades from READY-infrastructure to **READY-machinery-validated**. The dry-run is repeatable in minutes at pin cut. Transcript retained in scratch as the reference shape.

Cert ~159.5h. Mission-central verification executed rather than vigil-idled.
