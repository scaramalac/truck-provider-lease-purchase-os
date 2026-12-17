-- TP-LP-010 is retained as a reference-only regulatory framework artifact.
-- The manifest therefore needs a first-class non-execution eligibility value;
-- it must not be coerced into internal-only or provisional signing states.

alter table legal_document_manifest_entries
  drop constraint if exists legal_document_manifest_entr_electronic_signature_eligibi_check;

alter table legal_document_manifest_entries
  add constraint legal_document_manifest_entr_electronic_signature_eligibi_check
  check (electronic_signature_eligibility in (
    'provisional_eligible_pending_counsel',
    'restricted_pending_counsel',
    'not_applicable_internal_only',
    'not_applicable_reference_only'
  ));
