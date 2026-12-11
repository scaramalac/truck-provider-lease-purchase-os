# Legal Document Lifecycle System

## Implemented scope

The application imports the verified 41-template blank legal package from `legal-package/` into organization-scoped PostgreSQL records.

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
- a management decision register populated with 185 workbook decision rows plus explicit program-level management selections;
- append-only decision status events and audit logging; and
- execution-blocking status that is not removed merely because management records a business preference.

## In-house financing posture

Equipment Group LLC in-house financing is modeled as a proposed, execution-blocked structure. Equipment Group is not described as independent unless verified ownership, management, control, guarantee, financing-support, family/proxy/nominee and decision-independence evidence supports that conclusion and counsel approves it. Contractor-facing transaction inputs distinguish independent third-party financing from Equipment Group financing, require a factual related-party summary, preserve lawful financing alternatives, and preserve direct equipment-payment continuation after carrier exit where legally feasible. Confidential acquisition economics remain internal management data; required selling-price, total-payment, financing-cost, balance and ownership disclosures remain contractor-facing.

## Validation boundary

`npm run validate:legal` performs automated consistency, completeness, commercial-term, prohibited-language, HTML/DOCX source-parity, checksum, and decision-workbook validation. It writes `build/legal-validation.json`.

This validation is not independent attorney approval. Blank transaction fields, unresolved legal decisions, financing-provider independence or affiliated-relationship evidence, worker-classification analysis, true-lease/conditional-sale/secured-financing characterization, licensing/tax/title/UCC analysis, and launch gates continue blocking production execution.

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
