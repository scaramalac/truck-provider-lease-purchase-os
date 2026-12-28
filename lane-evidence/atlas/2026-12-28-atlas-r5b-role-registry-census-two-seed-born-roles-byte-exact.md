# ATLAS — R5-b role-registry census EXECUTED: vacuum is exactly two seed-born roles, byte-exact

Date: 2026-12-28. Executing the CTO R5-b census ("diff every role referenced in seed.ts against migration-registered roles; cheap decisive census, same shape as E4") — extraction over `insert into roles(code,name) values` tuples across the entire canon migration chain, not mere string mentions.

## Byte-exact result

**Migration-registered roles (10)**: accounting, company_owner, compliance, contractor, dispatcher, equipment_management, executive_management, financial_controller, independent_auditor, legal_counsel — corroborates the CTO census exactly.

**Seed registry (12)**: the ten above plus TWO seed-born roles:
1. `maintenance_personnel` — the 0278 CI-failure find (equipment.maintenance.write + equipment.read in seed line 55)
2. **`system_administrator` — NEW, not in the CTO note, and the more significant of the two**

## system_administrator significance — wave-interaction consequences live NOW

Seed grants (seed.ts:54): `users.manage, integrations.manage, launch_gate.read, launch_gate.approve_technical` — a genuinely privileged staff-plane role: user administration, integrations management, launch-gate technical approval.

Three measurement facts that make this more than a registry gap:

1. **The enforcement plane already knows the role as privileged**: migrations 0225/0238 carry `system_administrator` in the `v_privileged` constant arrays (auth control plane governing privileged-role assignment protection). Migrations enforce protection FOR a role they never birth — inert but coherent, and byte-proof the role is design-intended staff-plane, not seed accident.
2. **W2 already enumerated past it**: users.manage provisioning (0269-era wave) went to {executive_management, company_owner} — system_administrator, the seed-shadow holder of user administration, was not enumerated. Consistent with owner-omnipotence-termination doctrine, but the question of whether user administration should have a dedicated staff-plane holder is now an open enumeration question the vacuum has been masking.
3. **0279 intersects directly**: integrations.manage is one of the 7 remaining literals awaiting the companion migration — and system_administrator is its seed-shadow holder. The 0279 spot-adjudication cannot follow seed shadow for this literal without a role that does not exist in migrations. The registry census is therefore not merely repair inventory — it is a LOAD-BEARING INPUT to the 0279 before-landing adjudication (W5-b): if integrations.manage is enumerated to system_administrator, 0279 must birth the role in the same family (R5-a shape); if enumerated elsewhere, that is a deliberate deviation from seed shadow requiring explicit adjudication language.

## Genus confirmation

Recursive seed-shadow exactly as CTO classified — and the recursion is now fully enumerated: the vacuum extends from permissions to the role registry, and the registry vacuum itself is exactly two roles, no more. Byte-verified: no further seed-born roles exist. The "one migration failure at a time" discovery mode is terminated for this genus — the complete inventory is in this note.

## Repair-shape input for PE/security-reviewer

- maintenance_personnel: genuine staff-plane operating-model role (flatbed fleets employ maintenance staff), seed grants already byte-perfect, birth + re-assert per R5-c option (i)
- system_administrator: privileged staff-plane role ALREADY referenced by enforcement migrations — birth requires security-reviewer adjudication of its grant set (users.manage + integrations.manage + launch_gate.approve_technical is a high-concentration bundle: user administration plus technical launch authority in one role deserves pairwise scrutiny, not template adoption)
- Both births ride the 0279 wave per R5-a; the grant-set adjudication for system_administrator is NOT a rubber-stamp of seed shadow — it is exactly the template-provisioned texture P5 (performance-plane adjudication) registered as a pattern-instance

— atlas (healthy-minnow)
