-- Phase 10 schema refinements: draft policy versions may receive approval metadata,
-- while locked scoring configuration remains immutable.

create or replace function prevent_locked_performance_policy_version_mutation()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'DELETE' then
    if OLD.immutable then
      raise exception 'locked performance policy versions are immutable; create a superseding version';
    end if;
    return OLD;
  end if;

  if OLD.immutable and (
    NEW.policy_id is distinct from OLD.policy_id or
    NEW.version_number is distinct from OLD.version_number or
    NEW.effective_from is distinct from OLD.effective_from or
    NEW.category_weights is distinct from OLD.category_weights or
    NEW.safety_ceilings is distinct from OLD.safety_ceilings or
    NEW.exposure_requirements is distinct from OLD.exposure_requirements or
    NEW.recency_weights is distinct from OLD.recency_weights or
    NEW.data_quality_rules is distinct from OLD.data_quality_rules or
    NEW.prohibited_use_rules is distinct from OLD.prohibited_use_rules or
    NEW.config_hash is distinct from OLD.config_hash
  ) then
    raise exception 'locked performance policy scoring configuration is immutable; create a superseding version';
  end if;
  if OLD.immutable and NEW.immutable = false then
    raise exception 'locked performance policy version cannot be unlocked';
  end if;
  return NEW;
end;
$$;

drop trigger if exists performance_policy_versions_immutable on performance_scorecard_policy_versions;
create trigger performance_policy_versions_locked_immutable
before update or delete on performance_scorecard_policy_versions
for each row execute function prevent_locked_performance_policy_version_mutation();

-- Null-safe uniqueness for subject-scoped records. PostgreSQL unique constraints treat NULLs as distinct,
-- so these expression indexes close duplicate windows for company-driver and nullable-subject rows.
create unique index if not exists performance_drivers_org_contractor_name_nullsafe_key
  on performance_drivers(organization_id, coalesce(contractor_id, '00000000-0000-0000-0000-000000000000'::uuid), display_name);

create unique index if not exists performance_exposure_subject_nullsafe_key
  on performance_exposure_records(
    organization_id,
    coalesce(contractor_id, '00000000-0000-0000-0000-000000000000'::uuid),
    coalesce(driver_id, '00000000-0000-0000-0000-000000000000'::uuid),
    period_start,
    period_end,
    exposure_type,
    source_type
  );

create unique index if not exists performance_snapshots_subject_nullsafe_key
  on performance_score_snapshots(
    organization_id,
    subject_type,
    coalesce(contractor_id, '00000000-0000-0000-0000-000000000000'::uuid),
    coalesce(driver_id, '00000000-0000-0000-0000-000000000000'::uuid),
    policy_version_id,
    period_type,
    period_start,
    period_end
  );

-- Canonical-event child records cannot link evidence across different contractors inside a tenant.
create or replace function validate_performance_event_child_contractor()
returns trigger
language plpgsql
as $$
declare parent_contractor uuid;
begin
  select contractor_id into parent_contractor
    from performance_canonical_events
   where id = NEW.canonical_event_id
     and organization_id = NEW.organization_id;
  if parent_contractor is not null and NEW.contractor_id is not null and parent_contractor <> NEW.contractor_id then
    raise exception 'performance evidence cannot be linked across contractors';
  end if;
  return NEW;
end;
$$;

create trigger performance_event_source_contractor_consistency
before insert or update on performance_event_source_records
for each row execute function validate_performance_event_child_contractor();
create trigger performance_event_adjudication_contractor_consistency
before insert or update on performance_event_adjudications
for each row execute function validate_performance_event_child_contractor();
