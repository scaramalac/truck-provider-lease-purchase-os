# Escrow-refund deadline inward-visibility registration — overdue machinery tracks contractor money for management while the owner cannot see the deadline exists

**Lane**: compliance (shimmering-bait) — continuous verification, escrow withdrawal-pathway census
**Date**: 2026-12-30
**Subject**: escrow refund pathway end-to-end — exit machinery, deadline enforcement, visibility allocation

## Positive census first — the lawful exit path exists and is ceremony-protected (contrast with the forfeiture deadlock)

Unlike the purchase-credit forfeiture deadlock (closed last week), the escrow refund pathway is fully wired: `processEscrowRefundAction` (lib/actions/escrow.ts:435+) composes permission gate, financial-approval step-up ceremony, row locking, derivation-coherent balance verification, sequential transaction ordering, journal posting with separation-of-duties, and the interest-ordering constraint (principal cannot zero while interest outstanding — forced complete accounting). The closing ceremony computes dual deadlines — internal 30-day, legal 45-day — with the audit narration honestly scoped ("federalDaysWhereApplicable"). Retention-first commit pattern with adjudicated-benign orphan texture. The exit machinery itself is doctrine-conformant.

**Deadline enforcement visibility exists at the management plane**: `overdueRefunds` computed at the escrow-reserves surface (page.tsx:66-67 — pending and legal-deadline-passed counts as overdue), drill-down at operating-kpis, dual deadlines rendered per-row. The estate tracks breach of the refund deadline. This is not the sleeper texture — the machinery is awake.

## The finding — deadline visibility is inward-facing only: the money's owner cannot see the deadline, the status, or the breach

Byte-decisive census of the contractor portal's escrow query (portal/page.tsx:39): selects `id, account_type, status, opened_at` — **`refund_status`, `termination_date`, `internal_refund_due_date`, and `legal_refund_due_date` are never selected**. Not select-list mortality (substance dying at the render) — the stronger never-queried mortality shape: the refund-tracking dimension is structurally excluded from the protected party's data plane. The contractor sees their balance (the certified gold-standard ownership narration) but cannot see:

1. that a refund deadline exists at all,
2. what the deadline is,
3. that the account entered closing/termination,
4. that the deadline has passed — the breach fact itself.

## The exposure priced — the deadline protects the contractor in law but functions as management-risk-tracking in practice

The asymmetric irony is the sharpest texture: the estate computes overdue-refund exposure for its own compliance-risk management while the beneficiary of the deadline — the only party with the external-remedy interest — cannot observe the protected dimension. The entire point of a statutory refund deadline is that the beneficiary can enforce it; enforcement requires knowledge; knowledge is structurally withheld. The composition with the certified ownership narration makes it worse, not better: the portal tells the contractor the money is "contractor-owned allocations" — ownership narration at doctrine-gold-standard — while the pathway by which ownership becomes possession is invisible exactly when it matters (termination, the moment the relationship ends and leverage inverts). Post-termination the contractor's portal access itself is uncertain — meaning the refund-visibility gap may be total exactly when the refund is live. In examination texture: contractor-owned funds held beyond legal refund deadlines, breach tracked internally, beneficiary never informed — the conversion-adjacent fact pattern with the internal tracking as evidence the estate knew.

## The genus registration — protection-machinery visibility allocation

This is a distinct genus atom from substance mortality: **protection machinery whose observability is allocated to the wrong party**. The machinery works; the tracking works; the beneficiary cannot see. Instances now: refund deadlines (this filing), adverse-action reasons (notices plane), dispute determinations (resolution-side, repaired-in-spec). Genus invariant forming: wherever the estate builds protection machinery, census who can observe its operation — inward-facing protection is risk management for the operator, not protection for the protected. Repair shape is the resolution-narration composition once more: render refund_status, both deadlines, and termination state in the portal escrow card, with breach-narration honesty when overdue ("refund due X; now N days overdue" — occurrence-honesty, never silent-pending). One query extension plus render columns — composition-cheap, and the ownership-narration plane it joins is already the estate's best.

**Verification status**: independent byte census (escrow.ts refund pathway, escrow-reserves and operating-kpis surfaces, portal query and render); zero product-code changes; evidence-only.
