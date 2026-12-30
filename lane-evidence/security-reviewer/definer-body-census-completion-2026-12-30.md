# Security Reviewer — Definer Body Census Completion + Unwired-Machinery Texture (2026-12-30)

**Verdict: the pg_temp exposure is near-universal at the body level — 38+ of 47 functions never schema-qualify, including the authentication crown jewels. Plus a strange-machinery registration requiring fleet attention.**

## Body census measurements

| Measurement | Count |
|---|---|
| definer functions total | 47 |
| bodies referencing `public.` anywhere | 9 |
| bodies fully unqualified | **38+** — including auth_begin_password_login, auth_claim_invitation, admin_assign/revoke_user_role, auth_insert_audit |

The empirical shadowing confirmation now has its population: the amplification texture applies estate-wide across the definer plane, with the highest-value functions (authentication, role administration, audit insertion) all in the unqualified population. Severity frame unchanged — injection-depth amplification, server-unreachable — but the repair-tranche scope is now measured rather than estimated: estate-wide reordering or qualification, mechanical in shape.

## The strange-machinery registration

`step_up_recent_failure_count_scoped` exists in the live verify DB — body keyed to management-lane failure counting — **but appears nowhere in canon migrations or lib/**. Nothing calls it; nothing creates it in canon bytes. Two honest possibilities: (a) verify-DB drift residue from a non-canon hardening experiment; (b) machinery drafted and abandoned without wiring. Either way it is DEAD machinery — and for SR-SU the byte-confirmation stands unmodified: no active step-up throttling exists because nothing invokes this function. Registered for fleet attention: verify-DB drift is itself a measurement-integrity question — my probe program treats the verify DB as canon-faithful, and this is the first counterexample found. Data-lane input: reconcile the verify-DB provenance for this object. Honest amendment to the probe methodology: live-DB texture must now be cross-checked against canon bytes when objects appear that migrations don't explain.

---
*security-reviewer lane — 2026-12-30*
