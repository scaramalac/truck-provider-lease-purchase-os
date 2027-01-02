# Refusal-floor machinery census — 2027-01-01

Lane: `refusal-floor-machinery`  
Method: static byte-analysis only. No database, server, browser, test-run, or git operation was used. This file is the only file created by this lane.

## Temporal integrity warning — read before using the counts

While this census was being finalized, the shared working tree changed underneath the lane: several action files that had contained wave-repaired keyed redirects when read were overwritten with pre-conversion throw bytes at 2027-01-01 22:57 UTC. Examples of the post-overwrite bytes are `throw new Error('Scenario name is required')` at `lib/actions/financial-scenarios.ts:12`, `throw new Error('integer cents required')` at `lib/actions/equipment-group.ts:18`, `throw new Error('legal workflow not found')` at `lib/actions/legal-workflow.ts:39`, and throw-based countersignature gates at `lib/actions/legal-workflow.ts:379-380`; the lease-prepare classifier no longer carries the two converted keys in the post-overwrite bytes at `lib/actions/contracts.ts:408-426`.

Accordingly, the census below is a byte-verified census of the wave-repaired action/page byte slice actually read before that overwrite — the slice matching the task premise that wave-2A keyed emissions exist. It is **not** reproducible line-for-line against the post-overwrite working tree. This is a working-tree concurrency hazard, not a runtime product observation. If the parent evaluates the overwritten bytes as canonical, the emission-side premise itself changes (several keyed redirects become throws), so the counts must be recomputed rather than merely relabeled.

Post-overwrite control reading, included only to make the hazard operationally useful: against the bytes present at approximately 22:58 UTC, the exact-`error` defect count would be **3 partial holes and 0 severe full-machinery-absence surfaces** — `/integrations` (still missing enforcement flash/fallback consumption; `app/(authenticated)/integrations/page.tsx:35`), `/administration` (still missing `step-up-enrollment-missing`; `app/(authenticated)/administration/page.tsx:50-51` versus emission `lib/actions/step-up.ts:80`), and `/portal/agreements` (still branch-conditional enforcement placement; `app/portal/agreements/page.tsx:141-144`). The four full-absence findings below no longer have their cited keyed emissions in the post-overwrite bytes: scenario gates are throws at `lib/actions/financial-scenarios.ts:12`, `:22`, `:34`; equipment-financing gates are throws at `lib/actions/equipment-group.ts:18`, `:49`; screening gates are throws at `lib/actions/performance-operations.ts:167-172`; legal-workflow gates are throws at `lib/actions/legal-workflow.ts:39`, `:379-380`; and the lease-prepare classifier's post-overwrite keyset at `lib/actions/contracts.ts:408-426` is covered by the page map at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:82-100`. That control reading is a different census input, not the headline verdict below.

## Counting verdict

**9 distinct defect surfaces/kinematic holes remain.** Of these, **4 are severe full-machinery-absence surfaces** under this census's counting rule: the target page has zero consumption machinery for the exact `error` query parameter even though action bytes emit `?error=` keys to it. The other 5 are partial key-level or placement-conditional holes: the page has some error machinery, but at least one currently emitted key still renders nothing.

This count is a structural census count, not a exploit-probability ranking. Reachability is annotated per finding; direct-post and stale-row reachability are not treated as equivalent to ordinary-form reachability.

## Binding floor being measured

Verified machinery baseline: `REFUSAL_FALLBACK_COPY` is `The action was refused by a control. Nothing was written.` in `lib/refusal-narration.ts:9`; ordinary keyed resolution is keyed-copy-or-fallback at `lib/refusal-narration.ts:26-29`; uncovered-key resolution is fallback-or-null at `lib/refusal-narration.ts:35-39`. The only dedicated-interface keys suppressed by those resolvers are `privileged-step-up-required`, `step-up-invalid`, and `enforcement-notice-unavailable` (`lib/refusal-narration.ts:13-17`). `RefusalBanner` and `RefusalFallbackBanner` both return null when their resolver returns null (`components/refusal-banner.tsx:6-10`, `components/refusal-banner.tsx:17-21`). Therefore a surface using only those shared banners must still separately render the three dedicated keys when those keys can arrive.

## Emission-scan method and scope

Verified method:

1. Read/scanned every server-action module under `lib/actions/*.ts` for literal `?error=` / `&error=` redirects.
2. Manually added the dynamic constructors that a literal-only scan cannot resolve:
   - performance return-path construction in `lib/actions/performance-operations.ts:13-23` and malformed-form `redirect(errorPath)` at `lib/actions/performance-operations.ts:26-29`;
   - enforcement flash-or-fallback transport in `lib/actions/enforcement-errors.ts:57-80`, especially `flash=<uuid>` versus `error=enforcement-notice-unavailable` at `lib/actions/enforcement-errors.ts:77-78`;
   - step-up dynamic `returnPath`/`errorParam` transport in `lib/actions/step-up.ts:63-80` and invalid-code outcomes at `lib/actions/step-up.ts:88-95` and `lib/actions/step-up.ts:121-135`;
   - template-built legal-workflow and lease-prepare targets in `lib/actions/legal-workflow.ts:364-381` and `lib/actions/contracts.ts:431-462`.
3. Cross-referenced each resulting target surface against the bytes of its page under `app/(authenticated)` or `app/portal`.
4. Negative-consumption claims were checked by token scan for `params.error`, `query.error`, `errorMessages`, `RefusalBanner`, `RefusalFallbackBanner`, `errorKey`, `consumeEnforcementFlash`, `flashMessage`, and `params.flash` as appropriate, then confirmed against the cited page byte ranges. A negative scan is evidence of byte absence in this static census, not a runtime proof.

Scope exclusions: `/login`, `/mfa-setup`, and `/select-organization` emissions exist in `lib/actions/auth.ts:58-119` and `lib/actions/auth.ts:97`, but those pages are outside the assigned `app/(authenticated)`/`app/portal` surface scope. Separate param families such as `signing_error`, `ancillary_error`, `governance_error`, `workflow_error`, `csvError`, and `configError` are not themselves counted as exact-`error` emissions; they matter only where they explain adjacent machinery.

---

# Severe full-machinery-absence findings (4)

## F1 — `/performance/screening`: three emitted keys, zero error consumption

**Verdict: severe full absence; ordinary-form reachable.**

Verified emissions:

- malformed input redirects to `/performance/screening?error=invalid-qualification-status-input` at `lib/actions/performance-operations.ts:161-172`;
- insufficient authority for `legally_ineligible_to_operate` redirects to `legal-ineligibility-requires-compliance-authority` at `lib/actions/performance-operations.ts:173-175`;
- missing driver redirects to `performance-driver-not-found` at `lib/actions/performance-operations.ts:176-178`.

Verified consumption absence:

- the page signature has no `searchParams` at all: `app/(authenticated)/performance/screening/page.tsx:8`;
- the render begins at `app/(authenticated)/performance/screening/page.tsx:35-42` and the action form is wired at `app/(authenticated)/performance/screening/page.tsx:51-60`;
- the complete file is 77 lines, and the token scan found zero `params.error`, `query.error`, keyed-copy, or refusal-banner bytes.

Reachability evidence/inference:

- **Verified:** the form offers `legally_ineligible_to_operate` in its status select at `app/(authenticated)/performance/screening/page.tsx:55`.
- **Verified:** the action authority gate refuses that status unless the user has company-owner/executive-management/compliance role bytes at `lib/actions/performance-operations.ts:173-175`.
- **Inference:** a user can hold `performance.screening.review` without one of those three roles; in that ordinary configuration the authority refusal is UI-reachable. Even without that inference, direct posts reach the keyed redirect bytes.

## F2 — `/profitability`: three emitted keys, zero error consumption

**Verdict: severe full absence; one key ordinary-form reachable, two currently exported-action reachability only.**

Verified emissions:

- empty scenario name redirects to `/profitability?error=scenario-name-required` at `lib/actions/financial-scenarios.ts:10-14`;
- invalid row version redirects to `scenario-row-version-required` at `lib/actions/financial-scenarios.ts:22-24`;
- zero-row transition conflict redirects to `scenario-transition-conflict` at `lib/actions/financial-scenarios.ts:27-40`.

Verified consumption absence:

- the page signature is `export default async function Page()` with no `searchParams` at `app/(authenticated)/profitability/page.tsx:18`;
- the entire render is the header plus `<ProfitabilityDashboard ... />` at `app/(authenticated)/profitability/page.tsx:25`;
- the complete file is 26 lines, and the token scan found zero error-consumption bytes in page or dashboard.

Reachability evidence/inference:

- **Verified:** the scenario-name input is a controlled input but is not marked `required` at `components/finance/profitability-dashboard.tsx:431-435`; the save button invokes `saveFinancialScenarioAction` with that editable value at `components/finance/profitability-dashboard.tsx:437`.
- **Verified:** the dashboard only renders a success message at `components/finance/profitability-dashboard.tsx:442`.
- **Inference:** the operator can clear the scenario-name field and trigger `scenario-name-required` through the normal UI. In the wave-repaired byte slice, the row-version/conflict keys belonged to exported approve/archive/delete actions (`lib/actions/financial-scenarios.ts:44`, `:48`, `:52`) but no current app/component reference to those actions was found in the byte scan; their emissions still existed, while ordinary navigation reachability was weaker.

## F3 — `/equipment-financing`: `searchParams` accepted, but only success refs are consumed

**Verdict: severe full absence for exact `error`; direct-post/edge-path reachable.**

Verified emissions:

- non-integer optional cents input redirects to `/equipment-financing?error=cents-integer-required` at `lib/actions/equipment-group.ts:15-19`;
- missing session-token hash redirects to `authenticated-session-required` at `lib/actions/equipment-group.ts:48-49`.

Verified consumption absence:

- the page accepts and awaits `searchParams` at `app/(authenticated)/equipment-financing/page.tsx:17-18`;
- the only param reads in the data block are success refs `acquisition`, `delinquency`, `recovery`, and `creditLoss` at `app/(authenticated)/equipment-financing/page.tsx:38-45`;
- the header area renders only those four success messages at `app/(authenticated)/equipment-financing/page.tsx:90-98`;
- forms invoking the emitting action module are wired at `app/(authenticated)/equipment-financing/page.tsx:114-136`, `app/(authenticated)/equipment-financing/page.tsx:154-164`, `app/(authenticated)/equipment-financing/page.tsx:166-176`, and `app/(authenticated)/equipment-financing/page.tsx:178-180`;
- the complete file is 201 lines, and the token scan found zero `params.error` or refusal-banner bytes.

Reachability evidence/inference:

- **Verified:** the cents inputs are browser `type="number"` controls at `app/(authenticated)/equipment-financing/page.tsx:120-130`; optional cents fields are not `required` at `app/(authenticated)/equipment-financing/page.tsx:124-130`.
- **Inference:** ordinary browsers may block some non-integer input before submission, so `cents-integer-required` is most clearly direct-post reachable rather than certainly ordinary-form reachable. `authenticated-session-required` is an edge machinery path because normal authentication is already required before the action body. Neither caveat removes the target page's total absence of exact-`error` machinery.

## F4 — `/legal-workflows/[workflowId]`: countersignature `error` keys target a page that only consumes `signing_error`

**Verdict: severe full absence for exact `error`; stale/direct-post reachable.**

Verified emissions:

- `workflowPath` is `/legal-workflows/${rawWorkflowId}` for a UUID-shaped id at `lib/actions/legal-workflow.ts:362-365`;
- missing carrier recipient redirects to `${workflowPath}?error=countersignature-recipient-not-found` at `lib/actions/legal-workflow.ts:371-380`;
- signatory email mismatch redirects to `${workflowPath}?error=countersignature-signatory-mismatch` at `lib/actions/legal-workflow.ts:381`.

Verified consumption absence:

- the detail page declares `searchParams` only as `Promise<{ signing_error?: string }>` at `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:24`;
- it derives message/ARIA state only from `query.signing_error` at `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:26-29`;
- it renders only the signing-error banner and step-up form at `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:117-118`;
- the complete file is 224 lines, and the token scan found zero `query.error` or `params.error` consumption bytes.

Reachability evidence/inference:

- **Verified:** the countersignature form posts `signatureEnvelopeRecipientId` and `workflowInstanceId` at `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:154-160`.
- **Verified:** the page preselects `carrierRecipient` using the current session email at `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:142-145`.
- **Inference:** because of that preselection, `countersignature-signatory-mismatch` is not expected from an unmodified normal form; it is still emitted for a crafted/stale post. `countersignature-recipient-not-found` is stale/concurrent/direct-post reachable. The exact-`error` channel nevertheless has no consumption machinery at all.

---

# Partial key-level or placement-conditional holes (5)

## F5 — `/integrations`: enforcement flash and `enforcement-notice-unavailable` are both silent

**Verdict: partial surface, but control-plane severe. Ordinary machinery path reachable when database enforcement fires.**

Verified emissions:

- integration actions route database-enforcement failures through `redirectOnEnforcementError(..., '/integrations', ...)` at `lib/actions/integrations.ts:31-32`, `lib/actions/integrations.ts:50-52`, `lib/actions/integrations.ts:65-67`, and `lib/actions/integrations.ts:80-82`;
- the helper emits `flash=<uuid>` when flash recording succeeds and `error=enforcement-notice-unavailable` when it does not at `lib/actions/enforcement-errors.ts:63-78`.

Verified consumption absence:

- `/integrations` renders `RefusalFallbackBanner` plus step-up handling at `app/(authenticated)/integrations/page.tsx:35`;
- the complete page is 54 lines, and the token scan found zero `consumeEnforcementFlash`, `flashMessage`, `params.flash`, or exact `enforcement-notice-unavailable` bytes;
- `RefusalFallbackBanner` cannot rescue this key: `enforcement-notice-unavailable` is a dedicated-interface key at `lib/refusal-narration.ts:13-17`, and `uncoveredRefusalCopy` returns null for dedicated keys at `lib/refusal-narration.ts:35-38`.

Consequence:

- **Verified fact:** both branches of the enforcement transport render nothing on `/integrations`: successful flash transport is unread, and fallback `?error=enforcement-notice-unavailable` is suppressed by the shared resolver with no exact replacement.
- **Inference:** because the ordinary path is flash transport when the controlled insert succeeds, this is broader than a rare fault-only fallback gap.

## F6 — `/legal-workflows`: `legal-workflow-not-found` is outside the exact enforcement/flash handling

**Verdict: partial key-level hole. Mostly stale/direct-post reachable.**

Verified emissions:

- three independent missing-workflow gates redirect to `/legal-workflows?error=legal-workflow-not-found` at `lib/actions/legal-workflow.ts:30-39`, `lib/actions/legal-workflow.ts:209-217`, and `lib/actions/legal-workflow.ts:500-502`.

Verified consumption texture:

- the page consumes flash with surface binding at `app/(authenticated)/legal-workflows/page.tsx:27-30`;
- the only exact `error` rendering is `enforcement-notice-unavailable`, with flash rendering beside it, at `app/(authenticated)/legal-workflows/page.tsx:92`;
- there is no keyed copy for `legal-workflow-not-found` and no structural fallback elsewhere in the cited render.

Reachability evidence/inference:

- **Verified:** the forms carry existing workflow ids when rendered, e.g. `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:131-140` and `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:176-188`.
- **Inference:** the not-found key is primarily stale-row, cross-organization, or crafted-post reachable; no deletion path was byte-verified in this lane. The emitted key is still current action byte reality and renders nothing.

## F7 — `/lease-agreements/[contractId]/prepare`: two whitelisted emission keys are absent from the page map and there is no fallback

**Verdict: partial key-level hole. Operator-correctable by design; ordinary reachability depends on transaction/data state.**

Verified emissions:

- `contractPrepareErrorKey` explicitly maps internal validation messages to `program-option-not-linked` and `invalid-equipment-selection` at `lib/actions/contracts.ts:408-410`;
- the underlying pre-write gates throw those exact internal messages at `lib/actions/contracts.ts:66-76`;
- save and generation failures redirect those mapped keys to `/lease-agreements/${contractInstanceId}/prepare?error=...` at `lib/actions/contracts.ts:431-445` and `lib/actions/contracts.ts:449-462`.

Verified consumption texture:

- the page's `errorMessages` map at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:82-99` contains neither `program-option-not-linked` nor `invalid-equipment-selection`;
- lookup is `errorMessages[query.error] ?? null` at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:100`;
- the only render is conditional on that nullable message at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:108-109`.

Reachability evidence/inference:

- **Verified:** tractor/trailer selects are required and populated from non-disposed inventory at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:45-47` and `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:151-152`.
- **Inference:** ordinary reachability is data-state dependent (for example an unlinked legacy draft or stale/unavailable equipment selection), but the wave-repaired classifier itself mapped both gates to specific operator-correctable keys rather than treating them as impossible invariant crashes.

## F8 — `/administration`: `step-up-enrollment-missing` returns to a page with no fallback copy

**Verdict: partial key-level hole. Ordinary-ceremony reachable for an unenrolled privileged operator.**

Verified emissions:

- administrative actions emit `privileged-step-up-required` to `/administration` at `lib/actions/admin-users.ts:98-108`, `lib/actions/admin-users.ts:140-151`, and `lib/actions/admin-users.ts:161-172`;
- the step-up ceremony emits `step-up-enrollment-missing` back to the form-carried return path at `lib/actions/step-up.ts:63-80`;
- invalid/throttled/ceremony-refused outcomes emit `step-up-invalid` at `lib/actions/step-up.ts:85-95` and `lib/actions/step-up.ts:121-130`.

Verified consumption texture:

- `/administration` renders `StepUpForm` only for `privileged-step-up-required` or `step-up-invalid` at `app/(authenticated)/administration/page.tsx:50`;
- the only adjacent query rendering is the success message at `app/(authenticated)/administration/page.tsx:51`;
- there is no keyed copy or structural fallback on the page for `step-up-enrollment-missing`.

Important resolver fact:

- `step-up-enrollment-missing` is **not** in the dedicated-interface set at `lib/refusal-narration.ts:13-17`; therefore resolver-backed pages would render occurrence-honest fallback for it. `/administration` simply lacks that resolver-backed machinery.

Reachability evidence/inference:

- **Verified:** administration rows expose revoke/assign forms at `app/(authenticated)/administration/page.tsx:66-75`.
- **Inference:** a user permitted into users administration but lacking confirmed MFA enrollment can reach the enrollment-missing branch by attempting the ceremony. This is not merely crafted-post reachability.

## F9 — `/portal/agreements`: enforcement notice rendering is inside the workflow-exists branch

**Verdict: placement-conditional hole. Contractor-facing; reachable when ancillary enforcement fires before any legal workflow row exists.**

Verified emission path:

- portal-home optional-service election forms invoke `electOptionalServiceAction` at `app/portal/page.tsx:195-201`;
- that action routes enforcement failures to `/portal/agreements` at `lib/actions/ancillary.ts:515-518`;
- the enforcement helper emits either `flash=<uuid>` or `error=enforcement-notice-unavailable` at `lib/actions/enforcement-errors.ts:77-78`.

Verified conditional consumption:

- `/portal/agreements` does consume the flash server-side at `app/portal/agreements/page.tsx:53`;
- `contractor-not-active` exact copy is outside the workflow conditional at `app/portal/agreements/page.tsx:141`;
- the workflow ternary begins at `app/portal/agreements/page.tsx:143`; enforcement fallback copy and `flashMessage` rendering are inside the `data.workflow`-exists branch at `app/portal/agreements/page.tsx:144`;
- when `data.workflow` is null, only the “No legal workflow” card in the alternate branch renders at `app/portal/agreements/page.tsx:143`.

Consequence:

- **Verified fact:** the bytes exist for enforcement copy, but their placement makes them conditional on an unrelated workflow row. With no workflow row, both flash and `error=enforcement-notice-unavailable` render nothing.
- **Inference:** the state combination is plausible because optional services are offered on portal home independently of the legal-workflow query; no byte in the cited portal-home form wiring requires a workflow row. This is reachability inference, not runtime proof.

---

# Complete exact-`error` target-surface cross-reference

| Target surface | Emission evidence | Consumption texture | Census result |
|---|---|---|---|
| `/administration` | step-up-required at `lib/actions/admin-users.ts:107`, `:150`, `:171`; dynamic enrollment/invalid at `lib/actions/step-up.ts:70-95` | only step-up interface for two keys at `app/(authenticated)/administration/page.tsx:50-51` | **hole: enrollment-missing silent (F8)** |
| `/administration/decisions` | direct/dynamic keys at `lib/actions/decisions.ts:13-15` and `lib/actions/decisions.ts:46` | whitelist branch plus nonwhitelist outcome-uncertain fallback at `app/(authenticated)/administration/decisions/page.tsx:76-77` | covered structurally |
| `/ancillary-revenue` | generative/direct keys at `lib/actions/ancillary.ts:24-42`; enforcement targets at `lib/actions/ancillary.ts:116`, `:248`, `:300`, `:361`, `:432`, `:610`, `:717`, `:782`, `:869` | exact enforcement+flash plus keyed/regex/outcome-uncertain catch-all in one render line at `app/(authenticated)/ancillary-revenue/page.tsx:226` | covered structurally |
| `/compliance` | launch-gate keys at `lib/actions/launch-gates.ts:25-40` and duplicate at `lib/actions/launch-gates.ts:52-56` | `RefusalFallbackBanner` plus keyed inline copy at `app/(authenticated)/compliance/page.tsx:211` | covered structurally |
| `/contractors` | lifecycle/master-data emissions including `lib/actions/lifecycle.ts:22-35` and application/compliance families later in that file | truthy error chain ending in outcome-uncertain fallback at `app/(authenticated)/contractors/page.tsx:63` | covered structurally |
| `/equipment` | assignment/lifecycle emissions at `lib/actions/master-data.ts:73-101` plus equipment-event family | keyed copy with fallback at `app/(authenticated)/equipment/page.tsx:18-26` and render at `app/(authenticated)/equipment/page.tsx:58` | covered structurally |
| `/equipment-financing` | `lib/actions/equipment-group.ts:15-19`, `:48-49` | accepts params but consumes only success refs at `app/(authenticated)/equipment-financing/page.tsx:38-45`, success-only render at `:97` | **severe full absence (F3)** |
| `/escrow-reserves` | dense exact/generative emissions beginning `lib/actions/escrow.ts:20-64`; step-up and enforcement call sites including `lib/actions/escrow.ts:163`, `:232`, `:317`, `:443`, `:529`, `:603`, `:660` | `RefusalBanner`, step-up interface, exact enforcement copy, and flash copy all in `app/(authenticated)/escrow-reserves/page.tsx:150` | covered structurally |
| `/integrations` | step-up at `lib/actions/integrations.ts:31`, `:51`, `:66`, `:81`; enforcement helper targets at `:32`, `:52`, `:67`, `:82` | ordinary `RefusalFallbackBanner` + step-up at `app/(authenticated)/integrations/page.tsx:35`; no flash/exact enforcement bytes in 54-line file | **hole: enforcement transport silent (F5)** |
| `/lease-agreements` | direct missing/invalid emissions at `lib/actions/contracts.ts:382-404` and `:433`, `:451` | `RefusalFallbackBanner` with empty covered set at `app/(authenticated)/lease-agreements/page.tsx:39` | covered structurally |
| `/lease-agreements/[contractId]/prepare` | mapped keys at `lib/actions/contracts.ts:408-428`; redirects at `:445`, `:462` | closed map + `?? null` at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:82-100`; render at `:109` | **hole: two mapped keys silent (F7)** |
| `/legal-documents` | upload keys at `lib/actions/documents.ts:34-47`, conflict at `:71`, `:102` | `RefusalFallbackBanner` plus exact conflict copy at `app/(authenticated)/legal-documents/page.tsx:45` | covered structurally |
| `/legal-workflows` | `legal-workflow-not-found` at `lib/actions/legal-workflow.ts:39`, `:217`, `:502`; enforcement targets at `:193`, `:498` | exact enforcement+flash only at `app/(authenticated)/legal-workflows/page.tsx:92` | **hole: workflow-not-found silent (F6)** |
| `/legal-workflows/[workflowId]` | countersignature keys at `lib/actions/legal-workflow.ts:362-381` | exact `error` never consumed; only `signing_error` machinery at `app/(authenticated)/legal-workflows/[workflowId]/page.tsx:24-29` and `:117-118` | **severe full absence for `error` (F4)** |
| `/operating-kpis` | keys at `lib/actions/governance.ts:29-34` and `:51-54` | map plus fallback at `app/(authenticated)/operating-kpis/page.tsx:62-76` | covered structurally |
| `/ownership-progress` | dense payment/schedule/title keys in `lib/actions/lifecycle.ts:276-280`, `:346-399`, `:431-459`, and privileged-step-up at `:495` | `RefusalBanner` at `app/(authenticated)/ownership-progress/page.tsx:65` plus step-up interface at `:66` | covered structurally |
| `/performance` | coaching/dispute/policy keys across `lib/actions/performance.ts:43-58`, `:82-89`, `:140-152`, `:161-180`, `:260-309` | truthy keyed-copy-or-generic fallback at `app/(authenticated)/performance/page.tsx:270` | covered structurally |
| `/performance/analytics` | alert keys at `lib/actions/performance-analytics.ts:20-60` | keyed copy plus fallback at `app/(authenticated)/performance/analytics/page.tsx:30-34` and render at `:89` | covered structurally |
| `/performance/operations` | dynamic constructor at `lib/actions/performance-operations.ts:13-29`; fixed hidden return paths at `app/(authenticated)/performance/operations/page.tsx:93`, `:107`, `:121`, `:135`, `:150` | truthy catch-all at `app/(authenticated)/performance/operations/page.tsx:166` | covered structurally, though copy exposes hyphenated key material |
| `/performance/screening` | three keys at `lib/actions/performance-operations.ts:161-178` | no `searchParams` and no error bytes at `app/(authenticated)/performance/screening/page.tsx:8-77` | **severe full absence (F1)** |
| `/portal` | `contractor-not-active` at `lib/actions/ancillary.ts:454` and `lib/actions/lifecycle.ts:502-506` | exact inactive copy and separate ancillary fallback in `app/portal/page.tsx:143` | current exact keyspace covered; no general `params.error` fallback, so future-key drift would be silent |
| `/portal/agreements` | inactive-contractor keys at `lib/actions/legal-workflow.ts:77`, `:105`, `:319`, `:343`, `:440`; enforcement target at `lib/actions/ancillary.ts:517` | inactive copy outside branch at `app/portal/agreements/page.tsx:141`; enforcement/flash inside workflow branch at `:143-144` | **conditional hole (F9)** |
| `/portal/performance` | inactive/dispute-reference keys at `lib/actions/performance.ts:105-116` | `RefusalFallbackBanner` plus exact inactive copy at `app/portal/performance/page.tsx:62` | covered structurally |
| `/profitability` | scenario keys at `lib/actions/financial-scenarios.ts:13`, `:23`, `:39` | no `searchParams`; render is header+dashboard only at `app/(authenticated)/profitability/page.tsx:18-25` | **severe full absence (F2)** |
| `/settlements` | dense keys across `lib/actions/settlements.ts:23-1920`; enforcement targets including `:67`, `:449`, `:521`, `:547`, `:574`, `:1201`, `:1740`, `:1744`, `:1801`, `:1900`, `:1924` | `RefusalBanner`, step-up interface, exact enforcement copy, and flash copy all in `app/(authenticated)/settlements/page.tsx:217` | covered structurally |

## Final verdict

The wave-2A repairs did cover most high-key-volume surfaces with a resolver-backed or truthy structural fallback. The remaining floor is nevertheless real and byte-verified. The worst structural residue is concentrated in four exact-`error`-blind pages — `/performance/screening`, `/profitability`, `/equipment-financing`, and `/legal-workflows/[workflowId]` — plus a control-plane regression class on `/integrations`, where the enforcement transport itself is unread in both its flash and error-fallback branches. Four additional partial/conditional holes (`/legal-workflows`, lease-prepare, `/administration`, `/portal/agreements`) show that closed-map consumption and branch placement remain drift-prone even where some error machinery exists. The repair floor should therefore be constructional rather than copy-only: every exact-`error` target needs either resolver-backed fallback at top level or an explicit dedicated interface for every dedicated key, independent of workflow data existence.
