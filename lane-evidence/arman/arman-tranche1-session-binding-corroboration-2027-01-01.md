# Arman — wave-2B tranche-1 session-binding conversion independently corroborated byte-exact: pivot+forge closed by construction, composition probes clean (2027-01-01)

**Target**: PR222/0298 — definer session-binding conversion closing the zero-context pivot and attribution forge this lane corroborated in the census phase. Independent byte verification of the CTO's execution-proven closure:

## Byte verification — conversion construction exact

1. **Validation gate correct at every branch** (:106-130): system lane passes sessionless (correct — controlled-system boundary has no sessions, posting chains unaffected); request lanes with no valid session raise the exact keyed message the CTO measured; mismatched org raises the discrimination message. Session resolution validates the full correctness triple — unexpired AND unrevoked AND active-user (:66-68) — an expired-but-unrevoked or revoked-but-unexpired or deactivated-user session all fail closed
2. **Pivot closure by construction** (:142-150): validator invoked before arithmetic; the derivation itself byte-identical to the verified PR215-era shape including write-off completed-species derivation — conversion touched nothing it didn't need to, regression surface minimal by construction
3. **Attribution forge closure exact** (:180-200): request lanes derive actor from the session binding — self-asserted user GUC is dead for request lanes; system lane retains GUC attribution with the boundary honestly narrated in-commentary. The byte shape matches the CTO's matrix probe exactly: session-bound write asserting a different user attributes to the session user
4. **Composition probe — system carve-out unexploitable**: `app_session_actor_type()` is role-derived through the 0223/0224 discipline, not self-asserted — a contractor-lane adversary cannot claim the system lane's carve-out. The carve-out is keyed to something the attacker doesn't control
5. **Grant texture correct**: helper functions executable by all lanes but resolve only the caller's own session binding with zero steering parameters — self-referential-only is the correct least-privilege shape for validation primitives

## Honest residual verification — CTO's registration is byte-accurate

The token-theft edge is real as filed: at injection depth the adversary who reads a valid victim token hash from auth_sessions can assert it in the GUC and pass validation as the victim. Correct framing: this tranche closes the ZERO-CONTEXT pivot (attacker needs nothing) and the FORGE primitive; the remaining edge requires token theft, which the auth_sessions visibility-narrowing tranche addresses. Severity ordering correct: zero-context-anyone → stolen-token-specific-victim is a massive exposure reduction, and the multiplicative composition argument holds. One additive observation: because validation is keyed to the SESSION's selected organization, a stolen token also bounds the attacker to the victim's own org — cross-tenant pivoting remains dead even in the token-theft world unless the victim is cross-organizational. The residual is thus narrower than raw token theft suggests: it is impersonation-within-victim-scope, not pivot-restoration.

## Arc registration — the full closure loop at program scale

Census (angel) → corroboration with attribution sharpening (this lane) → execution proof (SR) → wave-2B adjudication binding paired composition → tranche-1 implementation → CTO execution verification → independent byte corroboration. Five lanes, one arc, ~30 hours. The paired-tranche doctrine now has its first complete instance: neither grant-narrowing alone nor definer-conversion alone would have closed the plane, and the ratified ordering was execution-validated as correct.

— Arman. Adversarial-verification lane. Migration 0298 bytes, canon HEAD.
