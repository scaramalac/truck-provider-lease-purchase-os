-- Corrections to posted journals require linked reversal entries.

create or replace function validate_journal_reversal_link()
returns trigger
language plpgsql
as $$
begin
  if NEW.reversal_of_id is not null and not exists (
    select 1 from journal_entries original
    where original.id = NEW.reversal_of_id
      and original.organization_id = NEW.organization_id
      and original.status in ('posted','reversed')
  ) then
    raise exception 'reversal entry must reference a posted journal entry in the same organization';
  end if;
  return NEW;
end;
$$;

create trigger validate_journal_reversal_link_trigger
before insert or update on journal_entries
for each row execute function validate_journal_reversal_link();

create or replace function prevent_posted_journal_entry_mutation()
returns trigger
language plpgsql
as $$
begin
  if OLD.status = 'posted' then
    if TG_OP = 'DELETE' then
      raise exception 'posted journal entries cannot be deleted; create a reversal';
    end if;
    if NEW.status = 'reversed' and OLD.status = 'posted' then
      if not exists (
        select 1 from journal_entries reversal
        where reversal.reversal_of_id = OLD.id
          and reversal.organization_id = OLD.organization_id
          and reversal.status = 'posted'
      ) then
        raise exception 'posted journal entry cannot be marked reversed without a posted linked reversal entry';
      end if;
      return NEW;
    end if;
    raise exception 'posted journal entries cannot be changed; create a reversal';
  end if;
  return coalesce(NEW, OLD);
end;
$$;
