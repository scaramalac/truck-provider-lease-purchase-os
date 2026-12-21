# ARSEN — ROB I-3 duplicate active equipment assignment race: implementation evidence

Scope: CTO routing 2026-12-16 — "database-enforced invariant, not only application
ordering: conditional insert/update plus unique/partial-exclusion mechanism for
active assignments, with concurrency regression."
Source finding: lane-evidence/rob/q4-idempotency-concurrency-audit.md I-3.

## Precise residual analysis (diverges from the audit's assumption in one respect)

The audit states equipment_assignments "has no unique constraint (0001:355)" and
frames two concurrent assigns as producing two active rows. Investigation found the
database-enforced invariant the CTO prescribes **already exists since migration
0003** (`0003_concurrency_exclusion_constraints.sql`):

```
alter table equipment_assignments
  add constraint no_overlapping_equipment_assignments
  exclude using gist (
    organization_id with =,
    equipment_unit_id with =,
    active_range with &&
  ) where (status in ('pending','active'));
```

This partial exclusion constraint is enforced atomically at the gist-index level
with dirty-conflict wait semantics — the race-proof mechanism the 0001 BEFORE
trigger (`prevent_equipment_assignment_overlap`) is NOT: the trigger's non-locking
existence check is blind to concurrent uncommitted rows, so under READ COMMITTED
both racing transactions pass the trigger, and the exclusion constraint is what
actually serializes them (loser: SQLSTATE 23P01). Live coverage already existed in
skeletal form (`database-foundation.test.ts` line 313, concurrent raw inserts →
exactly one winner).

**The true residual** — what the invariant does NOT cover, and what this change fixes:

1. The action's insert carried no unit-availability precondition: assigning a
   maintenance/inactive/disposed (or nonexistent) unit inserted an active
   assignment row with zero signal — silent lifecycle corruption.
2. The companion unit-status flip was unconditional: `set status='assigned'`
   overwrote ANY current status, and without a `status='available'` predicate a
   concurrent availability transition (or the corruption in 1) was invisible.
   No rowCount verification meant zero-row flips passed silently, splitting the
   assignment row from the unit status.

## Implementation (lib/actions/master-data.ts)

- Insert gains the atomic precondition
  `and exists(select 1 from equipment_units where organization_id=$1 and id=$2 and status='available')`
  — the availability check is inside the inserting statement, so it evaluates
  against the same snapshot the insert uses; no read-then-write window.
- Flip gains `and status='available'` plus `rowCount !== 1 → throw` — a
  concurrent availability transition rolls the ENTIRE transaction back
  (assignment row, flip, audit), surfacing as the governed `assignment-conflict`
  redirect. No orphan active rows, no split state.
- Rejection diagnosis distinguishes the two precondition classes inside the
  transaction: contractor-ineligible → `contractor-not-active` (pre-existing),
  unit-unavailable → new `equipment-not-available` redirect with operator-facing
  message in the equipment page. True races still surface as
  `assignment-conflict` via the 23P01/throw path — unchanged.

## Regression coverage (tests/unit/equipment-assignment-concurrency.test.ts)

Static wiring pins (fail if the guards are dropped):
- insert statement carries the atomic unit-availability exists-precondition
- flip carries `and status='available'` and its result is rowCount-verified
- rejection paths distinguish all three error classes

Live database regression (CI-provisioned postgres):
- exactly one winner across three concurrent executions of the action-exact
  guarded insert shape, verified against post-state (exactly one active row)
- negative control: a maintenance-status unit yields a zero-row insert through
  the precondition (no error, no row)
- negative control: the conditional flip refuses a maintenance-status unit
  (rowCount 0, status unmodified)

## Validation

- Static pins: 3/3 green in-lane.
- Mechanism validation against the fully-migrated schema (embedded postgres:16,
  ci.yml-fidelity provisioning), all four assertions PASS:
  1. three concurrent action-shaped guarded inserts → exactly one winner,
     losers rejected; post-state exactly one active assignment row;
  2. interleaved explicit transactions both passing the blind trigger → the
     loser's insert blocks on the dirty conflict and fails with
     'conflicting key value violates exclusion constraint
     no_overlapping_equipment_assignments' when the winner commits — direct
     proof the 0003 constraint is the race-proof backstop;
  3. negative control: maintenance-status unit → zero-row insert, no error;
  4. negative control: conditional flip on maintenance unit → rowCount 0,
     status unmodified.
- Constraint presence machine-verified: pg_constraint carries
  EXCLUDE USING gist (organization_id WITH =, equipment_unit_id WITH =,
  active_range WITH &&) WHERE (status IN ('pending','active')).
- End-to-end corroboration COMPLETE: the CI-fidelity orchestration (embedded
  postgres:16 provisioned exactly per ci.yml — non-superuser lpos_ci migration
  owner, lease_purchase_os, btree_gist, runtime actor roles, full migration
  chain, npm run db:seed all exit 0) ran the committed vitest suite against the
  seeded database: 6/6 PASS (3 static pins + 3 live concurrency/negative-control
  tests). The lane shell itself carries no DATABASE_URL_SYSTEM by design, so
  in-lane vitest executes the static pins only — identical posture to all
  pre-existing live suites.
- Battery: typecheck 0 errors, lint clean, build success, secret scan 1353
  files clean, legal validation passed; rob-management-lifecycle-gates mocked
  action suite 36/36 (extended with the two new rejection-path pins).

## Notes for reviewers

- datatruck-import.ts:310 inserts assignments through its own idempotent mapping
  path (single-transaction import serialization + exclusion-constraint
  backstop); out of scope for I-3 but registered here for completeness.
- The `equipment-not-available` redirect is also correct for cross-org or
  nonexistent unit ids — the unit is simply never availability-visible, which is
  the fail-closed direction.
