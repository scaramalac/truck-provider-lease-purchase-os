# DANA — CO20 reports/exports traceability delta verification (2026-12-19)

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Evidence HEAD:** `67004bc37607e7984f1c2c475a699fec6659f27d`  
**Canon/remote refresh:** Dana fetched and rebased before finalizing. Incoming movement since the P11-036 claim was lane-evidence-only (`non_lane_count: 0`); the P11-036 row bytes were unchanged. Newly read CTO canon includes `vpk-pin-target-correctness-adjudication-2026-12-19.md` and `vpk-v3-delta-specification-2026-12-19.md`; both concern VPK transport/probe correctness and do not change Dana's freeze posture or this row-level verification.  
**Evidence posture:** additive lane evidence only; no product files modified or committed by Dana  
**Result:** expanded P11-036 is **substantially corroborated in bounded static/pure scope, but not fully corroborated as written**. The core controlled-report implementation, export-governance surface, migration `0237` SECURITY DEFINER rate-count machinery, serialization boundaries, test inventory, and stated absence boundaries are corroborated within the declared scan. One narrow documentation-truth defect remains: the PDF truncation-notice sentence is overbroad because the implementation emits only a conditional additional-rows notice and has no field/column-specific notice for the first-7-fields truncation. Runtime database and browser behavior remain locally **INCONCLUSIVE**. This is traceability verification only and causes **no CO01–CO20 matrix upgrade**; CO20 remains **blocked / canon incomplete**.  
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is non-certifying under the CTO Linux pivot.

## 1. Purpose and scope

This tranche verifies the expanded `Reports/exports` traceability row (`P11-036`) written by the technical-writer lane. It does not re-execute the whole CO20 assurance tranche, does not certify export security in production, and does not execute a live browser or database workflow. The verification question is whether the row's implementation, validation, caveat, and absence claims accurately describe the repository surface.

The exact verified rows at evidence HEAD were:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` reports/exports row: 2,325 canonical-LF bytes, row SHA-256 `b484dcada615503cb59d5eace7aa1d8a31c3e39d220cfc8331488762fa02c3a8`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` row `P11-036`: 3,465 canonical-LF bytes, row SHA-256 `6cebc79aae30233d4dbb2fbbbb319a4e30dc3c19332e941165cb5359f4718ddf`

The matrix and CSV implementation, verification-evidence, and current-status cells are byte-for-byte equal after parsing, and the CSV row has 17 fields. Classification remains `Partially implemented`; `release_candidate_blocker` is `yes`; independent verification remains marked pending.

## 2. Canon and evidence-semantics controls applied

Relevant canon applied:

- Posix/evidence-semantics ruling: artifact labels must exactly match measured scope.
- Linux-pivot and CRLF canon: Windows evidence is non-certifying; canonical-LF hashes are used.
- VPK target-correctness/v3 canon: consistency is not target correctness; no certification-relevant VPK conclusion is drawn here. These rulings do not alter this documentation-surface verification.

Accordingly:

- **Static probe PASS** means only exact enumerated source/test-content controls passed.
- **Zero-hit absence scan** means zero hits under enumerated exact needles across the declared corpus; it is bounded evidence, not mathematical proof of absence under every synonym.
- **Pure Vitest PASS** means pure/static scope only.
- **DB environment failure** is **INCONCLUSIVE**, not a product failure, because tests failed before assertions for missing local environment.
- **Traceability corroboration** is not implementation certification and not production authorization.

## 3. Executed evidence

| Evidence item | Result | Scope boundary |
|---|---|---|
| Positive/static probe `probe-co20-reports-exports-delta-positive.mjs` | **PASS — 7/7 groups, 74/74 boolean controls** | Static development evidence only. Covers row consistency, route/auth/guard/evidence ordering, report queries/serializers, governance/evidence modules, migrations `0036`/`0106`–`0110`/`0237`, test-inventory truthfulness, and bounded absence scans. One control intentionally verifies that a field-specific PDF truncation notice is absent; probe PASS therefore does not mean every row sentence is precisely true. |
| Pure controlled-export governance + wiring Vitest | **PASS — 2/2 files, 16/16 tests** | Pure/static scope only: exact guard decision boundaries, fingerprints, route wiring, guard-before-generation/evidence ordering, route inventory negative control. |
| Focused legal serialization Vitest | **PASS — 1/1 selected test; 2 DB-backed tests skipped by filter** | Confirms CSV formula neutralization, XLSX `PK` signature, and PDF `%PDF` signature in pure serializer scope. |
| Focused rate-count static wiring Vitest | **PASS — 3/3 selected tests; 13 live DB tests skipped by filter** | Static pins for public-qualified definer invocation, request-lane helper use, and pinned `search_path`. |
| Traceability Vitest: `phase11-legal-manifest` + `phase12-traceability` | **PASS — 2/2 files, 31/31 tests** | Static/legal-manifest/traceability validation scope only. |
| TypeScript typecheck | **PASS**, rc=0 | Compile/type surface only. |
| `sync-migration-list --check` | **PASS — 244 migrations synchronized** | Migration-list synchronization only; manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`. |
| `validate-phase12-traceability` | **PASS structurally — 175 requirements** | Structural validation only; does not certify implementation truth. Totals: 84 implemented-not-independently-verified, 54 partially implemented, 5 missing, 29 awaiting legal/professional approval, 1 awaiting management approval, 2 blocked by external dependency. |
| DB-dependent attempt: `legal-reports`, `controlled-export-rate-count`, `secdef-controlled-export-rate-count` | **INCONCLUSIVE — 21 failed / 4 passed across 3 files** | Failures are environmental `ZodError` failures before product assertions because local `DATABASE_URL` and `AUTH_SECRET` are absent. Vitest groups three parameterized window cases into one detailed block; all failing cases enter the same missing-env fixture path. This is not a product failure and does not certify or refute DB runtime behavior. |
| Browser E2E | **Not executed** | Requires a database/application estate unavailable on this host. |

## 4. Positive implementation corroboration

### 4.1 Route shape, dual management checks, and response hardening

`app/api/legal-workflows/[report]/[format]/route.ts` statically corroborates the row's central route claims:

- zod restricts reports to exactly `inventory`, `dependency_matrix`, `readiness`, and `audit`;
- zod restricts formats to exactly `csv`, `xlsx`, and `pdf`;
- unknown report/format combinations return 404 before the permission checks;
- `requireManagementContext('legal.evidence.read')` is ordered before `requireManagementContext('reports.export_scoped')`, so both management checks are required;
- report rows are queried under `withDbContext` as management with `organizationId: context.organizationId`;
- responses use attachment disposition with a synthetic filename, `cache-control: private,no-store`, `x-content-type-options: nosniff`, and format-specific content types.

The permission helper redirects unauthenticated/forbidden users rather than returning a route-level JSON 401/403. The row does not claim a particular denial status; this is recorded only as a boundary for interpreting the missing denial tests.

### 4.2 Guard-before-byte-generation and exact-byte evidence binding

The route statically orders the controlled-export guard before all three serializer calls. The rejection branch returns before byte generation and before evidence recording. Artifact bytes are then materialized, `Buffer` byte length is computed, and `fingerprintExportContent(bytes)` is passed as `artifactHash` into `recordExportEvidence`.

`lib/export-evidence.ts` records purpose, grain, row count, byte length, and a `contentFingerprinted` flag in `afterReference`, while `afterHash` uses the supplied exact artifact hash instead of the metadata-only fallback object hash. Purpose text is control-character/whitespace sanitized and capped at 120 characters. This corroborates the row's exact-byte SHA-256 evidence-binding claim in static application scope.

Precision boundary: report rows are queried before the guard because the guard needs `rows.length`. The row claims governance runs before **byte generation**, not before data query; that narrower claim is accurate.

### 4.3 Report queries and nonproduction boundary columns

`lib/legal-workflow/reports.ts` corroborates the four query surfaces:

- inventory reads organization-scoped `legal_document_manifest_entries` ordered by document identifier and carries the fixed `synthetic nonproduction export; no legal approval represented` boundary;
- dependency matrix reads organization-scoped dependency rules joined to manifest entries and carries the fixed dependency-not-readiness boundary;
- readiness reads required document instances joined through workflow instances, contractors, and manifest entries, including `execution_blocked` and `not_applicable_reason`, and carries the fixed execution-remains-blocked boundary;
- audit reads only `legal_workflow_events` joined through workflow instances/contractors, orders newest first by `created_at`/`id`, limits to 5000 rows, truncates payload text with `left(...,1000)`, and carries the fixed event-presence-not-legal-approval boundary. It does not read generic `audit_events`.

### 4.4 CSV/XLSX/PDF serialization semantics

CSV uses shared `csvEscape`, which first applies `spreadsheetSafeText`: unsafe control characters are removed and leading `=`, `+`, `-`, or `@` after whitespace is apostrophe-neutralized. The focused pure Vitest confirms the `'=HYPERLINK` behavior.

XLSX carries the query row matrix without row/key slicing, writes nonnumeric values as inline strings, and applies `xmlSpreadsheetText`, which also uses spreadsheet-safe text plus XML escaping. Numeric finite values remain numeric cells.

PDF output:

- limits row rendering to `rows.slice(0, 32)`;
- limits each rendered row to `keys.slice(0, 7)`;
- carries a synthetic-compliance/nonproduction disclaimer;
- rejects once accumulated output exceeds `2 * 1024 * 1024` bytes;
- emits `Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.` only when `rows.length > 32`.

Static column counts from the SELECT lists are exact: inventory 12 fields, readiness 13 fields, dependency matrix 6 fields, and audit 7 fields. Thus the seven-field cap materially truncates inventory/readiness rows, while dependency/audit fit within the cap.

## 5. Controlled-export governance and migration `0237`

`lib/export-governance.ts` statically corroborates:

- management rate limit 60 exports per 60 minutes;
- contractor rate limit 12 exports per 60 minutes;
- management scope caps organization 250,000 / contractor 100,000 / record 10,000 rows;
- contractor caps contractor 25,000 / record 5,000 rows and no organization-grain capability;
- grain-forbidden evaluation before row-scope and rate evaluation;
- exact `grain_forbidden`/`scope_exceeded`/`rate_limited` decision codes and 403/429 statuses;
- non-integer or negative row counts fail closed;
- rate counting delegates to `countActorControlledExportEvents`, with no `systemDb` use in the governance module;
- the simultaneous-request limitation is explicitly documented in the module: simultaneous requests can both pass the guard before either records evidence.

`lib/audit.ts` validates a positive integer window within one day, invokes `select public.controlled_export_rate_count_scoped($1,$2,$3) as count` through `withDbContext` on the actor request-runtime lane, and does not use `systemDb` in the count helper.

Migration `0237_controlled_export_rate_count_scoped.sql` statically corroborates the row's SECURITY DEFINER description:

- creates `public.controlled_export_rate_count_scoped(uuid, uuid, integer)` as `security definer` with `set search_path = pg_catalog, public`;
- derives actor class only from enabled registered `request_runtime` roles in `runtime_actor_role_policy`;
- rejects unregistered credentials fail-closed;
- validates organization scope against transaction `app.organization_id` context;
- pins the counted actor to `app_current_user_id()`;
- rejects null/zero/negative/over-one-day windows;
- counts only cardinality for `entity_type='controlled_export'` and the derived actor class;
- revokes execute from public and registers the policy tuple `false,true,true,false,false` for runtime/management/contractor/system/anonymous execution allowances;
- aligns runtime privileges atomically and validates definer ownership/registration in the migration.

Migration `0036` supplies the contractor audit parity boundary: contractors are excluded from audit-history SELECT visibility but may insert audit rows scoped to their own contractor context.

These are static corroborations only. The live actor-pinning, privilege-denial, RLS/cardinality, and `pg_temp` shadowing probes could not execute locally because the host lacks the required database/auth environment.

## 6. Test-inventory and absence-claim corroboration

The row's six-file test inventory exists and is accurately narrowed in static scope:

- `tests/unit/legal-reports.test.ts` contains the exact inventory-count, dependency-count-over-40, readiness blocked/not-yet-applicable, nonempty audit boundary, CSV formula-neutralization, and XLSX/PDF signature assertions. Only the serializer test executed locally; the database-backed row tests are inconclusive here.
- `tests/unit/export-governance.test.ts` covers exact content fingerprints, grain-forbidden behavior, exact scope-cap boundaries, exact rate-threshold boundaries, invalid row counts, and grain-before-rate ordering. It passed locally.
- `tests/unit/export-governance-wiring.test.ts` covers route inventory equality, guard/evidence/purpose/hash references, guard-before-evidence ordering, rejection-before-evidence, adjudicated grains, governed-definer migration shape, and guard-before-byte-generation ordering. It passed locally.
- `tests/unit/controlled-export-rate-count.test.ts` contains static wiring pins plus live probes for actor forging, organization mismatch, windows, lane denial, contractor cardinality/RLS, and `pg_temp` shadowing. The three static pins passed locally; live probes are inconclusive.
- `tests/unit/secdef-controlled-export-rate-count.test.ts` contains positive control, contractor direct-read denial/RLS invisibility, parameter-tamper, window-bound, hostile-search-path/`pg_temp`, and unregistered-credential probes. All are DB-dependent and locally inconclusive.
- `tests/e2e/legal-workflows.spec.ts` statically contains an authenticated owner sign-in followed by `page.context().request.get` for inventory CSV, a 200 assertion, audit-evidence lookup for `legal_inventory.csv_exported`, and readiness XLSX download/status assertions. Browser execution was not possible locally.

Bounded absence scans corroborate the row's stated evidence gaps:

- the only executable test file found making direct `/api/legal-workflows/...` GET calls is `tests/e2e/legal-workflows.spec.ts`; no route-level unauthenticated or permission-denial test was found. The literal in `phase12-traceability.test.ts` is a coverage-matcher fixture string, not an executable route test, and was excluded from that inventory;
- zero deadline/completeness export hits were found in the bounded legal export surface (`app/api`, `lib/legal-workflow`, and `lib/export*`);
- no test proving PDF completeness beyond the summary boundary was found under the bounded scan;
- no test proving audit completeness beyond the newest-5000/1000-character bounded slice was found;
- no simultaneous/concurrent controlled-export rate-count test was found.

## 7. Row-precision defect and precision observations

### 7.1 Narrow documentation-truth defect: PDF truncation notice is overbroad

The row states that PDF output is limited to the first 32 rows and first 7 fields "with an explicit truncation notice." The implementation does have an explicit **row-omission** notice when more than 32 rows exist. However:

1. the notice is conditional on `rows.length > 32`;
2. the notice text mentions only additional rows, not omitted fields/columns;
3. inventory and readiness rows have more than 7 fields, so their fields are silently capped whenever rendered;
4. there is no separate or unconditional field-truncation notice.

Because the sentence links both row and field truncation to an explicit notice, Dana does **not** fully corroborate that sentence as written. The narrow correction would be either implementation-side (emit an unconditional notice that PDF output is row- and field-truncated) or documentation-side (state that only a conditional additional-rows omission notice exists). This defect does not negate the rest of the controlled-export corroboration, and the CSV defect column already honestly discloses that PDF exports are row/field-truncated summaries.

### 7.2 Other precision boundaries that do not falsify the row

- The report-row database query necessarily executes before guard evaluation so row count is available; governance is before byte generation, not before data query.
- Evidence recording occurs before the response is successfully received by a client. It binds generation/export evidence, not proof of client receipt.
- The 2 MB PDF control rejects the promise after accumulated output crosses the cap; it is an output safety limit, not proof of early cancellation of all PDF generation work.
- `requireManagementContext` redirects denied users; no row claim depends on a 401/403 JSON status.
- E2E authenticated coverage is statically present but was not executed in this Windows lane.
- The SECURITY DEFINER function's least-privilege shape is statically strong, but live database enforcement remains unproven in this lane.

## 8. Remaining gaps and non-upgrades

The corroborated row does **not** close CO20 or establish production-ready report/export governance:

- deadline and completeness evidence exports remain absent in the bounded implementation scan;
- audit export is only a bounded newest-5000 `legal_workflow_events` excerpt with 1000-character payload excerpts;
- PDF output is summary-only and row/field truncated;
- simultaneous requests can both pass pre-generation rate counting;
- no route-level unauthenticated/permission-denial test is committed;
- DB-backed row content, actor pinning, privilege denial, lane isolation, RLS/cardinality, and `pg_temp` shadowing behavior could not execute locally;
- browser export behavior could not execute locally;
- independent Linux/heavy-validation evidence remains required for certification.

## 9. Impact on the CO01–CO20 final matrix

**No matrix impact.**

The final consolidated classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01–CO04, CO06–CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11–CO20

CO20 remains **blocked / canon incomplete**. This delta corroborates a controlled-report foundation and honest absence boundaries, while identifying one narrow traceability wording defect. It does not implement deadline/completeness exports, prove DB/browser runtime behavior, or upgrade any control objective.

## 10. Canonical-LF artifact index

Hashes below are SHA-256 over artifact bytes after CRLF-to-LF normalization. They are content hashes, not claims of certification. The report itself is not included in this table to avoid self-reference; its post-push canonical hash is recorded in Dana heartbeat evidence.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/probe-co20-reports-exports-delta-positive.mjs` | `455d46f1e3ceadd1d118fc8696ce0251281c96438f7985e2b59e0a082785845f` | 25067 |
| `lane-evidence/dana/probe-co20-reports-exports-delta-positive-output.json` | `090ed6da9355309e746208f4858e3f542327828490554fba3a5f5e7fefc5397c` | 6161 |
| `lane-evidence/dana/probe-co20-reports-exports-delta-positive-run.txt` | `78c5509294aaf5e60d3f4df4624b807d5ae2ad9e3508e41208dd107607798f36` | 393 |
| `lane-evidence/dana/p11-036-pure-export-governance-vitest.txt` | `7da9494aa80394169272f987831a228128636257b6ddd9f37561544891e5e450` | 192 |
| `lane-evidence/dana/p11-036-legal-serialization-vitest.txt` | `d83b6110d6b69e4d11c680bada22c8edaee5d6e52f40458bccecfdf562ba3dbf` | 201 |
| `lane-evidence/dana/p11-036-rate-static-vitest.txt` | `6ed5e018266bc84d5fad16e1dc97e1b0b8b2cca0c270d14034967ecbe8a2d3f3` | 203 |
| `lane-evidence/dana/p11-036-traceability-vitest.txt` | `532fc2c9c491acf17ec21961e534e6cfe1fc4656f5420468d1f1f197d9032471` | 210 |
| `lane-evidence/dana/p11-036-db-dependent-vitest-attempt.txt` | `58ca273eccf5bffeb4a7ef00eb15ad3dafcba8f373a40ebe8f4f3740c5392844` | 25256 |
| `lane-evidence/dana/p11-036-typecheck.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | 68 |
| `lane-evidence/dana/p11-036-migration-list.txt` | `332b4549da04eae867bf66aecbf7627d3db442304480cdbf013accb801d04131` | 298 |
| `lane-evidence/dana/p11-036-phase12-validation.txt` | `5397d7ac0a63455850c9de9bcb5c94c2d12fdb142f8269e77520b553cb0d2fe5` | 369 |
| `lane-evidence/dana/reports-exports-delta-evidence-summary.txt` | `26e1c626402ca86a24ddfcb6d17e1174c04d33e1d03c64b3fdf6e952412b26e3` | 2666 |
| `lane-evidence/dana/reports-exports-delta-artifact-hashes-canonical-lf.json` | `690d703ffcbb638422cbf2854d6006afcfb87e4c8c123f90ba0da08a5f20a01b` | 2718 |

## 11. Final verdict

**P11-036 expanded traceability row: SUBSTANTIALLY CORROBORATED in bounded static/pure scope, but NOT FULLY CORROBORATED AS WRITTEN.**

Dana records:

- **route/report/governance implementation surface:** PASS in bounded static scope;
- **exact-byte evidence-hash wiring and response hardening:** PASS in bounded static scope;
- **migration `0237` SECURITY DEFINER least-privilege shape:** PASS in static migration scope; DB runtime INCONCLUSIVE;
- **pure serializer/export-governance/wiring tests:** PASS locally;
- **test-inventory and absence-boundary claims:** PASS in bounded static scan scope;
- **PDF truncation-notice exact wording:** FAIL — row/field linkage is overbroad because only conditional row omission is noticed and field truncation is not explicitly noticed;
- **deadline/completeness exports:** ABSENT as the row itself states, corroborated under bounded scan;
- **complete audit/PDF and simultaneous-rate evidence:** ABSENT as the row itself states, corroborated under bounded scan;
- **CO20 matrix classification:** unchanged — **blocked**.
