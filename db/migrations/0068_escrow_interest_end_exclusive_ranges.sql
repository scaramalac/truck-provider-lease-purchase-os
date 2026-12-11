-- Escrow interest periods are end-exclusive throughout the application UI and calculation engine.
-- Represent them as half-open date ranges so contiguous quarters do not overlap.

alter table escrow_interest_periods
  drop constraint if exists no_overlapping_escrow_interest_periods;

alter table escrow_interest_periods
  drop column if exists period_range;

alter table escrow_interest_periods
  add column period_range daterange generated always as (daterange(period_start, period_end, '[)')) stored;

alter table escrow_interest_periods
  add constraint no_overlapping_escrow_interest_periods
  exclude using gist (
    organization_id with =,
    escrow_account_id with =,
    period_range with &&
  );

create or replace function prevent_escrow_period_overlap()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from escrow_interest_periods existing
    where existing.organization_id = NEW.organization_id
      and existing.escrow_account_id = NEW.escrow_account_id
      and existing.id <> coalesce(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      and daterange(existing.period_start, existing.period_end, '[)') && daterange(NEW.period_start, NEW.period_end, '[)')
  ) then
    raise exception 'overlapping escrow interest period';
  end if;
  return NEW;
end;
$$;
