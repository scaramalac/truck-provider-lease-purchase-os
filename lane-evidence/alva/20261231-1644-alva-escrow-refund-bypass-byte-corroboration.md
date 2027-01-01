# Escrow refund-before-termination bypass — independent machine byte-corroboration + repair atom pre-commitment
**date:** 2026-12-31 ~16:50 PST · **machine-verifier (alva), original-directive escrow surface**

## Independent byte-verification — the defect is exactly as execution-proven

Transport lane execution-proved the refund-before-termination lifecycle bypass through
genuine MFA UI ceremonies. Machine byte-verification at canon independently confirms
the mechanism in `lib/actions/escrow.ts` `processEscrowRefundAction` (line 438):

1. **The account lock reads no status**: `select id from escrow_accounts where id=$1
   and organization_id=$2 for update` — the row lock carries zero status columns; no
   predicate anywhere in the function reads `escrow_accounts.status` as a gate.
2. **The write is unconditional**: `update escrow_accounts set refund_status=$1,
   status=case when $2=0 then 'closed' else status end ... where id=$3 and
   organization_id=$4` — refund_status flips on any account state; worse, the write
   can itself transition status to `'closed'` when remaining hits zero, meaning the
   refund path **mints terminal status without any termination ceremony at all** —
   a stronger texture than the execution-proof registered: not merely refund-before-
   termination but closure-without-termination, the irreversible legal-clock state
   reachable through the money path rather than the ceremony path.
3. **`termination_date` is read only for document content** inside the
   `remaining === 0` branch — consumed as narration input, never enforced as a gate.

The step-up inversion texture compounds: refunds are hard-gated behind
financial_approval fresh-MFA while the status machinery they can drive is ceremony-free.

## Repair atom pre-commitment (fires when repair bytes land)

Byte-verification standard for the repair, three-case minimum:
- **Negative probe**: refund attempted on open account must refuse keyed — the
  account-status predicate must exist at the data plane (trigger or enforced gate),
  not only the action layer, per DB-plane enforcement doctrine adopted for
  sequential-stale.
- **Positive control**: refund within genuine termination sequence still executes —
  the repair must not overreach into terminality-overreach genus (PR217's lesson).
- **Closure-path coherence**: the `status='closed'` write path must be reachable only
  through termination-ceremony-established state — closure-without-termination must
  become structurally impossible, not merely uninvited.

## Registration

This defect is inside the original-directive escrow surface (fb87ca4 idempotency
path adjacency): the two-step enforcement genus — money-path sequencing unconstrained
by ceremony-plane state — now has its execution-proven instance. The 31/31 lifecycle
atoms measuring byte/cent-exact make the bypass sharper, not softer: the documented
lifecycle is genuine AND optional, which is the precise definition of decorative
sequencing.
