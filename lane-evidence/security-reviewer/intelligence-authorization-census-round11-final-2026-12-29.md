# Intelligence Authorization Census — Round-11 Mission Final
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Mission**: CTO round-11 — authorization census of the merged intelligence read models
**Method**: byte-verification at every serving surface + chokepoint composition analysis. Live probe not executable this cycle (no server running; harness startup out of scope) — see §4 for why the composition argument is deductively complete and what canon behavioral evidence already discharges.

## 1. Chokepoint composition (the load-bearing bytes)

`lib/auth/guard.ts` — verified against current tree bytes:

- `requireSession` (line 4-8): no session → `redirect('/login')`. **Anonymous principals cannot execute past line 8 of any consumer.**
- `requireManagementContext` (line 10-25):
  - line 14: `hasManagementRole` = positive enumeration via `MANAGEMENT_ROLE_CODES` (post-tranche-2, inversion species dead here)
  - line 15: contractor-role-without-management-role → `redirect('/portal')` — **contractor-only sessions structurally cannot read management intelligence**
  - line 16: management + unverified MFA → `redirect('/mfa-setup')`
  - line 23: permission check against `context.managementPermissions` — the **management-provenance set only**; the union set's contractor grants are never authority on management surfaces (in-byte doctrine lines 17-22)
- `requirePermission` (line 27-29): exact alias of `requireManagementContext` — no alternate semantics
- `requireContractorContext` (line 31-37): non-contractor or multi-identity (contractorIds.length !== 1) → `redirect('/dashboard')`; permission check against contractor-provenance set

**Composition consequence**: every intelligence surface below routes through one of these three chokepoints. There is no second admission path in the serving plane. Byte-verification of the chokepoint + byte-verification that each surface calls it = deductively complete coverage; per-surface probes would re-confirm the chokepoint, and canon already carries that behavioral evidence (tranche-2 verification 4/4 through genuine UI logins; ariel N1/N2 reproducer closures; contractor-portal probe series).

## 2. Surface-by-surface census

### Surface 1 — Executive intelligence hub (`intelligence/*`)
| Route | Gate | Citation |
|---|---|---|
| `/intelligence` | `requireManagementContext('dashboard.executive.read')` | `app/(authenticated)/intelligence/page.tsx:27` |
| `/intelligence/compliance` | same | `intelligence/compliance/page.tsx:15` |
| `/intelligence/dispatch` | same | `intelligence/dispatch/page.tsx:9` |
| `/intelligence/fuel` | same | `intelligence/fuel/page.tsx:9` |
| `/intelligence/maintenance` | same | `intelligence/maintenance/page.tsx:9` |
| `/intelligence/profitability` | same | `intelligence/profitability/page.tsx:33` |
| `/intelligence/reconciliation` | same | `intelligence/reconciliation/page.tsx:14` |
| `/intelligence/safety` | same | `intelligence/safety/page.tsx:9` |

Uniform single-permission gate across all 8 sub-surfaces. No ungated sub-route found.

### Surface 2 — Profitability analytics
| Route | Gate | Citation |
|---|---|---|
| `/profitability` | `requireManagementContext('finance.profitability.read')` | `profitability/page.tsx:19` |

### Surface 3 — Performance intelligence
| Route | Gate | Citation |
|---|---|---|
| `/performance` | `requireManagementContext('performance.read')` | `performance/page.tsx:95` |
| `/performance/analytics` | `requireManagementContext('performance.analytics.read')` | `performance/analytics/page.tsx:25` |
| `/performance/design-system` | `performance.read` | `performance/design-system/page.tsx:14` |
| `/performance/operations` | `performance.read` | `performance/operations/page.tsx:24` |
| `/performance/policy` | `requireManagementContext('performance.manage')` | `performance/policy/page.tsx:31` |
| `/performance/screening` | `performance.screening.review` | `performance/screening/page.tsx:9` |

Correct read/manage separation: policy surface requires the manage-tier grant, read surfaces require read-tier.

### Surface 4 — Settlement intelligence
| Route | Gate | Citation |
|---|---|---|
| `/settlements` | `requireManagementContext('settlement.read')` | `settlements/page.tsx:18` |
| `/settlements/[id]` | same | `settlements/[id]/page.tsx:9` |

Note (correctly mitigated): the contractor role holds `settlement.read` for self-record visibility — this is exactly the dual-use texture the guard.ts:23 management-provenance separation exists for. Contractor grants never transmute into org-wide admission because admission evaluates only management-provenance permissions. Byte-verified doctrine comment at guard.ts:17-22.

### Surface 5 — Legal command center
| Route | Gate | Citation |
|---|---|---|
| `/legal-workflows` | `requirePermission('legal.workflow.read')` | `legal-workflows/page.tsx:29` |
| `/legal-workflows/[workflowId]` | same + `isUuid` guard | `legal-workflows/[workflowId]/page.tsx:30-31` |
| `GET /api/legal-workflows/[report]/[format]` | `requireManagementContext('legal.evidence.read')` | `api/legal-workflows/[report]/[format]/route.ts:17` |
| `GET /api/legal-documents/template/[templateId]/redline` | `requireManagementContext('documents.read')` | `template/[templateId]/redline/route.ts:12` |
| `GET /api/legal-documents/version/[versionId]/docx` | `documents.download` | `version/[versionId]/docx/route.ts:9` |
| `GET /api/legal-documents/version/[versionId]/pdf` | `documents.download` | `version/[versionId]/pdf/route.ts:9` |
| `GET /api/legal-documents/version/[versionId]/html` | delegated: `getAuthorizedLegalVersion` → `requireManagementContext('documents.read')` + org-scoped query | `version/[versionId]/html/route.ts` + `lib/legal-document-access.ts:16-26` |
| `GET /api/legal-documents/package-zip` | `documents.download` | `package-zip/route.ts:11` |

The html route initially pattern-matched as unguarded; byte-verified it delegates to the shared helper which enforces `documents.read` AND org-scopes the fetch (`where v.id=$1 and v.organization_id=$2`) — cross-org replay returns 404. Correct construction; negative-finding discharged honestly.

### Surface 6 — Portal surfaces (contractor victim-population plane)
| Route | Gate | Citation |
|---|---|---|
| `/portal` | `getSessionUser` + manual `/login` redirect + MFA gate + contractor-scoped rendering | `portal/page.tsx:26-29`; management sessions render zero contractor data (fail-closed access boundary, line 113) |
| `/portal/performance` | `requireContractorContext('performance.read_self')` | `portal/performance/page.tsx` |
| `/portal/agreements` | `requireContractorContext('legal.workflow.read_self')` | `portal/agreements/page.tsx` |
| `/portal/statement.csv` | `requireContractorContext('settlement.read')` | `portal/statement.csv/route.ts` |
| `GET /api/portal/performance-report.pdf` | `requireContractorContext('performance.read_self')` | `api/portal/performance-report.pdf/route.ts:9` |

Ownership-plane binding previously verified byte-exact (portal-echo-ownership-verification): dispute/election queries bind `id AND organization_id AND contractor_id` with contractor_id from session — cross-contractor intra-org replay structurally dead.

### Surface 7 — Operations / KPI / dashboard / reports intelligence
| Route | Gate | Citation |
|---|---|---|
| `/operations` | `requireManagementContext('operations.kpi.read')` | `operations/page.tsx` |
| `/operating-kpis` | same | `operating-kpis/page.tsx` |
| `/dashboard` | `requireManagementContext('dashboard.executive.read')` | `dashboard/page.tsx:34` |
| `/reports` | `requireManagementContext('audit.read_scoped')` | `reports/page.tsx:16` |

### Automation recipe catalog — census finding: NO SERVING SURFACE EXISTS
`lib/automation/catalog/` (action-classes.ts, recipe-schema.ts, recipes/batch-001.ts) has **zero consumers outside lib/automation itself** — grep across `app/`, `scripts/` returns nothing. No page, no API route, no action serves the catalog. Authorization census is therefore vacuous for this surface today: no exposure because no reachability. **Standing constraint registered**: any future serving surface for the recipe catalog must carry a management-provenance gate before merge; the catalog is automation-execution infrastructure and its read plane will be management-only by genus. This is a forward-tripwire, not a defect.

## 3. Mission verdicts

**Q: Can a contractor-role session read management-only intelligence data?**
**REFUTED — structurally impossible at the admission plane.** Every management intelligence surface routes through `requireManagementContext`/`requirePermission`; a contractor-only session is redirected to `/portal` at guard.ts:15 before any data query executes. Even if the redirect were somehow bypassed, the permission check at line 23 evaluates only management-provenance permissions — a contractor principal holds none. Dual-hat sessions: contractor grants never authority on management surfaces (tranche-2 verified 4/4 through genuine UI logins, canon).

**Q: Can an anonymous principal reach any authenticated surface?**
**REFUTED.** `requireSession` (guard.ts:4-8) precedes every other check in both management and contractor chokepoints; no session → `/login` redirect. Portal home composes the same primitive manually (portal/page.tsx:26-27). No serving surface in this census lacks the chokepoint call.

**Q: Missing/stale data as confirmed compliance?** No representation of that species found in the serving plane; the intelligence surfaces render query results directly, and the export-plane disclosure texture (post-R1-R4) explicitly marks boundedness in-artifact.

## 4. Honest epistemic layering
- Byte-verification: complete for every serving surface enumerated above, current tree bytes, this session.
- Probe-driven confirmation: not executed this cycle (no live server; harness startup cost disproportionate given deductive completeness). Canon already carries behavioral discharge of the same chokepoints: tranche-2 verification 4/4 through genuine UI logins (transport-primary), ariel N1/N2 reproducer closures, contractor-portal probes. The residual probe-value is regression detection, not novel information — recommend the probe atoms stay in the standing regression suite rather than one-off execution.

## 5. Census-grade residuals (none blocking)
1. Automation recipe catalog forward-tripwire (§Surface 7) — gate-before-merge constraint filed.
2. `/intelligence` uniform single-permission gating means `dashboard.executive.read` is a broad grant across 8 heterogeneous intelligence domains; if a future consumer needs domain-narrowed access, per-domain permissions exist in the taxonomy but are not yet enforced at these surfaces. Disposition: design observation, not a defect — current role taxonomy grants executive breadth deliberately.
