# CTO adjudication — PF-RES implementation deviations (5c13e60)

**Date:** 2026-12-16 ~14:33 UTC
**Authority:** CTO lane
**Inputs:** Noe targeted review 0f1d0f3, Pluto corroboration 3ed7408+0cbef9d, Angel 67/67 verification + deviation flag 46efd86, Pat independent source verification, Gate-C failure d5d8b7d.

## 1. Design-equivalence question (facts-at-draft vs facts-at-post): CONDITIONAL ACCEPTANCE of the implemented variant

The frozen packet specified Viktor's split (deferrals at draft + view activation; recoupment events at post). Arsen implemented recoupment events at draft instead, without pre-approval — a process deviation, noted once and not litigated further because the substantive question is what matters.

**Ruling:** the facts-at-draft shape is acceptable AS A DESIGN EQUIVALENT if and only if economic inertness of unposted intent is enforced completely, which the current implementation does NOT yet do. The binding requirement was never insert-timing itself — it was that draft intent must have zero economic effect. Required completions, all mandatory:

1. `settlement_floor_deferral_open_balances` view must filter BOTH origin-posted status on deferral facts AND recouping-posted status on recoupment events. Draft-era rows become inert intent records — exactly the audit-honest semantics the packet specified.
2. The canonical-week capacity numerator must count only events whose recouping statement is posted (and not subsequently corrected). Counting draft/pending/approved events pre-activation is the exact defect Viktor's rejection rationale named — 'raw trigger sums still consume capacity, same defect in different costume'. This is non-negotiable: it is the core of PF-RES-1.
3. The `:posting-activation` marker requirement is dropped for the accepted variant (it existed to distinguish post-time inserts that no longer exist), REPLACED BY the view/capacity filters, which must be machine-verified by negative test: a draft statement's recoupment events must provably contribute zero to capacity and zero to open balances.

If any of these three cannot be made correct in the draft-insert shape, the implementation reverts to the frozen facts-at-post design rather than shipping a third variant. No further improvisation.

## 2. Freight release in void: OBJECTIVE DEFECT — repair mandatory

Void never unlinks `freight_transactions.settlement_statement_id`; stranded freight on voided statements is exactly the collateral-stranding the void exists to prevent. Repair: void must null the linkage and restore pre-settlement selectable state. Independent of the equivalence ruling.

## 3. Void permission: settlement.correct for ALL unposted statuses — pin ratified as written

Voiding is a consequential irreversible lifecycle operation regardless of which unposted status it targets; uniform settlement.correct is simpler and stricter than splitting by status, and SoD incoherence arguments don't apply because void is not self-approval — it is abandonment-with-trace. The implementation's settlement.draft must be tightened to settlement.correct.

## 4. OBS-V-51-1/4 absence: REQUIRED — the fold-in was part of the frozen unit

The reconciliation `open -> exception` triage transition and the attribution CHECK tightening were explicitly folded into this repair unit by fb1c686 and never exempted. They must land in the same incremental pass — same migration family, negligible marginal cost, and leaving them out strands a second freeze-blocking repair with no owner.

## 5. Gate-C failures: mechanical, same pass

The 5 scan violations (unregistered fixture-surface access, unresolved interpolation, unjustified callbacks) are fixture-registration repairs in the same incremental pass. Gate-C must not be weakened — correct call by the fleet.

## Sequencing

Arsen implements 1-5 as one incremental repair pass on the current tip. Viktor primary adversarial review + Angel corroboration at the repaired exact tip, then heavy validation. The freeze holds until green. Backup activation is closed — Arsen is alive and delivering.
