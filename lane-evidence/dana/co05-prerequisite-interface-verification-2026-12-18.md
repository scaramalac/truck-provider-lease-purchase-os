# CO05 Deep Verification — Business Opportunity & Portfolio Optimization Prerequisite Interfaces

Lane: **Dana**  
Verified branch HEAD at probe time: `55f458129ba10ec54097d2ddc5ddad5115041dd8`  
Date: 2026-12-18  
Scope: current prior-phase CO05 scope only. CO05 does not mandate construction of the deferred opportunity engine in the current horizon; the verification target is whether existing prerequisite substrate is real, bounded, and honestly separated from the later business-opportunity/portfolio-optimization/digital-twin scope. The confidential CO source document was read locally and is **not** reproduced verbatim here.

## Binding constraints and honesty boundary

- No product files were modified. All artifacts in this tranche are confined to `lane-evidence/dana/`.
- The phrase “prerequisite interfaces” is not enumerated as a formal inventory in CO05. Dana therefore used a capability-based interpretation: shared authoritative finance calculation engine, scenario validation/versioning/evidence interfaces, entity separation, actual-versus-forecast control, controlled export evidence, and capital/asset economics substrate.
- Because that inventory is interpretive rather than canon-enumerated, Dana does **not** claim a complete prerequisite-interface certification.
- Static zero-hit results are evidence gaps, not proof that no differently named implementation exists.
- DB-backed scenario persistence/lifecycle tests were attempted but could not initialize the required database environment. Those results are **environmental inconclusives**, not product failures.
- No live browser, production deployment, real financial execution, external customer communication, portfolio optimizer, or digital twin was exercised.

## Executed mechanical evidence

| Evidence | Command / artifact | Result | SHA-256 |
|---|---|---:|---|
| Pure positive probe | `./node_modules/.bin/tsx lane-evidence/dana/probe-co05-prerequisite-positive.mts` | **PASS**, all 4 positive-control groups passed | probe `cc0f3f0abfa80190d44a1a1390a01e216af508393ab67b7a33bba65aafc8bd16`; output `76a3ee767cbd2810c1d881547a65e705f37c01a3925e9d0da8bb269c834ea4aa` |
| Positive probe stdout | `lane-evidence/dana/probe-output/co05-prerequisite-positive-run.txt` | wrote JSON with `pass:true` | `35918d1b1a47a03920e651f26d8f6355614f6a42390a3328ee8563eb9a52cf17` |
| Pure prerequisite Vitest | `./node_modules/.bin/vitest run tests/unit/financial-engine.test.ts tests/unit/financial-reconciliation.test.ts tests/unit/financial-assurance-golden.test.ts tests/unit/ancillary-catalog-scenario.test.ts tests/unit/export-governance.test.ts --pool=forks --maxWorkers=1` | **PASS**, 5/5 files, **39/39 tests** | log `bb4b17841406c1f2ab539b0f0733580aca4eb4f7c98ec3a61be96ff7fa2f6973` |
| DB-backed scenario attempt | `./node_modules/.bin/vitest run tests/unit/financial-scenario-lifecycle.test.ts tests/unit/financial-scenarios.test.ts --pool=forks --maxWorkers=1` | 10 tests passed; 10 failed before DB-backed assertions because `MIGRATION_DATABASE_URL`, `DATABASE_URL`, and/or `AUTH_SECRET` were unavailable; **INCONCLUSIVE locally** | log `7dcd76d3b1d2e15b81b7bfb624ed833735bfffe429910fa57ebd3dbd9d86e6e3` |
| Static scan | `node lane-evidence/dana/probe-co05-prerequisite-static.mjs` | scanned 680 product files + 93 docs files; expected adjacent-surface needle misses **0** | probe `0eac1647c04de95bba955386237ab15d456595ba70cf423b1a7b6093fb9853e8`; output `3d2bdec059d0cd090eed8088694f9f9d4173862c57922467b8f7ceea83215f9d` |

Artifacts:

- `lane-evidence/dana/probe-output/co05-prerequisite-positive.json`
- `lane-evidence/dana/probe-output/co05-prerequisite-vitest-run.txt`
- `lane-evidence/dana/probe-output/co05-scenario-db-vitest-attempt.txt`
- `lane-evidence/dana/probe-output/co05-prerequisite-static.json`

## Positive controls actually executed

### PASS — shared finance calculation engine substrate

Executed and passed:

- exact canonical per-program profitability baselines;
- exact 5/5/5 fleet separation baselines;
- carrier-only profit separated from equipment-lessor net;
- working-capital calculation regression;
- ancillary catalog integration without double-counting a legacy service;
- equipment-owner service contribution separated from carrier operating profit;
- unresolved counsel/accounting entity-allocation status disclosed in the output.

Scope: synthetic pure scenario engine only. This is prerequisite substrate, not a business-opportunity engine.

### PASS — scenario validation and canonical hash contract

Executed and passed:

- valid scenario payload accepted by pure validation;
- exact canonical scenario hash `53a292fdf8bf35f61b866e34ae6124575b65ac90ba390734d0de5cee82d1f1dd` reproduced;
- hash independent of input key order and display name;
- canonical JSON key ordering deterministic;
- unsupported financial input rejected;
- negative input rejected;
- premature Indiana relocation scenario rejected under the permanent-Illinois control;
- invalid legal-entity allocation rejected;
- unsupported fleet program rejected;
- fractional fleet count rejected.

This validates the pure input/hash contract used by the scenario registry. It does not execute DB persistence, permissions, concurrency, tenancy, audit insertion, or immutable history.

### PASS — actual-versus-forecast and boundary behavior

Executed and passed:

- favorable variance exact: +50,000 and 4.17%;
- unfavorable variance exact: -50,000;
- missing actual data returned `insufficient_data` with no fabricated zero variance;
- invalid negative/fractional fleet counts failed closed.

### PASS — controlled export evidence boundary

Executed and passed:

- exact SHA-256 fingerprint for controlled export bytes;
- valid low-scope management export allowed;
- contractor organization-grain export forbidden;
- over-scope export rejected;
- rate-limited export rejected with bounded status.

This is evidence-register substrate only. It does not prove that every future opportunity-engine export will be correctly governed.

## Vitest evidence

The pure prerequisite Vitest run passed **5/5 files, 39/39 tests**:

- `tests/unit/financial-engine.test.ts`
- `tests/unit/financial-reconciliation.test.ts`
- `tests/unit/financial-assurance-golden.test.ts`
- `tests/unit/ancillary-catalog-scenario.test.ts`
- `tests/unit/export-governance.test.ts`

The DB-backed scenario test attempt produced **10 passed / 10 failed**. The failures were environment initialization failures before product assertions, principally missing migration/runtime database URLs and auth secret. Therefore:

- pure validation and non-DB tests inside those files that did run are positive evidence;
- DB persistence, permission enforcement, concurrency serialization, stale row-version handling, cross-tenant protections, immutable scenario events, and audit rows remain **INCONCLUSIVE locally** even though test source exists.

## Static scan interpretation

The scan covered 680 product files and 93 docs files.

### Deferred canon objects — exact zero hits

All scanned deferred-object needles had **zero hits in product files and zero hits in docs files**, including:

- business opportunity engine;
- opportunity engine;
- portfolio optimization;
- revenue leakage detector / revenue leakage;
- digital twin;
- transportation decision intelligence;
- opportunity scoring / opportunity ledger;
- leakage detector / portfolio optimizer.

Co-occurrence scans likewise found:

- zero product files for an opportunity/leakage/portfolio/optimization implementation cluster;
- zero product files for a digital-twin/scenario/capital implementation cluster;
- zero docs co-occurrence clusters for those deferred objects.

Interpretation: this is consistent with CO05's deferral posture. Absence is **not** counted as a current product defect. It is also not proof that no differently named partial capability exists; it is exact-scan evidence only.

### Prerequisite substrate surfaces — all expected needles present

The scanner found all expected needles in the adjacent prerequisite surfaces:

1. `lib/finance/engine.ts` — shared scenario engine, fleet mix, actual-vs-projected behavior, ancillary catalog integration, entity-allocation disclosure, modeled consolidated revenue, working capital.
2. `tests/unit/financial-engine.test.ts`, `tests/unit/financial-reconciliation.test.ts`, and `tests/unit/financial-assurance-golden.test.ts` — regression and golden-vector coverage.
3. `lib/finance/scenario-validation.ts` — bounded input validation and legal/entity allocation controls.
4. `lib/finance/scenario-store.ts` — canonical scenario hash, advisory-lock serialized version creation, supersession, event evidence, update-permission gate.
5. `lib/actions/financial-scenarios.ts` — authenticated/permissioned action boundary, audit action, row-version transition control.
6. `db/migrations/0032_financial_scenarios.sql` — scenario and scenario-event schema with hash/version lineage.
7. `tests/unit/financial-scenario-lifecycle.test.ts` and `tests/unit/financial-scenarios.test.ts` — DB-backed lifecycle/permission/concurrency test source, not executable locally.
8. `app/(authenticated)/profitability/page.tsx`, `components/finance/profitability-dashboard.tsx`, and `app/api/finance/profitability-pdf/route.ts` — UI/PDF use of the same calculation/scenario interfaces with synthetic labeling.
9. `lib/export-governance.ts` and `lib/export-evidence.ts` — controlled export scope/rate decisions and content-fingerprinted evidence events.
10. `lib/finance/equipment-group.ts` and `components/finance/equipment-capital-simulator.tsx` — capital acquisition/financing/portfolio economics substrate including NPV/IRR/capital-recovery outputs.

## Requirement-area verdicts

| Verification item | Dana verdict | Basis / boundary |
|---|---|---|
| No premature construction of the deferred opportunity engine | **PASS — narrow static exact-scan scope** | exact product/docs scan zero for the scanned deferred-object vocabulary; no product mutation made |
| Shared authoritative finance-engine prerequisite substrate | **PASS — narrow pure synthetic scope** | exact baselines and entity separation passed in positive probe; 39/39 pure Vitest passed |
| Scenario validation/hash interface | **PASS — narrow pure scope** | exact hash, key-order independence, bounded validation and rejection controls passed |
| Scenario persistence/version registry | **STATIC-SURFACE PRESENT / DB INCONCLUSIVE** | schema/store/action/test surfaces exist; DB lifecycle execution unavailable locally |
| Evidence-register and controlled-export prerequisite substrate | **PASS — narrow pure/static scope** | exact fingerprint and guard decisions passed; export route statically composes shared engine, guard and evidence recording |
| Entity separation and no carrier/equipment-owner misattribution | **PASS — narrow pure synthetic scope** | direct probe and pure Vitest passed; unresolved allocation remains explicitly disclosed |
| Actual-versus-forecast missing-data behavior | **PASS — narrow pure scope** | missing actual never becomes zero variance |
| Capital/asset economics substrate for later twin/portfolio work | **PARTIAL adjacent** | equipment acquisition/financing/portfolio economics and NPV/IRR/capital-recovery outputs exist, but they are not a generalized transportation digital twin |
| Complete prerequisite-interface confirmation | **INCONCLUSIVE** | CO05 does not enumerate the prerequisite inventory; Dana verified a capability-mapped subset only, and DB runtime evidence is unavailable |
| Business opportunity engine / revenue-leakage detector / portfolio optimizer / digital twin | **DEFERRED — not current-scope failure** | exact scan zero; absence is consistent with deferral and is not counted as a product defect |
| Phase 20 readiness or professional assurance | **INCONCLUSIVE / not certified** | no assurance gate or independent professional review executed in this tranche |

## Important boundary observations

1. `fleetMix` exposes `consolidatedModeledRevenue`, but this is synthetic scenario arithmetic. It is not independently reconciled actual consolidated revenue, not GAAP consolidation, and not intercompany-elimination evidence.
2. The scenario registry appears well-designed as a prerequisite substrate, but the exact DB controls that matter most — serialized version creation, tenant isolation, immutable event/audit evidence, permission boundaries, stale row-version rejection — cannot be certified until a compliant scratch/heavy-validation estate executes them.
3. Equipment capital outputs are useful substrate for a later capital digital twin, but they do not create the deferred transportation decision-intelligence or portfolio-optimization layer.
4. The current evidence supports “prerequisite substrate partially verified,” not “CO05 fully satisfied.” CO05 remains later-gated.

## Bottom line

CO05 current prior-phase scope is best recorded as:

**PARTIAL-EXECUTED / LATER-GATED — capability-mapped prerequisite substrate passes narrow pure and static verification; complete prerequisite confirmation remains inconclusive because the canon inventory is not enumerated and DB-backed registry behavior is unavailable locally. Deferred opportunity-engine, leakage-detector, portfolio-optimization and digital-twin objects remain absent as expected, and their absence is not a current product defect.**

## Non-claims

1. No production readiness, certification, deployment, activation, legal approval, accounting approval, or pinned binding-run claim.
2. No claim that the later CO05 business-opportunity engine exists.
3. No claim that DB persistence/RLS/concurrency behavior executed locally.
4. No confidential CO source text or fixture content is republished here.
