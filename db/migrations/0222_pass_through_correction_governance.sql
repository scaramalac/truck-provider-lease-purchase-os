-- Pass-through ancillary correction governance. Revenue treatment is a positive
-- immutable classification disclosed with the elected terms; pass-through reopening
-- requires machine-verified append-only correction evidence instead of the absence
-- of a recognition journal.

select set_config('app.actor_type','system',true);

alter table ancillary_service_catalog
  add column if not exists revenue_classification text,
  add column if not exists classification_provenance text not null default 'management_asserted';

with catalog_inference as (
  select service_catalog_id,
         bool_or(contractor_price_cents > government_fee_cents + premium_reimbursement_cents or authorized_compensation_percent > 0 or authorized_referral_compensation_cents > 0) has_commercial_revenue,
         bool_or(government_fee_cents > 0) has_government_pass_through,
         bool_or(premium_reimbursement_cents > 0) has_external_pass_through
    from ancillary_service_price_versions
   group by service_catalog_id
)
update ancillary_service_catalog catalog
   set revenue_classification=case
     when coalesce(inference.has_commercial_revenue,false) and (coalesce(inference.has_government_pass_through,false) or coalesce(inference.has_external_pass_through,false)) then 'mixed'
     when coalesce(inference.has_commercial_revenue,false) then 'commercial_revenue'
     when coalesce(inference.has_government_pass_through,false) and not coalesce(inference.has_external_pass_through,false) then 'government_pass_through'
     when coalesce(inference.has_external_pass_through,false) then 'external_pass_through'
     else 'commercial_revenue'
   end,
       classification_provenance='inferred_legacy'
  from catalog_inference inference
 where inference.service_catalog_id=catalog.id
   and catalog.revenue_classification is null;

update ancillary_service_catalog
   set revenue_classification='commercial_revenue',
       classification_provenance='inferred_legacy'
 where revenue_classification is null;

alter table ancillary_service_catalog
  alter column revenue_classification set not null,
  add constraint ancillary_service_catalog_revenue_classification_check
    check (revenue_classification in ('commercial_revenue','external_pass_through','government_pass_through','mixed')),
  add constraint ancillary_service_catalog_classification_provenance_check
    check (classification_provenance in ('management_asserted','inferred_legacy'));

alter table ancillary_service_charge_events
  add column if not exists revenue_classification text,
  add column if not exists classification_provenance text;

update ancillary_service_charge_events
   set revenue_classification=case
     when commercial_revenue_cents+commission_revenue_cents+referral_revenue_cents > 0
       and government_fee_cents+premium_reimbursement_cents > 0 then 'mixed'
     when commercial_revenue_cents+commission_revenue_cents+referral_revenue_cents > 0 then 'commercial_revenue'
     when government_fee_cents > 0 and premium_reimbursement_cents = 0 then 'government_pass_through'
     when premium_reimbursement_cents > 0 and government_fee_cents = 0 then 'external_pass_through'
     else 'mixed'
   end,
       classification_provenance='inferred_legacy'
 where revenue_classification is null;

alter table ancillary_service_charge_events
  alter column revenue_classification set not null,
  alter column classification_provenance set not null,
  add constraint ancillary_service_charge_events_revenue_classification_check
    check (revenue_classification in ('commercial_revenue','external_pass_through','government_pass_through','mixed')),
  add constraint ancillary_service_charge_events_classification_provenance_check
    check (classification_provenance in ('management_asserted','inferred_legacy'));

create or replace function protect_ancillary_revenue_classification_immutability()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if TG_TABLE_NAME='ancillary_service_catalog' then
    if NEW.revenue_classification is distinct from OLD.revenue_classification
      or NEW.classification_provenance is distinct from OLD.classification_provenance then
      raise exception 'ancillary service revenue classification is immutable; create a new service catalog entry for changed financial treatment';
    end if;
  elsif TG_TABLE_NAME='ancillary_service_charge_events' then
    if NEW.revenue_classification is distinct from OLD.revenue_classification
      or NEW.classification_provenance is distinct from OLD.classification_provenance then
      raise exception 'ancillary charge revenue classification snapshot is immutable';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists protect_ancillary_catalog_classification_immutability on ancillary_service_catalog;
create trigger protect_ancillary_catalog_classification_immutability
before update on ancillary_service_catalog
for each row execute function protect_ancillary_revenue_classification_immutability();

drop trigger if exists protect_ancillary_charge_classification_immutability on ancillary_service_charge_events;
create trigger protect_ancillary_charge_classification_immutability
before update on ancillary_service_charge_events
for each row execute function protect_ancillary_revenue_classification_immutability();

-- Add a focused election-consent validator so every new or revalidated
-- affirmative election is bound to the immutable revenue classification without
-- copying or weakening the existing consent/evidence validation chain.
create or replace function validate_ancillary_election_classification_consent()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  service_row record;
begin
  if NEW.status in ('elected_pending_activation','active') then
    select revenue_classification into service_row
      from public.ancillary_service_catalog
     where organization_id=NEW.organization_id
       and id=NEW.service_catalog_id;
    if not found then
      raise exception 'ancillary election service must belong to the same organization';
    end if;
    if NEW.terms_disclosure_payload is not null
      and jsonb_typeof(NEW.terms_disclosure_payload)='object'
      and NEW.terms_disclosure_payload->'service'->>'revenueClassification' is distinct from service_row.revenue_classification then
      raise exception 'ancillary election disclosure payload is not bound to the current revenue classification';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_ancillary_election_classification_consent_trigger on contractor_service_elections;
create trigger validate_ancillary_election_classification_consent_trigger
before insert or update on contractor_service_elections
for each row execute function validate_ancillary_election_classification_consent();

create or replace function snapshot_validate_ancillary_charge_classification()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  service_row record;
  election_row record;
begin
  select revenue_classification,classification_provenance into service_row
    from public.ancillary_service_catalog
   where organization_id=NEW.organization_id
     and id=NEW.service_catalog_id;
  if not found then
    raise exception 'ancillary charge service must belong to the same organization';
  end if;

  select terms_disclosure_payload into election_row
    from public.contractor_service_elections
   where organization_id=NEW.organization_id
     and id=NEW.contractor_service_election_id;
  if not found then
    raise exception 'ancillary charge election must belong to the same organization';
  end if;

  if election_row.terms_disclosure_payload->'service'->>'revenueClassification' is distinct from service_row.revenue_classification then
    raise exception 'ancillary charge creation requires consent disclosure of the current revenue classification';
  end if;

  if NEW.revenue_classification is null then
    NEW.revenue_classification := service_row.revenue_classification;
  end if;
  if NEW.classification_provenance is null then
    NEW.classification_provenance := service_row.classification_provenance;
  end if;
  if NEW.revenue_classification is distinct from service_row.revenue_classification then
    raise exception 'ancillary charge revenue classification must snapshot the service catalog classification';
  end if;
  if NEW.classification_provenance is distinct from service_row.classification_provenance then
    raise exception 'ancillary charge classification provenance must snapshot the service catalog provenance';
  end if;

  if NEW.revenue_classification in ('external_pass_through','government_pass_through')
    and NEW.commercial_revenue_cents+NEW.commission_revenue_cents+NEW.referral_revenue_cents <> 0 then
    raise exception 'pass-through classified ancillary charges cannot carry commercial, commission, or referral revenue';
  end if;

  return NEW;
end;
$$;

drop trigger if exists zz_snapshot_validate_ancillary_charge_classification_trigger on ancillary_service_charge_events;
create trigger zz_snapshot_validate_ancillary_charge_classification_trigger
before insert on ancillary_service_charge_events
for each row execute function snapshot_validate_ancillary_charge_classification();

create table if not exists ancillary_charge_correction_artifacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  charge_event_id uuid not null,
  cycle_number integer,
  artifact_type text not null check (artifact_type in ('pass_through_reopening','classification_confirmation','zero_recognition_attestation')),
  classification_snapshot text not null check (classification_snapshot in ('commercial_revenue','external_pass_through','government_pass_through','mixed')),
  cycle_attestation jsonb not null,
  reason text not null,
  approval_event_id uuid not null,
  created_by uuid not null references users(id),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, charge_event_id, artifact_type, cycle_number),
  unique (id, organization_id),
  foreign key (charge_event_id, organization_id) references ancillary_service_charge_events(id, organization_id),
  foreign key (approval_event_id, organization_id) references approval_events(id, organization_id),
  check (jsonb_typeof(cycle_attestation) = 'object'),
  check (
    (artifact_type='classification_confirmation' and cycle_number is null)
    or (artifact_type<>'classification_confirmation' and cycle_number is not null and cycle_number > 0)
  )
);

create unique index if not exists ancillary_charge_classification_confirmation_unique
  on ancillary_charge_correction_artifacts(organization_id,charge_event_id)
  where artifact_type='classification_confirmation';
create index if not exists ancillary_charge_correction_artifacts_charge_idx
  on ancillary_charge_correction_artifacts(organization_id,charge_event_id,artifact_type,cycle_number);

-- Fresh installations apply 0222 before the 0223 role-aware registry expansion, while
-- controlled upgrades may already have 0223. Populate the legacy management row when the
-- pre-0223 shape is present; 0223 expands it to every actor class. On post-0223 upgrades,
-- write the explicit per-class rows directly so role-aware alignment cannot fail closed.
do $$
begin
  if exists (
    select 1
      from information_schema.columns
     where table_schema='public'
       and table_name='runtime_table_privilege_policy'
       and column_name='actor_class'
  ) then
    insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version) values
      ('ancillary_charge_correction_artifacts','management','append_only','ancillary correction artifacts are immutable machine-verified financial evidence','0222'),
      ('ancillary_charge_correction_artifacts','contractor','read_only','contractor actors have no same-lane correction artifact write path; RLS remains defense-in-depth','0222'),
      ('ancillary_charge_correction_artifacts','system','read_only','controlled system actors validate reversal linkage but do not insert correction artifacts in a same-lane write path','0222'),
      ('ancillary_charge_correction_artifacts','anonymous','read_only','anonymous actors have no correction artifact write path; RLS remains defense-in-depth','0222')
    on conflict(table_name,actor_class) do nothing;
  else
    insert into runtime_table_privilege_policy(table_name,privilege_mode,rationale,migration_version) values
      ('ancillary_charge_correction_artifacts','append_only','ancillary correction artifacts are immutable machine-verified financial evidence','0222')
    on conflict(table_name) do nothing;
  end if;
end;
$$;

-- Keep the role-aware successor rows least-privilege even when a fresh bootstrap applies
-- this migration before 0223 expands the legacy management row. The management row stays
-- append_only because the real management server-action workflow inserts approved
-- artifacts. Contractor, controlled-system, and anonymous lanes only need select access
-- for validation/read paths; no same-lane insert workflow exists, so successor copies are
-- narrowed to read_only as soon as 0223 introduces actor_class. `to_jsonb(NEW)` keeps this
-- trigger valid across the pre/post-0223 registry shapes without reading a missing column.
create or replace function enforce_ancillary_correction_artifact_privilege_mode()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.table_name='ancillary_charge_correction_artifacts' then
    if coalesce(to_jsonb(NEW)->>'actor_class','management')='management' then
      NEW.privilege_mode := 'append_only';
    else
      NEW.privilege_mode := 'read_only';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists enforce_ancillary_correction_artifact_privilege_mode_trigger on runtime_table_privilege_policy;
create trigger enforce_ancillary_correction_artifact_privilege_mode_trigger
before insert or update on runtime_table_privilege_policy
for each row execute function enforce_ancillary_correction_artifact_privilege_mode();

-- Approval-chain validation in the integrated baseline orders the current lifecycle by
-- created_at. PostgreSQL now() is transaction-stable, so a controlled four-step approval
-- chain recorded in one transaction otherwise ties and replay ordering becomes undefined.
-- Keep insertion-time values truthful except for the minimum microsecond adjustment needed
-- to make child lineage strictly later than its exact parent. This does not rewrite any
-- existing row; it only orders newly appended lineage deterministically.
create or replace function order_approval_chain_timestamps()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  prior_created_at timestamptz;
begin
  if NEW.prior_event_id is not null then
    select parent.created_at into prior_created_at
      from public.approval_events parent
     where parent.organization_id=NEW.organization_id
       and parent.id=NEW.prior_event_id;
    if found and NEW.created_at <= prior_created_at then
      NEW.created_at := prior_created_at + interval '1 microsecond';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists order_approval_chain_timestamps_trigger on approval_events;
create trigger order_approval_chain_timestamps_trigger
before insert on approval_events
for each row execute function order_approval_chain_timestamps();


create or replace function ancillary_correction_approval_current(
  p_organization_id uuid,
  p_approval_event_id uuid
)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  return exists (
    select 1
      from public.approval_events approval
     where approval.organization_id=p_organization_id
       and approval.id=p_approval_event_id
       and approval.event_type='approved'
       and not exists (
         select 1
           from public.approval_events child
          where child.organization_id=approval.organization_id
            and child.prior_event_id=approval.id
       )
  );
end;
$$;

create or replace function validate_ancillary_charge_correction_artifact()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  charge_row record;
  approval_row record;
  settlement_link record;
  expected_source_reference text;
begin
  select * into charge_row
    from public.ancillary_service_charge_events
   where organization_id=NEW.organization_id
     and id=NEW.charge_event_id;
  if not found then
    raise exception 'correction artifact charge must belong to the same organization';
  end if;
  if nullif(btrim(NEW.reason), '') is null then
    raise exception 'correction artifact requires an explicit reason';
  end if;
  if NEW.classification_snapshot is distinct from charge_row.revenue_classification then
    raise exception 'correction artifact classification snapshot must match the immutable charge classification';
  end if;

  select * into approval_row
    from public.approval_events
   where organization_id=NEW.organization_id
     and id=NEW.approval_event_id;
  if not found
    or approval_row.subject_type is distinct from 'other'
    or approval_row.approval_scope is distinct from 'financial'
    or approval_row.event_type is distinct from 'approved' then
    raise exception 'correction artifact requires a current approved financial charge decision';
  end if;
  if not public.ancillary_correction_approval_current(NEW.organization_id,NEW.approval_event_id) then
    raise exception 'correction artifact approval must be the current leaf financial approval';
  end if;

  if NEW.artifact_type='classification_confirmation' then
    if charge_row.classification_provenance is distinct from 'inferred_legacy' then
      raise exception 'classification confirmation artifacts only apply to inferred legacy classifications';
    end if;
    expected_source_reference := format('classification-confirmation:%s', NEW.charge_event_id);
    if approval_row.subject_id is distinct from NEW.charge_event_id
      or approval_row.source_reference is distinct from expected_source_reference then
      raise exception 'classification confirmation approval is not bound to the exact charge';
    end if;
    if NEW.cycle_attestation->>'chargeEventId' is distinct from NEW.charge_event_id::text
      or NEW.cycle_attestation->>'revenueClassification' is distinct from charge_row.revenue_classification then
      raise exception 'classification confirmation attestation does not match the charge classification';
    end if;
    return NEW;
  end if;

  if NEW.classification_snapshot not in ('external_pass_through','government_pass_through') then
    raise exception 'pass-through correction artifacts require a pass-through classified charge';
  end if;
  if charge_row.commercial_revenue_cents+charge_row.commission_revenue_cents+charge_row.referral_revenue_cents <> 0 then
    raise exception 'pass-through correction artifacts cannot be fabricated for revenue-bearing charges';
  end if;
  if charge_row.classification_provenance='inferred_legacy' and not exists (
    select 1
      from public.ancillary_charge_correction_artifacts confirmation
     where confirmation.organization_id=NEW.organization_id
       and confirmation.charge_event_id=NEW.charge_event_id
       and confirmation.artifact_type='classification_confirmation'
       and confirmation.classification_snapshot=NEW.classification_snapshot
  ) then
    raise exception 'inferred legacy classifications require a management-approved classification confirmation before correction reliance';
  end if;

  select link.settlement_line_id,line.settlement_statement_id,line.amount_cents into settlement_link
    from public.ancillary_charge_ledger_links link
    join public.settlement_lines line
      on line.organization_id=link.organization_id
     and line.id=link.settlement_line_id
   where link.organization_id=NEW.organization_id
     and link.charge_event_id=NEW.charge_event_id
     and link.link_type='settlement_line'
     and link.cycle_number=NEW.cycle_number;
  if not found then
    raise exception 'pass-through correction artifact requires a settlement line link for the exact charge cycle';
  end if;
  if settlement_link.amount_cents is distinct from -charge_row.contractor_charge_cents then
    raise exception 'pass-through correction artifact settlement line does not exactly reverse the contractor charge sign';
  end if;
  if exists (
    select 1
      from public.ancillary_charge_ledger_links journal_link
     where journal_link.organization_id=NEW.organization_id
       and journal_link.charge_event_id=NEW.charge_event_id
       and journal_link.link_type='journal_entry'
       and journal_link.cycle_number=NEW.cycle_number
  ) then
    raise exception 'pass-through correction artifact cannot be fabricated for a recognition-journal cycle';
  end if;

  expected_source_reference := format('%s:%s:%s:%s',
    case NEW.artifact_type
      when 'pass_through_reopening' then 'pass-through-correction'
      else 'zero-recognition-attestation'
    end,
    NEW.charge_event_id,
    NEW.cycle_number,
    settlement_link.settlement_statement_id
  );
  if approval_row.subject_id is distinct from settlement_link.settlement_line_id
    or approval_row.source_reference is distinct from expected_source_reference then
    raise exception 'correction approval is not bound to the exact charge, cycle, and settlement correction';
  end if;
  if NEW.cycle_attestation->>'chargeEventId' is distinct from NEW.charge_event_id::text
    or NEW.cycle_attestation->>'cycleNumber' is distinct from NEW.cycle_number::text
    or NEW.cycle_attestation->>'settlementLineId' is distinct from settlement_link.settlement_line_id::text
    or NEW.cycle_attestation->>'settlementStatementId' is distinct from settlement_link.settlement_statement_id::text
    or NEW.cycle_attestation->>'revenueClassification' is distinct from charge_row.revenue_classification
    or NEW.cycle_attestation->>'zeroRecognition' is distinct from 'true' then
    raise exception 'correction artifact cycle attestation does not match recomputed ledger lineage';
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_ancillary_charge_correction_artifact_trigger on ancillary_charge_correction_artifacts;
create trigger validate_ancillary_charge_correction_artifact_trigger
before insert on ancillary_charge_correction_artifacts
for each row execute function validate_ancillary_charge_correction_artifact();

drop trigger if exists ancillary_charge_correction_artifacts_append_only on ancillary_charge_correction_artifacts;
create trigger ancillary_charge_correction_artifacts_append_only
before update or delete on ancillary_charge_correction_artifacts
for each row execute function prevent_update_delete();

alter table ancillary_charge_correction_artifacts enable row level security;
alter table ancillary_charge_correction_artifacts force row level security;
drop policy if exists ancillary_charge_correction_artifacts_management on ancillary_charge_correction_artifacts;
create policy ancillary_charge_correction_artifacts_management on ancillary_charge_correction_artifacts
  using (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'))
  with check (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'));
-- Contractor-visible explanatory lineage is intentionally not exposed in 0222;
-- portal transparency remains a follow-up because charge cost/margin RLS must not be bypassed.

create or replace function require_pass_through_reopening_artifact()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  cycle_lineage record;
begin
  if NEW.status='authorized' and OLD.status in ('settled','paid') then
    select * into cycle_lineage
      from public.ancillary_charge_cycle_journal_lineage(NEW.organization_id,NEW.id);
    if cycle_lineage.settlement_cycle_number is not null and cycle_lineage.original_journal_entry_id is null then
      if not exists (
        select 1
          from public.ancillary_charge_correction_artifacts artifact
         where artifact.organization_id=NEW.organization_id
           and artifact.charge_event_id=NEW.id
           and artifact.artifact_type='pass_through_reopening'
           and artifact.cycle_number=cycle_lineage.settlement_cycle_number
           and public.ancillary_correction_approval_current(NEW.organization_id,artifact.approval_event_id)
      ) then
        raise exception 'pass-through settlement reopening requires an approved machine-verified correction artifact';
      end if;
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists require_pass_through_reopening_artifact_trigger on ancillary_service_charge_events;
create trigger require_pass_through_reopening_artifact_trigger
before update on ancillary_service_charge_events
for each row execute function require_pass_through_reopening_artifact();

comment on table ancillary_charge_correction_artifacts is
'Append-only machine-verified ancillary correction artifacts. Pass-through reopening artifacts prove zero recognition from 0215 cycle-scoped ledger links and are bound to current approved financial lineage; they never replace exact reversal journals for recognition cycles.';
