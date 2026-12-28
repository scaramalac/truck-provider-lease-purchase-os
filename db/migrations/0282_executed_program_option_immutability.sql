-- Executed-row immutability invariant (security-reviewer's sharpening of the charge-vs-snapshot
-- adjudication, adopted as binding): the true invariant is NEVER MUTATE program_options rows
-- referenced by executed contract_instances. The settlement engine derives compensation from
-- program_options rows joined through the contract's config_version_id; the signed contract
-- embeds the frozen percent as hash-bound bytes. In-place mutation of an executed-referenced
-- row would silently rewrite what the compensation pipeline produces while every signed
-- document continues to state the original — agreement-by-absence. Corrections require a
-- superseding configuration version plus contract amendment (fresh disclosure + consent),
-- never in-place mutation. Enforcement lives at the data plane — no future application write
-- path can bypass it. 'executed' and 'terminated' both count: terminated contracts retain
-- their historical compensation terms as evidentiary matter.

create or replace function prevent_executed_program_option_mutation()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  if exists (
    select 1
      from public.contract_instances ci
     where ci.organization_id = OLD.organization_id
       and ci.config_version_id = OLD.config_version_id
       and ci.status in ('executed','terminated')
  ) then
    raise exception 'program option rows referenced by executed contract instances are immutable; corrections require a superseding configuration version and contract amendment';
  end if;
  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$$;

create trigger prevent_executed_program_option_update
before update on program_options
for each row execute function prevent_executed_program_option_mutation();

create trigger prevent_executed_program_option_delete
before delete on program_options
for each row execute function prevent_executed_program_option_mutation();
