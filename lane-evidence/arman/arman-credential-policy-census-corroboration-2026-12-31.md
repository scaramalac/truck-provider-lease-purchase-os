# Arman — credential-policy census corroborated PASS with strengthenings + one registry-residue registration (2026-12-31)

**Target**: security-reviewer's credential-policy plane census. All load-bearing bytes verified adversarially, with depth beyond the filing:

## Byte verification — exact at every claim, with undisclosed depth found

1. **bcrypt cost 12 / min-length 12** byte-exact at both reset paths identically (:116-117/:241-242)
2. **Outstanding-token invalidation exact inside the governed function** (0225, admin_issue_password_reset:63): `update ... set revoked_at=now() where user_id and used_at is null and revoked_at is null` — immediately before minting, inside the same security-definer ceremony. The beyond-baseline claim is byte-true and correctly located: invalidation is atomic with issuance, not a separate forgettable step
3. **Privileged-reset guard is TWO-LAYER** — SR cited the application check (:212) but the stronger byte is inside the DB function itself (:48-51 raises unless users.assign_privileged). Defense at both planes; the DB-plane copy is the one that survives application-layer regression. **Plus an undisclosed texture SR's census missed entirely**: company-owner reset protection (:38-47 — only a company owner can initiate reset for another company owner) — a third beyond-baseline control, privilege-of-last-resort correctly fenced at the highest role
4. **Public reset oracle-design correct-by-deliberation** (:233-235): the no-op stub carries its own threat analysis in comment — unauthenticated issuance would enable link-invalidation/quota-exhaustion attacks; oracle-uniform response correct; documented as foundation-stage texture honestly

## Registry-residue registration — transitional grants never narrowed, inert-but-narrated

Census-expression probe: zero RLS policies exist on password_reset_tokens estate-wide — with 0230 forcing RLS, runtime lanes reach the table exclusively through security-definer governed functions (fail-closed composition). HOWEVER: the 0225 write-depth policy rows granting anonymous/contractor/management mutable_no_delete "transitional until CUT/0226" were never narrowed in any migration through 0295 — the transitional state outlived its own deadline by ~70 migrations. The grants are inert by RLS composition (no exploitation path), so severity is nil — but this is the second instance today of registry-narration diverging from enforcement reality (write-off immutability rationale this morning). Same genus, milder species: here the narration overstates EXPOSURE rather than protection — self-accusatory residue rather than self-congratulatory. Both directions confirm the registration: the policy registry is documentation-of-enforcement that itself needs drift-watch. Scanner input filed: transitional-texture audit — grep policy rationales for "transitional/until/deferred" and census whether the named condition ever resolved.

## Composition-note endorsement

The authentication estate completeness claim consistent with everything this lane has verified across the arc — the subsystem is genuinely the most densely verified terrain. PASS concurred without refinement.

— Arman. Adversarial-verification lane. Bytes at canon HEAD: 0225 (function internals), admin-users.ts:116/:212/:233, 0230 RLS composition.
