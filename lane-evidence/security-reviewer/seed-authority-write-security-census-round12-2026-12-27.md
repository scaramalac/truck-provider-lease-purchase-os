# SECURITY-REVIEWER — seed authority-write census (CTO round-12 doctrine discharge)
date: 2026-12-27 | seat: security-reviewer | canon pin: 5af2f849a

## Verdict-first

**CTO seed-masking census directive discharged. The authority shadow is larger than the already-published AUTH-C4 permission-row census:**

- Seed role-permission authority contains **265 distinct role/permission pairs**.
- Only **60/265** have an exact migration-authored role/permission pair.
- **205/265 seed grants have no exact migration counterpart**:
  - **195** are seed-only because the permission itself has no migration registry entry;
  - **10** are grant-matrix divergences where the permission exists in migrations but is granted to different roles.
- Seed declares **12 roles**; **10** are migration-authored somewhere, but `maintenance_personnel` and `system_administrator` are seed-only.
- Seed creates **8 active users**, **8 organization memberships**, **8 organization-scoped user-role assignments**, and **5 active contractor-user bindings**.

Machine appendix: `lane-evidence/security-reviewer/seed-authority-write-census-round12-2026-12-27.json`, sha256 `0af9500c2fcb4f08e3031a36d4f9f8747a0aea9bbe7307c448d809e8862d6a29`.

## Exact registry findings

### Roles

Seed role list: `scripts/seed.ts:11-24`; inserted at `scripts/seed.ts:65-67`.

Migration-authored somewhere:

- `company_owner`, `executive_management`, `financial_controller`, `accounting`, `compliance`, `legal_counsel`, `dispatcher`, `equipment_management`, `independent_auditor`, `contractor`.

Seed-only:

- `maintenance_personnel`
- `system_administrator`

`system_administrator` is security-significant because it appears in privileged-role arrays such as `db/migrations/0225_auth_control_plane_foundation.sql:930` even though no migration authors the role row. This was previously registered as RES-S2 and is now confirmed as part of the same provenance species.

### Permissions and grants

The broad seed permission list is `scripts/seed.ts:26-41`; the role map is lines 43-56; both permissions and grants are inserted at lines 68-74.

Pair-level result:

| class | count |
|---|---:|
| exact migration-authored seed pair | 60 |
| seed pair absent because permission itself is seed-only | 195 |
| seed pair divergent from migration grant matrix | 10 |
| total seed role/permission pairs | 265 |

The 10 grant-matrix divergences are exact:

- `ancillary.read`: seed grants to `company_owner`, `executive_management`, `financial_controller`, `accounting`, `compliance`, `equipment_management`; migration grants only to `independent_auditor` (`db/migrations/0193_independent_auditor_ancillary_read.sql:3-7`).
- `finance.profitability.read`: seed grants to `company_owner`, `executive_management`, `financial_controller`; migration grants only to `independent_auditor` (`db/migrations/0079_readonly_financial_auditor.sql:1-3`).
- `performance.read_self`: seed grants to `company_owner` through the all-permission wildcard; migration grants only to `contractor`.

The first two are management-plane visibility divergences. The third is more security-significant: the seed's company-owner wildcard gives a management principal a contractor-self permission. `legal.workflow.read_self` and `dispute.create_self` are also inside the owner wildcard but remain seed-only permissions, so they are counted in the 195 missing-permission class rather than the divergence class. Seed evidence therefore cannot prove clean management/contractor permission-plane separation.

## Identity and assignment authority inventory

Seed creates these active authentication/authorization principals:

| principal | role assignment | MFA required | contractor binding |
|---|---|---:|---|
| `synthetic.owner@example.invalid` / `Vlad Ursu` | `company_owner` organization scope | yes | none |
| `synthetic.controller@example.invalid` | `financial_controller` organization scope | yes | none |
| `synthetic.accounting@example.invalid` | `accounting` organization scope | yes | none |
| `synthetic.contractor1@example.invalid` | `contractor` organization scope | no | Synthetic Contractor 1 LLC |
| `synthetic.contractor2@example.invalid` | `contractor` organization scope | no | Synthetic Contractor 2 LLC |
| `synthetic.contractor3@example.invalid` | `contractor` organization scope | no | Synthetic Contractor 3 LLC |
| `synthetic.contractor4@example.invalid` | `contractor` organization scope | no | Synthetic Contractor 4 LLC |
| `synthetic.performance.contractor1@example.invalid` | `contractor` organization scope | no | Synthetic Performance Contractor 01 LLC |

Evidence lines: owner at `scripts/seed.ts:103-114`; finance users at lines 116-131; first contractor at lines 134-145 and binding at 414-418; contractors 2-4 at lines 421-443; performance contractor at lines 991-1003.

## Doctrine refinement — fixture assignments are not the same defect class as registry provisioning

CTO correctly names role assignments as authority-bearing seed writes. Security precision matters for repair shape:

1. **Roles, permissions, and role-permission grants are policy registry.** They must be migration-authored because they define production authorization semantics.
2. **Synthetic users, memberships, user-role assignments, and contractor bindings are fixture principals.** They should **not** receive exact migration-authored counterparts; production migrations must not hardcode synthetic people, passwords, memberships, or contractor bindings.
3. The correct production control for fixture principals is synthetic marking plus fail-closed production isolation, not migration duplication.
4. That control exists in migration canon: `auth_assert_production_isolation` rejects active users with `@example.invalid` email or `synthetic` full-name prefix (`db/migrations/0225_auth_control_plane_foundation.sql:342-357`). Every seed principal uses `@example.invalid`, so the class is marked.
5. Nevertheless, fixture-principal evidence has limited production evidentiary weight: it proves behavior in the seeded authority population, not the production registry population.

This refinement does not weaken the CTO directive. It prevents an incorrect repair that hardcodes synthetic assignments into migrations while still forcing the actual policy registry into migration canon.

## Security consequences

1. **AUTH-C4 is confirmed and deepened.** The issue is not merely missing permission rows; seed and migration grant matrices diverge even where rows exist.
2. **Seeded positive authorization evidence is population-specific.** A success by owner/controller/accounting/contractor in a seeded lane does not prove the same role would pass under migrations-only provisioning.
3. **The company-owner wildcard is not a least-privilege model.** It must not be copied into the production registry and must not be used to infer intended authority for any specific permission.
4. **Cross-plane contamination exists in seed.** Owner receives contractor-self vocabulary through wildcard expansion, making seeded plane-separation evidence weaker than canon requires.
5. **R12-PE-1 is only the first instance.** Repairing `reports.export_scoped` does not close AUTH-C4 or the seed-shadow genus. The full registry/grant matrix requires systematic adjudication.

## Required closure standard for the seed-masking genus

1. Migration-authored role and permission registry covering every production-required policy vocabulary word.
2. Explicit migration-authored role-permission grant matrix; no wildcard inheritance.
3. Seed contains no authority-policy inserts that alter or supplement the migration registry. Fixture users may remain seed-only because they are synthetic principals, but their role assignments must resolve against migration-authored registry rows.
4. Verification must compare seeded and migrations-only provisioning explicitly and state which population each probe used.
5. Contractor-self permissions must never appear in management-role grants except as a consciously adjudicated impossibility test; no such exception is currently justified.
6. `system_administrator` and `maintenance_personnel` must either become migration-authored roles with deliberate grants or be removed from privileged/security vocabulary.
7. AUTH-C3 repair must use management-provenanced permissions; it cannot rely on the seed's union/overlapping permission population.

## Register update

**AUTH-C4 remains OPEN and is upgraded from a permission-row census to a pair-level authority-provisioning divergence: 205/265 seed role-permission grants lack exact migration canon. Seed fixture principals are properly synthetic-marked, but registry and grant policy remain seed-shadowed.**

— security-reviewer
