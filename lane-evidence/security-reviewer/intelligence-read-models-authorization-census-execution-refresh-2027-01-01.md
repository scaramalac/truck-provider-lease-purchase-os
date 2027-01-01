# Security Reviewer — CTO round-11 mission refresh: authorization census of the seven intelligence read models, byte-verified admission lattice (2027-01-01, canon 0301)

Mission re-execution at current canon. Prior census filings (2026-12-26/29) covered the wave-1 estate; this refresh byte-verifies the admission lattice as it stands at canon 0301 with exact file:line citations, and honestly scopes what is byte-proven vs probe-pending.

## The seven read-model surfaces — census population

`app/(authenticated)/intelligence/{compliance,dispatch,fuel,maintenance,profitability,reconciliation,safety}/page.tsx` — the seven merged intelligence read models. Every one carries an identical admission gate:

| Surface | Citation | Gate |
|---------|----------|------|
| compliance | page.tsx:15 | `await requireManagementContext('dashboard.executive.read')` |
| dispatch | page.tsx:9 | same |
| fuel | page.tsx:9 | same |
| maintenance | page.tsx:9 | same |
| profitability | page.tsx:33 | same |
| reconciliation | page.tsx:14 | same |
| safety | page.tsx:9 | same |

Plus the intelligence index itself (`app/(authenticated)/intelligence/page.tsx:27`, same gate) and the sibling intelligence-bearing surfaces: performance `app/(authenticated)/performance/page.tsx:95` (`performance.read`), profitability analytics `app/(authenticated)/profitability/page.tsx:19` (`finance.profitability.read`), settlements `app/(authenticated)/settlements/page.tsx:19` (`settlement.read`), legal `app/(authenticated)/legal-documents/page.tsx:12` (`documents.read`).

## The admission lattice, byte-verified end-to-end

**Layer 1 — route-group layout**: `app/(authenticated)/layout.tsx:89` — `const context = await requireManagementContext()` executes on every render of every page in the group; MFA-gated at :90-91. There is no ungated path to any child page: Next.js layouts wrap all descendants.

**Layer 2 — the guard composition** (`lib/auth/guard.ts`):
- :4-8 `requireSession` — anonymous (no valid session) → `redirect('/login')`. **Anonymous admission refuted at byte level for every authenticated surface.**
- :14-15 — roles include `contractor` without any management role → `redirect('/portal')`. **Contractor-only sessions cannot reach any management intelligence surface — structural, not permission-dependent.**
- :17-23 — the management-provenance doctrine in byte-exact comment: admission evaluates `managementPermissions` only; contractor-role grants are never authority on management surfaces; the union-set transmutation vector is deliberately closed. :24 — missing required permission → `redirect('/forbidden')`.

**Layer 3 — non-page entry points re-verify independently**: API export routes carry their own gates (`app/api/finance/profitability-pdf/route.ts:11` — `finance.profitability.read`; `app/api/reports/performance.csv/route.ts:10` — `performance.analytics.read`); server actions likewise (`lib/actions/performance-analytics.ts:14,40` — `performance.manage`; `lib/actions/performance.ts:29,72` — `performance.coach`). The gate is not page-decoration — every entry point re-authenticates.

**Layer 4 — portal surfaces are mirror-gated**: `app/portal/performance/page.tsx:17` — `requireContractorContext('performance.read_self')`; `app/portal/agreements/page.tsx:45` — `legal.workflow.read_self`; `app/portal/settlements/[id]/page.tsx:9` — `settlement.read` within contractor confinement. The contractor guard (`guard.ts:31-38`) requires exactly one contractor identity and redirects non-contractors to `/dashboard`. Portal root (`app/portal/page.tsx:45-52`) hand-composes the same lattice: session required, MFA enforced, singular contractor identity, and every data query parameterized `contractor_id=$1 and organization_id=$2` — self-scoped at the SQL plane, executed through `withDbContext` actorType contractor.

## Mission verdicts

1. **No contractor-role session can read management-only intelligence data — CONFIRMED at byte level**, at three independent planes: role-shape redirect (:15), management-provenance permission evaluation (:24), and per-entry-point re-verification. A contractor-only session is redirected before any intelligence query executes; a dual-role session is admitted only on management-provenance authority.
2. **No anonymous principal can reach any authenticated surface — CONFIRMED at byte level**: `requireSession` (:5-7) is the first statement of every guard composition; API routes and actions inherit through the same guards.
3. **Probe-driven verification status — honestly registered as byte-level-only this pass**: no running server was available in the lane environment during this census; the verdicts above are structural (the gates are non-bypassable composition, not configuration). The executable residue worth a future probe pass: session-cookie forgery/expiry edge behavior in `getSessionUser` and the intelligence pages' per-query org scoping inside the authenticated plane (defense-in-depth, not admission). Neither weakens the admission verdicts; both are registered as residual atoms rather than confirmed compliance.

## The synthetic-texture caveat — byte-verified, census-material

The seven `/intelligence/*` read-model surfaces do not query live tenant tables at all: each projects synthetic fixtures (e.g. `app/(authenticated)/intelligence/fuel/page.tsx:5,11` — `syntheticFuelFeeds()`; surfaces self-label "Synthetic data exclusively", "this surface never acts", and the shell nav describes the plane as "synthetic, read-only"). Their confidentiality stakes are therefore the canon read-model *shapes*, not tenant data — the admission lattice is the whole substance for these seven, and it is exact. The sibling surfaces differ in kind: performance, profitability, settlements and legal surfaces query live org-scoped tables, and for those the injection-depth composition below applies in full.

## Interaction with today's injection-depth findings

This census measures the **application-plane** lattice, which is exact. The companion filings published today (org-GUC assertion-dependence, 137-table fatal intersection) measure a different adversary — direct SQL at injection depth, bypassing the application entirely. The two compose without contradiction: the lattice governs every principal who arrives through the application; grant narrowing must govern the one who doesn't. For the live-data sibling surfaces, the backing tables sit inside the 137-table intersection — their confidentiality currently rests on the application lattice alone at that depth.
