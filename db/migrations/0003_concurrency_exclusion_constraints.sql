-- Concurrency-safe overlap prevention using PostgreSQL exclusion constraints.

alter table equipment_assignments
  add column active_range tstzrange generated always as (tstzrange(assigned_at, coalesce(ended_at, timestamptz '9999-12-31'), '[)')) stored;

alter table equipment_assignments
  add constraint no_overlapping_equipment_assignments
  exclude using gist (
    organization_id with =,
    equipment_unit_id with =,
    active_range with &&
  ) where (status in ('pending','active'));

alter table escrow_interest_periods
  add column period_range daterange generated always as (daterange(period_start, period_end, '[]')) stored;

alter table escrow_interest_periods
  add constraint no_overlapping_escrow_interest_periods
  exclude using gist (
    organization_id with =,
    escrow_account_id with =,
    period_range with &&
  );

alter table business_config_versions
  add column effective_period daterange generated always as (daterange(effective_from, coalesce(effective_to, date '9999-12-31'), '[)')) stored;

alter table business_config_versions
  add constraint no_overlapping_approved_config_periods
  exclude using gist (
    organization_id with =,
    effective_period with &&
  ) where (status in ('approved_for_modeling','active'));
