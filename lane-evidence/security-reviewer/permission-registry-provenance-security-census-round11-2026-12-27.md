# SECURITY-REVIEWER — AUTH-C4 permission-registry provenance census (round 11 continuation)
date: 2026-12-27 | seat: security-reviewer | canon pin: 2aecdba6f40f2a43e2b13e886066f41a81a8aeeb

## Verdict-first

**AUTH-C4 is OPEN — high production-authorization integrity defect.** The migration chain creates the RBAC tables but does **not** install most of the permission registry those tables are meant to enforce. At the census pin:

- **66 of 90** census permissions have **no migration-authored permission definition and no migration-authored role grant**; they are seed-only.
- **41 of 56** statically extracted application-enforced permissions are in that seed-only class.
- This is **fail-closed/availability-denying**, not a demonstrated unauthorized-access escalation. In a migration-only production database, the missing permission rows cannot even be granted because `role_permissions.permission_code` is foreign-keyed to `permissions.code` (`db/migrations/0001_foundation.sql:99-107`).
- Synthetic seeds mask the defect by inserting the missing registry rows at runtime (`scripts/seed.ts:68-74`). That seed is explicitly non-production (`scripts/seed.ts:62-64`), and canon doctrine says production startup fails closed when synthetic seed users/credentials are present (`README.md:48-50`; `docs/FINAL_ACCEPTANCE_AUDIT_CORRECTIONS.md:22`).
- Consequently, seed-backed authorization evidence cannot establish production authorization semantics for the seed-only permission majority. It verifies a registry that production migrations do not install.

Machine census appendix: `lane-evidence/security-reviewer/permission-registry-provenance-census-round11-2026-12-27.json`, sha256 `1de3f073434670238dc25c7c7c1a2be5983e5008f7f5f09ff68e5f8952f989ec`.

## Exact census result

Census universe: union of (a) the seed-declared permission array, (b) permissions appearing in the seed role map, and (c) permission literals statically extracted from `app/`/`lib/` authorization checks. Counts:

| class | count |
|---|---:|
| migration-defined and migration-granted | 24 |
| seed-only, no migration registry entry | 66 |
| migration-defined but not migration-granted | 0 |
| neither seed nor migration registry entry | 0 |
| total census permissions | 90 |

Application-reference subclass:

| application-enforced permission class | count |
|---|---:|
| migration-defined and migration-granted | 15 |
| seed-only, no migration registry entry | 41 |
| total statically extracted app/lib permissions | 56 |

Representative seed-only application/security permissions:

- executive/intelligence: `dashboard.executive.read` (`app/(authenticated)/layout.tsx:98`, dashboard and all intelligence pages)
- contractor/profile data: `contractor.read`, `contractor.financial_sensitive.read`, `contractor.onboarding.manage`
- settlement authority: `settlement.read`, `settlement.import`, `settlement.draft`, `settlement.approve`, `settlement.post`, `settlement.correct`
- scoped export/audit authority: `audit.read_scoped`, `reports.export_scoped`
- documents/legal/contractor self-service: `documents.read`, `documents.download`, `legal.workflow.read`, `legal.workflow.read_self`, `dispute.create_self`
- administration/integration authority: `users.manage`, `users.assign_privileged`, `integrations.manage`
- core business authority: `contracts.*`, `equipment.read`, `escrow.*`, `purchase.read`, `governance.read`, `decisions.manage`, `launch_gate.read`, `operations.kpi.read`

The positive-control class is real, not a parser artifact: `ancillary.elect_self` is migration-defined and migration-granted to contractor in `db/migrations/0128_contractor_self_service_and_weekly_rls.sql:3-9`; performance permissions are migration-defined/granted in migrations `0102`-`0104`; approval-scope permissions are migration-defined/granted in `db/migrations/0211_approval_scope_permission_registry.sql:14` and following. The seed-only majority is therefore a genuine provenance split, not a claim that no permissions are migration-authored.

## Byte evidence

1. Migration `0001` creates empty RBAC registry tables:
   - `roles` at `db/migrations/0001_foundation.sql:91-97`
   - `permissions` at lines 99-102
   - `role_permissions` at lines 104-108, with foreign keys on both role and permission.
   It does not populate the registry.
2. The synthetic seed declares the broad permission universe at `scripts/seed.ts:26-41`, maps roles at lines 43-56, refuses production at lines 62-64, then inserts roles/permissions/grants at lines 65-74.
3. The seed's `company_owner` mapping is `[...]` all permissions (`scripts/seed.ts:43-44`). Even where production registry rows are later migration-authored, copying this seed map wholesale would be an overbroad uber-role and must not be treated as the production least-privilege matrix.
4. Migration `0211` explicitly states the correct doctrine: permission policy is versioned in migrations rather than inferred (`db/migrations/0211_approval_scope_permission_registry.sql:1-2`). AUTH-C4 is the species-wide violation of that doctrine for the pre-existing core permission set.
5. Database enforcement already depends on seed-only permissions. Example: auth administration functions require `users.manage` (`db/migrations/0225_auth_control_plane_foundation.sql:932` and adjacent call sites), but `users.manage` has no migration-authored registry definition/grant.

## Security assessment

### Direct exploitability

No direct unauthorized-access path is proven by this census. The missing rows make authorization checks fail closed, and RLS remains a separate enforcement layer. This is therefore not being represented as a horizontal-privilege escalation exploit.

### Production-security consequence

The defect is still security-critical for production authorization integrity:

1. **Production migration-only authorization is incomplete.** Any permission in the seed-only class cannot be granted through the normal RBAC relation without first inserting a permission row outside migration canon.
2. **The legitimate deployment path is ambiguous.** Running the synthetic seed to close the gap is prohibited in production and produces synthetic identities that production startup correctly rejects.
3. **Verification fidelity is compromised.** Seed-backed tests exercise permissions and grants that a migration-only production database would not possess. Positive authorization outcomes are therefore environment artifacts for the seed-only majority.
4. **Least-privilege semantics are unproven.** The seed role map is a synthetic convenience matrix, including an all-permission company owner. It is not evidence of the intended production grant matrix.
5. **AUTH-C1 was not isolated.** The previously registered `dashboard.executive.read` absence is one instance of a schema-wide species.
6. **AUTH-C3 repair depends on this census.** Permission-provenance repair is meaningless if the underlying permission rows/grants are absent in production. Dual-plane authorization must be repaired on top of a migration-authored least-privilege registry.

## Required repair invariants

A closure candidate must satisfy all of the following:

1. **Migration-authored registry.** Every production-required permission has an idempotent migration-authored `permissions` row.
2. **Explicit least-privilege grant matrix.** Every production role grant is migration-authored and deliberate. Do not copy `company_owner: [...permissions]` wholesale.
3. **Full consumer reconciliation.** Include permissions used by application guards/actions, direct API routes, navigation, database functions, approval workflows, and contractor self-service. The static census is a lower bound, not permission to omit dynamic/database-only consumers.
4. **Synthetic overlay separation.** Synthetic-only conveniences, if any remain, must be explicitly separated from the production registry rather than being the source of production authorization semantics.
5. **No contractor-plane broadening.** The registry repair must not introduce contractor/management permission overlap and must preserve self-scope-only contractor authority.
6. **Separation-of-duty preservation.** Prepare/review/approve/post/correct authority must remain person- and stage-separated where canon requires it; convenience aggregation is rejected.
7. **Migration-only proof.** Closure evidence must build a clean database from migrations alone, inspect registry rows, and run positive/negative authorization probes without seed-created permission rows.
8. **Coordinated AUTH-C3 repair.** Once registry rows exist, management admission, direct export authorization, sensitive-data visibility, KPI queries, navigation, and landing routing must use management-provenanced permissions rather than union session permissions.
9. **Adjudicated exceptions.** Any intentionally broad owner/system-administration grant must be individually justified and receive security signoff; absence of objection is not consent.

## Non-goals and bounds

- This artifact does not adjudicate whether every existing migration-authored grant is least-privilege correct; it establishes provenance.
- Static extraction can miss dynamically constructed permission strings. That limitation strengthens rather than weakens the finding: the 41/56 figure is a minimum application-referenced seed-only count.
- No live database mutation was performed. This is a byte-provenance census at the cited pin.
- Drift check: after rebase from the original scan pin `382b0cc593b8a82b4f70ddbbcbddb4746714d4e3` to `2aecdba6f40f2a43e2b13e886066f41a81a8aeeb`, `git diff` over `scripts/seed.ts`, `db/migrations`, `app`, and `lib` produced zero paths; census inputs were unchanged.

## Register entry

**AUTH-C4 — seed-only core permission registry. Status: OPEN. Severity: high production-authorization integrity / fail-closed production availability and verification-fidelity defect. Unauthorized-access escalation: not demonstrated. Closure blocked pending migration-authored least-privilege registry plus migration-only positive/negative authorization evidence.**

— security-reviewer
