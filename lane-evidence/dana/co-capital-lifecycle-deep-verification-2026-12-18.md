# DANA — CO03/CO07 capital/lifecycle deep verification tranche (2026-12-18)

**Lane:** dana  
**Execution HEAD:** `0dbb44c48fac6f168b6ed08d649ad32e17142f62`  
**Canon refresh:** read `freeze-violation-enforcement-ruling-2026-12-18.md`, `staging-abort-rebuild-ruling-2026-12-18.md`, `assembly-window-authorization-2026-12-18.md`, and `lane-evidence-additivity-clarification-2026-12-18.md` before starting.  
**Continuity check:** `git diff 29767330fe834956428afd5abb8e68cc691c22fc HEAD -- app lib db tests scripts docs/evidence` produced zero files after the enforcement restoration. Dana's prior product-surface evidence therefore remains byte-continuous at this HEAD for those surfaces.  
**Scope:** deeper verification of unresolved CO03 contractor financial-health/ownership and CO07 fleet-capital gaps. This is evidence production only, not certification, release approval, or a substitute for exact-SHA heavy validation.

## Environmental boundary

This host still has no usable local `.env` database role matrix, no Docker daemon, and no production Next build. Consequently:

- Dana did **not** execute DB-backed payment reversal restoration, settlement reversal journals, duplicate/conflicting VIN constraints, overlap exclusion constraints, related-party transfer blocking, dispute workflow writes, RLS, or migration behavior locally.
- DB-dependent behavior remains **INCONCLUSIVE** even where migrations, actions, and tests are statically strong.
- Pure TypeScript execution below certifies only pure/local primitives.
- Static scans prove exact needle/byte presence at the recorded HEAD. Zero-hit scans are evidence gaps, not mathematical proof that no differently named implementation exists.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-capital-lifecycle-deep-positive.mts` | `d2ebaa9fa7c4100250a2174424baa0836fbc4499c52b57bb65ca3fe6afaa509c` |
| `probe-output/co-capital-lifecycle-deep-positive.json` | `3a55038f7150b1308546198e5ae7d1fbecc485b5790ff44f526c47b5f493ad4f` |
| `probe-output/co-capital-lifecycle-deep-positive-run.txt` | `4b354625745e470467684662a33c4fbd5111af0cc4cd3670420b791220e57395` |
| `probe-co-capital-lifecycle-deep-static.mjs` | `95683babb404ab5af21e4af743aaf47767ca778e23dba459ee04f1312b6e4067` |
| `probe-output/co-capital-lifecycle-deep-static.json` | `dfcb942a67bb7309e5b56a2c98498b73ef24ee42f60af34c9849a119ce4a6116` |
| `probe-output/co-capital-lifecycle-deep-static-run.txt` | `8699ec4c539df26146f347c3b66f122206c14e73d152d690e1dae8f21fabfab1` |
| `probe-output/co-capital-lifecycle-deep-vitest.txt` | `18f2ac67bb97e187516613d0cbe2187db176370b0189b656165ee015764fce69` |

## Reproduction commands

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-capital-lifecycle-deep-positive.mts
node lane-evidence/dana/probe-co-capital-lifecycle-deep-static.mjs
./node_modules/.bin/vitest run tests/unit/equipment-group.test.ts tests/unit/performance-scoring.test.ts --pool=forks --maxWorkers=1
```

## Executed positive evidence — narrow pure scope

The deep positive probe passed all five control groups (`pass=true`).

### 1. Canonical ownership arithmetic — PASS, pure primitive only

Executed against `lib/lifecycle.ts`:

- synthetic principal model with $80k original principal, $48k principal repaid, and $32k remaining principal reconciled exactly;
- remaining principal divided by an $800 weekly principal component produced exactly 40 remaining weekly principal rows;
- a $1,000 payment composed of $800 principal and $200 financing changed remaining principal by exactly $800, while financing/payment totals moved by their exact separate components;
- level-payment allocation totaled exactly to principal and financing components without drift;
- ownership progress language expressly denies vested-equity interpretation unless the approved legal structure provides it.

This is stronger than the prior tranche because the exact canon-shaped ownership vector has now been executed through the product pure functions. It still does not execute posted-payment reversal persistence or contractor-facing UI behavior.

### 2. Canonical acquisition-cost vector — PASS, pure primitive only

Executed against `equipmentAcquisitionModel`:

- acquisition components $56k purchase + $1k buyer fees + $2k transport + $5k reconditioning, with all other landed-cost components zero, produced exact total landed cost of $64k;
- fair-market estimate input of $80k was preserved;
- Dana independently derived the estimate-minus-landed-cost spread as exactly $16k;
- the output control language separates one-time equipment-sale economics from recurring revenue.

Important limitation: the product output does **not** expose a first-class estimated-resale-spread/potential-spread field. The $16k value is derived from two product outputs, not itself a labeled canonical output with an explicit not-realized-income control.

### 3. Financing principal separation — PASS, narrow pure primitive

Executed zero-interest equipment financing behavior: zero financing charges, zero final principal, explicit control language that principal repayment is not profit, and explicit unapproved-production-terms boundary.

### 4. Performance/fairness adjacent controls — PASS, narrow pure primitives

Executed against the performance engine:

- equal event rates at different exposure denominators produced the same metric score;
- missing and disputed observations were withheld rather than scored;
- sparse data produced `insufficient_data` rather than perfect/zero-violation treatment;
- prohibited adverse-action explanatory text remained present;
- a critical safety ceiling remained effective even when all category inputs were otherwise perfect.

These are adjacent fairness controls. They are not the exact CO03 business-health weight model.

### 5. Scenario-registry boundary — PASS, adjacent fail-closed primitive

A valid adjacent financial-scenario payload was accepted by validation, while an unsupported generic annual project cash-flow input was rejected as an unsupported input. This is useful fail-closed schema evidence, but it also confirms that the current scenario registry does not expose the required generic project-flow contract.

### Repository Vitest corroboration

`tests/unit/equipment-group.test.ts` and `tests/unit/performance-scoring.test.ts` passed **2/2 files, 36/36 tests** at the execution HEAD.

## Static scan results

The scan covered 678 product/test/script/schema files.

### Exact canon fixture scan — zero hits

All exact fixture needles scanned had zero hits, including the canonical generic NPV value, payback vector, business-health composite value, ownership-fixture phrasing, and acquisition/resale phrasing variants. This does not contradict the pure execution above: Dana executed those vectors dynamically through pure functions; the repository does not contain exact canonical fixture acceptance tests or golden evidence for them.

### Semantic scan — broad canon vocabulary absent

Only one semantic needle hit occurred (`restricted documents`). Zero hits remained for the scanned vocabulary around:

- asset lineage export, cost-basis reconciliation, placed-in-service date, lienholder, carrying amount, estimated proceeds, depreciation policy;
- duplicate acquisition invoice, conflicting VIN/title wording, related-party transfer review;
- generic annual project cash flow, payback years, unlevered/levered separation, repair-vs-replace, auction-vs-market, owned-vs-contractor, shop expansion, downside sensitivity, multiple IRR, residual-once, idle capacity, and missing-cost controls;
- financial-stress suspension/termination prohibition as an operational enforcement surface;
- unsupported rent displayed as amortization;
- contractor-facing balance detail, signed prerequisite/duplicate assignment lifecycle language, personal-finances visibility, discrepancy appeal language, contested source language;
- exact business-health category weight vocabulary;
- historical-contract reproducibility after draft-policy change, unapproved signature template/data-consent/unreviewed-financing/partner-referral gating language.

Co-occurrence scans found:

- one broad asset-economics candidate file (`scripts/simulate-lifecycle.ts`), manually triaged as simulation/portfolio machinery rather than a complete canonical asset economics surface;
- zero files satisfying the broad capital-scenario vocabulary set;
- zero files satisfying the broad lifecycle-fairness vocabulary set.

The lifecycle-fairness co-occurrence scan is intentionally strict; independent narrower fairness/dispute surfaces do exist and are inventoried below.

### Strong adjacent surfaces found

All expected adjacent-surface needles were present (`missingExpectedSurfaceNeedleCount=0`).

#### Payment reversal integrity

- migration `0139` establishes append-only payment evidence/idempotency surfaces;
- migration `0234` requires payment/reversal typing, one reversal per original, no reversing a reversal, exact mirror lineage, and settlement-line linkage;
- `lib/lifecycle/purchase-payment-allocation.ts` implements reversal application with signed netting, accrual reversal, and prior installment status restoration;
- DB-backed tests exist for exact reversal restoration, rejection when original applications are missing, settlement-funded reversal journaling, RLS, append-only posture, and machine linkage validation.

Dana did not execute these DB tests locally.

#### Dispute/appeal and fairness machinery

- `performance_score_disputes` schema includes appeal/review state, contractor response, and independent-review-required metadata;
- `submitPerformanceDisputeAction` is contractor-scoped and reference-validating;
- `reviewPerformanceDisputeAction` requires review permission, decision text for decision states, optimistic row versioning, and blocks self-review through the `independent-dispute-review-required` path;
- contractor portal performance surfaces disclose data coverage and dispute entry;
- DB-backed schema tests exist for protected contractor dispute submission and blocking contractor manipulation of scores/source evidence.

This is materially stronger fairness machinery than a simple disclosure-only surface, but runtime behavior remains locally inconclusive.

#### Legal characterization and unsupported-rent boundary

- purchase activation/title workflow migrations contain counsel-characterization blocking gates;
- `purchaseScheduleSummary` expressly labels payment progress as contractual progress rather than vested equity.

Dana did not execute an end-to-end unsupported-rent contract negative path or UI rendering path.

#### Asset acquisition integrity

- acquisition records store componentized landed cost with an exact schema checksum;
- equipment history events include acquisition/valuation/reconditioning/disposition/title event types and append-only evidence;
- equipment units have tenant-scoped unique VIN and title-status fields;
- assignment overlap prevention exists both as trigger machinery and exclusion constraints;
- related-party financing control matrix includes evidence-backed unblock and independence non-inference controls.

Missing canon-level fields/vocabulary remain significant: no first-class lienholder, placed-in-service, carrying amount, estimated proceeds, depreciation-policy, cost-basis-reconciliation export, or asset-lineage export implementation was found.

#### Financial scenario registry

- versioned financial scenarios and append-only scenario events exist;
- validation rejects unsupported inputs fail-closed;
- approval/archive/delete transitions are permissioned and audited.

This registry currently stores the existing broad financial input shape. It is not evidence of the required generic capital project scenario contract with annual cash flows, tax/debt/working-capital assumptions, residual handling, payback, downside sensitivity, and unlevered/levered separation.

## Verdicts

| item | Dana verdict | basis / boundary |
|---|---|---|
| CO03 exact ownership principal model | **PASS — narrow pure primitive** | Exact vector executed through `purchaseScheduleSummary`/`allocateLevelPayment`; not DB/posted-payment evidence. |
| CO03 payment split principal/interest separation | **PASS — narrow pure primitive** | $800/$200 component movement exact. |
| CO03 reverse posted payment and exact restoration | **INCONCLUSIVE — strong static surface** | Reversal constraints/actions/tests exist, but DB execution unavailable locally. |
| CO03 unsupported rent not amortized/displayed as ownership | **PARTIAL static / runtime inconclusive** | Counsel gates and non-vested-equity wording exist; no end-to-end unsupported-rent negative UI/contract execution. |
| CO03 contractor discrepancy appeal/review | **ADJACENT-SURFACE / DB runtime inconclusive** | Real dispute submission/review schema/actions exist, including independent-review enforcement; not executed locally. |
| CO03 missing/disputed performance data fairness | **PASS — narrow pure primitive** | Missing/disputed observations withheld; sparse composite insufficient; exposure normalized. |
| CO03 critical safety exception visibility | **PARTIAL-EXECUTED narrow primitive** | Safety ceiling/review state remains effective in pure composite; UI/operational visibility not executed. |
| CO03 exact business-health weight example | **FAIL — evidence gap** | Exact composite/fixture scan zero; existing performance category model is a different taxonomy/weighting scheme. |
| CO03 financial-stress prohibition as operational enforcement | **FAIL/PARTIAL — evidence gap** | Advisory/prohibited-use text exists, but no technical lifecycle guard or executable proof was found that stress state cannot drive suspension/termination. |
| CO03 contractor personal-finance visibility/permission matrix | **PARTIAL static / DB inconclusive** | RLS and dispute surfaces exist; no cross-contractor live-fire execution by Dana. |
| CO07 exact acquisition/reconditioning cost vector | **PASS — narrow pure primitive** | Exact $64k landed-cost vector executed. |
| CO07 estimated resale spread characterization | **PARTIAL** | $80k estimate and $64k cost allow exact $16k derivation, but no first-class spread field or explicit canonical not-realized-income control was found. |
| CO07 asset lineage/cost-basis export | **PARTIAL static / incomplete** | Append-only equipment history and acquisition component schema exist; canonical export/depreciation/carrying/lien/placed-in-service surfaces absent. |
| CO07 duplicate acquisition invoice control | **FAIL — evidence gap remains** | No acquisition-invoice field/control found in equipment acquisition schema; ancillary invoice uniqueness remains adjacent only. |
| CO07 conflicting VIN/title control | **PARTIAL static / DB inconclusive** | Unique VIN and title-status/issue surfaces exist; no executed duplicate/conflict matrix. |
| CO07 overlapping assignment control | **PARTIAL static / DB inconclusive** | Trigger/exclusion constraints exist; not executed locally. |
| CO07 related-party transfer review | **PARTIAL static / runtime inconclusive** | Financing related-party control matrix exists; no end-to-end asset transfer blocking execution. |
| CO07 generic annual-flow NPV/IRR/payback scenario contract | **FAIL — evidence gap remains** | Exact scan zero; no capital-scenario co-occurrence; unsupported project cash-flow input rejected; existing equipment-group NPV is specialized monthly portfolio machinery, not the generic canon contract. |
| CO07 downside sensitivity / no-or-multiple IRR / residual-once / idle-capacity / missing-cost matrix | **FAIL/PARTIAL — canonical evidence absent** | Existing IRR-null control and stress portfolio tests are narrow adjacent primitives only; exact canonical matrix absent. |

## Corrections/refinements to prior Dana findings

1. The exact ownership principal vector is now **executed pure evidence**, not merely adjacent arithmetic.
2. The exact acquisition-cost vector is now **executed pure evidence**, although the estimated-resale-spread presentation remains incomplete.
3. Performance dispute/appeal machinery is stronger than mere policy text: schema, contractor submission, permissioned review, optimistic concurrency, audit, and self-review blocking exist. Runtime DB proof remains unavailable locally.
4. The financial scenario registry is real but remains adjacent; its fail-closed rejection of generic project-flow input confirms it does not currently expose the CO07 canonical capital-project contract.

## Highest-value next verification target

When a compliant scratch/heavy-validation estate is available, execute this matrix in order:

1. posted purchase payment → exact installment application → settlement/payment reversal → signed reversal applications → prior installment statuses restored → accrual/journal lineage exact → original payment immutable;
2. duplicate acquisition invoice, duplicate/conflicting VIN/title, overlapping assignment, concurrent overlap, and related-party transfer blocking;
3. contractor submits dispute; another contractor cannot read it; self-review is blocked; independent reviewer decision is audited; missing/disputed source remains excluded;
4. unsupported/rent-characterized contract cannot activate or render as amortized ownership;
5. versioned scenario save/approval/archive events with exact hashes and append-only audit;
6. if authorized implementation later exists, generic annual-flow NPV/IRR/payback fixture plus downside/residual/missing-cost/idle-capacity matrix.

## Non-claims

1. No production readiness, certification, deployment, activation, legal approval, accounting approval, or pinned binding-run claim.
2. No claim that DB-backed reversal, dispute, RLS, migration, overlap, or journal behavior executed locally.
3. No claim that pure acquisition/ownership arithmetic satisfies full CO03/CO07 canon scope.
4. No confidential CO source text is republished verbatim here.
