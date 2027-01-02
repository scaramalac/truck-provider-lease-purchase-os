-- 0313_transition_guard_pilot.sql
--
-- Transition-guard pilot (design: docs/TRANSITION_GUARD_DESIGN.md). The genus is exact:
-- enum CHECK constraints constrain values, not transitions. At injection depth any lane
-- holding UPDATE can otherwise hop among valid enum values without satisfying the
-- application-plane lifecycle. The design's D0 is binding here and forever: the guard is
-- actor-discriminating enforcement and is therefore SECURITY INVOKER. No part of this
-- migration converts actor-discriminating transition enforcement to a definer function.
--
-- Pilot table selection per the design's priority criteria: financial/legal status first,
-- descending irreversibility. escrow_accounts is in the financial irreversibility stratum,
-- carries a compact documented open -> closing -> closed lifecycle, and closed reopening is
-- exactly the design's example of illegal money-lifecycle inversion. It is also the
-- conservative pilot choice: unlike settlement_statements, its production transition system
-- is already enumerated in the closure/refund ceremonies, so enforcement does not require
-- guessing an undocumented lifecycle or prejudicing the design's open system-birth-edge
-- adjudication for the broad settlement fixture estate.
--
-- Conservative arrangement posture: production birth is open only. Two system-birth rows
-- for closing/closed exist solely so pre-existing synthetic arrangement texture can be
-- measured rather than silently broken; they are enforcement_mode='shadow', are marked
-- synthetic-arrangement in rationale, and are NOT ratified production lifecycle edges.
-- Production authority edges below are enforce-mode only.

create table if not exists public.status_transition_registry (
  id uuid primary key default gen_random_uuid(),
  table_name text not null check (table_name ~ '^[a-z][a-z0-9_]*$'),
  column_name text not null default 'status' check (column_name ~ '^[a-z][a-z0-9_]*$'),
  from_status text check (from_status is null or from_status <> ''),
  to_status text not null check (to_status <> ''),
  actor_class text not null check (actor_class in ('contractor','management','system','anonymous','any')),
  enforcement_mode text not null default 'shadow' check (enforcement_mode in ('shadow','enforce','disabled')),
  rationale text not null check (nullif(btrim(rationale), '') is not null),
  migration_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- NULL is row birth, not SQL-unknown for registry identity. PostgreSQL unique constraints
-- otherwise treat NULLs as distinct. The estate's compatibility floor predates PostgreSQL
-- 15 NULLS NOT DISTINCT, so the empty string is reserved as the index-only birth sentinel
-- and forbidden as a lifecycle status by the checks above.
create unique index if not exists status_transition_registry_edge_unique
  on public.status_transition_registry(table_name, column_name, coalesce(from_status, ''), to_status, actor_class);

create index if not exists status_transition_registry_lookup
  on public.status_transition_registry(table_name, column_name, actor_class, from_status, to_status);

create table if not exists public.status_transition_guard_tables (
  table_name text not null check (table_name ~ '^[a-z][a-z0-9_]*$'),
  column_name text not null default 'status' check (column_name ~ '^[a-z][a-z0-9_]*$'),
  enforcement_mode text not null default 'shadow' check (enforcement_mode in ('shadow','enforce','disabled')),
  attachment_validation_state text not null default 'pending'
    check (attachment_validation_state in ('pending','validated','detached')),
  rationale text not null check (nullif(btrim(rationale), '') is not null),
  migration_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (table_name, column_name)
);

-- Invoker-enforcement execution policy mirrors the definer registry's governance shape
-- without weakening that registry's invariant that every row is actually SECURITY DEFINER.
-- The row below is the conversion-prevention marker the design requires: future narrowing
-- or definer-conversion sweeps must see the invoker-necessity rationale before touching
-- the EXECUTE posture.
create table if not exists public.runtime_invoker_enforcement_function_policy (
  function_identity text primary key,
  allow_management_execute boolean not null,
  allow_contractor_execute boolean not null,
  allow_system_execute boolean not null,
  allow_anonymous_execute boolean not null,
  security_invoker_required boolean not null default true check (security_invoker_required),
  rationale text not null check (nullif(btrim(rationale), '') is not null),
  migration_version text not null,
  created_at timestamptz not null default now()
);

-- Shadow measurement sink. organization_id/contractor_id are extracted when the guarded
-- row carries them so tenant visibility can be narrowed without making them registry keys.
-- The sink is diagnostic measurement texture, not authoritative lifecycle evidence.
create table if not exists public.status_transition_shadow_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid,
  contractor_id uuid,
  table_name text not null,
  column_name text not null,
  row_key text,
  operation text not null check (operation in ('INSERT','UPDATE')),
  from_status text,
  to_status text,
  actor_class text not null,
  write_path_texture text not null check (write_path_texture in ('lane_direct','system_mediated')),
  edge_enforcement_mode text,
  table_enforcement_mode text not null,
  created_at timestamptz not null default now()
);

create index if not exists status_transition_shadow_events_table_created
  on public.status_transition_shadow_events(table_name, created_at);

alter table public.status_transition_shadow_events enable row level security;
alter table public.status_transition_shadow_events force row level security;

drop policy if exists status_transition_shadow_events_insert on public.status_transition_shadow_events;
create policy status_transition_shadow_events_insert
  on public.status_transition_shadow_events
  for insert
  with check (
    public.app_actor_type() = 'system'
    or (organization_id is not null and organization_id = public.app_current_organization_id())
  );

drop policy if exists status_transition_shadow_events_read on public.status_transition_shadow_events;
create policy status_transition_shadow_events_read
  on public.status_transition_shadow_events
  for select
  using (
    public.app_actor_type() = 'system'
    or (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id())
    or (
      public.app_actor_type() = 'contractor'
      and organization_id = public.app_current_organization_id()
      and contractor_id is not null
      and contractor_id = public.app_current_contractor_id()
    )
  );

-- Generic actor-aware transition enforcement. D0: SECURITY INVOKER forever. The function
-- deliberately reads the registry in the invoking lane's privilege context; that is why
-- the registry is lane-readable and why execute is granted to every runtime lane. Trigger
-- invocation is the intended production path; direct invocation has no transition context
-- and fails closed.
create or replace function public.enforce_status_transition()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  v_column text;
  v_actor text;
  v_new_row jsonb;
  v_old_row jsonb;
  v_from_status text;
  v_to_status text;
  v_table_mode text;
  v_edge_mode text;
  v_edge_actor text;
  v_row_key text;
  v_organization_id uuid;
  v_contractor_id uuid;
  v_write_path text;
begin
  if TG_NARGS <> 1 then
    raise exception 'status transition guard requires exactly one trigger argument naming the guarded column';
  end if;
  v_column := TG_ARGV[0];
  if v_column is null or v_column !~ '^[a-z][a-z0-9_]*$' then
    raise exception 'status transition guard column argument has invalid shape';
  end if;

  v_actor := public.app_actor_type();
  v_new_row := case when TG_OP in ('INSERT','UPDATE') then to_jsonb(NEW) else null end;
  v_old_row := case when TG_OP = 'UPDATE' then to_jsonb(OLD) else null end;
  v_to_status := v_new_row ->> v_column;
  v_from_status := case when TG_OP = 'UPDATE' then v_old_row ->> v_column else null end;

  -- Cost containment and separation of concerns: status-preserving updates never consult
  -- the registry. Terminal-row immutability remains the separate, stronger invariant where
  -- that mechanism is attached.
  if TG_OP = 'UPDATE' and v_from_status is not distinct from v_to_status then
    return NEW;
  end if;

  select g.enforcement_mode
    into v_table_mode
    from public.status_transition_guard_tables g
   where g.table_name = TG_TABLE_NAME
     and g.column_name = v_column;
  if v_table_mode is null then
    raise exception 'status transition guard table registration missing for %.%', TG_TABLE_NAME, v_column;
  end if;
  if v_table_mode = 'disabled' then
    return NEW;
  end if;

  -- Exact actor-class edges take precedence over the deliberately rare any-lane fallback.
  select r.enforcement_mode, r.actor_class
    into v_edge_mode, v_edge_actor
    from public.status_transition_registry r
   where r.table_name = TG_TABLE_NAME
     and r.column_name = v_column
     and r.from_status is not distinct from v_from_status
     and r.to_status is not distinct from v_to_status
     and r.actor_class in (v_actor, 'any')
   order by case when r.actor_class = v_actor then 0 else 1 end
   limit 1;

  -- Closed-world enforcement: when the table is enforcing, absence is denial. Shadow mode
  -- is measurement, never a production-edge ratification.
  if v_edge_mode is null then
    if v_table_mode = 'enforce' then
      raise exception 'status transition guard refusal: %.% % -> % is not registered for actor class %',
        TG_TABLE_NAME,
        v_column,
        coalesce(v_from_status, 'birth'),
        coalesce(v_to_status, 'null'),
        v_actor;
    end if;
  elsif v_table_mode = 'enforce' and v_edge_mode = 'enforce' then
    return NEW;
  elsif v_edge_mode = 'disabled' then
    return NEW;
  end if;

  v_row_key := coalesce(v_new_row ->> 'id', v_old_row ->> 'id');
  v_organization_id := nullif(coalesce(v_new_row ->> 'organization_id', v_old_row ->> 'organization_id'), '')::uuid;
  v_contractor_id := nullif(coalesce(v_new_row ->> 'contractor_id', v_old_row ->> 'contractor_id'), '')::uuid;
  v_write_path := case when current_user is distinct from session_user then 'system_mediated' else 'lane_direct' end;

  insert into public.status_transition_shadow_events(
    organization_id, contractor_id, table_name, column_name, row_key, operation,
    from_status, to_status, actor_class, write_path_texture,
    edge_enforcement_mode, table_enforcement_mode
  ) values (
    v_organization_id, v_contractor_id, TG_TABLE_NAME, v_column, v_row_key, TG_OP,
    v_from_status, v_to_status, v_actor, v_write_path,
    v_edge_mode, v_table_mode
  );

  return NEW;
end;
$$;

-- Trigger EXECUTE posture is explicit by adjudicated design even though PostgreSQL trigger
-- invocation does itself not consult function EXECUTE privilege: every runtime lane holds
-- EXECUTE so future grant-narrowing sweeps cannot mistake the guard for an orphan or a
-- definer-conversion candidate.
revoke execute on function public.enforce_status_transition() from public;
grant execute on function public.enforce_status_transition() to
  lpos_runtime_anonymous,
  lpos_runtime_management,
  lpos_runtime_contractor,
  lpos_runtime_system;

-- Guard-creation machinery. This is migration tooling, not runtime mediation: validation,
-- registry insertion, trigger attachment, and catalog validation are one operation. The
-- function is intentionally SECURITY INVOKER because only the migration/table owner may
-- create triggers; serving lanes receive no EXECUTE.
create or replace function public.create_status_transition_guard(
  p_table_name text,
  p_column_name text,
  p_enforcement_mode text,
  p_rationale text,
  p_migration_version text
)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  v_trigger_name text;
  v_table_oid oid;
begin
  if p_table_name is null or p_table_name !~ '^[a-z][a-z0-9_]*$' then
    raise exception 'guarded table name has invalid shape';
  end if;
  if p_column_name is null or p_column_name !~ '^[a-z][a-z0-9_]*$' then
    raise exception 'guarded column name has invalid shape';
  end if;
  if p_enforcement_mode not in ('shadow','enforce','disabled') then
    raise exception 'guard enforcement mode must be shadow, enforce, or disabled';
  end if;
  if nullif(btrim(coalesce(p_rationale, '')), '') is null then
    raise exception 'guard registration requires a lifecycle rationale';
  end if;
  if nullif(btrim(coalesce(p_migration_version, '')), '') is null then
    raise exception 'guard registration requires a migration version';
  end if;

  v_table_oid := to_regclass(format('public.%I', p_table_name));
  if v_table_oid is null then
    raise exception 'guarded table public.% does not exist', p_table_name;
  end if;
  if not exists (
    select 1
      from pg_attribute
     where attrelid = v_table_oid
       and attname = p_column_name
       and attnum > 0
       and not attisdropped
  ) then
    raise exception 'guarded column public.%.% does not exist', p_table_name, p_column_name;
  end if;

  insert into public.status_transition_guard_tables(
    table_name, column_name, enforcement_mode, attachment_validation_state,
    rationale, migration_version
  ) values (
    p_table_name, p_column_name, p_enforcement_mode, 'pending', p_rationale, p_migration_version
  )
  on conflict (table_name, column_name) do update set
    enforcement_mode = excluded.enforcement_mode,
    attachment_validation_state = 'pending',
    rationale = excluded.rationale,
    migration_version = excluded.migration_version,
    updated_at = now();

  -- Include a hash suffix so multi-column and long-name attachments cannot collide through
  -- PostgreSQL identifier truncation. The trigger name is machinery detail; catalog truth
  -- is the (table, function, column) attachment validated below.
  v_trigger_name := left(p_table_name || '__' || p_column_name, 48) || '__tg_' || substr(md5(p_table_name || '.' || p_column_name), 1, 8);

  if exists (
    select 1
      from pg_trigger t
     where t.tgrelid = v_table_oid
       and t.tgname = v_trigger_name
       and not t.tgisinternal
       and t.tgfoid <> 'public.enforce_status_transition()'::regprocedure
  ) then
    raise exception 'transition guard trigger name collision on public.%', p_table_name;
  end if;

  if not exists (
    select 1
      from pg_trigger t
     where t.tgrelid = v_table_oid
       and t.tgname = v_trigger_name
       and not t.tgisinternal
       and t.tgfoid = 'public.enforce_status_transition()'::regprocedure
  ) then
    execute format(
      'create trigger %I before insert or update of %I on public.%I for each row execute function public.enforce_status_transition(%L)',
      v_trigger_name, p_column_name, p_table_name, p_column_name
    );
  end if;

  if not exists (
    select 1
      from pg_trigger t
      join pg_proc p on p.oid = t.tgfoid
      join pg_namespace n on n.oid = p.pronamespace
     where t.tgrelid = v_table_oid
       and t.tgname = v_trigger_name
       and not t.tgisinternal
       and n.nspname = 'public'
       and p.proname = 'enforce_status_transition'
       and p.prosecdef = false
  ) then
    raise exception 'transition guard attachment validation failed for public.%.%', p_table_name, p_column_name;
  end if;

  update public.status_transition_guard_tables
     set attachment_validation_state = 'validated', updated_at = now()
   where table_name = p_table_name
     and column_name = p_column_name;
end;
$$;

revoke execute on function public.create_status_transition_guard(text, text, text, text, text) from public;
revoke execute on function public.create_status_transition_guard(text, text, text, text, text) from
  lpos_runtime_anonymous,
  lpos_runtime_management,
  lpos_runtime_contractor,
  lpos_runtime_system;

-- Registry privilege posture. The edge and guard registries are non-sensitive declarative
-- configuration and must be lane-readable because the invoker guard reads them in every
-- writing lane's context. They remain migration-maintained: read_only for all four runtime
-- lanes. Shadow events are append-only diagnostic texture; RLS narrows read visibility.
insert into public.runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version) values
  ('status_transition_registry','management','read_only','transition registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('status_transition_registry','contractor','read_only','transition registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('status_transition_registry','system','read_only','transition registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('status_transition_registry','anonymous','read_only','transition registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('status_transition_guard_tables','management','read_only','guard attachment registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('status_transition_guard_tables','contractor','read_only','guard attachment registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('status_transition_guard_tables','system','read_only','guard attachment registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('status_transition_guard_tables','anonymous','read_only','guard attachment registry is migration-maintained declarative lifecycle configuration read by invoker enforcement','0313'),
  ('runtime_invoker_enforcement_function_policy','management','read_only','invoker enforcement execution policy is migration-maintained metadata and conversion-prevention texture','0313'),
  ('runtime_invoker_enforcement_function_policy','contractor','read_only','invoker enforcement execution policy is migration-maintained metadata and conversion-prevention texture','0313'),
  ('runtime_invoker_enforcement_function_policy','system','read_only','invoker enforcement execution policy is migration-maintained metadata and conversion-prevention texture','0313'),
  ('runtime_invoker_enforcement_function_policy','anonymous','read_only','invoker enforcement execution policy is migration-maintained metadata and conversion-prevention texture','0313'),
  ('status_transition_shadow_events','management','append_only','shadow transition measurements are diagnostic append-only rows written by invoker guard execution; update and delete are migration-lane maintenance only','0313'),
  ('status_transition_shadow_events','contractor','append_only','shadow transition measurements are diagnostic append-only rows written by invoker guard execution; update and delete are migration-lane maintenance only','0313'),
  ('status_transition_shadow_events','system','append_only','shadow transition measurements are diagnostic append-only rows written by invoker guard execution; update and delete are migration-lane maintenance only','0313'),
  ('status_transition_shadow_events','anonymous','append_only','shadow transition measurements are diagnostic append-only rows written by invoker guard execution; update and delete are migration-lane maintenance only','0313')
on conflict(table_name,actor_class) do nothing;

-- Same policy apparatus, honestly marked invoker-necessary: the boolean columns mean every
-- runtime lane may execute this invoker enforcement function. The definer registry itself
-- is deliberately not reused because its estate invariant is that every row is genuinely
-- SECURITY DEFINER; this mirrored invoker registry is the conservative interpretation of
-- the design's conversion-prevention registration requirement.
insert into public.runtime_invoker_enforcement_function_policy(
  function_identity, allow_management_execute, allow_contractor_execute,
  allow_system_execute, allow_anonymous_execute, security_invoker_required,
  rationale, migration_version
) values (
  'public.enforce_status_transition()', true, true, true, true, true,
  'transition-guard enforcement is SECURITY INVOKER forever under D0 because actor discrimination is structural; every runtime lane holds EXECUTE by adjudicated design, and this row is a conversion-prevention marker rather than definer mediation authority',
  '0313'
) on conflict(function_identity) do nothing;

-- Pilot lifecycle map: escrow accounts open at birth, enter closing only through the
-- documented termination/final-accounting ceremony, and close only after the refund
-- lifecycle zeroes the account. Closed is terminal: reopening would invert financial
-- lifecycle evidence while escrow_transactions remain append-only. No contractor or
-- anonymous edge exists; no any-lane convenience edge exists.
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('escrow_accounts','status',null,'open','management','enforce','escrow account birth is an open account in the settlement reserve creation path','0313'),
  ('escrow_accounts','status',null,'open','system','enforce','controlled system and migration arrangements may birth an open escrow account; production ceremonies do not require a non-open birth','0313'),
  ('escrow_accounts','status','open','closing','management','enforce','startEscrowClosureAction documents termination dates and final accounting before refund processing','0313'),
  ('escrow_accounts','status','open','closing','system','enforce','system-mediated or migration arrangement closure-start follows the same documented termination lifecycle','0313'),
  ('escrow_accounts','status','closing','closed','management','enforce','processEscrowRefundAction closes only after the documented termination lifecycle and final refund accounting','0313'),
  ('escrow_accounts','status','closing','closed','system','enforce','system-mediated or migration arrangement closure completion follows the same terminal refund lifecycle','0313'),
  ('escrow_accounts','status',null,'closing','system','shadow','synthetic-arrangement measurement only: pre-existing fixtures may birth closing rows; this is not a ratified production lifecycle edge and remains open for the design adjudication','0313'),
  ('escrow_accounts','status',null,'closed','system','shadow','synthetic-arrangement measurement only: pre-existing fixtures may birth closed rows; this is not a ratified production lifecycle edge and remains open for the design adjudication','0313')
on conflict do nothing;

select public.create_status_transition_guard(
  'escrow_accounts',
  'status',
  'enforce',
  'financial irreversibility pilot: escrow lifecycle is open -> closing -> closed, and closed reopening is money-lifecycle inversion',
  '0313'
);

-- Realign atomically with the new registry rows so the lane-readable/read-only posture is
-- catalog truth rather than narration.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from public.runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;

-- Migration-internal catalog validation: invoker posture, execute posture, registry grant
-- posture, exact attachment, and terminal-edge shape are all catalog facts. This validates
-- mechanism presence only; execution atoms prove both transition polarities.
do $$
begin
  if (select p.prosecdef
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and oidvectortypes(p.proargtypes) = '') is not false then
    raise exception 'D0 violation: transition guard must remain SECURITY INVOKER';
  end if;

  if exists (
    select 1
      from (values ('lpos_runtime_anonymous'),('lpos_runtime_management'),('lpos_runtime_contractor'),('lpos_runtime_system')) lanes(role_name)
     where not has_function_privilege(lanes.role_name, 'public.enforce_status_transition()', 'EXECUTE')
  ) then
    raise exception 'every runtime lane must hold EXECUTE on the invoker transition guard';
  end if;

  if not exists (
    select 1
      from public.runtime_invoker_enforcement_function_policy
     where function_identity = 'public.enforce_status_transition()'
       and security_invoker_required
       and allow_management_execute
       and allow_contractor_execute
       and allow_system_execute
       and allow_anonymous_execute
  ) then
    raise exception 'invoker enforcement execution policy must mark universal lane execute and invoker necessity';
  end if;

  if exists (
    select 1
      from (values ('status_transition_registry'),('status_transition_guard_tables'),('runtime_invoker_enforcement_function_policy')) registries(table_name)
      cross join (values ('lpos_runtime_anonymous'),('lpos_runtime_management'),('lpos_runtime_contractor'),('lpos_runtime_system')) lanes(role_name)
     where not has_table_privilege(lanes.role_name, 'public.' || registries.table_name, 'SELECT')
        or has_table_privilege(lanes.role_name, 'public.' || registries.table_name, 'INSERT')
        or has_table_privilege(lanes.role_name, 'public.' || registries.table_name, 'UPDATE')
        or has_table_privilege(lanes.role_name, 'public.' || registries.table_name, 'DELETE')
  ) then
    raise exception 'transition registries must be read_only for every runtime lane';
  end if;

  if not exists (
    select 1
      from pg_trigger t
      join pg_class c on c.oid = t.tgrelid
      join pg_namespace tn on tn.oid = c.relnamespace
      join pg_proc p on p.oid = t.tgfoid
      join pg_namespace pn on pn.oid = p.pronamespace
     where tn.nspname = 'public'
       and c.relname = 'escrow_accounts'
       and pn.nspname = 'public'
       and p.proname = 'enforce_status_transition'
       and not t.tgisinternal
       and position('UPDATE OF status' in pg_get_triggerdef(t.oid)) > 0
  ) then
    raise exception 'escrow_accounts status transition guard is not attached as a column-scoped trigger';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where table_name = 'escrow_accounts'
       and column_name = 'status'
       and from_status = 'closed'
  ) then
    raise exception 'closed escrow accounts are terminal; no outgoing transition edge may exist';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where table_name = 'escrow_accounts'
       and column_name = 'status'
       and actor_class in ('contractor','anonymous','any')
  ) then
    raise exception 'pilot escrow lifecycle has no contractor, anonymous, or any-lane convenience edges';
  end if;
end;
$$;
