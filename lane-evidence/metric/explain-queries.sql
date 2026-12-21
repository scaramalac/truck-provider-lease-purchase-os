\pset footer off
\echo '### Q1 calculatePerformanceSnapshots observation fetch (rolling period types load ALL calendar_month rows; periodEnd ignored for aggregate types)'
EXPLAIN (ANALYZE, BUFFERS)
select o.contractor_id,o.driver_id,o.subject_type,o.metric_code,o.period_start::text,o.period_end::text,o.numerator::text,o.denominator::text,o.confidence_status,o.applicable,o.exclusion_reason,pd.driver_type,o.source_references
  from performance_metric_observations o left join performance_drivers pd on pd.id=o.driver_id and pd.organization_id=o.organization_id
 where o.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and o.period_type='calendar_month'
 order by o.subject_type,o.contractor_id,o.driver_id,o.period_end,o.metric_code;
\echo '### Q2 getPerformanceProfitabilityRows mega-CTE (reports csv/xlsx/pdf + analytics page)'
EXPLAIN (ANALYZE, BUFFERS)
with latest as (
  select max(period_end) period_end from performance_score_snapshots where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and subject_type='contractor' and period_type='rolling_90'
), ranked_snapshots as (
  select ss.*,row_number() over (partition by ss.contractor_id order by ss.period_end desc) snapshot_rank
  from performance_score_snapshots ss cross join latest
  where ss.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end > (latest.period_end - interval '12 months')::date
), latest_snapshots as (select * from ranked_snapshots where snapshot_rank=1),
score_rollup as (select contractor_id,avg(final_score)::numeric rolling_final_score,avg(coverage_percent)::numeric rolling_coverage,count(*)::numeric periods_included from ranked_snapshots group by contractor_id),
category_scores as (
  select rs.contractor_id,mr.category_code,case when coalesce(sum(mr.max_points) filter (where mr.earned_points is not null),0) > 0 then sum(mr.earned_points) filter (where mr.earned_points is not null) / sum(mr.max_points) filter (where mr.earned_points is not null) * 100 else null end score
  from performance_metric_results mr join ranked_snapshots rs on rs.id=mr.snapshot_id and rs.organization_id=mr.organization_id
  where mr.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' group by rs.contractor_id,mr.category_code
), finances as (
  select st.contractor_id,coalesce(sum(st.gross_linehaul_cents),0)::numeric gross,coalesce(sum(st.net_settlement_cents),0)::numeric net
  from settlement_statements st cross join latest
  where st.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and st.synthetic=true and st.status='posted' and st.source_type='synthetic_performance_fixture' and st.period_end > (latest.period_end - interval '12 months')::date and st.period_end <= latest.period_end
  group by st.contractor_id
), titles as (
  select ci.contractor_id,count(*)::numeric count
  from title_transfer_events tt join purchase_schedules ps on ps.id=tt.purchase_schedule_id and ps.organization_id=tt.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
  where tt.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and tt.event_type='title_transfer_completed' and tt.status='completed' group by ci.contractor_id
)
select ss.id,ss.contractor_id,c.legal_name,ss.period_end::text,rollup.rolling_final_score::text,ss.grade,ss.rating_status,rollup.rolling_coverage::text,rollup.periods_included::text,
  coalesce(fin.gross,0)::text gross,coalesce(fin.net,0)::text net,coalesce(t.count,0)::text titles
from latest_snapshots ss join score_rollup rollup on rollup.contractor_id=ss.contractor_id join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
left join finances fin on fin.contractor_id=ss.contractor_id left join titles t on t.contractor_id=ss.contractor_id
order by rollup.rolling_final_score desc nulls last,c.legal_name;
\echo '### Q3 median_weekly_contractor_net scalar (percentile over complete weekly records)'
EXPLAIN (ANALYZE, BUFFERS)
select count(*)::text denominator,
  percentile_cont(0.5) within group(order by (settlement_cash_cents-outside_business_expense_cents-financing_expense_cents-depreciation_expense_cents))::text median_operating_cents
from contractor_weekly_operating_records
where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and week_start between '2000-01-01'::date and '2026-12-31'::date and active=true and expense_record_complete=true
  and settlement_cash_cents is not null and outside_business_expense_cents is not null
  and financing_principal_cents is not null and financing_expense_cents is not null and refundable_reserve_contribution_cents is not null and depreciation_expense_cents is not null and other_current_payment_obligation_cents is not null
  and qualified_miles between 2400 and 2700;
\echo '### Q4 maintenance_reserve_sufficiency CTE (escrow balance aggregate joins)'
EXPLAIN (ANALYZE, BUFFERS)
with obligations as (
  select contractor_id,sum(projected_amount_cents)::numeric projected_cents from maintenance_projected_obligations
  where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and status='projected' and projected_date between '2000-01-01'::date and '2026-12-31'::date group by contractor_id
), balances as (
  select a.contractor_id,coalesce(sum(t.principal_effect_cents+t.interest_effect_cents),0)::numeric available_cents
  from escrow_accounts a left join escrow_transactions t on t.escrow_account_id=a.id and t.organization_id=a.organization_id and t.transaction_date <= '2026-12-31'::date
  where a.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and a.account_type='maintenance_reserve' group by a.contractor_id
), coverage as (
  select o.contractor_id,b.available_cents,o.projected_cents,case when o.projected_cents>0 then b.available_cents/o.projected_cents*100 else null end coverage_percent,greatest(o.projected_cents-b.available_cents,0) shortfall_cents
  from obligations o join balances b on b.contractor_id=o.contractor_id
)
select count(*)::text denominator,count(*) filter(where available_cents >= projected_cents)::text numerator,
  percentile_cont(0.5) within group(order by coverage_percent)::text median_coverage from coverage;
\echo '### Q5 negative_settlement_frequency authoritative distinct-on'
EXPLAIN (ANALYZE, BUFFERS)
with authoritative as (
  select distinct on (contractor_id,period_start,period_end) contractor_id,period_start,period_end,net_settlement_cents
  from settlement_statements
  where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and status='posted' and period_end between '2000-01-01'::date and '2026-12-31'::date
  order by contractor_id,period_start,period_end,(corrected_statement_id is not null) desc,created_at desc,id desc
)
select count(*)::text denominator,count(*) filter(where net_settlement_cents < 0)::text numerator from authoritative;
\echo '### Q6 command-center operational summary (7 correlated subqueries, inclusive >= lower bound)'
EXPLAIN (ANALYZE, BUFFERS)
select
 (select count(*)::text from performance_canonical_events where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and occurred_at>=('2026-11-30'::date - interval '12 months') and attribution_status in ('pending_investigation','disputed','unresolved')) unverified_incidents,
 (select count(*)::text from performance_roadside_inspections where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and inspection_date>=('2026-11-30'::date - interval '12 months')::date and clean_inspection=true) clean_inspections,
 (select count(*)::text from performance_violations v join performance_roadside_inspections i on i.id=v.inspection_id and i.organization_id=v.organization_id where v.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and i.inspection_date>=('2026-11-30'::date - interval '12 months')::date) violation_count,
 (select count(distinct (contractor_id,period_end))::text from performance_metric_observations where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and subject_type='contractor' and period_end<='2026-11-30'::date and period_end>('2026-11-30'::date - interval '12 months')::date) contractor_months;
\echo '### Q7 per-group safety-gate lookup (executed once per snapshot group in calculation loop + per contractor in backtest)'
EXPLAIN (ANALYZE, BUFFERS)
select gate_level,status from performance_safety_gates
 where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and activated_at <= '2026-11-30'::date + interval '1 day'
   and (resolved_at is null or resolved_at >= '2026-09-01'::date)
   and contractor_id=(select contractor_id from performance_score_snapshots where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' limit 1);
\echo '### Q8 portal history query (unbounded, all rolling_90 snapshots per contractor)'
EXPLAIN (ANALYZE, BUFFERS)
select period_end::text,final_score::text,coverage_percent::text from performance_score_snapshots
where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and contractor_id=(select contractor_id from performance_score_snapshots where organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' limit 1) and subject_type='contractor' and period_type='rolling_90' order by period_end;
\echo '### Q9 command-center snapshot list with 3 correlated subqueries per row'
EXPLAIN (ANALYZE, BUFFERS)
select ss.id snapshot_id,ss.contractor_id,c.legal_name,ss.period_end::text,ss.final_score::text,
 (select count(*)::text from performance_drivers d where d.organization_id=ss.organization_id and d.contractor_id=ss.contractor_id and d.status='active') driver_count,
 (select string_agg(distinct d.driver_type, ',' order by d.driver_type) from performance_drivers d where d.organization_id=ss.organization_id and d.contractor_id=ss.contractor_id and d.status='active') driver_types,
 (select string_agg(distinct eu.unit_type, ',' order by eu.unit_type) from equipment_assignments ea join equipment_units eu on eu.id=ea.equipment_unit_id and eu.organization_id=ea.organization_id where ea.organization_id=ss.organization_id and ea.contractor_id=ss.contractor_id and ea.status='active') equipment_types
from performance_score_snapshots ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
where ss.organization_id='5a59bf9d-a4aa-4eec-a8ba-4ab24ea9183a' and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end='2026-11-30'::date
order by ss.final_score asc nulls last,c.legal_name;
