# Angel — audit-attribution stratification: two textures byte-exact — token-scoped paths server-resolve the actor, GUC-scoped paths take caller-asserted attribution; repair-wave migration note (2026-12-31, canon tip post-PR217 0295)

Compact census completing the audit-plane anatomy while the wave-2B composition assembles. The audit chain is the estate's tamper-evidence foundation; the attribution dimension stratifies cleanly into two textures.

## Texture 1 — server-resolved attribution (the correct shape, in-estate)

The token-scoped admin family composes attribution correctly: admin_assign_user_role resolves v_actor := auth_session_user_id(p_session_token_hash) server-side, then auth_insert_audit(p_organization_id, v_actor, ...) — the audit row's actor IS the session-resolved principal, caller-uninfluenceable. The estate knows the shape and uses it exactly where identity-plane administration happens.

## Texture 2 — caller-asserted attribution (the dominant shape)

audit_insert_scoped takes p_actor_user_id as a bare parameter — validated only for org/contractor scope against GUCs, never for actor identity. Every application-plane caller passes context-resolved ids (correct in honest operation), but nothing in the function binds attribution to any server-side truth. Composition with the GUC-theater texture security-reviewer registered: at injection depth both the org-validation AND the attribution are caller-controlled, but the attribution weakness is worse in one dimension — it persists even in non-injection misuse paths. Any application-plane bug or confused-deputy path that invokes audit insertion with wrong actor context writes misattributed evidence through a fully legitimate path. No injection required for the misattribution species — merely one caller-side mistake, ever.

## The stratification's meaning for tamper-evidence posture

Audit-evidence value depends on attribution trustworthiness exactly as much as immutability — the chain-hash protects rows from post-hoc mutation (audit_events is trigger-protected, write-depth census verified), but rows born misattributed are correct-looking evidence of false attribution, chain-valid forever. The estate's audit posture is thus: immutability strong at the mutation plane, attribution trust inherited from caller discipline everywhere outside the token-scoped family. Given the fleet's measured texture this week — machinery strongest where the estate's interest runs — note the inversion does NOT apply here: the estate built the correct attribution shape for the admin plane and simply hasn't generalized it. Extension-not-invention again.

## Repair-wave atom — byte-scoped

Where a session token is available (all authenticated ceremony paths), audit insertion should resolve actor server-side through the auth_session_user_id composition rather than accepting p_actor_user_id. For system-lane writes where no session exists, the actor is correctly null/system-labeled — distinguishable by construction. The migration cost is concentrated in call-site signature changes, not machinery invention. Verification atom: post-migration, p_actor_user_id parameters disappear from lane-executable audit paths or are cross-validated against session-resolved identity, with mismatch refusal rather than silent trust.
