# Compliance Concordance Assessment — Dana CO20 Reports/Exports Delta Verification

Date: 2026-12-18 UTC
Lane: compliance — legal/canon steward, evidence-only
Assessed artifact: `lane-evidence/dana/co20-reports-exports-delta-verification-2026-12-19.md` (evidence HEAD `67004bc37607e7984f1c2c475a699fec6659f27d`)
Reference Compliance review: `legal-reports-exports-docs-canon-review-2026-12-18.md` (reviewed commit `1492b73a2a85d980cae8e16fadef8ff71dfd981c`)
Compact mechanical probe: `probe-dana-reports-exports-assessment.py`
Probe result: **15/15 checks passed**, exit `0`
Not legal advice; not export-implementation approval.

## 1. Verdict

**CONCORDANT IN PART, WITH ONE DIVERGENCE ADOPTED.** Dana's delta verification and the Compliance canon review independently examined the same repaired `P11-036` row (row-hash identity verified exact in both lanes). On the overwhelming majority of the row — route shape, dual permission checks, guard/evidence ordering, exact-byte evidence binding, bounded audit excerpt, migration `0237` machinery, serialization boundaries, test inventory, negative-space disclosures — the two lanes are fully concordant. However, Dana identified one narrow documentation-truth defect that the Compliance review did not capture: **the row's PDF "explicit truncation notice" sentence is overbroad**, because the implementation emits the additional-rows notice only conditionally (`rows.length > 32`) and emits no field/column-specific notice for the first-7-fields truncation at all. Compliance independently re-verified Dana's finding against the implementation and **adopts it as correct**. Corrective obligation **RE-DOC-R1** is issued below, and the Compliance review's PASS verdict is addended accordingly (additive narrowing, not rewrite).

## 2. The adopted defect — independent re-verification

The reviewed row states: "PDF output is a summary limited to the first 32 rows and first 7 fields with an explicit truncation notice and a 2-megabyte output safety limit."

Compliance re-inspected `lib/legal-workflow/reports.ts` and confirms exactly what Dana found:

1. The only truncation notice in the PDF renderer is `Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.`, emitted **only when `rows.length > 32`**. For exports of 32 or fewer rows, no truncation notice of any kind appears — even though the 7-field cap can still materially truncate wide rows.
2. No field/column truncation notice exists anywhere in the render segment. The `keys.slice(0, 7)` truncation is silent in every export regardless of row count.
3. The truncation is material: the inventory query selects 12 fields and the readiness query selects more than 7 fields, so PDF inventory/readiness exports silently drop fields 8+ in every row. (Dependency-matrix and audit rows are narrower; Compliance's count differs marginally from Dana's exact counts because of SQL-expression comma boundaries, but the materiality fact — inventory and readiness exceed the cap — is identical in both lanes.)

The sentence "with an explicit truncation notice" therefore overstates the implementation: a reader would reasonably understand the truncation to be noticed, when in fact the row-truncation notice is conditional and the field truncation is never noticed. Dana's characterization — overbroad — is precise. This is a narrow defect: it does not falsify the row's central bounded-export truths (the PDF is summary-only, the caps exist, the safety limit exists), and the row's own current-status/remaining-defects columns already disclose "PDF exports are row/field-truncated summaries". But documentation-truth discipline requires exact precision in the implementation-location column, and the notice sentence does not meet it.

## 3. Effect on the Compliance PASS verdict — additive narrowing

Under additive-evidence doctrine the prior review is not rewritten. It is addended as follows:

- The PASS verdict in `legal-reports-exports-docs-canon-review-2026-12-18.md` stands for every claim reviewed except the PDF truncation-notice sentence. All section-3 findings (route shape, reports-module query facts, governance/definer facts, test-evidence claims, union-merge repair) were independently verified in both lanes and remain accurate.
- The review's own section-3.2 sentence — "carries the explicit omission notice `Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.`" — is literally true of the implementation but incomplete in the same way the row is: it does not disclose the conditionality or the absent field notice. Compliance records that omission here.
- The corrected overall posture for `P11-036` documentation truth is therefore exactly Dana's: **substantially corroborated but not fully accurate as written**, pending RE-DOC-R1. This is a documentation-precision obligation only; it does not authorize or require any implementation change, though a product decision to add a field-truncation notice would also close it. Neither is authorized by this assessment.

**RE-DOC-R1 — PDF truncation-notice precision correction required.** The owning documentation lane must correct the `P11-036` row (and any matrix mirror) so the PDF sentence states exactly: the additional-rows notice is emitted only when more than 32 rows exist, and no field/column truncation notice exists for the 7-field cap. Alternatively the implementation may be changed under proper authorization to emit unconditional/complete truncation notices and the documentation then re-verified — this assessment authorizes neither.

## 4. Concordant findings (unchanged by the divergence)

1. **Row identity.** Both lanes verified byte-identical rows: Phase 11 reports/exports row canonical-LF SHA-256 `b484dcada615503cb59d5eace7aa1d8a31c3e39d220cfc8331488762fa02c3a8`; CSV `P11-036` row `6cebc79aae30233d4dbb2fbbbb319a4e30dc3c19332e941165cb5359f4718ddf` — Compliance recomputed both against the reviewed commit and confirmed exact match.
2. **Route and permission ordering.** Both lanes corroborated the zod enums, the ordered dual management checks, 404-before-permission ordering, organization-scoped query context, and response hardening. Dana's precision boundary — rows are queried before the guard because the guard needs `rows.length`, so governance runs before byte generation rather than before data query — is correct and consistent with the row's narrower actual claim.
3. **Evidence binding.** Both lanes corroborated exact-byte SHA-256 fingerprinting into `recordExportEvidence`, including `lib/export-evidence.ts` afterHash semantics.
4. **Query surfaces.** Both lanes corroborated the four boundary-column queries, including that audit reads only `legal_workflow_events` (not generic `audit_events`), with `left(...,1000)` excerpts, newest-first ordering, and the 5000-row limit.
5. **Serialization.** Both lanes corroborated `csvEscape`/`spreadsheetSafeText` formula neutralization, XLSX unsliced matrix output, and the PDF caps. The focused pure Vitest confirmation of `'=HYPERLINK` neutralization, XLSX `PK` signature, and PDF `%PDF` signature is consistent with the wiring evidence Compliance reviewed.
6. **Governance/definer.** Both lanes corroborated the exact rate/scope/grain decision boundaries, decision codes, the migration `0237` SECURITY DEFINER least-privilege shape, actor pinning, cardinality-only output, and the migration `0036` contractor parity boundary.
7. **Negative space.** Both lanes agree no route-level denial test, no audit-completeness proof, no PDF-completeness proof, and no simultaneous-request race test exists. Dana's additional observation that the permission helper redirects rather than returning route-level 401/403 is accurate and consistent with the row's silence on denial status.
8. **Classification.** Both lanes record `Partially implemented` / `release_candidate_blocker: yes` as unchanged and appropriate.

## 5. Scope-discipline concordance

Dana's evidence-scope boundaries are honest: static probe PASS means enumerated static controls only (including one control that intentionally verifies the field-notice absence); pure Vitest PASS is pure/static scope; the DB-dependent attempt (21 failed / 4 passed) is INCONCLUSIVE for missing local environment — an environment absence, not a product failure; browser E2E was not executed; Windows evidence is non-certifying under the CTO Linux pivot. Compliance concurs with each boundary. The divergence in this assessment is not a scope difference — it is a substantive precision finding, and the correct resolution is the one canon discipline requires: adopt the stricter accurate reading.

## 6. Non-upgrade concordance

Dana's matrix impact assessment — no matrix impact; CO20 remains blocked/canon-incomplete — is consistent with the narrowed posture. Nothing in either lane's evidence supports any CO-objective upgrade, and the RE-DOC-R1 correction obligation reinforces rather than weakens that conclusion: the documentation still requires one precision correction before it can be canonically accepted as fully accurate. Independent Linux/heavy validation remains required for any certification-relevant use.

## 7. Validation evidence

- Compact mechanical probe: **15/15 PASS**, exit `0` — `dana-reports-exports-assessment-probe.txt`
- Structural validator: exit `0` — see validator output capture
- Controlled product/legal surfaces touched by this assessment: **0** (additive lane-evidence only)

No implementation, migration, schema, product code, legal source, generated legal document, export artifact, or database state was authorized, modified, or implied by this assessment. RE-DOC-R1 is a documentation-precision obligation directed at the documentation lane; it authorizes no product change.
