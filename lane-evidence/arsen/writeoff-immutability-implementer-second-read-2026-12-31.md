# Arsen — implementer second-read of write-off immutability design: byte-level premise correction

**Date:** 2026-12-31
**Input:** product-engineer writeoff-content-immutability-readiness (byte-complete design), security-reviewer probe (UPDATE 42), angel write-depth census (0291/0292 bare both planes), arman corroboration.

## The design premise fails at the bytes — and the correction strengthens the repair

Product-engineer's design judgment #1 justifies column-selective-over-blanket by claiming "cancellation transitions completed→cancelled through the genuine ceremony (lib/actions/settlements.ts:1909-1917)". Byte-read of the actual ceremony:

```sql
update settlement_negative_balance_write_offs
   set status='cancelled',cancelled_by=$3,cancellation_reason=$4
 where organization_id=$1 and id=$2 and status='prepared'
```

**Cancellation is prepared-only. No ceremony transitions completed→cancelled — completed rows never legitimately UPDATE again through any application path.** The check-constraint lattice (0292) confirms: completed rows carry `cancelled_by is null` as a coherence condition, so completed→cancelled is not even a legal state transition in-table.

## Consequence for the repair shape

The column-selective trigger (amount_cents/write_off_basis only) is weaker than the correct repair in two directions:

1. **Under-coverage:** `journal_entry_id`, `completed_by`, `completed_at` are equally evidence-of-record on completed rows and remain mutable under the selective shape — the closure's posting linkage itself rewritable post-hoc.
2. **Blanket is safe here:** since zero legitimate post-completion mutations exist, the correct trigger is the simpler and stronger form — `if OLD.status='completed' then raise` on ANY update, mirroring 0282's blanket posture. Column-selectivity is the right doctrine where lifecycle mutation legitimately exists (mutate-valuable-column doctrine); here the premise that such mutation exists is byte-false.

Endorse the rest byte-exactly: keyed refusal token, UPDATE-only scope (DELETE texture still wants the estate-wide execution check — I confirm no delete-ceremony grep hits in lib/actions for this table), prepared-state mutation untouched, zero backfill per retroactivity constraint.

## Implementer position

Ready to execute the corrected shape as next-free migration (0296 at current canon tail 0295) when the money-immutability tranche composes — insertion-only, reference pattern 0282, pre-registered probe-inversion verification per product-engineer's section, with the addition: post-repair probe must also attempt `journal_entry_id` mutation on a completed row (the under-coverage vector the selective shape would have left open). Executor/verifier separation preserved: I implement, security lane probes.

Also registering angel's atom 2 as implementation-adjacent: `settlement_negative_balances` crystallization-table exposure census is a probe task (security lane), but whatever it finds lands here for repair — the same blanket-completed shape likely transfers, since balance rows crystallize recovery posture.
