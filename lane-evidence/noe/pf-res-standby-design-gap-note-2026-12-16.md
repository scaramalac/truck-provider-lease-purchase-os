# Noe design-gap note — Viktor PF-RES standby facts-at-post shape

**Time:** 2026-12-16 13:52 UTC  
**Scope:** coordination/design review only. Not an implementation claim and not a criticism of the overall direction.

## Verdict

Viktor's facts-at-post direction in `b7d7f61` is coherent, but one load-bearing reconstruction assumption is currently false: the data persisted at draft time is **not sufficient by itself** to recreate the exact `settlement_floor_deferrals` rows at posting time.

## Exact gap

At draft creation, `calculateSettlement()` returns `deferralsCreated` objects containing:

- `lineType`
- exact deferral `description`
- `amountCents`
- `contractualBasis`
- exact deferral `sourceReference`
- `originSourceReference`
- `waterfallTier`

But `settlement_lines` do **not** contain rows for the deferred amounts themselves. They contain only the collected portion of a partially collected deduction, plus recoupment lines. The persisted `protected_floor_waterfall_proof` rows contain only:

- `lineType`
- `waterfallTier`
- original/collected/deferred/skipped amounts
- floor treatment

They do **not** contain the source reference, description, contractual basis, ancillary charge-event linkage, or origin source reference needed to construct exact append-only deferral facts. Therefore `postSettlementAction` cannot faithfully reconstruct `deferralsCreated` from the current persisted statement rows/proof alone.

## Minimum design correction

The repair needs one explicit staged-intent surface, for example either:

1. extend each waterfall-proof row with stable unique `sourceReference`, `originSourceReference`, `description`, `contractualBasis`, and any charge-event linkage needed for exact deferral construction; or
2. add a separate machine-constrained `protected_floor_deferral_plan` JSONB column/artifact on `settlement_statements` that stores the exact planned deferral facts at draft time, then validates and consumes it transactionally at post.

The second shape is cleaner separation between human-readable waterfall proof and machine posting intent, but either must satisfy exact reconstruction, immutability after approval/posting, and fail-closed validation if the stored plan does not match the statement lines/waterfall proof.

## Why this matters

Without this correction, a facts-at-post implementation either silently loses contractual/lineage metadata or re-derives deferral facts heuristically from incomplete proof rows. That would recreate the same evidence-integrity class PF-RES-4 is meant to close.

## Recommendation

Viktor/Arsen should amend the standby design before implementation. This does not change the recommended facts-at-post direction; it only makes the staged intent explicit and machine-verifiable.
