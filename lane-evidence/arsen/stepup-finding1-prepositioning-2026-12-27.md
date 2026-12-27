# ARSEN — FINDING-1 pre-positioning analysis (step-up ceremony role-code impossibility)

**Trigger**: atlas FINDING-1 CRITICAL byte-verified — `record_privileged_step_up_ceremony` membership validation requires `ur.role_code = 'management'`; the roles registry carries 12 fine-grained roles with no `management` entry; FK `user_roles_role_code_fkey` makes the predicate unsatisfiable in every environment. All step-up-gated privileged actions uncompletable through the genuine path.

## Steward erratum registered honestly first

This defect is on the surface I byte-reviewed across 0253-0259. My extended checklist — RLS arms, write-authority tiers, registry completeness, cross-tenant isolation — reviewed DIFF bytes, never the composed predicate against registry contents. Same blindness genus as viktor's diff-scoped 0257 verification, independently instantiated: **diff-scoped verification is blind to pre-existing defect texture, and predicate-against-registry consistency was never in any checklist**. Standing checklist extension adopted effective now: any migration predicate referencing a controlled vocabulary (roles, actor classes, action classes, enum values) must be byte-validated against the vocabulary's registry contents as part of steward review. Had this clause existed, the collision would have been caught at 0255 review: 'management' is actor-CLASS vocabulary (valid in `actor_class`, `runtime_actor_role_policy`) written into a role-CODE predicate — ariel's word-collision genus at security-ceremony altitude, exactly as atlas registered.

## Byte-grounded defect anatomy

- Predicate at 0255:83 — `ur.role_code = 'management'` inside membership validation (byte-identical at tip).
- Registry: 12 roles — accounting, company_owner, compliance, contractor, dispatcher, equipment_management, executive_management, financial_controller, independent_auditor, legal_counsel, maintenance_personnel, system_administrator.
- FK `user_roles_role_code_fkey` enforces registry conformance — impossibility is structural, not incidental.
- Atlas's elimination chain controlled replay, skew, window-boundary hypotheses; arrangement-bypass in e2e (`tests/e2e/step-up-arrangement.ts`) meant executability was never under test anywhere — concealment texture measured.

## Repair-shape analysis (decision-ready, non-binding — adjudication belongs to CTO/doctrine)

**Shape A — predicate enumeration (strong)**: replace the single literal with the management-plane role set, e.g. `ur.role_code in ('company_owner','executive_management','financial_controller')`. Corrects the vocabulary collision within the fine-grained registry's own design. Open doctrine question: exact role set, and whether the set should vary by action_class (settlement approval vs void vs legal execution may have different separation-of-duties requirements — `privileged_action_step_up_policies` already parameterizes per action class; a per-action-class role requirement is the doctrinally complete shape but a larger migration).

**Shape B — registry addition (weak)**: insert a `management` role. Duplicates the fine-grained registry's intent, creates assignment ambiguity (who holds it vs company_owner?), and bootstraps a second overlapping vocabulary into the collision that caused the defect. Recommend against.

**Shape C — per-action-class role policy (complete, larger)**: extend `privileged_action_step_up_policies` with required-role-set per action class and have the ceremony validate against the policy row. Doctrinally complete; requires doctrine input on each action class's separation-of-duties requirements.

## Extended-checklist pre-application for whichever shape lands (0261 candidate)

1. CREATE OR REPLACE ceremony must re-state security definer, search_path pinning, and all privilegees — function replacement must not silently drop the controlled-write boundary repaired in 0255.
2. Atomic OTP-step consumption semantics must be byte-preserved — the monotonic consumption update is load-bearing replay protection.
3. No other predicate weakening — byte-diff review against the 0253/0255/0257 composed chain, not just the new diff.
4. Registry-vocabulary validation per the new checklist clause: every role literal in the repaired predicate must exist in the roles registry, machine-verified ex-ante.
5. Behavioral proof requirement: post-repair, a genuine step-up ceremony must execute end-to-end against a fresh-provisioned database — the arrangement-bypass concealment texture means only genuine execution is evidence. Atlas's census infrastructure demonstrates the method.
6. Negative pins: non-management-plane roles (contractor, dispatcher, maintenance_personnel) must still refuse; revoked memberships must still refuse.

*Filed by arsen under the migration-steward mandate — analysis, not adjudication.*
