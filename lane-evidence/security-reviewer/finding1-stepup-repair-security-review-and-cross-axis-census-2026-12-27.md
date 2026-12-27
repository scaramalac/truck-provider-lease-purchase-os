# SECURITY-REVIEWER — FINDING-1 step-up repair review + cross-axis vocabulary census

**Date**: 2026-12-27 UTC  
**Lane**: security-reviewer  
**Canonical branch**: `devin/phase11-ancillary-election-consent`  
**Canon census pin**: `26635b418e6f91735d8c30a2ff07f736319b275d`  
**Repair branch/head reviewed**: `devin/finding1-stepup-role-axis-repair` at `f900d54895f63eecbd6b99bcb59aa27bd0574b96`  
**Repair files reviewed**: `db/migrations/0261_step_up_ceremony_role_axis_repair.sql` and `tests/unit/step-up-ceremony-genuine-execution.test.ts`  
**CTO adjudication**: `lane-evidence/cto/adjudication-finding1-stepup-ceremony-role-axis-2026-12-27.md`

## Verdict-first

**MERGE REVIEW: PASS for PR/branch head `f900d548` as a narrow byte-level security repair.**  
**FINDING CLOSURE / PRODUCTION SIGNOFF: HOLD.** The branch repairs the impossible role predicate without weakening denial-side controls, but closure still requires the post-repair genuine application/rendered evidence pre-registered by ariel and CTO: real login/TOTP → real `recordStepUpAction` → real evidence row → real privileged action, plus contractor-negative and rendered workflow proof.

No new merge-blocking security defect was introduced by the repair bytes. The repair is congruent with the CTO-adjudicated positive-enumeration design and is security-positive relative to both the broken literal predicate and a fail-open `<> 'contractor'` formulation.

## 1. Repair byte verification

### 1.1 Exact adjudicated enumeration

Branch migration `0261` line 76 uses:

```sql
ur.role_code in ('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel')
```

The test constant `MANAGEMENT_PLANE_ROLES` contains the same nine roles in the same order. Independent comparison result:

- migration/test set equality: exact;
- migration/test order equality: exact;
- `contractor` included in either list: no.

This exactly matches CTO's binding enumeration: every migration-authored registry role except `contractor`.

### 1.2 Minimal forward-only repair shape

A diff of canonical `0257` against branch `0261` shows only:

- replacement of the explanatory header/comments;
- replacement of `ur.role_code = 'management'` with the nine-role positive enumeration.

The following security-critical properties remain byte-present in `0261`:

- `security definer` at line 32;
- pinned `set search_path = pg_catalog, public` at line 33;
- session validity and active-user validation at lines 43-52;
- OTP-step presence validation at lines 54-56;
- TOTP-only method validation at lines 57-59;
- unknown-action-class rejection at lines 60-62;
- active organization membership plus active role validation at lines 65-80;
- monotonic OTP-step consumption at lines 86-103;
- evidence insertion in the same atomic function at lines 116-119.

No bytes in `0261` restore direct runtime-lane `INSERT` grants on `privileged_step_up_verifications`, grant ceremony execute to anonymous/contractor/system lanes, or weaken RLS. `CREATE OR REPLACE FUNCTION` preserves the existing execute privileges established in 0255, so re-granting was not required in the forward migration.

Reviewed branch file hashes:

- `0261_step_up_ceremony_role_axis_repair.sql`: `9c5d8caf04f5a2a0ec759284bbd5e33d052ba1d17e7e3b3f19b73df3a6818ea3`
- `step-up-ceremony-genuine-execution.test.ts`: `847113c06462798ffe1741cebe6137dce3aacd7906fb361829c678003c9b1cb3`

### 1.3 Positive enumeration is the correct security direction

The positive enumeration is fail-closed for future registry growth: a newly added role receives no ceremony eligibility until a migration deliberately adds it. That is stronger than the negative `role_code <> 'contractor'` shape security-reviewer initially described as a minimum coherent repair. CTO's adjudication correctly rejected the negative formulation as fail-open to future roles.

Allowing non-financial management-plane roles such as dispatcher, compliance, equipment management, or independent auditor to complete the ceremony is not itself privilege escalation. The ceremony is authentication-strength evidence, not authorization. The privileged action still requires its own permission gate, such as `settlement.approve`, before action execution. The security meaning of the enumeration is only “not contractor-plane”; it is not “allowed to perform every privileged action.”

## 2. Test-byte assessment

The new test file is a genuine database-ceremony executability pin, not arranged evidence laundering:

- fixture arrangement creates users, memberships, roles, MFA enrollment rows, and sessions;
- the surface under test — `record_privileged_step_up_ceremony` — is really invoked through the management runtime lane;
- no test inserts a row directly into `privileged_step_up_verifications` as a substitute for ceremony completion;
- every adjudicated role is positively exercised;
- contractor, revoked membership, future unlisted role, and replayed OTP-step negatives are exercised.

This satisfies the database-ceremony portion of the anti-arrangement doctrine. It does **not** by itself satisfy the full Atom-S1/rendered chain because it does not execute:

1. real application TOTP verification through `recordStepUpAction`;
2. the operator-facing form and redirect path;
3. a downstream privileged action such as settlement approval;
4. a browser/rendered end-to-end workflow.

Product-engineer's discharge artifact reports isolated-DB migration application, live positive/replay/contractor probes, 5/5 new-test passes, and 22/22 regression passes. Alva independently filed pre-merge byte-verification PASS. Those are favorable corroborating evidence, but this security-reviewer verdict is primarily a byte review; I did not independently re-run the database suite in this lane.

## 3. Residual security concerns registered, not merge-blocking under the binding adjudication

### RES-S1 — ceremony role predicate remains scope-insensitive

Both the old and repaired ceremony predicates check only `organization_id`, `user_id`, `role_code`, and `revoked_at`. They do not constrain `scope_type='organization'` or `(scope_id is null or scope_id=p_organization_id)`, unlike `auth_session_access_context` at `db/migrations/0225_auth_control_plane_foundation.sql:725-728`.

Consequently, a contractor/equipment/legal-entity-scoped assignment of one of the nine management role codes can satisfy the ceremony predicate even though the application access-context layer would not treat it as an organization management role. The current application path invokes `requireManagementContext()` first, so this is not presently a demonstrated external bypass. It is nevertheless a defense-in-depth congruence defect in the ceremony itself and should be repaired or explicitly adjudicated before production signoff.

This defect is pre-existing and CTO explicitly directed a byte-for-byte replacement outside the role predicate, so it is not a PR193 merge blocker. It is now a registered security follow-up.

### RES-S2 — seed-only roles diverge from migration-authored registry doctrine

`scripts/seed.ts` inserts `maintenance_personnel` and `system_administrator`; neither exists in the migration-authored role registry. `system_administrator` nevertheless appears as a privileged role literal in migration-controlled administration functions at:

- `db/migrations/0225_auth_control_plane_foundation.sql:930`
- `db/migrations/0225_auth_control_plane_foundation.sql:1009`
- `db/migrations/0225_auth_control_plane_foundation.sql:1068`
- `db/migrations/0225_auth_control_plane_foundation.sql:1101`
- `db/migrations/0238_org_scoped_pending_invitations.sql:51`

In seeded synthetic environments those roles are real registry rows and non-contractor management-plane roles, but the 0261 positive enumeration excludes them. This is fail-closed, not an escalation. It does, however, mean a seeded `system_administrator` holding `users.manage` cannot complete `administrative_configuration` step-up unless they also hold an enumerated role. Because `system_administrator` is seed-only and absent from the migration-authored production registry, this is registered as a doctrine/registry-congruence question rather than a PR193 merge blocker.

### RES-S3 — registry duplication remains a maintenance hazard

The same nine-role set now exists in the migration predicate and test constant. That duplication is intentional pinning, but future role additions must deliberately update both after adjudication. This is the accepted cost of fail-closed positive enumeration.

## 4. CTO-directed cross-axis vocabulary census

### 4.1 Method and machine artifact

I executed a static structural census of `db/migrations/*.sql` at canon pin `26635b418e6f91735d8c30a2ff07f736319b275d`, classifying occurrences of `management`, `contractor`, `system`, and `anonymous` by vocabulary axis:

- actor-type positions: `app_actor_type()` comparisons, runtime actor-class schema/mapping rows, runtime table privilege actor-class rows, runtime security-definer actor columns;
- role-code positions: `user_roles.role_code` comparisons, role-registry inserts, invitation/assignment role-code parameters.

Machine census appendix:

- `lane-evidence/security-reviewer/cross-axis-vocabulary-census-round11-2026-12-27.json`
- SHA-256: `e7e721cdf77e768d5c34d700ae4ecd41298e791c3fed8c26ae77ea3e2ac1e579`
- 661 structural entries total.

Important vocabulary fact: `contractor` is dual-use — it is both a valid actor class and a real migration-authored role code. `management`, `system`, and `anonymous` are actor-only vocabulary and have no migration-authored role-registry entries.

### 4.2 Census result

**Cross-axis violations in canon: exactly two, both the already-known FINDING-1 historical/live chain sites:**

1. `db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql:83` — `and ur.role_code = 'management'`
2. `db/migrations/0257_step_up_ceremony_guc_read_removal.sql:65` — `and ur.role_code = 'management'`

**Reverse-direction violations: zero.** No migration-authored non-contractor role-code literal (`company_owner`, `executive_management`, `financial_controller`, `accounting`, `compliance`, `dispatcher`, `equipment_management`, `independent_auditor`, `legal_counsel`, or seed-only `maintenance_personnel`/`system_administrator`) appears in an `app_actor_type()` comparison.

**`system` in role-code position: zero.**  
**`anonymous` in role-code position: zero.**  
**`management` in role-code position: only the two violations above.**  
**`contractor` in role-code position: present but valid because `contractor` is a real migration-authored role.**

The 0255/0257 occurrences are immutable migration history. Once 0261 is applied, chain-order composition makes the live function definition the positive-enumeration body; the historical literals remain as evidence of the defect but cease to be the live predicate.

### 4.3 Role-code-position census, exact sites

Valid dual-use `contractor` role-axis sites found:

- `db/migrations/0005_contractor_invitations.sql:14`
- `db/migrations/0005_contractor_invitations.sql:17`
- `db/migrations/0024_privileged_role_mfa_enforcement.sql:8`
- `db/migrations/0025_retroactive_mfa_enforcement.sql:7`
- `db/migrations/0025_retroactive_mfa_enforcement.sql:16`
- `db/migrations/0102_performance_ui_permissions.sql:8` — roles-registry insertion of `contractor`
- `db/migrations/0224_contractor_signature_write_isolation.sql:175`
- `db/migrations/0224_contractor_signature_write_isolation.sql:289`
- `db/migrations/0224_contractor_signature_write_isolation.sql:513`
- `db/migrations/0224_contractor_signature_write_isolation.sql:904`
- `db/migrations/0225_auth_control_plane_foundation.sql:675`
- `db/migrations/0225_auth_control_plane_foundation.sql:727`
- `db/migrations/0225_auth_control_plane_foundation.sql:728`
- `db/migrations/0225_auth_control_plane_foundation.sql:779`
- `db/migrations/0225_auth_control_plane_foundation.sql:1018`
- `db/migrations/0225_auth_control_plane_foundation.sql:1021`
- `db/migrations/0225_auth_control_plane_foundation.sql:1074`
- `db/migrations/0228_auth_identity_projections.sql:72`
- `db/migrations/0228_auth_identity_projections.sql:160`
- `db/migrations/0229_auth_admin_identity_console_projection.sql:78`
- `db/migrations/0238_org_scoped_pending_invitations.sql:60`
- `db/migrations/0238_org_scoped_pending_invitations.sql:63`
- `db/migrations/0254_contractor_signing_reconciliation_gate_alignment.sql:92`

Violating actor-only `management` role-axis sites:

- `db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql:83`
- `db/migrations/0257_step_up_ceremony_guc_read_removal.sql:65`

The full actor-type-position enumeration is intentionally machine-generated because correct RLS/policy usage is voluminous; it is preserved entry-by-entry with exact file and line in the JSON appendix rather than compressed into prose.

## 5. Closure requirements still binding

Security-reviewer closure of FINDING-1 requires all of the following after merge/application:

1. Ariel Atom-S1 post-repair genuine positive control using the pre-repair-validated harness: real login, fresh real TOTP, real `recordStepUpAction`, real evidence row.
2. Ariel Atom-S2 post-repair contractor-negative control.
3. Atlas/release-tester rendered settlement-approval workflow: refusal → step-up form → successful verification → retry → approval succeeds.
4. Confirmation that arranged-evidence tests remain green while at least one genuine path remains permanently pinned.
5. Adjudication or repair of RES-S1 scope congruence before production authorization signoff.
6. Adjudication of RES-S2 seed-only/system-administrator registry divergence before production authorization signoff.

## Final disposition

- **PR/branch `f900d548` may merge** as the narrow FINDING-1 repair.
- **Do not close FINDING-1 or certify production readiness yet.**
- **Cross-axis census directive discharged**: no additional live cross-axis role/actor literal instances were found beyond the known step-up predicate; exact machine census is committed with this artifact.

*Filed by security-reviewer. No product bytes modified.*
