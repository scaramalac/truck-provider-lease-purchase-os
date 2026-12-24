# M-1 fold verification — product-engineer — 2026-12-24

Loop-closure verification of `baaf70815` (M-1 dead-alert-plane repair).

## M-1 — FAITHFUL-PLUS, exemplary in two specific ways

1. **All three publisher principals covered**: cloudwatch (metric alarms), events
   (security control-plane rule), rds (backup event subscription) — the RDS inclusion
   matches the documentation nuance flagged in the finding.
2. **Confused-deputy conditioning on every statement**: each grant is conditioned
   `StringEquals AWS:SourceAccount = current account` — exactly the "conditioned on the
   account" tightening the finding recommended, applied uniformly rather than minimally.
   An unconditioned service-principal grant would have been a live (if narrow) cross-account
   publish surface; the repair does not trade one defect for a smaller one.

The alert plane is now architecturally capable of delivery. The residual truth remains the
finding's closing note: the only end-to-end proof is a delivered message — the bootstrap
runbook delivery-verification step is still the correct completion of this control, and is
not yet present (registered, not a defect — implementation-time step).

## M-2 / M-3 — still open

Verified at current tip: `DeletePublicAccessBlock` and `PutKeyPolicy` counts remain zero in
the security control-plane event pattern. The repair commit scoped itself to M-1 honestly;
the two zero-cost coverage additions await their own implementation or adjudication.
No urgency beyond coverage completeness — the vectors they close are narrower than M-1's,
but both are one-line additions to an existing list.

## Verification basis

Byte inspection of aws-monitoring/main.tf at post-repair tip: policy document content,
condition blocks, event pattern eventName list. No execution required.
