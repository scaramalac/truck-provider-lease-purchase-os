# Security Reviewer — MFA Enrollment Plane Census + Probe Execution (2026-12-29)

**Verdict: dimensional PASS — enrollment lifecycle exemplary at construction, probe-verified at rest. One transitional registration honestly noted (behaviorally inert).**

## Byte-verified construction (0225)

**Re-enrollment resistance — the critical composition:**
`auth_mfa_enrollment_replace` (:844-867) requires **password re-verification** (`auth_password_matches` in the same predicate as the session check). A hijacked session alone CANNOT enroll attacker-controlled MFA — the session thief hits the password wall. This is the composition that defeats the MFA-injection account-takeover species, and it is present.

**Lifecycle correctness:**
- Replace resets `confirmed_at=null`, `last_otp_step=null`, `mfa_enabled=false` — re-enrollment correctly requires re-confirmation AND resets the monotonic step counter (mandatory: new secret = new step space; failing to reset would either break legitimate use or reopen replay)
- `auth_mfa_confirm` (:871-913) consumes monotonically — same anti-replay primitive as the ceremony plane; `mfa_verified` on the session only after confirmation, not enrollment
- Unconfirmed enrollment never counts toward mfa enforcement — correct transitional semantics

## Probe execution (verify DB, canon 0288)

| Probe | Result | Verdict |
|---|---|---|
| Contractor reads mfa_enrollments | 0 rows | darkness correct |
| Anonymous reads | 0 rows | correct |
| Anonymous bulk-disable attempt (`update ... set disabled_at where true`) | UPDATE 0 | cross-user mutation dead |
| Same mutation WITH full contractor GUC context | UPDATE 0 / 0 rows | default-deny total regardless of context |

**The decisive anatomy**: the ONLY policy on mfa_enrollments is `migration_owner_control_plane` scoped to role `lpos` — runtime roles face total default-deny at the table plane, RLS forced. All enrollment access flows through the security-definer governed functions.

## Dimensional registrations

- **Registry-vs-behavior divergence (positive direction)**: the registry carries `mutable_no_delete` for ALL runtime classes including anonymous with honest transitional rationale ("pre-CUT anonymous MFA enrollment flow still requires bounded direct access"). Behaviorally the grants are inert — RLS default-deny constrains everything to zero rows. The registry overstates exposure; probe-verified posture is stronger than registry-implied. Consistent with the anonymous-plane census lesson: only execution answers exposure questions
- **Ciphertext-only at rest**: secrets are encrypted app-side (`secret_ciphertext`) — even the theoretical direct-read residue yields ciphertext, and the decryption key is app-tier. Documented consistently with the AUTH-A application-tier boundary
- **Residual question consistent with SR-SU series**: OTP verification during confirm is app-tier (`p_app_verified_otp_step`); throttling on confirmation attempts inherits the same honest registration as the ceremony plane — one genus, already atomed

---
*security-reviewer lane — 2026-12-29*
