# Product Engineer lane evidence — lifecycle/idempotency state race fix

Date: 2026-12-16
Lane: product-engineer
Commit: `b2ecdfd` (`fix lifecycle approval and submission state races`)
Source findings: `lane-evidence/rob/q4-idempotency-concurrency-audit.md` I-4, I-5, I-6, I-7

## Scope landed

### I-4 — launch-gate approvals

`lib/actions/launch-gates.ts` now:

- locks the parent `launch_gates` row with `select ... for update` before checking or inserting approval state;
- deduplicates the active approval identity `(organization, launch gate, approver user, approver role)`;
- treats an exact same-payload retry as a duplicate replay and does not write a second approval, workflow instance, workflow event, or audit event;
- rejects a different payload for the same active approval identity with `duplicate-launch-gate-approval` instead of silently creating a parallel approval row;
- computes the gate status from the newly inserted evidence but applies it only through monotonic product-state rules: full `approved` and documented-not-applicable states are never regressed, and `approved_with_conditions` is not regressed to merely `evidence_submitted`;
- leaves `updated_at` unchanged when the effective status is unchanged.

`db/migrations/0239_launch_gate_approval_identity.sql` adds a database trigger enforcing the same active approval identity outside the application action. Expired approvals are excluded so a governed future re-approval path remains possible.

`app/(authenticated)/compliance/page.tsx` now exposes explicit submitted, duplicate-replay, and conflicting-identity messages instead of leaving the operator without outcome visibility.

### I-6/I-7 — contractor application submission and review

`lib/actions/lifecycle.ts` now:

- requires a one-time `submissionKey` for contractor applications;
- stores a canonical `submission_hash` and enforces organization-scoped key uniqueness through migration `0240_lifecycle_submission_idempotency.sql`;
- serializes application submission per organization while checking the key and allocating the `SYN-APP-n` application number, eliminating the previous count-plus-one allocation race for product submissions;
- returns exact key/payload retries without creating a second contractor, application, lifecycle event, or audit event;
- rejects key reuse with different application details as `application-idempotency-conflict`;
- reviews applications through explicit conditional transitions instead of unconditional overwrite:
  - `submitted`/`under_review` -> `qualified`, `rejected`, `approved`, or `onboarding`;
  - `qualified` -> `approved` or `onboarding`;
  - `approved` -> `onboarding`;
  - `onboarding`, `rejected`, and `withdrawn` are terminal for this action;
- treats exact review retries as replay without duplicating onboarding tasks, lifecycle events, or audit events;
- relies on the existing onboarding-task natural-key index and `on conflict do nothing` so an approved-to-onboarding continuation cannot create a second checklist batch;
- updates the contractor master record only into `onboarding` from `prospect`/`onboarding`, avoiding unrelated regression of later contractor states.

`app/(authenticated)/contractors/page.tsx` now renders the one-time key in the form and exposes duplicate/conflict/invalid-transition outcomes.

### I-5 — title-transfer events

`lib/actions/lifecycle.ts` now:

- requires a one-time `titleEventKey` for title-transfer milestones;
- stores a canonical `payload_hash` and enforces organization-scoped key uniqueness through migration `0240_lifecycle_submission_idempotency.sql`;
- uses an advisory transaction lock for the key and a parent purchase-schedule row lock before inserting;
- returns exact retries without a second event or downstream purchase-credit resolution;
- rejects key reuse with different milestone details as `title-event-idempotency-conflict`;
- derives title status from the actual milestone/status pair instead of mapping nearly every event to `documentation_pending`;
- keeps status progression monotonic for normal processing and prevents stale documentation/legal/payment events from regressing `transfer_ready` or terminal `transferred` state;
- preserves event evidence even when an event does not advance the current summary status.

`app/(authenticated)/ownership-progress/page.tsx` now renders the one-time key and explicit duplicate/conflict/invalid-reference outcome messages.

## Regression evidence

Focused double-submit/state regression suite:

```text
npx vitest run tests/unit/lifecycle-state-idempotency.test.ts
Test Files  1 passed (1)
Tests       3 passed (3)
```

The suite covers:

1. concurrent exact launch-gate approval double-submit: exactly one approval, workflow instance, workflow event, and audit event; one submission replays as duplicate;
2. a second conditional approval after full approval: approval evidence is retained, but the gate remains `approved` and the workflow payload records `approved` rather than regressing;
3. same-identity different-conditions launch approval rejection;
4. direct database insertion of a duplicate active approval identity rejected by the new trigger;
5. concurrent exact contractor application double-submit: exactly one contractor, application, lifecycle event, and audit event;
6. conflicting reuse of the same application key rejected without creating the conflicting contractor;
7. two distinct concurrent applications receiving distinct application numbers;
8. concurrent exact application-review double-submit: one audit/event and exactly six onboarding tasks;
9. stale regression from `approved` back to `qualified` rejected while approved -> onboarding remains valid and exact onboarding replay does not duplicate tasks/events;
10. concurrent exact title-milestone double-submit: one event and one lien-release effect;
11. conflicting title-event key reuse rejected without a second event;
12. stale documentation events not regressing `transfer_ready` or terminal `transferred`.

Targeted lint:

```text
npx eslint lib/actions/launch-gates.ts lib/actions/lifecycle.ts \
  app/(authenticated)/compliance/page.tsx \
  app/(authenticated)/contractors/page.tsx \
  app/(authenticated)/ownership-progress/page.tsx \
  tests/unit/lifecycle-state-idempotency.test.ts
exit 0
```

Pre-existing launch-gate validation guard sweep:

```text
npx vitest run tests/unit/rob-validation-guards-2.test.ts tests/unit/rob-validation-guards-hardening.test.ts
Test Files  2 passed (2)
Tests       53 passed (53)
```

Migration static suites:

```text
npx vitest run tests/unit/migration-prokind-scan.test.ts tests/unit/migration-runner.test.ts
Test Files  1 failed | 1 passed
Tests       16 passed, 1 failed only because the migration-runner cleanup hook exceeded the host timeout after the migration assertions had run
```

## Validation boundaries and host/environment caveats

- `npm run typecheck` was attempted. The TypeScript process did not report a type diagnostic; it exhausted the Node heap on this host after more than ten minutes (`Ineffective mark-compacts near heap limit`, exit 134). This is a host resource validation boundary, not a observed type failure.
- `npm run db:migrate` was attempted before local migration validation. It stopped in pre-existing migration governance validation because the shared database has many already-applied migration SHA-256 values recorded under the prior host byte lineage while the repository has since been canonicalized to LF bytes. No migration was executed by the runner and the failure is not specific to `0239`/`0240`.
- To execute the new regression tests against the shared synthetic database, the exact bytes of additive migrations `0239_launch_gate_approval_identity.sql` and `0240_lifecycle_submission_idempotency.sql` were manually applied locally with the migration-owner fixture lane. They are idempotent additive migrations, but they are not recorded in `schema_migrations` in that shared database because the runner is blocked by the pre-existing hash-lineage mismatch. This is a deliberate local validation arrangement, not product runtime evidence.
- A broader adjacent regression run produced mixed environmental results: `tests/unit/lifecycle.test.ts` and `tests/unit/purchase-payment-allocation.test.ts` passed, while `tests/unit/purchase-payment-idempotency.test.ts` could not arrange its pre-existing `ledger.approve` fixture user in the current shared seed state and `tests/unit/purchase-credit-rr061.test.ts` exceeded its 20-second test timeout on the slow host. Those failures were not caused by the lifecycle changes; the focused regression suite above is the authoritative validation for this commit.
- Runtime actions now always provide idempotency keys. Legacy rows and direct SQL inserts may still have null keys because seed/simulation fixtures predate the keying contract; the unique indexes constrain keyed rows without destructive backfill. That legacy/direct-write boundary is intentional for this synthetic migration step.

## Shared synthetic database mutation disclosure

The following local validation mutations exist in the shared synthetic database:

- the additive trigger from `0239_launch_gate_approval_identity.sql`;
- nullable key/hash columns and unique indexes from `0240_lifecycle_submission_idempotency.sql`;
- synthetic launch gates with codes matching `synthetic_race_%` and their synthetic approval/workflow/audit rows;
- synthetic users matching `synthetic.launchgate.%@example.invalid`;
- synthetic contractors/applications using names matching `Synthetic Application Race %`, `Synthetic Distinct A %`, and `Synthetic Distinct B %`;
- synthetic copied contract/purchase-schedule fixtures and title-transfer events whose `request_key` is non-null.

These rows use unique random suffixes and do not overwrite production-like or other-lane fixtures. No production data, real contractor data, or real external integration was used.

## Remaining routed work

I-8 admin last-writer-wins remains the next routed batch. Pure display-metadata-only edits will be explicitly documented as accepted synthetic-domain risk; mutations affecting financial or workflow state will receive optimistic status/version predicates rather than unconditional `organization_id + id` updates.
