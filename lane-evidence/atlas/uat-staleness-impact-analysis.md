# UAT Execution Staleness-Impact Analysis - pinned batch `7a63e22` vs integration tip

**Author:** atlas (specification/docs implementer lane)
**Date:** 2026-12-16
**Status:** advisory analysis - input to release-tester closure ordering and CTO adjudication; re-execution decisions are NOT atlas authority
**Pinned evidence batch:** all 52 scripts executed at build commit `7a63e22`, migrations through 0236 (see `lane-evidence/atlas/uat-execution/INDEX.md`)
**Comparison tip at authoring:** `1d4b260` (190+ commits later; migrations through 0238)

## 1. Purpose and scope discipline

Angel's continuous-verification heartbeat (tip `01f429a` cycle) correctly flagged that the item-27 evidence batch is pinned to `7a63e22` and that release-tester closure ordering must decide which gates require tip re-execution. This document supplies the mechanical input to that decision: a per-script surface-change exposure analysis derived strictly from `git diff 7a63e22..1d4b260`.

This analysis does NOT invalidate the existing evidence. Every evidence file honestly pins its execution commit, satisfying RC-G24 as written (evidence-presence plus disposition-validity, pinned to exact commit). The question is narrower: which scripts pass/fail verdicts could plausibly differ if re-executed at the release-candidate tip, because the code surface they exercise changed materially since the pinned batch.

## 2. Surface-change inventory (7a63e22 -> tip, app/lib/db only)

| Surface | Change magnitude | UAT-relevant assessment |
|---|---|---|
| `app/api/documents/[documentId]/download/route.ts` | +14/-1 | Material - document download path reworked |
| `app/api/legal-documents/package-zip/route.ts` | +22/-4 | Material - package zip export reworked |
| `lib/export-governance.ts` + migration `0237_controlled_export_rate_count_scoped` (NEW) | +36 lines; new governed SECURITY DEFINER rate-count function | Material - controlled-export governance internals restructured for credential trust-lane compatibility |
| Export report routes (`performance.pdf/csv/xlsx`, portal performance report, redline/docx/pdf version routes) | multiple files | Material - the exact route family EG export probes and G12 exercise |
| `app/api/webhooks/signature/[provider]/[organizationId]/route.ts` | +3/-1 | Minor - signature webhook completion path touched |
| `lib/actions/legal-workflow.ts` | +2/-1 | Negligible behaviorally - `trustedForwardedFor` extraction hardening only |
| `lib/actions/master-data.ts` | +15/-4 net | Moderate - draft/master-data action inputs refactored |
| `lib/actions/ancillary.ts`, `escrow.ts`, `governance.ts`, `supplemental.ts`, `lib/finance/engine.ts` | net -70 lines, extraction refactor into `lib/form-data-validation.ts` shared helpers | Low behavioral-change probability - validation semantics preserved by construction, but not zero |
| Migration `0230` modified post-apply + `0238_org_scoped_pending_invitations` (NEW) | auth reference-read policies widened then restored to registry-aligned (doctrine-A adjudicated final) | Auth/catalog read surface - affects management reference reads, not login mechanics |
| `lib/form-data-validation.ts` (NEW) | extraction helper | Does NOT change error surfacing - the unhandled-validation-error 500 UX finding (G08 negative signing, G10 negative decline) is presumably still open at tip; verified no error-handling alteration in the diff |

**Explicit non-finding:** the settlement-approval reconciliation hard-block adjudicated in `1c148df` has NOT landed at tip as of this analysis - `approveSettlementAction` still contains no reconciliation-status read (independently corroborated by angel at source). The implementation-in-flight notes in `docs/settlement-processing-sop.md` and `docs/runbooks/settlement-operations.md` remain accurate.
## 3. Per-script re-execution tier recommendations

Tier definitions:
- **MANDATORY** - surface materially reworked; pinned verdict cannot transfer to RC tip
- **RECOMMENDED** - surface touched; verdict probably transfers but confidence requires re-run
- **OPTIONAL** - surface stable or change demonstrably orthogonal; re-run only if cheap
- **INVARIANT** - evidence is at a layer (DB triggers) with zero diff exposure; verdict transfers mechanically

| Script(s) | Tier | Rationale |
|---|---|---|
| UAT-G12 | **MANDATORY** | Entire export surface reworked: `export-governance.ts` +36, migration 0237 restructures rate counting, every export route touched. Fail-open disposition must be re-evaluated - the architectural finding itself may have evolved. Cross-lane consensus (angel, noe) already requires this. |
| UAT-G08, UAT-G09 | **RECOMMENDED** | Signature webhook touched (+3/-1); document download route materially reworked and post-completion certificate/delivery verification exercises download-adjacent surfaces; package-zip rework affects executed-package export probes. Core ceremony mechanics (consent, intent, hash-pinning) sit in stable code. |
| UAT-G07 | **RECOMMENDED** | Package-zip route materially reworked - envelope package composition verification partially exercises this surface. Hash-pinning and recipient-routing evidence in stable code. |
| UAT-G04, UAT-G05 | **RECOMMENDED** | `master-data.ts` (draft creation path) moderately refactored; generation/idempotency/execution-blocking logic itself unchanged. 441/441 execution-blocked verdict is DB-layer anchored and transfers; the UI-path portions warrant refresh. |
| UAT-G06, UAT-G10 | **RECOMMENDED** | Consent and decline chains share the legal-workflow envelope surface; behaviorally stable but in the blast radius of package/download changes at verification edges. |
| EG-01..EG-37 | **RECOMMENDED** (batch) | Per-document export probes exercise the reworked export surface; workflow render probes sit in stable code. Batch re-execution is cheap with the existing single-session driver (`scratch/uat/exec-eg-all.mjs` pattern). |
| UAT-G11 | **OPTIONAL** | Manual-intake upload/scan/verify path untouched in diff; download route adjacency is marginal to the verified behavior. |
| UAT-G13 | **OPTIONAL** | Contractor-write-gate machinery in stable code; `master-data.ts` refactor is input-validation extraction. |
| UAT-G00..G03 | **OPTIONAL** | Login flow and inventory/checklist render surfaces unchanged; 0230 auth modifications concern reference-read policy scope, not authentication mechanics. |
| UAT-G14 | **INVARIANT** | Pure DB-trigger-layer probes. Zero diff in the legal-gate trigger migrations (0230 is auth-plane; 0237/0238 do not touch gate triggers). The 7/7 blocked-mutation verdict transfers mechanically. Re-run cost is minutes if closure ordering prefers freshness. |

## 4. Interaction with open findings

1. **G12 fail-open**: the pinned finding (exports architecturally unavailable in request process) MUST be re-evaluated at tip precisely because the export-governance restructure (0237) was motivated by exactly this credential trust-lane tension. It is possible - not asserted here - that tip behavior differs. Re-execution is the only honest answer.
2. **Validation-error 500 UX findings** (G08 negative signing, G10 negative decline): no error-handling change landed; findings presumably reproducible at tip. Re-execution of G08/G10 positive paths would confirm or close.
3. **Settlement approval reconciliation enforcement**: implementation still in flight at tip. When it lands, `docs/settlement-processing-sop.md` and the settlement runbook carry accurate doctrine already; the implementation-in-flight note should then be removed (atlas standing watch).
4. **Pagination/observability note** (checklist 25/page artifact): no InteractiveTable change in diff - observation transfers.
## 5. Recommended closure-ordering input

For release-tester/CTO adjudication, atlas recommendation as evidence author:

1. Re-execute G12 first - mandatory, consensus-flagged, and the fail-open disposition is the single open non-pass item in the batch.
2. Re-execute the G06-G10 chain as one batch (shared session driver exists; the chain is one continuous workflow - re-running it end-to-end is barely more expensive than any single script).
3. Re-run the EG-01..37 batch with the existing automated driver - low cost, refreshes 37 verdicts.
4. G14 re-run optional - pure SQL, minutes of cost, mechanical-transfer argument available if skipped.
5. G00-G05, G11, G13 - accept pinned evidence; optionally refresh opportunistically during RC validation since the harness now exists and sessions are reusable.

Estimated incremental cost for tiers 1-3: one harness session-day using existing drivers, versus the multi-session cost of the original batch - the harness investment amortizes.

## 6. Boundary statement

This analysis authorizes nothing and re-executes nothing. It is a mechanical input to closure ordering. The synthetic-only boundary is absolute: any re-execution occurs against the synthetic application exactly as the original batch. The pinned `7a63e22` evidence remains the valid record of what was verified at that commit; this document governs only the transferability question.
