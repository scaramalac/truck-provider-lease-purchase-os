-- Legal document catalog, immutable versions, dependency mapping, approvals,
-- package assembly, and management decision register.

create table legal_document_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  document_identifier text not null,
  slug text not null,
  title text not null,
  category text not null,
  purpose text,
  execution_scope text,
  parties text,
  status text not null,
  source_path text,
  source_hash text not null check (source_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, document_identifier),
  unique (organization_id, slug),
  unique (id, organization_id)
);

create table legal_document_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  template_id uuid not null,
  version text not null,
  status text not null,
  counsel_review_status text not null,
  html_content text not null,
  html_sha256 text not null check (html_sha256 ~ '^[0-9a-f]{64}$'),
  docx_bytes bytea not null,
  docx_sha256 text not null check (docx_sha256 ~ '^[0-9a-f]{64}$'),
  source_sections jsonb not null,
  source_hash text not null check (source_hash ~ '^[0-9a-f]{64}$'),
  immutable boolean not null default true,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  superseded_at timestamptz,
  foreign key (template_id, organization_id) references legal_document_templates(id, organization_id),
  unique (organization_id, template_id, version),
  unique (id, organization_id)
);

alter table legal_document_templates
  add column current_version_id uuid;

alter table legal_document_templates
  add foreign key (current_version_id, organization_id) references legal_document_versions(id, organization_id);

create or replace function prevent_immutable_legal_version_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' and OLD.immutable then
    raise exception 'immutable legal document version cannot be deleted';
  end if;
  if TG_OP = 'UPDATE' and OLD.immutable and (
    NEW.version is distinct from OLD.version or
    NEW.html_content is distinct from OLD.html_content or
    NEW.docx_bytes is distinct from OLD.docx_bytes or
    NEW.source_sections is distinct from OLD.source_sections or
    NEW.html_sha256 is distinct from OLD.html_sha256 or
    NEW.docx_sha256 is distinct from OLD.docx_sha256 or
    NEW.source_hash is distinct from OLD.source_hash
  ) then
    raise exception 'immutable legal document version content cannot be changed; create a superseding version';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger prevent_immutable_legal_version_mutation_trigger
before update or delete on legal_document_versions
for each row execute function prevent_immutable_legal_version_mutation();

create table legal_document_dependencies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  template_id uuid not null,
  depends_on_template_id uuid not null,
  dependency_type text not null default 'cross_reference',
  required boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (template_id, organization_id) references legal_document_templates(id, organization_id),
  foreign key (depends_on_template_id, organization_id) references legal_document_templates(id, organization_id),
  unique (organization_id, template_id, depends_on_template_id, dependency_type),
  unique (id, organization_id),
  check (template_id <> depends_on_template_id)
);

create table legal_document_approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  template_id uuid not null,
  version_id uuid not null,
  approval_type text not null check (approval_type in ('management','attorney','business','technical')),
  status text not null default 'pending' check (status in ('pending','approved','rejected','superseded')),
  approver_user_id uuid references users(id),
  decision_text text,
  evidence_document_id uuid,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  foreign key (template_id, organization_id) references legal_document_templates(id, organization_id),
  foreign key (version_id, organization_id) references legal_document_versions(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check ((status = 'pending' and decided_at is null) or (status <> 'pending'))
);

create table contract_package_assemblies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  contract_instance_id uuid,
  package_name text not null,
  status text not null default 'draft' check (status in ('draft','assembled','approved_for_execution','archived','void')),
  manifest jsonb not null,
  manifest_sha256 text not null check (manifest_sha256 ~ '^[0-9a-f]{64}$'),
  package_document_id uuid,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (package_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

create table management_decisions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  decision_identifier text not null,
  document_identifier text,
  affected_agreements text[] not null default '{}',
  affected_calculations text[] not null default '{}',
  affected_workflows text[] not null default '{}',
  description text not null,
  category text not null,
  responsible_approver text not null,
  required_evidence text not null,
  legal_significance text not null,
  financial_significance text not null default 'not_assessed',
  available_alternatives jsonb not null default '[]',
  recommended_resolution text,
  status text not null default 'open' check (status in ('open','management_selected','pending_counsel','pending_accounting','resolved','deferred','not_applicable')),
  execution_blocking boolean not null default true,
  resolution_text text,
  resolved_by uuid references users(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, decision_identifier),
  unique (id, organization_id),
  check ((resolved_at is null and resolution_text is null) or (resolved_at is not null and resolution_text is not null))
);

create table management_decision_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  management_decision_id uuid not null,
  actor_user_id uuid references users(id),
  event_type text not null,
  before_status text,
  after_status text,
  notes text,
  created_at timestamptz not null default now(),
  foreign key (management_decision_id, organization_id) references management_decisions(id, organization_id),
  unique (id, organization_id)
);

create trigger management_decision_events_append_only before update or delete on management_decision_events
for each row execute function prevent_update_delete();

-- Tenant isolation. Legal templates/decisions are management-internal; contractors do not receive direct table access.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'legal_document_templates','legal_document_versions','legal_document_dependencies','legal_document_approvals',
    'contract_package_assemblies','management_decisions','management_decision_events'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_management_isolation on %I using ((public.app_actor_type() = ''system'' or organization_id = public.app_current_organization_id()) and public.app_actor_type() <> ''contractor'') with check ((public.app_actor_type() = ''system'' or organization_id = public.app_current_organization_id()) and public.app_actor_type() <> ''contractor'')', table_name);
  end loop;
end $$;
