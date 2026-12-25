select set_config('app.actor_type','system',true);

-- H-0 canon compliance: evidentiary financing-election and related-party matrix artifacts
-- (spec section 4). Two transaction-scoped immutable artifact kinds, both strictly
-- insert-only append-only:
--
-- H0-R1 contractor_financing_election_artifacts: the contractor-facing exactly-one
-- equipment-structure election. No preselected default state is representable — a row
-- exists only through affirmative contractor action with session evidence, typed
-- affirmation, exact artifact/template version, canonical payload hash, and evidence
-- reference. Corrections before signing are new rows in a supersession chain; content
-- is never updated or deleted. The active election is the chain tip: exactly one root
-- election (supersedes_id null) per contract instance is enforced by partial unique
-- index, and every superseding row must reference an existing row of the same chain.
--
-- H0-R2 transaction_related_party_matrix_artifacts: the immutable transaction-scoped
-- TP-LP-048 canonical matrix artifact. Row-level facts live inside the canonical JSON
-- document. The content hash is sha256 over the strict canonical serialization;
-- generation stores artifact id/version/hash rather than free text and rendering
-- verifies the hash before presentation/signing. A corrected matrix is a new version
-- row; existing versions are never updated or deleted.

create table if not exists contractor_financing_election_artifacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contract_instance_id uuid not null,
  contractor_id uuid not null,
  tractor_equipment_unit_id uuid,
  trailer_equipment_unit_id uuid,
  structure text not null check (structure in ('contractor_owned','independent_third_party_financing','equipment_group_in_house')),
  provider_legal_name text,
  provider_address text,
  provider_email text,
  actor_user_id uuid not null references users(id),
  session_token_hash text not null,
  affirmation_text text not null check (btrim(affirmation_text) <> ''),
  affirmed_at timestamptz not null default now(),
  artifact_template_version text not null check (btrim(artifact_template_version) <> ''),
  canonical_payload_hash text not null check (canonical_payload_hash ~ '^[0-9a-f]{64}$'),
  evidence_reference text not null check (btrim(evidence_reference) <> ''),
  supersedes_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (tractor_equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (trailer_equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (supersedes_id, organization_id) references contractor_financing_election_artifacts(id, organization_id),
  unique (id, organization_id),
  check (
    structure = 'contractor_owned'
    or (provider_legal_name is not null and btrim(provider_legal_name) <> '' and provider_address is not null and btrim(provider_address) <> '')
  )
);

-- exactly one root election per contract instance; supersession chains branch nowhere
create unique index if not exists contractor_financing_election_one_root
  on contractor_financing_election_artifacts(organization_id, contract_instance_id) where supersedes_id is null;
-- a superseded row may be superseded exactly once (linear chain, no branching)
create unique index if not exists contractor_financing_election_linear_chain
  on contractor_financing_election_artifacts(organization_id, supersedes_id) where supersedes_id is not null;

create trigger contractor_financing_election_append_only before update or delete on contractor_financing_election_artifacts
for each row execute function prevent_update_delete();

create table if not exists transaction_related_party_matrix_artifacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contract_instance_id uuid not null,
  version integer not null check (version >= 1),
  canonical_json text not null check (btrim(canonical_json) <> ''),
  content_sha256 text not null check (content_sha256 ~ '^[0-9a-f]{64}$'),
  counsel_review_status text not null default 'unreviewed' check (counsel_review_status in ('unreviewed','under_review','approved_with_controls','rejected')),
  execution_blocking boolean not null default true,
  created_by uuid references users(id),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  unique (organization_id, contract_instance_id, version),
  unique (id, organization_id)
);

create trigger transaction_related_party_matrix_append_only before update or delete on transaction_related_party_matrix_artifacts
for each row execute function prevent_update_delete();


-- tenant isolation: elections are contractor-written (own rows only), management org-scoped,
-- system full; matrix artifacts are system-written, org-scoped readable.
alter table contractor_financing_election_artifacts enable row level security;
alter table contractor_financing_election_artifacts force row level security;
create policy contractor_financing_election_actor_isolation on contractor_financing_election_artifacts
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  );

alter table transaction_related_party_matrix_artifacts enable row level security;
alter table transaction_related_party_matrix_artifacts force row level security;
create policy transaction_related_party_matrix_actor_isolation on transaction_related_party_matrix_artifacts
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id())
  )
  with check (
    public.app_actor_type()='system'
  );

-- runtime privilege governance registration (0221 alignment requires every
-- prevent_update_delete table to carry explicit per-actor-class policy rows).
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,privilege_mode,rationale,'0251'
  from (
    values
      ('contractor_financing_election_artifacts','management','read_only'),
      ('contractor_financing_election_artifacts','contractor','append_only'),
      ('contractor_financing_election_artifacts','system','append_only'),
      ('contractor_financing_election_artifacts','anonymous','no_access'),
      ('transaction_related_party_matrix_artifacts','management','read_only'),
      ('transaction_related_party_matrix_artifacts','contractor','read_only'),
      ('transaction_related_party_matrix_artifacts','system','append_only'),
      ('transaction_related_party_matrix_artifacts','anonymous','no_access')
  ) rows(table_name,actor_class,privilege_mode)
  cross join lateral (
    values ('H-0 financing election and related-party matrix artifacts are immutable append-only canonical evidence; elections are contractor-written, matrix artifacts system-written')
  ) rationale(rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;
