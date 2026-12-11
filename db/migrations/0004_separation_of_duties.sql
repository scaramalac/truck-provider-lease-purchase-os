-- Separation-of-duties controls for material financial posting workflows.

alter table settlement_statements add column prepared_by uuid references users(id);
alter table settlement_statements add column posted_by uuid references users(id);

create or replace function enforce_financial_separation_of_duties()
returns trigger
language plpgsql
as $$
begin
  if TG_TABLE_NAME = 'posting_batches' then
    if NEW.status in ('approved','posted') and NEW.prepared_by is not null and NEW.approved_by = NEW.prepared_by then
      raise exception 'separation of duties violation: preparer cannot approve the same posting batch';
    end if;
  elsif TG_TABLE_NAME = 'settlement_statements' then
    if NEW.status in ('approved','posted') and NEW.prepared_by is not null and NEW.approved_by = NEW.prepared_by then
      raise exception 'separation of duties violation: preparer cannot approve the same settlement';
    end if;
    if NEW.status = 'posted' and NEW.posted_by is not null and NEW.approved_by is not null and NEW.posted_by = NEW.approved_by then
      raise exception 'separation of duties violation: approver cannot post the same settlement';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger posting_batches_separation_of_duties
before insert or update on posting_batches
for each row execute function enforce_financial_separation_of_duties();

create trigger settlement_statements_separation_of_duties
before insert or update on settlement_statements
for each row execute function enforce_financial_separation_of_duties();
