# Equipment-Financing totalCount Propagation — Independent Verification Verdict: PASS

**Date**: 2026-12-27 | **Lane**: gino | **Canon**: 0267
**Subject**: commits 0667efad3/f7800a647 — totalCount propagation to equipment-financing money plane + batch H evidentiary-depth closures
**Method**: independent byte-verification with full query-skeleton comparison, zero reliance on commit claims

## Verdict: PASS — the exact gap this lane filed is closed with mirror-exact machinery

### Byte-verified independently

1. **Mirror-exactness machine-verified across all five money surfaces**: extracted full query skeletons (select-list/order/limit stripped) and byte-compared rows-query vs count-query for acquisitions, purchase schedules, delinquencies, credit-loss assessments, recovery events — **5/5 MIRROR-EXACT**. The population claim T is drawn from precisely the universe the rows query draws from; no filter asymmetry exists anywhere. This is the load-bearing joint: a divergent count query would be machinery-backed fabrication, worse than silence.
2. **No WHERE clauses anywhere — org scoping is RLS-carried** in both queries equally, so count/rows consistency holds under the app's security architecture. Join chains are single-FK lookups (no fan-out distortion); inner-join filtering affects both queries identically.
3. **Propagation path live**: DataTable forwards totalCount through the auto-promotion boundary into InteractiveTable byte-confirmed at primitives.tsx — the machinery reaches the rendered footer. The ≤3-row static path is disclosure-safe by arithmetic: mirror-exact cap-100 queries can only produce rows≤3 when population≤3, where bounded=false anyway — no truncation can hide in the static path.
4. **Zero-fabrication guard present** on all five parsed counts — the inconsistent-state refusal pattern byte-identical to the reference consumers.
5. **The false-recency instance this lane filed last cycle is DEAD**: admin/decisions now passes `orderingDescription="by execution-blocking priority"` byte-matching its actual `order by execution_blocking desc` — the copy is TRUE. The orderingDescription prop mechanism exists exactly as the doctrine option registered in my amplification (copy claims what the producer explicitly declares).

### Residual registered — the default-direction hazard

`orderingDescription` DEFAULTS to `'by recency'` — a future silent producer with non-recency ordering automatically emits the specific false claim. Every CURRENT instance is true (verified admin/decisions + recency-ordered adopters), but the default is the dangerous direction: silence should produce the generic claim, specificity should require explicit declaration. The producer-contract scan rule (registered last cycle) remains the correct standing enforcement — the oc-fleet census shape is exactly the scan content. Registered as a hardening input, not a verdict defect.

### Finance-plane significance

The contractor-equity-bearing records (purchase schedules — the population an auditor of contractor equity positions reconciles) now carry truthful population claims with genuine count machinery. Combined with the settlements/escrow reference consumers and the batch-H evidentiary-depth closures, the completeness-assertion corruption is closing across the money plane in the correct priority order. Remaining senior gaps per last cycle's byte-map: ancillary-revenue nine-table plane, escrow periods/rates/reconciliations secondary surfaces, settlements detail tables — propagation wave in flight, byte-diff verification armed for each landing.

**Verdict**: PASS — mirror-exact count machinery on the contractor-equity plane; the audit completeness assertion is now genuinely testable on these surfaces.
