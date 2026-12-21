# DANA — CO11–CO14/CO19 hybrid-domain and outcome-evidence verification tranche (2026-12-18)

**Lane:** dana  
**Execution HEAD:** `6beb5a94972b5944870a181a725477b9b69d18d0`  
**Scope:** consolidated verification tranche for CO11 hybrid fleet domain, CO12 managed owner-operator services/settlement, CO13 company fleet/payroll cost intelligence, CO14 hybrid financial truth/shop economics/portfolio intelligence, and CO19 outcome/independent financial evidence. This is not a certification decision and not a substitute for the pinned binding run.

## Environmental boundary

This host still has no usable local `.env` database role matrix, no Docker daemon, and no production Next build. Consequently:

- Dana did **not** execute database-backed hybrid migrations, payroll imports, tenant-isolation negatives, rollback, settlement posting, intercompany elimination, outcome-ledger writes, or read-back verification locally.
- DB-dependent behavior remains **INCONCLUSIVE** unless independently executed by another lane.
- Pure TypeScript probes and pure unit tests below do not certify database behavior.
- Static scans prove only exact byte/needle presence or absence at the recorded HEAD. A zero-hit exact-needle scan is an evidence gap, not mathematical proof that no adjacent capability exists.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-hybrid-outcome-positive.mts` | `4f550d6d808d17fbfaef2badf4e5ea5fc3d2aa0ff45215852827cffb31725c73` |
| `probe-output/co-hybrid-outcome-positive.json` | `e7fd1088f31579398320e16564d73d4489da313ae635c3f70424066c42d8e617` |
| `probe-output/co-hybrid-outcome-positive-run.txt` | `ef471e75a0154a71656a8c5d74294c7a7eecb4794d84cc7aa03600b8b9f9a9ba` |
| `probe-co-hybrid-outcome-static-surfaces.mjs` | `066f8f25c12d48bba40be0975b13e42050400ccdff6dbc5cff11d7a6130e5722` |
| `probe-output/co-hybrid-outcome-static-surfaces.json` | `ad22ac239b9d1168553d063b1a02ad50d2fdd319d829094c7265ffd084550860` |
| `probe-output/co-hybrid-outcome-static-surfaces-run.txt` | `5373931b78c76fe1fe877017a589211cd8eb7a02063c8e42938d055ea68ba98f` |
| `probe-output/co-hybrid-outcome-financial-engine-vitest.txt` | `27874cc41ff05f7a34772f124b780417f8efee523395b927508e21ace999536d` |
| `probe-output/co-hybrid-outcome-performance-vitest.txt` | `93bcfd240ca2cdccb676ad9a71e38eec67724be1262aa826e08be9331d2aaa54` |

## Reproduction commands

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-hybrid-outcome-positive.mts
node lane-evidence/dana/probe-co-hybrid-outcome-static-surfaces.mjs
./node_modules/.bin/vitest run tests/unit/financial-engine.test.ts --maxWorkers=1
./node_modules/.bin/vitest run tests/unit/performance-analytics.test.ts --maxWorkers=1
```

## Executed positive controls — PASS only within narrow adjacent pure scope

`probe-output/co-hybrid-outcome-positive.json` passed all five control groups:

1. **Actual-versus-projected missing-data primitive:** missing actual or projected values produce `insufficient_data`; the control text says missing data is never treated as zero; favorable/unfavorable/on-forecast outputs matched exact expected values.
2. **Correlation insufficiency primitive:** deterministic inverse Pearson correlation matched within tolerance; four rows returned null; zero variance returned null; the null label is `insufficient comparable data`.
3. **Forecast-benefit arithmetic primitive:** damage, claim, service, deadhead, productivity, retention, and total benefit all matched exact expected cents; the returned object shape contains no field whose name indicates actual/realized profit. This is only a narrow object-shape check, not proof of all presentation surfaces.
4. **Entity-attribution primitive:** ancillary service net, contractor cost, equipment-owner attribution, unchanged carrier profit, and equipment-owner net matched exact expected values.
5. **Projection-input boundary:** negative and fractional fleet sizes were rejected rather than fabricating projections.

Repository Vitest corroboration:

- `tests/unit/financial-engine.test.ts`: **1/1 file, 9/9 tests passed** (`exit:0`).
- `tests/unit/performance-analytics.test.ts`: **1/1 file, 3/3 tests passed** (`exit:0`).

These controls are useful adjacent primitives for CO14/CO19. They are **not** implementation evidence for canonical CO11–CO13 hybrid/payroll domain migration.

## Static design-boundary and product-surface scan

The scan hashed `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` as `8c02fd3a9111f659699dabbb2734e47ed76103ec7f74b927d0e3758026a5d69f` and found all eight expected design-boundary needles. Material findings:

- The document expressly identifies itself as **design-only**.
- It authorizes no schema migration, production activation, contract execution, payroll or settlement posting, money movement, worker classification, employment decision, or live external adapter write.
- It states there must be no finance-engine fork, missing data is unknown rather than zero, duplicate replay must not duplicate canonical facts/outcomes, hybrid outputs can be materially incomplete rather than definitive margin, managed owner-operator economics require versioned approved terms, and comparisons must be like-for-like or disclose mix/structure change.

The same scan examined 889 tracked files overall and 686 product-surface files under `app/`, `lib/`, `db/`, `tests/`, and `scripts/`. Exact canonical vocabulary scan result: **zero product-surface hits across all needles** for managed owner-operator implementation vocabulary, company-fleet/payroll vocabulary, unified financial truth/intercompany/matched-cohort/shop-economics vocabulary, outcome/shadow-settlement/independent-evidence vocabulary, and canonical hybrid schema vocabulary.

Important boundary: zero hits in an exact-needle scan do not prove no semantically related implementation exists. They do establish that Dana found no direct canonical implementation surface carrying the expected vocabulary at this HEAD.

## CO verdicts

| control objective | Dana verdict | basis / boundary |
|---|---|---|
| CO11 — canonical hybrid fleet domain/policy migration | **FAIL — acceptance evidence absent / design-only** | The only direct canonical surface located is expressly design-only. No canonical schema migration, backward-compatible dated assignment schema, migration/rollback evidence, mixed-fleet fixture execution, or two-tenant negative execution was found locally. Legacy owner-operator/program surfaces are adjacent, not canonical implementation proof. |
| CO12 — configurable managed owner-operator services and settlement | **FAIL — acceptance evidence absent** | Zero exact product-surface hits for managed-owner-operator/configurable compensation vocabulary. Existing ancillary-service and settlement machinery is adjacent and useful, but Dana found no configurable managed-OO rate-base/service/included-optional/policy acceptance implementation. No M3-style optional-refusal, duplicate-deduction, accessorial, dispute, no-load, or correction proof executed. |
| CO13 — company fleet and payroll cost intelligence | **FAIL — acceptance evidence absent** | Zero exact product-surface hits even for the broad term `payroll`; zero hits for payroll import, employee compensation, company fleet, payroll burden/correction, or split-assignment vocabulary. No payroll-import authorization, reconciliation, employment/safety gate, correction, or cost-completeness evidence located. |
| CO14 — unified financial truth, intercompany elimination, shop economics, matched cohorts | **FAIL — canonical acceptance evidence absent; adjacent primitives PASS** | Exact pure primitives for entity attribution, missing-data treatment, and projection-input rejection passed. However, zero exact product-surface hits were found for unified financial truth, intercompany elimination, matched cohorts, shop economics, or portfolio intelligence. No cross-model canonical ledger, elimination fixture, or matched-cohort golden comparison executed. |
| CO19 — outcome and independent financial evidence | **FAIL — canonical acceptance evidence absent; adjacent primitives PASS** | Exact pure primitives for actual-versus-forecast missing data, insufficient correlation data, and forecast-benefit arithmetic passed. However, zero exact product-surface hits were found for shadow settlement, independent financial evidence, outcome value ledger, customer net value, causal attribution ledger, or subscription cost. No outcome-ledger double-counting, subscription-cost subtraction, causal-attribution separation, or independently reproduced golden evidence executed. |

## Interpretation for the CO backlog

- CO11–CO13 remain fundamentally blocked for canon compliance because the canonical hybrid domain is currently documented as design-only. Adjacent legacy LP/owner-operator and ancillary-service surfaces cannot be counted as implementation evidence.
- CO14/CO19 have meaningful adjacent financial primitives that can be reused by a future implementation, but the canonical acceptance objects are still absent from executed evidence: intercompany eliminations, matched cohorts, unified financial definitions, outcome ledger, independent evidence, subscription-cost deduction, double-count prevention, and causal-attribution separation.
- The positive controls here should not be overread. They verify exact arithmetic and missing-data behavior in existing pure modules, not hybrid-domain implementation and not DB/runtime behavior.
- These are acceptance-evidence gaps, not proven product defects. No product mutation is proposed or authorized from this lane.

## Highest-value future verification surfaces

Once an approved implementation/batch window exists, the next verification matrix should require:

1. Canonical hybrid schema migration plus rollback, effective-date behavior, ambiguity-unresolved behavior, and two-tenant negative tests.
2. Synthetic mixed-fleet fixtures separating authority, worker relationship, equipment ownership, compensation channel, payer, jurisdiction, and asset arrangement.
3. Managed-OO configurable compensation/service fixtures for optional refusal, duplicate deduction, accessorials, disputes, no-load weeks, corrections, and dated policies — without activating payments or commercial terms.
4. Payroll-import reconciliation and correction fixtures that distinguish wages, burden, benefits, reimbursements, fuel, maintenance, equipment capital, and fixed allocations without building payroll processing.
5. Cross-model golden fixtures for recognized revenue, gross freight handled, internal charges, principal, liability, net cash, intercompany elimination, and matched-cohort comparisons.
6. Outcome/value-ledger golden fixtures proving no double counting, subscription/cost subtraction, missing-data treatment, actual-versus-forecast comparison, source-backed verification, and separation of observed outcome from causal attribution.

## Non-claims

1. No production readiness, certification, deployment, activation, or pinned binding-run claim.
2. No claim that DB constraints, RLS, migrations, payroll imports, settlement posting, outcome-ledger writes, or tenant-negative behavior executed locally.
3. No claim that adjacent legacy LP/owner-operator, ancillary-service, or financial-engine behavior satisfies canonical CO11–CO14/CO19 acceptance.
4. No confidential CO requirement text or confidential fixture values are republished here.
