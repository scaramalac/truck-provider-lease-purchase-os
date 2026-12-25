-- C1-R8 reference-only legal artifact vocabulary.
-- TP-LP-010 (security escrow) is NOT USED operatively in the program: the canon retains
-- the controlled form as regulatory framework documentation only. Representing that
-- retention honestly requires a distinct electronic-signature-eligibility value:
-- the artifact is contractor-package reference material that is never signature-selected
-- and never operative, which is neither internal-only nor pending-counsel eligibility.
-- Existing rows are unaffected; the check is re-created with the extended vocabulary.

alter table legal_document_manifest_entries
  drop constraint if exists legal_document_manifest_entr_electronic_signature_eligibi_check;

alter table legal_document_manifest_entries
  add constraint legal_document_manifest_entr_electronic_signature_eligibi_check
  check (
    electronic_signature_eligibility in (
      'provisional_eligible_pending_counsel',
      'restricted_pending_counsel',
      'not_applicable_internal_only',
      'not_applicable_reference_only'
    )
  );
