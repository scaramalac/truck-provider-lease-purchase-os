import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { ProfitabilityDashboard } from '@/components/finance/profitability-dashboard';
import type { FinancialInputs, FleetCounts } from '@/lib/finance/engine';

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
  const scenarios = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<Row>(`select id,name,version,scenario_type,inputs,fleet_counts,created_at from financial_scenarios where organization_id=$1 and status <> 'archived' order by created_at desc limit 30`, [context.organizationId]);
    return result.rows.map((row) => ({ ...row, created_at: row.created_at.toISOString() }));
  });
  return <div className="space-y-5"><div><h1 className="text-2xl font-bold">Profitability and financial analytics</h1><p className="mt-1 text-sm text-muted">Interactive synthetic scenario modeling with preserved canonical calculation baselines, fleet separation controls, editable assumptions, saved versions, exports, sensitivities, working capital, cash flow, and actual-versus-forecast controls.</p></div><ProfitabilityDashboard scenarios={scenarios} /></div>;
}
