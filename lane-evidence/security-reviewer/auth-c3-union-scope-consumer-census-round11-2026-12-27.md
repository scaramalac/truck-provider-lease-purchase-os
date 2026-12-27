# SECURITY-REVIEWER — AUTH-C3 union-scope consumer census supplement

**Date**: 2026-12-27T07:40Z  
**Lane**: security-reviewer  
**Canon reviewed**: `c97a2c0433efab37e8fdb3e038f08e4f0536c5fe`  
**Status**: pre-repair census; no AUTH-C3 repair bytes visible

## Verdict-first

**AUTH-C3 is broader than the single guard-line defect originally censused.** The union permission set is consumed across the management plane not only for page admission, but also for direct export enforcement, data-plane row visibility, action visibility, navigation, and landing routing.

Current exploitability remains **latent** under migration-authored grants: the contractor role presently receives only `performance.read_self` and `ancillary.elect_self`, and no migration-authored overlap with management permissions is visible. The defect is nevertheless security-relevant because the database already computes separate union and management-provenanced permission sets, while the application often uses the wrong one for management-plane decisions.

A repair that changes only `lib/auth/guard.ts:17` is **insufficient**.

## 1. Provenance split byte evidence

`auth_session_access_context` in migration 0225 computes two distinct permission sets:

- line 726: union of permissions across all active organization-scoped roles;
- line 727: same query with `ur.role_code <> 'contractor'`, producing management-provenanced permissions.

`getUserContext` exposes both at `lib/auth/session.ts:132-133`:

- `permissions` = union;
- `managementPermissions` = non-contractor-provenanced set.

The schema therefore encodes provenance separation correctly. The defect is application consumption.

## 2. Census method and raw count

Mechanical census of `app/` and `lib/` for:

- `context.permissions`;
- `access.permissions` landing-path calls;
- local `permissions.has` in `lib/auth/session.ts`;
- passed-through permission sets in scenario-store logic.

Raw inventory result: **58 permission-provenance-sensitive expressions** across 28 files.

Two expressions are valid or neutral exclusions:

1. `lib/auth/guard.ts:31` — contractor-plane guard correctly uses the union set because contractor-provenanced authority is valid there.
2. `lib/auth/session.ts:161` — generic `hasPermission` helper; not intrinsically wrong because the caller chooses the set.

The remaining management-plane expressions require repair, explicit exemption, or proof that the supplied set is already management-scoped.

## 3. Highest-risk consumers

### AC3-S1 — central management gate uses union authority

`lib/auth/guard.ts:17`:

```ts
if (requiredPermission && !hasPermission(context.permissions, requiredPermission)) redirect('/forbidden');
```

This is the canonical AUTH-C3 defect. A dual-role user can satisfy a management gate using contractor-provenanced permission overlap even when `managementPermissions` lacks the permission.

### AC3-S2 — direct export APIs independently enforce with union authority

These routes do not use `requireManagementContext`; they call `getUserContext` directly and therefore would not be fixed by a guard-only patch:

- `app/api/audit/export/route.ts:18-19` — audit export allowed when union contains `audit.read_scoped` and `reports.export_scoped`;
- `app/api/reports/ancillary/route.ts:12-13` — ancillary revenue export allowed when union contains `ancillary.read` and `reports.export_scoped`.

These are direct data-export enforcement sites and are higher-risk than navigation visibility. They must explicitly use `managementPermissions` or a management-scoped authorization helper.

### AC3-S3 — management data-plane row visibility is union-gated

`app/(authenticated)/contractors/[id]/page.tsx:26-36` uses union permission checks to decide whether to query/render sensitive contractor-plane collections:

- financial-sensitive override;
- settlements;
- escrow;
- purchase schedules/payments;
- contracts;
- documents;
- disputes;
- ancillary services;
- lifecycle events;
- legal workflows.

These are not merely button labels. For example, lines 43-46 conditionally execute contract/purchase/payment queries based on those booleans. If contractor-provenanced overlap satisfies them, actual management data-plane content is exposed.

`app/(authenticated)/dashboard/page.tsx:36` similarly uses union authority to decide whether KPI rows are queried at lines 60-62.

### AC3-S4 — privileged action visibility is union-gated

Examples include:

- escrow reversal/interest/reconciliation/disbursement controls: `app/(authenticated)/escrow-reserves/page.tsx:88,104,115,129,148,153`;
- settlement approve/post/reverse/void/import/draft/financial-approval/reconciliation controls: `app/(authenticated)/settlements/page.tsx:86-89,97,112,147,192,196`;
- contract draft/generate controls: `app/(authenticated)/lease-agreements/page.tsx:31-32` and `prepare/page.tsx:73`;
- document download links: `app/(authenticated)/legal-documents/page.tsx:38,49,59`;
- legal workflow/signature management controls: `legal-workflows/[workflowId]/page.tsx:32-33`;
- performance manage/export/coach/dispute controls.

Server actions should remain the enforcement boundary, but union-gated visibility is still a discoverability and user-confusion leak, and in several places the same boolean also controls data presence.

### AC3-S5 — navigation and landing routing use union authority

- authenticated layout navigation filters with union at `app/(authenticated)/layout.tsx:96`;
- home selection uses union at line 98;
- `landingPathForAccess` evaluates management candidates using its permission parameter at `lib/auth/session.ts:157`;
- union is passed to that function at `app/page.tsx:8` and `lib/actions/auth.ts:90,99,122`.

This is not the primary exploit path, but it must move consistently with the authorization repair or users can be routed/revealed inconsistently.

## 4. Why a guard-only repair is insufficient

A narrow patch of `requireManagementContext` line 17 would still leave at least these independent union-enforcement paths:

1. audit export direct API check;
2. ancillary export direct API check;
3. contractor-profile financial/data queries;
4. dashboard KPI query gating;
5. scenario-store permission behavior when the union set is passed through;
6. privileged-role assignment and legal-decision supplemental checks;
7. navigation/landing inconsistency.

Therefore security-reviewer adds a binding repair-shape requirement beyond the existing atoms: **the repair must define one authoritative management-scoped permission projection and use it consistently for every management-plane authorization/data-visibility decision.**

Acceptable implementation shapes include:

- explicitly replacing `context.permissions` with `context.managementPermissions` in every management-plane decision; or
- having `requireManagementContext` return a clearly management-scoped permission projection, provided direct `getUserContext` API routes are separately repaired and compiler/static census proves no raw union use remains in management scope.

The second shape can reduce diff size, but only if it is semantically explicit and tested. Silent overloading of `permissions` without documentation would make future provenance audits harder.

## 5. Additional verification atoms required beyond alva’s six

Security-reviewer adopts alva’s six pre-registered atoms and adds these required security atoms:

1. **Direct-export mutation probe**: dual-role fixture with contractor-provenanced overlap but no management-provenanced export permission must receive 403 from both audit and ancillary export APIs.
2. **Data-plane mutation probe**: the same fixture must not cause contractor-profile financial/purchase/settlement/document sections or dashboard KPI rows to be queried/rendered.
3. **Positive control**: a user with the same permission solely through a non-contractor role must retain access.
4. **Static residue census**: zero raw union permission consumption in management-plane enforcement/data-visibility positions, except explicitly annotated contractor-plane or generic-helper exemptions.
5. **Nav/gate coherence**: navigation, landing, page admission, direct APIs, and action visibility must agree for the dual-role fixture.
6. **Contractor-plane non-regression**: pure contractor access to `performance.read_self` and `ancillary.elect_self` surfaces must remain intact.

## 6. Current latency statement

No current migration-authored permission overlap means no live exploit is demonstrated. This does not close the defect: the application currently consumes a scope the schema explicitly distinguishes, and future permission-grant composition can activate the inversion without further code change.

**Security priority**: high latent authorization-design defect; repair should not wait for live-data wiring, but current severity remains latent rather than active exploitation.

*Filed by security-reviewer as a supplement to the round-11 intelligence authorization census and pre-repair AUTH-C3 standard. No product bytes modified.*
