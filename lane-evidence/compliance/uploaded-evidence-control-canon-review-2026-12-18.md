# Compliance Canon Review — Uploaded Legal Evidence Supporting-Control Documentation Repair

**Date:** 2026-12-18
**Lane:** compliance
**Review type:** documentation-truth canon review (supporting-control matrix row; no CSV counterpart)
**Reviewed commit:** `a8c331943f0d91f500f2e39e0abbda20523f8c16` — `docs(technical-writer): correct uploaded legal evidence control semantics`
**Parent commit:** `20098933858ce1f86b45ac80cc94fdc6edbdef89`
**Reviewed artifact:** `lane-evidence/technical-writer/uploaded-legal-evidence-control-repair-2026-12-18.md`

## Verdict

**PASS as documentation-truth repair.**

This review assesses only whether the repaired matrix row accurately describes implemented behavior and accurately bounds absence. It does not approve production readiness, completeness of document-upload controls, legal sufficiency, or security posture.

## Exact reviewed identities

Canonical LF identities of the reviewed commit's artifacts:

| file | canonical LF sha256 | bytes | LF lines |
|---|---|---|---|
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `91e0333a99147506e2a7fd86555cfc864e8a112d6a11de1cb69dc386dbe1b969` | 63,446 | 66 |
| `lane-evidence/technical-writer/uploaded-legal-evidence-control-repair-2026-12-18.md` | `1d6ffc27b0f573cdaf3905a1262459ef4a12405927ecaab65268109531a3498d` | 4,260 | 40 |

The committed blobs are LF-only (zero CR bytes). The artifact's own statement that the matrix "remains uniform CRLF" describes the working-tree encoding on the technical-writer host, not the committed bytes; this is the recurring cross-host line-ending caveat already documented in prior Compliance reviews and does not impair the committed artifact.

## Scope verification

The commit changed exactly two paths — the traceability matrix md and the repair artifact. Critically, the technical writer correctly identified that the "Uploaded legal evidence" row is a **supporting-control row with no `P11-*` CSV counterpart**: the CSV was untouched, and the traceability totals therefore remain unchanged. Compliance independently confirmed: the commit's diff-tree contains no CSV modification, and the phase12 validator passes with the same 175-requirement totals. Zero controlled product/legal implementation surfaces (`app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, `docs/evidence/`) were touched.

## Load-bearing claim corroboration

Compliance independently verified every load-bearing factual claim in the repaired row and artifact against the current integration working tree:

1. **Migration `0141` exact shape.** `document_objects_idempotency_key_format` CHECK constraint exists with the exact regex `^[A-Za-z0-9_-]{16,128}$` permitting NULL, plus the partial unique index `document_objects_idempotency_key_idx`.
2. **Migrations `0142`/`0143` immutability.** `0142` raises on deletion of keyed rows ("idempotent document upload evidence cannot be deleted") and on identity-metadata mutation ("idempotent document upload identity metadata is immutable") via a before-update-or-delete trigger on `document_objects`. `0143` extends immutability to scope fields. The row's "undeletable / database-immutable" claim is accurate.
3. **Action ordering and integrity.** In `lib/actions/documents.ts` the byte scan (`scanDocumentBytesLocally(file.type, bytes)`) precedes object storage, `storeDocumentBytes` precedes the stored-SHA-256 comparison, and the integrity check `stored.sha256 !== inputWithoutStorage.sha256` triggers `deleteUncommittedDocumentObject` cleanup and a throw. Cleanup also runs on processing failure and whenever `upload.status !== 'created'`. The row's "prechecks retries before object storage," "SHA-256 integrity verification," and "integrity-verified uncommitted-object cleanup" claims are accurate in ordering and consequence.
4. **Retry/conflict separation.** `lib/documents/upload.ts` `sameUpload` compares **exactly thirteen identity/payload fields** (Compliance counted the chained `===` comparisons), and the exact-vs-conflict fork writes `document.upload_duplicate_retry` or `document.upload_idempotency_conflict` as claimed. The artifact's thirteen-field claim is exact, not approximate.
5. **Created-only audit and quarantine.** Scan events and `document.uploaded`/`document.uploaded_quarantined` audit are written only for created rows; suspicious/infected inserts set `quarantined_at`. Accurate.
6. **Orphan detection without remediation.** `scripts/backup-restore-test.ts` computes `orphanedFiles` as restore-verification evidence and performs no remediation; no production orphan-reconciliation control exists anywhere in the codebase. The row's preservation of the central gap — "production object-byte orphan reconciliation/remediation remains missing" — is accurate and correctly prevents a false completeness reading.

## Residual disclosures

None of these defeat the documentation-truth verdict; they bound what the accurate row does and does not establish:

- Idempotency-key uniqueness is a *partial* index scoped to `(organization_id, idempotency_key)`; cross-tenant isolation relies on that tenant scoping plus the immutability triggers. The row does not misstate this.
- Scan effectiveness, storage-backend correctness, and deletion-integrity under failure injection are test-pinned but not production-proven; the row claims implementation, not production assurance.
- The missing production orphan-reconciliation control remains an open implementation gap visible to downstream canon consumers; this review does not authorize building it.

## Validation evidence

- Compact canon probe (`lane-evidence/compliance/probe-uploaded-evidence-control-review.py`): **22/22 PASS**, exit `0`, exact artifact/row hash identities verified, row stability at integration head verified.
- Static validation at reviewed-head working tree: `phase11-legal-manifest` + `phase12-traceability` vitest 31/31; `validate:legal` passed (49 documents, 185 decision rows); migration-list conformant (244 migrations); phase12 traceability validator passed (175 requirements, totals unchanged).
- Structural validator (`lane-evidence/compliance/validate-uploaded-evidence-control-review.py`): exit `0`, `errors=0`.

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. Compliance's review authority extends only to canon truth-adjudication; the row remains subject to whatever production-readiness adjudication other lanes or the CTO may apply.
