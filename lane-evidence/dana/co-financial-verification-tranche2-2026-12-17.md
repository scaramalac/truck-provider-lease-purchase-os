# Dana lane — financial CO verification tranche 2

Generated: 2026-12-17T18:35:00Z  
Lane: `dana`  
Repository: `scaramalac/truck-provider-lease-purchase-os`  
Branch: `devin/phase11-ancillary-election-consent`  
Exact inspected HEAD: `d071f608e2853bc8529f1a2ddd5c8f61d276bb0c`

`d071f60` is Dana's pushed tranche-1 lane-evidence commit rebased onto fleet tip `a92eeec`. Mechanical comparison recorded in the scan shows **0 changed files** in `app/`, `lib/`, `db/`, `tests/`, `scripts/`, or `docs/evidence/` between tranche-1 product baseline `72b052ea403831147996df1dce8efda8474860ab` and this HEAD. The tranche-1 product evidence therefore remains exact for the current product tree even though the branch added lane-evidence commits.

## Scope

This tranche deepens the CO02/CO04 surface inventory and starts CO12, CO14, and CO19. It does not close those orders. CO09 is noted only where its outcome-evidence scope overlaps CO19; security/operational phases remain queued.

As in tranche 1, CO source text is confidential host-local planning material. This report uses short labels and source hashes from `probe-output/co-inventory.json`; it does not republish canon text.

## Execution environment boundary

- No product file was modified. All writes are confined to `lane-evidence/dana/`.
- Pure/mock-only tests were executed locally.
- Database-backed workflows, migrations, RLS, UI/browser behavior, and posting behavior were not executed because this lane host has no database environment. Those remain INCONCLUSIVE unless a pure/mock control is explicitly named.
- The integration provider tests are synthetic/mock-only by design. They are strong evidence for adapter contract behavior, but they are not evidence of real provider access or production integration.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-financial-tranche2-surfaces.mjs` | `cec88281b8e0443d74b728aeabf09c6954c52ad8a693e09bd7252f303a3c2393` |
| `probe-output/co-financial-tranche2-surfaces.json` | `53d0cc55cfa7d4fe9694372daa3d274fdeb306f4a8538f3c72f3a603b041eae3` |
| `probe-output/co-financial-tranche2-surfaces-run.txt` | `94edf2dfba4584301ad902490cd8fc5c492279c62a26dbf2546b1c319a6ba67e` |
| `probe-output/co-financial-tranche2-pure-vitest.txt` | `a81e8e3a10a086d0148ff4d0f06ef74f2cfc9bc9d78a3090e5edf4ca9075ae5e` |
| `probe-co-financial-tranche2-positive.mts` | `89675fd9eb2a9efdf7df5916c7c382541c1be95ff4f36255b9a4ac90e1a4246d` |
| `probe-output/co-financial-tranche2-positive.json` | `4c6b37b966eb847c0cf13977d43c124b8c464207ac9649f7e7118018a6bc9962` |
| `probe-output/co-financial-tranche2-positive-run.txt` | `54d5466fbb637866dba1e9669b2c1563d879bd401055d502fc1fa6e2aabca4ec` |

## Reproduction command

```sh
node lane-evidence/dana/probe-co-financial-tranche2-surfaces.mjs
./node_modules/.bin/tsx lane-evidence/dana/probe-co-financial-tranche2-positive.mts
npx vitest run \
  tests/unit/financial-engine.test.ts \
  tests/unit/rob-ancillary-scope-totals.test.ts \
  tests/unit/performance-analytics.test.ts \
  tests/unit/datatruck-csv.test.ts \
  tests/unit/integration-provider-contracts.test.ts \
  tests/unit/integration-contract-runner.test.ts \
  tests/unit/integration-reconciliation-edge-cases.test.ts \
  --reporter=verbose
```

Executed result: surface scan exit 0; positive probe exit 0 with the missing-data control passing; Vitest exit 0 with **7/7 test files passed and 87/87 tests passed**.

## Post-execution continuity check

At lane head `38aa5529457051838366994e984783518d2fe05a` immediately before publication, `git diff d071f608..38aa552 -- app lib db tests scripts` produced zero files. The intervening `docs/` change is the identity-assurance traceability wording repair and does not alter the financial surfaces or CO financial evidence inventory assessed here. Newly read binding canon since execution: `management-directive-2026-12-17-canon` and `corestrata-readiness-register`; neither changes these verdicts. Gino's `dana-co-verification-alignment` independently corroborates the verdict taxonomy and maps the evidence gaps to the G1 fixture program's coverage target.

## Implementing surfaces located

The machine surface scan pinned file hashes and exact lines for:

- `db/migrations/0041_settlement_freight_contract_reconciliation.sql`: freight transaction bridge with linehaul/accessorial amounts, loaded/empty miles, approval states, and unique provider/external-record/revision identity.
- `lib/actions/settlements.ts`: source control totals, reconciliation record creation, settlement reversal workflow, payment reversal linkage, and a `bank_reconciliation` evidence type used for management correction review.
- `db/migrations/0040_settlement_escrow_operational_accounting.sql`: settlement-line reversal linkage and documented-basis constraints.
- `db/migrations/0012_journal_reversal_integrity.sql` and `0013_reversal_posting_function.sql`: posted-journal immutability, linked reversal requirements, transactional posting, and posting-batch replay prevention.
- `lib/integrations/csv.ts`, `idempotency.ts`, `contracts.ts`, and `datatruck-import.ts`: CSV validation/control totals, idempotent operation replay, mock-only provider contracts, duplicate detection, import control-total reconciliation, and fail-closed settlement-line import behavior.
- `lib/finance/engine.ts` and `lib/finance/ancillary.ts`: hybrid scenario engine, carrier/equipment-entity separation, ancillary double-count controls, approved/unapproved buckets, and actual-vs-projected primitive.
- `lib/performance/analytics.ts`: forecast-benefit estimation primitive and correlation tooling.
- `db/migrations/0053_ancillary_revenue_optional_services.sql` plus `app/(authenticated)/ancillary-revenue/page.tsx`: maintenance/repair order economics with parts, labor, vendor expense, selling price, generated gross margin, agreement-inclusion constraint, and UI display.

## Verdicts

Verdict meanings match tranche 1. In particular, **FAIL — evidence gap** means the exact canon acceptance evidence was not found; it is not a claim that no adjacent capability exists.

### CO02 / CO04 deeper financial-truth and reconciliation inventory

| control objective | verdict | evidence / limitation |
|---|---|---|
| Event-grain freight source records linked to settlement | **PASS (static surface only)** | Freight transaction schema exists with amount, mileage, approval, settlement linkage, and unique source revision identity. Runtime import-to-settlement behavior not executed. |
| Posted financial corrections append reversals rather than silently mutate | **PASS (static surface only); runtime INCONCLUSIVE** | Journal immutability/reversal triggers and settlement reversal workflow are present. Database enforcement was not executed locally. |
| Posting batch double-post prevention | **PASS (static surface only); runtime INCONCLUSIVE** | Transactional posting function rejects already-posted/rejected batches. Database enforcement not executed. |
| CSV/import control totals, duplicate detection, malformed input rejection | **PASS (executed, synthetic adapter scope)** | Included in 87/87 pure/mock test pass. |
| Idempotent integration operation replay and conflicting-key rejection | **PASS (executed, development mock primitive)** | Included in 87/87 pure/mock test pass. Store is explicitly development-only; real adapter atomic store remains unproven. |
| Synthetic provider reconciliation diffs never auto-apply settlement/legal/financial state | **PASS (executed, mock-only)** | Included in 87/87 pure/mock test pass, including fuel/TMS signature-shaped reconciliation diffs. |
| Unsupported settlement-line import fails closed | **PASS (executed)** | Datatruck CSV test verifies settlement-line rows fail closed rather than being silently imported. |
| Exact universal integration acceptance: 1,000 rows replayed twice produce 1,000 unique eligible records | **FAIL — evidence gap** | No exact 1,000-row replay fixture was found. Smaller synthetic idempotency/replay controls pass, but they do not satisfy the exact acceptance evidence. |
| Exact earned/invoiced/collected bridge fixture | **FAIL — evidence gap** | Tranche-2 tracked-surface scan found zero matching files for the exact bridge/evidence needles. |
| Restricted cash and bank transaction ingestion/reconciliation acceptance | **FAIL — evidence gap** | Zero tracked files matched restricted-cash or bank-transaction needles. `bank_reconciliation` exists as a correction-evidence type, but no bank-event ingestion/subledger acceptance fixture was located. |
| Exact true-load profitability fixture | **FAIL — evidence gap remains** | Freight schema contains loaded/empty miles, but the exact loaded/all-mile RPM/deadhead/cost/contribution fixture remains absent as reported in tranche 1. |

### CO12 — managed owner-operator services and settlement

| control objective | verdict | evidence / limitation |
|---|---|---|
| Configurable managed owner-operator compensation/retention model | **FAIL — evidence gap** | Tranche-2 scan found zero tracked files matching the exact managed-owner-operator-services/configuration needles. Correction/narrowing after the broader CO surface-matrix scan: generic `managed owner-operator` design-contract mentions do exist in `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` and `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md`, but those documents are explicitly design-only and no implementing configurable compensation/retention surface was located. Existing `program_options` evidence covers the lease-purchase program structures, not the managed-OO model. |
| Itemized services, included-vs-optional status, refusal/duplicate/accessorial/dispute/no-load/correction acceptance sequence | **INCONCLUSIVE / mostly evidence gap** | Ancillary service machinery exists and is partially tested, but the exact CO12 acceptance sequence and M3 fixture identifiers were not found. |
| Counsel/CPA pre-activation separation | **INCONCLUSIVE** | Approval/gate machinery exists in adjacent ancillary/legal surfaces, but no CO12-specific managed-OO activation surface was located. |

### CO14 — hybrid financial truth, shop economics, portfolio intelligence

| control objective | verdict | evidence / limitation |
|---|---|---|
| Shared scenario engine separates carrier/equipment entity economics | **PASS (executed, partial)** | Financial-engine tests passed, including fleet separation baselines and entity allocation cases. |
| Ancillary opportunity double-count controls and approved/unapproved separation | **PASS (executed, partial)** | Financial-engine and ancillary scope tests passed, including no double-counting of legacy services and no headline credit for pending/rejected services. |
| Actual-vs-projected primitive treats missing data as insufficient rather than zero | **PASS (executed, narrow primitive)** | Financial-engine test passed exact favorable/unfavorable/on-forecast behavior; tranche-2 positive probe executed missing-projected, missing-actual, and missing-both inputs and all returned the insufficient-data control. This is not a complete outcome ledger. |
| Maintenance/shop order economics: parts, labor, vendor cost, selling price, gross margin, agreement inclusion | **PASS (static surface only)** | Schema and UI tokens exist with generated gross margin and agreement-inclusion constraint. Runtime behavior not executed. |
| Unified gross freight handled / recognized revenue / retention / actual costs / principal / liability / net cash separation | **INCONCLUSIVE / likely evidence gap** | Separate settlement, journal, ancillary, and scenario surfaces exist, but no unified CO14 truth contract was located or executed. |
| Intercompany elimination acceptance fixture | **FAIL — evidence gap** | Zero tracked files matched exact intercompany-elimination or internal-repair-transfer needles. Intercompany accounts exist, but the acceptance behavior was not found. |
| Matched cohort hybrid LP/OO/company-truck comparison | **FAIL — evidence gap** | No exact matched-cohort or three-model comparison fixture was located. |

### CO19 / CO09-overlap — outcome and independent financial evidence

| control objective | verdict | evidence / limitation |
|---|---|---|
| Forecast benefit kept distinct from actual profit | **PASS (executed, narrow primitive)** | `performance-analytics` test passed: forecast benefit components are separate from actual profit. The analytics UI also labels associations as non-causal, but UI runtime was not executed. |
| Missing actual/projected data not treated as zero | **PASS (executed, narrow primitive)** | Tranche-2 positive probe executed missing-projected, missing-actual, and missing-both inputs; all returned insufficient-data rather than zero-valued outcomes. |
| Shared outcome/value ledger separating estimate, verified action, observed outcome, causal attribution, actual contribution, cost avoidance, cash timing, capacity value, and realized cash savings | **FAIL — evidence gap** | Zero tracked files matched outcome/value-ledger needles. No implementing ledger surface was located. |
| No double counting across overlapping recipes/benefit IDs | **INCONCLUSIVE / evidence gap** | No recipe/outcome registry implementing the CO19 contract was located, so overlap behavior cannot be verified. |
| Subscription/execution cost subtraction in customer net value | **FAIL — evidence gap** | No customer-net-value or subscription-cost subtraction surface was located. |
| Independent shadow settlement reconciliation to externally calculated amounts | **INCONCLUSIVE** | Golden settlement tests independently reconcile math, but pilot/shadow settlement evidence against signed policies and independent accounting was not found or executed. |

## Interpretation

1. Tranche 2 materially strengthens positive evidence for synthetic integration contracts, idempotent replay, reconciliation diffs, scenario portfolio math, ancillary double-count controls, and forecast-vs-actual primitives.
2. The exact CO04/CO12/CO14/CO19 acceptance surfaces remain mostly absent. The most precise gap class is **missing canon acceptance evidence**, not proof of runtime misbehavior.
3. Several adjacent capabilities are real but narrower than canon: freight transactions exist, but not exact true-load profitability; integration mocks reconcile diffs, but not the 1,000-row universal acceptance; maintenance orders have economics fields, but not intercompany elimination; performance benefit estimation exists, but not an outcome/value ledger.
4. Database-backed enforcement and UI behavior must be validated in a properly provisioned cloud/heavy-validation environment. This lane host cannot honestly pass those controls.

## Next Dana actions

1. Commit this tranche and heartbeat under `lane-evidence/dana/` only.
2. Continue financial backlog with a compact requirement-to-surface matrix for CO01-CO20 so later lanes can distinguish implemented, partial, absent, and deferred-later-phase scope.
3. Then begin security-priority CO verification, starting with tenant isolation, audit immutability, integration credential/writeback boundaries, and public-repository secret/example-purity controls that can be machine-checked without database access.
