import type { PoolClient } from 'pg';

export type PerformanceProfitabilityRow = {
  snapshotId: string;
  contractorId: string;
  legalName: string;
  periodEnd: string;
  finalScore: number | null;
  grade: string | null;
  ratingStatus: string;
  coveragePercent: number;
  safetyScore: number | null;
  reliabilityScore: number | null;
  productivityScore: number | null;
  equipmentScore: number | null;
  financialScore: number | null;
  complianceScore: number | null;
  violationCount: number;
  loadedRpm: number | null;
  grossLinehaulCents: number;
  netSettlementCents: number;
  repairCostCents: number;
  overdueCents: number;
  titleTransfers: number;
  periodsIncluded: number;
};

export async function getPerformanceProfitabilityRows(db: PoolClient, organizationId: string): Promise<PerformanceProfitabilityRow[]> {
  const result = await db.query<Record<string, unknown>>(
    `with latest as (
       select max(period_end) period_end from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type='rolling_90'
     ), ranked_snapshots as (
       select ss.*,row_number() over (partition by ss.contractor_id order by ss.period_end desc) snapshot_rank
       from performance_score_snapshots ss cross join latest
       where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end > (latest.period_end - interval '12 months')::date
     ), latest_snapshots as (
       select * from ranked_snapshots where snapshot_rank=1
     ), score_rollup as (
       select contractor_id,avg(final_score)::numeric rolling_final_score,avg(coverage_percent)::numeric rolling_coverage,count(*)::numeric periods_included
       from ranked_snapshots
       group by contractor_id
     ), category_scores as (
       select rs.contractor_id,mr.category_code,
         case when coalesce(sum(mr.max_points) filter (where mr.earned_points is not null),0) > 0
           then sum(mr.earned_points) filter (where mr.earned_points is not null) / sum(mr.max_points) filter (where mr.earned_points is not null) * 100
           else null end score
       from performance_metric_results mr
       join ranked_snapshots rs on rs.id=mr.snapshot_id and rs.organization_id=mr.organization_id
       where mr.organization_id=$1
       group by rs.contractor_id,mr.category_code
     ), finances as (
       select st.contractor_id,coalesce(sum(st.gross_linehaul_cents),0)::numeric gross,coalesce(sum(st.net_settlement_cents),0)::numeric net
       from settlement_statements st cross join latest
       where st.organization_id=$1 and st.synthetic=true and st.status='posted' and st.source_type='synthetic_performance_fixture' and st.period_end > (latest.period_end - interval '12 months')::date and st.period_end <= latest.period_end
       group by st.contractor_id
     ), repairs as (
       select pei.contractor_id,coalesce(sum(coalesce(pei.final_repair_cost_cents,pei.repair_estimate_cents,0) - coalesce(pei.insurance_recovery_cents,0)),0)::numeric cost
       from performance_equipment_incidents pei cross join latest
       where pei.organization_id=$1 and pei.scoring_excluded=false and pei.investigation_status in ('verified_attributable','verified_partially_attributable') and pei.incident_date > (latest.period_end - interval '12 months')::date and pei.incident_date <= latest.period_end
       group by pei.contractor_id
     ), load_rates as (
       select plo.contractor_id,(sum(plo.freight_rate_cents) / nullif(sum(plo.loaded_miles),0) / 100)::numeric loaded_rpm
       from performance_load_offers plo cross join latest
       where plo.organization_id=$1 and plo.response_status='accepted' and plo.outcome_status='completed' and plo.loaded_miles > 0
         and plo.offered_at > (latest.period_end - interval '12 months')::date and plo.offered_at <= latest.period_end::date + interval '1 day'
       group by plo.contractor_id
     ), violations as (
       select i.contractor_id,count(*)::numeric count
       from performance_violations v
       join performance_roadside_inspections i on i.id=v.inspection_id and i.organization_id=v.organization_id
       cross join latest
       where v.organization_id=$1 and i.inspection_date > (latest.period_end - interval '12 months')::date and i.inspection_date <= latest.period_end
       group by i.contractor_id
     ), overdue as (
       select pfo.contractor_id,coalesce(sum(greatest(pfo.amount_due_cents-pfo.amount_paid_cents,0)),0)::numeric amount
       from performance_financial_obligations pfo cross join latest
       where pfo.organization_id=$1 and pfo.status='overdue' and pfo.scoring_included=true and pfo.attributable_to_contractor=true and pfo.due_date > (latest.period_end - interval '12 months')::date and pfo.due_date <= latest.period_end
       group by pfo.contractor_id
     ), titles as (
       select ci.contractor_id,count(*)::numeric count
       from title_transfer_events tt
       join purchase_schedules ps on ps.id=tt.purchase_schedule_id and ps.organization_id=tt.organization_id
       join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
       where tt.organization_id=$1 and tt.event_type='title_transfer_completed' and tt.status='completed'
       group by ci.contractor_id
     )
     select ss.id snapshot_id,ss.contractor_id,c.legal_name,ss.period_end::text,rollup.rolling_final_score::text final_score,ss.grade,ss.rating_status,rollup.rolling_coverage::text coverage_percent,rollup.periods_included::text,
       cat.safety_score::text,cat.reliability_score::text,cat.productivity_score::text,cat.equipment_score::text,cat.financial_score::text,cat.compliance_score::text,
       coalesce(vc.count,0)::text violation_count,lr.loaded_rpm::text,coalesce(fin.gross,0)::text gross_linehaul_cents,coalesce(fin.net,0)::text net_settlement_cents,coalesce(rep.cost,0)::text repair_cost_cents,coalesce(ov.amount,0)::text overdue_cents,coalesce(t.count,0)::text title_transfers
     from latest_snapshots ss
     join score_rollup rollup on rollup.contractor_id=ss.contractor_id
     join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
     left join lateral (
       select
         max(case when category_code='safety' then score end) safety_score,
         max(case when category_code='reliability' then score end) reliability_score,
         max(case when category_code='productivity' then score end) productivity_score,
         max(case when category_code='equipment' then score end) equipment_score,
         max(case when category_code='financial' then score end) financial_score,
         max(case when category_code='compliance' then score end) compliance_score
       from category_scores cs where cs.contractor_id=ss.contractor_id
     ) cat on true
     left join violations vc on vc.contractor_id=ss.contractor_id
     left join load_rates lr on lr.contractor_id=ss.contractor_id
     left join finances fin on fin.contractor_id=ss.contractor_id
     left join repairs rep on rep.contractor_id=ss.contractor_id
     left join overdue ov on ov.contractor_id=ss.contractor_id
     left join titles t on t.contractor_id=ss.contractor_id
     order by rollup.rolling_final_score desc nulls last,c.legal_name`,
    [organizationId]
  );
  return result.rows.map((row) => ({
    snapshotId: String(row.snapshot_id),
    contractorId: String(row.contractor_id),
    legalName: String(row.legal_name),
    periodEnd: String(row.period_end),
    finalScore: row.final_score === null ? null : Number(row.final_score),
    grade: row.grade === null ? null : String(row.grade),
    ratingStatus: String(row.rating_status),
    coveragePercent: Number(row.coverage_percent),
    safetyScore: row.safety_score === null ? null : Number(row.safety_score),
    reliabilityScore: row.reliability_score === null ? null : Number(row.reliability_score),
    productivityScore: row.productivity_score === null ? null : Number(row.productivity_score),
    equipmentScore: row.equipment_score === null ? null : Number(row.equipment_score),
    financialScore: row.financial_score === null ? null : Number(row.financial_score),
    complianceScore: row.compliance_score === null ? null : Number(row.compliance_score),
    violationCount: Number(row.violation_count),
    loadedRpm: row.loaded_rpm === null ? null : Number(row.loaded_rpm),
    grossLinehaulCents: Number(row.gross_linehaul_cents),
    netSettlementCents: Number(row.net_settlement_cents),
    repairCostCents: Number(row.repair_cost_cents),
    overdueCents: Number(row.overdue_cents),
    titleTransfers: Number(row.title_transfers),
    periodsIncluded: Number(row.periods_included)
  }));
}
