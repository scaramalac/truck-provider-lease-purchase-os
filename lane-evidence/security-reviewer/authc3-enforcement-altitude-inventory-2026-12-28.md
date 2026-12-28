# AUTH-C3 Enforcement-Altitude Inventory — the complete remaining conversion surface is THREE sites

Date: 2026-12-28
Lane: security-reviewer
Scope: estate-wide census of union-permission consumption in enforcement positions (app/api + lib/actions), display-gating excluded

## The complete inventory — byte-verified exhaustive

Only three union-consumption enforcement sites exist in the entire estate outside test code:

1. `app/api/audit/export/route.ts:19` — audit.read_scoped + reports.export_scoped on union, no admission mediation. Litigation-grade evidence plane. (Previously filed.)
2. `app/api/reports/ancillary/route.ts:13` — ancillary.read + reports.export_scoped on union, same shape. Money-adjacent reporting plane. **Newly censused — sibling instance, same repair.**
3. `lib/finance/scenario-store.ts:30` — finance.scenario.update union-enforced at the scenario versioning write path (reached via financial-scenarios.ts:15 passing context.permissions through). Write-plane enforcement, third texture.

Everything else in app/api and lib/actions either routes through requireManagementContext (provenance-correct post-repair) or has already been converted. Display-gating `.has(` expressions in page.tsx files remain union-evaluated per the CTO's display-only registration — correctly out of scope here.

## Conversion specification

All three are mechanical single-line-texture conversions to managementPermissions. Live exploitability today: zero across all three (contractor holds none of the four permission literals involved). Structural multiplier: identical in each — any future dual-use ratification touching these literals transmutes contractor grants into management-plane enforcement passes for dual-role holders. The conversion is zero-risk because the sets currently coincide for all management principals; there is no composition in which a legitimate current access depends on contractor-provenanced grants for these planes.

Recommend single-pass conversion of all three as tranche-3, closing the enforcement altitude completely — after which the union set's only remaining consumers are display-gating, and AUTH-C3 becomes archaeologically closed rather than merely chokepoint-controlled.
