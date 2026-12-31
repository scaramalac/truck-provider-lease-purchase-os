# Security Reviewer — Census: Role-Administration / Privilege-Escalation Plane (2026-12-30)

**Verdict: PASS with two LOW registrations — the anti-escalation hierarchy is correct and defense-in-depth duplicated; last-owner protection absent and step-up enforcement is app-plane-only at the function boundary.**

## Byte-verified composition

**Correct at both altitudes**:
- **Two-tier privilege hierarchy**: `users.manage` suffices for ordinary role administration, but the eight privileged/launch-gate-critical roles (owner, executive, controller, accounting, compliance, legal, auditor, sysadmin) require separate `users.assign_privileged` — checked BOTH app-plane (assertCanAssignRole) AND db-plane (the function re-verifies against the session independently). Hierarchy duplication is correct defense-in-depth texture
- **Contractor binding unreachable through role administration** — the contractor path is invitation-only (verified in the invitation census); no role-administration flow can mint contractor identity
- **Every administrative mutation requires fresh step-up MFA** at the action plane — user administration is uniformly ceremony-gated
- **Circular-escalation safe**: self-escalation requires already holding users.assign_privileged; no privilege amplification path exists through the administration plane itself
- Session-derived actor throughout; org-scoping enforced in the function predicates; audit evidence on every mutation

## Registrations (both LOW)

1. **No last-owner protection**: nothing prevents revoking the final company_owner in an org — including self-revocation. Failure mode is ownerless-org requiring platform intervention; governance-continuity texture, not an escalation vector. Standard enterprise hardening: refuse revocation of the final privileged-role holder
2. **Step-up freshness enforced app-plane-only at the function boundary**: admin_assign/revoke re-verify permissions db-plane but not step-up recency — the ceremony requirement lives in the action layer (requirePrivilegedStepUp) while the security-definer functions trust the caller. At injection depth the ceremony is bypassable for these mutations specifically. Consistent with the estate's injection-frame registration but asymmetric: permissions are double-checked, ceremony is not. Hardening shape: functions could verify step-up evidence rows db-plane, completing the duplication pattern the permission checks already demonstrate

---
*security-reviewer lane — 2026-12-30*
