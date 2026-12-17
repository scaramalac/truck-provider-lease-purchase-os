# Dana lane — financial CO verification tranche 1

Generated: 2026-12-17T17:45:00Z  
Lane: `dana`  
Repository: `scaramalac/truck-provider-lease-purchase-os`  
Branch: `devin/phase11-ancillary-election-consent`  
Exact product baseline inspected/executed: `72b052ea403831147996df1dce8efda8474860ab`

## Scope and source custody

This tranche covers the financial-priority canon orders CO02, CO03, CO04, and CO07 only. CO12, CO14, and CO19 remain queued; no verdict is implied for them here.

The CO source documents are confidential host-local planning materials, not repository canon. They were read from `C:\Users\scara\v5-docs\change-orders\`. This report intentionally uses short requirement labels rather than republishing requirement text. Source identity is pinned in `probe-output/co-inventory.json`, including per-file SHA-256 hashes and byte counts.

## Execution environment and hard boundary

- No product file was modified. All writes are confined to `lane-evidence/dana/`.
- Pure TypeScript probes and pure unit tests were executed locally.
- Database-backed acceptance behavior was not executed because this lane host had no `.env`, no `DATABASE_URL*`/PostgreSQL environment variables, and no Docker CLI available. That is an environmental limitation and is recorded as INCONCLUSIVE, not as a product pass or product failure.
- The local checkout remained at the exact baseline above while these probes ran. Shared-branch later commits do not invalidate or extend this exact-SHA evidence.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-inventory.mjs` | not re-hashed in this tranche; inventory output below is the operative machine artifact |
| `probe-output/co-inventory.json` | `6217884f48cc5ecdff530a22e592e09a69d564788db3b29df333dabd3f7d6fc3` |
| `probe-co-financial-positive.mts` | `cea770a57d11839773c54abf0bd9984f1a4de5b6d41358d5b2eea67c38581a79` |
| `probe-output/co-financial-positive-controls.json` | `6cd38420e72a34527bb7d51ac36b255c4fc004e1b9466a2f19205379c5467c83` |
| `probe-output/co-financial-positive-run.txt` | `e6fdb7c0dbc76683f2dbccadf0649375ce955dc8527747402cd6801bec173728` |
| `probe-output/financial-assurance-golden-vitest.txt` | `debb9a3c7d3dc1971e13f0074b107e0c7981167c8b5b67044e0c3e800d9f7d86` |
| `probe-output/settlement-protected-floor-waterfall-vitest.txt` | `1a56a09ad3c1b7961e0e6645207e05440803f9e6607c62d8ac6d9136a743a793` |
| `probe-output/co-acceptance-absence-scan.txt` | `3fe74146a48db0523c598ccfc65d05bcb0f3fb0e2f02fda877e8e7bf729f0ecc` |
| `probe-output/co04-reconciliation-integration-scan.txt` | `4f02aff58fb166d32aefabe148cb199f1d717643d1c3e2463387102b69906fc5` |

## Reproduction commands

Run from repository root at the exact baseline above:

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-financial-positive.mts
npx vitest run tests/unit/financial-assurance-golden.test.ts --reporter=verbose
npx vitest run tests/unit/settlement-protected-floor-waterfall.test.ts --reporter=verbose
git grep -n -E '3\.53535|2\.71318|23\.2558|822\.90|1277\.10|-100000,[[:space:]]*30000' -- app lib tests db scripts
git grep -n -i -E 'restricted cash|bank transaction|unbilled|duplicate bank|earned.*invoiced.*collected|reserve opening|1,000 unique|1000 unique|replay.*twice|late correction|credential revocation|unmapped driver' -- app lib tests db scripts
```

Note: `npx tsx` hung in this Windows lane host; direct `./node_modules/.bin/tsx` executed successfully. This is recorded as host tooling behavior, not product behavior.

## Executed positive evidence

1. Financial probe: exit 0, five positive controls passed in `co-financial-positive-controls.json`.
2. `tests/unit/financial-assurance-golden.test.ts`: exit 0, 9/9 tests passed. Covered exact settlement arithmetic, escrow actual/actual interest, equipment financing allocation, underpayment allocation, payoff, and deferral vectors against independent references and stored golden vectors.
3. `tests/unit/settlement-protected-floor-waterfall.test.ts`: exit 0, 13/13 tests passed. Covered deterministic waterfall ordering, protected floor, partial deferral, reserve skip semantics, recoupment cap, dispute freeze, exception classifications, and prohibited security-escrow input rejection.

## Verdicts by canon objective

Verdict vocabulary:

- **PASS (executed)** means a positive or negative control was actually executed at the exact baseline and matched the independently expected result.
- **PASS (static surface only)** means implementing schema/code tokens exist at pinned lines, but runtime/database behavior was not exercised.
- **INCONCLUSIVE** means a required behavior exists only partially in evidence or could not be executed in this environment.
- **FAIL — evidence gap** means the required exact acceptance fixture/evidence was searched for and not found in tracked `app/`, `lib/`, `tests/`, `db/`, or `scripts/`. This is a canon-compliance evidence failure, not a claim that no nearby product capability exists.

### CO02 — authoritative financial and true load profitability

| control objective | verdict | evidence / limitation |
|---|---|---|
| Exact percentage split arithmetic for the two historical planning percentages | **PASS (executed)** | `percentOfCents` returned exact integer-cent results in the financial probe. |
| Separately payable accessorial remains outside percentage base | **PASS (executed)** | Probe showed contractor compensation equals exact base percentage plus the separate accessorial amount for both tested percentages. |
| Effective-dated policy registry, approval metadata, immutable terms, overlap prevention, canonical program options | **PASS (static surface only)** | `db/migrations/0001_foundation.sql` lines identified in the probe surface scan: config effective dates, approval fields, immutable terms trigger, overlap prevention, program table, and canonical program codes. Runtime migration/database enforcement not executed. |
| Production settlement creation binds contractor percentage from configured program options rather than caller input | **PASS (static surface only)** | `lib/actions/settlements.ts` lines identified in the probe surface scan include the program join and `contractorPercent: Number(program.contractor_percent)`. Runtime authorization path not executed. |
| Unknown/unapproved policy blocks posting while historical reads remain available | **INCONCLUSIVE** | The settlement query contains an approval-status predicate, but database-backed negative and historical-read behavior was not executed. |
| Midweek effective-date rate change and reversal acceptance cases | **INCONCLUSIVE** | No exact midweek acceptance fixture was found by the probe scan. Reversal-aware schema/tests exist elsewhere, but the exact canon acceptance behavior was not executed end-to-end. |
| Exact true-load profitability fixture (loaded/all-mile RPM, deadhead, variable cost, contribution) | **FAIL — evidence gap** | `co-acceptance-absence-scan.txt` found none of the exact acceptance constants in tracked product/test surfaces. `lib/kpi.ts` contains a general deadhead formula, but no exact canon fixture or all-mile contribution evidence was located. |
| Event-grain booked/completed/recognized/invoiced/collected/disputed/payable/restricted separation | **INCONCLUSIVE / likely evidence gap** | Some settlement and reconciliation surfaces exist, but this tranche did not locate a unified event-grain truth bridge or execute its acceptance fixtures. Needs a dedicated deeper scan before final CO02 disposition. |
| Append corrections rather than silently mutate posted financial records | **INCONCLUSIVE** | Mutation-prevention surfaces were not fully inventoried or executed in this tranche. |

### CO03 — contractor financial health and ownership

| control objective | verdict | evidence / limitation |
|---|---|---|
| Ownership principal progress subset: original principal, repaid principal, outstanding principal, principal-only effect of split payment | **PASS (executed)** | `purchaseScheduleSummary` probe produced the expected remaining principal and financing-paid split; control text says the amounts are not vested ownership equity. |
| Weekly principal reduction horizon arithmetic | **PASS (executed, independent arithmetic subset)** | Probe independently derived the horizon and verified the remaining principal input; it did not prove a product UI renders that horizon. |
| Equipment financing allocation/payoff vectors | **PASS (executed)** | Included in the 9/9 financial-assurance golden test run. |
| Reversal of posted payment restores balance exactly | **INCONCLUSIVE** | Reversal-aware linkage migrations/tests exist, but database-backed execution was unavailable on this lane host. |
| Unsupported rent contract must not be displayed as amortization | **INCONCLUSIVE** | Ownership-control wording exists in pure code; no UI/contract-characterization negative path was executed. |
| Missing expense data distinguished from zero | **INCONCLUSIVE** | `tests/unit/kpi-operating-calculations.test.ts` contains database-backed assertions for incomplete expense records, but it was not executed due missing database environment. |
| Financial stress flag cannot suspend/terminate contractor | **INCONCLUSIVE** | Not assessed in this tranche. |

### CO04 — revenue leakage and financial exceptions

| control objective | verdict | evidence / limitation |
|---|---|---|
| Protected settlement deduction exception waterfall, deferral/recoupment/dispute handling | **PASS (executed, partial CO04 support)** | 13/13 waterfall tests passed. This supports financial exception control maturity but does not itself satisfy the CO04 revenue-leakage acceptance fixtures. |
| Earned/invoiced/collected bridge acceptance fixture | **FAIL — evidence gap** | `co04-reconciliation-integration-scan.txt` found no matching earned/invoiced/collected or unbilled acceptance evidence in tracked surfaces. |
| Restricted cash versus reserve liability fixture and duplicate bank transaction control | **FAIL — evidence gap** | Scan found no restricted-cash/bank-transaction acceptance evidence. Escrow reconciliation surfaces exist (`lib/actions/escrow.ts` writes reconciliation records), but restricted-cash/bank ingestion evidence was not located. |
| Universal integration replay/idempotency acceptance fixture | **FAIL — evidence gap** | Scan found no matching 1,000-row replay, late-correction, credential-revocation, or unmapped-driver fixture evidence in tracked surfaces. |
| Escrow subledger-to-ledger reconciliation surface | **PASS (static surface only)** | `lib/actions/escrow.ts` surface scan located reconciliation insert and account mapping logic. Runtime reconciliation not executed. |

### CO07 — fleet capital, digital twin, predictive financial core

| control objective | verdict | evidence / limitation |
|---|---|---|
| Acquisition cost basis arithmetic and estimated-resale spread distinguished from realized income | **PASS (executed, partial)** | `equipmentAcquisitionModel` produced the expected landed acquisition cost from purchase, fees, transport, and reconditioning inputs; the probe independently derived the resale spread. Product control text distinguishes sale margin and principal recovery. This does not prove every UI disclosure path. |
| Duplicate invoice, conflicting VIN/title, overlapping assignment, related-party transfer review requirements | **INCONCLUSIVE** | Not assessed in this tranche. |
| Ownership schedule subset | **PASS (executed)** | Same `purchaseScheduleSummary` evidence as CO02/CO03. |
| Specialized equipment-group NPV/IRR machinery exists | **PASS (static surface only)** | `lib/finance/equipment-group.ts` surface scan located portfolio projection, NPV, IRR output fields, and no-solution IRR handling. |
| Generic deterministic annual-flow NPV/IRR/payback acceptance surface | **FAIL — evidence gap** | Probe independently computed the canon reference values, but no exported generic NPV/IRR acceptance surface taking the exact annual flows was located, and the exact vector was absent from tracked surfaces. Specialized monthly equipment-group projection machinery is not evidence of the generic acceptance surface. |

## Interpretation and next actions

1. Strong executed evidence exists for exact settlement arithmetic, deduction waterfall behavior, escrow interest arithmetic, ownership/payoff arithmetic, and the CO07 acquisition landed-cost subset.
2. The largest financial canon gaps are not yet code defects proven by execution; they are acceptance-evidence gaps: exact true-load profitability, revenue-stage/restricted-cash/bank reconciliation, integration replay, and generic annual-flow NPV fixtures were not found.
3. Database-backed behavior must be verified in a cloud validation session or another properly provisioned environment. Lane-host absence of database configuration is environmental and must not be converted into either PASS or FAIL.
4. Next Dana tranche should perform a deeper surface inventory for financial truth/reconciliation terminology before finalizing CO02/CO04 gap classes, then continue CO12/CO14/CO19 and security-priority COs.
