-- Ensure even directly inserted or directly marked-posted journal entries must balance at commit.

create or replace function enforce_journal_entry_balance()
returns trigger
language plpgsql
as $$
declare
  target_entry uuid;
  target_org uuid;
  debit_total bigint;
  credit_total bigint;
  entry_status text;
begin
  target_entry := coalesce(NEW.id, OLD.id);
  target_org := coalesce(NEW.organization_id, OLD.organization_id);
  select status into entry_status from journal_entries where id = target_entry and organization_id = target_org;
  if entry_status = 'posted' then
    select coalesce(sum(debit_cents),0), coalesce(sum(credit_cents),0)
      into debit_total, credit_total
      from journal_lines
      where journal_entry_id = target_entry and organization_id = target_org;
    if debit_total <> credit_total or debit_total = 0 then
      raise exception 'posted journal entry must balance with nonzero equal debits and credits (debits %, credits %)', debit_total, credit_total;
    end if;
  end if;
  return null;
end;
$$;

create constraint trigger enforce_journal_entry_balance_trigger
after insert or update on journal_entries
deferrable initially deferred
for each row execute function enforce_journal_entry_balance();
