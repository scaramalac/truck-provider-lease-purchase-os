alter table legal_workflow_instances
  add column if not exists fact_provenance jsonb not null default '[]'::jsonb,
  add column if not exists missing_fact_sources jsonb not null default '[]'::jsonb,
  add constraint legal_workflow_instances_fact_provenance_array check (jsonb_typeof(fact_provenance) = 'array'),
  add constraint legal_workflow_instances_missing_fact_sources_array check (jsonb_typeof(missing_fact_sources) = 'array');
