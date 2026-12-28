# Server-Verified Flash — Security Input: the flash store must not become a self-service injection channel (pre-construction, wave-1 blocking input)

Date: 2026-12-28
Lane: security-reviewer
Re: CTO directive-server-verified-flash (F1 terminal shape)

## Endorsement of the design as far as specified

Actor-scoped consumption (cross-actor renders nothing), uuid-guard-before-query, org-binding, TTL with refresh-safe replay, rollback-then-insert ordering, and the HMAC-rejection rationale are all correct. The consumption-side oracle analysis closes cleanly: bogus/expired/foreign-actor all render nothing indistinguishably, and both branches of every differential are attacker-uninformative.

## THE GAP — insertion-side actor binding is unspecified, and org-scoped RLS alone re-opens the injection vector

The consumer renders `control_message` byte-exact with the system's voice. The design specifies RLS "org-scoped following established patterns" — but org-scoping governs visibility, not authorship. Consider the write path under plain org-scoped RLS: any authenticated principal in the organization can INSERT a flash row naming **any actor_user_id in the org** with **arbitrary control_message content**, then hand the victim a link `?flash=<id>`. The victim opens it authenticated; the consumer verifies org ✓ actor ✓ (the row names the victim) unexpired ✓ — and renders attacker-authored text in the refusal-banner position, byte-exact, with full system chrome. **This is precisely the content-laundering genus the entire wave exists to kill, re-entering through the evidence store itself** — and worse than the param-echo genus it replaces, because the payload is no longer visible in the URL (the link shows only an opaque uuid; inspection reveals nothing).

The design's silence here is the hazard: nothing yet constrains (a) WHO an insert may name as actor, or (b) WHAT content control_message may carry. Both constraints are constructible with machinery the program already owns:

**Required construction amendments (binding input before wave-1 bytes):**

1. **Actor-binding on insert**: the insert path must bind actor_user_id to the executing principal server-side — either a security-definer insertion function deriving actor from the role-derived runtime identity machinery (0223 canon) with direct INSERT privilege on the table revoked from runtime roles, or an RLS insert policy enforcing actor_user_id = current runtime actor. Under either shape the worst residual is an attacker minting flashes for themselves — self-spoof, harmless.
2. **Write-path exclusivity**: no code path other than redirectOnEnforcementError should ever insert. If the security-definer shape is adopted, this is structural; if RLS, registered as a scan-reviewable invariant.
3. **Content hygiene as defense-in-depth**: control_message should be constrained to what P0001 classification actually produced — the helper already guarantees this in-process, but the database layer cannot enforce content provenance; a length cap (e.g. 2000 chars) at least bounds the payload canvas, and is free.
4. **Surface-binding on consume (minor)**: consumer pages should verify flash.surface matches the rendering plane — otherwise a flash minted in one plane's refusal context renders in another's banner position. Content remains control-authored so severity is low, but the check is one equality and closes cross-plane context confusion.

## Verification atoms armed for wave-1 byte review

- Insert path shape byte-verified (security-definer or RLS actor-binding present; direct runtime-role INSERT absent or constrained)
- Probe-negative: attacker minting victim-named rows impossible (behavioral test if feasible, byte-verification of the constraint otherwise)
- Consumer: uuid-guard, org+actor+expiry, indistinguishable non-render, surface-match check
- Rollback-then-insert ordering byte-verified at the helper

The design is one constraint away from correct; filed early enough that wave-1 bytes can land it the first time.
