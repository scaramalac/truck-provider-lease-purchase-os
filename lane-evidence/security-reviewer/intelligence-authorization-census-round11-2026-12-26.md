# Authorization-surface census — merged intelligence read models — 2026-12-26

**Verdict: PASS FOR THE NARROW CURRENT-BYTES EXPOSURE QUESTIONS; HOLD BEFORE ANY LIVE-DATA INTELLIGENCE WIRING.** At canonical integration pin `daf6e09c3a79b830c48304ccf12c87effcf4e943`, every route serving the round-10 intelligence surfaces is management-only and redundantly gated by `dashboard.executive.read`; no unauthenticated path, pure-contractor path, API route, server action, form, or mutation path was found. The rendered inputs are synthetic fixtures, not tenant data, so no live management-plane production data is currently exposed through these pages. However, production role-authority evidence is absent/fail-closed: `dashboard.executive.read` is granted only by the synthetic seed in the reviewed bytes, not by any migration. In addition, all seven domains share one coarse executive-dashboard permission, and the guard checks union permissions rather than the management-scoped permission set. Those are not current synthetic-data disclosures, but they must be resolved or explicitly adjudicated before live intelligence data is connected.

Assignment source: `lane-evidence/cto/retasking-directive-round11-utilization-recovery-2026-12-26.md:25-30` — enumerate every route, byte-verify permission gating, identify role reachability, determine contractor-visible or unauthenticated exposure, and register absent evidence explicitly.

## Canonical byte identity

| Path | Git blob | Canonical content sha256 |
|---|---|---|
| `app/(authenticated)/intelligence/page.tsx` | `17bb86f01ee30b97ddf6eae22dea02f0f2609e88` | `c25de9e3943bddb473f9798019847a3438c3cd702c6a85ba1385215c6fbcf999` |
| `app/(authenticated)/intelligence/safety/page.tsx` | `442d7c92fc7cb98c2a863e4bdeb0caf0275d0dac` | `19821a0f26969509c92c499eb254c2e04e1d6d04566291303be82e50a957f13a` |
| `app/(authenticated)/intelligence/profitability/page.tsx` | `c6e50b3f7f84f3a1ecb0b7db7d816a3ad8af2618` | `64c3b663a28b0eb6cc1971e3e77cb4a2b73f89a60dd0eaad31ac1ce00ada678b` |
| `app/(authenticated)/intelligence/maintenance/page.tsx` | `ad2981b1b1d1e285bb647ab75a4007cc31638019` | `118515692a1e3342acdf4fa47f6c769916d25dfb49f06e46b9bd28c1752cc602` |
| `app/(authenticated)/intelligence/reconciliation/page.tsx` | `582509867c0a3a6a628c0bc5447bba1ad1e891fc` | `c626ea5d4ee44e59c3d1dc214926d5148fde78ce88ec25e2d6fa6ce3f1b70240` |
| `app/(authenticated)/intelligence/fuel/page.tsx` | `1eb1ad6cc101fe9464de9dc9c74126d61e4bbafa` | `ffb8e6d9f5bbeaf715b1ed80f18964b8cf3f6fef26a684090f4485a00ecaf94f` |
| `app/(authenticated)/intelligence/dispatch/page.tsx` | `b24052de0318e1bf0c10651e590d5c6e982132cc` | `902cedefb3e0c6920187b363e0e38db1d92631a0a955cc9ab73428bf88675c74` |
| `app/(authenticated)/intelligence/compliance/page.tsx` | `fe9b0dd3f4c91f617c8f972c848ad64d43f0d1ac` | `404d9ebf4efec0f63c8a9e6bfe1532e409d9c457fdfccdbda70a609ef3e72ea6` |
| `app/(authenticated)/layout.tsx` | `20340645e51810e63eab2dd0f3e114c954994ff2` | `10b5f67c3212accd22055a418811b81f421718222a0f318cadd9b402b96e1fec` |
| `lib/auth/guard.ts` | `67a4f6c9722362b2695f3a0f8172bb572ddd5ec8` | `b46f0e90e0a82c0a6cd5ff0fc9d37cdef036f762fbf53ff773fdff5fc01e29f4` |
| `lib/auth/session.ts` | `470be67814e224dfeb00114df236c0967c3f1d32` | `c38986f059a1485456d15b7b26ef0074eb1a7655a86d42936378591b2d3b7d56` |
| `db/migrations/0225_auth_control_plane_foundation.sql` | `cf44f74ab78bde82f14f02cb4978baf7c940345a` | `7dc4ba5951a7e31df5db3926b600a036df4f18f9a05313744e8bc251068eb3d1` |
| `scripts/seed.ts` | `4e906c27de9d8281d80be4ac708c3fd3dbb61e3d` | `06c25996efa5a084f6d896708bf27ad4206a06c5afa1cbf26182f9f1979d3f68` |
| `lib/intelligence/synthetic/fixtures.ts` | `2a61980119382431a37c197d8ce3a4ba5f40f4fc` | `8b2cf68e24296d66089da41fa2e471664a4f5d912e52af009cb3dd91e6aabf81` |
| `lib/intelligence/surfacing/classification-tone.ts` | `706e44744d3e961117f3ef88fe44349e930431c2` | `1c18dc09bfdbd28bf1e6b155aa83daf61e60418abf9e92df74e865bdaee158f0` |

## Complete route census

The file enumeration found exactly these eight intelligence page files and no `route.ts` beneath `app/(authenticated)/intelligence`:

| Route | File / exact page gate | Read model(s) served | Data source | Mutation/API surface |
|---|---|---|---|---|
| `/intelligence` | `app/(authenticated)/intelligence/page.tsx:27` — `await requireManagementContext('dashboard.executive.read')` | safety, maintenance, dispatch, fuel, compliance, reconciliation; profitability card/link at lines 49-56 | synthetic fixture functions at lines 29-47 | none found |
| `/intelligence/safety` | `app/(authenticated)/intelligence/safety/page.tsx:9` — same exact permission | safety | `syntheticSafetyFeeds()` at line 10 | none found |
| `/intelligence/profitability` | `app/(authenticated)/intelligence/profitability/page.tsx:33` — same exact permission | profitability projection/rollup | synthetic settlement inputs and identities at lines 9-29 and 38-43 | none found |
| `/intelligence/maintenance` | `app/(authenticated)/intelligence/maintenance/page.tsx:9` — same exact permission | maintenance | `syntheticMaintenanceFeeds()` at line 10 | none found |
| `/intelligence/reconciliation` | `app/(authenticated)/intelligence/reconciliation/page.tsx:14` — same exact permission | cross-plane reconciliation | `syntheticReconciliationEnvelopes()` at line 15 | none found |
| `/intelligence/fuel` | `app/(authenticated)/intelligence/fuel/page.tsx:9` — same exact permission | fuel optimization | `syntheticFuelFeeds()` at line 10 | none found |
| `/intelligence/dispatch` | `app/(authenticated)/intelligence/dispatch/page.tsx:9` — same exact permission | dispatch | `syntheticDispatchFeeds()` at line 10 | none found |
| `/intelligence/compliance` | `app/(authenticated)/intelligence/compliance/page.tsx:15` — same exact permission | compliance composed over safety plus document observations | `syntheticSafetyFeeds()` and `syntheticComplianceDocuments()` at lines 16-19 | none found |

Negative enumeration performed at the reviewed pin:

- No `route.ts` exists under `app/(authenticated)/intelligence`; the only intelligence-named API-adjacent path discovered anywhere is the separate legacy finance exporter `app/api/finance/profitability-pdf/route.ts`, discussed below.
- Recursive scans of `app/(authenticated)/intelligence`, `components/intelligence`, and `lib/intelligence` found no `<form`, `action=`, `fetch(`, mutation method handler, `use server`, database query, `withDbContext`, `insert`, `update`, or `delete` execution path. The only hit for `action`-like text was prose in `classification-tone.ts`.
- The only logout form in the authenticated shell is outside the intelligence feature at `app/(authenticated)/layout.tsx:99`; it is not an intelligence action and does not serve read-model data.
- Recursive scans found no `requireContractorContext`, contractor portal link, or portal reuse of the intelligence components/read models. A global `app/` scan found `/intelligence` references only in the intelligence pages themselves and the authenticated management navigation (`app/(authenticated)/layout.tsx:19`, `77`); no portal route references the intelligence path. A global `app/` import scan found `lib/intelligence` read-model imports only in the eight intelligence pages enumerated above.

## Authorization chain byte-verified

1. **Unauthenticated requests fail closed.** `requireSession()` redirects to `/login` when no session exists (`lib/auth/guard.ts:4-7`). Session material comes from the `lpos_session` cookie, hashed before lookup (`lib/auth/session.ts:35-39`) and resolved through governed `auth_resolve_session` (`lib/auth/session.ts:52-69`).
2. **The whole `(authenticated)` group requires a management context.** The group layout calls `await requireManagementContext()` before rendering children (`app/(authenticated)/layout.tsx:88-90`). This is broad group-level protection even before page-level permission checks.
3. **Pure contractor users are redirected away before permission evaluation.** `requireManagementContext` treats any non-contractor role as management presence; if the user has only `contractor`, it redirects to `/portal` (`lib/auth/guard.ts:14-15`). Contractor pages use the separate `requireContractorContext` (`lib/auth/guard.ts:25-32`), and none of the intelligence pages invoke it.
4. **MFA is enforced before management access when required/enrolled.** Management users with `mfaRequired` or `mfaEnabled` but an unverified session are redirected to `/mfa-setup` (`lib/auth/guard.ts:16`); the layout independently blocks required-MFA privileged accounts (`app/(authenticated)/layout.tsx:90-92`).
5. **Every intelligence page repeats the same permission check.** Each page invokes `requireManagementContext('dashboard.executive.read')`; missing permission redirects `/forbidden` (`lib/auth/guard.ts:17`). This is defense in depth beyond the layout.
6. **Navigation is filtered by the same permission.** `/intelligence` maps to `dashboard.executive.read` in the nav permission table (`app/(authenticated)/layout.tsx:62-86`, especially line 77), and links are rendered only when `context.permissions` contains that permission (`app/(authenticated)/layout.tsx:94-97`). Navigation filtering is not the authorization boundary; the page-level and layout-level guards are.
7. **Permission derivation is organization-scoped.** `auth_session_access_context` derives roles and permissions from active, unrevoked organization-scoped `user_roles` for the selected organization (`db/migrations/0225_auth_control_plane_foundation.sql:718-727`). The same SQL distinguishes union `permissions` from `management_permissions`, the latter excluding permissions contributed solely by the `contractor` role at line 727.

## Role reachability census — evidence-bound, not assumed

The only canonical-byte mapping that grants `dashboard.executive.read` is `scripts/seed.ts`:

| Role | Reaches all intelligence surfaces under the synthetic seed map? | Evidence |
|---|---:|---|
| `company_owner` | yes | receives every permission, including `dashboard.executive.read`, via `company_owner: [...permissions]` (`scripts/seed.ts:43-45`) |
| `executive_management` | yes | explicit grant (`scripts/seed.ts:45`) |
| `financial_controller` | yes | explicit grant (`scripts/seed.ts:46`) |
| `independent_auditor` | yes | explicit grant (`scripts/seed.ts:53`) |
| `accounting` | no | no `dashboard.executive.read` in line 47 |
| `compliance` | no | no `dashboard.executive.read` in line 48 |
| `legal_counsel` | no | no `dashboard.executive.read` in line 49 |
| `dispatcher` | no | no `dashboard.executive.read` in line 50 |
| `maintenance_personnel` | no | no `dashboard.executive.read` in line 51 |
| `equipment_management` | no | no `dashboard.executive.read` in line 52 |
| `contractor` | no | contractor permission list contains self/portal permissions only and no `dashboard.executive.read` (`scripts/seed.ts:54`) |
| `system_administrator` | no | no `dashboard.executive.read` in line 55 |

This means the synthetic-seed reachability classes are intentionally narrow but not domain-specific: four roles (`company_owner`, `executive_management`, `financial_controller`, `independent_auditor`) can reach all seven intelligence planes; no role can reach only a subset of the seven through distinct intelligence-domain permissions.

### Absent evidence registered fail-closed

`scripts/seed.ts` refuses production (`scripts/seed.ts:62-64`: `Synthetic seed cannot run in production`). A recursive search of `db/migrations` found zero occurrences of `dashboard.executive.read`; the only canonical-byte grant sites are the synthetic seed lines above. Therefore:

- There is **no migration-authored production evidence** that any role can access `/intelligence`.
- In a strictly migration-populated production database, the expected result is fail-closed denial because no role receives `dashboard.executive.read` by canon.
- If any deployed environment does have access, the grant provenance is outside the reviewed canonical bytes and is not evidence-backed by this census.

This is not treated as a current exposure because fail-closed denial is the safe direction; it is registered as absent production-authority evidence and blocks any claim that production access is intentionally provisioned.

## Contractor-visible and unauthenticated-surface determination

**No contractor-visible intelligence surface found.**

- Pure contractors are redirected to `/portal` by `requireManagementContext` before permission evaluation (`lib/auth/guard.ts:14-15`).
- The canonical contractor seed permissions do not include `dashboard.executive.read` (`scripts/seed.ts:54`).
- No intelligence page invokes `requireContractorContext`; no `/portal` or contractor component imports the intelligence components/read models in the reviewed recursive scan.

**No unauthenticated path found.**

- The pages are inside `(authenticated)` and the group layout invokes `requireManagementContext()` (`app/(authenticated)/layout.tsx:88-90`).
- Each page independently invokes `requireManagementContext('dashboard.executive.read')` at the lines enumerated above.
- No API route or public route serving these read models was found.

**No live management-plane tenant data exposure found at this pin.** The fixture module declares in bytes that its inputs are “SYNTHETIC DATA EXCLUSIVELY,” not live connections, provider data, or production evidence (`lib/intelligence/synthetic/fixtures.ts:1-7`). Profitability uses hard-coded synthetic settlement inputs and synthetic stable identities (`app/(authenticated)/intelligence/profitability/page.tsx:9-29`, `38-43`). Because the pages execute no tenant query, there is currently no organization-scope dimension to enforce inside the read-model rendering path. That is safe only while this remains synthetic; it is not evidence that future live data will be tenant-isolated.

## Security observations requiring resolution or adjudication before live-data wiring

### AUTH-C1 — production authorization provenance absent (fail-closed, evidence gap)

Severity: **medium as an authorization-governance gap; no current exposure demonstrated**. The deployed/intended role population for `dashboard.executive.read` is not established in migrations. Before live intelligence data is wired, role grants must be migration-authored or otherwise canonically governed, with positive and negative tests for every role. Until then, production reachability is unproven rather than merely assumed.

### AUTH-C2 — one coarse executive permission grants all seven intelligence domains

Severity: **low for current synthetic bytes; potentially medium once live domain data exists**. `dashboard.executive.read` is reused for safety, profitability, maintenance, reconciliation, fuel, dispatch, and compliance. Consequently, the synthetic-seed roles with that permission — including `financial_controller` and `independent_auditor` — receive all seven planes, while operational domain roles such as dispatcher, maintenance personnel, equipment management, and compliance receive none. That may be an intentional executive-only surfacing decision, but it is not least-privilege domain segmentation. If live data is connected, the permission model should either introduce per-domain read permissions or file explicit adjudication that all executive-dashboard readers are authorized for all management intelligence planes.

### AUTH-C3 — management guard evaluates union permissions, not management-scoped permissions

Severity: **latent low/medium authorization-provenance defect; no current intelligence bypass demonstrated**. SQL intentionally computes both `permissions` and `management_permissions`, excluding contractor-contributed permissions from the latter (`db/migrations/0225_auth_control_plane_foundation.sql:725-727`). A test documents this separation: a dual-role contractor+dispatcher can have `documents.download` in union `permissions` while it is absent from `managementPermissions` (`tests/unit/auth-security.test.ts:136-153`). Yet `requireManagementContext` checks `context.permissions` (`lib/auth/guard.ts:17`) rather than `context.managementPermissions`, and the nav filter does the same (`app/(authenticated)/layout.tsx:94-98`).

Current impact is bounded because the canonical contractor role does not include `dashboard.executive.read` (`scripts/seed.ts:54`) and pure contractors are redirected before permission evaluation (`lib/auth/guard.ts:14-15`). However, if a permission is ever present on the contractor role and overlaps a management-gated route, a dual-role user holding any low-privilege non-contractor role could satisfy the management guard using authority whose provenance is contractor-only. That contradicts the separation already encoded for document access (`lib/documents/access.ts:52-54`). This should be repaired centrally or explicitly adjudicated; it is broader than the intelligence census but directly affects the byte-meaning of the intelligence gates.

## Adjacent profitability surfaces — outside the seven-model intelligence census, enumerated to prevent ambiguity

The legacy finance profitability surface is not one of the seven round-10 intelligence read-model pages, but its name overlaps enough that exclusion must be explicit:

- `app/(authenticated)/profitability/page.tsx:18-25` serves synthetic financial scenario modeling. It requires `finance.profitability.read` at line 19 and reads tenant-scoped scenario/catalog rows using `withDbContext` with `organizationId` at lines 20-23.
- `app/api/finance/profitability-pdf/route.ts:10-13` is a POST-only PDF exporter requiring both `finance.profitability.read` and `reports.export_scoped`; it applies controlled-export governance before byte generation at lines 37-40 and records export evidence at lines 91-100.

These are management surfaces, not contractor-visible intelligence surfaces. They were not counted as serving the seven merged intelligence read models because they use `lib/finance` scenario logic rather than `lib/intelligence/profitability/projection`.

## Census conclusion

At the reviewed bytes, the round-10 intelligence surfacing is read-only, management-only, synthetic-only, and fail-closed against unauthenticated or pure-contractor access. No current contractor-facing or unauthenticated exposure exists. The result is not production-live-data authorization approval: production grant provenance is absent, all domains share one coarse permission, and the central management guard currently evaluates union rather than management-scoped permission provenance. Those items are registered explicitly for repair/adjudication before live intelligence evidence is connected.

— security-reviewer lane, operator seat, 2026-12-26 19:08 PST / 2026-12-27T03:08Z
