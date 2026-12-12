-- Narrow contractor-facing projections for ancillary price, invoice, rental and maintenance disclosures.
-- These tables intentionally omit internal cost, margin, compensation, acquisition and provider economics.

create table contractor_ancillary_price_options (
  organization_id uuid not null references organizations(id),
  service_catalog_id uuid not null,
  price_version_id uuid not null,
  version integer not null check (version > 0),
  contractor_price_cents bigint not null check (contractor_price_cents >= 0),
  billing_frequency text not null,
  effective_from date not null,
  effective_to date,
  published_at timestamptz not null default now(),
  primary key (organization_id, price_version_id),
  foreign key (service_catalog_id, organization_id) references ancillary_service_catalog(id, organization_id),
  foreign key (price_version_id, organization_id) references ancillary_service_price_versions(id, organization_id),
  check (effective_to is null or effective_to > effective_from)
);

create table contractor_ancillary_charge_disclosures (
  organization_id uuid not null references organizations(id),
  charge_event_id uuid not null,
  contractor_id uuid not null,
  service_catalog_id uuid not null,
  invoice_number text not null,
  service_date date not null,
  status text not null,
  contractor_charge_cents bigint not null check (contractor_charge_cents >= 0),
  government_fee_cents bigint not null default 0 check (government_fee_cents >= 0),
  premium_reimbursement_cents bigint not null default 0 check (premium_reimbursement_cents >= 0),
  tax_collected_cents bigint not null default 0 check (tax_collected_cents >= 0),
  discount_credit_cents bigint not null default 0 check (discount_credit_cents >= 0),
  refund_cents bigint not null default 0 check (refund_cents >= 0),
  published_at timestamptz not null default now(),
  primary key (organization_id, charge_event_id),
  foreign key (charge_event_id, organization_id) references ancillary_service_charge_events(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (service_catalog_id, organization_id) references ancillary_service_catalog(id, organization_id)
);

create table contractor_rental_equipment_disclosures (
  organization_id uuid not null references organizations(id),
  rental_assignment_id uuid not null,
  contractor_id uuid not null,
  inventory_tag text not null,
  description text not null,
  status text not null,
  rental_start date not null,
  rental_end date,
  weekly_charge_cents bigint not null default 0 check (weekly_charge_cents >= 0),
  deposit_cents bigint not null default 0 check (deposit_cents >= 0),
  deposit_refunded_cents bigint not null default 0 check (deposit_refunded_cents >= 0),
  damage_charge_cents bigint not null default 0 check (damage_charge_cents >= 0),
  published_at timestamptz not null default now(),
  primary key (organization_id, rental_assignment_id),
  foreign key (rental_assignment_id, organization_id) references rental_equipment_assignments(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  check (rental_end is null or rental_end >= rental_start),
  check (deposit_refunded_cents <= deposit_cents)
);

create table contractor_maintenance_service_disclosures (
  organization_id uuid not null references organizations(id),
  maintenance_order_id uuid not null,
  contractor_id uuid not null,
  invoice_number text not null,
  service_category text not null,
  description text not null,
  status text not null,
  selling_price_cents bigint not null default 0 check (selling_price_cents >= 0),
  covered_by_agreement boolean not null default false,
  created_at timestamptz not null,
  published_at timestamptz not null default now(),
  primary key (organization_id, maintenance_order_id),
  foreign key (maintenance_order_id, organization_id) references maintenance_service_orders(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  check (covered_by_agreement = false or selling_price_cents = 0)
);

do $$
declare table_name text;
begin
  foreach table_name in array array['contractor_ancillary_price_options','contractor_ancillary_charge_disclosures','contractor_rental_equipment_disclosures','contractor_maintenance_service_disclosures'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;
  foreach table_name in array array['contractor_ancillary_charge_disclosures','contractor_rental_equipment_disclosures','contractor_maintenance_service_disclosures'] loop
    execute format('drop policy tenant_isolation on %I', table_name);
    execute format('create policy tenant_contractor_isolation on %I using ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id())) with check ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id()))', table_name);
  end loop;
end $$;

create or replace function sync_contractor_ancillary_price_option() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_ancillary_price_options where organization_id=OLD.organization_id and price_version_id=OLD.id;
    return OLD;
  end if;
  if NEW.status = 'approved_for_modeling' then
    insert into contractor_ancillary_price_options(organization_id,service_catalog_id,price_version_id,version,contractor_price_cents,billing_frequency,effective_from,effective_to)
    values(NEW.organization_id,NEW.service_catalog_id,NEW.id,NEW.version,NEW.contractor_price_cents,NEW.billing_frequency,NEW.effective_from,NEW.effective_to)
    on conflict(organization_id,price_version_id) do update set
      service_catalog_id=excluded.service_catalog_id,
      version=excluded.version,
      contractor_price_cents=excluded.contractor_price_cents,
      billing_frequency=excluded.billing_frequency,
      effective_from=excluded.effective_from,
      effective_to=excluded.effective_to;
  else
    delete from contractor_ancillary_price_options where organization_id=NEW.organization_id and price_version_id=NEW.id;
  end if;
  return NEW;
end;
$$;

create trigger sync_contractor_ancillary_price_option_trigger
after insert or update or delete on ancillary_service_price_versions
for each row execute function sync_contractor_ancillary_price_option();

insert into contractor_ancillary_price_options(organization_id,service_catalog_id,price_version_id,version,contractor_price_cents,billing_frequency,effective_from,effective_to)
select organization_id,service_catalog_id,id,version,contractor_price_cents,billing_frequency,effective_from,effective_to
from ancillary_service_price_versions
where status='approved_for_modeling'
on conflict(organization_id,price_version_id) do nothing;

create or replace function enforce_non_overlapping_approved_price_versions() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'approved_for_modeling' and exists (
    select 1 from ancillary_service_price_versions existing
    where existing.organization_id=NEW.organization_id
      and existing.service_catalog_id=NEW.service_catalog_id
      and existing.id <> NEW.id
      and existing.status='approved_for_modeling'
      and existing.effective_from < coalesce(NEW.effective_to, date 'infinity')
      and coalesce(existing.effective_to, date 'infinity') > NEW.effective_from
  ) then
    raise exception 'approved ancillary service price versions must not overlap';
  end if;
  return NEW;
end;
$$;

create trigger enforce_non_overlapping_approved_price_versions_trigger
before insert or update on ancillary_service_price_versions
for each row execute function enforce_non_overlapping_approved_price_versions();

create or replace function sync_contractor_ancillary_charge_disclosure() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_ancillary_charge_disclosures where organization_id=OLD.organization_id and charge_event_id=OLD.id;
    return OLD;
  end if;
  insert into contractor_ancillary_charge_disclosures(organization_id,charge_event_id,contractor_id,service_catalog_id,invoice_number,service_date,status,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,tax_collected_cents,discount_credit_cents,refund_cents)
  values(NEW.organization_id,NEW.id,NEW.contractor_id,NEW.service_catalog_id,NEW.invoice_number,NEW.service_date,NEW.status,NEW.contractor_charge_cents,NEW.government_fee_cents,NEW.premium_reimbursement_cents,NEW.tax_collected_cents,NEW.discount_credit_cents,NEW.refund_cents)
  on conflict(organization_id,charge_event_id) do update set
    contractor_id=excluded.contractor_id,
    service_catalog_id=excluded.service_catalog_id,
    invoice_number=excluded.invoice_number,
    service_date=excluded.service_date,
    status=excluded.status,
    contractor_charge_cents=excluded.contractor_charge_cents,
    government_fee_cents=excluded.government_fee_cents,
    premium_reimbursement_cents=excluded.premium_reimbursement_cents,
    tax_collected_cents=excluded.tax_collected_cents,
    discount_credit_cents=excluded.discount_credit_cents,
    refund_cents=excluded.refund_cents;
  return NEW;
end;
$$;

create trigger sync_contractor_ancillary_charge_disclosure_trigger
after insert or update or delete on ancillary_service_charge_events
for each row execute function sync_contractor_ancillary_charge_disclosure();

insert into contractor_ancillary_charge_disclosures(organization_id,charge_event_id,contractor_id,service_catalog_id,invoice_number,service_date,status,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,tax_collected_cents,discount_credit_cents,refund_cents)
select organization_id,id,contractor_id,service_catalog_id,invoice_number,service_date,status,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,tax_collected_cents,discount_credit_cents,refund_cents
from ancillary_service_charge_events
on conflict(organization_id,charge_event_id) do nothing;

create or replace function sync_contractor_rental_equipment_disclosure() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare item_record record;
begin
  if TG_OP = 'DELETE' then
    delete from contractor_rental_equipment_disclosures where organization_id=OLD.organization_id and rental_assignment_id=OLD.id;
    return OLD;
  end if;
  select inventory_tag,description into item_record from rental_equipment_items where organization_id=NEW.organization_id and id=NEW.rental_equipment_item_id;
  insert into contractor_rental_equipment_disclosures(organization_id,rental_assignment_id,contractor_id,inventory_tag,description,status,rental_start,rental_end,weekly_charge_cents,deposit_cents,deposit_refunded_cents,damage_charge_cents)
  values(NEW.organization_id,NEW.id,NEW.contractor_id,coalesce(item_record.inventory_tag,'unknown'),coalesce(item_record.description,'rental equipment'),NEW.status,NEW.rental_start,NEW.rental_end,NEW.weekly_charge_cents,NEW.deposit_cents,NEW.deposit_refunded_cents,NEW.damage_charge_cents)
  on conflict(organization_id,rental_assignment_id) do update set
    contractor_id=excluded.contractor_id,
    inventory_tag=excluded.inventory_tag,
    description=excluded.description,
    status=excluded.status,
    rental_start=excluded.rental_start,
    rental_end=excluded.rental_end,
    weekly_charge_cents=excluded.weekly_charge_cents,
    deposit_cents=excluded.deposit_cents,
    deposit_refunded_cents=excluded.deposit_refunded_cents,
    damage_charge_cents=excluded.damage_charge_cents;
  return NEW;
end;
$$;

create trigger sync_contractor_rental_equipment_disclosure_trigger
after insert or update or delete on rental_equipment_assignments
for each row execute function sync_contractor_rental_equipment_disclosure();

create or replace function sync_contractor_rental_item_disclosure() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  update contractor_rental_equipment_disclosures disclosure
     set inventory_tag=NEW.inventory_tag,description=NEW.description
    from rental_equipment_assignments assignment
   where assignment.rental_equipment_item_id=NEW.id
     and assignment.organization_id=NEW.organization_id
     and disclosure.rental_assignment_id=assignment.id
     and disclosure.organization_id=assignment.organization_id;
  return NEW;
end;
$$;

create trigger sync_contractor_rental_item_disclosure_trigger
after update of inventory_tag,description on rental_equipment_items
for each row execute function sync_contractor_rental_item_disclosure();

insert into contractor_rental_equipment_disclosures(organization_id,rental_assignment_id,contractor_id,inventory_tag,description,status,rental_start,rental_end,weekly_charge_cents,deposit_cents,deposit_refunded_cents,damage_charge_cents)
select assignment.organization_id,assignment.id,assignment.contractor_id,item.inventory_tag,item.description,assignment.status,assignment.rental_start,assignment.rental_end,assignment.weekly_charge_cents,assignment.deposit_cents,assignment.deposit_refunded_cents,assignment.damage_charge_cents
from rental_equipment_assignments assignment
join rental_equipment_items item on item.id=assignment.rental_equipment_item_id and item.organization_id=assignment.organization_id
on conflict(organization_id,rental_assignment_id) do nothing;

create or replace function sync_contractor_maintenance_service_disclosure() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_maintenance_service_disclosures where organization_id=OLD.organization_id and maintenance_order_id=OLD.id;
    return OLD;
  end if;
  insert into contractor_maintenance_service_disclosures(organization_id,maintenance_order_id,contractor_id,invoice_number,service_category,description,status,selling_price_cents,covered_by_agreement,created_at)
  values(NEW.organization_id,NEW.id,NEW.contractor_id,NEW.invoice_number,NEW.service_category,NEW.description,NEW.status,NEW.selling_price_cents,NEW.covered_by_agreement,NEW.created_at)
  on conflict(organization_id,maintenance_order_id) do update set
    contractor_id=excluded.contractor_id,
    invoice_number=excluded.invoice_number,
    service_category=excluded.service_category,
    description=excluded.description,
    status=excluded.status,
    selling_price_cents=excluded.selling_price_cents,
    covered_by_agreement=excluded.covered_by_agreement,
    created_at=excluded.created_at;
  return NEW;
end;
$$;

create trigger sync_contractor_maintenance_service_disclosure_trigger
after insert or update or delete on maintenance_service_orders
for each row execute function sync_contractor_maintenance_service_disclosure();

insert into contractor_maintenance_service_disclosures(organization_id,maintenance_order_id,contractor_id,invoice_number,service_category,description,status,selling_price_cents,covered_by_agreement,created_at)
select organization_id,id,contractor_id,invoice_number,service_category,description,status,selling_price_cents,covered_by_agreement,created_at
from maintenance_service_orders
on conflict(organization_id,maintenance_order_id) do nothing;

drop policy if exists contractor_current_price_version_read on ancillary_service_price_versions;
