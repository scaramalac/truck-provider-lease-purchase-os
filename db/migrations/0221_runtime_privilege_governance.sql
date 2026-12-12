-- Declarative runtime privilege governance for append-only evidence/financial tables
-- and SECURITY DEFINER function execution. Future migrations that add governed
-- objects must update these registries in the same migration.

-- Election consent validation serialized through a row write lock on immutable
-- evidence_references. Runtime least privilege cannot grant UPDATE on that immutable
-- evidence table, so preserve the serialization boundary with a transaction-scoped
-- advisory lock before reading the same evidence row. The validation logic is
-- otherwise intentionally identical to migration 0177.

create or replace function validate_ancillary_election_consent()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  evidence_row record;
  service_row record;
  version_row record;
  election_start date;
begin
  if TG_OP = 'UPDATE' then
    if NEW.contractor_id is distinct from OLD.contractor_id
      or NEW.service_catalog_id is distinct from OLD.service_catalog_id
      or NEW.price_version_id is distinct from OLD.price_version_id
      or NEW.consent_evidence_reference_id is distinct from OLD.consent_evidence_reference_id
      or NEW.terms_disclosure_hash is distinct from OLD.terms_disclosure_hash
      or NEW.election_request_key is distinct from OLD.election_request_key
      or NEW.terms_disclosure_payload is distinct from OLD.terms_disclosure_payload
      or NEW.terms_disclosure_canonical is distinct from OLD.terms_disclosure_canonical
      or NEW.affirmative_election is distinct from OLD.affirmative_election then
      raise exception 'ancillary election identity, pricing and consent evidence are immutable';
    end if;
  end if;

  if NEW.status in ('elected_pending_activation','active') then
    if NEW.affirmative_election is not true then
      raise exception 'active ancillary elections require affirmative election';
    end if;
    if NEW.consent_evidence_reference_id is null or NEW.terms_disclosure_hash is null then
      raise exception 'active ancillary elections require typed consent evidence for exact disclosed terms';
    end if;
    if nullif(btrim(coalesce(NEW.election_request_key, '')), '') is null then
      raise exception 'active ancillary elections require a durable election request key';
    end if;
    if NEW.terms_disclosure_payload is null or jsonb_typeof(NEW.terms_disclosure_payload) <> 'object' then
      raise exception 'active ancillary elections require an immutable exact terms disclosure payload';
    end if;
    if NEW.terms_disclosure_canonical is null or length(NEW.terms_disclosure_canonical) = 0 then
      raise exception 'active ancillary elections require immutable exact terms disclosure content';
    end if;
    if NEW.terms_disclosure_payload is distinct from NEW.terms_disclosure_canonical::jsonb then
      raise exception 'ancillary election disclosure payload is not equivalent to exact disclosure content';
    end if;
    if encode(digest(NEW.terms_disclosure_canonical, 'sha256'), 'hex') is distinct from NEW.terms_disclosure_hash then
      raise exception 'ancillary election terms hash does not match exact disclosure content';
    end if;

    perform pg_advisory_xact_lock(hashtextextended(NEW.organization_id::text||':'||NEW.consent_evidence_reference_id::text, 0));
    select * into evidence_row
      from public.evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.consent_evidence_reference_id;
    if not found then
      raise exception 'ancillary election consent evidence must belong to the same organization';
    end if;
    if evidence_row.evidence_type not in ('contractor_consent','disclosure_acknowledgment') then
      raise exception 'ancillary election requires contractor consent or disclosure acknowledgment evidence';
    end if;
    if evidence_row.contractor_id is distinct from NEW.contractor_id then
      raise exception 'ancillary election consent evidence contractor lineage mismatch';
    end if;
    if evidence_row.document_object_id is null and evidence_row.evidence_hash <> NEW.terms_disclosure_hash then
      raise exception 'ancillary election consent evidence does not match exact disclosed terms hash';
    end if;
    if evidence_row.subject_content_hash is distinct from NEW.terms_disclosure_hash then
      raise exception 'ancillary election consent evidence is not bound to exact disclosed terms';
    end if;
    if evidence_row.idempotency_key is null or evidence_row.idempotency_key is distinct from NEW.election_request_key then
      raise exception 'ancillary election request key must match consent evidence lineage';
    end if;
    if evidence_row.effective_start is distinct from NEW.effective_start then
      raise exception 'ancillary election effective start does not match consent evidence';
    end if;
    if (evidence_row.document_object_id is not null or nullif(btrim(coalesce(evidence_row.external_reference, '')), '') is not null)
      and coalesce((
        select verification.event_type
          from public.approval_events verification
         where verification.organization_id=NEW.organization_id
           and verification.subject_type='evidence_reference'
           and verification.subject_id=NEW.consent_evidence_reference_id
           and verification.approval_scope='evidence'
         order by verification.created_at desc
         limit 1
      ), '') <> 'verified' then
      raise exception 'custodial consent evidence requires current independent verification before election reliance';
    end if;
    if exists (
      select 1
        from public.contractor_service_elections existing
       where existing.organization_id=NEW.organization_id
         and existing.consent_evidence_reference_id=NEW.consent_evidence_reference_id
         and existing.election_request_key is distinct from NEW.election_request_key
         and (TG_OP='INSERT' or existing.id is distinct from NEW.id)
    ) then
      raise exception 'ancillary consent evidence cannot be reused across distinct election requests';
    end if;

    select * into service_row
      from public.ancillary_service_catalog
     where organization_id=NEW.organization_id
       and id=NEW.service_catalog_id;
    if not found then
      raise exception 'ancillary election service must belong to the same organization';
    end if;
    if TG_OP = 'INSERT' and NEW.status='active' and current_setting('app.actor_type', true)='contractor' then
      raise exception 'contractor-directed ancillary elections cannot initially use active status';
    end if;
    if TG_OP <> 'UPDATE' then
      if service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved') then
        raise exception 'ancillary election requires an active legally approved service';
      end if;
    elsif OLD.status is distinct from NEW.status then
      if service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved') then
        raise exception 'ancillary election requires an active legally approved service';
      end if;
    end if;

    select * into version_row
      from public.contractor_ancillary_price_options
     where organization_id=NEW.organization_id
       and price_version_id=NEW.price_version_id;
    if not found then
      raise exception 'ancillary election requires an approved contractor-visible price version';
    end if;
    if version_row.service_catalog_id is distinct from NEW.service_catalog_id then
      raise exception 'ancillary election price version does not belong to the selected service';
    end if;
    if NEW.terms_disclosure_payload->'service'->>'id' is distinct from NEW.service_catalog_id::text then
      raise exception 'ancillary election disclosure payload service lineage mismatch';
    end if;
    if NEW.terms_disclosure_payload->'priceVersion'->>'id' is distinct from NEW.price_version_id::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'version' is distinct from version_row.version::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'contractorPriceCents' is distinct from version_row.contractor_price_cents::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'billingFrequency' is distinct from version_row.billing_frequency
      or NEW.terms_disclosure_payload->'priceVersion'->>'cancellationProrationMethod' is distinct from version_row.cancellation_proration_method
      or NEW.terms_disclosure_payload->'priceVersion'->>'termsSummary' is distinct from version_row.terms_summary
      or NEW.terms_disclosure_payload->'priceVersion'->>'effectiveFrom' is distinct from version_row.effective_from::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'effectiveTo' is distinct from version_row.effective_to::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'versionHash' is distinct from version_row.version_hash then
      raise exception 'ancillary election disclosure payload does not match the approved price version';
    end if;
    election_start := coalesce(NEW.effective_start, current_date);
    if election_start < version_row.effective_from or (version_row.effective_to is not null and election_start >= version_row.effective_to) then
      raise exception 'ancillary election effective date is outside the approved price version term';
    end if;
  end if;
  return NEW;
end;
$$;

create table if not exists runtime_table_privilege_policy (
  table_name text primary key check (table_name ~ '^[a-z][a-z0-9_]*$'),
  privilege_mode text not null check (privilege_mode in ('append_only','read_only')),
  rationale text not null,
  migration_version text not null,
  created_at timestamptz not null default now()
);

create table if not exists runtime_security_definer_function_policy (
  function_identity text primary key,
  allow_runtime_execute boolean not null,
  rationale text not null,
  migration_version text not null,
  created_at timestamptz not null default now()
);

insert into runtime_table_privilege_policy(table_name,privilege_mode,rationale,migration_version) values
  ('runtime_table_privilege_policy','read_only','privilege policy is migration-maintained metadata','0221'),
  ('runtime_security_definer_function_policy','read_only','function policy is migration-maintained metadata','0221'),
  ('ancillary_charge_ledger_links','append_only','ancillary financial ledger linkage is immutable evidence','0221'),
  ('ancillary_service_financial_events','append_only','ancillary financial facts are immutable','0221'),
  ('approval_events','append_only','approval lifecycle evidence is immutable','0221'),
  ('audit_events','append_only','tamper-evident audit history is immutable','0221'),
  ('contract_template_version_snapshots','append_only','contract template evidence snapshots are immutable','0221'),
  ('contractor_lifecycle_events','append_only','contractor lifecycle evidence is immutable','0221'),
  ('document_scan_events','append_only','document scan evidence is immutable','0221'),
  ('electronic_consent_records','append_only','electronic consent evidence is immutable','0221'),
  ('equipment_history_events','append_only','equipment custody and lifecycle evidence is immutable','0221'),
  ('escrow_daily_balances','append_only','escrow balance facts are immutable','0221'),
  ('escrow_interest_postings','append_only','escrow interest posting facts are immutable','0221'),
  ('escrow_transactions','append_only','escrow transaction facts are immutable','0221'),
  ('evidence_references','append_only','typed evidence references are immutable','0221'),
  ('executed_legal_documents','append_only','executed legal document evidence is immutable','0221'),
  ('financial_migration_evidence','append_only','financial migration evidence is immutable','0221'),
  ('financial_scenario_events','append_only','financial scenario event evidence is immutable','0221'),
  ('governance_control_events','append_only','governance control evidence is immutable','0221'),
  ('legal_document_approvals','append_only','legal approval evidence is immutable','0221'),
  ('legal_workflow_events','append_only','legal workflow evidence is immutable','0221'),
  ('management_decision_events','append_only','management decision evidence is immutable','0221'),
  ('performance_access_logs','append_only','performance access audit evidence is immutable','0221'),
  ('performance_metric_results','append_only','performance metric facts are immutable','0221'),
  ('performance_score_snapshots','append_only','performance score snapshots are immutable','0221'),
  ('purchase_payment_events','append_only','purchase payment facts are immutable','0221'),
  ('signature_events','append_only','signature lifecycle evidence is immutable','0221'),
  ('signature_package_intent_records','append_only','signature intent evidence is immutable','0221'),
  ('signature_webhook_processing_events','append_only','signature webhook evidence is immutable','0221'),
  ('workflow_events','append_only','workflow evidence is immutable','0221')
on conflict(table_name) do nothing;

insert into runtime_security_definer_function_policy(function_identity,allow_runtime_execute,rationale,migration_version) values
  ('public.align_runtime_privileges(text)',false,'privilege alignment is migration-owner-only','0221'),
  ('public.apply_audit_chain_hash()',false,'trigger helper must not be directly executable by runtime','0221'),
  ('public.enforce_workflow_completion_evidence()',false,'trigger helper must not be directly executable by runtime','0221')
on conflict(function_identity) do nothing;

create or replace function align_runtime_privileges(p_runtime_role text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  table_policy record;
  function_policy record;
  missing_tables text;
  missing_functions text;
begin
  if p_runtime_role is null or btrim(p_runtime_role)='' then
    raise exception 'runtime role is required';
  end if;
  if to_regrole(p_runtime_role) is null then
    raise exception 'runtime role % does not exist', p_runtime_role;
  end if;

  select string_agg(table_name, ', ' order by table_name) into missing_tables
    from (
      select distinct c.relname table_name
        from pg_trigger t
        join pg_class c on c.oid=t.tgrelid
        join pg_namespace n on n.oid=c.relnamespace
        join pg_proc p on p.oid=t.tgfoid
        left join runtime_table_privilege_policy policy on policy.table_name=c.relname
       where not t.tgisinternal
         and n.nspname='public'
         and p.proname='prevent_update_delete'
         and policy.table_name is null
    ) unregistered;
  if missing_tables is not null then
    raise exception 'append-only tables missing runtime privilege policy: %', missing_tables;
  end if;

  select string_agg(table_name, ', ' order by table_name) into missing_tables
    from runtime_table_privilege_policy
   where to_regclass('public.'||table_name) is null;
  if missing_tables is not null then
    raise exception 'runtime privilege policy references missing tables: %', missing_tables;
  end if;

  with database_functions as (
    select format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity
      from pg_proc p
      join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public'
       and p.prosecdef
  )
  select string_agg(database_functions.function_identity, ', ' order by database_functions.function_identity) into missing_functions
    from database_functions
    left join runtime_security_definer_function_policy policy on policy.function_identity=database_functions.function_identity
   where policy.function_identity is null;
  if missing_functions is not null then
    raise exception 'SECURITY DEFINER functions missing runtime execution policy: %', missing_functions;
  end if;

  select string_agg(function_identity, ', ' order by function_identity) into missing_functions
    from runtime_security_definer_function_policy
   where to_regprocedure(function_identity) is null;
  if missing_functions is not null then
    raise exception 'runtime execution policy references missing functions: %', missing_functions;
  end if;

  execute format('grant usage on schema public to %I', p_runtime_role);
  execute format('grant select, insert, update, delete on all tables in schema public to %I', p_runtime_role);
  execute format('grant usage on all sequences in schema public to %I', p_runtime_role);

  for table_policy in select * from runtime_table_privilege_policy loop
    if table_policy.privilege_mode='append_only' then
      execute format('grant select, insert on table public.%I to %I', table_policy.table_name, p_runtime_role);
      execute format('revoke update, delete on table public.%I from %I', table_policy.table_name, p_runtime_role);
    else
      execute format('grant select on table public.%I to %I', table_policy.table_name, p_runtime_role);
      execute format('revoke insert, update, delete on table public.%I from %I', table_policy.table_name, p_runtime_role);
    end if;
  end loop;

  if to_regclass('public.schema_migrations') is not null then
    execute format('revoke all on table public.schema_migrations from %I', p_runtime_role);
    execute format('grant select on table public.schema_migrations to %I', p_runtime_role);
  end if;

  for function_policy in
    select policy.allow_runtime_execute,
           format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity
      from pg_proc p
      join pg_namespace n on n.oid=p.pronamespace
      join runtime_security_definer_function_policy policy
        on policy.function_identity=format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes))
     where n.nspname='public'
       and p.prosecdef
  loop
    execute format('revoke execute on function %s from public', function_policy.function_identity);
    execute format('revoke execute on function %s from %I', function_policy.function_identity, p_runtime_role);
    if function_policy.allow_runtime_execute then
      execute format('grant execute on function %s to %I', function_policy.function_identity, p_runtime_role);
    end if;
  end loop;
end;
$$;

-- The alignment function is powerful and must never rely on the first grant-script
-- execution to close the default PUBLIC function-execution grant.
revoke execute on function public.align_runtime_privileges(text) from public;
