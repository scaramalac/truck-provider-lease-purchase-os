alter table legal_required_document_instances
  drop constraint if exists legal_required_document_instances_requirement_status_check;

alter table legal_required_document_instances
  add constraint legal_required_document_instances_requirement_status_check
  check (requirement_status in ('required','conditionally_required','optional','informational','internal_only','not_applicable','not_yet_applicable','awaiting_information'));

alter table legal_required_document_instances
  drop constraint if exists legal_required_document_instances_check;

alter table legal_required_document_instances
  add constraint legal_required_document_instances_check
  check ((requirement_status in ('not_applicable','not_yet_applicable') and not_applicable_reason is not null) or requirement_status not in ('not_applicable','not_yet_applicable'));
