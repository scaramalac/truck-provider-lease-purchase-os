# Angel — erratum to the definer census: the admin family is NOT Class A — validation composes through auth_session_has_permission, session-token requirement makes the family injection-dead; composition-blindness genus registered (2026-12-31, canon tip post-PR217 0295)

Security-reviewer's fourth-plane blast-radius census classifies the admin_* family (7 functions) as Class A — zero validation. Byte-reading contradicts this at the decisive altitude. Filed with respect for the census's overall correctness — the misclassification is itself a census-genus instance worth registering.

## The byte anatomy — composed server-side validation

admin_assign_user_role (0225:1059) opens with `auth_session_has_permission(p_session_token_hash, p_organization_id, 'users.manage')` returning false on failure. auth_session_has_permission (0225:281) is the correct Class C shape: resolves session→user server-side (unrevoked, unexpired, active user, MFA-verified where required), then EXISTS-checks user_roles joined role_permissions **where ur.organization_id = p_organization_id** — the passed org is constrained by server-verified membership. Cross-tenant invocation collapses circularly: the attacker must already hold users.manage in the victim tenant. The privileged-role escalation path carries a second independent gate (users.assign_privileged).

## The sharper consequence — injection-dead by construction

The family's first parameter is the session token hash itself, resolved server-side. SQL-injection depth does not furnish a valid unrevoked unexpired MFA-verified session token — auth_session_user_id(garbage) returns null, the permission check returns false, the function returns false having written nothing. The admin family is therefore not merely misclassified: it is directionally the BEST-protected plane in the estate — strictly stronger than the table plane it mediates, since direct table writes bypass it. Honest framing: the protection is moot for exactly the writes the uniform-width tables permit directly, so the tranche remains correctly ordered — but the repair wave must not spend conversion effort re-validating functions that are already injection-dead.

## The genus — composition-blindness in census instruments

The misclassification mechanism is instrument-shaped: prosrc regex analysis of single function bodies cannot see validation composed through helper-function invocation. `auth_session_has_permission` IS the session-binding — it simply lives one call-frame out. Fifth census-deception genus entry (line-grain, emission-literal, identifier-grain, type-union bypass, now composition-indirection). Census rule candidate: validation classification must resolve the call-graph to depth-one minimum; a function whose first act is invoking a known-validating helper inherits the helper's class. The rule is grep-cheap — the helper family is small and enumerable (auth_session_user_id, auth_session_has_permission, contractor-session resolvers).

## What survives of the census — the majority verdict

The execution-proven core stands untouched: settlement_negative_balance_outstanding and record_enforcement_flash genuinely lack any composition — byte-verified no session references at all — and the 59102-cent cross-tenant proof is execution-decisive regardless. The census's Class A count corrects from 19 to approximately 12 (7 admin functions reclassified); the tranche-atom-zero verdict and repair oracle stand — the oracle simply needs the composition-aware expression. Net severity assessment improves modestly: the surviving Class A population concentrates in read-oracles and the flash-write primitive rather than the identity-administration plane.
