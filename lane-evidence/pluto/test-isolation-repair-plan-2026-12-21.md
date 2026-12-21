# Pluto lane — test-isolation debt repair plan

**Date:** 2026-12-21  
**Lane:** pluto  
**Status:** analysis and plan only — zero test/product modification; freeze respected  
**Inputs read:** `lane-evidence/cto/heavy-validation-execution-mode-adjudication-2026-12-20.md`, `lane-evidence/cto/floor-v2-arrangement-forensics-2026-12-20.md`, `lane-evidence/code-health/fixture-isolation-debt-enumeration-2026-12-20.md`, and the 17 enumerated files at current integration bytes.

## 1. Verdict

The correct repair is **fixture identity isolation**, not random row selection, not retry loops, and not permanent runner serialization. The highest-leverage repair is fixture infrastructure: `tests/unit/legal-signature-fixture.ts` currently gives every consumer the same first seeded contractor and equipment rows, while `tests/unit/helpers.ts` exports first-row selectors that encourage the same pattern elsewhere. CTO F4 already identifies the exact false-red mechanism: one file can insert consent/lifecycle/signature state for the shared contractor between another file's arrangement and assertion. That mechanism is confirmed in the current bytes, including the smoking-gun withdrawal write in `signature-service.test.ts` against the same shared fixture contractor family.

Not every `limit 1` is equally dangerous. The workstream should not indiscriminately clone the whole seeded organization for every test. The correct granularity is:

1. **Per-test fixture construction** wherever a row is written, terminalized, read back by latest-state semantics, used in a uniqueness/idempotency assertion, or used as a mutable owner of evidence/workflow/signature state.
2. **Per-file fixture construction** only where the file is one deliberate sequential scenario and the rows are private to that file. Per-file isolation is sufficient against cross-file parallelism but does not excuse intra-file order dependence unless the scenario explicitly requires continuity.
3. **Shared immutable reference rows may remain** where they are only read as stable reference configuration/corpus input: organizations, immutable template corpus, business configuration/program options, roles/permissions, and the performance seed corpus in tests explicitly validating that corpus.
4. **Seed-corpus conformance tests are a separate class.** Tests whose purpose is to verify the seeded estate itself should remain intentionally seed-coupled and should be labeled/treated as corpus assertions, not converted into vacuous self-fixture assertions.

The first repair wave should therefore be small and decisive: fixture-helper isolation, signature-fixture contractor/equipment isolation, and `rob-validation-guards` self-containment. A whole-organization clone is not the first move.

## 2. Canonical scope reconciliation

The 17-file set implied by the enumeration and its raw `limit 1` counts is:

| File | raw `limit 1` count |
|---|---:|
| `database-foundation.test.ts` | 41 |
| `contract-generation.test.ts` | 19 |
| `lifecycle.test.ts` | 8 |
| `legal-workflow-persistence.test.ts` | 6 |
| `legal-signature-fixture.ts` | 6 |
| `performance-pipeline.test.ts` | 6 |
| `rob-validation-guards.test.ts` | 5 |
| `rob-validation-guards-hardening.test.ts` | 5 |
| `lifecycle-state-idempotency.test.ts` | 5 |
| `evidence-approval-primitives.test.ts` | 4 |
| `document-upload-idempotency.test.ts` | 3 |
| `financial-scenarios.test.ts` | 3 |
| `helpers.ts` | 3 |
| `contractor-signing-isolation.test.ts` | 2 |
| `lifecycle-controls.test.ts` | 2 |
| `legal-package.test.ts` | 1 |
| `signature-rls.test.ts` | 1 |
| **Total** | **120** |

Boundary anomaly disclosed honestly: `auth-security.test.ts` also contains raw `limit 1` occurrences, including several first-organization lookups, but is outside the canonized 17/120 enumeration. Its first-organization use is primarily an immutable arrangement root for otherwise self-created users/invitations, so it is lower-risk than the signature family. The repair scan should still reconcile whether its exclusion was deliberate scope filtering or an enumeration miss; this does not change the priority order below.

The 17-file count understates consumer count. In particular, `createGeneratedSignatureFixtureInMigrationLane` is consumed by `contractor-signing-isolation`, `legal-lifecycle-operations`, `legal-management-rls`, `signature-lifecycle`, `signature-rls`, `signature-service`, and `signature-webhook-hardening`. Restoring parallel execution requires repairing those consumers through the fixture even when they are not all inside the mechanical 17-file list.

## 3. Isolation primitive design

Add a small test-fixture factory surface, either in `tests/unit/helpers.ts` or a new `tests/unit/isolated-fixtures.ts`, with these properties:

- every mutable row name/key/email/unit number/VIN/storage key/idempotency key carries a `randomUUID()` or equivalent collision-proof tag;
- rows are marked `synthetic=true` where the schema supports it;
- fixture construction happens through the already-verified migration-owner fixture lane where arrangement requires elevated privileges;
- no cleanup dependence for correctness: the heavy floor already uses a fresh migrated+seeded database; targeted tests may use rollback when they intentionally test transactional behavior;
- no random selection among seeded rows as a correctness mechanism;
- no global advisory lock or runner serialization as the primary isolation mechanism.

Recommended constructors:

| Constructor | Purpose |
|---|---|
| `createIsolatedUser(db, tag, roles?)` | unique active/inactive user, membership, optional role grants/session |
| `createIsolatedContractor(db, organizationId, tag, options?)` | unique contractor plus optional portal user/`contractor_users` row |
| `createIsolatedEquipmentUnit(db, organizationId, tag, type)` | unique tractor/trailer with unique unit number and VIN where required |
| `createMinimalContractFixture(db, organizationId, tag)` | private contractor + equipment + contract row using immutable program/config references |
| `createValidationGuardFixture(db, organizationId, tag)` | private contractor, filing, document, service/rental item, governance control, escrow account needed by validation-guard tests |
| `createIsolatedOtherContractor(...)` | explicit negative-control actor, replacing `id<>$2 order by created_at limit 1` controls |

Shared organization root is acceptable initially. Whole-organization provisioning is a later optimization only if residual org-scoped hotspot measurements justify it.

## 4. Per-file repair plan

| File | Hazard classification | Repair strategy |
|---|---|---|
| `tests/unit/helpers.ts` | **Critical infrastructure** — exports deterministic first-row selectors used transitively by many files. | Keep an explicit seed lookup only for intentional seed-corpus assertions. Add the isolated constructors above. Migrate write-sensitive callers away from `firstContractor()`/`firstUser()` rather than silently changing their semantics. `firstOrganization()` can remain as an immutable arrangement root. |
| `tests/unit/legal-signature-fixture.ts` | **Critical infrastructure / keystone** — first contractor, tractor, trailer, program/config, user are shared across the whole signature family. Consent state is latest-row sensitive. | Construct a dedicated contractor and dedicated tractor/trailer on every invocation. Create a dedicated acting user if actor identity becomes relevant. Program/config/template rows may remain shared immutable references. Keep per-invocation contract/workflow/document construction. This repair must cover all consumers, including files outside the mechanical 17-file inventory. |
| `tests/unit/contractor-signing-isolation.test.ts` | High through the shared signature fixture; explicit negative control also selects a shared “other” contractor. | Inherit the repaired signature fixture. Replace the `id<>$2 ... limit 1` other-contractor probe with a second isolated contractor. Table privilege matrix tests need no row fixture changes. |
| `tests/unit/signature-rls.test.ts` | High through the shared signature fixture; negative-control contractor is shared. | Inherit the repaired fixture. Construct the other contractor explicitly. Use a unique cross-tenant organization rather than the fixed-name reusable cross-tenant row if that organization ever accumulates mutable state. |
| `tests/unit/legal-workflow-persistence.test.ts` | **High** — all tests select the same first contractor and first contract, then synchronize/mutate workflow instances and document state. This is both cross-file and intra-file coupling. | Build a private minimal contract fixture per test. Do not reuse the first contract. Keep the manifest/foundation corpus shared because it is intentionally idempotent reference data. Preserve lifecycle-state assertions against the private workflow only. |
| `tests/unit/rob-validation-guards.test.ts` | **High plus hard inter-file coupling** — requires a `tax_compliance_filings` row but neither seed nor the file creates it; it currently depends on `ancillary-database-controls.test.ts` having run first. Also uses shared first legal entity/contractor/document/escrow rows and updates the selected filing. | Create a self-contained validation fixture in the file/helper: dedicated contractor, document object, escrow account, service catalog row, rental item, and **explicitly inserted tax filing**. Use a unique jurisdiction/program/period key for the filing. The real-document update must target this private filing. Do not rely on execution order, another test file, or ancillary side effects. Convert the `fixture setup` test to normal fixture arrangement (`beforeAll` or a lazy fixture helper) during implementation. |
| `tests/unit/rob-validation-guards-hardening.test.ts` | Medium-high — mostly invalid-input probes, but uses shared first legal entity/contractor/document/governance-control/escrow rows and the same setup-as-a-test pattern. | Reuse the same validation-fixture constructor. Create a private governance control and escrow account. Invalid-input tests need only enough real rows to pass/fail in the intended order; mutable or existence-dependent rows must be private. Convert setup to `beforeAll`/lazy fixture arrangement. |
| `tests/unit/contract-generation.test.ts` | Medium — creates private contracts but binds them to shared contractor/equipment and reads the shared template corpus. The temporary `current_version_id` mutation is transaction-local and restored before commit, so it is less dangerous than the raw scan suggests, but row identity sharing remains unnecessary. | Use isolated contractor/equipment and, where actor identity matters, isolated users. Keep program/config/template corpus shared as immutable input. Preserve the atomic mutation/restore transaction or replace it with a cloned template/version fixture if the implementation can do so without weakening the snapshot-preservation assertion. |
| `tests/unit/database-foundation.test.ts` | Mixed, mostly lower hazard — many first-row reads are immutable reference rows for schema/ledger structure, while some tests use shared contractors as mutable owners. Posting tests create private batches/journals even when account/period references are shared. | Do not clone the entire chart for every test in wave 1. Replace shared contractor use in write-owner paths with isolated contractors. Keep intentional seed-corpus assertions (canonical program options, seeded open-period collision control) seed-coupled. Consider a later isolated ledger graph (legal entity + open/closed periods + chart/ledger accounts) only if lock/contention measurement shows residual cost or if future tests mutate those reference rows. |
| `tests/unit/document-upload-idempotency.test.ts` | Low-medium — upload rows and idempotency keys are already unique; shared contractor/user are owner/actor identity inputs. | Construct a private contractor and uploader per test. This is cheap and removes future owner-state coupling without changing the concurrency assertions. Preserve exact concurrent double-submit behavior. |
| `tests/unit/evidence-approval-primitives.test.ts` | Low-medium — documents, actors, subjects, and keys are mostly unique already; shared first contractor/contractor-user and shared “other” contractor remain. | Construct private owner and other contractors. Keep the deliberately random subject ids and independent approval actors. No whole-org clone needed. |
| `tests/unit/financial-scenarios.test.ts` | Low — the shared organization is part of the point of the advisory-lock/unique-version concurrency test; scenario names are unique and no cross-file mutable dependency is evident. | Preserve shared-org intra-test concurrency. Optionally construct a private management user, but do not isolate the organization if doing so weakens the intended same-org serialization proof. No priority repair beyond removing scan smell. |
| `tests/unit/legal-package.test.ts` | Intentional corpus test — validates global immutable template corpus. The only contractor `limit 1` is an RLS actor probe. | Keep corpus assertions global and seed-coupled. Use a disposable isolated contractor for the RLS probe. Do not clone all 49 templates merely to satisfy the scan; that would weaken the estate assertion. |
| `tests/unit/lifecycle-controls.test.ts` | Low-medium — creates private equipment/contracts/schedules but binds contracts to shared first contractor. | Create an isolated contractor per test or use the already-created private contractor pattern consistently. Shared business configuration can remain immutable reference input. |
| `tests/unit/lifecycle-state-idempotency.test.ts` | Medium — most state is already private (gates, applications, actor users), but title-transfer setup clones the first contract and selects first equipment. | Build the contract/equipment fixture directly instead of cloning first rows. Preserve the exact intra-test `Promise.all` retry/concurrency behavior; that concurrency is the product behavior under test, not noise. |
| `tests/unit/lifecycle.test.ts` | Mixed — pure calculation tests have no database hazard; seed RLS assertions intentionally depend on seeded assignments; title-event and onboarding probes mutate or insert against shared/static rows. | Leave pure tests unchanged. Keep the explicit seeded-equipment RLS visibility assertion as a corpus test. Move mutation probes to private contractor/contract/schedule/application rows and make static names/numbers unique. Do not insert title-transfer events against the first shared purchase schedule. |
| `tests/unit/performance-pipeline.test.ts` | Intentional corpus plus one mutation-oriented rollback probe — most assertions validate the seeded 30-contractor/12-month performance estate and must remain global. The reseed/reversal probe selects and mutates a shared settlement inside a rollback transaction. | Keep corpus assertions seed-coupled and read-only. Prefer a small dedicated settlement fixture for the reseed/reversal probe if one can be constructed without distorting the reseed behavior; otherwise retain rollback isolation and document the lock footprint. Do not treat the seed corpus itself as a defect to clone away. |
| Transitive consumer scope — not an additional canonical file | Infrastructure scope gap | After the 17-file plan is implemented, scan `helpers.ts` consumers and migrate write-sensitive ones. Files such as `ancillary-database-controls` and `performance-schema` use first-row helpers indirectly even though they are not in the canonical mechanical inventory. This transitive sweep is required before declaring parallel restoration. |

## 5. Required `rob-validation-guards` fixture-coupling correction

The coupling is not a test-ordering nuance; it is a missing arrangement dependency. `rob-validation-guards.test.ts` does:

```sql
select id from tax_compliance_filings where organization_id=$1 order by created_at limit 1
```

and immediately dereferences the row. No deterministic provider exists in that file or in the seed. The row exists only because `ancillary-database-controls.test.ts` inserts one while proving duplicate-key behavior. Vitest's results-cache ordering can therefore make the file pass or fail depending on prior execution history.

Correction requirements:

1. Insert the filing in `rob-validation-guards`' own fixture arrangement before any test that uses it.
2. Bind it to the file's private contractor and responsible legal entity.
3. Use unique period/program/jurisdiction values or a null-safe unique key shape that cannot collide with other fixture rows.
4. Insert the document object used by the “real document id passes the guard” test instead of selecting the first org document.
5. Insert/select a private escrow account owned by the private contractor instead of first org escrow row.
6. Verify the file alone on a fresh migrated+seeded database. Passing only when the full suite happens to order `ancillary-database-controls` first is non-evidence.

This repair eliminates the need for cache deletion as a correctness arrangement. Cache deletion may remain useful for deterministic certification-floor arrangement, but it must no longer be load-bearing.

## 6. Parallel-speedup recovery estimate

Known measurements:

- floor-v7 total heavy-validation execution window was 22:08:15Z → 22:14:53Z, about **6m38s** end-to-end.
- the published green records do not separate exact unit-suite wall time from lint/typecheck/build/scan time, so any numeric recovery estimate before instrumentation is necessarily a range, not a measurement.
- the host visible in this lane has 8 CPU cores and enough memory for multiple workers; database/row-lock behavior, not memory, is the likely limiting concern.

Planning estimate:

| Restoration stage | Expected effect |
|---|---|
| `--maxWorkers=4` after wave-1/2 isolation | **2–3.5× unit-suite speedup** is realistic; not 4× because long files remain internally serial and legal/config foundation writes create some centralized serialization. |
| default/8 workers after repeated green evidence | **3–5× unit-suite speedup** upper planning range; actual value depends on the longest file, especially legal parity/package generation/performance calculation tests. |
| total heavy floor | approximately **20–40% wall-clock reduction** if the unit suite is the dominant serial component; lint, typecheck, migration scan, evidence scan, build, and UAT scan do not benefit from vitest parallelism. |

The estimate is deliberately bounded because file-level parallelism cannot shrink below the longest test file. If measurement shows `legal-package.test.ts`, `contract-generation.test.ts`, or performance calculation files dominating the critical path, a follow-up sharding/parallelization workstream can split independent document cases or use controlled intra-file concurrency — but only after isolation correctness is established.

Required measurement method before claiming recovery:

1. instrument one serial full-suite run and emit per-file durations (Vitest JSON reporter or equivalent);
2. compute `sum(file durations)`, `max(file duration)`, and theoretical bounds `max(longest-file, sum/workers)` for 4 and 8 workers;
3. measure actual `--maxWorkers=4` and default-worker wall times on fresh databases;
4. publish the numbers beside the green/red evidence, not as prose-only claims.

## 7. Verification approach

### Static verification

- rescan the canonical 17 files and classify every remaining `limit 1` as either intentional seed-corpus reference or repaired hazard;
- require zero remaining first-row shared mutable-owner selections in the signature, workflow, validation-guard, document/evidence, and lifecycle mutation paths;
- scan transitive `helpers.ts` and signature-fixture consumers, not only the mechanical 17-file set;
- explicitly reconcile the `auth-security.test.ts` enumeration boundary.

### Focused dynamic verification

Run the collision family together, repeatedly and in parallel, on fresh migrated+seeded databases:

- `contractor-signing-isolation.test.ts`
- `signature-service.test.ts`
- `signature-rls.test.ts`
- `signature-lifecycle.test.ts`
- `signature-webhook-hardening.test.ts`
- `legal-management-rls.test.ts`
- `legal-lifecycle-operations.test.ts`
- `legal-workflow-persistence.test.ts`
- `contract-generation.test.ts`
- `rob-validation-guards.test.ts`
- `rob-validation-guards-hardening.test.ts`

Acceptance: repeated green with no pairwise interference. This family is more important than a raw count because it contains the demonstrated false-red mechanism.

### Ordering/coupling verification

- run `rob-validation-guards.test.ts` alone on a fresh migrated+seeded database;
- run it with shuffled ordering across multiple fixed seeds (Vitest supports `sequence.shuffle`/`sequence.seed` in the installed version) so ancillary-before/after ordering is not accidental;
- delete the Vitest results cache before certification runs as arrangement hygiene, while verifying that correctness no longer depends on that deletion.

### Full-suite restoration gates

1. serial full suite remains green — serial failures remain product/product-fixture evidence with no noise excuse;
2. `--maxWorkers=4` full suite green in at least three independent fresh-database runs;
3. default-worker full suite green in at least three independent fresh-database runs;
4. publish per-run wall time, worker count, seed/cache arrangement, exact commit, database freshness, and failure count;
5. only then ask CTO to adjudicate restoration of parallel execution as the verification-floor default.

### Non-goals / prohibited shortcuts

- no retry-until-green loop;
- no random/hash distribution of shared rows presented as correctness isolation;
- no weakening/removal of concurrency assertions inside tests;
- no conversion of seed-corpus assertions into self-referential fixture assertions;
- no permanent serial floor justified merely because parallel restoration is inconvenient;
- no test modification under the current freeze — this artifact is a plan only.

## 8. Recommended implementation sequencing after freeze permission

**Wave 1 — keystone correctness (highest leverage):**

1. implement isolated fixture constructors;
2. repair `legal-signature-fixture.ts` and all signature-family consumers;
3. self-contain `rob-validation-guards` and `rob-validation-guards-hardening`;
4. replace shared negative-control contractors in signing/RLS tests.

**Wave 2 — mutable-owner cleanup:**

5. `legal-workflow-persistence`, `contract-generation`, `document-upload-idempotency`, `evidence-approval-primitives`, `lifecycle-controls`, `lifecycle-state-idempotency`, and mutation portions of `lifecycle.test.ts`.

**Wave 3 — refinement and measurement:**

6. database-foundation ledger/reference graph only where measurement or mutation sensitivity justifies it;
7. performance reseed probe dedicated fixture if constructible without semantic distortion;
8. transitive helper-consumer sweep;
9. measure parallel speedup and petition for floor restoration.

This ordering repairs the proven false-red mechanism first, avoids multi-day whole-org cloning as a premature response, and keeps intentional corpus/concurrency tests non-vacuous.
