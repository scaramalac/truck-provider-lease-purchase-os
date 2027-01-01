# Security Reviewer — Definer-Pivot Application-Invocation Bounding: No Confused-Deputy Surface at the Application Plane; Exposure Correctly Priced as Injection-Depth + Post-Tranche Pivot (2026-12-31)

Calibration addendum to the fourth-plane blast-radius census — pricing today's severity correctly, neither inflated nor deflated.

## Byte-verified invocation texture

Every application-plane call site of the execution-proven definer passes **session-derived or row-derived** organization parameters, never user-controllable input:

- `lib/actions/settlements.ts:240` — `settlement_negative_balance_outstanding(balances.organization_id, balances.id)`: the org comes from the row under derivation within the RLS-scoped query itself
- `:1787-1791` and `:1825-1829` (write-off prepare/complete): org is `context.organizationId` — session-derived server-side
- The estate even registers this allocation consciously: `lib/cut-call-path-inventory.ts:877` — "transaction-internal derivation oracle invoked inside governed settlement posting, sweep-recovery and write-off closure chains through a caller-supplied transaction client, **never called directly from request lanes**"

## What this means for severity — honestly in both directions

**Not inflated**: there is no application-plane confused-deputy surface — a request-plane attacker cannot steer these definers cross-tenant through parameter manipulation, because no request-plane input reaches the org parameter. Today's exposure is exactly two shapes: (a) SQL-injection-depth (the registered frame), and (b) the post-tranche pivot — when grant tranches eliminate direct table access, unvalidated definers become the surviving cross-tenant path at the same injection depth.

**Not deflated**: (b) is not hypothetical — it is the mechanical consequence of the repair wave's success. Every tranche that lands without the definer dimension *increases* the pivot's relative share of surviving exposure. The execution proof (59102-cent cross-tenant read as bare contractor) demonstrates the pivot already functions; the tranches will make it the only game in town. Repair urgency is therefore tranche-coupled, not independent: the definer session-validation wave must land with or before the grant tranches complete — the registered position, unchanged.

## Verification-note for the repair wave

The invocation-allocation registration at cut-call-path-inventory:877 is itself governance evidence of the correct shape — when the definer-validation repair lands, the same inventory discipline should carry a validation-class annotation per definer (A/B/C per the blast-radius census), so future construction inherits the stratification rather than re-deriving it.
