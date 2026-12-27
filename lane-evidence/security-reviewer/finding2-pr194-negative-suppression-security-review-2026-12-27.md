# SECURITY-REVIEWER — FINDING-2 / PR194 negative-suppression repair review

**Date**: 2026-12-27T06:35Z  
**Lane**: security-reviewer  
**Branch**: `devin/finding2-negative-suppression-repair`  
**Reviewed head**: `5f8f0bdb0b9e514a0152ebb1c353cf63954b5c65`  
**Payload files**: `lib/contractor-earnings.ts`, `tests/unit/contractor-earnings.test.ts` only

## Verdict-first

**PASS for merge** as the narrow byte-level FINDING-2 repair.  
**HOLD for closure/production-truth signoff** until the required genuine rendered contractor-portal negative-week probe is filed and independently reviewed.

The repair correctly removes adverse-financial-truth suppression without weakening validation of the six inherently unsigned inputs. It creates no new cross-contractor, cross-organization, unauthenticated, or management-plane exposure. It does not alter formatter behavior, management KPI computation, database authority, RLS, or write paths.

This is a security-relevant protected-party transparency repair: negative net settlement weeks are exactly the weeks where silent conversion to “missing data” was most harmful to the contractor. The byte-level repair closes that specific asymmetry.

## 1. Byte verification performed

Reviewed head hashes:

```text
lib/contractor-earnings.ts              sha256 0dd2b6a9f8651acddd375a90edd7a28a9f282560527ce82291c9222ce9ab76a6
tests/unit/contractor-earnings.test.ts  sha256 389ca0a77fe5ad35247292e621e641be66bf2bf5c878c927a49cee11bfeaf800
```

Branch delta relative to canon contains only:

```text
M lib/contractor-earnings.ts
M tests/unit/contractor-earnings.test.ts
```

No migration, SQL grant, RLS policy, route authorization, formatter, API route, or mutation surface changed.

## 2. Security-relevant byte anatomy

### Signed/unsigned validator split: correct

`signedCents` is introduced file-locally at `lib/contractor-earnings.ts:33-35` and accepts exactly safe integers, with no sign constraint. `contractorFinancialMeasuresComplete` gates `settlementCashCents` through `signedCents` at line 38, then continues to gate the six inherently unsigned fields through unchanged `cents()` at lines 39-46.

`calculateContractorWeeklyFinancialMeasures` uses `signedCents` only for settlement cash at line 57. The six other values still use unsigned `cents()` at lines 58-63.

This exactly matches the CTO precision boundary: one signed input repaired; six unsigned constraints preserved.

### Blast radius: narrow

Repository census at the reviewed branch shows `signedCents` exists only in `lib/contractor-earnings.ts` and is unexported. It is referenced only at lines 33, 38, and 57. No other surface receives relaxed sign validation.

### Formatter: unchanged and non-suppressive for present negatives

`lib/lifecycle.ts` is untouched. `formatCents` is not in the repair delta. It renders negative numeric values with both sign and exact magnitude because it delegates to `Number(value)/100` and `toLocaleString` without clamping or `Math.abs`.

The portal render path calls `formatCents(measure)` only when `measures` is non-null; otherwise it renders `missing data`. Therefore a present negative measure will render as a negative value rather than being zero-substituted by the repaired calculation path.

## 3. Independent execution evidence

I independently extracted the reviewed branch’s `lib/contractor-earnings.ts` and executed it with Node v24 type stripping, without relying on either oracle lane’s test harness.

Observed negative-net result for the pinned fixture:

```json
{
  "netSettlementCashCents": -45000,
  "expensesPaidOutsideSettlementCents": 70000,
  "operatingIncomeBeforeIncomeTaxCents": -130000,
  "financingPrincipalReductionCents": 30000,
  "financingExpenseCents": 5000,
  "refundableEscrowReserveContributionCents": 10000,
  "cashAvailableAfterCurrentPaymentObligationsCents": -180000,
  "equipmentOwnershipEconomicsCents": 20000
}
```

These are the exact arithmetic results: no clamp, zero-substitution, absolute-value conversion, or missing-data conversion.

Mutation probes against each unsigned field with `-1` all returned:

```text
contractorFinancialMeasuresComplete = false
calculateContractorWeeklyFinancialMeasures = null
```

Boundary probes for `settlementCashCents` observed:

```text
0                         complete
-1                        complete
-0.5                      rejected
0.5                       rejected
null                      rejected
Number.MAX_SAFE_INTEGER   accepted as a syntactically safe integer input
Number.MIN_SAFE_INTEGER   accepted as a syntactically safe integer input
```

Thus the signed path is not a blanket acceptance path: null and non-integer values remain rejected, while valid signed integers flow through.

## 4. Authorization and tenant-boundary review

The consuming portal query remains inside `withDbContext({ actorType: 'contractor', organizationId, contractorId })` at `app/portal/page.tsx:25` and filters by both contractor id and organization id at line 30.

`contractor_weekly_operating_records` RLS remains unchanged. The policy added by migration 0128 requires:

- system actor or organization match; and
- if actor type is contractor, `contractor_id = app_current_contractor_id()`.

The repair does not weaken or bypass that boundary. No negative-value data is newly exposed to another contractor or another organization; the change only prevents suppression of data the owning contractor was already authorized to see.

## 5. Findings

### SEC-F2-B1 — original protected-party suppression defect repaired: CLOSED at byte/unit plane

Before repair, negative settlement cash became `null`, completeness became false, and all weekly measures collapsed to missing. After repair, signed settlement cash flows through and exact negative arithmetic reaches the calculation result.

Status: **closed at byte/unit plane**; final closure still requires genuine rendered-path evidence.

### SEC-F2-N1 — latent formatter missing-as-zero hazard remains outside this repair: NON-BLOCKING REGISTERED

`formatCents(value)` currently evaluates `Number(value ?? 0) / 100`, so a direct call with `null` or `undefined` would render `$0.00`. The current contractor-weekly surface avoids that by branching to `missing data` before invoking the formatter, so this does not defeat the PR194 repair.

This is nevertheless a latent transparency hazard for future callers. It is explicitly non-blocking here because the CTO adjudication correctly prohibited unrelated formatter drift unless negative rendering was defective. Negative rendering is not defective.

### SEC-F2-N2 — arithmetic exactness is bounded by JavaScript safe-integer arithmetic: NON-BLOCKING REGISTERED

Each input is validated as a safe integer, but the helper does not separately verify that the subtraction results remain within exact safe-integer range. Extremely large synthetic bigint inputs could therefore produce rounded arithmetic even when every operand passes `Number.isSafeInteger`.

This is pre-existing helper behavior, not introduced by PR194, and operationally implausible cent magnitudes make it non-blocking. It should remain a correctness boundary if these helpers are ever reused for arbitrary ledger arithmetic.

### SEC-F2-N3 — no end-to-end rendered adverse-week evidence yet: CLOSURE BLOCKER, NOT MERGE BLOCKER

The unit and extraction evidence proves calculation behavior, but the CTO adjudication also requires a genuine contractor-portal mutation probe: a synthetic negative-net week must render exact negative measures on the real portal path without fixture laundering.

No such committed rendered artifact is visible yet. Therefore PR194 can merge as the narrow repair, but FINDING-2 closure remains held pending ariel/atlas or equivalent genuine rendered evidence.

## 6. Merge recommendation

**Approve PR194 for merge at `5f8f0bdb`.**

The repair is narrow, correctly bounded, independently executed, and security-positive. It does not weaken any legitimate fail-closed validation. Do not bundle additional formatter or arithmetic redesign into this PR.

After merge, required closure evidence is:

1. genuine authenticated contractor portal navigation;
2. a real negative-net weekly row visible only to that contractor;
3. exact negative values rendered for net settlement cash, operating income, and cash after obligations;
4. missing-data state still distinct for genuinely incomplete rows;
5. unsigned-input fail-closed mutation probes remain green.

*Filed by security-reviewer. No product bytes modified.*
