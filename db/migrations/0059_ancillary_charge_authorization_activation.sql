create or replace function enforce_ancillary_charge_activation() returns trigger as $$
declare
  service_active boolean;
begin
  if (
    (tg_op = 'INSERT' and NEW.status in ('authorized','invoiced','settled','paid'))
    or (tg_op = 'UPDATE' and OLD.status = 'pending_authorization' and NEW.status = 'authorized')
  ) then
    select active into service_active
      from ancillary_service_catalog
      where id = NEW.service_catalog_id and organization_id = NEW.organization_id;
    if service_active is not true then
      raise exception 'ancillary charge authorization requires an active approved service';
    end if;
  end if;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists enforce_ancillary_charge_activation on ancillary_service_charge_events;
create trigger enforce_ancillary_charge_activation
  before insert or update of status, service_catalog_id, organization_id on ancillary_service_charge_events
  for each row execute function enforce_ancillary_charge_activation();
