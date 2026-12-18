# DANA — CO02/CO04 financial-truth deep verification tranche (2026-12-18)

**Lane:** dana  
**Execution HEAD:** `29767330fe834956428afd5abb8e68cc691c22fc`  
**Canon refresh:** read `staging-abort-rebuild-ruling-2026-12-18.md`, `assembly-window-authorization-2026-12-18.md`, and `lane-evidence-additivity-clarification-2026-12-18.md` before starting this tranche. Replacement assembly is CTO-managed; Dana performs additive lane-evidence only and does not touch product surfaces.  
**Scope:** deeper verification of the remaining CO02/CO04 financial-truth gaps: true load profitability, event-grain revenue-stage bridge, restricted-cash/bank reconciliation, universal integration replay, and reconciliation exception machinery. This is not a certification decision and not a substitute for pinned binding validation.

## Environmental boundary

This host still has no usable local `.env` database role matrix, no Docker daemon, and no production Next build. Consequently:

- Dana did **not** execute DB-backed reconciliation lifecycle tests, settlement approval hard-blocks, escrow reconciliation writes, import replay, RLS, or migration constraints locally.
- DB-dependent behavior remains **INCONCLUSIVE** even where strong migration/test source exists.
- Pure Vitest below certifies only the executed pure financial-engine/ancillary scope.
- Static scans prove exact byte/needle presence or absence at the recorded HEAD. Zero-hit scans are evidence gaps, not mathematical proof that no differently named capability exists.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-financial-truth-deep-static.mjs` | `c837fb79648d8cedf9f1bcc4d217d254c760dfc5e7bd57413b46046420aa88a4` |
| `probe-output/co-financial-truth-deep-static.json` | `2a2154a062b2c1865842e0791e337f3d511508d44e5f7ed61cc7cd9181f1a613` |
| `probe-output/co-financial-truth-deep-static-run.txt` | `f63f05eda3c4db9a806a51474b347442ca5c2b0381080c4f84670a5fefcf7b68` |
| `probe-output/co-financial-truth-deep-vitest.txt` | `21465a888222741237721d97c52a978c2117732b5cf334cac96d3f2f775cb735` |

## Reproduction commands

```sh
node lane-evidence/dana/probe-co-financial-truth-deep-static.mjs
./node_modules/.bin/vitest run tests/unit/financial-reconciliation.test.ts --maxWorkers=1
```

## Executed positive evidence — adjacent pure financial-engine scope only

`tests/unit/financial-reconciliation.test.ts` passed **1/1 file, 6/6 tests** (`exit:0`). Relevant positive controls included:

- exact ancillary permit charge/cost/gross-contribution regression;
- disabled and legacy-duplicated ancillary services excluded from portfolio contribution;
- government/premium pass-through amounts excluded from commercial profit;
- unapproved ancillary opportunity separated from approved earnings;
- per-program profit bridges reconciling exactly;
- fleet totals reconciling to the same per-program engine without attributing equipment-owner earnings to the carrier.

This strengthens evidence for a shared financial calculation engine and entity separation. It does **not** execute or certify the CO02/CO04 load-to-settlement event-grain bridge, true-load profitability fixture, bank/restricted-cash ingestion, revenue-stage ledger, or universal integration replay matrix.

## Static scan results

The scan covered 686 tracked product/test/script/schema files under `app/`, `lib/`, `db`, `tests`, and `scripts`.

### Exact canon fixture scan — zero hits

All exact canonical fixture needles scanned had **zero hits**, including both decimal and integer-cent representations for the load-profitability vector, the earned/invoiced/collected bridge vector, reserve/restricted-cash variance vector, and 1,000-row replay vector. In particular:

- no exact loaded/all-mile RPM fixture values;
- no exact deadhead/variable-cost/contribution fixture values;
- no exact earned/invoiced/collected/unbilled/outstanding fixture values;
- no exact reserve-opening/deposit/refund/restricted-cash variance fixture values;
- no exact 1,000-rows-replayed-twice/1,000-unique-eligible-records fixture text.

This does not prove a differently expressed fixture cannot exist, but it confirms the exact canon acceptance evidence remains absent at this HEAD.

### Semantic surface scan

Relevant nonzero semantic hits were narrow:

- `loaded_rpm` / `loadedRpm` appears in performance analytics/reporting surfaces.
- `deadhead_percent` appears in KPI definitions/calculation/tests.
- `reserve liability` appears in reserve chart-of-account and settlement/simulation surfaces.
- `bank_transaction` appears only in seed metadata for a `bank_statement` adapter marked `adapter_interface_only` with `liveConnectionConfigured: false`.

Zero hits remained for all-mile RPM, variable-cost/contribution-before-fixed-cost vocabulary, unknown-driver-cost incomplete contribution, zero-denominator-unavailable language, recognized/invoiced/collected/restricted balance schema vocabulary, bank events, duplicate bank handling, restricted cash, unbilled, unexplained variance, inconsistent odometer, credential revocation, unmapped driver, stale flags, source cursor, and late correction.

Co-occurrence scan results:

- zero files contained the full revenue-stage vocabulary set (`booked`, `completed`, `earned`, `recognized`, `invoiced`, `collected`, `disputed`, `payable`, `restricted`);
- zero files contained the full integration-authority vocabulary set (`snapshot`, `cursor`, `backfill`, `replay`, `idempotency`, `source hash`, `late correction`, `deletion`, `revocation`, `health`);
- four files contained the broad load/accessorial/invoice/payment/deduction/allocation/adjustment vocabulary set, but manual triage shows these are settlement/ancillary/legal surfaces, not the required unified event-grain financial truth contract.

### Reconciliation exception machinery — stronger adjacent surface found

All expected needles were present in the following surfaces:

1. `lib/actions/settlements.ts` creates reconciliation records, hard-blocks settlement approval while linked reconciliation rows are `open`/`exception`, exposes `approveReconciliationExceptionAction`, exposes `triageReconciliationOpenAction`, requires a disposition reason, and records settlement journal/purchase-payment control reconciliations.
2. `lib/actions/escrow.ts` records escrow principal/interest reconciliation controls and marks matched versus exception based on source-ledger equality.
3. `db/migrations/0243_reconciliation_exception_disposition.sql` requires reason/actor/timestamp for approved exception dispositions, binds the actor to authenticated management context, makes accepted dispositions immutable, and treats reconciliation records as append-only control evidence.
4. `tests/unit/settlement-reconciliation-approval.test.ts` contains DB-backed tests for approval hard-blocking, attributed disposition plus audit, reason-less rejection without mutation/audit, forged actor rejection, immutability, delete rejection, and migration-owner restore behavior.

This is meaningful CO04-adjacent exception-lifecycle machinery and is stronger than the earliest surface matrix suggested. It still does not satisfy the full CO04 cross-source earned/invoiced/collected/bank/reserve reconciliation acceptance because the required source ingestion and exact fixture bridge were not found.

### Loaded RPM and deadhead surfaces are fragmented, not the canon bridge

- `lib/performance/financial-correlation.ts` computes a loaded-RPM metric from freight performance rows for analytics/correlation.
- `lib/kpi.ts` computes average deadhead percentage from weekly operating mileage records.

These are real adjacent metrics, but they are not a single event-grain load-to-settlement bridge producing loaded/all-mile RPM, variable cost, contribution, missing-driver-cost incomplete state, and zero-denominator unavailable state from the same authoritative financial engine.

## Verdicts

| verification item | Dana verdict | basis / boundary |
|---|---|---|
| CO02 exact percentage/accessorial policy arithmetic | **PASS remains narrow/executed from prior tranches** | Prior exact split and accessorial controls passed. This tranche did not weaken them. |
| CO02 shared financial-engine/entity separation | **PARTIAL-EXECUTED** | Financial-reconciliation 6/6 pure tests passed. This is shared scenario/ancillary engine evidence, not the event-grain load profitability engine. |
| CO02 exact true-load profitability fixture | **FAIL — evidence gap remains** | Exact fixture scan zero. No all-mile RPM/variable-cost/contribution implementation or test evidence found. Loaded RPM and deadhead exist separately but do not satisfy the canon fixture. |
| CO02 event-grain load/accessorial/invoice/payment/deduction/allocation/adjustment contract | **FAIL — canonical evidence absent** | No unified contract surface or full revenue-stage co-occurrence found. Settlement/ancillary surfaces are adjacent only. |
| CO02 booked/completed/earned/recognized/invoiced/collected/disputed/payable/restricted separation | **FAIL — evidence gap** | Zero files contained the full vocabulary set; no implementing stage ledger found. |
| CO04 reconciliation exception lifecycle | **ADJACENT-SURFACE / DB runtime INCONCLUSIVE** | Strong action/migration/test source exists for hard-block, disposition attribution, audit, immutability, and append-only controls. Dana did not execute DB tests locally. This is not yet the full cross-source exception queue required by canon. |
| CO04 earned/invoiced/collected bridge | **FAIL — evidence gap remains** | Exact fixture scan zero; no unbilled/outstanding bridge implementation found. |
| CO04 restricted cash versus reserve liability/bank reconciliation | **FAIL — evidence gap remains** | Reserve liability accounts and escrow subledger/ledger reconciliation controls exist, but no restricted-cash or bank-event ingestion implementation found. `bank_transaction` appears only as adapter metadata in seed. |
| CO04 duplicate bank transaction counted once | **FAIL — evidence gap** | No bank transaction ingestion/deduplication surface found. |
| CO04 universal integration replay/authority matrix | **FAIL — exact acceptance evidence absent** | Existing integration mocks/idempotency are useful small-scope controls, but exact 1,000-row replay, pagination/rate-limit/late-correction/credential-revocation/unmapped-driver/inconsistent-odometer/stale-flag matrix remains absent. |
| CO04 unresolved dispute cannot automatically move money | **PARTIAL adjacent evidence** | Dispute/financial controls exist in settlement machinery, but this tranche did not execute a canon bank/dispute money-movement negative path. |

## Corrections/refinements to prior Dana matrix

1. The earliest matrix's `NO-DIRECT-SURFACE` language around exception/control surfaces is now too broad for CO04: concrete reconciliation exception lifecycle machinery exists in `lib/actions/settlements.ts`, `lib/actions/escrow.ts`, migration `0243`, and `tests/unit/settlement-reconciliation-approval.test.ts`.
2. That machinery is still narrower than canon because it reconciles settlement/escrow control totals rather than a full cross-source TMS/rate confirmation/invoice/remittance/accounting/bank bridge.
3. `bank_transaction` is not entirely absent as a term, but the only hit found is adapter metadata in seed with `adapter_interface_only` and no live connection. It is not bank ingestion implementation evidence.
4. Loaded RPM and deadhead metrics exist separately in performance/KPI surfaces; they must not be counted as the unified true-load profitability acceptance fixture.

## Highest-value next verification target

When a compliant scratch/heavy-validation database estate is available, execute the DB-backed reconciliation matrix:

1. open/exception reconciliation hard-blocks settlement approval;
2. matched reconciliation permits approval;
3. exception disposition requires nonblank reason, exact authenticated actor, timestamp, and audit;
4. reason-less and forged-actor writes fail without mutation;
5. accepted disposition and source-control evidence are immutable;
6. delete is rejected as append-only control evidence;
7. escrow principal/interest reconciliation records exact matched/exception status.

Separately, canon implementation work still needs an authorized product window before verification can close the exact CO02/CO04 fixture gaps. Dana does not propose or perform that mutation under the freeze.

## Non-claims

1. No production readiness, certification, deployment, activation, or pinned binding-run claim.
2. No claim that DB-backed reconciliation controls executed locally.
3. No claim that adjacent settlement/escrow reconciliation machinery satisfies the full CO04 cross-source bank/restricted-cash acceptance.
4. No confidential CO source text or confidential fixture values are republished here.
