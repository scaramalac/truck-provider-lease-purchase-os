# Lane Evidence — Uploaded Legal Evidence Supporting-Control Repair

**Date:** 2026-12-18
**Lane:** technical-writer
**Cycle:** 40
**Row:** supporting control — Uploaded legal evidence
**Classification:** not applicable (supporting-control rows carry no CSV classification; totals unchanged)

## Scope

Single-row documentation-truth repair of the "Uploaded legal evidence" supporting-control row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`. Supporting rows have no `P11-*` CSV counterpart, so the CSV is untouched. No product, test, script, migration, legal-package, or docs/evidence files were modified.

## Audit basis

- `db/migrations/0141_document_upload_idempotency.sql`: key format check plus partial unique index on `(organization_id, idempotency_key)`.
- `db/migrations/0142_document_upload_identity_immutability.sql`: keyed rows cannot be deleted; any mutation of key/storage/tenant/owner/payload-hash/classification/uploader/scan/visibility metadata raises. `0143` extends scope immutability.
- `lib/actions/documents.ts`: bytes validated/scanned before the preliminary retry check; precheck precedes `storeDocumentBytes`; stored SHA-256 must match the input hash or the uncommitted object is deleted and the action throws; `deleteUncommittedDocumentObject` also runs on processing failure and on non-created outcomes.
- `lib/documents/upload.ts`: `sameUpload` compares thirteen identity/payload fields; exact retries write append-only `document.upload_duplicate_retry` audit and return the original row; changed-payload reuse writes `document.upload_idempotency_conflict`; scan events and `document.uploaded`/`document.uploaded_quarantined` audit are written only for created rows; suspicious/infected inserts set `quarantined_at`.
- `tests/unit/document-upload-idempotency.test.ts` lines 44/74/94/119/128 pin exact concurrent retry, changed-key rejection, immutable identity, integrity-verified cleanup, malformed-key/uniqueness behavior.
- `tests/unit/document-storage.test.ts` / `tests/unit/document-security.test.ts` pin fail-closed type validation and scan/quarantine classification.
- `scripts/backup-restore-test.ts` lines 194-210: restore verification counts and records orphaned storage files as evidence but performs no remediation; no production orphan-reconciliation control exists.

## Corrections applied

1. Replaced the terse single-clause implementation description with exact mechanics: migration layers, undeletable/immutable keyed rows, precheck-before-storage ordering, SHA-256 integrity verification, integrity-verified uncommitted cleanup, exact-vs-conflict retry evidence separation, scan/upload audit written only for created rows, quarantine-at-insert.
2. Replaced the generic "Document/evidence tests" reference with exact test-file names and their distinct coverage.
3. Documented the backup/restore orphan-detection evidence precisely: detection exists as verification evidence without remediation, preserving the accurate central gap that production orphan reconciliation remains missing.
4. Refined final status wording accordingly.

## Validation

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50…`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals unchanged.
- Matrix remains uniform CRLF with zero lone LF/CR and zero trailing-whitespace lines; diff confined to the one supporting row.

## CTO canon read this cycle

`control-floor-corroboration-alignment-2026-12-19.md`, `control-oracle-repin-addendum-2026-12-19.md`, `control-oracle-repin-second-addendum-2026-12-19.md`, `gitignore-evidence-hazard-repair-2026-12-19.md`, `supplementation-contradiction-and-chronology-adjudication-2026-12-19.md`, `vpk-v3-residuals-adjudication-2026-12-19.md` — binding-run oracle/control-verification machinery; none affect these documentation facts. The only non-lane intervening change was the CTO-canon-directed `.gitignore` evidence-hazard repair, which does not affect implementation behavior documented in this matrix.
