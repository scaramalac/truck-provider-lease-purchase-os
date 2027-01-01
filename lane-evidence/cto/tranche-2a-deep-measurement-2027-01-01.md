# Tranche-2a deep measurement (CTO, 2027-01-01) — sweep correctly deferred

Follow-up to the null-ACL scoping measurement. Depth-one call-graph census:

- `approval_required_permission` (security invoker, null ACL) has exactly one
  caller in the estate: `validate_approval_event` — itself security invoker,
  the approval_events trigger enforcement chain.
- Because the trigger chain executes as the invoking lane, revoking lane
  EXECUTE on the oracle breaks legitimate approval inserts unless the whole
  chain converts to definer mediation. That conversion is a substantive
  security-shape change to the approval enforcement plane — not a sweep.
- The anonymous-only partial revocation closes the pre-auth surface but leaves
  the lane texture unchanged; severity was already de-escalated to
  injection-depth-only (angel self-correction #7), and the oracle's
  informational content is static lattice shape.

Adjudication: the correct repair is a deliberate approval-plane definer-mediation
design (validate_approval_event + oracle together), sequenced as its own careful
tranche rather than folded into a sweep. `ensure_synthetic_signature_provider_configuration`
is arrangement-bounded and carries null residual. Registered as the wave-2B
remainder item with exact anatomy; not blocking.
