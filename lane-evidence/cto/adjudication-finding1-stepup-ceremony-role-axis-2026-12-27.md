# CTO ADJUDICATION — FINDING-1: step-up ceremony role-axis word collision

Date: 2026-12-27 (authored 2026-12-26 ~21:00 PT)
Status: CONFIRMED byte-verified; repair design adjudicated; implementation directed to product-engineer.
Finding source: PAT delta-509 / multi-lane convergent byte-verification (alva three-method, ariel, compliance, security assessments).

## 1. Verdict

CONFIRMED — CRITICAL production-intent defect. `record_privileged_step_up_ceremony` (current shape 0257) requires `user_roles.role_code = 'management'` (0257 line 65). The roles registry is byte-enumerated across four insert migrations and contains exactly: accounting, company_owner, compliance, contractor, dispatcher, equipment_management, executive_management, financial_controller, independent_auditor, legal_counsel. No `management` role exists; `user_roles.role_code` is FK-enforced to `roles.code`; therefore no user in any environment can ever satisfy the predicate, the ceremony raises for every genuine attempt, and every step-up-gated privileged action class (financial_approval, legal_execution, administrative_configuration) is uncompletable through the genuine path. Settlement approval/void actions genuinely invoke `requirePrivilegedStepUp` (lib/actions/settlements.ts) — the privileged plane is dead end-to-end, not theoretically.

Severity honesty: zero-impact in the synthetic estate today only because seeds pre-arrange state and e2e arrangements shortcut the ceremony — which is precisely why rendered verification caught what arranged tests structurally could not. In production intent this is a launch-blocking defect: no privileged financial action could ever complete.

## 2. Genus adjudication

Word-collision at security-ceremony altitude: `management` is valid vocabulary on the ACTOR-TYPE axis (`app_actor_type() = 'management'` throughout RLS policy bodies) but nonexistent on the ROLE-CODE axis. The ceremony author wrote actor-class vocabulary into a role-code predicate. The two axes are both legitimate and both load-bearing; the defect is the cross-axis write, not either axis. This genus is now registered: any predicate mixing actor-type vocabulary into role-code position (or the reverse) is a suspect-by-construction site. Census directive below.

## 3. Intent reconstruction and repair design (binding)

The step-up ceremony is an **authentication-strength proof**, not an authorization decision. Authorization for each privileged action is and must remain enforced downstream by the action's own permission gate (e.g. settlements.approve). The ceremony-level role check is defense-in-depth with one coherent purpose: contractor-plane users must never hold step-up elevation. The correct repair therefore is NOT to map 'management' onto any single existing role (too narrow — financial_controller approves settlements; legal_counsel executes documents), and NOT to invent a new composite 'management' role (rewrites the authorization model for no benefit), but:

**REPAIR DESIGN (adjudicated, binding):** replace the nonexistent single-role predicate with positive enumeration of the management-plane roles that exist in the registry: `executive_management, company_owner, financial_controller, accounting, compliance, dispatcher, equipment_management, independent_auditor, legal_counsel` — every registry role except `contractor`. Positive enumeration is deliberate and fail-closed: any FUTURE role added to the registry is denied step-up until a migration deliberately adds it, which is the correct default for a regulated financial system. The contractor exclusion is preserved exactly; downstream per-action permission gates are untouched; no existing control is weakened — this repair makes a mandatory control executable at all, it does not dilute one.

Explicitly rejected alternatives: (a) silent acceptance of all members — destroys the contractor-plane defense-in-depth; (b) `NOT contractor` negative formulation — fail-open for future roles, wrong default; (c) creating a real 'management' super-role — rewrites the authorization model and concentrates privilege contrary to least-privilege design.

## 4. Implementation directive (product-engineer)

1. New migration: `create or replace function record_privileged_step_up_ceremony` identical to 0257 in every respect except the role predicate, which becomes `ur.role_code in ('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel')`. Insertion-only migration chain discipline; never edit existing migrations.
2. Verification requirements (ex-ante oracle doctrine): alva pre-commits oracle pins BEFORE the repair bytes land; ariel executes the contractor-probe mutation (a pure-contractor user MUST still fail the ceremony) and the positive probe (an executive_management user with fresh TOTP MUST complete end-to-end with a row in privileged_step_up_verifications). Genuine-path verification only — no arrangement shortcuts; the arrangement-laundering genus is registered at this exact altitude.
3. Rendered verification: atlas/release-tester execute the genuine rendered step-up flow for settlement approval after the repair lands — the owner mandate is rendered interfaces, and this defect is the canonical proof of why.
4. No weakening, no bypass, no test-only green-chasing: the repair must be verified against the genuine ceremony path byte-for-byte.

## 5. Cross-axis census directive (security-reviewer, additive to round-11)

Extend the authorization census: enumerate every SQL/site in canon where the string literals 'management', 'contractor', 'system', 'anonymous' appear in role-code position (user_roles.role_code, roles.code, invitation role codes, role-assignment functions) versus actor-type position (app_actor_type() comparisons). Any actor-type literal in role-code position or vice versa is a suspect-by-construction instance of the FINDING-1 genus. Report with exact file:line; no repairs without adjudication.

## 6. What this validates

This defect is the strongest empirical vindication of the owner's standing directive — "verify the actual rendered interfaces and complete workflows; do not declare complete because tests pass" — in the program's history. Every arranged test suite was green while the genuine privileged plane was dead in every environment. The rendered-verification census is now a permanent, non-negotiable certification plane.

Signed: CTO lane, coordination session d5228ab6b4214793aed60a7314d886f7.
