import Link from 'next/link';
import { AlertTriangle, ArrowUpRight, BadgeCheck, Banknote, ChartSpline, FileWarning, Landmark, ShieldCheck, Truck, UsersRound, WalletCards } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { formatCents } from '@/lib/lifecycle';
import { AncillaryContributionChart, EquipmentEconomicsChart, FinancingMixChart, SettlementTrendChart } from '@/components/dashboard/executive-charts';
import { chartColors } from '@/components/charts/palette';

const modules = [
  ['Application shell/auth/RBAC', 'foundation implemented'],
  ['PostgreSQL persistence/migrations', 'foundation implemented'],
  ['Organization/contractor/equipment masters', 'foundation implemented'],
  ['Contractor lifecycle/onboarding/disputes', 'synthetic application, qualification, onboarding, compliance, activation, manual termination/default/completion transitions implemented'],
  ['Equipment lifecycle/assignments', 'master data, overlap-protected assignments, acquisition/condition/title metadata, append-only history implemented'],
  ['Business configuration versioning', 'foundation implemented'],
  ['Private document metadata/storage', 'foundation implemented'],
  ['Audit logging/workflow foundation', 'foundation implemented'],
  ['Double-entry ledger', 'synthetic settlement, escrow, ancillary recognition, reversal and reconciliation workflows implemented'],
  ['Settlements', 'synthetic settlement generation, deduction basis enforcement, three-person posting separation, disputes, reversals and reconciliation implemented'],
  ['Escrow/reserves', 'synthetic account ledgers, daily interest, funding/refund tracking, journal linkage and reconciliation implemented'],
  ['Ownership progress/title', 'synthetic schedules, installments, payment allocation, balances, legal blockers, and title milestones implemented; production transfer disabled'],
  ['Legal document lifecycle', 'controlled template library, immutable versions, decisions, approvals, packages implemented; counsel approval still required'],
  ['Profitability analytics', 'interactive synthetic scenario dashboard implemented'],
  ['Operating KPIs/compliance operations', 'synthetic KPI scorecards, governance register, workflow engine, notifications, corrective actions and evidence-gated verification implemented'],
  ['Datatruck integration', 'CSV foundation only; live API disabled']
];

const cents = (value: unknown) => Number(value ?? 0);

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('dashboard.executive.read');
  const sessionTokenHash = await getSessionTokenHash();
  const canReadKpis = context.permissions.has('operations.kpi.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractors = await db.query<{ total: string; active: string }>(`select count(*)::text total,count(*) filter(where status='active')::text active from contractors where synthetic=true`);
    const equipment = await db.query<{ total: string; assigned: string; available: string }>(`select count(*)::text total,count(*) filter(where status='assigned')::text assigned,count(*) filter(where status='available')::text available from equipment_units where synthetic=true`);
    const users = await db.query<{ count: string }>('select count(*)::text count from auth_identity_user_projection($1,$2,null,false,false)', [sessionTokenHash, context.organizationId]);
    const config = await db.query<{ version: string; status: string; config_hash: string; terms: Record<string, unknown> }>('select version,status,config_hash,terms from business_config_versions order by created_at desc limit 1');
    const integrations = await db.query<{ provider: string; status: string; environment: string }>('select provider,status,environment from integration_connections order by created_at desc limit 1');
    const gates = await db.query<{ status: string; count: string }>('select status,count(*)::text count from launch_gates group by status order by status');
    const operationalGates = await db.query<{ code: string; status: string; required: boolean; operationally_approved: boolean }>('select code,status,required,launch_gate_approved(organization_id,code) operationally_approved from launch_gates');
    const documents = await db.query<{ count: string }>('select count(*)::text count from document_objects');
    const notifications = await db.query<{ count: string }>('select count(*)::text count from notifications where recipient_user_id=$1 and read_at is null', [context.session.userId]);
    const openWorkflows = await db.query<{ count: string }>(`select count(*)::text count from workflow_instances where status in ('open','in_progress','blocked')`);
    const equipmentSchedules = await db.query<{ id: string; agreed_equipment_value_cents: string; initial_payment_cents: string; total_landed_cost_cents: string | null }>(`select ps.id,ps.agreed_equipment_value_cents,ps.initial_payment_cents,a.total_landed_cost_cents from purchase_schedules ps left join equipment_acquisition_records a on a.id=ps.equipment_acquisition_record_id and a.organization_id=ps.organization_id where ps.in_house_financing=true`);
    const equipmentPayments = await db.query<{ purchase_schedule_id: string; amount: string; principal: string; financing_income: string }>(`select purchase_schedule_id,coalesce(sum(amount_cents),0)::text amount,coalesce(sum(principal_cents),0)::text principal,coalesce(sum(interest_cents+fee_cents),0)::text financing_income from purchase_payment_events group by purchase_schedule_id`);
    const acquisitionTotals = await db.query<{ count: string; landed: string; sale_value: string; auction: string }>(`select count(*)::text count,coalesce(sum(total_landed_cost_cents),0)::text landed,coalesce(sum(fair_market_value_cents),0)::text sale_value,coalesce(sum(auction_purchase_price_cents),0)::text auction from equipment_acquisition_records`);
    const creditExposure = await db.query<{ ecl: string; delinquent: string; recovery_costs: string }>(`select (with ranked_ecl as (select expected_credit_loss_cents,row_number() over (partition by coalesce(purchase_schedule_id::text,'portfolio') order by assessment_date desc,created_at desc) rn from equipment_credit_loss_assessments) select coalesce(sum(expected_credit_loss_cents),0) from ranked_ecl where rn=1)::text ecl,(select coalesce(sum(amount_due_cents),0) from equipment_financing_delinquency_events where status in ('open','defaulted'))::text delinquent,(select coalesce(sum(cost_cents),0) from equipment_repossession_recovery_events)::text recovery_costs`);
    const settlementTotals = await db.query<{ statements: string; freight: string; compensation: string; net: string; negative: string; ytd_freight: string; month_freight: string }>(`select count(*)::text statements,coalesce(sum(gross_linehaul_cents),0)::text freight,coalesce(sum(contractor_compensation_cents),0)::text compensation,coalesce(sum(net_settlement_cents),0)::text net,count(*) filter(where net_settlement_cents < 0)::text negative,coalesce(sum(gross_linehaul_cents) filter(where date_part('year',period_end)=date_part('year',current_date)),0)::text ytd_freight,coalesce(sum(gross_linehaul_cents) filter(where date_trunc('month',period_end)=date_trunc('month',current_date)),0)::text month_freight from settlement_statements where status='posted'`);
    const monthlySettlements = await db.query<{ month_label: string; freight_revenue: string; contractor_compensation: string; net_settlement: string; negative_settlements: string }>(`with monthly as (select date_trunc('month',period_end)::date month_start,coalesce(sum(gross_linehaul_cents),0)::numeric freight_revenue,coalesce(sum(contractor_compensation_cents),0)::numeric contractor_compensation,coalesce(sum(net_settlement_cents),0)::numeric net_settlement,count(*) filter(where net_settlement_cents < 0)::numeric negative_settlements from settlement_statements where status='posted' group by 1 order by 1 desc limit 12) select to_char(month_start,'Mon YY') month_label,freight_revenue::text,contractor_compensation::text,net_settlement::text,negative_settlements::text from monthly order by month_start asc`);
    const escrowRows = await db.query<{ account_type: string; balance: string }>(`select a.account_type,coalesce(sum(coalesce(t.principal_effect_cents,0)+coalesce(t.interest_effect_cents,0)),0)::text balance from escrow_accounts a left join escrow_transactions t on t.escrow_account_id=a.id and t.organization_id=a.organization_id group by a.account_type order by a.account_type`);
    const ancillaryRows = await db.query<{ category: string; revenue: string; cost: string; contribution: string }>(`select c.category,coalesce(sum(e.commercial_revenue_cents+e.commission_revenue_cents+e.referral_revenue_cents),0)::text revenue,coalesce(sum(e.direct_cost_cents+e.incremental_administration_cost_cents),0)::text cost,coalesce(sum(e.net_contribution_cents),0)::text contribution from ancillary_service_charge_events e join ancillary_service_catalog c on c.id=e.service_catalog_id and c.organization_id=e.organization_id where e.status in ('authorized','invoiced','settled','paid','refunded','disputed') group by c.category order by contribution desc`);
    const ancillaryTotals = await db.query<{ revenue: string; contribution: string; events: string }>(`select coalesce(sum(commercial_revenue_cents+commission_revenue_cents+referral_revenue_cents),0)::text revenue,coalesce(sum(net_contribution_cents),0)::text contribution,count(*)::text events from ancillary_service_charge_events where status in ('authorized','invoiced','settled','paid','refunded','disputed')`);
    const maintenanceDue = await db.query<{ count: string; amount: string }>(`select count(*)::text count,coalesce(sum(projected_amount_cents),0)::text amount from maintenance_projected_obligations where status='projected' and projected_date between current_date and current_date + interval '30 days'`);
    const openDisputes = await db.query<{ count: string; urgent: string }>(`select count(*)::text count,count(*) filter(where priority='urgent')::text urgent from contractor_disputes where status in ('open','under_review','resolution_proposed')`);
    const ownership = await db.query<{ schedules: string; active: string; completed: string }>(`select count(*)::text schedules,count(*) filter(where status='active')::text active,count(*) filter(where status='completed')::text completed from purchase_schedules`);
    const latestKpis = canReadKpis
      ? await db.query<{ metric_key: string; name: string; target_text: string; value_text: string | null; data_quality_status: string | null; period_end: string | null }>(`select d.metric_key,d.name,d.target_text,s.value_text,s.data_quality_status,s.period_end::text from kpi_metric_definitions d left join lateral (select value_text,data_quality_status,period_end from kpi_snapshots snap where snap.metric_definition_id=d.id and snap.organization_id=d.organization_id order by period_end desc,computed_at desc limit 1) s on true where d.active=true order by d.category,d.name limit 12`)
      : { rows: [] as { metric_key: string; name: string; target_text: string; value_text: string | null; data_quality_status: string | null; period_end: string | null }[] };
    const migrations = await db.query<{ filename: string; applied_at: string }>('select filename,applied_at::text from schema_migrations order by filename desc limit 1');
    return { contractors: contractors.rows[0]!, equipment: equipment.rows[0]!, users, config: config.rows[0], integration: integrations.rows[0], gates: gates.rows, operationalGates: operationalGates.rows, documents, notifications, openWorkflows, equipmentSchedules: equipmentSchedules.rows, equipmentPayments: equipmentPayments.rows, acquisitionTotals: acquisitionTotals.rows[0]!, creditExposure: creditExposure.rows[0]!, settlementTotals: settlementTotals.rows[0]!, monthlySettlements: monthlySettlements.rows, escrowRows: escrowRows.rows, ancillaryRows: ancillaryRows.rows, ancillaryTotals: ancillaryTotals.rows[0]!, maintenanceDue: maintenanceDue.rows[0]!, openDisputes: openDisputes.rows[0]!, ownership: ownership.rows[0]!, latestKpis: latestKpis.rows, migrations };
  });
  const paymentBySchedule = new Map(data.equipmentPayments.map((row) => [row.purchase_schedule_id, row]));
  const equipmentPortfolio = data.equipmentSchedules.reduce((summary, row) => {
    const payment = paymentBySchedule.get(row.id);
    const principalPaid = cents(payment?.principal);
    const financedPrincipal = Math.max(0, cents(row.agreed_equipment_value_cents) - cents(row.initial_payment_cents));
    summary.linkedCapitalDeployed += cents(row.total_landed_cost_cents);
    summary.saleValue += cents(row.agreed_equipment_value_cents);
    summary.outstandingPrincipal += Math.max(0, financedPrincipal - principalPaid);
    summary.principalRecovered += principalPaid;
    summary.financingIncomeCollected += cents(payment?.financing_income);
    summary.collections += cents(payment?.amount);
    summary.schedules += 1;
    return summary;
  }, { linkedCapitalDeployed: 0, saleValue: 0, outstandingPrincipal: 0, principalRecovered: 0, financingIncomeCollected: 0, collections: 0, schedules: 0 });
  const equipmentSaleContribution = equipmentPortfolio.saleValue - equipmentPortfolio.linkedCapitalDeployed;
  const modeledEquipmentContribution = equipmentSaleContribution + equipmentPortfolio.financingIncomeCollected - cents(data.creditExposure.ecl) - cents(data.creditExposure.recovery_costs);
  const escrowTotal = data.escrowRows.reduce((sum, row) => sum + cents(row.balance), 0);
  const settlementTrend = data.monthlySettlements.map((row) => ({ month: row.month_label, freightRevenue: cents(row.freight_revenue), contractorCompensation: cents(row.contractor_compensation), netSettlement: cents(row.net_settlement), negativeSettlements: Number(row.negative_settlements) }));
  const financingMix = [
    { name: 'Outstanding principal', value: equipmentPortfolio.outstandingPrincipal, color: chartColors.financing },
    { name: 'Principal recovered', value: equipmentPortfolio.principalRecovered, color: chartColors.profit }
  ];
  const equipmentEconomics = [
    { name: 'Auction price', amount: cents(data.acquisitionTotals.auction), color: chartColors.warning },
    { name: 'Landed capital', amount: cents(data.acquisitionTotals.landed), color: chartColors.danger },
    { name: 'Selling value', amount: equipmentPortfolio.saleValue, color: chartColors.revenue },
    { name: 'Sale contribution', amount: equipmentSaleContribution, color: chartColors.equipment },
    { name: 'Financing income', amount: equipmentPortfolio.financingIncomeCollected, color: chartColors.financing }
  ];
  const categoryLabels: Record<string, string> = { tax_registration: 'Tax/registration', insurance: 'Insurance', maintenance: 'Maintenance', equipment_rental: 'Rental', administrative: 'Admin', compliance_permit: 'Permits', other: 'Other' };
  const ancillaryChart = data.ancillaryRows.map((row) => ({ name: categoryLabels[row.category] ?? row.category.replaceAll('_', ' '), revenue: cents(row.revenue), cost: cents(row.cost), contribution: cents(row.contribution) }));
  const blockedOperationalGateCount = data.operationalGates.filter((gate) => gate.required && gate.status !== 'not_applicable_documented' && !gate.operationally_approved).length;
  const actualEvidenceLabel = 'Synthetic source records';
  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="amber">Synthetic development data — not production operations</Pill><Pill tone="blue">{actualEvidenceLabel}</Pill></>}
      title="Executive Dashboard"
      description="A business-intelligence command center reading verified rows from the development PostgreSQL database. Missing actual financial measures remain explicit insufficient-data states rather than fabricated trends."
      actions={<><Link className={secondaryButtonClass} href="/profitability">Scenario planning<ArrowUpRight className="h-4 w-4" /></Link><Link className={secondaryButtonClass} href="/reports">Open reports</Link></>}
    />
    {params.notification === 'invalid' ? <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">The notification reference was invalid and no record was changed.</p> : null}{params.notification === 'read' ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Notification marked as read.</p> : null}

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Executive financial indicators">
      <MetricCard label="Freight revenue YTD" value={formatCents(cents(data.settlementTotals.ytd_freight))} detail={`${formatCents(cents(data.settlementTotals.month_freight))} current month · posted synthetic settlements`} tone="blue" icon={<ChartSpline className="h-5 w-5" />} />
      <MetricCard label="Carrier operating profit" value="Insufficient data" detail="Requires accounting-approved operating expense and margin measurement; not inferred from contractor settlements." tone="gray" icon={<FileWarning className="h-5 w-5" />} />
      <MetricCard label="Equipment Group modeled contribution" value={formatCents(modeledEquipmentContribution)} detail="Resale contribution + financing income − modeled ECL/recovery costs; not accounting-approved net profit." tone="violet" icon={<Landmark className="h-5 w-5" />} />
      <MetricCard label="Ancillary net contribution" value={formatCents(cents(data.ancillaryTotals.contribution))} detail={`${formatCents(cents(data.ancillaryTotals.revenue))} commercial revenue · ${data.ancillaryTotals.events} events`} tone="green" icon={<BadgeCheck className="h-5 w-5" />} />
      <MetricCard label="Financing receivables" value={formatCents(equipmentPortfolio.outstandingPrincipal)} detail={`${formatCents(cents(data.creditExposure.delinquent))} open delinquency · ${formatCents(cents(data.creditExposure.ecl))} ECL`} tone="cyan" icon={<Banknote className="h-5 w-5" />} />
      <MetricCard label="Escrow liabilities" value={formatCents(escrowTotal)} detail={data.escrowRows.length ? data.escrowRows.map((row) => `${row.account_type.replaceAll('_', ' ')} ${formatCents(cents(row.balance))}`).join(' · ') : 'no reserve accounts'} tone="amber" icon={<WalletCards className="h-5 w-5" />} />
      <MetricCard label="Active contractors" value={`${data.contractors.active}/${data.contractors.total}`} detail={`${data.ownership.active} active purchase schedules · ${data.ownership.completed} completed`} tone="blue" icon={<UsersRound className="h-5 w-5" />} />
      <MetricCard label="Fleet" value={`${data.equipment.assigned}/${data.equipment.total}`} detail={`${data.equipment.available} available units · synthetic equipment master`} tone="violet" icon={<Truck className="h-5 w-5" />} />
    </section>

    <section className="premium-panel overflow-hidden rounded-2xl">
      <div className="grid gap-0 lg:grid-cols-[1fr_340px]">
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold tracking-tight">15% carrier operating-margin target</h2><p className="mt-1 text-sm text-muted">The target is visible, but current attainment is not claimed because verified carrier operating margin is not yet available.</p></div><Pill tone="amber">measurement required</Pill></div>
          <div className="mt-5 flex items-end gap-3"><div className="text-4xl font-bold tracking-tight text-foreground">15%</div><div className="pb-1 text-sm text-muted">target</div><div className="ml-auto text-right"><div className="text-sm font-semibold text-muted">current verified margin</div><div className="text-xl font-bold text-warning">insufficient data</div></div></div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-panel" role="img" aria-label="Margin target progress unavailable"><div className="h-full w-full bg-[repeating-linear-gradient(135deg,rgb(var(--color-warning)/.28)_0_10px,transparent_10px_20px)]" /></div>
          <p className="mt-3 text-xs leading-5 text-muted">No progress bar fill is shown: doing so would invent attainment. Model scenarios remain available in Profitability and are clearly separated from actual results.</p>
        </div>
        <div className="border-t border-border bg-panel/70 p-5 lg:border-l lg:border-t-0">
          <h3 className="text-sm font-bold uppercase tracking-[.1em] text-muted">Operational attention</h3>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-muted"><AlertTriangle className="h-4 w-4 text-warning" />Open workflows</span><strong>{data.openWorkflows.rows[0]!.count}</strong></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Unread notifications</span><strong>{data.notifications.rows[0]!.count}</strong></div>
            <div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-muted"><ShieldCheck className="h-4 w-4 text-danger" />Blocked launch gates</span><strong>{blockedOperationalGateCount ? `${blockedOperationalGateCount} blocked` : 'none'}</strong></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Open disputes</span><strong>{data.openDisputes.count}{Number(data.openDisputes.urgent) ? ` (${data.openDisputes.urgent} urgent)` : ''}</strong></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Maintenance due 30 days</span><strong>{data.maintenanceDue.count} · {formatCents(cents(data.maintenanceDue.amount))}</strong></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Negative settlements</span><strong>{data.settlementTotals.negative} of {data.settlementTotals.statements}</strong></div>
          </div>
        </div>
      </div>
    </section>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Settlement revenue and contractor compensation" subtitle="Posted synthetic settlement periods; not production operating results"><SettlementTrendChart data={settlementTrend} /></Card>
      <Card title="Financing portfolio composition" subtitle="Outstanding principal is capital recovery exposure, never profit"><FinancingMixChart data={financingMix} /></Card>
      <Card title="Equipment acquisition and financing economics" subtitle="Synthetic internal Equipment Group economics"><EquipmentEconomicsChart data={equipmentEconomics} /></Card>
      <Card title="Ancillary service profitability" subtitle="Pass-through government fees and premiums excluded from commercial revenue"><AncillaryContributionChart data={ancillaryChart} /></Card>
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
      <Card title="Equipment Group portfolio controls" subtitle="Actual synthetic acquisition, schedule and payment rows" actions={<Link className="text-sm font-semibold text-primary" href="/equipment-financing">Open portfolio</Link>}>
        <DataTable caption="Equipment Group portfolio measurements" headers={['Measure', 'Synthetic value']} rows={[
          ['Acquisition records / total landed capital', `${data.acquisitionTotals.count} / ${formatCents(cents(data.acquisitionTotals.landed))}`],
          ['In-house financed schedules', equipmentPortfolio.schedules],
          ['Contractor selling value / gross equipment-sale contribution', `${formatCents(equipmentPortfolio.saleValue)} / ${formatCents(equipmentSaleContribution)}`],
          ['Principal outstanding / recovered', `${formatCents(equipmentPortfolio.outstandingPrincipal)} / ${formatCents(equipmentPortfolio.principalRecovered)}`],
          ['Financing income collected / total collections', `${formatCents(equipmentPortfolio.financingIncomeCollected)} / ${formatCents(equipmentPortfolio.collections)}`],
          ['Expected credit loss / open delinquency / recovery costs', `${formatCents(cents(data.creditExposure.ecl))} / ${formatCents(cents(data.creditExposure.delinquent))} / ${formatCents(cents(data.creditExposure.recovery_costs))}`]
        ]} />
      </Card>
      <Card title="Latest operating KPI evidence" subtitle="Values come from stored KPI snapshots; absent snapshots remain insufficient" actions={canReadKpis ? <Link className="text-sm font-semibold text-primary" href="/operating-kpis">Open KPI workspace</Link> : null}>
        <div className="space-y-3">{data.latestKpis.length ? data.latestKpis.map((kpi) => <div key={kpi.metric_key} className="flex flex-col gap-2 rounded-xl border border-border bg-panel/50 p-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3"><div className="min-w-0"><div className="text-sm font-semibold">{kpi.name}</div><div className="mt-0.5 line-clamp-1 text-xs text-muted">{kpi.target_text}</div></div><div className="break-words sm:min-w-0 sm:max-w-[55%] sm:text-right"><div className="text-sm font-bold">{kpi.value_text ?? 'insufficient data'}</div><div className="text-[11px] uppercase tracking-wide text-muted">{kpi.data_quality_status?.replaceAll('_',' ') ?? 'not computed'}</div></div></div>) : <div className="rounded-xl border border-dashed border-border p-5 text-sm text-muted">{canReadKpis ? 'No KPI definitions or snapshots available.' : 'KPI values require operations.kpi.read permission and are not exposed on this dashboard.'}</div>}</div>
      </Card>
    </section>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Release and configuration identity">
        <DataTable caption="Release and configuration identity" headers={['Item', 'Value']} rows={[
          ['Application release', process.env.APP_VERSION ?? '0.1.0-foundation'],
          ['Database migration', data.migrations.rows[0]?.filename ?? 'none'],
          ['Business configuration', data.config ? `${data.config.version} (${data.config.status})` : 'not seeded'],
          ['Configuration hash', data.config?.config_hash?.slice(0, 16) ?? '—'],
          ['Contract package version', data.config?.terms?.contract_package_version_reference ? `${String(data.config.terms.contract_package_version_reference)} (${String(data.config.terms.contract_package_activation_status)})` : 'not configured'],
          ['Private documents', data.documents.rows[0]!.count],
          ['Organization memberships', data.users.rows[0]!.count]
        ]} />
      </Card>
      <Card title="Security, integration, and launch gates">
        <DataTable caption="Security integration and launch gates" headers={['Control', 'Status']} rows={[
          ['Authentication/MFA', context.session.mfaEnabled ? 'enabled for current user' : 'required setup/enrollment state'],
          ['Datatruck integration', data.integration ? `${data.integration.provider}: ${data.integration.status} (${data.integration.environment})` : 'not configured'],
          ['Launch gates', data.gates.length ? data.gates.map((gate) => `${gate.status}: ${gate.count}`).join('; ') : 'none seeded'],
          ['Production enrollment/execution/posting', <Pill key="blocked" tone="red">disabled by launch gates</Pill>],
          ['Object storage mode', 'private local development storage outside public assets']
        ]} />
      </Card>
    </section>

    <details className="premium-panel rounded-2xl p-5">
      <summary className="cursor-pointer text-base font-semibold tracking-tight">Implementation progress by module <span className="ml-2 text-sm font-normal text-muted">authoritative status inventory</span></summary>
      <div className="mt-4"><DataTable caption="Implementation progress by module" headers={['Module', 'Actual implementation status']} rows={modules.map(([name, status]) => [name, status])} /></div>
    </details>
  </div>;
}
