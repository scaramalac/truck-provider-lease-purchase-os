# DANA — CO03/CO07 financial-health and capital verification tranche (2026-12-18)

**Lane:** dana  
**Execution HEAD:** `ee8d42a9c31b80aa6b88bf36b4ddce9dda452469`  
**Publication-prep canon HEAD:** `9f90becfa0cf256a631438014bc5f6b92cb88a06`  
**Continuity:** `git diff ee8d42a..9f90bec -- app lib db tests scripts docs` produced zero files. The intervening change is canon/lane evidence only. Newly read canon: `lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18`, which retroactively clarifies that additive lane-evidence writes do not invalidate the staging window while product-surface freeze remains absolute.  
**Scope:** focused CO03 contractor financial-health/ownership and CO07 fleet-capital verification. This is not a certification decision and not a substitute for the pinned binding run.

## Environmental boundary

This host still has no usable local `.env` database role matrix, no Docker daemon, and no production Next build. Consequently:

- Dana did **not** execute database-backed reversal restoration, purchase activation gates, unique constraints, exclusion constraints, RLS, settlement reversal journals, or equipment-assignment overlap behavior locally.
- DB-dependent behavior remains **INCONCLUSIVE** unless independently executed by another lane.
- Pure TypeScript probes and pure unit tests below do not certify database behavior.
- Static surface scans prove only exact byte/needle presence at the recorded HEAD.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-financial-health-capital-positive.mts` | `bcb73bb3132ff480fc3f8061f2e22f6a6d6baf8b3c855aaaf424596581cfa51a` |
| `probe-output/co-financial-health-capital-positive.json` | `a033547efc4f673499533a1d54a8e0eeedbd6537547407aecaad83dfcfd79436` |
| `probe-output/co-financial-health-capital-positive-run.txt` | `49815dcb7d576781eea38533b0921ad896d7c63ea9048c24b7f550cc353b54c8` |
| `probe-co-financial-health-capital-static-surfaces.mjs` | `d609b4c879262fdd0382d16e0f278d865c120b7048a24c24c8852a1aabe23938` |
| `probe-output/co-financial-health-capital-static-surfaces.json` | `192113e7a000aadcf921a2be0a95d15ca5744193a8b0508fbd3b90c71fba6735` |
| `probe-output/co-financial-health-capital-static-surfaces-run.txt` | `85bda71cbd05b6658b9f4417d8906f7dcdb03c8b1345628343a56be1f6e72249` |
| `probe-output/co-financial-health-capital-vitest.txt` | `9d729c1ba533bdbd5e3bbf33596e25f7167f77004fac11c94e7208f0c9801bb5` |

## Reproduction commands

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-financial-health-capital-positive.mts
node lane-evidence/dana/probe-co-financial-health-capital-static-surfaces.mjs
./node_modules/.bin/vitest run tests/unit/equipment-group.test.ts tests/unit/performance-scoring.test.ts --pool=forks --maxWorkers=1
```

## Executed positive controls — PASS within narrow pure scope

`probe-output/co-financial-health-capital-positive.json` passed all five control groups:

1. **Ownership arithmetic:** exact level-payment allocation across 52 weeks with no cumulative rounding drift; inconsistent schedules rejected; principal-paid/remaining-principal/remaining-obligation arithmetic exact; ownership progress control text expressly says it is not vested ownership equity.
2. **Stress/missing-data boundary:** sparse performance data produced `insufficient_data`; explanation text says missing data is never treated as zero violations/perfect performance and that the composite must not be the sole basis for termination, repossession, compensation withholding, financing repricing, or other adverse action.
3. **Capital formation:** acquisition cost basis exact (`42000 + 1000 = 43000` documented basis, `10750` fixed markup, `53750` selling price, `45000` landed cost); missing valuation evidence rejected; unsupported financing term rejected; zero-interest financing keeps principal repayment distinct from profit.
4. **Portfolio regression:** 15-truck clean regression exact for capital deployed, contractual selling value, sale contribution, principal recovery, zero final principal, zero ending receivables, cohort reconciliation, and reserve-exclusion control language.
5. **Related-party/financing validation:** valid independent synthetic payload accepted; Equipment Group mislabeled as independent rejected; in-house financing with an independence disclaimer rejected; financing-charge mismatch rejected; malformed tractor VIN rejected.

Repository Vitest corroboration: `tests/unit/equipment-group.test.ts` and `tests/unit/performance-scoring.test.ts` passed **2/2 files, 36/36 tests**.

## Static implementing surfaces located

The static probe found every expected surface needle (`surfaceScanPass=true`, zero missing files/needles). Relevant surfaces:

1. Purchase payment idempotency/append-only evidence: migration `0139` constrains source references/idempotency keys and creates unique indexes.
2. Purchase reversal lineage: migration `0234` requires reversal type lineage, exact mirroring of original payment evidence, one reversal per original, no reversing a reversal, and settlement-line lineage.
3. Installment restoration machinery: `lib/lifecycle/purchase-payment-allocation.ts` contains `reversePurchasePaymentApplications` with direction `-1` and restored prior installment status logic.
4. Settlement reversal orchestration: `lib/actions/settlements.ts` contains settlement/payment reversal surfaces.
5. Counsel-characterization gates: migrations `0038`/`0067` block purchase activation without approved transaction characterization.
6. Non-vested ownership wording: `lib/lifecycle.ts` contains the exact control text.
7. Equipment capital schema/model: migration `0092` and `lib/finance/equipment-group.ts` contain market valuation, landed-cost checksum, portfolio snapshot, valuation-evidence, fixed-markup, principal-separation, NPV/IRR, and reserve-exclusion surfaces.
8. VIN/overlap/invoice/related-party adjacent controls: foundation unique VIN, exclusion constraints for overlapping equipment assignments, ancillary invoice uniqueness, rental overlap exclusion, related-party evidence/counsel matrix, and governance update surfaces.

This scan is implementation-presence evidence only, not runtime proof.

## CO03 verdicts

| verification item | Dana verdict | basis / boundary |
|---|---|---|
| Ownership principal progress and exact payment arithmetic | **PASS — narrow pure primitive** | Executed exact allocation and remaining-balance probe; ownership progress is explicitly not vested equity. |
| Level-payment schedule consistency | **PASS — narrow pure primitive** | Exact allocation totals verified; inconsistent schedule rejected. |
| Reversal of posted payment restores balance exactly | **INCONCLUSIVE — strong static surface, no DB execution** | Exact reversal lineage/mirror/one-reversal constraints and installment restoration machinery are present, but Dana did not execute DB-backed reversal restoration. |
| Unsupported rent must not be displayed as amortization/ownership | **PARTIAL-EXECUTED / exact UI-contract negative path unverified** | Non-vested ownership language and counsel-characterization activation gates exist; no end-to-end UI/contract negative case was executed locally. |
| Missing expense/data distinguished from zero | **PARTIAL-EXECUTED adjacent primitive only** | Performance scoring missing-data behavior executed, but this is not proof of the exact expense-ingestion/KPI acceptance surface. |
| Financial stress flag cannot suspend/terminate contractor | **PARTIAL-EXECUTED disclosure/control-text primitive only** | Prohibited-use text executed. Dana found no local executable proof that operational suspension/termination paths are technically blocked solely by stress score. |

## CO07 verdicts

| verification item | Dana verdict | basis / boundary |
|---|---|---|
| Acquisition cost basis and resale spread/profit characterization | **PASS — narrow pure primitive** | Executed exact acquisition cost, markup, sale price, landed cost, valuation-evidence rejection, and profit-not-recurring-revenue control. |
| Financing principal repayment separated from profit | **PASS — narrow pure primitive** | Zero-interest financing model executed; control text says principal repayment is never profit. |
| Specialized equipment-group portfolio machinery | **PASS — executed specialized regression** | 15-truck/24-month regression exact and corroborated by Vitest. This is specialized machinery, not the generic canon NPV acceptance surface. |
| Related-party financing misrepresentation validation | **PASS — narrow pure validation primitive** | Equipment Group independence misrepresentation and in-house independence disclaimer rejected; exact financing reconciliation enforced. |
| Generic deterministic annual-flow NPV/IRR/payback acceptance surface | **FAIL — evidence gap remains** | Prior tranche gap remains open. Specialized monthly equipment-group portfolio output is not evidence of the generic annual-flow acceptance surface. |
| Duplicate acquisition invoice control | **FAIL — evidence gap** | Static cross-check found zero `invoice` occurrences in the equipment-acquisition migration. Ancillary invoice uniqueness exists, but it is adjacent rather than exact acquisition-invoice evidence. |
| Conflicting VIN control | **PARTIAL-EXECUTED / DB inconclusive** | VIN length validation executed and unique-VIN schema surface exists; no DB-backed duplicate/conflicting VIN behavior executed. |
| Overlapping equipment/rental assignment control | **PARTIAL-EXECUTED static / DB inconclusive** | Exclusion constraints are statically present; no concurrent/overlap DB execution performed locally. |
| Related-party transfer review requirements | **PARTIAL-EXECUTED / incomplete operational proof** | Pure contract validation and static counsel/evidence matrix exist; no end-to-end transfer workflow execution or blocked-transaction proof was performed. |

## Interpretation for the CO backlog

- CO03/CO07 are materially stronger after this tranche: several exact arithmetic, validation, and specialized portfolio controls are now independently executed.
- The highest-value remaining CO03 proof is DB-backed reversal restoration: original payment → settlement reversal → exact mirrored reversal event → installment state restoration → journal reversal lineage.
- The highest-value remaining CO07 proof is a focused acquisition-integrity matrix: duplicate acquisition invoice, conflicting VIN/title, overlapping assignments, related-party transfer execution blocking, and generic annual-flow NPV/IRR/payback fixtures.
- The exact duplicate acquisition-invoice gap is an evidence gap, not a proven product defect. No product mutation is proposed or authorized from this lane.

## Non-claims

1. No production readiness, certification, or pinned binding-run claim.
2. No claim that DB constraints, triggers, exclusion constraints, journals, RLS, or settlement reversal orchestration executed locally.
3. No claim that disclosure text alone enforces operational non-punitive use.
4. No confidential CO requirement text or confidential fixture values are republished here.
