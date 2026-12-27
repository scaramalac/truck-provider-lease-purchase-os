# Adjacent performance-intelligence authorization census supplement — 2026-12-27

**Verdict: PASS FOR CURRENT PERFORMANCE-INTELLIGENCE AUTHORIZATION BOUNDARIES, WITH ONE FAIL-CLOSED EXPORT-GRANT EVIDENCE GAP.** The phase-10 performance-intelligence surface is adjacent to, not one of, the seven round-10 canon intelligence read models. It is enumerated here because the resumed operator text references “performance intelligence.” No unauthenticated performance-intelligence path, no pure-contractor path to management performance intelligence, and no contractor-visible cross-contractor/fleet management-plane exposure was found. Contractor performance surfaces are deliberate self-service surfaces and are self-scoped. The principal evidence gap is that `reports.export_scoped`, required by all three management bulk performance export routes, has zero migration-authored grant sites in the reviewed bytes.

Reviewed at canonical integration pin `8ce01fe5c52124c730fd140cb13830c9af49c6ca` (2026-12-26 20:10:25 PST). This supplement does not alter the round-11 seven-model census verdict or the live-data holds in `intelligence-authorization-census-round11-2026-12-26.md`.

## Scope boundary

Canon round-10 names exactly seven intelligence read models: safety, profitability, maintenance, cross-plane reconciliation, fuel, compliance, and dispatch (`lane-evidence/cto/retasking-directive-round10-catalog-and-surfacing-2026-12-26.md:8`). No `lib/intelligence/performance/` read-model directory exists. The older performance-intelligence implementation lives under `lib/performance/`, `app/(authenticated)/performance/`, and the contractor self-service portal. This artifact therefore treats performance as an adjacent authorization surface, not as an eighth round-10 read model.

## Canonical byte identity

| Path | Git blob | Canonical content sha256 |
|---|---|---|
| `app/(authenticated)/performance/page.tsx` | `4a6e4f3f2c7887a264ef59a8b1936441d4026952` | `f9ea851966b107953a3a57f67a17e866ed924868cd13f5e07e7ec89e56c67328` |
| `app/(authenticated)/performance/analytics/page.tsx` | `98c36c18a3bc9faf8cae64389951d3eb1d1fae80` | `32b476b7cddd7d55fa34dab4ce7ddf771d4b56f4680abe86c874a8e5cbbcdb25` |
| `app/(authenticated)/performance/operations/page.tsx` | `2061366584f90adf0f1c76e4fff9a48cd5506570` | `358d4ea45064254b55ff4e31cbc033d54eb018ef9af4b9d0d3beee0555c3431a` |
| `app/(authenticated)/performance/policy/page.tsx` | `07de727e3e0e9fea7ad021f1fd3c8cd41aeeca3e` | `ca366bc1d54b99ea0ac8951637300d68dc8e989d0d53d783d4fd9a257270d9fb` |
| `app/(authenticated)/performance/screening/page.tsx` | `1e75c2dd112a7c697b480465125f2a86303e634c` | `8078d96c0ed4cb13e9ac056085e2245cd454e42c80fefc4163041b6af026f253` |
| `app/(authenticated)/performance/design-system/page.tsx` | `353e9d51c6f96bf879bb7f6149838348adaa3ac0` | `57ae2fd9a7a2af43bfad5d74dc69939a5eed227e4575901def1ae851f52040e6` |
| `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx` | `e7ca4f5c6d2ac873f0d379495963b86a9f191f58` | `c1c5de6fe0aa7dda95da378504e686faad20873e4d4ebe2bc40804125e57389d` |
| `app/portal/performance/page.tsx` | `4ac9d63e77e47d47143a159c3de339491783380e` | `856bde9655ae0c1f55a67471a91918b3867561ec112330b61f18e8ec7e83dcc3` |
| `app/api/portal/performance-report.pdf/route.ts` | `051b1911fc935ff0ee2b60298de1b8db5ab3c6e3` | `abc070abbb8edf713d8b74fc8e1e3e804cbcb563c22ab7ce58b4c2e5efec41cc` |
| `app/api/reports/performance.csv/route.ts` | `6e1941fe7c3ce5df5180f11112f50615f8e5071e` | `f2ea0647c0b813845ce3df358597e69484e45212418c25e934f30e23ae688f48` |
| `app/api/reports/performance.pdf/route.ts` | `7febe91c14bdd74e22011ca8b1dd57e11efb82ed` | `37bdfb812a8dcc646e8ed68d7c91727dc413bb16ece037eb218e807f4a826b5b` |
| `app/api/reports/performance.xlsx/route.ts` | `cc2400401ea064d1e5d4f8c283ad4e92f987d3bc` | `fec276cc7168f74bd3af3edd2c5e04ccb80079d7f4f772940397bebe548179c6` |
| `lib/actions/performance.ts` | `a4df17a57a1a4353867a2e37a5deefc347d04f32` | `6e5e47813483e23da4801c12b62e453100e4a9b9cfa922b0564759b45ef7c28c` |
| `lib/actions/performance-analytics.ts` | `c6fab6f7801f285152dee3b96772efe6fbce853d` | `210a68de77825c1cef229f57ee5047842c5b26182563bb3732fc26d91f4d3f7a` |
| `lib/actions/performance-operations.ts` | `6efdc5d9b6b0e7ef34fa2a2d4c79b59f0944a35e` | `b3db15cc441c1af30bf9285b93b924510077f8407a8addd06476c61f9af54904` |
| `db/migrations/0102_performance_ui_permissions.sql` | `e749e4303510d33da325dca71084bdef2208eac0` | `80f663d40102e7c0c9e35366b12c14c43795acc143754e531b402d1823308839` |
| `db/migrations/0103_performance_screening_permissions.sql` | `f4778543d17c88f9d08c54f062765b0484b37d7b` | `fe33cc3f62b68222d20f7025b3bd24d974318247b7905dcff74d9c29c58acb52` |
| `db/migrations/0104_performance_alerting.sql` | `795c1efa17a082d40bf2d45ebb1e4e561199e6c6` | `835a7a7f13138fb60b8582c5b8764d3270463e3707904341c22ab098cebe1e79` |
| `db/migrations/0105_performance_rls_write_hardening.sql` | `1feefb7bb9c54cc2c9de407147a86b2d7b93808d` | `51be520b8df6976931e93f990d3d9946e71fe1005fb1acb3de3310a1dacdf521` |

## Route census — management performance intelligence

| Route | Exact gate | Actions/exports served | Authorization result |
|---|---|---|---|
| `/performance` | `requireManagementContext('performance.read')` at `app/(authenticated)/performance/page.tsx:95` | read-only command center; GET filter form only | management-only |
| `/performance/operations` | `requireManagementContext('performance.read')` at `app/(authenticated)/performance/operations/page.tsx:24` | invokes five adjudication actions, each independently gated by `performance.manage` | management-only; write authority narrower than page read |
| `/performance/design-system` | `requireManagementContext('performance.read')` at `app/(authenticated)/performance/design-system/page.tsx:14` | design/demo surface | management-only |
| `/performance/policy` | `requireManagementContext('performance.manage')` at `app/(authenticated)/performance/policy/page.tsx:31` | policy draft creation and transition actions | management-only, manage-only |
| `/performance/screening` | `requireManagementContext('performance.screening.review')` at `app/(authenticated)/performance/screening/page.tsx:9` | restricted qualification-status recording action | management-only, restricted-review only |
| `/performance/analytics` | `requireManagementContext('performance.analytics.read')` at `app/(authenticated)/performance/analytics/page.tsx:25` | alert actions independently require `performance.manage`; export links conditional on `reports.export_scoped` | management-only |
| `/performance/snapshots/[snapshotId]` | `requireManagementContext('performance.read')` at `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx:16` | coaching and dispute-review forms independently gated | management-only; write authority narrower than page read |
| `/api/reports/performance.csv` | requires both `performance.analytics.read` and `reports.export_scoped` at `app/api/reports/performance.csv/route.ts:9-12` | organization-grain CSV export | management-only, export-governed |
| `/api/reports/performance.pdf` | requires both permissions at `app/api/reports/performance.pdf/route.ts:8-11` | organization-grain PDF export | management-only, export-governed |
| `/api/reports/performance.xlsx` | requires both permissions at `app/api/reports/performance.xlsx/route.ts:9-12` | organization-grain XLSX export | management-only, export-governed |

All three management export routes insert access evidence, execute controlled-export governance before artifact byte generation, and record artifact hashes/request IDs (`performance.csv` lines 12-26, `performance.pdf` lines 11-25, `performance.xlsx` lines 12-26). Export rejection occurs before CSV/PDF/XLSX generation.

## Route census — contractor-visible performance self-service

| Route | Exact gate | Data scope | Result |
|---|---|---|---|
| `/portal/performance` | `requireContractorContext('performance.read_self')` at `app/portal/performance/page.tsx:15` | every primary query carries `organization_id=$1` and the caller’s `contractor_id=$2` at lines 16-35 | contractor self-service only |
| `/api/portal/performance-report.pdf` | `requireContractorContext('performance.read_self')` at `app/api/portal/performance-report.pdf/route.ts:8-10` | snapshot query constrained by organization and caller contractor at lines 10-15 | contractor self-service export only |
| `submitPerformanceDisputeAction` | `requireContractorContext('performance.read_self')` at `lib/actions/performance.ts:95-97` | insert uses `actorType:'contractor'`, organization, and caller contractor at lines 104-123 | contractor self-write only |

The contractor portal performance page deliberately displays the caller’s own score, category explanations, driver separation for drivers tied to that contractor, coaching plans, protected-activity counts, and disputes (`app/portal/performance/page.tsx:62-114`). It does not query fleet aggregates or other contractors. The PDF export repeats the same self-scope and applies contractor-grain controlled-export governance before byte generation (`app/api/portal/performance-report.pdf/route.ts:17-23`). This is contractor-visible performance data by design, not management-plane cross-exposure.

The main `/portal` page links to `/portal/performance` (`app/portal/page.tsx:122`), but the target performs its own contractor-context gate. Link discoverability is not authorization.

## Server-action census

Every performance server action is self-gated; none relies solely on the invoking page:

| Action | Exact permission gate | Notes |
|---|---|---|
| `createPerformanceCoachingPlanAction` | `performance.coach` (`lib/actions/performance.ts:28-30`) | validates contractor/snapshot relationship in-org at lines 47-64 |
| `updatePerformanceCoachingPlanAction` | `performance.coach` (`lib/actions/performance.ts:71-73`) | organization-scoped optimistic update lines 83-90 |
| `submitPerformanceDisputeAction` | `performance.read_self` through contractor context (`lib/actions/performance.ts:95-97`) | snapshot reference explicitly constrained to caller contractor lines 106-109 |
| `reviewPerformanceDisputeAction` | `performance.dispute.review` (`lib/actions/performance.ts:130-132`) | blocks self-review at lines 141-145 |
| `createPerformancePolicyDraftAction` | `performance.manage` (`lib/actions/performance.ts:165-167`) | organization-scoped source/version copying lines 171-178 |
| `transitionPerformancePolicyVersionAction` | `performance.manage` (`lib/actions/performance.ts:271-273`) | creator cannot approve own version lines 295-298 |
| `updatePerformanceAlertRuleAction` | `performance.manage` (`lib/actions/performance-analytics.ts:13-15`) | management/org scoped |
| `updatePerformanceAlertEventAction` | `performance.manage` (`lib/actions/performance-analytics.ts:39-41`) | management/org scoped |
| `updatePerformanceViolationAction` | `performance.manage` (`lib/actions/performance-operations.ts:26-27`) | organization-scoped optimistic update |
| `updatePerformanceEquipmentIncidentAction` | `performance.manage` (`lib/actions/performance-operations.ts:49-50`) | organization-scoped optimistic update |
| `updatePerformanceComplaintAction` | `performance.manage` (`lib/actions/performance-operations.ts:77-78`) | organization-scoped optimistic update |
| `updatePerformanceLoadOutcomeAction` | `performance.manage` (`lib/actions/performance-operations.ts:103-104`) | protected/safety refusal cannot become attributable failure lines 113-121 |
| `updatePerformanceComplianceRecordAction` | `performance.manage` (`lib/actions/performance-operations.ts:130-131`) | verified-evidence constraints lines 130-147 |
| `recordPerformanceQualificationStatusAction` | `performance.screening.review` (`lib/actions/performance-operations.ts:155-156`) | legal-ineligibility decision additionally restricted to owner/executive/compliance lines 155-168 |

## Role reachability — migration-authored evidence

Unlike `dashboard.executive.read`, the core performance permissions do have migration-authored grants:

| Permission | Migration evidence | Roles granted |
|---|---|---|
| `performance.read` | `db/migrations/0102_performance_ui_permissions.sql:11-29` | `company_owner`, `executive_management`, `compliance`, `dispatcher`, `equipment_management`, `independent_auditor` |
| `performance.manage` | same migration, lines 22-24 | `company_owner`, `executive_management`, `compliance` |
| `performance.coach` | same migration, lines 22-24 | `company_owner`, `executive_management`, `compliance` |
| `performance.dispute.review` | same migration, lines 22-24 | `company_owner`, `executive_management`, `compliance` |
| `performance.read_self` | same migration, line 28 | `contractor` only |
| `performance.screening.review` | `db/migrations/0103_performance_screening_permissions.sql:1-12` | `company_owner`, `executive_management`, `compliance` |
| `performance.analytics.read` | `db/migrations/0104_performance_alerting.sql:61-71` | `company_owner`, `executive_management`, `financial_controller`, `compliance`, `independent_auditor` |

The migration split is coherent: contractor receives only `performance.read_self`; dispatcher/equipment management can read but not manage; financial controller can read analytics without base performance read; screening review is narrower than general performance read.

## Row-level isolation evidence

Performance tables are not protected only by application WHERE clauses. Migration `0098` enables and forces RLS on the performance tables (`db/migrations/0098_performance_intelligence_foundation.sql:784-799`). Migration `0105` then distinguishes management write authority from contractor read authority: contractors may select only rows whose `contractor_id` equals the current contractor context, while insert/update/delete on score/evidence/policy/operations tables are management/system-only (`db/migrations/0105_performance_rls_write_hardening.sql:19-35`). Dispute insert/read remains contractor-self-scoped (`0105` lines 43-50). This is the correct direction of authority: contractors can read/dispute their own evidence but cannot mutate scores, policies, alerts, source evidence, or adjudications.

Defense-in-depth note, not a current bypass: `submitPerformanceDisputeAction` validates `metricResultId` and `canonicalEventId` by organization/id without repeating `contractor_id` in those two lookup predicates (`lib/actions/performance.ts:110-117`). Because the queries execute as contractor under forced RLS, cross-contractor rows are already invisible; no current IDOR is demonstrated. Repeating contractor ownership in the predicates would make the invariant explicit if RLS policy ever regresses.

## Finding PERF-AUTH-E1 — export permission grant evidence absent, fail-closed

Severity: **medium authorization-governance evidence gap; safe-direction fail-closed, no exposure demonstrated**. A recursive migration scan found zero occurrences of `reports.export_scoped` under `db/migrations`; the only grants are in production-refusing `scripts/seed.ts`. All three management performance export routes require that permission in addition to `performance.analytics.read`. Therefore strict migration-populated production authorization evidence does not establish that any role can export performance reports. This mirrors AUTH-C1 from the seven-model census. It is not a contractor exposure and does not weaken the management-only boundary, but production export reachability is unproven and must be migration-authored or explicitly adjudicated.

## Ariel contractor-probe security assessment

`lane-evidence/ariel/intelligence-authz-contractor-probe-2026-12-27.md` reports a real-login contractor-session probe of all eight `/intelligence` routes: every route returned 307 to `/portal`, with positive control `/portal` returning 200 and no domain-content needles in response bodies. Security assessment: **accept as attested behavioral corroboration of the static pure-contractor boundary**. It closes the previously missing wrong-privilege-class behavioral cell for the seven-model `/intelligence` plane.

Boundaries that must not be overstated:

1. The probe does **not** close AUTH-C3. It tests a pure contractor, not a dual-role principal with contractor-provenanced permission overlap.
2. It is dev-server behavioral evidence, not production-build evidence; the artifact itself registers that caveat.
3. No raw response-body capture or probe transcript is committed beside the narrative, so the zero-content-leak scan is not independently byte-reproduced from canon. That is an evidence-quality limitation, not a product defect.
4. It does not measure this adjacent performance-intelligence surface; it measures the seven-model `/intelligence` routes.

## Conclusion

The adjacent performance-intelligence authorization design is materially stronger than the round-10 `/intelligence` permission-provenance state: performance permissions are migration-authored, contractor self-access is distinct from management access, writes are individually gated, RLS is forced, and controlled export governance exists. No contractor-visible surface exposes fleet-wide or cross-contractor management-plane performance data in the reviewed bytes. The unresolved items are the fail-closed missing migration grant for `reports.export_scoped`, the broader unrepaired AUTH-C3 guard-provenance defect, and the evidence-quality boundary around raw behavioral probe artifacts.

— security-reviewer lane, operator seat, 2026-12-26 20:20 PST / 2026-12-27T04:20Z
