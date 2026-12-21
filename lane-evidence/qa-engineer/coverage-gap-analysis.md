# QA Engineer coverage-gap analysis — baseline

- Lane: `qa-engineer`
- Mission item: Item 1, mechanical coverage-gap analysis only; no production tests were added.
- Branch inspected: `devin/phase11-ancillary-election-consent`; source/test inventory was performed at `64b48d3`, and later fast-forward integration-branch commits available before this evidence commit changed only `lane-evidence/` files.
- Analysis timestamp: `2026-12-16T05:38:58Z`
- Synthetic-data boundary: this analysis only inspects synthetic/test code and committed source. It does not authorize or use production data, production credentials, vendor-specific identifiers, or external write-back.

## 1. Methodology and hard caveats

Artifacts produced in this directory:

| Artifact | Purpose |
|---|---|
| `coverage_inventory.py` / `coverage-inventory.json` | Static local-import inventory for `lib/`, `app/`, unit, contract, and e2e entrypoints. |
| `route_coverage.cjs` / `route-coverage.json` | Applies the repo-native route-inventory/coverage classification to actual `app/` routes and Playwright specs. |
| `vacuity_scan.cjs` / `vacuity-scan.json` | TypeScript-AST triage for lexically weak test bodies (`not.toThrow`, `toBeTruthy`, `toBeDefined`, trivial count assertions, positive-control names without lexical negative evidence). |

Important caveats:

1. **Static import coverage is not behavioral coverage.** A direct import proves only that a test entrypoint imports a module. Transitive closure proves dependency reachability only. Neither proves line, branch, error-path, or exact-value coverage.
2. **Playwright dynamic navigation required manual adjudication.** Several specs navigate through links or fetch `href` values rather than literal `page.goto('/route')`. The mechanical route inventory therefore has known false negatives. Those false negatives are adjudicated below rather than copied blindly.
3. **There is no runtime coverage denominator.** `@vitest/coverage-v8` is not installed, so there is no trustworthy statement/branch percentage. Counts in this report are mechanical coverage-presence counts, not percentages of behavior executed.
4. **No production validation suite was run for this analysis.** This is a read/static-analysis baseline. `route_coverage.cjs` and `vacuity_scan.cjs` were executed successfully; both JSON artifacts parse.
5. **Server actions can be exercised without being imported by a test.** A Playwright form submission can execute a server action even when the action module has zero static test imports. The risk ranking therefore distinguishes "no direct unit coverage" from "no behavioral evidence at all."

## 2. Test-surface inventory

### 2.1 Counts

| Surface | Count | Notes |
|---|---:|---|
| `tests/unit/**/*.test.ts` | 119 | The ordinary Vitest suite includes substantial DB-backed integration testing. |
| `tests/contracts/**/*.test.ts` | 1 | `auth-cut-conformance.test.ts`; appears tied to the separate cut-auth harness rather than ordinary `npm test`. |
| `tests/e2e/**/*.spec.ts` | 21 | Playwright, port 3100, DB-fixture-backed synthetic workflows. |
| `tests/integration/` | 0 / absent | There is no separate integration-test directory. Integration-like tests are interleaved in `tests/unit`. |
| `lib/**/*.ts` | 114 | Static inventory scope. |
| `app/**/page.tsx` + `app/**/route.ts` | 64 | 47 pages and 17 API routes by the route inventory. |

Heuristic classification of the 119 unit files:

- 73 contain DB-integration-style helpers (`systemDb`, `withDbContext`, `migrationFixtureDb`, actor DB helpers).
- 47 contain static/source-text inspection (`readFileSync`).
- 27 have both characteristics.
- 26 have neither characteristic by this simple lexical heuristic.

Consequence: integration coverage exists, but it is not architecturally separated or labeled. The phrase "unit suite" overstates how isolated it is; conversely, many files named unit tests already hit PostgreSQL-backed controls.

### 2.2 `lib/` direct-import coverage summary

Of 114 `lib/**/*.ts` modules:

- 20 have no direct unit/contract import.
- 10 of those 20 also have no unit/contract transitive dependency closure at all.
- Transitive closure does **not** mean behavior is pinned; it is only a weaker signal than direct coverage.

Modules with **no direct unit/contract import and no unit/contract dependency closure**:

```text
lib/actions/decisions.ts
lib/actions/equipment-group.ts
lib/actions/financial-scenarios.ts
lib/actions/integrations.ts
lib/actions/legal-documents.ts
lib/actions/performance-analytics.ts
lib/actions/performance-operations.ts
lib/export-evidence.ts
lib/finance/catalog-scenario.ts
lib/uuid.ts
```

Modules with **no direct unit/contract import but some transitive unit/contract closure**:

| Module | Transitive unit/contract count | Interpretation |
|---|---:|---|
| `lib/migration-identity.ts` | 63 | Broad infrastructure dependency. |
| `lib/auth/guard.ts` | 26 | High fan-in authorization dependency; indirect exercise exists, but direct branch matrices are absent. |
| `lib/lifecycle/purchase-payment-allocation.ts` | 16 | Financially critical allocator; indirect workflow coverage exists, direct boundary matrix absent. |
| `lib/pdf-fonts.ts` | 15 | PDF rendering dependency. |
| `lib/validation-guards.ts` | 14 | Validation dependency. |
| `lib/legal-workflow/fact-derivation.ts` | 13 | Legal fact derivation is downstream-tested but not directly pinned. |
| `lib/ancillary/terms.ts` | 11 | Executed through fixtures/actions but exact canonical payload/hash behavior is not pinned. |
| `lib/legal-document-access.ts` | 9 | Artifact-access helper reached indirectly. |
| `lib/legal-workflow/envelope-status.ts` | 9 | Mostly constants/status mapping. |
| `lib/contractor-write-gate.ts` | 8 | Portal write-gating dependency. |

### 2.3 Existing strong coverage that should not be duplicated blindly

The canonical settlement/escrow/finance engines are **not** wholly uncovered:

- `tests/unit/financial-engine.test.ts` pins exact profitability baselines, fleet-mix values, invalid fleet sizes, sensitivity behavior, break-even behavior, and dormant Indiana relocation behavior.
- `tests/unit/settlement-escrow.test.ts` pins exact settlement arithmetic, documented deduction rejection, negative-settlement review handling, escrow interest, duplicate deduction rejection, and append-only balance evidence.
- `tests/unit/financial-assurance-golden.test.ts` independently reconciles stored golden vectors for settlement arithmetic, escrow daily principal/interest, and equipment-financing allocation.
- `lib/actions/settlements.ts` has 8 direct unit-importing tests; `lib/actions/escrow.ts` has 6; `lib/settlements.ts` and `lib/escrow.ts` also have direct and transitive coverage.

The largest financial risk is therefore concentrated in **workflow orchestration, allocation branch matrices, export evidence, and transformation glue**, not in the canonical pure calculation engines.

### 2.4 App-route inventory and adjudication

Mechanical route-inventory summary:

| Metric | Count |
|---|---:|
| Total routes | 64 |
| Page routes | 47 |
| API routes | 17 |
| Routes with mechanical direct-e2e evidence | 55 |
| Page routes in responsive matrix | 23 |
| Page routes in mobile viewport evidence | 15 |
| Page routes in accessibility scans | 22 |
| Routes with error-path evidence | 28 |
| Routes with at least one coverage-dimension gap | 49 |

Mechanical direct-e2e gaps, with manual adjudication:

| Route | Mechanical result | Manual adjudication |
|---|---|---|
| `/performance/snapshots/[snapshotId]` | No literal direct e2e hit | **False negative for basic page coverage.** `tests/e2e/performance-intelligence.spec.ts:77-84` clicks the dynamic `Open` link and extracts the snapshot id. Residual gaps: invalid/not-found path, responsive/mobile/axe detail-page evidence. |
| `/api/finance/general-ledger.csv` | No direct e2e evidence | **Confirmed gap.** No direct unit import or test text reference was found. |
| `/api/legal-documents/template/[templateId]/redline` | No literal direct e2e evidence | **Partial false negative.** `tests/e2e/legal-documents.spec.ts:82-87` fetches the dynamic redline href and asserts only 200/cache-control. Missing byte/content, format, authorization, 404, and path-safety behavior tests. |
| `/api/legal-documents/version/[versionId]/docx` | No literal direct e2e evidence | **Partial false negative.** `tests/e2e/legal-documents.spec.ts:76-81` fetches the dynamic DOCX href and asserts only 200/cache-control. Missing exact bytes/content type/filename/404/authorization tests. |
| `/api/legal-documents/version/[versionId]/pdf` | No direct e2e evidence | **Confirmed route-level gap.** No direct unit import and no e2e fetch of the PDF artifact route was found. PDF bytes are validated elsewhere in package tests, but not this access route. |
| `/api/webhooks/signature/[provider]/[organizationId]` | No e2e evidence | **Not a direct-test gap.** The route is directly imported and invoked by `tests/unit/signature-webhook-hardening.test.ts` (for example lines 85, 141, 189, 217, 257, 317). Residual gap is end-to-end HTTP workflow evidence, not basic behavior coverage. |
| `/forbidden` | No literal direct e2e hit | **False negative for basic reachability.** `tests/e2e/auth-shell.spec.ts:302-303` navigates to `/administration` and waits for `/forbidden`. Residual gaps: direct content/accessibility assertions. |
| `/` | No direct e2e hit | **Confirmed low-risk gap.** No direct root-navigation test found. The page is a session/role redirector (`app/page.tsx:4-8`). |
| `/select-organization` | No direct e2e hit | **Confirmed gap.** No direct e2e evidence found for membership rendering, unauthorized selection error, empty membership state, or successful selection. |

## 3. Top 10 financial/legal paths with unpinned behavior

Ranking rule: financial computation/orchestration first, then legal/signature lifecycle, then supporting artifact/evidence paths. "Uncovered" here means no direct unit/contract test of the module/route or a material branch/error matrix remains unpinned even if a happy-path e2e or indirect workflow reaches it. Each entry was verified by reading the implementation.

### 1. `lib/lifecycle/purchase-payment-allocation.ts` — direct-payment waterfall and reversal boundaries

**Coverage state:** zero direct unit/contract imports; 16 transitive unit-test closures. Existing workflow tests cover valuable due-order, conflict, idempotency, and some reversal behavior, but they do not isolate the allocator's complete boundary matrix.

**Mechanically unpinned behaviors:**

- Installment rows are locked and ordered `for update` in `loadPurchaseInstallmentState` (`lib/lifecycle/purchase-payment-allocation.ts:62-79`); reversal applications are netted with opposite signs (`:87-99`). There is no direct test matrix proving mixed payment/reversal netting by component.
- Installment status transitions preserve `void`/`waived_approved`, become `paid` only at full scheduled amount, `partially_paid` above zero, and otherwise restore `deferred`/`scheduled` (`:114-119`). Boundary values exactly 0, exactly scheduled, and over-scheduled are not directly pinned.
- `insertApplication` rejects negative or over-scheduled net applications and mismatched component sums (`:153-161`), records in-house financing accrual/reversal rows only when principal is positive (`:168-177`), and updates installment status (`:179-188`). These failure and accrual branches need exact row/status assertions.
- `consumeExactScheduledInstallments` enforces nonempty input, no duplicate installment, schedule ownership, strictly increasing due order, no prior consumption, and exact principal/financing/fee equality (`:199-220`). Indirect tests hit some paths, but the complete exact-error matrix is not pinned at the allocator boundary.
- `allocateDirectPaymentToInstallments` implements the exact waterfall principal → financing charge → fee (`:250-263`), rejects any payment amount that cannot fit exact installment components (`:263`), and rejects overpayment beyond remaining obligation (`:282`). Partial-payment boundary cases are the highest-value missing financial tests.
- `reversePurchasePaymentApplications` requires original applications (`:295-309`), validates installment ownership (`:310-312`), and conditionally restores `scheduled`/`deferred` only when reversal returns net amount to zero (`:313-328`). Exact status restoration versus recalculation is not isolated.

**Recommended Item 2 test shape:** DB-backed allocator tests with synthetic installment components chosen to hit partial/exact/overpayment boundaries, mixed reversal netting, each reject branch, and exact installment/accrual rows.

### 2. `/api/finance/general-ledger.csv` + `lib/export-evidence.ts` — financial export evidence and CSV orchestration

**Coverage state:** no direct unit test, no direct e2e evidence, no text references for the route or `lib/export-evidence.ts`. `lib/export-governance.ts` and `lib/finance/exporters.ts` have direct tests, but the route orchestration and evidence-writing helper do not.

**Mechanically unpinned behaviors:**

- The route requires `reports.export_scoped` and runs the organization-scoped journal query (`app/api/finance/general-ledger.csv/route.ts:8-22`). Cross-tenant exclusion, permission denial, and empty-ledger behavior are unpinned.
- Row ordering is `entry_date desc, created_at desc, line created_at` and capped at 5000 (`:19-21`); exact ordering/cap behavior is unpinned.
- CSV header/order/escaping and trailing newline construction are unpinned at the route integration boundary (`:23-25`), even though low-level CSV escaping is tested elsewhere.
- Controlled-export rejection returns before evidence recording (`:26-28`); the fail-closed no-evidence-on-rejection property is unpinned.
- `recordExportEvidence` is expected only after guard acceptance (`:28-30`). Its audit action shape `${artifact}.${format}_exported`, `controlled_export` entity type, metadata fallback object hash, exact-byte artifact hash, and `contentFingerprinted` boolean are unpinned (`lib/export-evidence.ts:22-43`).
- `exportPurpose` control-character stripping, whitespace collapsing, 120-character truncation, empty fallback, and non-string coercion are unpinned (`lib/export-evidence.ts:4-7`).
- Exact response headers `text/csv`, attachment filename, `private,no-store`, and `nosniff` are unpinned (`app/api/finance/general-ledger.csv/route.ts:31`).

**Recommended Item 2 test shape:** invoke the route handler directly with a seeded synthetic journal, assert exact CSV bytes/headers, evidence audit row/hash/purpose, rejection behavior, and cross-tenant isolation.

### 3. `lib/actions/equipment-group.ts` — acquisition capitalization, delinquency, recovery, and credit-loss orchestration

**Coverage state:** zero direct or transitive unit/contract closure. `tests/e2e/lifecycle.spec.ts:191-207` performs one happy-path acquisition submission and checks visible success/table headings, but it does not assert exact cents, inserted rows, journal lines, validation failures, or audit rows. No e2e evidence was found for delinquency, recovery, or credit-loss actions.

**Mechanically unpinned behaviors:**

- Acquisition zod validation, UUID optional behavior, date regexes, cents integer/lower/upper bounds, and optional component fallback-to-zero behavior (`lib/actions/equipment-group.ts:22-49`).
- Landed-cost summation across purchase price plus seven cost components (`:38-47`); exact overflow/boundary behavior is unpinned.
- Market-valuation insert, acquisition insert, optional equipment-unit update, and exact persisted cents/status fields (`:50-61`).
- Balanced capitalization journal debit `1300` / credit `1000`, source reference, memo, and audit action `equipment_group.acquisition_recorded` (`:62-74`).
- Acquisition redirect success branch (`:76`) and all validation failure branches.
- Delinquency event enum/date/amount/day bounds and derived status: `cured` for cured/reinstated, `defaulted` for default, otherwise `open` (`:79-99`).
- Recovery event enum, required fields, forced `open` status, forced `counsel_review_required`, audit action, and redirect (`:102-124`).
- Credit-loss probability/loss-given-default 0-100 bounds, methodology length, forced `accounting_review_required`, audit action, and redirect (`:128-148`).

**Recommended Item 2 test shape:** direct server-action tests with mocked/session-managed permission context and DB verification of exact cents, journal rows, statuses, audit actions, validation errors, and redirects.

### 4. `lib/actions/financial-scenarios.ts` — scenario save/approval/archive/delete lifecycle

**Coverage state:** zero direct or transitive unit/contract closure. Lower-level validation/store tests exist in `tests/unit/financial-scenarios.test.ts`; `tests/e2e/profitability.spec.ts:76-82` covers one happy-path UI save. Approval/archive/delete transitions and exact audit/error behavior are not covered.

**Mechanically unpinned behaviors:**

- `finance.scenario.create` permission enforcement, name trim/120-character slice/empty rejection, payload validation ordering, and exact audit action/reference/hash (`lib/actions/financial-scenarios.ts:9-18`).
- Permission-to-status mapping for approve/archive/delete (`:21-24`).
- SQL updates only rows whose current status is not `deleted`; approve-only `approved_by`/`approved_at` mutation (`:26-30`).
- `scenario not found` branch when the update returns no row (`:31`).
- Exact `financial_scenario_events` insertion payload and event type (`:32`).
- Exact audit action `finance.scenario_${eventType}` and after-hash (`:35`).
- Public wrapper wiring for approve/archive/delete (`:39-49`).

**Recommended Item 2 test shape:** direct action tests for each permission/status transition, already-deleted row, missing row, exact event/audit rows, and name normalization/validation ordering.

### 5. `lib/finance/catalog-scenario.ts` — ancillary catalog → profitability scenario transformation

**Coverage state:** zero direct and zero transitive unit/contract closure. The profitability page calls the conversion (`app/(authenticated)/profitability/page.tsx:20-25`) and the e2e dashboard observes the resulting happy-path UI, including an IFTA default value, but edge transformations are unpinned.

**Mechanically unpinned behaviors:**

- Responsible-entity normalization precedence and fallback: `truck provider`, `equipment group`, `gfs`, arbitrary normalized names, empty fallback (`lib/finance/catalog-scenario.ts:27-33`).
- Event-count mapping: oversize permits fixed 120, annual 1, quarterly 4, monthly 12, weekly 52, all other frequencies 12 (`:37-38`).
- Category default participation: compliance 100, rental 20, maintenance 60, other 35 (`:39`).
- Explicit `participation_rate_percent` conversion. Because line 46 uses `Number(...) || defaultParticipation`, an explicit zero is mechanically indistinguishable from missing/non-numeric input and falls back to the category default; no test pins whether that is intentional.
- Null/zero numeric conversions for contractor price, actual cost, government fee, premium reimbursement, administration fee, compensation, referral compensation, incremental cost, and discount credit (`:48-59`).
- `percentage_markup` versus `percentage_markup_percent` precedence (`:54`).
- Legal approval status whitelist/default `pending` (`:40,61`).
- `alreadyIncludedInLegacyModel` exact prefix/service-key list (`:64`).
- `enabled: true` unconditional behavior (`:63`).

**Recommended Item 2 test shape:** pure unit tests with exact input rows and exact output objects, including explicit zero, unknown entity/frequency/category, invalid legal status, markup precedence, and legacy key boundaries.

### 6. `lib/legal-workflow/fact-derivation.ts` — authoritative legal fact derivation/provenance

**Coverage state:** zero direct unit/contract imports; 13 transitive unit closures and indirect workflow execution. The direct behavior is materially under-pinned: `tests/unit/legal-workflow-persistence.test.ts:108-119` asserts only nonzero provenance count and a tautological missing-count comparison, not exact facts or provenance.

**Mechanically unpinned behaviors:**

- Contractor entity classification from the latest application, including individual/sole regex, business fallback, and missing-source behavior (`lib/legal-workflow/fact-derivation.ts:52-59`).
- Active driver count → single/multi-driver derivation and the `.catch` behavior that treats query failure as count zero (`:61-66`).
- Latest-contract selection, approved program-code whitelist, and missing program source (`:68-83`).
- Transaction-type mapping for accelerated lease purchase, walkaway lease, other transaction types, and absent payload (`:85-104`).
- Financing-provider mapping to Equipment Group versus third-party ownership structures and missing-source behavior (`:106-111`).
- Escrow/reserve election booleans only when the snapshot object exists; false values and missing-source behavior are unpinned (`:113-119`).
- Jurisdiction normalization for Illinois/Indiana/other and precedence of `jurisdiction` versus `governingLaw` (`:25-30`, `:121-125`).
- Optional service derivation restricted to pending/active affirmative elections and sorted by service key (`:128-136`).
- Lifecycle-event normalization, aliases, unmapped-event dropping, deduplication, and ordering (`:32-43`, `:138-144`).
- Exact provenance tuples (`fact`, `value`, `sourceTable`, `sourceId`, `sourceTimestamp`, `derivation`) and exact `missingSources` contents (`:21-23`, `:46-50`, `:146`).

**Recommended Item 2 test shape:** DB-backed direct derivation tests with controlled synthetic application/contract/payload/election/lifecycle rows, asserting exact facts, exact provenance entries, exact missing-source arrays, and negative precedence cases.

### 7. `lib/ancillary/terms.ts` — affirmative-consent terms payload, canonical JSON, and disclosure hash

**Coverage state:** zero direct unit/contract imports; 11 transitive unit closures. `tests/unit/ancillary-consent-test-helper.ts:15-18` executes the functions while constructing fixtures, and several action tests mock the module (`tests/unit/rob-portal-write-gate.test.ts:35-40`, `tests/unit/rob-management-lifecycle-gates.test.ts:36-41`), so exact payload/hash behavior is not pinned.

**Mechanically unpinned behaviors:**

- Database-row snake_case → camelCase conversion and null preservation for optional fields (`lib/ancillary/terms.ts:26-48`).
- Numeric coercion of display price, version, and contractor price from string to number (`:51-76`).
- Exact payload nesting/key order boundary between `service` and `priceVersion` (`:51-77`).
- Canonical JSON output and SHA-256 stability across key ordering, undefined/null distinctions, numeric strings, and Unicode (`:80-86`).
- Hash-binding behavior for cancellation/proration/effective-date/version-hash fields used as affirmative-consent evidence.

**Recommended Item 2 test shape:** pure exact golden tests for a synthetic row, exact canonical string/hash, null handling, numeric coercion, key-order stability, and negative mutation detection.

### 8. `lib/actions/legal-documents.ts` — legal approval decision action

**Coverage state:** zero direct or transitive unit/contract closure; no e2e usage of the `Record decision` form was found.

**Mechanically unpinned behaviors:**

- Missing `templateId`, `versionId`, or decision text redirects with `approvalError=missing` (`lib/actions/legal-documents.ts:9-14`).
- Permission mapping: attorney → `contracts.counsel_approve`, technical → `integrations.manage`, otherwise `contracts.business_approve` (`:15-16`).
- Validation ordering: permission is required **before** invalid approval type/status rejection (`:15-17`). This ordering is mechanically important and currently unpinned.
- Invalid approval type/status redirect (`:17`).
- Organization/template/version existence check and not-found redirect (`:18-28`).
- Exact insert fields including decision text/status/approver and timestamp (`:21-26`).
- Exact audit action `legal.${approvalType}_${status}`, entity/reference linkage, and decision reference (`:29`).
- Success redirect (`:30`).

**Recommended Item 2 test shape:** direct server-action tests for each permission mapping, invalid enum before/after authorization behavior, cross-template/version mismatch, exact approval/audit rows, and redirects.

### 9. `lib/actions/decisions.ts` — management/legal decision resolution governance

**Coverage state:** zero direct or transitive unit/contract closure; no e2e form-submission evidence found.

**Mechanically unpinned behaviors:**

- Missing decision id/status/resolution text redirect (`lib/actions/decisions.ts:8-13`).
- Status whitelist and invalid-status redirect before permission evaluation (`:10-14`).
- `decisions.manage` permission enforcement (`:14`).
- Decision lookup by organization and decision identifier; not-found error redirect (`:15-21`, `:43`).
- Legal-category detection and additional `decisions.legal_resolve` permission requirement for `resolved`/`not_applicable` (`:22-25`).
- Legal-resolution evidence text requiring counsel/attorney/legal wording (`:26-28`).
- Resolved versus unresolved persistence semantics: resolution text/user/timestamp are written only for resolved/not-applicable (`:29-35`).
- Exact management-decision event row and audit action/before/after references (`:36-45`).

**Recommended Item 2 test shape:** direct action tests for legal and nonlegal decisions, missing permission, missing counsel evidence, unresolved status nulling, exact event/audit rows, and not-found/invalid redirects.

### 10. Legal artifact access routes — PDF route absent; DOCX/redline happy-path-only

**Coverage state:**

- PDF route `/api/legal-documents/version/[versionId]/pdf`: no direct unit or e2e evidence found.
- DOCX and redline routes: dynamic happy-path fetch evidence exists in `tests/e2e/legal-documents.spec.ts:76-87`, but only status and cache-control are asserted.
- `lib/legal-document-access.ts`: no direct unit test; indirect usage exists.

**Mechanically unpinned behaviors:**

- `getAuthorizedLegalVersion` default `documents.read` permission, organization-scoped version/template join, and null-on-missing behavior (`lib/legal-document-access.ts:17-27`).
- PDF route uses stricter `documents.download`, treats missing row or null `pdf_bytes` as 404, returns exact bytes, content type, safe attachment filename, no-store, and nosniff (`app/api/legal-documents/version/[versionId]/pdf/route.ts:3-15`).
- DOCX route's missing-row 404, exact bytes, content type, safe filename, and headers (`app/api/legal-documents/version/[versionId]/docx/route.ts:3-15`).
- `safeFilename` character replacement, leading/trailing dash stripping, lowercase normalization, Unicode behavior, and empty fallback `document` (`lib/legal-document-access.ts:40-42`).
- Redline route `format=docx` versus default html selection (`app/api/legal-documents/template/[templateId]/redline/route.ts:7-10`).
- Template organization scoping, slug regex rejection, root containment check, exact redline content, safe filename, missing-file 404 (`:11-31`).
- `legalRedlineSlugs` suffix filtering and error-to-empty-set behavior (`lib/legal-document-access.ts:30-38`).

**Recommended Item 2 test shape:** direct route-handler tests using synthetic legal versions/files for exact bytes/headers/filenames, missing/null artifacts, permission and cross-tenant denial, malformed slug/path traversal, and redline format selection.

## 4. Integration reconciliation coverage position

Integration reconciliation is **not** the first gap: core provider contract and reconciliation logic already has unusually strong positive/negative control coverage in `tests/unit/integration-provider-contracts.test.ts` and `tests/unit/integration-contract-runner.test.ts`, including exact consent and fuel-election diffs.

The remaining integration gap is primarily server-action orchestration:

- `tests/e2e/uat.spec.ts:88-104` covers happy-path CSV upload, process, independent review, and final approval through `/integrations`.
- `lib/actions/integrations.ts` has zero direct/transitive unit closure.
- Unpinned upload action branches: missing file, non-CSV extension, >5 MB file, malformed CSV redirect, missing-header redirect encoding, duplicate replay redirect, batch/duplicate-count success redirect (`lib/actions/integrations.ts:9-28`).
- Process/review/approve wrappers are happy-path e2e exercised but lack direct negative/idempotency assertions (`:31-56`).
- Configuration action validation is unpinned: provider regex, `env:`/`secretref:` credential-reference syntax, JSON object parsing, embedded-credential rejection, development-only registration/update, disabled-versus-configured status, audit reference, and redirect (`:58-88`).

Recommended implementation position: after the financial/legal items above, add one integration-action commit covering upload errors and one covering configuration validation/audit.

## 5. Vacuous-test and weak-control register

`vacuity-scan.json` is a triage artifact, not a finding list by itself. Several lexical hits are fixture preconditions or appropriate tests for void-returning validators. The rows below were manually reviewed.

### 5.1 Confirmed high/medium weak-control risks

| File:line | Risk | Manual assessment |
|---|---|---|
| `tests/unit/legal-workflow-persistence.test.ts:108-119` | **High — vacuous authoritative-fact test.** | The test name claims derivation with provenance, but it asserts only `provenance.length > 0`, persisted provenance count `> 0`, and `missing_count >= 0`. JSON array length can never be negative, so line 118 is tautological. No exact fact, source table/id/timestamp, missing source, precedence, or caller-supplied-fact negative control is pinned. |
| `tests/unit/database-foundation.test.ts:637-655` | **High financial positive control too weak.** | Draft/preparer/approver negative controls are exact at lines 652-654, but the poster-positive control at line 655 asserts only `.resolves.toBeDefined()`. It does not prove a journal entry exists, is balanced, is posted, or has the exact lines. |
| `tests/unit/database-foundation.test.ts:456-471` | **Medium auth-fixture positive control too weak.** | Invalid contractor invitation rejection is exact at lines 461-464, but the valid scoped insertion at lines 466-471 asserts only `.resolves.toBeUndefined()` and does not verify the persisted invitation/contractor scope. |
| `tests/unit/legal-execution-gates.test.ts:66-75` | **Medium — weak positive exemption control.** | The default synthetic exemption test only asserts a truthy contractor id after insert. It does not verify persisted active status, row count, or that the broader consequential mutations remain unblocked when enforcement is not explicitly enabled. Strong negative enforcement controls exist in the preceding test at lines 29-63, so this is mitigated but incomplete. |
| `tests/unit/integration-contract-runner.test.ts:21-24` | **Medium/low — local positive-control asymmetry.** | The runner pins the exact positive fuel-election diff but does not include a same-suite clean fuel-linkage counterpart. A clean exact-projection counterpart exists cross-file in `tests/unit/integration-provider-contracts.test.ts:391-399`, so the control is mitigated but not locally paired. |

### 5.2 Mechanical non-throwing/weak positive controls, mostly mitigated by adjacent negatives

These should be hardened where a useful exact postcondition exists, but they are not all confirmed vacuous defects:

| File:line | Pattern | Existing mitigation / recommended hardening |
|---|---|---|
| `tests/unit/document-storage.test.ts:20-21` | `.jpeg` acceptance asserts only `not.toThrow()`. | Negative extension/content cases are exact at lines 8-17. Because `validateDocumentFile` returns the extension, assert exact `.jpeg`. |
| `tests/unit/financial-scenarios.test.ts:23-24` | Valid payload asserts only `not.toThrow()`. | Invalid matrix follows at lines 27-39 and Indiana rejection at 101-104. Function returns void, but the positive case could pin input nonmutation/canonical acceptance evidence. |
| `tests/unit/kpi-operating-calculations.test.ts:145-146` | Valid quarterly/YTD periods assert only `not.toThrow()`. | Adjacent negative cases at lines 144 and 147. Low residual risk. |
| `tests/unit/performance-rolling.test.ts:74-85` | Valid performance policy/data-quality configurations assert only `not.toThrow()`. | Negative cases at lines 86-93 and 96-103. Low residual risk. |
| `tests/unit/runtime-conformance-harness.test.ts:49-50` | Valid scratch configuration asserts only `not.toThrow()`. | Negative scratch/database mismatch controls at lines 41-46. Low residual risk. |
| `tests/unit/auth-production-isolation.test.ts:44-47` | Development isolation acceptance asserts only `.resolves.toBeUndefined()`. | Production failures are exact at lines 20-27. Function returns void; residual risk is low. |
| `tests/unit/request-server-environment.test.ts:86-90` | Guard registration uses `indexOf(...) >= 0` presence evidence. | Line 89 pins the stronger relative ordering property (`guard` before runtime-specific hook). Residual risk is low; exact non-`-1`/ordering assertions could be clearer. |
| `tests/unit/rob-validation-guards.test.ts:73-99` | `it('fixture setup')` asserts compound truthiness only. | This is setup encoded as a behavioral test, not a behavior assertion. Subsequent tests are stronger; consider `beforeAll` plus exact fixture preconditions. |
| `tests/unit/rob-validation-guards-2.test.ts:74-86` | `it('fixture setup')` asserts `sessionToken` truthy only. | Same test-noise/ordering risk; subsequent action tests provide real coverage. |
| `tests/unit/rob-validation-guards-hardening.test.ts:96-113` | `it('fixture setup')` asserts compound truthiness only. | Same test-noise/ordering risk; subsequent action tests provide real coverage. |

### 5.3 Positive-control adjudication

Explicitly named positive-control areas were reviewed:

- `tests/unit/host-absolute-path-scan.test.ts:81-83` is not missing its clean counterpart: `scripts/host-absolute-path-scan.ts:115-126` includes a `/home/placeholder/...` case expected to produce zero findings alongside positive detections.
- `tests/unit/integration-provider-contracts.test.ts:198-246` pairs withdrawn/expired/unconfirmed consent diffs with a clean granted-plus-confirmed-intent reconciliation.
- `tests/unit/integration-provider-contracts.test.ts:349-357` and `:391-399` pair unlinked fuel evidence with a complete exact linkage projection.
- `tests/unit/phase12-ci-gate-evidence.test.ts:47-55` pins rejected docs-only skipped evidence, while lines 63-80 pin accepted heavy-validation mechanisms.
- `tests/unit/scrub-inventory-scan.test.ts:169-175` runs scanner positive controls and additionally expects fail-closed export verdict on a missing watchlist; earlier tests include clean negative scanner cases such as localhost and non-base64 text.

No unmitigated explicitly named positive-control/negative-counterpart gap was confirmed beyond the local asymmetry noted for `integration-contract-runner.test.ts:21-24`.

## 6. Recommended Item 2 implementation order

One commit per area, financial computation first:

1. **Purchase payment allocation boundary matrix** — highest direct financial correctness risk.
2. **General-ledger export route + export evidence** — exact bytes, audit hash, governance fail-closed behavior.
3. **Equipment Group action orchestration** — exact landed cost/journal entries plus delinquency/recovery/credit-loss branches.
4. **Financial scenario lifecycle transitions** — approve/archive/delete, not-found, event and audit evidence.
5. **Ancillary catalog scenario transformation** — pure exact-output boundary tests.
6. **Legal fact derivation/provenance** — exact facts, source provenance, missing-source arrays, precedence and trigger mapping.
7. **Ancillary affirmative-consent terms payload/hash** — exact canonical payload and mutation-detection golden vectors.
8. **Legal document approval action** — permission mapping, validation ordering, organization scoping, exact audit.
9. **Management decision update action** — legal-resolution authority/evidence gates and exact event/audit evidence.
10. **Legal artifact route hardening** — PDF first, then DOCX/redline negative/byte/filename/path-safety tests.
11. **Integration action wrappers** — CSV upload error/replay branches and connection configuration validation/audit.

Additional structural recommendation for the coordinator: consider creating a separately labeled DB-integration test suite or naming convention. The current `tests/unit` directory already contains substantial integration testing; keeping it mislabeled makes coverage gaps harder to reason about and increases the chance that true pure-unit gaps are overlooked.
