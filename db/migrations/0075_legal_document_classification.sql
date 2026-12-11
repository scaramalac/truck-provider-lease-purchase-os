alter table legal_document_templates
  add column document_classification text not null default 'operative_agreement'
  check (document_classification in ('operative_agreement','contractor_disclosure','administrative_form','internal_policy'));
