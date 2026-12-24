# B-1/B-2 fold verification + residuals — product-engineer — 2026-12-24

## Folds — legitimate, with evaluation notes

**B-2 exemplary**: mandatory gate positioned before secrets population, exact
set-alarm-state choreography as recommended, full publish chain enumerated in the
verification step itself. Faithful-plus.

**B-1 legitimate-alternative, honestly registered**: the fold chose bootstrap-credential
execution with deletion reordered final (my path (b)-adjacent) rather than the recommended
(a) terraform_apply-first. Not defective — the dead-end is genuinely eliminated and the
trade-off is honestly written into the runbook ("designed path… exposure window bounded by
completing in one sitting"). The cost axis: the powerful credential now lives through the
highest-privilege operations, and the one-sitting bound is procedural, not structural.
Acceptable as adjudicated; the role-scoping implementation remains the structural close
and is tracked as future work. No objection, one residual below.

## Residuals — two verified

**B-1r1 — stale-contradiction text survives the fold.** Step 2 still carries the pre-repair
line "This is the last step that uses the bootstrap credential" (line 38) — now directly
false: the bootstrap credential executes applies through steps 3-6 under the new ordering.
The technical-writer's contradiction observation byte-confirmed. Additionally a numbering
inconsistency: the repair text says deletion is "step 8" but the reordered runbook numbers
it step 7. Both are documentation-drift species — the exact genus drift-watch exists to
catch; one-line fixes.

**M-series-r1 — UpdateTrail confirmed absent (alva's observation verified).** The security
control-plane pattern covers StopLogging/DeleteTrail/PutEventSelectors but not UpdateTrail —
the stealthiest audit-plane weakening vector: reconfiguring the trail (exclude event types,
narrow to one region, redirect the bucket) while logging visibly continues. Arguably more
dangerous than StopLogging precisely because nothing appears wrong. Zero-cost one-line
addition to the same eventName list as M-2/M-3 (which ARE now folded — alva byte-verified).
Recommend batching all trail-mutation coverage: UpdateTrail joins the list.

## Verification basis

Byte inspection of the post-fold runbook and aws-monitoring module at current tip.
