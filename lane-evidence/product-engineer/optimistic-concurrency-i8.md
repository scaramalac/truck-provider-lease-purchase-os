# Product Engineer lane evidence — I-8 admin optimistic concurrency

Date: 2026-12-16
Lane: product-engineer
Implementation commit: `ca6a76e` (`guard admin workflow mutations with optimistic row versions`)
Source finding: `lane-evidence/rob/q4-idempotency-concurrency-audit.md` I-8; CTO routing in the product-engineer mission file

## Scope landed

### Database optimistic-concurrency primitive

`db/migrations/0241_admin_row_version_optimistic_concurrency.sql` adds a positive-integer `row_version` column, a check constraint, and a before-update increment trigger to these 19 admin-owned tables:

- `performance_violations`
- `performance_load_offers`
- `performance_equipment_incidents`
- `performance_complaints`
- `performance_compliance_records`
- `performance_alert_rules`
- `performance_alert_events`
- `performance_coaching_plans`
- `performance_score_disputes`
- `performance_scorecard_policy_versions`
- `governance_controls`
- `corrective_actions`
- `kpi_alert_events`
- `workflow_instances`
- `supplemental_insurance_enrollments`
- `business_relocation_tasks`
- `financial_scenarios`
- `management_decisions`
- `conflict_of_interest_register`

The trigger is a small `before update` row trigger and only increments `NEW.row_version`; it does not add table scans, external calls, or security-definer behavior. Existing rows start at version 1, which is correct because the version epoch begins when this concurrency contract is introduced. Post-rebase migration-directory inspection confirmed `0241` is the next unused migration number after `0240` in the integration branch.

### Version-guarded admin mutations

The routed admin update class now validates an integer `expectedRowVersion` and includes `row_version` in the conditional `update` predicate. A zero-row outcome redirects or throws a stale/missing outcome rather than silently overwriting the newest row:

- performance operations: violation adjudication, load-offer outcome, equipment-incident adjudication, complaint resolution, and compliance-record review;
- performance analytics: alert-rule configuration and alert-event resolution state;
- performance workflow: coaching-plan state, dispute review state, and scorecard-policy transitions;
- governance/compliance: governance controls, corrective actions, workflow instances, KPI alert acknowledgement, and related-party financing/conflict controls;
- administration: management decision status/outcome updates;
- financial scenarios: approve, archive, and delete transitions.

The rendered server components now select `row_version` and submit it in hidden `expectedRowVersion` fields for the corresponding forms in:

- `app/(authenticated)/performance/operations/page.tsx`
- `app/(authenticated)/performance/analytics/page.tsx`
- `app/(authenticated)/performance/policy/page.tsx`
- `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx`
- `app/(authenticated)/compliance/page.tsx`
- `app/(authenticated)/operating-kpis/page.tsx`
- `app/(authenticated)/administration/decisions/page.tsx`

Performance-operations error redirects preserve the caller's anchored return path while replacing stale error parameters, so operators receive a visible stale/refresh outcome instead of a silent no-op.

### Additional legal-state predicates

Where the product state machine has a legal prior-state requirement, the update predicate includes both freshness and state:

- KPI alerts can be acknowledged only while `status='open'`; a fresh version does not permit re-acknowledgement.
- Scorecard-policy submission is allowed only from `draft`; approval only from `pending_management_approval`; rejection only from `draft` or `pending_management_approval`.
- Financial-scenario approval is allowed only from `active`; archive only from `active`/`approved`; delete only from `active`/`approved`/`archived`.
- Supplemental-insurance cancellation is terminal and may consume only `draft`, `insurer_counsel_licensing_review_required`, `approved_for_modeling`, or `active_synthetic` rows.
- Business-relocation marking is terminal: the only exposed transition is to `not_applicable`, and the predicate excludes rows already in that terminal state.

The supplemental/relocation actions intentionally use terminal-status predicates rather than form-supplied row versions because no legitimate non-terminal update is currently exposed. Once the first writer marks the terminal state, every concurrent writer fails the same predicate and cannot overwrite refund/notes/evidence fields. This is stronger for those one-way transitions than a fresh-version retry would be.

### Deliberate boundary for non-consequential or append-only writes

No pure display-metadata-only admin edit in the routed I-8 batch was left as an unconditional overwrite. Text fields such as resolution notes, final dispositions, corrective-action notes, decision rationale, and conflict-mitigation controls are evidentiary or workflow-significant, so they are version-guarded.

The explicit exceptions are:

1. `notifications.read_at` remains unversioned. It is a per-user read receipt, uses `read_at=coalesce(read_at,now())`, is recipient-scoped as well as organization-scoped, and concurrent writes converge to the same first-read state. It has no financial, legal, score, or workflow effect.
2. `performance_scorecard_policy_versions.config_hash` is updated internally immediately after a new draft row is inserted in the same creation transaction. It is not a user-supplied concurrent edit of an existing rendered row.
3. Creation/event actions (for example creating corrective actions, workflow instances, coaching plans, disputes, qualification-status events, and scenario versions) are append-oriented rather than stale overwrites of a rendered admin row. Financial-scenario save/new-version uses an organization+name advisory transaction lock plus a legal-status predicate when superseding the prior latest version; that is latest-version append semantics rather than a user editing a specific rendered row.
4. KPI snapshot recalculation is a batch recomputation action, not an update of one rendered admin row by `organization_id+id`.

## Regression evidence

Post-rebase focused double-submit/state regression suite:

```text
npx vitest run tests/unit/admin-optimistic-concurrency.test.ts
Test Files  1 passed (1)
Tests       6 passed (6)
Duration    8.97s
```

The six regression scenarios are:

1. corrective-action concurrent writes: exactly one fresh writer succeeds, the loser receives the stale outcome, the row version increments once, exactly one `corrective_action.status_updated` audit row exists, and a fresh retry can then succeed;
2. workflow-instance concurrent writes: exactly one side-effectful write succeeds, exactly one `workflow_status_updated` event and one `workflow.status_updated` audit row exist, and the row version increments once;
3. supplemental-insurance cancellation under concurrent refunds: exactly one cancellation wins, the loser receives `insurance-already-final-or-missing`, refund fields are not overwritten, and exactly one `supplemental_insurance.cancelled_modeling_only` audit row exists;
4. relocation terminal marking under concurrent checklist writes: exactly one `not_applicable` write wins and the loser receives `relocation-task-already-final-or-missing`;
5. financial-scenario approval serialization: the stale loser cannot approve, and a fresh-version retry cannot bypass the legal prior-state requirement after the row is already approved;
6. KPI alert acknowledgement remains open-only even when the submitted row version is fresh.

The tests create unique synthetic organization members, roles, sessions, and rows with random suffixes. They use direct concurrent server-action invocation rather than relying on browser dispatch because Next.js intentionally serializes actions per client; the race being guarded is multi-tab/multi-client/direct-post concurrency.

## Static and build validation

Post-rebase targeted lint:

```text
npx eslint lib/actions/performance-operations.ts lib/actions/performance-analytics.ts lib/actions/performance.ts lib/actions/governance.ts lib/actions/supplemental.ts lib/actions/financial-scenarios.ts lib/actions/decisions.ts tests/unit/admin-optimistic-concurrency.test.ts \
  app/(authenticated)/performance/operations/page.tsx app/(authenticated)/performance/analytics/page.tsx app/(authenticated)/performance/policy/page.tsx \
  app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx app/(authenticated)/compliance/page.tsx app/(authenticated)/operating-kpis/page.tsx \
  app/(authenticated)/administration/decisions/page.tsx
exit 0
```

Post-rebase TypeScript validation:

```text
NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit -p .tmp-tsconfig-i8.json
exit 0
```

`.tmp-tsconfig-i8.json` is a validation-only copy extending the repository `tsconfig.json`; its only semantic difference is exclusion of the untracked host artifact `node_modules.npm-partial/`. That artifact is not part of the repository but is otherwise matched by the repository's `**/*.ts` include on this host and appears to have caused the earlier TypeScript heap exhaustion. No source file was excluded. The temp config and tsbuildinfo were not committed.

Production build validation:

```text
npm run build
Next.js 16.5.1 (Turbopack)
Compiled successfully
Generating static pages 46/46
exit 0
```

The host-local `next.config.ts` overlay (`typescript.ignoreBuildErrors` and a machine-specific Turbopack root) was present while building and was deliberately not committed. Type validation was therefore performed independently with the `tsc` command above.

Post-rebase migration/static validation:

```text
npx vitest run tests/unit/migration-prokind-scan.test.ts
Test Files  1 passed (1)
Tests       3 passed (3)

npx vitest run tests/unit/database-foundation.test.ts -t 'has versioned migrations and critical foundation tables'
Test Files  1 passed (1)
Tests       1 passed | 41 skipped (42)
```

The local schema probe after applying the migration reported `tables=19` and `incomplete=[]`: every intended table has exactly one `row_version` column, one positive check constraint, and one row-version trigger. The migration file is LF-normalized as required by `.gitattributes`; `sha256sum db/migrations/0241_admin_row_version_optimistic_concurrency.sql` is `5c036de828f9e93fe1d0becce79440ed5f7768ffb983b0344368f067c3168f12`.

## Migration-runner and shared-database caveat

`npm run db:migrate` remains blocked on this shared validation host before reaching `0241` because several already-applied historical migrations are recorded in `schema_migrations` under a different byte hash lineage. That pre-existing governance mismatch was documented in the lifecycle evidence and is not caused by this migration.

For local validation, the idempotent `0241` SQL was applied manually with the migration-owner fixture lane, and the exact LF-byte SHA-256 above was inserted into `schema_migrations` for `0241_admin_row_version_optimistic_concurrency.sql`. A focused `database-foundation` migration-registration assertion passed after that registration. This is a local validation arrangement for the shared synthetic database, not a claim that the governed runner is healthy on this host.

A broad adjacent validation-guard rerun was also attempted after the rebase. `rob-validation-guards-hardening.test.ts` did not reach its assertions because the current shared seed state has no baseline `document_objects` or `governance_controls` rows for the first organization; its fixture setup failed before exercising the I-8 changes. Earlier, before the rebase and before that shared seed state changed, the adjacent command `npx vitest run tests/unit/rob-validation-guards-2.test.ts tests/unit/rob-validation-guards-hardening.test.ts tests/unit/migration-prokind-scan.test.ts` passed 3 files and 56 tests. The authoritative I-8 regression signal is the self-contained six-test suite above, which creates its own fixtures and passed after the rebase.

## Shared synthetic database mutation disclosure

The shared synthetic database contains these validation artifacts from this batch:

- the additive `row_version` columns, checks, triggers, and `increment_admin_row_version()` function from migration `0241`;
- the `schema_migrations` row for `0241_admin_row_version_optimistic_concurrency.sql` with SHA-256 `5c036de828f9e93fe1d0becce79440ed5f7768ffb983b0344368f067c3168f12`;
- synthetic users matching `synthetic.i8.%@example.invalid` and roles prefixed `i8_`;
- synthetic corrective actions titled `Synthetic I-8 corrective %`;
- synthetic workflow definitions/instances/events using `Synthetic I-8 workflow %` fixture labels;
- synthetic supplemental-insurance enrollments and cancellation audit rows for the I-8 cancellation race fixture;
- synthetic business-relocation tasks used for the terminal-marking race fixture;
- synthetic financial scenarios/events named with the I-8 scenario race suffix;
- synthetic KPI alert events used for open-only acknowledgement verification.

These rows use unique random suffixes and do not overwrite production-like or other-lane fixtures. No production data, real contractor data, real insurance/refund transaction, or external integration was used.

## Residual boundary

The optimistic contract is now enforced at the database-update predicate for the routed admin mutation class. It does not prevent an operator from intentionally reloading the fresh row and making a newer edit; that is correct product behavior. It also does not attempt to serialize independent rows or append-only event creation, because those writes do not overwrite the same state.
