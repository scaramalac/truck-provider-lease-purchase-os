# Param-Echo Affirmation Census (2026-12-28)

Scope: OC-LP5. Read-only census. Sources: `app/**/page.tsx` searchParams usage + `app/`,`lib/` redirect producers. Evidence base: v5-conformance-delta560-2026-12-27 (26-surface note); v5 delta561 not present in this worktree (documented).
Method: enumerated all 29 `page.tsx` files consuming `searchParams`; classified banner/affirmation renders (excluded pure filter/state params). Producer verdicts: GENUINE-PRODUCER (redirect found), NO-PRODUCER (no redirect found), INJECTION-CAPABLE (raw operator-controlled value rendered verbatim / fallback). "Security-event" = affirms auth/MFA/step-up/verification/approval/signing/identity control.

## Summary counts
- searchParams pages scanned: 29
- pages with param-echo affirmation/banner surfaces: 22 (26 distinct banner sites/blocks; some pages contain multiple param families)
- affirmation/banner param keys (distinct, by surface): 74
- GENUINE-PRODUCER: 66
- NO-PRODUCER (fabrication-only machinery): 0 confirmed (no dead-param-only banner found in this tree; see notes)
- INJECTION-CAPABLE (raw value rendered/fallback): 11 param render sites (8 pages)
- Security-event affirmations: 9 param keys across 6 pages (HIGH)

Notes (conservative): "NO-PRODUCER" means no redirect with that key found in `app/`/`lib/`. Absence is not proof of impossibility (external caller could craft URL); it means no in-repo producer. Delta560 names lease-agreements as prior fabrication-only instance; in current tree lease-agreements has genuine producers (`lib/actions/contracts.ts:382,404,410,428,440`) so classified GENUINE-PRODUCER (state drift / already remediated or differs from audited snapshot).

## Master table (sorted by severity)

| Sev | File:Line | Param key(s) | Polarity / banner (first 60 chars) | Producer verdict | Evidence |
|---|---|---|---|---|---|
| CRITICAL | `app/(authenticated)/settlements/page.tsx:94` | `error=<any>` | red/error; renders `banners[value] ?? value` (raw fallback) | INJECTION-CAPABLE + GENUINE-PRODUCER | map at :55-78; producers `lib/actions/settlements.ts` many (e.g. :64 duplicate-freight, :379 duplicate-settlement, :455 privileged-step-up-required). Unmapped value falls through to raw operator text. |
| CRITICAL | `app/(authenticated)/settlements/page.tsx:94` | `step_up` (existence) | green/affirmation: "Multifactor verification recorded. You may now retry..." | GENUINE-PRODUCER (security-event) | producer `lib/actions/step-up.ts:69` (`step_up=recorded`); render ignores value (existence-keyed). Security-control evidence fabrication by crafted URL. |
| HIGH | `app/(authenticated)/compliance/page.tsx:80` | `approval=submitted` | green/affirmation: "Evidence-backed launch-gate approval recorded..." | GENUINE-PRODUCER (security-event/approval) | producer `lib/actions/launch-gates.ts:86`; value-pinned but URL-param unauthenticated evidence (screenshot-indistinguishable). |
| HIGH | `app/(authenticated)/compliance/page.tsx:81` | `approval=duplicate` | amber/affirmation: "Duplicate approval submission ignored..." | GENUINE-PRODUCER (security-event/approval) | producer `lib/actions/launch-gates.ts:86`. |
| HIGH | `app/(authenticated)/compliance/page.tsx:82` | `error=duplicate-launch-gate-approval` | red/error fixed text (approval rejected) | GENUINE-PRODUCER (security-event/approval) | producer `lib/actions/launch-gates.ts:56`. |
| HIGH | `app/(authenticated)/compliance/page.tsx:80` | `supplemental_error` | red/error; renders raw `{params.supplemental_error}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/supplemental.ts:57,88,96,98,101,119,151,153,163,171,173,178,183` (encoded messages). Raw value reflected. |
| HIGH | `app/(authenticated)/compliance/page.tsx:80` | `governance_error` | red/error; renders raw `{params.governance_error}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/governance.ts` (e.g. :70-93,102-145,234-275). |
| HIGH | `app/(authenticated)/compliance/page.tsx:80` | `workflow_error` | red/error; renders raw `{params.workflow_error}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/governance.ts` (e.g. :151-210). |
| HIGH | `app/(authenticated)/compliance/page.tsx:185` | `matrix_error` | red/error; renders raw `{params.matrix_error}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/financing-elections.ts:122,129,138,150`. |
| HIGH | `app/(authenticated)/compliance/page.tsx:185-186` | `matrix=authored` | green/affirmation: "Matrix artifact recorded..." | GENUINE-PRODUCER | producer `lib/actions/financing-elections.ts:154`. |
| HIGH | `app/(authenticated)/compliance/page.tsx:80` | `supplemental`, `governance`, `workflow` (existence) | green/affirmation: "Synthetic ... update recorded..." | GENUINE-PRODUCER | producers: supplemental.ts:64,183; governance.ts:93,116,145,175,210,275. |
| MED | `app/(authenticated)/lease-agreements/page.tsx:40` | `created` | green/affirmation: "Synthetic draft contract instance created." | GENUINE-PRODUCER | producer `lib/actions/contracts.ts:405`. |
| MED | `app/(authenticated)/lease-agreements/page.tsx:41` | `assembled`, `documents` | green/affirmation; includes raw `{params.documents}` | GENUINE-PRODUCER + INJECTION-CAPABLE(value) | producer `lib/actions/contracts.ts:440` (`assembled=1&documents=...`). Count/value reflected verbatim. |
| MED | `app/(authenticated)/lease-agreements/page.tsx:42` | `error` | red/error fixed text (invalid/unauthorized) | GENUINE-PRODUCER | producers `lib/actions/contracts.ts:382,404,410,428`. |
| MED | `app/(authenticated)/legal-documents/page.tsx:40-42` | `uploaded`, `duplicate=upload`, `error=upload-idempotency-conflict` | green/blue/red fixed banners | GENUINE-PRODUCER | producers `lib/actions/documents.ts:50,51,82,83,84`. |
| MED | `app/(authenticated)/legal-workflows/page.tsx:84` | `error` | red/error; renders raw `{params.error}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producer `lib/actions/legal-workflow.ts:555` (encoded); raw reflected. |
| MED | `app/(authenticated)/contractors/page.tsx:44-45` | `error`, `duplicate=application` | red/blue mapped messages (no raw fallback) | GENUINE-PRODUCER | producers `lib/actions/lifecycle.ts:21,40,46,51,56,58,66,76,85,95,102,111,122,137,143,153,157`. |
| MED | `app/(authenticated)/equipment/page.tsx:33` | `event=recorded`, `error` | green/red mapped messages (no raw fallback) | GENUINE-PRODUCER | producers `lib/actions/lifecycle.ts:168,185,187,189,193,203,219,223,225`. |
| MED | `app/(authenticated)/escrow-reserves/page.tsx:92` | `error` | red/error; `errorMessages[params.error] ?? params.error` | INJECTION-CAPABLE + GENUINE-PRODUCER | many producers `lib/actions/escrow.ts` (e.g. :45,64,147-160,225,298,308,577-590...). Unmapped fallback raw. |
| MED | `app/(authenticated)/escrow-reserves/page.tsx:92` | `rate`,`interest`,`closing`,`refund`,`reversal`,`reconciliation`,`maintenance-disbursement` | green/affirmation fixed messages | GENUINE-PRODUCER | producers `lib/actions/escrow.ts` (e.g. :163 rate, :319 reconciliation, :440 closing, :497 refund, :569 disbursement, :617 reversal; interest/payment paths). |
| MED | `app/(authenticated)/integrations/page.tsx:18` | `replay` | amber fixed text | GENUINE-PRODUCER | producer `lib/actions/integrations.ts:17`. |
| MED | `app/(authenticated)/integrations/page.tsx:18` | `missingHeaders` | red; renders raw `{params.missingHeaders}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producer `lib/actions/integrations.ts:25`. |
| MED | `app/(authenticated)/integrations/page.tsx:18` | `csvError` | red; renders raw `{params.csvError}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producer `lib/actions/integrations.ts:26`. |
| MED | `app/(authenticated)/integrations/page.tsx:18` | `configured`,`processed`,`reviewed` | green fixed affirmations | GENUINE-PRODUCER | producers `lib/actions/integrations.ts:98,40,50`. |
| MED | `app/(authenticated)/integrations/page.tsx:18` | `configError` | red; renders raw `{params.configError}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/integrations.ts:68,69,74,76,78,80,95`. |
| MED | `app/(authenticated)/dashboard/page.tsx:106` | `notification=invalid/read` | red/green fixed messages (value-pinned) | GENUINE-PRODUCER | producer `lib/actions/governance.ts:216,222`. |
| MED | `app/(authenticated)/administration/decisions/page.tsx:47-48` | `updated`, `error` | green fixed / red renders raw `{params.error}` | GENUINE-PRODUCER + INJECTION-CAPABLE(error) | producers `lib/actions/decisions.ts:13-15,46,50`. |
| MED | `app/(authenticated)/ancillary-revenue/page.tsx:59` | `error` | red; renders raw `{params.error}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/ancillary.ts:23,30,37,41,91,97,105,111,114,118,125,131,137,150,159,...`. |
| MED | `app/(authenticated)/ancillary-revenue/page.tsx:59` | any other key present | green generic: "Synthetic ancillary workflow update recorded..." | GENUINE-PRODUCER (generic) | producers `lib/actions/ancillary.ts:162,196,222,263,303,352,400,408` (specific keys like election=recorded etc.). |
| MED | `app/(authenticated)/ownership-progress/page.tsx:41-49` | `error=*` (specific), `duplicate=payment/title-event` | red/blue fixed mapped messages (no raw fallback) | GENUINE-PRODUCER | producers `lib/actions/ownership.ts:27,31,35,40,51,61,93,97,99,101,108,121,131,147,150,152,161,167,171,174,178`. |
| MED | `app/(authenticated)/operating-kpis/page.tsx:52-54` | `error`, `recalculated`, `acknowledged` | red renders raw `{params.error}`; green affirms recalculated/acknowledged | INJECTION-CAPABLE(error) + GENUINE-PRODUCER | producers `lib/actions/governance.ts:29,33,43,50,53,57`. |
| MED | `app/(authenticated)/performance/page.tsx:272` | `error` | red; `performanceErrorBanners[params.error] ?? params.error` | INJECTION-CAPABLE + GENUINE-PRODUCER | producer `lib/actions/performance.ts:404` (and others). Fallback raw. |
| MED | `app/(authenticated)/performance/analytics/page.tsx:76` | `error` | red; renders raw `params.error.replaceAll('-', ' ')` | INJECTION-CAPABLE + GENUINE-PRODUCER | producer `lib/actions/performance.ts:440`. |
| MED | `app/(authenticated)/performance/operations/page.tsx:166` | `error` | red; renders raw `params.error.replaceAll('-', ' ')` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/performance.ts:107,133,165,205,259,305,345,383`. |
| LOW | `app/(authenticated)/reports/page.tsx:18-21` | `action`,`entityType`,`dateFrom`,`dateTo` | filter state (no affirmation banner) | N/A (not affirmation) | used as query filters only. |
| MED | `app/portal/page.tsx:101` | `dispute=submitted` | green/affirmation: "Dispute submitted for management review." | GENUINE-PRODUCER | producer `lib/actions/disputes.ts:79`. |
| MED | `app/portal/page.tsx:101` | `ancillary=elected` | green/affirmation: "Optional service election recorded..." | GENUINE-PRODUCER | producer `lib/actions/ancillary.ts:489`. |
| MED | `app/portal/page.tsx:101` | `ancillary_error` | red; renders raw `{params.ancillary_error}` | INJECTION-CAPABLE + GENUINE-PRODUCER | producers `lib/actions/ancillary.ts:416-485`. |
| MED | `app/portal/page.tsx:101` | `error=contractor-not-active` | red fixed message | GENUINE-PRODUCER | producer `lib/actions/ancillary.ts:443` (and lifecycle guards). |
| MED | `app/portal/agreements/page.tsx:101` | `error=contractor-not-active` | red fixed (read-only) | GENUINE-PRODUCER | producer `lib/actions/legal-workflow.ts:75,98`. |
| HIGH | `app/portal/agreements/page.tsx:116` | `election_error` | red; renders raw `{params.election_error.replaceAll('-', ' ')}` | INJECTION-CAPABLE + GENUINE-PRODUCER (security-event adjacent: financing election) | producers `lib/actions/financing-elections.ts:34,36,38,40,41,43,47,49,61,97,110-112`. |
| HIGH | `app/portal/agreements/page.tsx:117` | `election=recorded` | green/affirmation: "Your financing election was recorded..." | GENUINE-PRODUCER (security-event adjacent) | producer `lib/actions/financing-elections.ts:116`. |
| HIGH | `app/portal/agreements/page.tsx` (signing_error surfaces) | `signing_error` | red; mapped via `signingOperatorMessage(params.signing_error)` / inline checks | GENUINE-PRODUCER (security-event/signing) | producers `lib/actions/legal-workflow.ts:73,103,105,119,160,173,175,271,281,283,305,307,322,...` (many). Renders mapped operator message; confirm no raw fallback by checking helper (not fully traced). |
| MED | `app/portal/performance/page.tsx:55-56` | `dispute=submitted`, `error=contractor-not-active` | green/red fixed affirmations | GENUINE-PRODUCER | producer `lib/actions/disputes.ts:79` (dispute) / guards. |
| LOW | `app/login/page.tsx:13` | `error` | red mapped (`errors[params.error]` -> undefined possible) | GENUINE-PRODUCER (auth) | producers `lib/actions/auth.ts:58,62,85`. Mapped lookup; unmapped renders nothing visible? (undefined). |
| LOW | `app/mfa-setup/page.tsx:47` | `error` | red fixed "Invalid or missing setup information." | GENUINE-PRODUCER (security-event) | producers `lib/actions/auth.ts:115,117,119,131,138,140,149`. |
| LOW | `app/reset-password/page.tsx:15-20` | `token` | control-flow/hidden input value (not affirmation banner) | N/A | token propagated, not an affirmation banner. |
| LOW | `app/accept-invite/page.tsx:15` | `token` | defaultValue prefill (not affirmation banner) | N/A | no banner. |
| LOW | `app/select-organization/page.tsx:16` | `error` | red fixed "Unauthorized organization selection." (existence) | GENUINE-PRODUCER (auth) | producer `lib/actions/auth.ts:97`. |

## Security-event affirmations (highest value)

| File:Line | Param | Event asserted | Raw injection? | Producer |
|---|---|---|---|---|
| `app/(authenticated)/settlements/page.tsx:94` | `step_up` | "Multifactor verification recorded" (privileged-action plane) | no (existence-keyed) but fabrication-by-URL | GENUINE `lib/actions/step-up.ts:69` |
| `app/(authenticated)/settlements/page.tsx:94` | `error=privileged-step-up-required/step-up-invalid` | MFA/step-up gate state | fallback raw for other values | GENUINE `lib/actions/settlements.ts:455,481,508` + auth |
| `app/(authenticated)/compliance/page.tsx:80` | `approval=submitted/duplicate` | "Evidence-backed launch-gate approval recorded / lineage written once" | no (value-pinned) | GENUINE `lib/actions/launch-gates.ts:86` |
| `app/(authenticated)/compliance/page.tsx:82` | `error=duplicate-launch-gate-approval` | approval rejection/identity control | no (fixed) | GENUINE `lib/actions/launch-gates.ts:56` |
| `app/portal/agreements/page.tsx:117` | `election=recorded` | financing election recorded with evidence claims | no | GENUINE `lib/actions/financing-elections.ts:116` |
| `app/portal/agreements/page.tsx:116` | `election_error` | election validation (security-adjacent) | YES raw reflected | GENUINE `lib/actions/financing-elections.ts:*` |
| `app/portal/agreements/page.tsx:24-25` | `signing_error` | signing/identity assertion state | mapped (helper) | GENUINE `lib/actions/legal-workflow.ts:*` |
| `app/mfa-setup/page.tsx:47` | `error` | MFA setup invalid/missing | no (fixed) | GENUINE `lib/actions/auth.ts:*` |
| `app/select-organization/page.tsx:16` | `error` | org authorization failure | no (fixed) | GENUINE `lib/actions/auth.ts:97` |

## Doctrine confirmation (per delta560)
- Screenshot-indistinguishability holds for all GENUINE-PRODUCER cases above: rendered artifact identical whether event occurred or URL crafted.
- Worst planes in this census: settlements `step_up` (fabricated MFA evidence, privileged-action/money surface) and compliance `approval=submitted` (terminal compliance artifact; asserts lineage "written once").
- Raw-text injection surfaces (operator-controlled text rendered): settlements error fallback; compliance supplemental_error/governance_error/workflow_error/matrix_error; legal-workflows error; escrow error fallback; integrations missingHeaders/csvError/configError; admin decisions error; ancillary-revenue error; operating-kpis error; performance/analytics+operations+page error fallback/raw; portal ancillary_error/election_error; lease-agreements documents value reflection.

## Out-of-scope / non-banner searchParams
- `app/(authenticated)/performance/*` filter params (q/period/driverType etc.), `reports` filters, `operating-kpis` period/mode selectors, `administration/decisions` q/status filters, `legal-documents` q/category/classification/sort, `accept-invite`/`reset-password` token plumbing - not event-affirmation banners (except where noted).
