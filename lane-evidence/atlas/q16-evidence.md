# ATLAS Q16 evidence — legal package amendment governance spec

Date: 2026-12-16
Artifact: `docs/legal-amendment-governance-spec.md`

## Grounding inputs (verified directly at integration tip)

- `db/migrations/0106_legal_workflow_foundation.sql`: `legal_workflow_versions` with version_number uniqueness; `prevent_immutable_legal_workflow_version_mutation()` trigger raising exact errors on update/delete — immutable versions are machine-enforced, spec section 1 accurate.
- `lib/legal-package.ts:135`: `immutable legal version content mismatch` thrown on re-import drift — content-hash pinning machine-enforced.
- Same migration: `executed_pdf_sha256`/`completion_certificate_sha256` 64-hex check constraints — execution evidence byte-pinned.
- `legal_workflow_definitions.current_version_id` explicit allocation pointer — section 2.3 doctrine matches schema semantics.
- Consent records carry `consent_document_version` (grep hit in signature-service) — consent attaches to version.
- RR-026 CDM-001/CDM-005 cross-references for adverse-direction amendments.
- `docs/phase11-execution-gate-uat-scripts.md` regression requirement in validation-suite section.
- Escrow machine/canon divergence from assurance register cited as canonical interaction-scan motivation.

## Structure verification

- Version pinning doctrine: 5 rules (never-change, per-instance granularity, allocation-pointer semantics, rollback-as-new-version, monotonic gapless).
- Material vs clerical: clerical narrow-class with hard never-clerical rule; material default; adverse-direction special subclass with heightened review.
- Re-execution: 5-state stage table (not-presented through terminated) with void-and-regenerate doctrine, no-retroactivity absolute rule; 4 prohibited practices; 5-element re-execution evidence package.
- Approval role matrix: 4 rows (clerical/material/material-adverse/emergency) with separation requirements and hash-bound counsel approval.
- Validation-suite testing: 6 pre-adoption gates including diff audit and interaction scan.
- Template lineage: 5 audit-trail rules with reconstruction-drill recommendation.
- Non-authorization: opening + section-8 restatement; explicit note that all 49 documents remain execution-blocked.

## Boundary

Documentation artifact only; no legal advice, no amendment authorized.
