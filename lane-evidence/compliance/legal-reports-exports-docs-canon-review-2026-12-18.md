# Compliance Canon Review — Legal Reports/Exports Documentation Semantics Repair

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Reviewed integration canon through: head under review at publication time (see currentness capture)
Reviewed commit: `1492b73a2a85d980cae8e16fadef8ff71dfd981c` — `docs(technical-writer): correct legal reports/exports semantics`
Parent commit: `615d00f9a6795c35b167388766e6daf065ed44d6`
Requirement row: `P11-036` — Reports/exports
Compact mechanical probe: `probe-legal-reports-exports-docs-review.py`
Probe result: **39/39 checks passed**, exit `0`
Review type: interim manual documentation review for docs changes outside `lane-evidence/` under the freeze-classifier doctrine
Not legal advice; not export-implementation approval.

## 1. Verdict

**PASS as documentation-truth repair.** The corrected `P11-036` row accurately describes the legal reports/exports posture at the reviewed commit, in both its affirmative and its negative claims. Compliance independently corroborated every load-bearing assertion against the route module, the reports module, export governance, migration `0237`, migration `0036`, and all six cited test files. No material inaccuracy, overstatement, or unsupported positive claim was found. The union-merge `associated_tests` defect the artifact self-identifies was verified repaired: the column now carries exactly the six-file test inventory and no longer duplicates the verification-evidence narrative.

This verdict is narrow. It does **not** approve export completeness, audit-evidence sufficiency, production export activation, legal sufficiency, or release-candidate closure. The row's own operative truth is that the audit export is a bounded excerpt, PDF output is a truncated summary, deadline/completeness exports are missing, and simultaneous requests can both pass pre-generation rate counting. The documentation now says exactly that, and the classification remains `Partially implemented` with `release_candidate_blocker: yes`.

## 2. Exact reviewed scope

Canonical LF identities independently recomputed at the reviewed commit:

| Path | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `706db014d9a67345a1a5fbe61a98b043df5d8a2ab0d223b2359329dc1a4cedd2` | 60,246 | 66 |
| `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `77514c17465b66ed69c39b42b31a4fd7e908c71534133c76ce18ce350746a099` | 181,744 | 176 |
| `lane-evidence/technical-writer/legal-reports-exports-semantics-repair-2026-12-18.md` | `cc924d85d9549f25af6ca1273ad6c17849ac59107ceb2bc246550f36972d9a71` | 4,832 | 41 |

The commit changed exactly those two documentation files plus its lane-evidence artifact. It touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`. The numstat is exactly one deletion plus one insertion in each matrix file — a single-row repair.

The `P11-036` row is unchanged at the integration head under review. There is zero controlled implementation drift between the reviewed commit and that head in `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`.

Aggregate classification totals were unchanged by the repair: 175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, 5 `Missing`, 1 `Awaiting management approval`. Classification `Partially implemented` and `release_candidate_blocker: yes` were unchanged — appropriately, since this is a documentation-truth repair, not an implementation event.

## 3. Independent implementation findings

### 3.1 Route shape — corroborated exactly

`app/api/legal-workflows/[report]/[format]/route.ts` is exactly 47 lines as the artifact states. The zod enum restricts reports to `inventory`/`dependency_matrix`/`readiness`/`audit` and formats to `csv`/`xlsx`/`pdf`. Both management permission checks are required in sequence: `legal.evidence.read` then `reports.export_scoped` — corroborating the repair's correction of the prior ambiguous wording about the dual check. The controlled-export guard runs before byte generation with the exact ordering-rationale comments the artifact describes; byte generation occurs before evidence recording so the artifact hash binds exact exported bytes; responses carry attachment content disposition plus `cache-control: private,no-store` and `x-content-type-options: nosniff`. Compliance independently verified the execution ordering in source: guard evaluation precedes the format dispatch, and evidence recording follows generation.

### 3.2 Reports module bounded-output facts — corroborated exactly

`lib/legal-workflow/reports.ts` audit rows select from `legal_workflow_events` only for event content, with `left(e.event_payload::text,1000)` payload excerpts, newest-first ordering (`order by e.created_at desc,e.id desc`), `limit 5000`, and the fixed boundary column text `synthetic nonproduction audit export; event presence does not prove legal approval`. PDF rendering slices rows to 32 (`rows.slice(0, 32)`) and keys to 7 (`keys.slice(0, 7)`), carries the explicit omission notice `Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.`, and enforces the 2-megabyte output safety limit (`2 * 1024 * 1024`). CSV serialization uses `sharedCsvEscape` from the finance exporters module — the formula-neutralization implementation fact the row claims. The joins to `legal_workflow_instances` and `contractors` supply row context (contractor legal name, workflow instance id) but do not widen the audit-evidence universe beyond the events table; the row's "Audit rows cover only `legal_workflow_events`" phrasing is accurate as a bounded-evidence-universe claim.

### 3.3 Export governance and migration 0237 — corroborated exactly

`lib/export-governance.ts` documents and implements rate counting through the governed SECURITY DEFINER function `controlled_export_rate_count_scoped` (migration `0237`) on the actor's own lane, with only successful exports counting because rejection produces no evidence event, and the simultaneous in-flight race disclosed in the module's own concurrency note. Migration `0237_controlled_export_rate_count_scoped.sql` carries the exact least-privilege shape: actor class derived only from the registered request-runtime database role via `runtime_actor_role_policy` with `lane='request_runtime'`; counted actor pinned to the transaction user context; organization scope validated fail-closed; cardinality-only output; `set search_path = pg_catalog, public`. Migration `0036_contractor_audit_insert.sql` exists and backs the contractor audit-insert parity the row names in database dependencies. The row's database-dependency triple `0106-0110 …; 0237 …; 0036 …` is exact.

### 3.4 Test-evidence claims — corroborated, including line-number citations and negative space

- `tests/unit/legal-reports.test.ts` lines 12/24/37: inventory/dependency completeness with nonapproval boundaries, readiness/audit rows without silently omitted blocked states, CSV-safe serialization plus valid XLSX/PDF artifacts — exact match to the artifact citations.
- `tests/unit/export-governance.test.ts` lines 10/19/26/39/54/63: exact content-fingerprint, contractor organization-grain prohibition, per-role/grain scope-cap, rate-threshold, fail-closed non-integer row count, and grain/scope-before-rate ordering tests — exact match.
- `tests/unit/export-governance-wiring.test.ts`: static guard-before-evidence ordering, guard-rejection short-circuit, guard-before-generation ordering, exact grain pinning, negative/vacuity controls, and governed-definer migration shape assertions — corroborated.
- `tests/unit/controlled-export-rate-count.test.ts` and `tests/unit/secdef-controlled-export-rate-count.test.ts`: actor pinning, lane isolation, privilege denial, and pg_temp-shadowing protection cases exist.
- `tests/e2e/legal-workflows.spec.ts` lines 55-64: authenticated inventory CSV download with 200 status, audit-evidence verification (`legal_inventory.csv_exported` with exact artifact/format/purpose), and readiness XLSX download with spreadsheet content type — corroborated exactly.

The negative-space claims were independently verified: no route-level unauthenticated or permission-denial test exists in any of the six files or elsewhere in the committed test suite for this route; no test proves audit-export completeness beyond the bounded event-table slice; no test proves PDF completeness; no test exercises simultaneous-request rate-count behavior. The row correctly preserves all four absences.

### 3.5 Union-merge `associated_tests` repair — corroborated

The parent commit's `associated_tests` column duplicated the verification-evidence narrative verbatim (a union-merge artifact). The repaired column is exactly the six-file inventory — `tests/unit/legal-reports.test.ts; tests/unit/export-governance.test.ts; tests/unit/export-governance-wiring.test.ts; tests/unit/controlled-export-rate-count.test.ts; tests/unit/secdef-controlled-export-rate-count.test.ts; tests/e2e/legal-workflows.spec.ts` — with no narrative residue. Each file exists and carries the distinct coverage boundary the verification-evidence column assigns it.

## 4. Newline-provenance and cosmetic caveats (recurring, non-blocking)

As documented throughout this review series, the artifact's structural-audit sentence asserts "both files uniform CRLF" while the committed Phase 11 markdown blob is in fact LF-only (zero CR bytes); the CSV is uniform CRLF (176 CRLF terminators); the artifact blob itself is LF-only. This validation-provenance imprecision does not affect the documentation-truth content of the row and does not affect the verdict; canonical-LF identities in this review are the binding reference for byte-level reproduction. Mojibake replacement characters (`�`) appear in the row and artifact where em-dashes were cp1252-encoded — cosmetic, pre-existing across the canon, not a defect introduced by this repair.

## 5. Residual observations (non-blocking)

1. The row correctly preserves `Partially implemented` with blocker `yes`: the missing pieces are implementation gaps (deadline/completeness exports absent, audit export bounded, PDF summary-only, rate-count race), not documentation defects. Closing them requires implementation work this review does not authorize.
2. The e2e download evidence is authenticated happy-path only; the route-level denial-coverage absence is accurately disclosed and remains open as a verification gap, though the dual-permission ordering is statically pinned by the wiring tests.
3. Dana claimed a reports/exports delta verification (`lane-evidence(dana): claim reports-exports delta verification`, commit `db606a35`). Any concordance assessment of that evidence will proceed separately under the established pattern; this verdict rests solely on Compliance's independent inspection.

## 6. Validation evidence

- Compact mechanical probe: **39/39 PASS**, exit `0` — `legal-reports-exports-docs-canon-probe.txt`
- Structural validator: exit `0` — see validator output capture
- Phase 12 static validation on this host: vitest 2 files / 31 tests passed; phase12 validation passed, 175 requirements; migration list conformant, 244 migrations; legal validation passed — `legal-reports-exports-docs-static-validation.txt`
- Controlled product/legal surfaces touched by the reviewed commit: **0**
- Controlled product/legal surfaces touched by this review: **0** (additive lane-evidence only)

No implementation, migration, schema, product code, legal source, generated legal document, export artifact, or database state was authorized, modified, or implied. Audit export remains a bounded excerpt, PDF remains summary-only, deadline/completeness exports remain missing, and the simultaneous-request rate-count race remains disclosed exactly as documented.
