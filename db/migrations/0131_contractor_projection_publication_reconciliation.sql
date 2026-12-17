-- Contractor-facing ancillary projection hardening: race-safe approved price ranges,
-- explicit publication state, current-effective contractor price visibility and reconciliation evidence.

alter table ancillary_service_price_versions
  add column if not exists approved_effective_range daterange
  generated always as (daterange(effective_from, coalesce(effective_to, date 'infinity'), '[)')) stored;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='no_overlapping_approved_price_version_ranges') then
    alter table ancillary_service_price_versions
      add constraint no_overlapping_approved_price_version_ranges
      exclude using gist (
        organization_id with =,
        service_catalog_id with =,
        approved_effective_range with &&
      ) where (status='approved_for_modeling');
  end if;
end $$;

alter table contractor_ancillary_charge_disclosures
  add column if not exists contractor_publication_state text not null default 'withheld'
  check (contractor_publication_state in ('withheld','published'));

update contractor_ancillary_charge_disclosures disclosure
   set contractor_publication_state = case
     when event.status in ('authorized','invoiced','settled','paid','refunded','disputed','reversed') then 'published'
     else 'withheld'
   end
  from ancillary_service_charge_events event
 where event.organization_id=disclosure.organization_id
   and event.id=disclosure.charge_event_id;

create or replace function contractor_ancillary_charge_publication_state(source_status text) returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when source_status in ('authorized','invoiced','settled','paid','refunded','disputed','reversed') then 'published'
    else 'withheld'
  end
$$;

create or replace function sync_contractor_ancillary_charge_disclosure() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_ancillary_charge_disclosures where organization_id=OLD.organization_id and charge_event_id=OLD.id;
    return OLD;
  end if;
  insert into contractor_ancillary_charge_disclosures(organization_id,charge_event_id,contractor_id,service_catalog_id,invoice_number,service_date,status,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,tax_collected_cents,discount_credit_cents,refund_cents,contractor_publication_state)
  values(NEW.organization_id,NEW.id,NEW.contractor_id,NEW.service_catalog_id,NEW.invoice_number,NEW.service_date,NEW.status,NEW.contractor_charge_cents,NEW.government_fee_cents,NEW.premium_reimbursement_cents,NEW.tax_collected_cents,NEW.discount_credit_cents,NEW.refund_cents,contractor_ancillary_charge_publication_state(NEW.status))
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
    refund_cents=excluded.refund_cents,
    contractor_publication_state=excluded.contractor_publication_state;
  return NEW;
end;
$$;

drop policy if exists tenant_contractor_isolation on contractor_ancillary_charge_disclosures;
create policy tenant_contractor_isolation on contractor_ancillary_charge_disclosures
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or (contractor_id = app_current_contractor_id() and contractor_publication_state = 'published')
    )
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or (contractor_id = app_current_contractor_id() and contractor_publication_state = 'published')
    )
  );

drop policy if exists tenant_isolation on contractor_ancillary_price_options;
drop policy if exists tenant_contractor_current_price_option_isolation on contractor_ancillary_price_options;
create policy tenant_contractor_current_price_option_isolation on contractor_ancillary_price_options
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or (
        effective_from <= current_date
        and (effective_to is null or effective_to > current_date)
        and exists(
          select 1 from ancillary_service_catalog service
           where service.organization_id=contractor_ancillary_price_options.organization_id
             and service.id=contractor_ancillary_price_options.service_catalog_id
             and service.active=true
             and (service.required_legal_approval=false or service.legal_approval_status='approved')
        )
      )
    )
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or (
        effective_from <= current_date
        and (effective_to is null or effective_to > current_date)
        and exists(
          select 1 from ancillary_service_catalog service
           where service.organization_id=contractor_ancillary_price_options.organization_id
             and service.id=contractor_ancillary_price_options.service_catalog_id
             and service.active=true
             and (service.required_legal_approval=false or service.legal_approval_status='approved')
        )
      )
    )
  );

create or replace function contractor_ancillary_projection_reconciliation()
returns table(projection_name text, mismatch_count bigint)
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
begin
  if app_actor_type() in ('contractor','anonymous') then
    raise exception 'contractor ancillary projection reconciliation is restricted to internal operations';
  end if;
  return query with price_source as (
  select organization_id,id,service_catalog_id,version,contractor_price_cents,billing_frequency,effective_from,effective_to
    from ancillary_service_price_versions
   where status='approved_for_modeling'
), price_comparison as (
  select source.id source_id,
         projection.price_version_id projection_id,
         (
           projection.service_catalog_id is distinct from source.service_catalog_id
           or projection.version is distinct from source.version
           or projection.contractor_price_cents is distinct from source.contractor_price_cents
           or projection.billing_frequency is distinct from source.billing_frequency
           or projection.effective_from is distinct from source.effective_from
           or projection.effective_to is distinct from source.effective_to
         ) values_differ
    from price_source source
    full outer join contractor_ancillary_price_options projection
      on projection.organization_id=source.organization_id
     and projection.price_version_id=source.id
), charge_source as (
  select organization_id,id,contractor_id,service_catalog_id,invoice_number,service_date,status,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,tax_collected_cents,discount_credit_cents,refund_cents,contractor_ancillary_charge_publication_state(status) expected_publication_state
    from ancillary_service_charge_events
), charge_comparison as (
  select source.id source_id,
         projection.charge_event_id projection_id,
         (
           projection.contractor_id is distinct from source.contractor_id
           or projection.service_catalog_id is distinct from source.service_catalog_id
           or projection.invoice_number is distinct from source.invoice_number
           or projection.service_date is distinct from source.service_date
           or projection.status is distinct from source.status
           or projection.contractor_charge_cents is distinct from source.contractor_charge_cents
           or projection.government_fee_cents is distinct from source.government_fee_cents
           or projection.premium_reimbursement_cents is distinct from source.premium_reimbursement_cents
           or projection.tax_collected_cents is distinct from source.tax_collected_cents
           or projection.discount_credit_cents is distinct from source.discount_credit_cents
           or projection.refund_cents is distinct from source.refund_cents
           or projection.contractor_publication_state is distinct from source.expected_publication_state
         ) values_differ
    from charge_source source
    full outer join contractor_ancillary_charge_disclosures projection
      on projection.organization_id=source.organization_id
     and projection.charge_event_id=source.id
), rental_source as (
  select assignment.organization_id,assignment.id,assignment.contractor_id,item.inventory_tag,item.description,assignment.status,assignment.rental_start,assignment.rental_end,assignment.weekly_charge_cents,assignment.deposit_cents,assignment.deposit_refunded_cents,assignment.damage_charge_cents
    from rental_equipment_assignments assignment
    join rental_equipment_items item on item.organization_id=assignment.organization_id and item.id=assignment.rental_equipment_item_id
), rental_comparison as (
  select source.id source_id,
         projection.rental_assignment_id projection_id,
         (
           projection.contractor_id is distinct from source.contractor_id
           or projection.inventory_tag is distinct from source.inventory_tag
           or projection.description is distinct from source.description
           or projection.status is distinct from source.status
           or projection.rental_start is distinct from source.rental_start
           or projection.rental_end is distinct from source.rental_end
           or projection.weekly_charge_cents is distinct from source.weekly_charge_cents
           or projection.deposit_cents is distinct from source.deposit_cents
           or projection.deposit_refunded_cents is distinct from source.deposit_refunded_cents
           or projection.damage_charge_cents is distinct from source.damage_charge_cents
         ) values_differ
    from rental_source source
    full outer join contractor_rental_equipment_disclosures projection
      on projection.organization_id=source.organization_id
     and projection.rental_assignment_id=source.id
), maintenance_comparison as (
  select source.id source_id,
         projection.maintenance_order_id projection_id,
         (
           projection.contractor_id is distinct from source.contractor_id
           or projection.invoice_number is distinct from source.invoice_number
           or projection.service_category is distinct from source.service_category
           or projection.description is distinct from source.description
           or projection.status is distinct from source.status
           or projection.selling_price_cents is distinct from source.selling_price_cents
           or projection.covered_by_agreement is distinct from source.covered_by_agreement
           or projection.created_at is distinct from source.created_at
         ) values_differ
    from maintenance_service_orders source
    full outer join contractor_maintenance_service_disclosures projection
      on projection.organization_id=source.organization_id
     and projection.maintenance_order_id=source.id
)
select 'contractor_ancillary_price_options'::text projection_name,count(*)::bigint mismatch_count
  from price_comparison where source_id is null or projection_id is null or values_differ
union all
select 'contractor_ancillary_charge_disclosures'::text,count(*)::bigint
  from charge_comparison where source_id is null or projection_id is null or values_differ
union all
select 'contractor_rental_equipment_disclosures'::text,count(*)::bigint
  from rental_comparison where source_id is null or projection_id is null or values_differ
union all
select 'contractor_maintenance_service_disclosures'::text,count(*)::bigint
  from maintenance_comparison where source_id is null or projection_id is null or values_differ;
end;
$$;
