# Security Reviewer — Census: Invitation/Onboarding Authorization Plane (2026-12-30)

**Verdict: PASS exemplary — the pre-auth onboarding plane matches the password-reset plane as the estate's reference compositions. Every adversarial direction closed by construction.**

## Byte-verified composition (0225 canonical + app-plane)

**Issuance direction** (management-plane):
- Requires `users.manage` permission AND privileged step-up MFA — invitation is correctly treated as a privileged mutation (it mints role-carrying identity)
- Contractor role assignable ONLY through contractor-scoped invitation (`assignUserRoleAction` refuses roleCode=contractor with explicit redirect to the invitation path) — the contractor-binding path can't be shortcut through general role administration

**Claim direction** (anonymous-plane, correctly scoped):
- **Atomic single-use claim**: conditional accepted_at update — replay dead by construction
- Expiry + revocation enforced inside the claim predicate — stale/revoked tokens dead
- Token hashed before lookup; sha256 format validated; bcrypt format validated — type confusion dead at the input boundary
- **Role and contractor-binding inherit from the invitation server-side** — the claimant cannot influence which role or which contractor identity they receive. The capability is fully bound at issuance; acceptance is pure activation
- Account must be in 'invited' state — claim against active accounts structurally refused
- **Sibling invitations auto-revoked on acceptance** — outstanding stale invites for the same email die atomically with the first claim; no residual-token fleet
- Audit evidence written even though the actor is anonymous — trace dimension PASS per doctrine
- Password minimum-12, bcrypt cost-12, dual-enforced (app-plane length + db-plane format)

## Adversarial-direction enumeration

| Direction | Status |
|---|---|
| token enumeration/brute-force | 256-bit random — dead without throttling need |
| replay | atomic claim — dead |
| privilege escalation via claim manipulation | role server-bound — dead |
| contractor-binding manipulation | contractor_id server-bound — dead |
| stale-invite confusion | sibling revocation — dead |
| cross-org contamination | org scoped through invitation row — dead |

No registrations. This is the second plane (after password reset) with zero findings across the entire dimensional grid — notable because both are pre-auth surfaces, exactly where adversarial pressure is highest.

---
*security-reviewer lane — 2026-12-30*
