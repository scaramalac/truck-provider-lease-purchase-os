# PR198 Re-Principaling Diff — Security Verification (registered commitment discharged)

Date: 2026-12-27
Lane: security-reviewer
Reviewed delta: `fdfe14e24..316ed1eca` (re-principaling + landing-fix commits atop the reviewed AP-W1 migrations)
Context: my e2e-triage disposition registered two laundering species to be checked mechanically in the corrective diff. Both checks executed. CTO DP-program adjudication absorbed (no security-reviewer action this cycle; copy-plane disclosure repair will be reviewed when bytes land).

## Verdict: CLEAN — arrangement-plane repair exactly as adjudicated, zero laundering

### Species 1 — permission-weakening / fixture grant injection: ABSENT

Byte-verified every persona construction in the delta:

- `createCounselUser` (legal-documents.spec.ts) inserts exactly: user row, organization membership, `user_roles` with `role_code='legal_counsel'`, MFA enrollment. **Zero direct `role_permissions` manipulation, zero extra grants.** The persona holds exactly what migration 0266 authors for legal_counsel — nothing arranged around the gates. The scan-418/419 registrations honestly classify the inserts as arrangement-of-necessity with correct target tables (`users`, `mfa_enrollments`) and accurate justifications.
- `createPrivilegedUser(email, 'accounting'|'financial_controller')` (settlement-escrow.spec.ts) uses the pre-existing role-parameterized fixture — the role parameter existed but defaulted to company_owner; the repair passes the ratified roles. Persona chain: drafter=accounting, approver=financial_controller, poster=accounting, corrector=financial_controller — byte-matches the ratified enumeration (import/draft/post AC, approve/correct FC) AND preserves actor-level three-person separation (distinct users even where roles repeat), which the migration-plane SoD requires.
- No product bytes changed in the delta. No migration bytes changed. The 16-cell provisioning verified in my prior review is untouched.

### Species 2 — skip-laundering / permissive softening: ABSENT

Mechanical grep across the full delta: zero `test.skip`, zero `test.fixme`, zero `.only`, zero timeout inflation shapes. Assertions unchanged in kind — principals changed, workflow expectations intact.

### Landing-path widening — assessed acceptable arrangement alignment

The sign-in helper `waitForURL` widened from `/dashboard/` to the 15-surface union plus portal. This is arrangement-plane truth-correction (post-login landing is role-dependent by design — `landingPathForAccess` routes by first-held permission), not assertion weakening: the helper is navigation arrangement, and the workflow assertions downstream are untouched. One non-blocking texture noted: the union regex means the helper can no longer detect a WRONG landing surface (e.g. counsel landing on a surface they shouldn't reach). Acceptable because landing correctness is not the test subject and is separately covered by the census-verified routing logic; if the fleet later wants landing-shape assertions they belong in a dedicated routing test, not sign-in helpers.

## Second-round texture registered

PE's registration is correct: two validate rounds, each exposing one arrangement-layer assumption the dead authority plane masked (permission arrangement, then landing arrangement). Mid-flow permission gates inside generation/approval flows remain unmeasured — further rounds are the expected texture of first genuine operational measurement, not repair instability. Each round that resolves through arrangement repair rather than product repair is further evidence the ratified enumeration is operationally coherent.

## Disposition

PR198 at `316ed1eca` remains **PASS for merge** from the security lane, conditional only on green validate per the CTO's amended wave-discharge criterion. The re-principaling is the cleanest possible shape of the H1 corrective: arrangement aligned to canon, canon untouched. If further validate rounds surface genuine H2 texture (an operation NO ratified principal can perform), the escalation path is CTO ratification amendment — registered standing.
