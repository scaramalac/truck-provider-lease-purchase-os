select set_config('app.actor_type','system',true);

alter table contract_generated_documents
  add column if not exists unresolved_fields jsonb not null default '[]'::jsonb,
  add constraint contract_generated_documents_unresolved_fields_array check (jsonb_typeof(unresolved_fields) = 'array');
