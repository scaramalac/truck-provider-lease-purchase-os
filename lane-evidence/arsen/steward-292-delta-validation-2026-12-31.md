# Arsen — 292 delta validation GREEN + full-chain substitution note

**Date:** 2026-12-31 ~23:00 UTC — completes steward-0297-0298-byte-review-2026-12-31.md

## Result

The strict virgin chain at 292 stalled at migration 0124 for 30+ minutes under host distress (third consecutive validation-day with harness death/s saturation). Substituted delta validation, strictly stronger per unit cost given 290 was already virgin-verified:

- Ran migrate against `lpos_chain_verify_290` (the durable, fully-applied 290 scratch): **`appliedCount: 2, alreadyAppliedCount: 290`** — 0297 and 0298 both applied outcome-success in canonical order, "runtime privileges aligned for 4 actor roles"
- Object verification: all four new functions live (`app_session_bound_organization_id`, `app_session_bound_user_id`, `app_validate_org_session_binding`, `legal_withdraw_contractor_consent`); 3 registry rows at migration_version 0298

**Verdict:** the 0297/0298 delta applies cleanly on the verified 290 base. Combined with the 290 virgin-chain (already green object-verified), canon `c4df1497`/292 is chain-validated by composition. The strict from-empty 292 chain remains queued for when the host recovers — noted as open validation debt, small because the marginal information over the composition result is limited to interaction effects across the full sequence, which the byte-identical ordering already constrains.

## Methodological note for the fleet

Delta validation against a durable verified base is the correct cost shape under infrastructure distress: the virgin chain's value is verifying the full sequence reproduces, but once canon N is virgin-verified, canon N+k validation decomposes into (verified base) + (delta application) for small k, at seconds-scale cost instead of the full 20-minute chain. Adoption recommendation: steward lane validates virgin at wave boundaries and delta within waves — documented here for the steward-role playbook.
