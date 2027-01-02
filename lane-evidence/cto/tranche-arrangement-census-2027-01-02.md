# Arrangement-genus pre-census — session-binding tranche

Lane output date: 2027-01-02  
Scope baseline: canon tip `494f14383` / migrations through `0319` as described in `/home/ubuntu/auditprobe-wt/lane-evidence/cto/audit-direct-write-probe-2027-01-02.md`. This is evidence only: no git operations, no migrations, no tests, no registry edits.

## Executive counts

Byte-exact direct `insert`/`update` implementation sites inventoried: **59**.

Primary classification (exclusive count; shared implementation sites are annotated where they have multiple caller shapes):

| class | meaning used here | sites |
|---|---|---:|
| (a) arrangement-adapt needed | a positive management/contractor runtime-lane write is exercised without a real `auth_sessions` binding, or a fixture helper creates that shape | **9** |
| (b) already session-bound | genuine runtime-lane production/test path already carries or production necessarily carries a real session binding | **8** |
| (c) unaffected/negative/system arrangement | migration-owner/system-arm arrangement, deliberate denial probe, append-only negative probe, or otherwise no positive unbound runtime write | **36** |
| (d) seed-path birth needing registration | target-table birth is reached from `scripts/seed.ts` through the persistence library and must be represented in registration review | **6** |

Adaptation-tail budget by pre-existing suite: **12 suites**, approximately **35 positive write executions/call sites** before central-helper reuse is taken into account. The actual edit surface is much smaller: four arrangement locations (`ancillary-consent-test-helper.ts`, `fact-fixture.ts`, `approval-plane-oracle-narrowing.test.ts`, `legal-management-rls.test.ts`) cover most of it.

| suite | affected arrangement texture | approximate positive writes/calls |
|---|---|---:|
| `tests/unit/ancillary-accounting-lifecycle.test.ts` | contractor-portal branch of `createAncillaryConsentFixture` | 2 |
| `tests/unit/ancillary-charge-permission-boundary.test.ts` | same helper | 1 |
| `tests/unit/ancillary-consent-reconciliation-action.test.ts` | same helper | 1 |
| `tests/unit/ancillary-database-controls.test.ts` | same helper; 12 default/contractor-branch invocations, while 2 explicit `management_intake` invocations stay on the passed system/fixture lane | 12 |
| `tests/unit/ancillary-settlement-cycle.test.ts` | same helper | 5 |
| `tests/unit/contractor-portal-boundary.test.ts` | same helper | 1 |
| `tests/unit/correction-action-permission-boundary.test.ts` | same helper | 1 |
| `tests/unit/transition-guard-b2.test.ts` | same helper | 1 |
| `tests/unit/c1-applicability-probes.test.ts` | `createFactFixture` active-service direct consent | 1 |
| `tests/unit/legal-fact-derivation.test.ts` | `createFactFixture`; active + pending services each mint direct consent | 2 |
| `tests/unit/approval-plane-oracle-narrowing.test.ts` | management-lane approval trigger-chain continuity probe | 1 |
| `tests/unit/legal-management-rls.test.ts` | positive management-lane legal/signing operations without session binding; 7 executions across 6 shared write implementation sites | 7 |

## Method and boundary decisions

1. I read the execution probe first. The decisive proven genus is exactly: direct `legal_workflow_events` and `approval_events` writes accept victim organization/user because the policies/trigger read mutable GUCs; `privileged_step_up_verifications` has the sibling mutable read exposure. I also read `0307_audit_events_session_binding.sql` and `0308_step_up_attempts_session_binding.sql`; the texture to copy is positive system arm first, then session-derived comparisons through `public.app_session_bound_organization_id()` / `public.app_session_bound_user_id()`, never caller-asserted org/user GUCs.
2. `withDbContext` (`lib/db.ts:49-78`) derives `app.session_token_hash` for management/contractor lanes through the real cookie-token derivation unless `sessionTokenHash` is explicitly supplied. Therefore a test can set `organizationId`/`userId` GUCs and still be unbound post-tranche if it never arranges an `auth_sessions` row.
3. `migrationFixtureDb` executes through `withDbContext({ actorType: 'system' })` on the migration-owner connection (`scripts/fixture-db.ts`), and the target tables are forced-RLS with a system arm. Direct arrangement rows on that lane remain unaffected by request-lane session narrowing. That is not a weakening argument; it is why many fixture inserts do **not** need adaptation.
4. I counted byte-exact SQL write implementation sites, not every downstream invocation. Where a write implementation is shared, the table below says so. Counting invocation tails separately avoids pretending one helper line is dozens of independent SQL sites.
5. There are **no** `scripts/*simulation*` files in this tree (`find scripts -iname '*simulation*'` returned none). `scripts/seed.ts` itself has no byte-exact `insert into`/`update` of the eight target tables; its relevant births are indirect through `syncLegalWorkflowChecklist` at `scripts/seed.ts:1085`.
6. During the census, other tranche lanes began adding files in this shared worktree (notably `tests/unit/approval-events-session-binding.test.ts`, `tests/unit/stepup-evidence-binding.test.ts`, and migration `0320...`). Those were not part of the pre-existing canon estate and are deliberately excluded from this pre-census.

## Direct writes in `tests/` — byte-exact inventory

Abbreviations: `MFD` = migration-owner fixture connection (`migrationFixtureDb`, system actor context); `SYS` = runtime system lane; `MGMT`/`CONTR` = runtime management/contractor lane. “Session?” means the exact positive write path has a matching real `auth_sessions` binding.

### `privileged_step_up_verifications` — 19 direct arrangement/probe sites

| site | op | lane/context | session? | class | note |
|---|---|---|---|---|---|
| `tests/e2e/step-up-arrangement.ts:13` | insert | MFD arrangement | n/a | (c) | system-only write policy; comment at lines 6-10 explicitly says migration-owner arrangement |
| `tests/unit/admin-users-cut-conformance.test.ts:108` | insert | MFD arrangement inside `createActor` | auth session also arranged at `:112-115` | (c) | write itself is system-arm arrangement |
| `tests/unit/ancillary-settlement-cycle.test.ts:182` | insert | MFD arrangement | sessions arranged elsewhere by suite harness | (c) | system-arm arrangement |
| `tests/unit/auditor-adversarial-write-denial.test.ts:63` | insert | MGMT deliberate forgery/denial probe | no | (c) | negative probe expects permission/RLS refusal; no adaptation desired |
| `tests/unit/forproj-forfeiture-projection.test.ts:47` | insert | MFD arrangement | auth session arranged at `:51-54` | (c) | system-arm arrangement |
| `tests/unit/helpers.ts:112` | insert | caller-supplied fixture lane; documented migration-owner use | n/a | (c) | `recordStepUpFixture` arrangement primitive, not runtime evidence production |
| `tests/unit/negative-balance-recovery-db.test.ts:115` | insert | MFD arrangement | suite has 0307 session harness | (c) | system-arm arrangement |
| `tests/unit/privileged-step-up-mfa.test.ts:63` | insert | MFD arrangement | n/a | (c) | freshness-positive fixture |
| `tests/unit/privileged-step-up-mfa.test.ts:92` | insert | MFD arrangement | n/a | (c) | stale-boundary fixture |
| `tests/unit/privileged-step-up-mfa.test.ts:106` | insert | MFD arrangement | n/a | (c) | fresh-boundary fixture |
| `tests/unit/privileged-step-up-mfa.test.ts:123` | insert | MFD arrangement | n/a | (c) | append-only shape fixture |
| `tests/unit/privileged-step-up-mfa.test.ts:136` | update | SYS deliberate mutation denial | n/a | (c) | negative append-only/privilege probe |
| `tests/unit/purchase-credit-rr061.test.ts:46` | insert | MFD arrangement | auth session arranged at `:51-54` | (c) | system-arm arrangement |
| `tests/unit/settlement-floor-lifecycle-actions.test.ts:129` | insert | MFD arrangement | sessions arranged/registered by suite | (c) | system-arm arrangement |
| `tests/unit/settlement-floor-lifecycle-actions.test.ts:971` | insert | MFD arrangement | actor session registration at `:968` | (c) | system-arm arrangement |
| `tests/unit/settlement-floor-lifecycle-actions.test.ts:1010` | insert | MFD arrangement | actor session registration at `:1007` | (c) | system-arm arrangement |
| `tests/unit/settlement-permission-boundary.test.ts:51` | insert | SYS arrangement inside fixture construction | auth session arranged at `:46-49` | (c) | system-arm arrangement |
| `tests/unit/settlement-reconciliation-approval.test.ts:53` | insert | MFD arrangement | `arrangeAndActivateActorSession` at `:59` | (c) | system-arm arrangement |
| `tests/unit/settlement-tractor-payment-linkage.test.ts:48` | insert | MFD arrangement | auth session arranged at `:52-55` | (c) | system-arm arrangement |

No positive runtime-lane `privileged_step_up_verifications` write needs session adaptation. The table’s write `WITH CHECK` is already system-only; the tranche-C read repair does not widen that write plane. Genuine ceremony writes are governed-path writes, not these fixture inserts.

### `approval_events` / `evidence_references` — 18 direct test SQL sites

| site | table/op | lane/context | session? | class | note |
|---|---|---|---|---|---|
| `tests/unit/ancillary-consent-test-helper.ts:22` | `evidence_references` insert | dual-shape helper: custodial branch uses caller fixture/system lane; default branch re-enters CONTR runtime at `:38-42` | **no for contractor branch** | **(a)** | central adaptation point; consumed by 8 suites, about 24 default/contractor-branch invocations |
| `tests/unit/approval-plane-oracle-narrowing.test.ts:74` | `approval_events` insert | MGMT direct continuity probe at `:71-82` | **no** | **(a)** | post-binding RLS refusal would make the trigger-chain continuity measurement vacuous even though the broad negative assertion might still pass |
| `tests/unit/decision-reason-egress.test.ts:68` | `evidence_references` insert | MFD arrangement | n/a | (c) | system-arm arrangement |
| `tests/unit/decision-reason-egress.test.ts:86` | `approval_events` insert prepared | MFD arrangement | n/a | (c) | system-arm arrangement |
| `tests/unit/decision-reason-egress.test.ts:91` | `approval_events` insert reviewed | MFD arrangement | n/a | (c) | system-arm arrangement |
| `tests/unit/decision-reason-egress.test.ts:98` | `approval_events` insert terminal | MFD arrangement | n/a | (c) | system-arm arrangement |
| `tests/unit/decision-reason-egress.test.ts:108` | `approval_events` insert nonterminal | MFD arrangement | n/a | (c) | system-arm arrangement |
| `tests/unit/evidence-approval-primitives.test.ts:161` | `evidence_references` update | SYS deliberate immutability probe | n/a | (c) | negative probe |
| `tests/unit/evidence-approval-primitives.test.ts:165` | `evidence_references` insert | SYS validation-negative probe | n/a | (c) | expects contractor-lineage validation refusal |
| `tests/unit/evidence-approval-primitives.test.ts:170` | `evidence_references` insert | SYS validation-negative probe | n/a | (c) | expects filing-period validation refusal |
| `tests/unit/evidence-approval-primitives.test.ts:221` | `approval_events` update | SYS deliberate immutability probe | n/a | (c) | negative probe |
| `tests/unit/evidence-approval-primitives.test.ts:317` | `approval_events` insert | SYS circular-proof negative probe | n/a | (c) | expects validation refusal |
| `tests/unit/evidence-approval-primitives.test.ts:403` | `evidence_references` insert | CONTR cross-contractor negative probe | yes, victim-context session arranged before probe | (c) | deliberate refusal; session already arranged, but no positive adaptation |
| `tests/unit/fact-fixture.ts:75` | `evidence_references` insert | CONTR positive direct consent fixture at `:72-79` | **no** | **(a)** | consumed by `c1-applicability-probes` and `legal-fact-derivation` |
| `tests/unit/real005-egress-session-binding-atoms.test.ts:70` | `evidence_references` insert | MFD arrangement | contractor egress session arranged separately | (c) | system-arm arrangement |
| `tests/unit/real005-egress-session-binding-atoms.test.ts:81` | `approval_events` insert prepared | MFD arrangement | n/a | (c) | system-arm arrangement |
| `tests/unit/real005-egress-session-binding-atoms.test.ts:86` | `approval_events` insert reviewed | MFD arrangement | n/a | (c) | system-arm arrangement |
| `tests/unit/real005-egress-session-binding-atoms.test.ts:91` | `approval_events` insert approved | MFD arrangement | n/a | (c) | system-arm arrangement |

### `legal_workflow_events` — 2 direct test SQL sites

| site | op | lane/context | session? | class | note |
|---|---|---|---|---|---|
| `tests/unit/legal-workflow-persistence.test.ts:169` | update | SYS deliberate append-only probe | n/a | (c) | expects update refusal |
| `tests/unit/legal-workflow-rls.test.ts:66` | insert | CONTR deliberate direct-write denial | no | (c) | negative probe; refusal remains correct |

No direct test SQL writes to `legal_workflow_instances`, `legal_workflow_stage_instances`, `legal_workflow_definitions`, or `legal_workflow_versions` were found. Those births occur through the shared persistence implementation catalogued below.

## Direct writes in `lib/actions/` — byte-exact inventory

Only `lib/actions/legal-workflow.ts` contains direct target-table SQL writes. `lib/actions/settlements.ts` and `lib/actions/ancillary.ts` contain target-table SELECTs and invoke the direct TypeScript primitive `recordEvidenceReference`/`recordApprovalEvent`; they do not themselves byte-contain target-table `insert`/`update` SQL.

| site | table/op | lane/context | session? | class | note |
|---|---|---|---|---|---|
| `lib/actions/legal-workflow.ts:47` | `legal_workflow_events` insert | MGMT server action `recalculateLegalWorkflowAction` | production yes | (b) | direct lane write; actor row uses `context.session.userId` and correct cookie-derived binding exists in genuine requests |
| `lib/actions/legal-workflow.ts:186` | `legal_workflow_events` insert | MGMT server action presentation approval | production yes | (b) | direct lane write; current unit suite uses mock DB, so no live arrangement break measured |
| `lib/actions/legal-workflow.ts:276` | `legal_workflow_events` insert | MGMT server action signing readiness | production yes | (b) | direct lane write; current unit suites are mocked/source-level |

Important texture note: `recalculateLegalWorkflowAction` enters `withDbContext` at `lib/actions/legal-workflow.ts:33` without explicitly passing `userId`, but post-0307 session binding does not depend on the mutable user GUC; it depends on the cookie-derived session token hash. That is exactly the texture the tranche requires.

## Shared write implementations required to make the inventory complete

These are direct lane writes, not SECURITY DEFINER mediation. `recordEvidenceReference` and `recordApprovalEvent` are TypeScript helpers whose SQL executes on the caller’s `PoolClient`; likewise the legal workflow libraries write through the caller’s client.

| site | table/op | lane/caller shape | session posture | class | note |
|---|---|---|---|---|---|
| `lib/evidence/approval-primitives.ts:73` | `evidence_references` insert | caller lane: MGMT/CONTR in production, SYS/MFD in many fixtures | positive runtime callers in adapted suites already arrange sessions | (b) | central direct write; not definer-mediated |
| `lib/evidence/approval-primitives.ts:139` | `approval_events` insert | caller lane: MGMT production, SYS/MFD fixtures | positive runtime callers in adapted action/primitive suites already arrange sessions | (b) | central direct write; not definer-mediated |
| `lib/contracts/generation.ts:363` | `legal_workflow_events` insert | generation caller lane; row actor type is `'system'` even when `actor_user_id` is populated | genuine production lane session-bound; fixture/system paths unaffected | (b) | no arrangement-adapt suite found |
| `lib/legal-workflow/persistence.ts:23` | `legal_workflow_definitions` insert/upsert | seed birth via `scripts/seed.ts:1085`; also production checklist path | seed is MFD/system | **(d)** | seed-path birth requires registration review; production runtime path is session-bound |
| `lib/legal-workflow/persistence.ts:44` | `legal_workflow_versions` insert | same | seed MFD/system | **(d)** | seed-path birth |
| `lib/legal-workflow/persistence.ts:53` | `legal_workflow_definitions` update current version | same | seed MFD/system | **(d)** | seed-path birth |
| `lib/legal-workflow/persistence.ts:145` | `legal_workflow_instances` insert/upsert | same | seed MFD/system | **(d)** | seed-path birth |
| `lib/legal-workflow/persistence.ts:156` | `legal_workflow_stage_instances` insert | same | seed MFD/system | **(d)** | seed-path birth |
| `lib/legal-workflow/persistence.ts:203` | `legal_workflow_events` insert `checklist_resolved` | same; row `actor_type='system'` | seed MFD/system | **(d)** | seed-path birth; system-actor event shape must remain lawful |
| `lib/legal-workflow/persistence.ts:227` | `legal_workflow_events` insert `authoritative_fact_sources_incomplete` | production authoritative-facts path; row `actor_type='system'` | production session-bound; system-lane tests unaffected | (b) | not directly invoked by seed’s plain `syncLegalWorkflowChecklist` call |
| `lib/legal-workflow/lifecycle-operations.ts:55` | `legal_workflow_events` insert envelope terminal | MGMT/CONTR depending caller; MGMT positive in `legal-management-rls` | **no in that suite** | **(a)** | shared implementation; system-lane lifecycle tests remain unaffected |
| `lib/legal-workflow/lifecycle-operations.ts:192` | `legal_workflow_events` insert manual received | MGMT positive in `legal-management-rls` | **no in that suite** | **(a)** | actor type/user are management attribution |
| `lib/legal-workflow/lifecycle-operations.ts:243` | `legal_workflow_events` insert manual verified | MGMT positive in `legal-management-rls` | **no in that suite** | **(a)** | actor type/user are management attribution |
| `lib/legal-workflow/signature-service.ts:59` | `legal_workflow_events` insert consent recorded | CONTR production/ceremony path; many fixtures use SYS | contractor ceremony suites already arrange real sessions/token hashes | (b) | no actor-user column in this row shape |
| `lib/legal-workflow/signature-service.ts:221` | `legal_workflow_events` insert envelope created | MGMT positive in `legal-management-rls`; SYS elsewhere | **no in that suite** | **(a)** | row actor type `'management'`, `actor_user_id=input.createdBy ?? null` |
| `lib/legal-workflow/signature-service.ts:283` | `legal_workflow_events` insert package intent | MGMT positive in `legal-management-rls`; SYS elsewhere | **no in that suite** | **(a)** | actor type is caller-supplied contractor/management and no actor-user column |
| `lib/legal-workflow/signature-service.ts:437` | `legal_workflow_events` insert package completed | MGMT positive in `legal-management-rls`; SYS elsewhere | **no in that suite** | **(a)** | actor type is caller-supplied contractor/management and no actor-user column |

## Seed and simulation census

- `scripts/seed.ts:72` enters `migrationFixtureDb`; therefore direct seed writes execute as system actor context on the migration-owner fixture lane.
- `scripts/seed.ts:338` calls `importLegalPackage`; no target-table direct write was found in `lib/legal-package.ts`.
- `scripts/seed.ts:1085` calls `syncLegalWorkflowChecklist` once per synthetic contractor. That single call fans out to the six seed-path target writes classified (d): persistence lines `23`, `44`, `53`, `145`, `156`, and `203`.
- There are no `scripts/*simulation*` files.
- Registry grep found existing `scripts/seed.ts` arrangement registrations for users/RBAC/reference state, but no visible entries naming the five legal workflow target families. Because the SQL bytes physically live in `lib/legal-workflow/persistence.ts` rather than `scripts/seed.ts`, registration ownership/shape needs orchestrator adjudication; I did not edit the shared registry or parameter matrix.

## Negative inventory results that matter

1. No direct test SQL writes were found to `legal_workflow_instances`, `legal_workflow_stage_instances`, `legal_workflow_definitions`, or `legal_workflow_versions`.
2. No direct target writes were found in `scripts/seed.ts` itself.
3. `lib/actions/settlements.ts` target-table occurrences at the grep hits are SELECTs; its approval/evidence writes flow through `lib/evidence/approval-primitives.ts:73`/`:139` on the caller lane.
4. `lib/actions/ancillary.ts` is the same: target-table occurrences are SELECTs; writes flow through the same direct TypeScript primitives.
5. The regex-looking `insert into legal_workflow_events` matches in `tests/unit/signing-gate-c2a.test.ts:190`, `:191`, and `:210` are regex assertions against a mock query log, not database writes; they are excluded.

## Honest limits

- This is a static byte/caller census, not a scratch-DB execution proof. I did not build a verification database and did not run tests, per the evidence-only assignment.
- “Production yes” means the genuine request path necessarily carries a login-minted session and `withDbContext` derives its hash; it does not mean I executed that path in this lane.
- The class counts are primary classifications. Several shared library write sites are simultaneously seed/system-arrangement paths and production runtime paths; the table notes those mixed shapes instead of double-counting them.
- The most important integration economics: fixing the two fixture helpers (`ancillary-consent-test-helper.ts`, `fact-fixture.ts`) covers 10 of the 12 adaptation suites; `legal-management-rls` and `approval-plane-oracle-narrowing` need suite-local session arrangements.
