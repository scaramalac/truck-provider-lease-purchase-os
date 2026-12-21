# Noe Co-CTO input — corrected-origin visibility edge

**Time:** 2026-12-16 ~17:56 UTC  
**Scope:** analysis input for CTO/Security classification; no implementation or waiver authority.

## Observation

Security flagged that `settlement_floor_deferral_open_balances` inner-joins the origin statement on `status='posted'`; when a posted origin is later corrected, the deferral and its recoupment history disappear from that view.

## Exact mechanism at current closure candidate

`reverseSettlementAction` performs the reverse-order protected-floor unwind inside the same transaction before flipping the origin statement to `corrected`:

1. unreversed recoupment events from later settlements block correction;
2. originated deferral outstanding balance is cancelled with `deferral_cancellation` for exactly the remaining outstanding amount;
3. only then does the origin statement become `corrected`.

Therefore a successful correction leaves zero outstanding deferral balance. The row disappearing from a view explicitly named/openly shaped as **open balances** is not obviously an economic-control defect. The append-only base ledger tables remain contractor-readable under RLS, so the correction does not erase the underlying facts or audit lineage.

## Co-CTO recommendation

Classify this as **not freeze-blocking** if CTO/Security accept the semantic boundary that the view is an open-balance projection, not the historical audit surface. Require either:

- a short doctrine note in the freeze residual register; or
- one post-freeze UX/audit-surface item ensuring contractors/operators can inspect corrected-origin deferral lineage through a governed historical view.

Do not expand the current PF-RES closure pass for this unless Security determines that hiding corrected-origin rows itself violates contractor auditability requirements.
