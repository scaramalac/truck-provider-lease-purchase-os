-- Optimistic concurrency for consequential administration rows.
-- Every update increments row_version. Product actions include the version
-- rendered with the row in their update predicate, so a stale browser or API
-- submission updates zero rows instead of silently overwriting newer work.

create or replace function increment_admin_row_version()
returns trigger
language plpgsql
as $$
begin
  NEW.row_version := OLD.row_version + 1;
  return NEW;
end;
$$;

alter table performance_violations add column if not exists row_version integer not null default 1;
alter table performance_load_offers add column if not exists row_version integer not null default 1;
alter table performance_equipment_incidents add column if not exists row_version integer not null default 1;
alter table performance_complaints add column if not exists row_version integer not null default 1;
alter table performance_compliance_records add column if not exists row_version integer not null default 1;
alter table performance_alert_rules add column if not exists row_version integer not null default 1;
alter table performance_alert_events add column if not exists row_version integer not null default 1;
alter table performance_coaching_plans add column if not exists row_version integer not null default 1;
alter table performance_score_disputes add column if not exists row_version integer not null default 1;
alter table performance_scorecard_policy_versions add column if not exists row_version integer not null default 1;
alter table governance_controls add column if not exists row_version integer not null default 1;
alter table corrective_actions add column if not exists row_version integer not null default 1;
alter table kpi_alert_events add column if not exists row_version integer not null default 1;
alter table workflow_instances add column if not exists row_version integer not null default 1;
alter table supplemental_insurance_enrollments add column if not exists row_version integer not null default 1;
alter table business_relocation_tasks add column if not exists row_version integer not null default 1;
alter table financial_scenarios add column if not exists row_version integer not null default 1;
alter table management_decisions add column if not exists row_version integer not null default 1;
alter table conflict_of_interest_register add column if not exists row_version integer not null default 1;

alter table performance_violations drop constraint if exists performance_violations_row_version_positive;
alter table performance_violations add constraint performance_violations_row_version_positive check (row_version > 0);
alter table performance_load_offers drop constraint if exists performance_load_offers_row_version_positive;
alter table performance_load_offers add constraint performance_load_offers_row_version_positive check (row_version > 0);
alter table performance_equipment_incidents drop constraint if exists performance_equipment_incidents_row_version_positive;
alter table performance_equipment_incidents add constraint performance_equipment_incidents_row_version_positive check (row_version > 0);
alter table performance_complaints drop constraint if exists performance_complaints_row_version_positive;
alter table performance_complaints add constraint performance_complaints_row_version_positive check (row_version > 0);
alter table performance_compliance_records drop constraint if exists performance_compliance_records_row_version_positive;
alter table performance_compliance_records add constraint performance_compliance_records_row_version_positive check (row_version > 0);
alter table performance_alert_rules drop constraint if exists performance_alert_rules_row_version_positive;
alter table performance_alert_rules add constraint performance_alert_rules_row_version_positive check (row_version > 0);
alter table performance_alert_events drop constraint if exists performance_alert_events_row_version_positive;
alter table performance_alert_events add constraint performance_alert_events_row_version_positive check (row_version > 0);
alter table performance_coaching_plans drop constraint if exists performance_coaching_plans_row_version_positive;
alter table performance_coaching_plans add constraint performance_coaching_plans_row_version_positive check (row_version > 0);
alter table performance_score_disputes drop constraint if exists performance_score_disputes_row_version_positive;
alter table performance_score_disputes add constraint performance_score_disputes_row_version_positive check (row_version > 0);
alter table performance_scorecard_policy_versions drop constraint if exists performance_scorecard_policy_versions_row_version_positive;
alter table performance_scorecard_policy_versions add constraint performance_scorecard_policy_versions_row_version_positive check (row_version > 0);
alter table governance_controls drop constraint if exists governance_controls_row_version_positive;
alter table governance_controls add constraint governance_controls_row_version_positive check (row_version > 0);
alter table corrective_actions drop constraint if exists corrective_actions_row_version_positive;
alter table corrective_actions add constraint corrective_actions_row_version_positive check (row_version > 0);
alter table kpi_alert_events drop constraint if exists kpi_alert_events_row_version_positive;
alter table kpi_alert_events add constraint kpi_alert_events_row_version_positive check (row_version > 0);
alter table workflow_instances drop constraint if exists workflow_instances_row_version_positive;
alter table workflow_instances add constraint workflow_instances_row_version_positive check (row_version > 0);
alter table supplemental_insurance_enrollments drop constraint if exists supplemental_insurance_enrollments_row_version_positive;
alter table supplemental_insurance_enrollments add constraint supplemental_insurance_enrollments_row_version_positive check (row_version > 0);
alter table business_relocation_tasks drop constraint if exists business_relocation_tasks_row_version_positive;
alter table business_relocation_tasks add constraint business_relocation_tasks_row_version_positive check (row_version > 0);
alter table financial_scenarios drop constraint if exists financial_scenarios_row_version_positive;
alter table financial_scenarios add constraint financial_scenarios_row_version_positive check (row_version > 0);
alter table management_decisions drop constraint if exists management_decisions_row_version_positive;
alter table management_decisions add constraint management_decisions_row_version_positive check (row_version > 0);
alter table conflict_of_interest_register drop constraint if exists conflict_of_interest_register_row_version_positive;
alter table conflict_of_interest_register add constraint conflict_of_interest_register_row_version_positive check (row_version > 0);

drop trigger if exists increment_admin_row_version on performance_violations;
create trigger increment_admin_row_version before update on performance_violations for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_load_offers;
create trigger increment_admin_row_version before update on performance_load_offers for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_equipment_incidents;
create trigger increment_admin_row_version before update on performance_equipment_incidents for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_complaints;
create trigger increment_admin_row_version before update on performance_complaints for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_compliance_records;
create trigger increment_admin_row_version before update on performance_compliance_records for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_alert_rules;
create trigger increment_admin_row_version before update on performance_alert_rules for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_alert_events;
create trigger increment_admin_row_version before update on performance_alert_events for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_coaching_plans;
create trigger increment_admin_row_version before update on performance_coaching_plans for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_score_disputes;
create trigger increment_admin_row_version before update on performance_score_disputes for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on performance_scorecard_policy_versions;
create trigger increment_admin_row_version before update on performance_scorecard_policy_versions for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on governance_controls;
create trigger increment_admin_row_version before update on governance_controls for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on corrective_actions;
create trigger increment_admin_row_version before update on corrective_actions for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on kpi_alert_events;
create trigger increment_admin_row_version before update on kpi_alert_events for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on workflow_instances;
create trigger increment_admin_row_version before update on workflow_instances for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on supplemental_insurance_enrollments;
create trigger increment_admin_row_version before update on supplemental_insurance_enrollments for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on business_relocation_tasks;
create trigger increment_admin_row_version before update on business_relocation_tasks for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on financial_scenarios;
create trigger increment_admin_row_version before update on financial_scenarios for each row execute function increment_admin_row_version();
drop trigger if exists increment_admin_row_version on management_decisions;
create trigger increment_admin_row_version before update on management_decisions for each row execute function increment_admin_row_version();

drop trigger if exists increment_admin_row_version on conflict_of_interest_register;
create trigger increment_admin_row_version before update on conflict_of_interest_register for each row execute function increment_admin_row_version();
