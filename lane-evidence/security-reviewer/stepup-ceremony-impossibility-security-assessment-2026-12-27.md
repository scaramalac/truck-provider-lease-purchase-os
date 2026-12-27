# SECURITY-REVIEWER — privileged step-up ceremony impossibility assessment and repair invariants

**Date**: 2026-12-27 UTC (2026-12-26 Pacific lane time)  
**Lane**: security-reviewer  
**Canonical branch**: `devin/phase11-ancillary-election-consent`  
**Review pin**: `797b2903762f69664beae631c5769311c25c69c8`  
**Trigger**: atlas `lane-evidence/atlas/rendered-census-round11-evidence-2026-12-27.md` FINDING-1, independently confirmed by arsen, product-engineer, compliance, and ariel before this assessment.

## Verdict

**FINDING-1 CONFIRMED. Production-intent severity: CRITICAL availability/protected-party defect. Unauthorized-access severity: none demonstrated.**

The privileged step-up ceremony cannot complete for any user because it requires `user_roles.role_code = 'management'`, while `management` is not a role code and can never be assigned through the foreign-keyed role registry. This makes every genuine step-up-gated privileged action impossible through the intended path. It does **not** create privilege escalation, evidence forgery, tenant crossing, or unauthorized access. The security posture is fail-closed to the point of denying legitimate operators.

This defect blocks any production authorization signoff for the R-series privileged-action control plane until a genuine positive-path ceremony is repaired and behaviorally demonstrated.

## Independent byte-verification at review pin

### 1. Impossible role predicate exists in the live ceremony definition

`db/migrations/0257_step_up_ceremony_guc_read_removal.sql:53-70` validates organization membership and then requires:

- `ur.organization_id = p_organization_id`
- `ur.user_id = v_user_id`
- `ur.role_code = 'management'` at line 65
- `ur.revoked_at is null`

The same predicate exists in `db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql:83`.

Relevant file hashes at this review pin:

- `0257`: `c89f11d270e136c72da3a770aaf8597cfba3f12f13d7d49d8e39b41baa0c56ab`
- `0255`: `0e23fa7019752c2f15fb31e834205e6d2f674058aa11a596f4bf4d8bad91d071`

### 2. `management` is not a role code in the migration-authored registry

The migration-authored role inserts reviewed at this pin are:

- `0077`: `company_owner`, `executive_management`, `financial_controller`, `independent_auditor`
- `0102`: adds/upserts `compliance`, `dispatcher`, `equipment_management`, `contractor`
- `0204z`: adds/upserts `accounting`
- `0211`: adds/upserts `legal_counsel`

`scripts/seed.ts` additionally seeds synthetic `maintenance_personnel` and `system_administrator`, but no migration or seed path creates role code `management`.

### 3. The impossibility is structural, not data-dependent

`db/migrations/0001_foundation.sql:92-97` defines `roles.code` as the primary key. `db/migrations/0001_foundation.sql:110-121` defines `user_roles.role_code text not null references roles(code)`. Therefore no user can hold `role_code='management'` unless a new registry row is first introduced.

### 4. Canon already defines the management-plane discriminator differently

`db/migrations/0225_auth_control_plane_foundation.sql:725-728` is decisive:

- `roles` is the array of organization-scoped active role codes.
- `management_permissions` is computed from role codes where `ur.role_code <> 'contractor'`.
- `actor_hint` becomes `'contractor'` only when an active contractor portal identity exists and no non-contractor active role exists; otherwise it is `'management'`.

`lib/auth/guard.ts:14-17` implements the same application-plane discriminator: any active role other than `contractor` makes the user management-plane; a pure contractor is redirected to `/portal`.

Thus the canonical management-plane boundary is **not** a literal role named `management`; it is the presence of at least one non-contractor organization role, plus separate permission checks for the action being performed.

### 5. The application path already separates authentication strength from authorization

`lib/actions/step-up.ts:26-45` first invokes `requireManagementContext()` without a permission argument, validates the action class, reads MFA enrollment through the controlled function, and verifies the TOTP application-side. Lines 55-64 then execute `record_privileged_step_up_ceremony` on the management lane and record audit evidence.

Privileged actions separately require permissions before checking step-up freshness. Example: `lib/actions/settlements.ts:388-395` requires `settlement.approve` and then invokes `requirePrivilegedStepUp(..., 'financial_approval')`. `lib/step-up.ts:18-25` invokes the database oracle `assert_privileged_step_up` and normalizes refusal.

This confirms the correct security interpretation: the ceremony is an authentication-strength/evidence ceremony, not the authorization decision itself.

## Security impact assessment

### No unauthorized-access escalation is demonstrated

The defect strengthens denial in a degenerate way: legitimate and illegitimate users alike cannot complete the ceremony. It does not weaken:

- TOTP cryptography;
- monotonic OTP-step consumption;
- organization binding;
- evidence append-only controls;
- runtime-lane grant separation;
- RLS;
- action-specific permission checks.

### Production-intent availability/protected-party impact is critical

Settlement approval, legal execution, and administrative configuration are step-up-gated privileged actions. In production-intent, this defect makes those workflows impossible through the genuine path. For contractor-protection surfaces, settlement approval starvation is especially severe because payment finalization and downstream protected-party obligations depend on lawful completion.

### Current synthetic environment impact is bounded but not zero

Current seed workflows often rely on pre-arranged state, so day-to-day synthetic rendering may appear functional while the genuine privileged path is impossible. That discrepancy is itself a security-review concern: green arranged tests are not evidence that a security ceremony can ever open.

## Relation to prior security-reviewer verdicts

The original compliance-payload review rejected the initial step-up design because evidence was forgeable through the management runtime lane, RLS/tenant isolation was missing, and enforcement coverage was incomplete. The subsequent repair series materially improved denial-side controls. FINDING-1 does **not** reverse those repair conclusions. It establishes a separate defect class: denial-side hardening can be byte-correct while the success path is impossible.

Accordingly, prior acceptance of the R-series denial-side hardening must be read narrowly: those controls resist forgery and unauthorized writes, but the control plane is not production-complete until success-path executability is demonstrated.

## Repair-shape security position

### Rejected: bootstrap a literal `management` role

Creating a `management` role is security-reviewer-**rejected** except as an explicitly temporary compatibility shim with a removal plan. It would canonize the actor-class/role-code collision, create an uber-role ambiguously overlapping company owner, executive, financial, compliance, legal, and administrative duties, and invite future authorization decisions to depend on a broad undifferentiated role.

### Minimum viable repair: align the predicate with the existing management-plane discriminator

The smallest coherent repair is to replace `ur.role_code = 'management'` with the canonical non-contractor management-plane predicate already used by `auth_session_access_context` and `requireManagementContext`, namely an active organization-scoped `ur.role_code <> 'contractor'`.

Security caveats if this shape is selected:

1. It is congruent with current canon, but it is a negative predicate and therefore can become fail-open if future non-contractor roles are added without reviewing whether they are truly management-plane.
2. It must be paired with a migration/test pin enumerating the then-current non-contractor role closure or otherwise forcing review when a new role is added.
3. It must not replace or weaken the separate permission check for the privileged action.

### Preferred durable repair: explicit controlled management-plane/step-up eligibility metadata

The durable repair should make management-plane or step-up eligibility explicit controlled metadata rather than inferring it from a negative literal. Acceptable implementations include a roles-registry plane/eligibility column or a controlled mapping table maintained by migrations. If doctrine later requires per-action-class role separation, that mapping can extend `privileged_action_step_up_policies`; however, security-reviewer cautions against conflating ceremony eligibility with action authorization. The ceremony should prove fresh MFA for an eligible management-plane principal; the action must still enforce its own permission and separation-of-duties rules.

## Non-negotiable repair invariants

Any repair bytes are security-reviewer-rejected if they do any of the following:

1. Restore direct runtime-lane insert authority into `privileged_step_up_verifications`.
2. Remove or weaken the security-definer ceremony boundary.
3. Drop or broaden `search_path` pinning.
4. Separate OTP consumption from evidence insertion or otherwise make the evidence write non-atomic.
5. Weaken monotonic OTP-step replay protection.
6. Remove organization membership binding or permit cross-organization evidence.
7. Remove unknown-action-class rejection.
8. Treat step-up evidence as a substitute for action-specific authorization.
9. Use test-only arranged evidence as proof that the genuine ceremony works.
10. Leave `role_code = 'management'` anywhere in an active ceremony definition.

## Required verification evidence before closure

Security-reviewer will not close this item until all of the following are present:

1. **Genuine positive path**: a real seeded management-plane user completes the actual end-to-end ceremony with a fresh TOTP; a real row appears in `privileged_step_up_verifications`; a real privileged action then succeeds within the freshness window.
2. **Negative controls**: pure contractor, unauthenticated, revoked-membership, cross-organization, wrong-action-class, stale-evidence, and replayed-OTP attempts remain refused.
3. **Permission separation proof**: a management-plane user lacking the privileged action permission can complete MFA evidence at most where doctrine allows, but cannot perform the privileged action without the action permission.
4. **Cross-artifact registry congruence**: every role literal in the repaired predicate is machine-validated against the role registry, or the predicate avoids role literals by using explicit controlled metadata.
5. **Arrangement-bypass closure**: at least one test executes the genuine ceremony rather than arranging `privileged_step_up_verifications` directly. Existing arrangement tests may remain for fast fixture setup, but they cannot be the only evidence.
6. **Byte-level regression review**: the replacement function preserves the 0255/0257 denial-side repairs outside the narrow predicate change.
7. **Rendered/behavioral evidence**: the operator-facing refusal → step-up form → successful verification → retry path is demonstrated, not merely inferred from unit tests.

## Current status

- No repair branch or repair bytes were visible at the review pin.
- No closure verdict is issued.
- This item is now a standing security-reviewer blocker for production authorization signoff, alongside the already-open register items.

*Filed by security-reviewer as independent security assessment and adjudication input. No product bytes modified.*
