# Tip verification — b2febe9 (range 2a99a52..b2febe9)

Lane: rob (verification). Date: 2026-12-16. Worktree: _wt-3eb12f9 @ b2febe9.

## Verdict: FAIL-CLOSED — 5 violations, ready=false (registration debt on new spec)

## Results

- **Gate-C scan**: 5 violations, byte_identical, ready=false, 386 files,
  registry 336, controls pass, payload
  `0bd621037323d0f15684ce6497ca5d7cd2d0e6e02a067a7658ba4f22cb767bb7`.
  All 5 = unregistered migrationFixtureDb accesses in the new
  `lifecycle-state-idempotency.test.ts` (inserts to roles/role_permissions/
  users/auth_sessions at :39-51 + fixture callback at :80) — same new-spec
  registration-debt class as prior rounds; needs scan-337+ entries.
- **tsc**: PASS.
- **Specs**: lifecycle-state-idempotency 5/5; performance-pipeline 13/13
  after correct reseed (see seed note).
- **Migrations**: 0239 + 0240 applied clean on PG16 —
  `launch_gate_approval_identity` trigger + both unique key indexes live.

## b2ecdfd — Q4-pattern remediation verified deeply

0239 trigger: `for update` on parent launch_gates row serializes raced
approver inserts (second racer waits then sees committed row — correct,
NOT the blind-trigger class); conflict scope = same org+gate+approver+role,
active+unexpired only → expired approvals reusable for governed re-approval.
DB-enforced — direct SQL blocked too.

0240: canonical key+payload-hash idempotency (org-scoped unique partial
indexes, format-constrained columns) on contractor_applications +
title_transfer_events.

Action side: per-org `pg_advisory_xact_lock` serializes submit path;
same-key+same-hash → duplicate replay, same-key+different-hash → conflict
error; `for update` + explicit allowedTransitions state machine + status-
pinned UPDATE (optimistic) + exact-retry no-op; launch-gate statuses
monotonic (approved/not_applicable terminal; approved_with_conditions
doesn't regress); updated_at only bumps on real change.

## Seed-quality fixes (data-analyst findings)

`a8195dc`/`f30b835`/`34f7340`: deterministic hash-derived variance replaces
degenerate constant rates (bounded via clamp); freight economics diversified.
Spec now asserts variance properties (distinct_rates>=5, load volume,
mileage/rpm bounds). **Note**: value-level assertions needed a fixture
reset — `on conflict do nothing` keeps stale rows; I truncated the
performance/fixture tables (synthetic DB) and reseeded fully → 107K metric
results, 338 journals. File under environment mechanics: seed value-changes
require fixture resets, not just re-runs.

## Open ledger

1. Q3 export-allowlist regex gap.
2. carve-out gap: 3 uncarved test-read docs.
3. 5 outstanding scan-337+ registrations (lifecycle-state-idempotency).
4. scrub-scan perf; gzip-scrub advisory.
5. env-wall-clock margins.
