-- Allow the transactional posting function to create linked reversal entries.

drop function if exists post_journal_entry(uuid,uuid,uuid,uuid,date,text,jsonb,uuid);

create or replace function post_journal_entry(
  p_organization_id uuid,
  p_legal_entity_id uuid,
  p_posting_batch_id uuid,
  p_accounting_period_id uuid,
  p_entry_date date,
  p_memo text,
  p_lines jsonb,
  p_posted_by uuid default null,
  p_reversal_of_id uuid default null
)
returns uuid
language plpgsql
as $$
declare
  entry_id uuid;
  line jsonb;
  batch_status text;
begin
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) < 2 then
    raise exception 'journal posting requires at least two lines';
  end if;

  select status into batch_status
    from posting_batches
    where id = p_posting_batch_id and organization_id = p_organization_id
    for update;
  if batch_status is null then
    raise exception 'posting batch not found in organization';
  end if;
  if batch_status in ('posted','rejected') then
    raise exception 'posting batch cannot be posted again';
  end if;

  insert into journal_entries(
    organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,posted_by,reversal_of_id
  ) values (
    p_organization_id,p_legal_entity_id,p_posting_batch_id,p_accounting_period_id,p_entry_date,'draft',p_memo,p_posted_by,p_reversal_of_id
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

  update posting_batches
    set status='posted', posted_at=now()
    where id=p_posting_batch_id and organization_id=p_organization_id;

  return entry_id;
end;
$$;
