select set_config('app.actor_type','system',true);

update kpi_metric_definitions
set methodology = methodology || ' Reporting-mode boundary: activity metrics use the selected period; lifetime cumulative, original participant cohort, and historical point-in-time modes use event history through period end while excluding future events. Contract execution or administrative update timestamps are not substituted for original lease commencement or dispute resolution.'
where metric_key in (
  'median_weekly_contractor_net','negative_settlement_frequency','maintenance_reserve_sufficiency','load_decline_rate','average_deadhead_percent','dispute_closure_days','escrow_refund_cycle_days'
);

update kpi_metric_definitions
set methodology = 'Median months from explicit original lease commencement evidence preserved in transaction input payload.commencementDate to verified title transfer. Contract execution dates are not substituted; rows without commencement evidence are excluded and reported through data-quality/source summaries. Reporting modes control which verified completion cohort is included.'
where metric_key = 'time_to_ownership_months';

update kpi_metric_definitions
set methodology = methodology || ' Historical point-in-time snapshots cannot reconstruct mutable status fields that lack immutable event timestamps; any such limitation is identified in source summaries.'
where metric_key in ('escrow_refund_cycle_days','lease_completion_rate','early_exit_rate');
