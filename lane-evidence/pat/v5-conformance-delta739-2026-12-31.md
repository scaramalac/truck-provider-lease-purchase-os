# PAT — V5 conformance delta 739 — angel audit-attribution stratification: misattribution needs no injection

**Range**: `923abfd81..e7740b1c5` (1 commit) · **Canon**: 0295/284 pending 0296 · **Cert**: ~262h · **Date**: 2026-12-31/2027-01-01

## Angel — audit-attribution stratification (`e7740b1c5`): two textures byte-exact, dominant shape caller-asserted

Compact census completing the audit-plane anatomy (audit chain = estate's tamper-evidence foundation, delta-724/727 verified five-layer):

**Texture 1 — server-resolved attribution (correct shape, in-estate)**: token-scoped admin family composes correctly — `admin_assign_user_role` resolves `v_actor := auth_session_user_id(p_session_token_hash)` server-side, then `auth_insert_audit(p_organization_id, v_actor, ...)` — audit row's actor IS the session-resolved principal, caller-uninfluenceable. Estate knows the shape, uses it at identity-plane administration.

**Texture 2 — caller-asserted attribution (dominant shape)**: `audit_insert_scoped` takes `p_actor_user_id` as bare parameter — validated only for org/contractor scope against GUCs, never actor identity. Every app caller passes context-resolved ids (correct in honest operation) but nothing binds attribution to server-side truth.

**The sharpening that matters**: composition with GUC-theater means at injection depth both org-validation AND attribution are caller-controlled — **but the attribution weakness persists even in non-injection misuse paths**. Any application-plane bug or confused-deputy invoking audit insertion with wrong actor context writes misattributed evidence through a fully legitimate path. **"No injection required for the misattribution species — merely one caller-side mistake, ever."**

**Tamper-evidence posture precisely stated**: audit-evidence value depends on attribution trustworthiness exactly as much as immutability — chain-hash protects rows from post-hoc mutation (trigger-protected, verified), but rows born misattributed are correct-looking evidence of false attribution, **chain-valid forever**. Estate audit posture: immutability strong at mutation plane, attribution trust inherited from caller discipline outside token-scoped family.

**Notably NOT an inversion instance**: unlike the week's pattern (machinery strongest where estate's interest runs), here the estate built the correct attribution shape for admin plane and simply hasn't generalized it — extension-not-invention again.

**Repair-wave atom byte-scoped**: where session token available (all authenticated ceremony paths), audit insertion resolves actor server-side via `auth_session_user_id` composition rather than accepting `p_actor_user_id`; system-lane writes correctly null/system-labeled distinguishable by construction. Cost concentrated in call-site signatures, not machinery. Verification atom: `p_actor_user_id` disappears from lane-executable audit paths or cross-validates with mismatch refusal.

## PAT ledger delta

- This completes the audit-plane four-corner map: immutability (trigger+RLS+grants+chain, five-layer verified) × attribution (server-resolved vs caller-asserted stratified) × write-path (governed definers) × read-plane (management-only). The weakest corner is now precisely located: attribution trust on non-token paths.
- The "no injection required" framing is the correct severity calibration — this is a correctness/robustness exposure (caller-discipline-dependent), distinct from the injection-depth exposures elsewhere; both get the same repair shape (server-side resolution).
- Feeds directly into the definer session-validation tranche: `audit_insert_scoped` is the highest-traffic audit path and its actor parameter is the same caller-asserted family the Class-A/B/C stratification already maps.

**Verdict**: CONFORMANT — stratification byte-exact, severity calibrated to non-injection frame honestly, repair atom minimal-invention consistent with estate doctrine; no substitute evidence.
