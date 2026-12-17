import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { ProfitabilityDashboard } from '@/components/finance/profitability-dashboard';
import type { FinancialInputs, FleetCounts } from '@/lib/finance/engine';
import { ancillaryCatalogRowsToScenarioInputs, type AncillaryCatalogScenarioRow } from '@/lib/finance/catalog-scenario';
import { PageHeader, Pill } from '@/components/ui/primitives';

type Row = {
  id: string;
  name: string;
  version: number;
  scenario_type: string;
  inputs: Partial<FinancialInputs>;
  fleet_counts: FleetCounts;
  created_at: Date;
};

export default async function Page() {
  const context = await requireManagementContext('finance.profitability.read');
  const { scenarios, catalogServices } = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<Row>(`select id,name,version,scenario_type,inputs,fleet_counts,created_at from financial_scenarios where organization_id=$1 and status not in ('archived','deleted') order by created_at desc limit 30`, [context.organizationId]);
    const catalog = await db.query<AncillaryCatalogScenarioRow>(`select c.service_key,c.name,c.category,c.legal_approval_status,le.legal_name responsible_entity,p.contractor_price_cents::text,p.actual_cost_cents::text,p.government_fee_cents::text,p.premium_reimbursement_cents::text,p.fixed_administration_fee_cents::text,p.pricing_mode,p.percentage_markup::text,p.target_gross_margin_percent::text,p.authorized_compensation_percent::text,p.authorized_referral_compensation_cents::text,p.incremental_administration_cost_cents::text,p.discount_credit_cents::text,p.billing_frequency,p.participation_rate_percent::text from ancillary_service_catalog c join legal_entities le on le.id=c.responsible_legal_entity_id and le.organization_id=c.organization_id left join lateral (select * from ancillary_service_price_versions p where p.service_catalog_id=c.id and p.organization_id=c.organization_id order by p.version desc limit 1) p on true order by c.category,c.name`);
    return { scenarios: result.rows.map((row) => ({ ...row, created_at: row.created_at.toISOString() })), catalogServices: ancillaryCatalogRowsToScenarioInputs(catalog.rows) };
  });
  return <div className="space-y-6"><PageHeader eyebrow={<Pill tone="amber">Synthetic modeling — not actual operating results</Pill>} title="Profitability and financial analytics" description="Interactive synthetic scenario modeling with preserved canonical calculation baselines, entity separation controls, editable assumptions, saved versions, exports, sensitivities, working capital, cash flow, and actual-versus-forecast controls." /><ProfitabilityDashboard scenarios={scenarios} catalogServices={catalogServices} /></div>;
}
