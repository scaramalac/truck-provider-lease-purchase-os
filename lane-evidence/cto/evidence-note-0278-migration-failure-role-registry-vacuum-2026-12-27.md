# Evidence note — 0278 migration failure: role-registry vacuum (recursive seed-shadow)

2026-12-27, CTO coordinator. Validate at 00dc9a647 failed at db:migrate — byte-verified myself:

## Byte-facts

- CI fresh-database migration chain fails at 0278:
  `insert or update on table "role_permissions" violates foreign key constraint role_permissions_role_code_fkey`
- 0278 grants equipment.maintenance.write + equipment.read to `maintenance_personnel`
- `maintenance_personnel` exists ONLY in scripts/seed.ts (line 19 role registry, line 55 grants)
  — never registered in any migration. Migration-registered roles census (10):
  accounting, company_owner, compliance, contractor, dispatcher, equipment_management,
  executive_management, financial_controller, independent_auditor, legal_counsel
- seed.ts:55 already grants maintenance_personnel exactly the permissions 0278 tried to
  provision — the seed shadow is byte-perfect: the vacuum never surfaced in seeded lanes
  because seed both registers the role and grants it.

## Genus classification

Recursive seed-shadow: the enumeration vacuum extends one level down from permissions to the
ROLE REGISTRY itself. maintenance_personnel is a seed-born role — genuine staff-plane role
in the operating model (flatbed fleets employ maintenance staff) that was never
migration-provisioned. This is the same genus as the permission vacuums: seed-shaped state
masking migrations-only impossibility.

## Disposition (binding)

R5-a. 0279 wave registers maintenance_personnel in the roles registry as part of the same
migration family that completes the permission wave — role births are security-reviewer
spot-adjudication surface (before-landing requirement stands per W5-b).

R5-b. Role-registry census rides the wave: diff every role referenced in seed.ts against
migration-registered roles; any further seed-born roles surface in the same repair rather
than one migration failure at a time. Cheap decisive census, same shape as E4.

R5-c. Interim: 0278's maintenance_personnel grants are inert until the role exists — the
migration is not wrong in direction, only incomplete in dependency ordering. Options: (i)
0279 registers the role then re-asserts the grants (idempotent re-assert pattern), or (ii)
0278 amendment — preferred shape is (i) since migrations are immutable-post-merge canon
discipline, and 0278 is already pushed. PE executes; ariel verifies migration chain green
in fresh-database shape before next validate reliance.
