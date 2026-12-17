# Latency Optimizer — Playwright E2E parallel-safety census

**Date:** 2026-12-17  
**Lane:** Latency Optimizer / `precious-durian`  
**Analysis tip:** local integration `6687fc23` at census time; branch remains fast-moving  
**Freeze posture:** design-only evidence. No Playwright config, test, product, database, or workflow change is proposed for landing during the freeze window.

## 1. Exact census and method

I ran `npx playwright test --list` against the current tree. Exact result: **59 runtime tests in 21 spec files**. This corrects the earlier approximate static count of 57 declarations in `ci-runtime-analysis.md`; the difference is the loop-generated accessibility detail tests at `tests/e2e/accessibility-management.spec.ts:70-93` (one declaration expands to three runtime tests).

I then performed a static census of every spec for fixed identities, direct database arrangement/mutation, multi-browser contexts, latest/first-row dependence, and user-interface mutation actions. Static classification is not a substitute for measured per-test durations, but it is sufficient to answer the first safety question: **can the current files simply run with more than one worker?**

## 2. Verdict

**No current spec file is safe to parallelize as written.** `workers: 1` at `playwright.config.ts:5-7` is currently a correctness control, not merely an overly conservative performance setting.

The blockers are ordered as follows:

1. **Shared authentication mutation is the primary blocker.** Twenty of twenty-one spec files reference the fixed owner identity `info@truckprovider.com`; seventeen use the same hard-coded test TOTP secret; nineteen contain direct `last_otp_step=null` reset/upsert logic. Representative examples are `tests/e2e/accessibility-management.spec.ts:23-33`, `tests/e2e/ui-foundation.spec.ts:15-28`, and `tests/e2e/phase12-functional-assurance.spec.ts:21-34`.
2. **TOTP replay protection makes concurrent same-user logins race.** The schema explicitly adds one-time-step consumption state at `db/migrations/0026_totp_replay_protection.sql:1-6`; the governed login path monotonically consumes `last_otp_step` and fails if it cannot advance it at `db/migrations/0225_auth_control_plane_foundation.sql:503-511`. The specs repeatedly reset that field before login, so concurrent workers can erase each other's consumed state or race to consume the same time-step code.
3. **Read-only-looking tests are still coupled to mutable shared fixture rows.** Examples: accessibility detail tests choose the first contractor, latest settlement, or first legal template at `tests/e2e/accessibility-management.spec.ts:57-75`; Phase-12 negative/detail tests choose the first legal workflow and newest settlement at `tests/e2e/phase12-functional-assurance.spec.ts:72-80` and `:102-110`. A concurrently posting/creating test can change which row is selected between arrangement and render.
4. **Many files mutate domain state through the UI or direct fixture SQL.** The highest-risk examples are full import/approval workflows in `tests/e2e/auth-shell.spec.ts:132-249`, direct settlement fixture insertion in `tests/e2e/contractor-portal.spec.ts:32-63`, multi-actor signing in `tests/e2e/legal-signing.spec.ts:52-72` and `:165-190`, and the complete settlement/escrow lifecycle in `tests/e2e/settlement-escrow.spec.ts:180-218` and `:290-350`.

## 3. File-level census

Playwright parallelism is primarily file-level because tests inside a file run in order on one worker. The classification below is therefore by spec file, not by individual test. In the evidence column, a bare `:nn` citation refers to the spec named in the first column.

Classes:

- **I — nearest isolation candidate:** does not use the fixed owner identity and already creates a unique principal, though it still shares the org/database.
- **R — read-mostly/negative-path:** little or no intentional domain mutation, but currently unsafe because of fixed auth mutation and/or latest-row coupling.
- **M — domain-mutating:** business-state writes through UI or direct fixture arrangement.
- **X — exclusive/high-contention workflow:** multi-actor, financial/legal lifecycle, identity lifecycle, or broad UAT flow; keep serial until isolation is proven.

| Spec | Runtime tests | Class | Shared-state / mutation evidence | Initial parallel-safety assessment |
|---|---:|---|---|---|
| `accessibility-management.spec.ts` | 4 | R | fixed owner password/MFA reset at `:23-33`; first/latest row selection at `:57-75` | unsafe today; good later read-only candidate after isolated auth + stable fixture selection |
| `ancillary-services.spec.ts` | 2 | M | saves catalog service at `:44`, records filing at `:67`, mutates catalog/elections directly at `:48`, `:78-93`, contractor elects service at `:105-110` | unsafe; mutates shared catalog and contractor election state |
| `auth-shell.spec.ts` | 11 | X | destructive owner MFA reset at `:59-63`; upload/import/review/approve workflow at `:132-249`; invite/reset/admin identity flows at `:276-328` | exclusive; broadest identity/integration mutation surface |
| `contractor-portal.spec.ts` | 3 | M | direct posted-statement/line/freight inserts at `:41-63`; generated legal fixture plus document-state update at `:118-137` | unsafe despite mostly read-only browser assertions |
| `contractor-ui.spec.ts` | 1 | R | fixed owner MFA setup at `:15-26`; render/navigation-only test starts at `:30` | unsafe only because of auth collision and shared visible fixture dependence |
| `kpi-governance.spec.ts` | 1 | M | KPI computation/governance workflow at `:29`; saves control/workflow state at `:54-65` | unsafe; writes KPI/governance state |
| `legal-documents.spec.ts` | 2 | M | document/register flow at `:34`; creates draft and generates populated package at `:108-168` | unsafe; document generation and assembly state |
| `legal-signing.spec.ts` | 4 | X | creates/updates legal signature fixture at `:52-64`; uses separate management/contractor browser contexts at `:66-72`; sign/countersign at `:165-190`; decline and wet-signature flows at `:238-339` | exclusive; high-contention multi-actor legal lifecycle |
| `legal-workflows.spec.ts` | 3 | R | fixed owner/contractor MFA setup at `:19-30`; deterministic read/render assertions begin at `:34` | unsafe due auth/shared fixture coupling; otherwise a later read-only candidate |
| `lifecycle.spec.ts` | 4 | M | ownership/payment/dispute/acquisition mutations at `:38-126`, `:150-176`, and `:191-204` | unsafe; broad lifecycle mutation surface |
| `mfa-setup.spec.ts` | 1 | I | creates unique timestamped user at `:61-65` through shared-org inserts at `:19-29` | nearest current isolation candidate, but still not independent because it writes shared user/org tables |
| `mobile-accessibility.spec.ts` | 2 | R | fixed owner MFA setup at `:19-30`; read/render accessibility tests at `:35` and `:64` | unsafe due auth collision; good later read-only candidate |
| `performance-analytics.spec.ts` | 1 | M | scenario update/save controls at `:67-72` | unsafe; writes analytics/scenario state |
| `performance-intelligence.spec.ts` | 3 | M | direct data-quality assessment insert at `:87`; coaching/review/dispute submissions at `:104-132` and `:173` | unsafe; writes performance workflow state |
| `performance-operations.spec.ts` | 2 | M | restricted-status write at `:94` | unsafe; writes operations/screening state |
| `phase12-functional-assurance.spec.ts` | 6 | R | fixed owner MFA setup at `:21-34`; first/latest shared rows at `:72-80` and `:102-110`; negative export evidence assertion at `:154-160` | unsafe today; strong later negative/read-only lane candidate |
| `profitability.spec.ts` | 1 | M | scenario save at `:79-80`; CSV/XLSX/PDF exports at `:84-102` | unsafe; writes scenario/export evidence |
| `responsive-matrix.spec.ts` | 4 | R | fixed owner MFA setup at `:43-54`; viewport/render tests begin at `:93` | unsafe due auth collision; otherwise read-mostly |
| `settlement-escrow.spec.ts` | 1 | X | direct user/contractor/contract/escrow/ancillary arrangement at `:61-141`; freight-draft-approve-post at `:180-218`; reversal/interest/refund lifecycle at `:290-350` | exclusive; highest-contention financial workflow |
| `uat.spec.ts` | 1 | X | broad controlled UAT at `:34-65`; import/process/final approval at `:90-103` | exclusive; intentionally end-to-end across many domains |
| `ui-foundation.spec.ts` | 2 | R | fixed owner MFA setup at `:15-28`; theme/sidebar interactions at `:36-80` | unsafe due auth collision; browser-local UI state itself is comparatively isolatable |

Class totals:

| Class | Files | Runtime tests |
|---|---:|---:|
| I — nearest isolation candidate | 1 | 1 |
| R — read-mostly/negative-path but auth/fixture coupled | 7 | 22 |
| M — domain-mutating | 9 | 19 |
| X — exclusive/high-contention | 4 | 17 |
| **Total** | **21** | **59** |

## 4. Why a blind worker increase is especially dangerous

A blind increase to `workers: 2+` would not merely risk occasional ordering flakes. It would create a deterministic conflict class before most tests even reach the page under test:

1. two workers upsert the same user's MFA enrollment to the same hard-coded secret and reset `last_otp_step` (for example `tests/e2e/ui-foundation.spec.ts:15-28`);
2. both workers generate the same time-step TOTP;
3. the database-backed login consumes that step monotonically (`db/migrations/0225_auth_control_plane_foundation.sql:503-511`);
4. one worker can fail authentication or have its consumed state reset by the other worker.

This means the first migration target is not browser sharding. It is **authentication/fixture identity isolation**.

## 5. Design-only parallelization sequence

### Phase 0 — measure before changing parallelism

Add a non-binding Playwright JSON/junit artifact that captures per-test file, title, duration, worker, retry, and failure. Collect several green runs before changing behavior. The static census says where risk is concentrated, but only duration data can tell which files dominate the current ~549–627s serial E2E step.

### Phase 1 — isolate authentication without changing product auth semantics

Design requirements:

- unique user principal per parallel lane/worker, not shared `info@truckprovider.com`;
- unique TOTP secret per principal;
- no reset of another lane's `last_otp_step`;
- fixture-created users must receive only the role/scope needed by the test;
- direct fixture SQL should use lane-suffixed emails/idempotency keys and preserve the same database-governed auth semantics.

The fixed-owner tests cannot become parallel merely by generating a different TOTP secret; they still share the same user row. They need distinct owner-equivalent principals.

This design must also follow the new CTO synthetic-estate rule: `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md:7` requires every synthetic-estate email at every tier to be `@example.invalid`, explicitly including the current owner sweep away from `info@truckprovider.com`. The parallel-auth refactor should therefore create lane-unique `@example.invalid` principals rather than preserving or cloning the production-shaped owner address.

### Phase 2 — create a read-mostly parallel lane first

After auth isolation, the best initial candidates are the **R** files: accessibility, contractor-ui, legal-workflows, mobile-accessibility, phase12 negative/detail assurance, responsive-matrix, and ui-foundation. Before moving them into a parallel project, remove latest/first-row coupling or make it deterministic:

- select fixture rows by stable synthetic source references rather than newest/first rows;
- or pin dedicated lane fixture rows;
- or run this lane before any mutating lane and do not overlap the two lanes in time.

`mfa-setup.spec.ts` is the nearest single-file candidate because it already creates a timestamped user at `tests/e2e/mfa-setup.spec.ts:61-65`, but it still inserts into the shared org/user tables at `:19-29`; include it only after fixture uniqueness is verified under parallel load.

### Phase 3 — isolate domain-mutating files by tenant or owned fixture slice

For **M** files, prefer tenant-scoped fixture slices over ad hoc unique suffixes:

- each parallel lane receives its own synthetic organization or at minimum its own contractor/contract/equipment/service-catalog slice;
- no test may assert org-wide exact counts unless the lane owns the org;
- direct setup helpers must stop selecting shared first contractor/equipment rows. The current generated-signature helper does exactly that at `tests/unit/legal-signature-fixture.ts:113-136`, so it is not yet worker-safe even though each invocation creates a new contract instance;
- workflow-specific fixture creation should be transactional and lane-tagged for debugging/cleanup.

### Phase 4 — keep high-contention lifecycle tests serial until evidence says otherwise

Keep **X** files serial initially: auth-shell, legal-signing, settlement-escrow, and UAT. These are high-value end-to-end tests precisely because they cross roles and financial/legal state machines. Do not fragment them prematurely. Revisit only after the easier lanes prove stable and per-test durations show they dominate the residual critical path.

### Phase 5 — choose worker parallelism vs matrix sharding using measured cost

- **Worker-level parallelism** has lower setup cost but requires shared-database tenant discipline.
- **Matrix sharding** gives stronger database isolation but duplicates migrations/seed/build and can increase runner-minutes materially.

The correct first experiment is worker-level parallelism for the isolated read-mostly lane, while the exclusive lane remains serial. Matrix sharding should be a fallback if database CPU/lock contention becomes the measured bottleneck.

## 6. Acceptance evidence for any post-freeze implementation

A valid parallel-E2E remediation packet should include:

1. before/after per-test duration distribution from multiple green runs, not one wall-clock sample;
2. flake rate over repeated runs, explicitly separated into pre-existing product flakes and parallelism-induced flakes;
3. proof that no two concurrent tests share a user principal, TOTP enrollment, contractor mutable workflow, or org-wide exact-count assertion;
4. database contention evidence: deadlocks, lock waits, and failed login attempts before/after;
5. artifact completeness equivalent to the current serial run;
6. rollback switch preserving `workers: 1` without deleting the isolation fixtures.

## 7. Bottom line

The current suite has meaningful parallelism potential, especially in the 22 read-mostly/negative-path tests, but **zero files are safe today** because fixed-auth mutation is pervasive and many tests mutate one shared synthetic tenant. The first optimization is fixture/auth isolation plus measurement, not a larger `workers` value. This refines, but does not change, the earlier CI conclusion that serial Playwright is the dominant heavy-validation latency target.
