-- Machine-provable purchase-payment settlement linkage, exact installment allocation,
-- and consent-bound payment-method elections. Settlement deduction remains a revocable
-- pass-through convenience; direct contractor payment remains the default.

-- ---------- settlement line linkage ----------
alter table settlement_lines
  add column if not exists purchase_schedule_id uuid;

alter table settlement_lines
  drop constraint if exists settlement_lines_purchase_schedule_fk;
alter table settlement_lines
  add constraint settlement_lines_purchase_schedule_fk
  foreign key (purchase_schedule_id, organization_id)
  references purchase_schedules(id, organization_id);

create index if not exists settlement_lines_purchase_schedule_idx
  on settlement_lines(organization_id, purchase_schedule_id)
  where purchase_schedule_id is not null;

-- ---------- payment-event channel/type lineage ----------
alter table purchase_payment_events
  add column if not exists payment_channel text not null default 'direct';
alter table purchase_payment_events
  add column if not exists payment_event_type text not null default 'payment';
alter table purchase_payment_events
  add column if not exists settlement_line_id uuid;

-- Existing reversal_of_id lineage already meant inverse payment evidence before
-- this migration introduced a machine-readable event type. Normalize only that
-- explicit lineage, with evidence, before validating the new type invariant.
create temporary table purchase_payment_reversal_type_migration_rows as
select id,organization_id,reversal_of_id,payment_event_type
  from purchase_payment_events
 where reversal_of_id is not null;

insert into financial_migration_evidence(migration_name,table_name,operation,affected_row_count,before_hash,approval_reference)
select '0234_purchase_settlement_payment_linkage',
       'purchase_payment_events',
       'normalize_existing_reversal_lineage_event_type:before',
       count(*),
       encode(digest(coalesce(string_agg(md5(id::text||'|'||organization_id::text||'|'||reversal_of_id::text||'|'||payment_event_type),' ' order by id),''),'sha256'),'hex'),
       'synthetic-explicit-lineage-normalization-not-production-approval'
  from purchase_payment_reversal_type_migration_rows;

alter table purchase_payment_events disable trigger purchase_payment_events_append_only;
update purchase_payment_events
   set payment_event_type='reversal'
 where id in (select id from purchase_payment_reversal_type_migration_rows);
alter table purchase_payment_events enable trigger purchase_payment_events_append_only;

insert into financial_migration_evidence(migration_name,table_name,operation,affected_row_count,after_hash,approval_reference)
select '0234_purchase_settlement_payment_linkage',
       'purchase_payment_events',
       'normalize_existing_reversal_lineage_event_type:after',
       count(*),
       encode(digest(coalesce(string_agg(md5(pe.id::text||'|'||pe.organization_id::text||'|'||pe.reversal_of_id::text||'|'||pe.payment_event_type),' ' order by pe.id),''),'sha256'),'hex'),
       'synthetic-explicit-lineage-normalization-not-production-approval'
  from purchase_payment_reversal_type_migration_rows affected
  join purchase_payment_events pe on pe.organization_id=affected.organization_id and pe.id=affected.id;

drop table purchase_payment_reversal_type_migration_rows;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_payment_channel_check;
alter table purchase_payment_events
  add constraint purchase_payment_events_payment_channel_check
  check (payment_channel in ('direct','settlement_pass_through')) not valid;
alter table purchase_payment_events
  validate constraint purchase_payment_events_payment_channel_check;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_payment_event_type_check;
alter table purchase_payment_events
  add constraint purchase_payment_events_payment_event_type_check
  check (payment_event_type in ('payment','reversal')) not valid;
alter table purchase_payment_events
  validate constraint purchase_payment_events_payment_event_type_check;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_positive_amount_check;
alter table purchase_payment_events
  add constraint purchase_payment_events_positive_amount_check
  check (amount_cents > 0) not valid;
alter table purchase_payment_events
  validate constraint purchase_payment_events_positive_amount_check;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_nonnegative_components_check;
alter table purchase_payment_events
  add constraint purchase_payment_events_nonnegative_components_check
  check (principal_cents >= 0 and interest_cents >= 0 and fee_cents >= 0) not valid;
alter table purchase_payment_events
  validate constraint purchase_payment_events_nonnegative_components_check;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_channel_lineage_check;
alter table purchase_payment_events
  add constraint purchase_payment_events_channel_lineage_check
  check ((payment_channel='settlement_pass_through') = (settlement_line_id is not null)) not valid;
alter table purchase_payment_events
  validate constraint purchase_payment_events_channel_lineage_check;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_reversal_lineage_check;
alter table purchase_payment_events
  add constraint purchase_payment_events_reversal_lineage_check
  check ((payment_event_type='reversal') = (reversal_of_id is not null)) not valid;
alter table purchase_payment_events
  validate constraint purchase_payment_events_reversal_lineage_check;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_settlement_line_fk;
alter table purchase_payment_events
  add constraint purchase_payment_events_settlement_line_fk
  foreign key (settlement_line_id, organization_id)
  references settlement_lines(id, organization_id);

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_reversal_of_fk;
alter table purchase_payment_events
  add constraint purchase_payment_events_reversal_of_fk
  foreign key (reversal_of_id, organization_id)
  references purchase_payment_events(id, organization_id);

create index if not exists purchase_payment_events_settlement_line_idx
  on purchase_payment_events(organization_id, settlement_line_id)
  where settlement_line_id is not null;
do $$
begin
  if exists (
    select 1
      from purchase_payment_events
     where reversal_of_id is not null
     group by organization_id,reversal_of_id
    having count(*)>1
  ) then
    raise exception 'existing duplicate purchase-payment reversal lineage requires manual reconciliation before migration 0234';
  end if;
end $$;

create unique index if not exists purchase_payment_events_one_reversal_per_original
  on purchase_payment_events(organization_id, reversal_of_id)
  where reversal_of_id is not null;

create or replace function validate_purchase_payment_event_linkage()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  line_row record;
  original_payment record;
begin
  if NEW.payment_event_type='reversal' then
    select * into original_payment
      from purchase_payment_events
     where organization_id=NEW.organization_id
       and id=NEW.reversal_of_id;
    if not found then
      raise exception 'purchase payment reversal requires same-organization original payment evidence';
    end if;
    if original_payment.payment_event_type <> 'payment' then
      raise exception 'purchase payment reversal cannot reverse another reversal';
    end if;
    if original_payment.purchase_schedule_id is distinct from NEW.purchase_schedule_id
      or original_payment.payment_channel is distinct from NEW.payment_channel
      or original_payment.settlement_line_id is distinct from NEW.settlement_line_id
      or original_payment.amount_cents <> NEW.amount_cents
      or original_payment.principal_cents <> NEW.principal_cents
      or original_payment.interest_cents <> NEW.interest_cents
      or original_payment.fee_cents <> NEW.fee_cents then
      raise exception 'purchase payment reversal must exactly mirror the original payment evidence and lineage';
    end if;
  end if;
  if NEW.settlement_line_id is not null then
    select sl.id,sl.line_type,sl.amount_cents,sl.purchase_schedule_id
      into line_row
      from settlement_lines sl
     where sl.organization_id=NEW.organization_id
       and sl.id=NEW.settlement_line_id;
    if not found then
      raise exception 'settlement-funded purchase payment requires same-organization settlement-line lineage';
    end if;
    if line_row.line_type <> 'tractor_payment' then
      raise exception 'settlement-funded purchase payment must originate from a tractor-payment settlement line';
    end if;
    if line_row.purchase_schedule_id is distinct from NEW.purchase_schedule_id then
      raise exception 'settlement-funded purchase payment schedule does not match its settlement line';
    end if;
    if -line_row.amount_cents <> NEW.amount_cents then
      raise exception 'settlement-funded purchase payment amount must exactly match the settlement deduction';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_purchase_payment_event_linkage_trigger on purchase_payment_events;
create trigger validate_purchase_payment_event_linkage_trigger
before insert or update of settlement_line_id,purchase_schedule_id,amount_cents on purchase_payment_events
for each row execute function validate_purchase_payment_event_linkage();

-- ---------- consent-bound payment method elections ----------
create table purchase_payment_method_elections (
  id uuid primary key default gen_random_uuid(),
  election_sequence bigint generated always as identity,
  organization_id uuid not null references organizations(id),
  purchase_schedule_id uuid not null,
  contractor_id uuid not null,
  election_event_type text not null check (election_event_type in ('settlement_pass_through_elected','settlement_pass_through_revoked','direct_payment_elected')),
  effective_date date not null,
  consent_evidence_reference_id uuid not null,
  terms_disclosure_hash text not null check (terms_disclosure_hash ~ '^[0-9a-f]{64}$'),
  terms_disclosure_payload jsonb not null,
  terms_disclosure_canonical text not null check (length(terms_disclosure_canonical) > 0),
  election_request_key text not null check (election_request_key ~ '^[A-Za-z0-9_-]{16,128}$'),
  affirmative_election boolean not null,
  created_by uuid not null references users(id),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (consent_evidence_reference_id, organization_id) references evidence_references(id, organization_id),
  unique (organization_id, election_request_key),
  unique (organization_id, consent_evidence_reference_id),
  unique (id, organization_id)
);

create index purchase_payment_method_elections_schedule_effective_idx
  on purchase_payment_method_elections(organization_id, purchase_schedule_id, effective_date desc, election_sequence desc);
create index purchase_payment_method_elections_contractor_idx
  on purchase_payment_method_elections(organization_id, contractor_id, effective_date desc);

create or replace function validate_purchase_payment_method_election()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  evidence_row record;
  schedule_row record;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'purchase payment method elections are append-only';
  end if;
  if NEW.affirmative_election is not true then
    raise exception 'purchase payment method elections require affirmative election';
  end if;
  if public.app_actor_type() in ('management','contractor')
    and (public.app_current_user_id() is null or public.app_current_user_id() is distinct from NEW.created_by)
  then
    raise exception 'purchase payment method election creator must match the authenticated user context';
  end if;
  if nullif(btrim(coalesce(NEW.election_request_key, '')), '') is null then
    raise exception 'purchase payment method elections require a durable election request key';
  end if;
  if jsonb_typeof(NEW.terms_disclosure_payload) <> 'object' then
    raise exception 'purchase payment method elections require an immutable exact terms disclosure payload';
  end if;
  if NEW.terms_disclosure_payload is distinct from NEW.terms_disclosure_canonical::jsonb then
    raise exception 'purchase election disclosure payload is not equivalent to exact disclosure content';
  end if;
  if encode(digest(NEW.terms_disclosure_canonical, 'sha256'), 'hex') is distinct from NEW.terms_disclosure_hash then
    raise exception 'purchase election terms hash does not match exact disclosure content';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(NEW.organization_id::text||':'||NEW.consent_evidence_reference_id::text, 0));
  select * into evidence_row
    from evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.consent_evidence_reference_id;
  if not found then
    raise exception 'purchase election consent evidence must belong to the same organization';
  end if;
  if evidence_row.evidence_type not in ('contractor_consent','disclosure_acknowledgment') then
    raise exception 'purchase election requires contractor consent or disclosure acknowledgment evidence';
  end if;
  if evidence_row.contractor_id is distinct from NEW.contractor_id then
    raise exception 'purchase election consent evidence contractor lineage mismatch';
  end if;
  if evidence_row.document_object_id is null and evidence_row.evidence_hash <> NEW.terms_disclosure_hash then
    raise exception 'purchase election consent evidence does not match exact disclosed terms hash';
  end if;
  if evidence_row.subject_content_hash is distinct from NEW.terms_disclosure_hash then
    raise exception 'purchase election consent evidence is not bound to exact disclosed terms';
  end if;
  if evidence_row.idempotency_key is null or evidence_row.idempotency_key is distinct from NEW.election_request_key then
    raise exception 'purchase election request key must match consent evidence lineage';
  end if;
  if evidence_row.effective_start is distinct from NEW.effective_date then
    raise exception 'purchase election effective date does not match consent evidence';
  end if;
  if (evidence_row.document_object_id is not null or nullif(btrim(coalesce(evidence_row.external_reference, '')), '') is not null)
    and coalesce((
      select verification.event_type
        from approval_events verification
       where verification.organization_id=NEW.organization_id
         and verification.subject_type='evidence_reference'
         and verification.subject_id=NEW.consent_evidence_reference_id
         and verification.approval_scope='evidence'
       order by verification.created_at desc
       limit 1
    ), '') <> 'verified' then
    raise exception 'custodial purchase-election consent evidence requires current independent verification before election reliance';
  end if;
  if exists (
    select 1
      from purchase_payment_method_elections existing
     where existing.organization_id=NEW.organization_id
       and existing.consent_evidence_reference_id=NEW.consent_evidence_reference_id
       and existing.election_request_key is distinct from NEW.election_request_key
  ) then
    raise exception 'purchase-election consent evidence cannot be reused across distinct election requests';
  end if;

  select ps.*,ci.contractor_id contract_contractor_id
    into schedule_row
    from purchase_schedules ps
    join contract_instances ci on ci.organization_id=ps.organization_id and ci.id=ps.contract_instance_id
   where ps.organization_id=NEW.organization_id
     and ps.id=NEW.purchase_schedule_id;
  if not found then
    raise exception 'purchase election schedule must belong to the same organization';
  end if;
  if schedule_row.contract_contractor_id is distinct from NEW.contractor_id then
    raise exception 'purchase election schedule contractor lineage mismatch';
  end if;

  if NEW.terms_disclosure_payload->'purchaseSchedule'->>'id' is distinct from NEW.purchase_schedule_id::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'contractInstanceId' is distinct from schedule_row.contract_instance_id::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'contractorId' is distinct from NEW.contractor_id::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'agreedEquipmentValueCents' is distinct from schedule_row.agreed_equipment_value_cents::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'initialPaymentCents' is distinct from schedule_row.initial_payment_cents::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'weeklyPaymentCents' is distinct from schedule_row.weekly_payment_cents::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'termWeeks' is distinct from schedule_row.term_weeks::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'deferredPaymentWeeks' is distinct from schedule_row.deferred_payment_weeks::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'financingChargeCents' is distinct from schedule_row.financing_charge_cents::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'purchaseOptionCents' is distinct from schedule_row.purchase_option_cents::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'residualObligationCents' is distinct from schedule_row.residual_obligation_cents::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'prepaymentPenaltyCents' is distinct from schedule_row.prepayment_penalty_cents::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'effectiveAnnualRateEquivalentBps' is distinct from schedule_row.effective_annual_rate_equivalent_bps::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'financingProviderEntityId' is distinct from schedule_row.financing_provider_entity_id::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'inHouseFinancing' is distinct from schedule_row.in_house_financing::text
    or NEW.terms_disclosure_payload->'purchaseSchedule'->>'totalScheduledPaymentCents' is distinct from (schedule_row.weekly_payment_cents * schedule_row.term_weeks)::text then
    raise exception 'purchase election disclosure is not bound to exact purchase-schedule terms';
  end if;

  if NEW.terms_disclosure_payload->'election'->>'eventType' is distinct from NEW.election_event_type
    or NEW.terms_disclosure_payload->'election'->>'effectiveDate' is distinct from NEW.effective_date::text
    or coalesce(NEW.terms_disclosure_payload->'election'->>'directPaymentDefault', '') <> 'true'
    or coalesce(NEW.terms_disclosure_payload->'election'->>'passThroughNotCarrierRevenue', '') <> 'true'
    or coalesce(NEW.terms_disclosure_payload->'election'->>'prospectivelyRevocable', '') <> 'true'
    or coalesce(NEW.terms_disclosure_payload->'election'->>'wholeWeekSettlementPeriodsOnly', '') <> 'true'
    or coalesce(NEW.terms_disclosure_payload->'election'->>'contractorDirectPaymentResponsibilityUnchanged', '') <> 'true'
    or NEW.terms_disclosure_payload->'election'->>'insufficientSettlementHandling' is distinct from 'fail_closed'
    or nullif(btrim(coalesce(NEW.terms_disclosure_payload->'election'->>'defaultAndTerminationTreatment', '')), '') is null
    or nullif(btrim(coalesce(NEW.terms_disclosure_payload->'election'->>'priority', '')), '') is null then
    raise exception 'purchase election disclosure omits required pass-through limitations';
  end if;
  if NEW.election_event_type in ('settlement_pass_through_elected','settlement_pass_through_revoked')
    and NEW.terms_disclosure_payload->'election'->>'paymentMethod' is distinct from 'settlement_pass_through' then
    raise exception 'settlement pass-through election disclosure must disclose the settlement pass-through method';
  end if;
  if NEW.election_event_type='direct_payment_elected'
    and NEW.terms_disclosure_payload->'election'->>'paymentMethod' is distinct from 'direct_payment' then
    raise exception 'direct-payment election disclosure must disclose direct payment';
  end if;
  return NEW;
end;
$$;

create trigger validate_purchase_payment_method_election_trigger
before insert or update on purchase_payment_method_elections
for each row execute function validate_purchase_payment_method_election();
create trigger purchase_payment_method_elections_append_only
before update or delete on purchase_payment_method_elections
for each row execute function prevent_update_delete();

alter table purchase_payment_method_elections enable row level security;
alter table purchase_payment_method_elections force row level security;
create policy purchase_payment_method_elections_actor_isolation on purchase_payment_method_elections
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  );

-- ---------- exact payment applications ----------
-- Boundary adjudicated for this remediation: pre-R2 payment events are not
-- retroactively allocated here because algorithmic backfill would fabricate
-- allocation evidence that never existed. Legacy rows require an explicit
-- reconciliation workflow. The deterministic installment waterfall governs
-- new payment writes only.
create table purchase_payment_applications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  payment_event_id uuid not null,
  purchase_schedule_installment_id uuid not null,
  settlement_line_id uuid,
  amount_cents bigint not null check (amount_cents > 0),
  principal_cents bigint not null check (principal_cents >= 0),
  financing_charge_cents bigint not null check (financing_charge_cents >= 0),
  fee_cents bigint not null check (fee_cents >= 0),
  prior_installment_status text not null check (prior_installment_status in ('scheduled','deferred','partially_paid','paid','waived_approved','void')),
  created_at timestamptz not null default now(),
  foreign key (payment_event_id, organization_id) references purchase_payment_events(id, organization_id),
  foreign key (purchase_schedule_installment_id, organization_id) references purchase_schedule_installments(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  unique (organization_id, payment_event_id, purchase_schedule_installment_id),
  unique (id, organization_id),
  check (amount_cents = principal_cents + financing_charge_cents + fee_cents)
);

create index purchase_payment_applications_installment_idx
  on purchase_payment_applications(organization_id, purchase_schedule_installment_id, payment_event_id);
create index purchase_payment_applications_settlement_line_idx
  on purchase_payment_applications(organization_id, settlement_line_id)
  where settlement_line_id is not null;

create or replace function validate_purchase_payment_application()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  payment_row record;
  installment_row record;
  line_row record;
  net_amount_cents bigint;
  net_principal_cents bigint;
  net_financing_charge_cents bigint;
  net_fee_cents bigint;
begin
  select * into payment_row
    from purchase_payment_events
   where organization_id=NEW.organization_id
     and id=NEW.payment_event_id;
  if not found then
    raise exception 'purchase payment application payment evidence must belong to the same organization';
  end if;
  select * into installment_row
    from purchase_schedule_installments
   where organization_id=NEW.organization_id
     and id=NEW.purchase_schedule_installment_id
   for update;
  if not found then
    raise exception 'purchase payment application installment must belong to the same organization';
  end if;
  if installment_row.purchase_schedule_id is distinct from payment_row.purchase_schedule_id then
    raise exception 'purchase payment application installment does not belong to the payment schedule';
  end if;
  if payment_row.settlement_line_id is distinct from NEW.settlement_line_id then
    raise exception 'purchase payment application settlement lineage must exactly match its payment evidence';
  end if;
  if NEW.settlement_line_id is not null then
    select * into line_row
      from settlement_lines
     where organization_id=NEW.organization_id
       and id=NEW.settlement_line_id;
    if not found or line_row.line_type <> 'tractor_payment' then
      raise exception 'purchase payment application settlement lineage must be a tractor-payment line';
    end if;
    if line_row.purchase_schedule_id is distinct from payment_row.purchase_schedule_id then
      raise exception 'purchase payment application settlement line schedule mismatch';
    end if;
  end if;

  select coalesce(sum(case when pe.payment_event_type='reversal' then -a.amount_cents else a.amount_cents end),0)::bigint,
         coalesce(sum(case when pe.payment_event_type='reversal' then -a.principal_cents else a.principal_cents end),0)::bigint,
         coalesce(sum(case when pe.payment_event_type='reversal' then -a.financing_charge_cents else a.financing_charge_cents end),0)::bigint,
         coalesce(sum(case when pe.payment_event_type='reversal' then -a.fee_cents else a.fee_cents end),0)::bigint
    into net_amount_cents,net_principal_cents,net_financing_charge_cents,net_fee_cents
    from purchase_payment_applications a
    join purchase_payment_events pe
      on pe.organization_id=a.organization_id
     and pe.id=a.payment_event_id
   where a.organization_id=NEW.organization_id
     and a.purchase_schedule_installment_id=NEW.purchase_schedule_installment_id;

  if payment_row.payment_event_type='reversal' then
    if net_amount_cents - NEW.amount_cents < 0
       or net_principal_cents - NEW.principal_cents < 0
       or net_financing_charge_cents - NEW.financing_charge_cents < 0
       or net_fee_cents - NEW.fee_cents < 0 then
      raise exception 'purchase payment reversal applications exceed prior signed application amounts';
    end if;
  elsif payment_row.payment_event_type='payment' then
    if net_amount_cents + NEW.amount_cents > installment_row.scheduled_amount_cents
       or net_principal_cents + NEW.principal_cents > installment_row.principal_cents
       or net_financing_charge_cents + NEW.financing_charge_cents > installment_row.financing_charge_cents
       or net_fee_cents + NEW.fee_cents > installment_row.fee_cents then
      raise exception 'purchase payment applications exceed scheduled installment component amounts';
    end if;
  else
    raise exception 'unsupported purchase payment event type for installment application';
  end if;
  return NEW;
end;
$$;

create trigger validate_purchase_payment_application_trigger
before insert or update on purchase_payment_applications
for each row execute function validate_purchase_payment_application();
create trigger purchase_payment_applications_append_only
before update or delete on purchase_payment_applications
for each row execute function prevent_update_delete();

create or replace function validate_purchase_payment_event_application_coverage()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  application_amount_cents bigint;
  application_principal_cents bigint;
  application_financing_charge_cents bigint;
  application_fee_cents bigint;
begin
  select coalesce(sum(amount_cents),0)::bigint,
         coalesce(sum(principal_cents),0)::bigint,
         coalesce(sum(financing_charge_cents),0)::bigint,
         coalesce(sum(fee_cents),0)::bigint
    into application_amount_cents,application_principal_cents,application_financing_charge_cents,application_fee_cents
    from purchase_payment_applications
   where organization_id=NEW.organization_id
     and payment_event_id=NEW.id;

  if application_amount_cents <> NEW.amount_cents
     or application_principal_cents <> NEW.principal_cents
     or application_financing_charge_cents <> NEW.interest_cents
     or application_fee_cents <> NEW.fee_cents then
    raise exception 'purchase payment evidence requires exact installment application coverage';
  end if;
  return null;
end;
$$;

create constraint trigger purchase_payment_events_exact_application_coverage
after insert on purchase_payment_events
deferrable initially deferred
for each row execute function validate_purchase_payment_event_application_coverage();

with legacy_unallocated_rows as (
  select pe.id,pe.organization_id,pe.purchase_schedule_id,pe.payment_date,pe.amount_cents,pe.created_at
    from purchase_payment_events pe
   where not exists (
     select 1
       from purchase_payment_applications application
      where application.organization_id=pe.organization_id
        and application.payment_event_id=pe.id
   )
)
insert into financial_migration_evidence(migration_name,table_name,operation,affected_row_count,before_hash,after_hash,approval_reference)
select '0234_purchase_settlement_payment_linkage',
       'purchase_payment_events',
       'legacy_unallocated_payment_events_detected_no_backfill',
       count(*),
       encode(digest(coalesce(string_agg(md5(id::text||'|'||organization_id::text||'|'||purchase_schedule_id::text||'|'||payment_date::text||'|'||amount_cents::text||'|'||created_at::text),' ' order by id),''),'sha256'),'hex'),
       encode(digest(coalesce(string_agg(md5(id::text||'|'||organization_id::text||'|'||purchase_schedule_id::text||'|'||payment_date::text||'|'||amount_cents::text||'|'||created_at::text),' ' order by id),''),'sha256'),'hex'),
       'synthetic-boundary-evidence-only-not-production-approval'
  from legacy_unallocated_rows;

alter table purchase_payment_applications enable row level security;
alter table purchase_payment_applications force row level security;
create policy purchase_payment_applications_internal_tenant_isolation on purchase_payment_applications
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  );

-- ---------- draft allocation intent ----------
create table settlement_tractor_payment_allocation_intents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  settlement_line_id uuid not null,
  purchase_schedule_installment_id uuid not null,
  amount_cents bigint not null check (amount_cents > 0),
  principal_cents bigint not null check (principal_cents >= 0),
  financing_charge_cents bigint not null check (financing_charge_cents >= 0),
  fee_cents bigint not null check (fee_cents >= 0),
  created_at timestamptz not null default now(),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  foreign key (purchase_schedule_installment_id, organization_id) references purchase_schedule_installments(id, organization_id),
  unique (organization_id, settlement_line_id, purchase_schedule_installment_id),
  unique (id, organization_id),
  check (amount_cents = principal_cents + financing_charge_cents + fee_cents)
);

create index settlement_tractor_payment_allocation_intents_installment_idx
  on settlement_tractor_payment_allocation_intents(organization_id, purchase_schedule_installment_id);

create or replace function validate_settlement_tractor_payment_allocation_intent()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  line_row record;
  installment_row record;
begin
  select * into line_row
    from settlement_lines
   where organization_id=NEW.organization_id
     and id=NEW.settlement_line_id;
  if not found or line_row.line_type <> 'tractor_payment' then
    raise exception 'tractor allocation intent requires a tractor-payment settlement line';
  end if;
  if line_row.amount_cents >= 0 then
    raise exception 'tractor allocation intent requires a negative deduction settlement line';
  end if;
  select * into installment_row
    from purchase_schedule_installments
   where organization_id=NEW.organization_id
     and id=NEW.purchase_schedule_installment_id;
  if not found then
    raise exception 'tractor allocation intent installment must belong to the same organization';
  end if;
  if line_row.purchase_schedule_id is distinct from installment_row.purchase_schedule_id then
    raise exception 'tractor allocation intent installment does not belong to the settlement-line purchase schedule';
  end if;
  if NEW.amount_cents <> installment_row.scheduled_amount_cents
    or NEW.principal_cents <> installment_row.principal_cents
    or NEW.financing_charge_cents <> installment_row.financing_charge_cents
    or NEW.fee_cents <> installment_row.fee_cents then
    raise exception 'tractor allocation intent must consume exact scheduled installment components';
  end if;
  return NEW;
end;
$$;

create trigger validate_settlement_tractor_payment_allocation_intent_trigger
before insert or update on settlement_tractor_payment_allocation_intents
for each row execute function validate_settlement_tractor_payment_allocation_intent();
create trigger settlement_tractor_payment_allocation_intents_append_only
before update or delete on settlement_tractor_payment_allocation_intents
for each row execute function prevent_update_delete();

create or replace function protect_linked_tractor_settlement_line()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if OLD.purchase_schedule_id is not null and (
    exists (
      select 1
        from settlement_tractor_payment_allocation_intents intent
       where intent.organization_id=OLD.organization_id
         and intent.settlement_line_id=OLD.id
    ) or exists (
      select 1
        from purchase_payment_events payment
       where payment.organization_id=OLD.organization_id
         and payment.settlement_line_id=OLD.id
    )
  ) then
    raise exception 'linked tractor-payment settlement lines are append-only; use settlement reversal correction evidence';
  end if;
  if TG_OP='DELETE' then return OLD; end if;
  return NEW;
end;
$$;

create trigger linked_tractor_settlement_line_append_only
before update or delete on settlement_lines
for each row execute function protect_linked_tractor_settlement_line();

alter table settlement_tractor_payment_allocation_intents enable row level security;
alter table settlement_tractor_payment_allocation_intents force row level security;
create policy settlement_tractor_payment_allocation_intents_internal on settlement_tractor_payment_allocation_intents
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  );

-- ---------- dedicated pass-through payable/clearing account ----------
insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance,status)
select le.organization_id,le.id,'2310','Equipment financing pass-through payable','liability','credit','active'
  from legal_entities le
on conflict (organization_id,legal_entity_id,code) do nothing;

insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name,status)
select ca.organization_id,ca.id,ca.legal_entity_id,'Equipment financing pass-through payable','active'
  from chart_of_accounts ca
 where ca.code='2310'
on conflict (organization_id,legal_entity_id,name) do nothing;

-- ---------- runtime privilege registry ----------
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,privilege_mode,rationale,'0234'
  from (
    values
      ('purchase_payment_method_elections','management','append_only'),
      ('purchase_payment_method_elections','contractor','append_only'),
      ('purchase_payment_method_elections','system','append_only'),
      ('purchase_payment_method_elections','anonymous','no_access'),
      ('purchase_payment_applications','management','append_only'),
      ('purchase_payment_applications','contractor','no_access'),
      ('purchase_payment_applications','system','append_only'),
      ('purchase_payment_applications','anonymous','no_access'),
      ('settlement_tractor_payment_allocation_intents','management','append_only'),
      ('settlement_tractor_payment_allocation_intents','contractor','no_access'),
      ('settlement_tractor_payment_allocation_intents','system','append_only'),
      ('settlement_tractor_payment_allocation_intents','anonymous','no_access')
  ) rows(table_name,actor_class,privilege_mode)
  cross join lateral (
    values ('purchase settlement payment linkage evidence is append-only and actor-scoped')
  ) rationale(rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;
