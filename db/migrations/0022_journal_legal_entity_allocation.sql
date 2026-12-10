-- Prevent journal lines from allocating amounts to ledger accounts owned by a different legal entity.

create or replace function validate_journal_line_legal_entity()
returns trigger
language plpgsql
as $$
declare
  entry_entity uuid;
  batch_entity uuid;
  account_entity uuid;
begin
  select legal_entity_id, (select legal_entity_id from posting_batches pb where pb.id = je.posting_batch_id and pb.organization_id = je.organization_id)
    into entry_entity, batch_entity
    from journal_entries je
    where je.id = NEW.journal_entry_id and je.organization_id = NEW.organization_id;
  if entry_entity is null then
    raise exception 'journal entry not found for legal entity validation';
  end if;
  if batch_entity is distinct from entry_entity then
    raise exception 'journal entry legal entity must match its posting batch legal entity';
  end if;
  select legal_entity_id into account_entity
    from ledger_accounts
    where id = NEW.ledger_account_id and organization_id = NEW.organization_id;
  if account_entity is distinct from entry_entity then
    raise exception 'journal line legal entity allocation mismatch';
  end if;
  return NEW;
end;
$$;

create trigger validate_journal_line_legal_entity_trigger
before insert or update on journal_lines
for each row execute function validate_journal_line_legal_entity();

create or replace function validate_existing_journal_lines_legal_entity()
returns trigger
language plpgsql
as $$
declare
  mismatches integer;
begin
  select count(*) into mismatches
    from journal_lines jl
    join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
    where jl.journal_entry_id = NEW.id
      and jl.organization_id = NEW.organization_id
      and la.legal_entity_id is distinct from NEW.legal_entity_id;
  if mismatches > 0 then
    raise exception 'journal entry legal entity update would orphan existing journal line allocations';
  end if;
  return NEW;
end;
$$;

create trigger validate_existing_journal_lines_legal_entity_trigger
before update of legal_entity_id on journal_entries
for each row execute function validate_existing_journal_lines_legal_entity();
