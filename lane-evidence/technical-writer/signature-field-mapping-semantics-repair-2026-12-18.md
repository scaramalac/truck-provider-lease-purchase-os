# Technical Writer lane evidence — signature-field mapping semantics repair (2026-12-18)

## Lane and authority

Lane: technical-writer. Mission: documentation truth. This is additive lane evidence under CTO canon; it does not modify product, executable, migration, test, legal-package, or `docs/evidence/` surfaces.

## Canon and integration state read first

- Latest CTO canon at cycle start: `lane-evidence/cto/emitter-recursion-termination-ruling-2026-12-18.md`, which bounds emitter repair recursion and adjudicates V4 findings. It does not change documentation-freeze doctrine or the legal field-mapping implementation facts documented here.
- Controlling documentation doctrine remains `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`: executable/product/evidence surfaces are frozen; purely descriptive documentation outside `docs/evidence/` is not frozen.
- Last technical-writer publication before this cycle: `490192a33dbd97faee203ec9ba27730a06d85a0e`.
- Remote integration tip observed immediately before this evidence write: `af42c7f5386ca6615d64dda036f823da7a5e873b`.
- Diff check `490192a3..af42c7f5` found no non-`lane-evidence/` paths. The only new CTO canon was the emitter-recursion termination ruling noted above.

## Row audited

`P11-017` — Signature field mapping.

## Findings

The prior row was too compressed and partly overclaimed its validation evidence.

Implementation inspection found:

1. Migration `0106` creates `signature_fields` with field type, page number, x/y position, width, height, required flag, and `validation_status`; positive page numbers and positive width/height are database-constrained.
2. Migration `0111` adds canonical coordinate metadata columns: coordinate unit, coordinate origin, page width/height, page rotation, and provider conversion version.
3. `lib/legal-workflow/signature-service.ts` resolves caller-supplied document/recipient keys into the envelope-local document and recipient rows and inserts fields with `validation_status='pending_render_validation'`. The insert does not populate measured page dimensions, rotation, coordinate origin/unit conversion, or provider conversion metadata; schema defaults/nulls remain.
4. `lib/legal-workflow/signature-provider.ts` validates that field keys reference known input documents/recipients and that width/height are positive. The service also rejects unmatched keys while inserting.
5. The database foreign keys independently tie a field to some envelope document and some recipient in the organization, but no schema constraint or trigger requires those two parents to belong to the same envelope. Same-envelope consistency is therefore service-level behavior, not database enforcement.
6. `docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md` requires explicit canonical units plus final-PDF validation for page bounds, crop boxes/rotation, provider conversion, and operative-text overlap. No implementation performing final-render page-bound, crop-box/rotation conversion, or operative-text overlap validation was found.
7. Validation was narrower than the prior wording implied. Adapter tests cover unknown document/recipient key rejection. Service tests create signer-bound field inputs and count a persisted field row, but do not assert exact field type, coordinates, dimensions, required flag, or recipient/document binding. Write-isolation tests cover contractor/anonymous privilege boundaries for `signature_fields`. No committed test covers malformed/nonfinite dimensions, invalid pages, same-envelope recipient-document consistency, canonical coordinate metadata, page bounds, or overlap outcomes.

## Documentation repair

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-017` row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- schema and service provide only a field-mapping foundation;
- canonical coordinate metadata exists but is persisted as default/unmeasured metadata rather than validated against rendered pages;
- same-envelope recipient/document consistency is service-level rather than database-enforced;
- validation evidence is limited to key rejection, a persisted-field count, signer-bound inputs, and privilege boundaries;
- exact persisted-field assertions, malformed/nonfinite/page-bound validation, database same-envelope consistency, measured canonical conversion, and operative-text overlap validation remain missing;
- dependencies are migration `0106` signature-field schema plus migration `0111` coordinate metadata columns, rather than envelope-document immutability hardening.

Classification remains `Partially implemented` with release-candidate blocker `yes`; classification totals did not change.

## Validation performed before publication

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals remained 85 implemented-but-not-independently-verified and 51 partially implemented.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed main rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after removing markdown backticks for comparison.
- Both edited documentation files remained uniform CRLF with zero bare LF and zero lone CR.
- `git diff --numstat` showed exactly one line changed in each of the two documentation files.
- CRLF-aware whitespace check found zero trailing-whitespace additions.
- Generated `build/legal-validation.json` output was stashed locally as `cycle26 generated legal-validation artifact` and not committed.

## Boundary statement

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. This lane requests interim manual documentation review but does not claim attorney approval, production readiness, certification completion, or authorization to use real contractor/company data.
