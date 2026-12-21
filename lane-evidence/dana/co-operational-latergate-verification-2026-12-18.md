# DANA — CO05/CO06/CO10/CO15–CO18 operational and later-gate verification tranche (2026-12-18)

**Lane:** dana  
**Execution HEAD:** `39b73dc3d46174f3512040cfa2559487fa05e9dc`  
**Scope:** remaining operational/later-gate control objectives not covered by prior Dana tranches: CO05 business opportunity/portfolio optimization, CO06 business control/health index/evidence UX, CO10 growth partners/shared Strata IP governance, CO15 baseline consolidation/hybrid authority, CO16 autonomous runtime/scoped adapters, CO17 recipe library/builder, and CO18 commercial entitlements/marketplace. This is not a certification decision and not a substitute for the pinned binding run.

## Environmental boundary

This host still has no usable local `.env` database role matrix, no Docker daemon, and no production Next build. Consequently:

- Dana did **not** execute DB-backed KPI computation/snapshot persistence, tenant API/job/cache matrices, legal-template disablement, tenant deletion/revocation, autonomous runtime state transitions, recipe activation, entitlement enforcement, or marketplace behavior locally.
- DB-dependent behavior remains **INCONCLUSIVE** unless independently executed by another lane.
- Pure TypeScript probes and pure unit tests below do not certify DB/runtime behavior.
- Static scans prove only exact byte/needle presence or absence at the recorded HEAD. A zero-hit exact-needle scan is an evidence gap, not mathematical proof that no semantically adjacent capability exists.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-operational-latergate-positive.mts` | `5409488d02939dc7a17e37c4daeb82e7d3bb1eb1581c62bf203dd1a610503eb4` |
| `probe-output/co-operational-latergate-positive.json` | `7c434a175a903d1081a0b5f73b8d1e30e35a28a928b8d22b2d4e82e5bec37b0a` |
| `probe-output/co-operational-latergate-positive-run.txt` | `bed954c38c82cb47d5df61c884470b57b2eb35ccc0116bad6ed02f29475d22f9` |
| `probe-co-operational-latergate-static-surfaces.mjs` | `7a233f491e54f408235e324d44e6854a0ebbb9a43cce65f5842877e10da9b4f2` |
| `probe-output/co-operational-latergate-static-surfaces.json` | `eee8a3b3a97f4c5af00b5bd618b79d7247ef58e370c2219223005853d980f1b2` |
| `probe-output/co-operational-latergate-static-surfaces-run.txt` | `117bc8259c0dc156bd42cb7a09fae72a8499b0aa2d8e1979ee681bc42c34182c` |
| `probe-output/co-operational-latergate-performance-vitest.txt` | `25399b17e345f860afbace26b731d5c9ac8dce7876d2a3539e5f3dc4a0fd5044` |

## Reproduction commands

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-operational-latergate-positive.mts
node lane-evidence/dana/probe-co-operational-latergate-static-surfaces.mjs
./node_modules/.bin/vitest run tests/unit/performance-scoring.test.ts --maxWorkers=1
```

## Executed positive controls — PASS only within narrow CO06-adjacent pure scope

`probe-output/co-operational-latergate-positive.json` passed all four control groups:

1. **KPI reporting-period validation:** valid complete monthly, quarterly, and year-to-date periods accepted; incomplete month, invalid quarter, wrong year-to-date start, and reversed period rejected.
2. **Performance composite policy:** default policy valid; category weights total exactly 100; regression score exactly 95.05/A+/elite; major-safety-ceiling case exactly raw 77.75 then final 59/F with `safety_review_required`; sparse 35% coverage becomes `insufficient_data`; disputed input becomes disputed rather than standard; missing-data and prohibited-use explanations present.
3. **Exposure normalization:** adverse rate calculation exact at 5/5000; doubled exposure with same rate produces same score; missing metric input is withheld rather than treated as zero/perfect.
4. **Determinism:** stable calculation hash is key-order independent and 64 lowercase hex characters.

Repository Vitest corroboration: `tests/unit/performance-scoring.test.ts` passed **1/1 file, 17/17 tests** (`exit:0`).

These are meaningful CO06-adjacent controls. They do not prove executive KPI database computation, evidence UX, exact CO06 business-health weighting, intercompany elimination, accessibility, tenant behavior, restore/RTO/RPO, AI quota enforcement, or human SOP execution.

## Static surface scan

The scan examined 889 tracked files overall and 686 product-surface files under `app/`, `lib/`, `db/`, `tests/`, and `scripts/`.

### Adjacent CO06 surfaces found

All expected adjacent KPI/performance surface needles were present, with zero missing expected needles:

- `lib/kpi.ts`: `computeOperatingKpis`, reporting-period validation, `insufficient_data`, future-event exclusion, and non-retaliation language.
- `app/(authenticated)/operating-kpis/page.tsx`: synthetic/actual separation, missing-data-not-zero display, no automatic punishment language, methodology/source drill-down, and `operations.kpi.read` guard.
- `lib/performance/scoring.ts`: active safety ceiling, safety-review state, insufficient-data state, missing-data rule, and prohibited adverse-action rule.
- `tests/unit/kpi-operating-calculations.test.ts`: DB-backed test source exists for missing-data insufficiency, selected/cumulative periods, and future-event exclusion. Dana did not execute it locally because it requires a database.
- `tests/unit/performance-scoring.test.ts`: pure tests exist and were executed.
- `scripts/daily-report.mjs`: planning-marker language for commercial readiness/entitlements/recipes/marketplace exists.

### Exact canonical needle results

Exact canonical vocabulary scan produced only **2 hit-bearing needles across all scanned CO05/CO06/CO10/CO15–CO18 groups**, both planning markers in `scripts/daily-report.mjs`:

- `first 20 recipes`: one file hit.
- `marketplace`: one file hit.

Zero exact product-surface hits were found for the scanned vocabulary of business opportunity engine, portfolio optimization, revenue leakage detector, digital twin, business control, health index, evidence drawer, exception queue, control tower, growth partner, shared Strata, partner/IP governance, commercial intelligence, tenant deletion, MoveStrata, cross-company IP register, baseline consolidation, hybrid/canonical authority, autonomous runtime, scoped/runtime adapter, capability registry, transactional outbox, kill switch, unknown receipt, crash-after-send, recipe registry/library/builder, commercial entitlement, entitlement matrix, usage policy, premium add-on, plan unit cap, GMV, upgrade/downgrade, duplicate-success, or customer budget/consent.

This scan is not proof those concepts are impossible or absent under different names. It is strong evidence that Dana found no direct canonical implementation surface carrying the expected acceptance vocabulary at this HEAD.

## CO verdicts

| control objective | Dana verdict | basis / boundary |
|---|---|---|
| CO05 — Business Opportunity & Portfolio Optimization | **LATER-GATED / prerequisite verification INCONCLUSIVE** | The CO itself states no prior-phase implementation is mandated and defers the full engine build to later numbered phases. Exact scan found zero direct business-opportunity/portfolio-optimization implementation needles. Existing financial-scenario and ancillary machinery is adjacent but not the deferred engine. Dana therefore does not treat absence as a current product defect, but prerequisite-interface confirmation remains unexecuted. |
| CO06 — Business Control, Health Index & Evidence UX | **PARTIAL-EXECUTED narrow KPI/performance primitives; canonical acceptance gaps remain** | Pure KPI-period and performance-safety/missing-data controls executed. Strong operating-KPI/performance surfaces exist. However, Dana did not execute DB-backed KPI calculations, drill-through equality, export/API/UI equality, stale-source display, accessibility/mobile/keyboard behavior, two-tenant unauthorized URL behavior, exact business-health weighted example, intercompany elimination, resilience/restore/quota behavior, or human SOP tabletop scenarios. Exact `health index`/`evidence drawer`/`exception queue` vocabulary scan was zero. |
| CO10 — Growth Partners & Shared Strata IP Governance | **PARTIAL adjacent security/legal machinery; exact partner/IP acceptance evidence absent** | Prior security work and existing tenant/legal/approval surfaces are relevant adjacent evidence, but this tranche found zero exact growth-partner/shared-Strata/IP-governance/commercial-intelligence/tenant-deletion/MoveStrata/cross-company-IP needles. Dana did not execute the required two-tenant same-load separate-ledger matrix, feature-flag transaction denial, tenant deletion/provider revocation, or commercial-intelligence-only no-posting proof. |
| CO15 — Baseline consolidation & hybrid authority | **FAIL — acceptance evidence absent** | Zero exact baseline-consolidation/hybrid-authority/canonical-authority/clean-baseline/independent-three-model needles. This overlaps the previously verified design-only hybrid-domain gap. No clean baseline migration, legacy regression preservation run, or independent three-model worker fixture executed. |
| CO16 — Autonomous runtime & scoped adapters | **FAIL — acceptance evidence absent** | Zero exact autonomous-runtime/scoped-adapter/capability-registry/transactional-outbox/kill-switch/unknown-receipt/crash-after-send needles. Existing approval, idempotency, audit, and integration mock-boundary controls are adjacent but do not implement the required durable autonomous runtime acceptance matrix. |
| CO17 — Recipe library & builder | **FAIL — acceptance evidence absent / planning marker only** | Only `first 20 recipes` appears, as a planning marker in `scripts/daily-report.mjs`. No recipe registry/library/builder, template activation, Control workspace implementation, dry-run behavior, authorized action matrix, or recipe positive/negative/replay tests found. |
| CO18 — Commercial entitlements & marketplace | **FAIL — acceptance evidence absent / planning marker plus unrelated ancillary adjacency** | Only `marketplace` appears, as planning-marker language in `scripts/daily-report.mjs`. Ancillary subscription pricing exists but is not a commercial entitlement/marketplace system. No unified entitlement/usage policy, bundle/tier/cap, upgrade/downgrade, duplicate-success, GMV-versus-net-revenue, budget, or consent acceptance evidence found. |

## Interpretation for the CO backlog

- CO05 should not be counted as a current implementation failure in the same way as CO15–CO18 because the CO expressly defers the full engine and mandates only approved-gap verification. The correct state is later-gated with prerequisite verification incomplete.
- CO06 is materially stronger than the initial matrix suggested: real operating-KPI and deterministic performance-control machinery exists, and several pure controls now have independent positive execution. The remaining gap is the exact executive/evidence/health/resilience/SOP acceptance matrix, not basic metric machinery.
- CO10 has broad adjacent tenant/security/legal machinery, but the specific growth-partner/shared-IP/commercial-boundary acceptance objects remain unproven.
- CO16–CO18 are currently planning-marker or no-direct-surface objectives. Existing approval/idempotency machinery should not be overread as autonomous runtime, recipe, entitlement, or marketplace implementation.
- These are acceptance-evidence gaps, not proven product defects. No product mutation is proposed or authorized from this lane.

## Highest-value future verification surfaces

Once an approved implementation/batch window exists, the next verification matrix should require:

1. DB-backed operating-KPI fixture execution: exact metric values, missing-data insufficiency, source drill-down, stale state, snapshot immutability, alert audit linkage, and UI/API/export equality.
2. Exact CO06 business-health weighted example, critical-safety visibility, missing denominator, evidence drawer/unavailable states, keyboard/mobile accessibility, and human correction/appeal audit trail.
3. Intercompany repair-transfer elimination fixture preserving entity views while eliminating consolidated internal transactions.
4. CO10 two-tenant commercial-boundary matrix: same load number separate ledgers, feature-flag server-side denial, provider revocation/tenant deletion, commercial-intelligence-only no posting, and cross-company IP register.
5. CO16 durable runtime negative matrix: cross-tenant, changed approval, duplicate effect, unknown receipt, revoke, crash-after-send, unsupported provider, kill switch, and prohibited write.
6. CO17 recipe registry/builder fixtures with positive, negative, replay, UI-bypass, authorized-action, dry-run, and outcome-evidence tests.
7. CO18 entitlement/marketplace fixtures for tier/count/cap/overlap/upgrade/downgrade/duplicate success, correct net revenue versus GMV, customer budget, and consent.

## Non-claims

1. No production readiness, certification, deployment, activation, or pinned binding-run claim.
2. No claim that DB-backed KPI, tenant isolation, legal-template disablement, autonomous runtime, recipe activation, entitlement enforcement, or marketplace behavior executed locally.
3. No claim that adjacent ancillary subscription pricing equals commercial entitlement/marketplace implementation.
4. No claim that planning-marker language in reporting scripts is implementation evidence.
5. No confidential CO requirement text or confidential fixture values are republished here.
