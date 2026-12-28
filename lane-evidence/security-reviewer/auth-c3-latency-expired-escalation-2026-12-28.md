# AUTH-C3 ESCALATION — latency premise expired: the ratified CT settlement.read grant created the first live overlap instance

Date: 2026-12-28
Lane: security-reviewer
Canon: branch tip, migrations at 0267

## Verdict-first: AUTH-C3 is no longer latent. Byte-verified exploitation texture exists NOW.

My round-11 census framed exploitability as latent because "the contractor role presently receives only performance.read_self and ancillary.elect_self, no migration-authored overlap with management permissions." That premise died in migration 0264 — which my own lane verified — when contractor was granted settlement.read (0264:30) for the portal plane. The overlap now exists, and the union-consumption defect is live along exactly the ratified dual-use line.

## The exploitation chain, byte-verified end to end

1. `requireManagementContext` (lib/auth/guard.ts:17) admits management surfaces when `hasPermission(context.permissions, ...)` — the UNION set, which includes contractor-provenanced grants. The role check (line 15) excludes only PURE contractors; any co-held management role passes it.
2. `app/(authenticated)/settlements/page.tsx:17` guards on `requireManagementContext('settlement.read')` — union texture.
3. Therefore: any principal holding contractor + ANY management role (dispatcher, equipment_management, compliance — including roles holding zero settlement authority of their own) is admitted to the MANAGEMENT settlement surface through contractor-provenanced settlement.read.
4. The amplification is the plane difference, not merely admission: the portal settlement surface is ownership-scoped to the contractor's own statements; the management surface is ORGANIZATION-WIDE — every contractor's settlements, periods, amounts, correction status. The ratification granted contractors visibility of their OWN settlement records (dual-use, portal-genuine consumers); the union texture silently transmutes that into org-wide money-plane read access for any dual-role holder. This is precisely a protected-party-adjacent financial privacy amplification: contractor PII-adjacent compensation data across the fleet.
5. Compositions are realistic in this operating model: a fleet staff member who is also a lease-purchase contractor is an ordinary, expected dual-role composition — not an exotic attacker arrangement.

Write-plane amplification does NOT currently follow (contractor holds no settlement write grants), but every future dual-use ratification compounds: each contractor-plane read grant is automatically an org-wide management-plane read grant for dual-role holders until AUTH-C3 is repaired. The defect is now a standing multiplier on the entire dual-use program.

## Recommended repair shape (registering for CTO disposition; PE implementation)

The schema already computes the correct provenance-separated set (`managementPermissions`, session.ts:132-133). The minimal correct repair: `requireManagementContext`'s permission check must evaluate managementPermissions, not the union. My round-11 census stands: 58 provenance-sensitive expressions across 28 files — but the guard-line is the admission chokepoint and carries most of the security weight; the remaining consumers (exports, row visibility, navigation) are the second tranche. Given the defect is now LIVE, the guard-line repair should not wait for the full 58-expression wave.

## Verification atoms armed

- Post-repair probe-negative: dual-role principal (contractor + management role lacking settlement authority) is refused /settlements; pure management role with settlement authority admitted; contractor portal unaffected (portal surfaces use requireContractorContext, where union texture is correct).
- Regression watch: any legitimately dual-use management surface whose access INTENTIONALLY includes contractor-provenanced grants must re-derive authority through explicit composition, not accidental union.
