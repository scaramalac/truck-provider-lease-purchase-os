-- D5 closure tranche (compliance pr209-prelanding doctrine verification 2026-12-30):
-- negative-balance recovery chains require a documented terminal pathway. A chain whose
-- contractor never again earns positive-above-floor otherwise never terminates — the
-- derivation would faithfully report nonzero outstanding forever, the never-terminating-chain
-- residue structurally identical to the write-only receivable in the terminal dimension.
--
-- Closure shape (compliance-specified minimum): management-initiated documented write-off,
-- step-up gated as a senior money act, audit-logged, contractor-visible. Bounded-stall
-- automatic review doctrine (N zero-capacity weeks) is registered forward policy machinery;
-- this migration provisions only the terminal pathway and its visibility.
--
-- Write-off semantics: FULL-outstanding terminal closure through a genuine two-key
-- lifecycle. The ledger's separation-of-duties control refuses single-principal posting
-- batches structurally — compliance's two-key hedge dissolves at the ledger plane — so
-- closure mirrors the settlement prepare/complete chain: one principal prepares with
-- documented basis, a DISTINCT principal completes through a fresh financial_approval
-- step-up ceremony and posts the closure journal. A partial unique index enforces one
-- active lifecycle per balance; cancelled preparations free the balance. The amount is
-- derived at completion time and recorded as evidence; partial write-off texture is
-- deliberately absent — a documented closure decision resolves the remaining obligation
-- exactly. Journal coherence is preserved: completion credits the species account (1100
-- immediate receivable or 1110 carryforward by origin species) and debits the write-off
-- expense, so the ledger and the derivation zero in lockstep.

create table if not exists settlement_negative_balance_write_offs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null references contractors(id),
  negative_balance_id uuid not null references settlement_negative_balances(id),
  status text not null default 'prepared' check (status in ('prepared','completed','cancelled')),
  amount_cents integer check (amount_cents is null or amount_cents > 0),
  write_off_basis text not null check (nullif(btrim(write_off_basis), '') is not null),
  prepared_by uuid not null references users(id),
  completed_by uuid references users(id),
  cancelled_by uuid references users(id),
  cancellation_reason text,
  journal_entry_id uuid references journal_entries(id),
  source_reference text not null,
  synthetic boolean not null default false,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  -- Two-key texture enforced at the row plane: the completing principal must differ from
  -- the preparing principal — the ledger's separation-of-duties control refuses
  -- single-principal posting batches structurally, so the closure ceremony is a genuine
  -- two-key lifecycle exactly as the settlement prepare/approve/post chain is.
  check (completed_by is null or completed_by <> prepared_by),
  -- Lifecycle coherence: completion requires amount+journal+timestamp together;
  -- preparation and cancellation carry none of the completion facts.
  check (
    (status = 'completed' and amount_cents is not null and journal_entry_id is not null and completed_by is not null and completed_at is not null and cancelled_by is null)
    or (status = 'prepared' and amount_cents is null and journal_entry_id is null and completed_by is null and completed_at is null and cancelled_by is null)
    or (status = 'cancelled' and amount_cents is null and journal_entry_id is null and completed_by is null and completed_at is null and cancelled_by is not null and nullif(btrim(coalesce(cancellation_reason,'')), '') is not null)
  )
);

-- One active closure lifecycle per balance — the terminal write-off is one-shot, and a
-- live preparation blocks competing preparation. Cancelled preparations free the balance
-- for a fresh documented lifecycle; the partial index keeps terminality exact.
create unique index if not exists settlement_negative_balance_write_offs_one_active_per_balance
  on settlement_negative_balance_write_offs(organization_id, negative_balance_id)
  where status in ('prepared','completed');

-- Derivation extension: write-off consumption joins recovery consumption. Outstanding
-- after a full write-off derives to exactly zero; the sweep input reads outstanding > 0
-- so written-off balances self-exclude by construction — derivation-based exclusion,
-- no mutable status column to drift.
create or replace function settlement_negative_balance_outstanding(p_organization_id uuid, p_balance_id uuid)
returns integer
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select greatest(0,
    (select case when origin_ss.status = 'posted' then b.original_amount_cents else 0 end
       from settlement_negative_balances b
       join settlement_statements origin_ss
         on origin_ss.organization_id = b.organization_id
        and origin_ss.id = b.origin_settlement_statement_id
      where b.organization_id = p_organization_id and b.id = p_balance_id)
    -
    coalesce((select sum(-sl.amount_cents)
       from settlement_lines sl
       join settlement_statements ss on ss.id = sl.settlement_statement_id and ss.organization_id = sl.organization_id
      where sl.organization_id = p_organization_id
        and sl.negative_balance_id = p_balance_id
        and sl.line_type = 'negative_balance_recovery'
        and ss.status = 'posted'), 0)::integer
    -
    coalesce((select sum(w.amount_cents)
       from settlement_negative_balance_write_offs w
      where w.organization_id = p_organization_id
        and w.negative_balance_id = p_balance_id
        and w.status = 'completed'), 0)::integer
  );
$$;

revoke execute on function public.settlement_negative_balance_outstanding(uuid, uuid) from public;
grant execute on function public.settlement_negative_balance_outstanding(uuid, uuid) to lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;

-- Tenant isolation with contractor-own visibility: the documented closure decision is
-- visible to the protected party — forgiveness and write-off are never silent.
alter table settlement_negative_balance_write_offs enable row level security;

drop policy if exists settlement_negative_balance_write_offs_tenant_isolation on settlement_negative_balance_write_offs;
create policy settlement_negative_balance_write_offs_tenant_isolation
  on settlement_negative_balance_write_offs
  for all
  using (
    public.app_actor_type() = 'system'
    or (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id())
    or (public.app_actor_type() = 'contractor' and organization_id = public.app_current_organization_id() and contractor_id = public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type() = 'system'
    or (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id())
  );

-- Registry classification: write-off events are append-only financial evidence.
insert into runtime_table_privilege_policy (table_name, actor_class, privilege_mode, rationale, migration_version)
values
  ('settlement_negative_balance_write_offs','anonymous','no_access','negative-balance write-off events are tenant-scoped financial evidence; anonymous actors have no access','0292'),
  ('settlement_negative_balance_write_offs','contractor','read_only','protected party visibility into documented closure decisions on own negative balances; write depth serves no legitimate contractor flow','0292'),
  ('settlement_negative_balance_write_offs','management','mutable_no_delete','write-off lifecycle rows are workflow artifacts while prepared and immutable financial evidence once completed; status transition through the two-key completion ceremony mirrors the settlement lifecycle texture','0292'),
  ('settlement_negative_balance_write_offs','system','mutable_no_delete','write-off lifecycle rows are workflow artifacts while prepared and immutable financial evidence once completed; status transition through the two-key completion ceremony mirrors the settlement lifecycle texture','0292')
on conflict (table_name, actor_class) do nothing;

-- Write-off expense account: the debit side of the closure journal. Code 5210 joins the
-- expense series (5200 equipment cost of sales); normal debit.
do $$
declare
  entity record;
begin
  for entity in select organization_id,id from legal_entities loop
    insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
    values(entity.organization_id,entity.id,'5210','Negative settlement balance write-off','expense','debit')
    on conflict(organization_id,legal_entity_id,code) do nothing;
    insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name)
    select entity.organization_id,ca.id,entity.id,'Negative settlement balance write-off'
      from chart_of_accounts ca
     where ca.organization_id=entity.organization_id and ca.legal_entity_id=entity.id and ca.code='5210'
    on conflict do nothing;
  end loop;
end $$;

-- Realignment atomic with the registry rows.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;
