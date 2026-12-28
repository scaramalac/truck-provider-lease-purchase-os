-- performance.dispute.review segregation (CTO adjudication-performance-dispute-review-segregation
-- -2026-12-27, BINDING A1-A4). Compliance's self-audit adopted at severity filed: the fatal pairing
-- performance.manage/coach x performance.dispute.review co-resident in compliance made the contractor
-- dispute channel structurally non-independent — fairness-control theater on a protected-party plane.
--
-- Byte-reconciliation disclosure (transport-primary, registered for security-reviewer
-- spot-adjudication): the adjudication premise "(iii) EM does not author performance decisions" is
-- byte-FALSE at pre-migration state — 0102 granted executive_management performance.manage and
-- performance.coach alongside dispute.review, and company_owner holds all four. The unique coherent
-- resolution faithful to the binding reasoning (adjudicator must not author the decisions being
-- appealed; independence structural not nominal) is applied per-role by essential function:
--   executive_management = adjudication altitude  -> retains dispute.review, LOSES manage+coach
--   company_owner      = execution sovereignty     -> retains manage+coach, LOSES dispute.review
--   compliance         = operational execution     -> retains manage+coach (A4), LOSES dispute.review (A1)
-- Sole dispute.review holder post-migration: executive_management. In organizations where one
-- individual staffs every role, independent adjudication structurally requires a second principal —
-- the intended fairness-control texture.
-- A3 byte no-op: dispute.read already granted to compliance per 0272. A4 untouched.

-- Step 1: resolve existing pairing violations BEFORE the machinery makes them unrepresentable.
delete from role_permissions
 where (role_code, permission_code) in (
   ('compliance','performance.dispute.review'),
   ('company_owner','performance.dispute.review'),
   ('executive_management','performance.manage'),
   ('executive_management','performance.coach')
 );

-- Step 2: machine-enumerated incompatibility machinery (A2) — the pairing exclusion survives future
-- enumeration edits because it is enforced at the grant-write plane, not by convention.
create table if not exists permission_incompatible_pairings (
  permission_a text not null references permissions(code),
  permission_b text not null references permissions(code),
  reason text not null,
  created_at timestamptz not null default now(),
  primary key (permission_a, permission_b),
  check (permission_a < permission_b)
);

create or replace function enforce_permission_incompatible_pairings() returns trigger
language plpgsql as $$
begin
  if exists (
    select 1
      from permission_incompatible_pairings p
      join role_permissions other
        on other.role_code = NEW.role_code
       and (other.permission_code = case when p.permission_a = NEW.permission_code then p.permission_b else p.permission_a end)
     where NEW.permission_code in (p.permission_a, p.permission_b)
  ) then
    raise exception 'incompatible permission pairing: role % may not hold both sides of a registered segregation-of-duties exclusion', NEW.role_code
      using errcode = 'P0001';
  end if;
  return NEW;
end;
$$;

drop trigger if exists enforce_permission_incompatible_pairings_trigger on role_permissions;
create trigger enforce_permission_incompatible_pairings_trigger
  before insert or update on role_permissions
  for each row execute function enforce_permission_incompatible_pairings();

-- Step 3: register the dispute-review segregation pairings (canonical ordering permission_a < permission_b).
insert into permission_incompatible_pairings(permission_a, permission_b, reason) values
  ('performance.coach','performance.dispute.review','dispute adjudicator independence: reviewer must not author the coaching decisions under appeal (CTO adjudication 2026-12-27 A2)'),
  ('performance.dispute.review','performance.manage','dispute adjudicator independence: reviewer must not author the performance decisions under appeal (CTO adjudication 2026-12-27 A2)')
on conflict do nothing;

-- Step 4: runtime-privilege policy registration. The pairing registry is enforcement-internal
-- machinery consulted only by the grant-write trigger (which fires exclusively under migration
-- authority — role_permissions has no runtime write path). No runtime actor lane ever needs
-- visibility; least-privilege no_access across all four classes.
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,privilege_mode,rationale,'0280'
  from (
    values
      ('permission_incompatible_pairings','management','no_access'),
      ('permission_incompatible_pairings','contractor','no_access'),
      ('permission_incompatible_pairings','system','no_access'),
      ('permission_incompatible_pairings','anonymous','no_access')
  ) rows(table_name,actor_class,privilege_mode)
  cross join lateral (
    values ('incompatible-pairing registry is enforcement-internal migration-maintained metadata consulted only by the grant-write trigger; no runtime lane has any read or write need')
  ) rationale(rationale)
on conflict(table_name,actor_class) do nothing;
