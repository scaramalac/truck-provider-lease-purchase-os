-- Server-verified enforcement flash transport (CTO directive-server-verified-flash-2026-12-28
-- + AMENDMENT 1, binding). Replaces raw enforcement-message interpolation into redirect params
-- with a server-side evidence store: the producer inserts the control message post-rollback in
-- a fresh transaction and carries only the opaque flash id in the redirect; the consumer
-- verifies uuid-shape + organization + actor + expiry + surface before rendering. Rendering the
-- message requires the database to genuinely hold the row — fabrication requires fabricating
-- the evidence store, closing the param-echo laundering channel for enforcement refusals.
--
-- Amendment 1 bindings implemented at the data plane:
--   A1 actor never caller-supplied: the security-definer write path derives actor_user_id from
--      app_current_user_id() exclusively; there is no actor parameter.
--   A2 write-path exclusivity: the table carries no direct insert grant for runtime roles; the
--      only insert path is record_enforcement_flash (security definer).
--   A3 length cap: 2000-char cap with explicit truncation marker, enforced in the function and
--      backstopped by constraint.
--   A4 surface-match on consume: surface is stored; consumers verify it matches their own.

create table enforcement_flashes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  actor_user_id uuid not null references users(id),
  surface text not null,
  control_message text not null,
  created_at timestamptz not null default now(),
  synthetic boolean not null default true,
  constraint enforcement_flashes_message_length check (char_length(control_message) <= 2100)
);

alter table enforcement_flashes enable row level security;
alter table enforcement_flashes force row level security;

-- Read path: organization isolation plus actor binding — a flash is visible only to the actor
-- it was minted for (or the system lane). Same-actor refresh replays identically within the
-- 5-minute TTL (enforced at the consume site); cross-actor renders nothing.
create policy enforcement_flashes_tenant_actor_isolation on enforcement_flashes
  using (
    app_actor_type() = 'system'
    or (organization_id = app_current_organization_id() and actor_user_id = app_current_user_id())
  )
  with check (
    app_actor_type() = 'system'
    or (organization_id = app_current_organization_id() and actor_user_id = app_current_user_id())
  );

create index enforcement_flashes_actor_created on enforcement_flashes(actor_user_id, created_at desc);

-- Write-path exclusivity (A2): security-definer function is the sole insert path. Actor is
-- derived from the authenticated database context, never caller-supplied (A1). Message capped
-- at 2000 chars with explicit truncation marker (A3). Refuses null-actor contexts rather than
-- minting unattributed evidence.
create or replace function record_enforcement_flash(p_organization_id uuid, p_surface text, p_control_message text)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor uuid;
  v_id uuid;
begin
  v_actor := app_current_user_id();
  if v_actor is null then
    raise exception 'enforcement flash requires an authenticated actor context';
  end if;
  insert into enforcement_flashes(organization_id, actor_user_id, surface, control_message, synthetic)
  values (
    p_organization_id,
    v_actor,
    left(p_surface, 200),
    case
      when char_length(p_control_message) > 2000 then left(p_control_message, 1980) || '…[truncated]'
      else p_control_message
    end,
    true
  )
  returning id into v_id;
  return v_id;
end;
$$;

grant execute on function record_enforcement_flash(uuid, text, text) to lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;
grant select on enforcement_flashes to lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;
