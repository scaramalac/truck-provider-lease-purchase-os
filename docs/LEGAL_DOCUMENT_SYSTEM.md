# Legal Document Lifecycle System

## Implemented scope

The application imports the verified 37-template blank legal package (32 core + 5 supplemental) from `legal-package/` into organization-scoped PostgreSQL records.

Implemented functionality includes:

- searchable and category-filtered legal document library;
- immutable hash-verified HTML, DOCX, and PDF renditions derived from common authoritative structured content;
- browser HTML previews served with restrictive content-security policy and sandboxed iframe rendering;
- authorized DOCX and PDF downloads;
- complete package ZIP generation with per-document checksums and manifest hash;
- transaction-specific contract-package assembly into immutable private document storage;
- version-history records;
- cross-reference and incorporated-exhibit dependency mapping;
- redline diff downloads;
- management/business/attorney/technical approval-decision records;
- automated required-input and counsel-blocker visibility;
- a management decision register populated with 171 workbook decision rows plus explicit program-level management selections;
- append-only decision status events and audit logging; and
- execution-blocking status that is not removed merely because management records a business preference.

## Validation boundary

`npm run validate:legal` performs automated consistency, completeness, commercial-term, prohibited-language, HTML/DOCX source-parity, checksum, and decision-workbook validation. It writes `build/legal-validation.json`.

This validation is not independent attorney approval. Blank transaction fields, unresolved legal decisions, lessor-independence evidence, worker-classification analysis, equipment-financing characterization, and launch gates continue blocking production execution.

## Drafting posture

The package is presented as final-form blank templates pending legal and business approval, not as executed agreements. Automated scans reject competitor references, AI/drafting commentary markers, and unresolved TODO-style drafting language. Genuine transaction-specific fields and execution-blocking status banners are intentionally preserved because they prevent accidental execution and distinguish form fields from missing approvals.

## Provenance

Migrated source artifacts are preserved in `legal-package/`:

- `document-inventory.json`
- `documents-data.json`
- `legal-document-assessments.json`
- `management-decision-workbook.html`
- HTML/DOCX renditions under `documents/`
- redline diffs under `redlines/`

Source baseline: public corrective-review package associated with planning baseline `ac642f47e7367b302e60b31948f8d87bd3bb68c0` and subsequent corrective document package artifacts. The imported files are blank synthetic templates and contain no executed agreements or contractor-private information.
