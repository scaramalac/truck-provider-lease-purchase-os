-- Material ledger preparation, approval, and posting require explicit scoped permissions.

create or replace function user_has_permission(p_organization_id uuid, p_user_id uuid, p_permission_code text)
returns boolean
language sql
stable
as $$
  select exists(
    select 1
    from user_roles ur
    join role_permissions rp on rp.role_code = ur.role_code
    join organization_memberships om on om.organization_id = ur.organization_id and om.user_id = ur.user_id
    join users u on u.id = ur.user_id
    where ur.organization_id = p_organization_id
      and ur.user_id = p_user_id
      and ur.revoked_at is null
      and om.membership_status = 'active'
      and u.status = 'active'
      and rp.permission_code = p_permission_code
  )
$$;

create or replace function enforce_posting_batch_actor_permissions()
returns trigger
language plpgsql
as $$
begin
  if NEW.prepared_by is not null and not user_has_permission(NEW.organization_id, NEW.prepared_by, 'ledger.prepare') then
    raise exception 'posting batch preparer lacks ledger.prepare permission';
  end if;
  if NEW.approved_by is not null and not user_has_permission(NEW.organization_id, NEW.approved_by, 'ledger.approve') then
    raise exception 'posting batch approver lacks ledger.approve permission';
  end if;
  return NEW;
end;
$$;

create trigger enforce_posting_batch_actor_permissions_trigger
before insert or update on posting_batches
for each row execute function enforce_posting_batch_actor_permissions();

drop function if exists post_journal_entry(uuid,uuid,uuid,uuid,date,text,jsonb,uuid,uuid);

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
  batch_prepared_by uuid;
  batch_approved_by uuid;
begin
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) < 2 then
    raise exception 'journal posting requires at least two lines';
  end if;
  if p_posted_by is null then
    raise exception 'journal posting requires an authenticated poster identity';
  end if;
  if not user_has_permission(p_organization_id, p_posted_by, 'ledger.post') then
    raise exception 'journal poster lacks ledger.post permission';
  end if;

  select status,prepared_by,approved_by
    into batch_status,batch_prepared_by,batch_approved_by
    from posting_batches
    where id = p_posting_batch_id and organization_id = p_organization_id
    for update;
  if batch_status is null then
    raise exception 'posting batch not found in organization';
  end if;
  if batch_status <> 'approved' then
    raise exception 'only an approved posting batch can be posted';
  end if;
  if batch_prepared_by is null or batch_approved_by is null then
    raise exception 'approved posting batch lacks preparer or approver identity';
  end if;
  if p_posted_by = batch_prepared_by then
    raise exception 'separation of duties violation: preparer cannot post the same batch';
  end if;
  if p_posted_by = batch_approved_by then
    raise exception 'separation of duties violation: approver cannot post the same batch';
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
    set status='posted', posted_at=now(), posted_by=p_posted_by
    where id=entry_id and organization_id=p_organization_id;

  update posting_batches
    set status='posted', posted_at=now()
    where id=p_posting_batch_id and organization_id=p_organization_id;

  return entry_id;
end;
$$;
