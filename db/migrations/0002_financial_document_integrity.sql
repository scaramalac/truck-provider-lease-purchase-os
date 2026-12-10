-- Financial and document integrity hardening for the Phase 2 foundation.

-- Posted journal entries must balance when they transition to posted status.
create or replace function validate_journal_entry_posting()
returns trigger
language plpgsql
as $$
declare
  debit_total bigint;
  credit_total bigint;
begin
  if NEW.status = 'posted' then
    select coalesce(sum(debit_cents),0), coalesce(sum(credit_cents),0)
      into debit_total, credit_total
      from journal_lines
      where journal_entry_id = NEW.id and organization_id = NEW.organization_id;
    if debit_total <> credit_total or debit_total = 0 then
      raise exception 'posted journal entry must balance with nonzero equal debits and credits (debits %, credits %)', debit_total, credit_total;
    end if;
    if NEW.posted_at is null then
      NEW.posted_at := now();
    end if;
  end if;
  return NEW;
end;
$$;

create trigger validate_journal_entry_posting_trigger
before insert or update on journal_entries
for each row execute function validate_journal_entry_posting();

-- Journal lines must use ledger accounts owned by the same legal entity as the entry.
create or replace function enforce_journal_line_legal_entity()
returns trigger
language plpgsql
as $$
declare
  entry_entity uuid;
  account_entity uuid;
begin
  select legal_entity_id into entry_entity from journal_entries where id = NEW.journal_entry_id and organization_id = NEW.organization_id;
  select legal_entity_id into account_entity from ledger_accounts where id = NEW.ledger_account_id and organization_id = NEW.organization_id;
  if entry_entity is null or account_entity is null or entry_entity <> account_entity then
    raise exception 'journal line account legal entity does not match journal entry legal entity';
  end if;
  return NEW;
end;
$$;

create trigger enforce_journal_line_legal_entity_trigger
before insert or update on journal_lines
for each row execute function enforce_journal_line_legal_entity();

-- Database-backed transactional posting function. The function runs in the caller transaction;
-- any validation failure rolls back the entire posting batch/entry/lines together.
create or replace function post_journal_entry(
  p_organization_id uuid,
  p_legal_entity_id uuid,
  p_posting_batch_id uuid,
  p_accounting_period_id uuid,
  p_entry_date date,
  p_memo text,
  p_lines jsonb,
  p_posted_by uuid default null
)
returns uuid
language plpgsql
as $$
declare
  entry_id uuid;
  line jsonb;
  line_count integer;
begin
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) < 2 then
    raise exception 'journal posting requires at least two lines';
  end if;

  insert into journal_entries(
    organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,posted_by
  ) values (
    p_organization_id,p_legal_entity_id,p_posting_batch_id,p_accounting_period_id,p_entry_date,'draft',p_memo,p_posted_by
  ) returning id into entry_id;

  for line in select * from jsonb_array_elements(p_lines)
  loop
    insert into journal_lines(
      organization_id,journal_entry_id,ledger_account_id,contractor_id,debit_cents,credit_cents,memo
    ) values (
      p_organization_id,
      entry_id,
      (line->>'ledger_account_id')::uuid,
      nullif(line->>'contractor_id','')::uuid,
      coalesce((line->>'debit_cents')::bigint,0),
      coalesce((line->>'credit_cents')::bigint,0),
      line->>'memo'
    );
  end loop;

  update journal_entries
    set status='posted', posted_at=now(), posted_by=coalesce(p_posted_by, posted_by)
    where id=entry_id and organization_id=p_organization_id;

  return entry_id;
end;
$$;

-- Constrain document owner types and enforce coherent ownership references for implemented owner types.
alter table document_objects
  add constraint document_objects_owner_type_allowed
  check (owner_type in ('organization','contractor','contract_instance','legal_entity','workflow','settlement','escrow','integration','other'));

create or replace function enforce_document_owner_integrity()
returns trigger
language plpgsql
as $$
begin
  if NEW.owner_type = 'organization' and NEW.owner_id <> NEW.organization_id then
    raise exception 'organization document owner_id must equal organization_id';
  end if;
  if NEW.owner_type = 'contractor' then
    if NEW.contractor_id is null or NEW.owner_id <> NEW.contractor_id then
      raise exception 'contractor document owner must match contractor_id';
    end if;
  end if;
  if NEW.owner_type = 'contract_instance' then
    if NEW.contract_instance_id is null or NEW.owner_id <> NEW.contract_instance_id then
      raise exception 'contract document owner must match contract_instance_id';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger enforce_document_owner_integrity_trigger
before insert or update on document_objects
for each row execute function enforce_document_owner_integrity();
