select set_config('app.actor_type','system',true);

create table if not exists generated_document_presentation_approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  required_document_instance_id uuid not null,
  generated_document_id uuid not null,
  template_snapshot_id uuid not null,
  generated_html_sha256 text not null check (generated_html_sha256 ~ '^[0-9a-f]{64}$'),
  decision text not null check (decision in ('approved_for_presentation')),
  actor_user_id uuid not null references users(id),
  actor_type text not null check (actor_type in ('management','system')),
  business_presentation_approval boolean not null,
  counsel_presentation_approval boolean not null,
  unresolved_field_certification jsonb not null,
  approval_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  foreign key (generated_document_id, organization_id) references contract_generated_documents(id, organization_id),
  foreign key (template_snapshot_id, organization_id) references contract_template_version_snapshots(id, organization_id),
  unique (id, organization_id),
  unique (organization_id, required_document_instance_id, generated_document_id),
  check (business_presentation_approval and counsel_presentation_approval),
  check (jsonb_typeof(unresolved_field_certification) = 'object'),
  check (jsonb_typeof(approval_payload) = 'object')
);

comment on table generated_document_presentation_approvals is 'Append-only synthetic harness approvals tying a specific generated artifact hash/template snapshot to a presentation decision. These rows are workflow-fidelity evidence only and are not independent attorney or production execution approval.';

create trigger generated_document_presentation_approvals_append_only
before update or delete on generated_document_presentation_approvals
for each row execute function prevent_update_delete();

alter table generated_document_presentation_approvals enable row level security;
alter table generated_document_presentation_approvals force row level security;
create policy generated_document_presentation_approvals_management_all on generated_document_presentation_approvals
  using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));

create index generated_document_presentation_approvals_workflow_idx on generated_document_presentation_approvals(organization_id,workflow_instance_id,required_document_instance_id);


insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version) values
  ('generated_document_presentation_approvals','management','append_only','generated-document presentation approval evidence is immutable','0250'),
  ('generated_document_presentation_approvals','system','append_only','generated-document presentation approval evidence is immutable for controlled system lanes','0250'),
  ('generated_document_presentation_approvals','contractor','read_only','generated-document presentation approval evidence is internal workflow evidence for contractor request actors','0250'),
  ('generated_document_presentation_approvals','anonymous','read_only','generated-document presentation approval evidence is internal workflow evidence for anonymous request actors','0250')
on conflict(table_name,actor_class) do nothing;
