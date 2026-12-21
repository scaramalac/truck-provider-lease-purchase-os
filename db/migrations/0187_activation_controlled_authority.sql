-- Contractor-directed pending elections cannot be activated in a second direct write.
-- Activation and reactivation require controlled management or system authority.

create or replace function validate_ancillary_election_transition()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.status is distinct from OLD.status then
    if OLD.status = 'legacy_evidence_required' then
      raise exception 'legacy ancillary elections are terminal and require new consent lineage';
    end if;
    if NEW.status = 'legacy_evidence_required' then
      return NEW;
    end if;
    if NEW.status = 'active' and OLD.status <> 'active' and coalesce(current_setting('app.actor_type', true), '') not in ('management','system') then
      raise exception 'ancillary election activation requires controlled management or system authority';
    end if;
    if OLD.status in ('cancelled','rejected') then
      raise exception 'terminal ancillary elections cannot transition to another status';
    end if;
    if OLD.status = 'elected_pending_activation' and NEW.status not in ('active','cancelled','rejected','suspended') then
      raise exception 'invalid pending ancillary election transition';
    end if;
    if OLD.status = 'active' and NEW.status not in ('suspended','cancelled') then
      raise exception 'invalid active ancillary election transition';
    end if;
    if OLD.status = 'suspended' and NEW.status not in ('active','cancelled') then
      raise exception 'invalid suspended ancillary election transition';
    end if;
  end if;
  return NEW;
end;
$$;
