import Link from 'next/link';
import { isUuidString } from '@/lib/validation-guards';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { recordEquipmentAcquisitionAction, recordEquipmentCreditLossAssessmentAction, recordEquipmentFinancingDelinquencyAction, recordEquipmentRecoveryAction } from '@/lib/actions/equipment-group';
import { formatCents } from '@/lib/lifecycle';
import { buttonClass, Card, DataTable, Field, inputClass, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { Banknote, ChartSpline, Landmark, ShieldAlert, WalletCards } from 'lucide-react';
import { FinancingMixChart, EquipmentEconomicsChart } from '@/components/dashboard/executive-charts';
import { chartColors } from '@/components/charts/palette';
import { EquipmentCapitalSimulator } from '@/components/finance/equipment-capital-simulator';

function numeric(row: Record<string, unknown>, key: string) {
  return Number(row[key] ?? 0);
}

export default async function EquipmentFinancingPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('purchase.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const units = await db.query(`select id,unit_number,unit_type,model_year from equipment_units where unit_type='tractor' order by unit_number limit 100`);
    const acquisitions = await db.query(`select a.*,eu.unit_number,v.valuation_date::text,v.comparable_equipment_description,v.mileage valuation_mileage,v.condition_summary,v.specifications_summary,v.valuation_source from equipment_acquisition_records a join equipment_market_valuations v on v.id=a.market_valuation_id and v.organization_id=a.organization_id left join equipment_units eu on eu.id=a.equipment_unit_id and eu.organization_id=a.organization_id order by a.created_at desc limit 100`);
    const acquisitionsCount = await db.query(`select count(*)::text as total from equipment_acquisition_records a join equipment_market_valuations v on v.id=a.market_valuation_id and v.organization_id=a.organization_id left join equipment_units eu on eu.id=a.equipment_unit_id and eu.organization_id=a.organization_id`);
    const schedules = await db.query(`select ps.id,ps.status,ps.in_house_financing,ps.agreed_equipment_value_cents,ps.initial_payment_cents,ps.weekly_payment_cents,ps.term_weeks,ps.deferred_payment_weeks,ps.financing_charge_cents,ps.effective_annual_rate_equivalent_bps,ps.financing_disclosure_status,c.legal_name,eu.unit_number,a.total_landed_cost_cents,a.auction_purchase_price_cents,a.fair_market_value_cents from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id left join equipment_acquisition_records a on a.id=ps.equipment_acquisition_record_id and a.organization_id=ps.organization_id order by ps.created_at desc limit 100`);
    const schedulesCount = await db.query(`select count(*)::text as total from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id left join equipment_acquisition_records a on a.id=ps.equipment_acquisition_record_id and a.organization_id=ps.organization_id`);
    const payments = await db.query(`select purchase_schedule_id,coalesce(sum(amount_cents),0)::text amount,coalesce(sum(principal_cents),0)::text principal,coalesce(sum(interest_cents+fee_cents),0)::text financing_income from purchase_payment_events group by purchase_schedule_id`);
    const delinquencies = await db.query(`select d.*,c.legal_name,eu.unit_number from equipment_financing_delinquency_events d join purchase_schedules ps on ps.id=d.purchase_schedule_id and ps.organization_id=d.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id order by d.event_date desc limit 100`);
    const delinquenciesCount = await db.query(`select count(*)::text as total from equipment_financing_delinquency_events d join purchase_schedules ps on ps.id=d.purchase_schedule_id and ps.organization_id=d.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id`);
    const creditLosses = await db.query(`select e.*,c.legal_name,eu.unit_number from equipment_credit_loss_assessments e left join purchase_schedules ps on ps.id=e.purchase_schedule_id and ps.organization_id=e.organization_id left join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id left join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id left join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id order by e.assessment_date desc limit 100`);
    const creditLossesCount = await db.query(`select count(*)::text as total from equipment_credit_loss_assessments e left join purchase_schedules ps on ps.id=e.purchase_schedule_id and ps.organization_id=e.organization_id left join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id left join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id left join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id`);
    const recoveries = await db.query(`select r.*,c.legal_name,eu.unit_number from equipment_repossession_recovery_events r join purchase_schedules ps on ps.id=r.purchase_schedule_id and ps.organization_id=r.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id order by r.event_date desc limit 100`);
    const recoveriesCount = await db.query(`select count(*)::text as total from equipment_repossession_recovery_events r join purchase_schedules ps on ps.id=r.purchase_schedule_id and ps.organization_id=r.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id join equipment_units eu on eu.id=ps.equipment_unit_id and eu.organization_id=ps.organization_id`);
    const parsedAcquisitionsTotal = Number(acquisitionsCount.rows[0]?.total ?? 0);
    const parsedSchedulesTotal = Number(schedulesCount.rows[0]?.total ?? 0);
    const parsedDelinquenciesTotal = Number(delinquenciesCount.rows[0]?.total ?? 0);
    const parsedCreditLossesTotal = Number(creditLossesCount.rows[0]?.total ?? 0);
    const parsedRecoveriesTotal = Number(recoveriesCount.rows[0]?.total ?? 0);
    const acquisitionRef = typeof params.acquisition === 'string' && isUuidString(params.acquisition) ? params.acquisition : null;
    const delinquencyRef = typeof params.delinquency === 'string' && isUuidString(params.delinquency) ? params.delinquency : null;
    const recoveryRef = typeof params.recovery === 'string' && isUuidString(params.recovery) ? params.recovery : null;
    const creditLossRef = typeof params.creditLoss === 'string' && isUuidString(params.creditLoss) ? params.creditLoss : null;
    const acquisitionVerified = acquisitionRef ? (await db.query(`select id from equipment_acquisition_records where id=$1 and organization_id=$2 limit 1`, [acquisitionRef, context.organizationId])).rows.length > 0 : false;
    const delinquencyVerified = delinquencyRef ? (await db.query(`select id from equipment_financing_delinquency_events where id=$1 and organization_id=$2 limit 1`, [delinquencyRef, context.organizationId])).rows.length > 0 : false;
    const recoveryVerified = recoveryRef ? (await db.query(`select id from equipment_repossession_recovery_events where id=$1 and organization_id=$2 limit 1`, [recoveryRef, context.organizationId])).rows.length > 0 : false;
    const creditLossVerified = creditLossRef ? (await db.query(`select id from equipment_credit_loss_assessments where id=$1 and organization_id=$2 limit 1`, [creditLossRef, context.organizationId])).rows.length > 0 : false;
    return { units: units.rows, acquisitions: acquisitions.rows, schedules: schedules.rows, payments: payments.rows, delinquencies: delinquencies.rows, creditLosses: creditLosses.rows, recoveries: recoveries.rows, acquisitionsTotalCount: parsedAcquisitionsTotal > 0 || acquisitions.rows.length === 0 ? parsedAcquisitionsTotal : undefined, schedulesTotalCount: parsedSchedulesTotal > 0 || schedules.rows.length === 0 ? parsedSchedulesTotal : undefined, delinquenciesTotalCount: parsedDelinquenciesTotal > 0 || delinquencies.rows.length === 0 ? parsedDelinquenciesTotal : undefined, creditLossesTotalCount: parsedCreditLossesTotal > 0 || creditLosses.rows.length === 0 ? parsedCreditLossesTotal : undefined, recoveriesTotalCount: parsedRecoveriesTotal > 0 || recoveries.rows.length === 0 ? parsedRecoveriesTotal : undefined, acquisitionVerified, delinquencyVerified, recoveryVerified, creditLossVerified };
  });

  const paymentBySchedule = new Map(data.payments.map((row) => [row.purchase_schedule_id, row]));
  const portfolio = data.schedules.filter((row) => row.in_house_financing).reduce((summary, row) => {
    const payment = paymentBySchedule.get(row.id);
    const principalPaid = numeric(payment ?? {}, 'principal');
    const financingIncome = numeric(payment ?? {}, 'financing_income');
    const amount = numeric(payment ?? {}, 'amount');
    const financedPrincipal = Math.max(0, Number(row.agreed_equipment_value_cents) - Number(row.initial_payment_cents));
    summary.capitalDeployed += Number(row.total_landed_cost_cents ?? 0);
    summary.saleValue += Number(row.agreed_equipment_value_cents);
    summary.outstandingPrincipal += Math.max(0, financedPrincipal - principalPaid);
    summary.principalRecovered += principalPaid;
    summary.financingIncomeCollected += financingIncome;
    summary.collections += amount;
    summary.schedules += 1;
    return summary;
  }, { capitalDeployed: 0, saleValue: 0, outstandingPrincipal: 0, principalRecovered: 0, financingIncomeCollected: 0, collections: 0, schedules: 0 });
  const latestCreditLossByScope = new Map<string, number>();
  const assessmentTime = (row: { assessment_date?: unknown }) => new Date(String(row.assessment_date ?? 0)).getTime();
  const createdTime = (row: { created_at?: unknown }) => new Date(String(row.created_at ?? 0)).getTime();
  for (const row of [...data.creditLosses].sort((a, b) => assessmentTime(b) - assessmentTime(a) || createdTime(b) - createdTime(a))) {
    const scope = row.purchase_schedule_id ?? 'portfolio';
    if (!latestCreditLossByScope.has(scope)) latestCreditLossByScope.set(scope, Number(row.expected_credit_loss_cents ?? 0));
  }
  const latestCreditLoss = Array.from(latestCreditLossByScope.values()).reduce((sum, value) => sum + value, 0);
  const recoveryCosts = data.recoveries.reduce((sum, row) => sum + Number(row.cost_cents ?? 0), 0);
  const delinquentOpen = data.delinquencies.filter((row) => row.status === 'open' || row.status === 'defaulted').reduce((sum, row) => sum + Number(row.amount_due_cents ?? 0), 0);
  const grossEquipmentSaleContribution = portfolio.saleValue - portfolio.capitalDeployed;
  const linkedAuctionCapital = data.schedules.filter((row) => row.in_house_financing).reduce((sum, row) => sum + Number(row.auction_purchase_price_cents ?? 0), 0);
  const linkedDocumentedMarketValue = data.schedules.filter((row) => row.in_house_financing).reduce((sum, row) => sum + Number(row.fair_market_value_cents ?? 0), 0);
  const financingMix = [
    { name: 'Outstanding principal', value: portfolio.outstandingPrincipal, color: chartColors.financing },
    { name: 'Principal recovered', value: portfolio.principalRecovered, color: chartColors.profit }
  ];
  const acquisitionEconomics = [
    { name: 'Auction price', amount: linkedAuctionCapital, color: chartColors.warning },
    { name: 'Landed capital', amount: portfolio.capitalDeployed, color: chartColors.danger },
    { name: 'Documented market value', amount: linkedDocumentedMarketValue, color: chartColors.revenue },
    { name: 'Contractor selling value', amount: portfolio.saleValue, color: chartColors.equipment },
    { name: 'Gross sale contribution', amount: grossEquipmentSaleContribution, color: chartColors.profit }
  ];

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<Pill tone="amber">Synthetic in-house financing only — counsel/accounting approval required</Pill>}
      title="Equipment Group acquisition and financing portfolio"
      description="Auction acquisition, documented valuation evidence, landed cost, resale margin, in-house financing schedules, principal recovery, financing income, delinquency, expected credit losses, lawful-recovery workflow evidence and ledger postings. Contractor escrow and refundable maintenance reserves are never acquisition capital."
      actions={<Link className={secondaryButtonClass} href="/profitability">Five-year scenario workspace</Link>}
    />
    {data.acquisitionVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Synthetic acquisition record saved at documented landed cost.</p> : null}{data.delinquencyVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Delinquency event recorded.</p> : null}{data.recoveryVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Repossession/recovery event recorded.</p> : null}{data.creditLossVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Credit loss assessment recorded for accounting review.</p> : null}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <MetricCard label="Capital deployed" value={formatCents(portfolio.capitalDeployed)} detail={`${portfolio.schedules} financed schedules; inventory acquisitions shown below`} tone="violet" icon={<Landmark className="h-5 w-5" />} />
      <MetricCard label="Sale value / gross contribution" value={formatCents(portfolio.saleValue)} detail={`Gross contribution before financing income/losses/overhead: ${formatCents(grossEquipmentSaleContribution)}`} tone="green" icon={<ChartSpline className="h-5 w-5" />} />
      <MetricCard label="Principal outstanding / recovered" value={formatCents(portfolio.outstandingPrincipal)} detail={`Recovered ${formatCents(portfolio.principalRecovered)}; principal is capital recovery, not profit`} tone="cyan" icon={<WalletCards className="h-5 w-5" />} />
      <MetricCard label="Financing income collected" value={formatCents(portfolio.financingIncomeCollected)} detail={`Total collections ${formatCents(portfolio.collections)}; unapproved financing terms remain blocked`} tone="blue" icon={<Banknote className="h-5 w-5" />} />
      <MetricCard label="Credit exposure" value={formatCents(latestCreditLoss)} detail={`Open/defaulted delinquency ${formatCents(delinquentOpen)}; recovery costs ${formatCents(recoveryCosts)}`} tone="red" icon={<ShieldAlert className="h-5 w-5" />} />
    </div>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Financing portfolio composition" subtitle="Outstanding principal is capital recovery exposure, never profit"><FinancingMixChart data={financingMix} /></Card>
      <Card title="Linked acquisition and resale economics" subtitle="Actual synthetic rows for in-house financed placements"><EquipmentEconomicsChart data={acquisitionEconomics} /></Card>
    </section>

    <Card title="Interactive capital deployment simulator" subtitle="Synthetic scenario model; it does not purchase equipment, activate financing, alter contracts, or use contractor escrow/reserve funds"><EquipmentCapitalSimulator /></Card>

    <Card title="Record synthetic auction acquisition and documented market valuation">
      <form action={recordEquipmentAcquisitionAction} className="grid gap-3 md:grid-cols-4 xl:grid-cols-6">
        <Field label="Tractor"><select className={inputClass} name="equipmentUnitId">{data.units.map((row) => <option key={row.id} value={row.id}>{row.unit_number} — {row.model_year}</option>)}</select></Field>
        <Field label="Acquisition date"><input className={inputClass} type="date" name="acquisitionDate" required /></Field>
        <Field label="Valuation date"><input className={inputClass} type="date" name="valuationDate" required /></Field>
        <Field label="Auction source"><input className={inputClass} name="auctionSource" required /></Field>
        <Field label="Fair market value cents"><input className={inputClass} type="number" name="fairMarketValueCents" defaultValue="6000000" min="0" required /></Field>
        <Field label="Auction discount %"><input className={inputClass} type="number" step="0.01" name="auctionDiscountPercent" defaultValue="30" min="0" max="100" required /></Field>
        <Field label="Auction purchase cents"><input className={inputClass} type="number" name="auctionPurchasePriceCents" defaultValue="4200000" min="0" required /></Field>
        <Field label="Mileage"><input className={inputClass} type="number" name="mileage" defaultValue="450000" min="0" required /></Field>
        <Field label="Buyer fees cents"><input className={inputClass} type="number" name="auctionBuyerFeesCents" defaultValue="100000" min="0" /></Field>
        <Field label="Transportation cents"><input className={inputClass} type="number" name="transportationCents" defaultValue="50000" min="0" /></Field>
        <Field label="Inspection cents"><input className={inputClass} type="number" name="inspectionCertificationCents" defaultValue="50000" min="0" /></Field>
        <Field label="Reconditioning cents"><input className={inputClass} type="number" name="reconditioningRepairsCents" defaultValue="100000" min="0" /></Field>
        <Field label="Tax/title cents"><input className={inputClass} type="number" name="taxesTitleCents" defaultValue="0" min="0" /></Field>
        <Field label="Holding cents"><input className={inputClass} type="number" name="inventoryHoldingCents" defaultValue="0" min="0" /></Field>
        <Field label="Depreciation cents"><input className={inputClass} type="number" name="depreciationBeforePlacementCents" defaultValue="0" min="0" /></Field>
        <Field label="Comparable equipment"><input className={inputClass} name="comparableEquipmentDescription" defaultValue="Synthetic comparable flatbed tractor" required /></Field>
        <Field label="Condition"><input className={inputClass} name="conditionSummary" defaultValue="Used; inspection and reconditioning required" required /></Field>
        <Field label="Specifications"><input className={inputClass} name="specificationsSummary" defaultValue="Synthetic tractor specifications; verify VIN-level details" required /></Field>
        <Field label="Valuation source"><input className={inputClass} name="valuationSource" defaultValue="Synthetic comparable-market evidence" required /></Field>
        <div className="flex items-end"><button className={buttonClass} type="submit">Record acquisition</button></div>
      </form>
    </Card>

    <Card title="Acquisition and valuation records — internal economics separated from contractor-facing disclosures">
      <DataTable totalCount={data.acquisitionsTotalCount} headers={['Unit', 'Acquisition/status', 'FMV/discount', 'Auction price', 'Landed cost', 'FMV less landed cost', 'Valuation evidence']} rows={data.acquisitions.map((row) => [row.unit_number ?? 'unassigned', `${row.acquisition_date?.toISOString?.().slice(0, 10) ?? String(row.acquisition_date).slice(0, 10)} / ${row.status}`, `${formatCents(row.fair_market_value_cents)} / ${row.auction_discount_percent}%`, formatCents(row.auction_purchase_price_cents), formatCents(row.total_landed_cost_cents), formatCents(Number(row.fair_market_value_cents) - Number(row.total_landed_cost_cents)), `${row.valuation_date}; ${row.valuation_mileage} mi; ${row.condition_summary}; ${row.valuation_source}`])} />
    </Card>

    <Card title="In-house financing schedules, balances and accounting separation">
      <DataTable totalCount={data.schedulesTotalCount} headers={['Contractor/unit', 'Sale price/landed', 'Weekly/term', 'Financing charge/rate-equivalent', 'Principal outstanding', 'Financing income collected', 'Legal/accounting status']} rows={data.schedules.map((row) => {
        const payment = paymentBySchedule.get(row.id);
        const financedPrincipal = Math.max(0, Number(row.agreed_equipment_value_cents) - Number(row.initial_payment_cents));
        const principalPaid = numeric(payment ?? {}, 'principal');
        return [`${row.legal_name} / ${row.unit_number}`, `${formatCents(row.agreed_equipment_value_cents)} / ${formatCents(row.total_landed_cost_cents ?? 0)}`, `${formatCents(row.weekly_payment_cents)} × ${row.term_weeks} weeks${Number(row.deferred_payment_weeks) ? ` after ${row.deferred_payment_weeks} deferred` : ''}`, `${formatCents(row.financing_charge_cents)} / ${(Number(row.effective_annual_rate_equivalent_bps ?? 0) / 100).toFixed(2)}%`, formatCents(Math.max(0, financedPrincipal - principalPaid)), formatCents(numeric(payment ?? {}, 'financing_income')), `${row.in_house_financing ? 'EG in-house synthetic' : 'not EG in-house'} / ${row.financing_disclosure_status}`];
      })} />
      <p className="mt-3 text-xs text-muted">Origination and payment journal entries are posted to Equipment Group synthetic ledgers when schedules are linked to documented acquisitions. Recognition remains subject to final transaction-characterization and accounting approval; financed principal repayment is never profit.</p>
    </Card>

    <div className="grid gap-4 xl:grid-cols-3">
      <Card title="Record delinquency/default/cure">
        <form action={recordEquipmentFinancingDelinquencyAction} className="grid gap-3">
          <select className={inputClass} name="purchaseScheduleId" aria-label="Financing schedule">{data.schedules.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.unit_number}</option>)}</select>
          <select className={inputClass} name="eventType" aria-label="Delinquency event">{['delinquent','cured','default_notice','default','repossession_review','redemption_period','reinstated'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <input className={inputClass} type="date" name="eventDate" required aria-label="Delinquency event date" />
          <input className={inputClass} type="number" name="amountDueCents" min="0" placeholder="Amount due cents" required />
          <input className={inputClass} type="number" name="daysPastDue" min="0" placeholder="Days past due" required />
          <input className={inputClass} type="date" name="cureDeadline" aria-label="Cure deadline" />
          <input className={inputClass} name="notes" placeholder="Synthetic notes" />
          <button className={buttonClass} type="submit">Record event</button>
        </form>
      </Card>
      <Card title="Assess expected credit loss">
        <form action={recordEquipmentCreditLossAssessmentAction} className="grid gap-3">
          <select className={inputClass} name="purchaseScheduleId" aria-label="Credit loss schedule"><option value="">Portfolio-level assessment</option>{data.schedules.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.unit_number}</option>)}</select>
          <input className={inputClass} type="date" name="assessmentDate" required aria-label="Assessment date" />
          <input className={inputClass} type="number" name="outstandingPrincipalCents" min="0" placeholder="Outstanding principal cents" required />
          <input className={inputClass} type="number" name="expectedCreditLossCents" min="0" placeholder="Expected credit loss cents" required />
          <input className={inputClass} type="number" step="0.01" name="probabilityOfDefaultPercent" min="0" max="100" placeholder="Probability of default %" required />
          <input className={inputClass} type="number" step="0.01" name="lossGivenDefaultPercent" min="0" max="100" placeholder="Loss given default %" required />
          <textarea className={inputClass} name="methodology" placeholder="Documented synthetic ECL methodology" required />
          <button className={buttonClass} type="submit">Record assessment</button>
        </form>
      </Card>
      <Card title="Record lawful recovery workflow milestone">
        <form action={recordEquipmentRecoveryAction} className="grid gap-3">
          <select className={inputClass} name="purchaseScheduleId" aria-label="Recovery schedule">{data.schedules.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.unit_number}</option>)}</select>
          <select className={inputClass} name="equipmentAcquisitionRecordId" aria-label="Recovery acquisition"><option value="">No linked acquisition</option>{data.acquisitions.map((row) => <option key={row.id} value={row.id}>{row.unit_number ?? 'unassigned'} — {formatCents(row.total_landed_cost_cents)}</option>)}</select>
          <select className={inputClass} name="eventType" aria-label="Recovery event">{['legal_review','notice','repossession','redemption','inventory_recovery','reconditioning','disposition','deficiency','surplus','closed'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <input className={inputClass} type="date" name="eventDate" required aria-label="Recovery event date" />
          <input className={inputClass} type="number" name="costCents" min="0" defaultValue="0" placeholder="Cost cents" />
          <input className={inputClass} type="number" name="recoveryValueCents" min="0" defaultValue="0" placeholder="Recovery value cents" />
          <input className={inputClass} type="number" name="outstandingBalanceCents" min="0" defaultValue="0" placeholder="Outstanding balance cents" />
          <input className={inputClass} type="number" name="surplusCents" min="0" defaultValue="0" placeholder="Surplus cents" />
          <input className={inputClass} type="number" name="deficiencyCents" min="0" defaultValue="0" placeholder="Deficiency cents" />
          <input className={inputClass} name="notes" placeholder="Synthetic legal-review notes" />
          <button className={buttonClass} type="submit">Record milestone</button>
        </form>
      </Card>
    </div>

    <div className="grid gap-4 xl:grid-cols-3">
      <Card title="Delinquency events"><DataTable totalCount={data.delinquenciesTotalCount} headers={['Contractor/unit', 'Event/status', 'Due/days', 'Cure deadline']} rows={data.delinquencies.map((row) => [`${row.legal_name} / ${row.unit_number}`, `${row.event_type} / ${row.status}`, `${formatCents(row.amount_due_cents)} / ${row.days_past_due} days`, row.cure_deadline?.toISOString?.().slice(0, 10) ?? '—'])} /></Card>
      <Card title="Expected credit loss assessments"><DataTable totalCount={data.creditLossesTotalCount} headers={['Scope', 'Outstanding/ECL', 'PD/LGD', 'Approval']} rows={data.creditLosses.map((row) => [row.legal_name ? `${row.legal_name} / ${row.unit_number}` : 'Portfolio', `${formatCents(row.outstanding_principal_cents)} / ${formatCents(row.expected_credit_loss_cents)}`, `${row.probability_of_default_percent}% / ${row.loss_given_default_percent}%`, row.accounting_approval_status])} /></Card>
      <Card title="Recovery/repossession workflow"><DataTable totalCount={data.recoveriesTotalCount} headers={['Contractor/unit', 'Event/status', 'Cost/recovery', 'Surplus/deficiency']} rows={data.recoveries.map((row) => [`${row.legal_name} / ${row.unit_number}`, `${row.event_type} / ${row.legal_review_status}`, `${formatCents(row.cost_cents)} / ${formatCents(row.recovery_value_cents)}`, `${formatCents(row.surplus_cents)} / ${formatCents(row.deficiency_cents)}`])} /></Card>
    </div>
  </div>;
}
