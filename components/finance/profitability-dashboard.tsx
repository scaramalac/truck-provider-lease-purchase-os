'use client';

import { useMemo, useState, useTransition, type ReactNode } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart,
  Pie, PieChart, Tooltip, XAxis, YAxis
} from 'recharts';
import {
  DEFAULT_FINANCIAL_INPUTS, PROGRAMS, actualVsProjected, ancillaryContribution, breakEvenTrailerCost,
  calculateAllPrograms, fleetMix, inclusiveOptionContractorComparison, mergedInputs, operatingExpenses, roundPercent,
  sensitivitySeries, ancillaryCatalogContribution, type FinancialInputs, type FleetCounts, type ProgramKey
} from '@/lib/finance/engine';
import { projectEquipmentGroupPortfolio } from '@/lib/finance/equipment-group';
import { rowsToCsv, rowsToXlsx, downloadBlob } from '@/lib/finance/exporters';
import type { AncillaryServiceModelInput } from '@/lib/finance/ancillary';
import { saveFinancialScenarioAction } from '@/lib/actions/financial-scenarios';
import { buttonClass, inputClass, MetricCard, secondaryButtonClass } from '@/components/ui/primitives';
import { chartColors } from '@/components/charts/palette';
import { Banknote, BadgeDollarSign, ChartSpline, Landmark, LineChart as LineChartIcon, ShieldCheck, Truck, UsersRound, WalletCards } from 'lucide-react';
import { MeasuredChart } from '@/components/charts/measured-chart';
import { MeasuredResponsiveContainer as ResponsiveContainer } from '@/components/charts/measured-responsive-container';

type ScenarioRow = {
  id: string; name: string; version: number; scenario_type: string; inputs: Partial<FinancialInputs>; fleet_counts: FleetCounts; created_at: string;
};

const programKeys = Object.keys(PROGRAMS) as ProgramKey[];
const colors = [chartColors.revenue, chartColors.profit, chartColors.warning, chartColors.equipment, chartColors.danger, chartColors.financing];

type NumericFinancialInputKey = { [K in keyof FinancialInputs]-?: FinancialInputs[K] extends number ? K : never }[keyof FinancialInputs];

const inputControls: { key: NumericFinancialInputKey; label: string; min: number; max: number; step: number; group: string }[] = [
  { key: 'annual_freight_revenue_per_truck', label: 'Annual freight / truck', min: 300000, max: 750000, step: 5000, group: 'Revenue' },
  { key: 'active_working_week_freight_revenue', label: 'Active week freight', min: 8000, max: 16000, step: 100, group: 'Revenue' },
  { key: 'billable_trailer_rental_weeks', label: 'Billable rental weeks', min: 0, max: 52, step: 1, group: 'Revenue' },
  { key: 'illustrative_annual_fuel_consumption_gallons', label: 'Annual fuel gallons', min: 10000, max: 22000, step: 100, group: 'Revenue' },
  { key: 'dispatch_accounting_eld_monitoring_percent', label: 'Dispatch/accounting %', min: 0, max: 8, step: 0.1, group: 'Operating costs' },
  { key: 'factoring_percent', label: 'Factoring %', min: 0, max: 5, step: 0.05, group: 'Operating costs' },
  { key: 'claims_risk_reserve_percent', label: 'Claims reserve %', min: 0, max: 3, step: 0.05, group: 'Operating costs' },
  { key: 'liability_insurance_weekly', label: 'Liability insurance / week', min: 200, max: 700, step: 5, group: 'Operating costs' },
  { key: 'other_operating_overhead_weekly', label: 'Other overhead / week', min: 0, max: 400, step: 5, group: 'Operating costs' },
  { key: 'estimated_irp_registration_cost_weekly', label: 'IRP cost / week', min: 0, max: 100, step: 1, group: 'Ancillary cost' },
  { key: 'estimated_eld_cost_monthly', label: 'ELD cost / month', min: 0, max: 200, step: 1, group: 'Ancillary cost' },
  { key: 'standard_trailer_ownership_nontire_cost_weekly', label: 'Standard trailer cost / week', min: 0, max: 400, step: 5, group: 'Equipment' },
  { key: 'newer_model_trailer_ownership_nontire_cost_weekly', label: 'Newer trailer cost / week', min: 0, max: 400, step: 5, group: 'Equipment' },
  { key: 'all_inclusive_trailer_ownership_nontire_cost_weekly', label: 'Inclusive trailer cost / week', min: 0, max: 400, step: 5, group: 'Equipment' },
  { key: 'annual_trailer_tire_expense_all_inclusive', label: 'Annual tire expense', min: 0, max: 6000, step: 100, group: 'Equipment' },
  { key: 'equipment_group_enabled', label: 'Enable Equipment Group (0/1)', min: 0, max: 1, step: 1, group: 'Equipment Group acquisition' },
  { key: 'equipment_trucks_purchased_count', label: 'Trucks purchased', min: 0, max: 100, step: 1, group: 'Equipment Group acquisition' },
  { key: 'equipment_trucks_sold_count', label: 'Trucks sold/placed', min: 0, max: 100, step: 1, group: 'Equipment Group acquisition' },
  { key: 'equipment_initial_acquisition_capital', label: 'Initial acquisition capital', min: 0, max: 2000000, step: 5000, group: 'Equipment Group capital' },
  { key: 'equipment_fair_market_value', label: 'Documented market value', min: 30000, max: 90000, step: 500, group: 'Equipment Group acquisition' },
  { key: 'equipment_auction_discount_percent', label: 'Auction discount %', min: 0, max: 50, step: 1, group: 'Equipment Group acquisition' },
  { key: 'equipment_auction_purchase_price', label: 'Actual auction price (0=derive)', min: 0, max: 90000, step: 500, group: 'Equipment Group acquisition' },
  { key: 'equipment_auction_buyer_fees', label: 'Auction buyer fees', min: 0, max: 10000, step: 100, group: 'Equipment Group acquisition' },
  { key: 'equipment_transportation_cost', label: 'Transportation cost', min: 0, max: 10000, step: 100, group: 'Equipment Group acquisition' },
  { key: 'equipment_inspection_certification_cost', label: 'Inspection/certification', min: 0, max: 10000, step: 100, group: 'Equipment Group acquisition' },
  { key: 'equipment_reconditioning_repairs_cost', label: 'Reconditioning/repairs', min: 0, max: 15000, step: 100, group: 'Equipment Group acquisition' },
  { key: 'equipment_taxes_title_cost', label: 'Taxes/title cost', min: 0, max: 10000, step: 100, group: 'Equipment Group acquisition' },
  { key: 'equipment_inventory_holding_cost', label: 'Inventory holding cost', min: 0, max: 10000, step: 100, group: 'Equipment Group acquisition' },
  { key: 'equipment_depreciation_before_placement', label: 'Depreciation before placement', min: 0, max: 10000, step: 100, group: 'Equipment Group acquisition' },
  { key: 'equipment_placement_delay_months', label: 'Placement delay months', min: 0, max: 12, step: 1, group: 'Equipment Group portfolio' },
  { key: 'equipment_monthly_holding_cost_per_truck', label: 'Holding cost / truck / month', min: 0, max: 1000, step: 25, group: 'Equipment Group portfolio' },
  { key: 'equipment_financing_enabled', label: 'Enable in-house financing (0/1)', min: 0, max: 1, step: 1, group: 'Equipment Group financing' },
  { key: 'equipment_financing_down_payment', label: 'Down payment', min: 0, max: 20000, step: 100, group: 'Equipment Group financing' },
  { key: 'equipment_financing_term_months', label: 'Term months (12/18/24/30/36)', min: 12, max: 36, step: 6, group: 'Equipment Group financing' },
  { key: 'equipment_financing_weekly_installment', label: 'Weekly installment', min: 0, max: 1000, step: 0.01, group: 'Equipment Group financing' },
  { key: 'equipment_financing_startup_deferral_weeks', label: 'Startup deferral weeks', min: 0, max: 12, step: 1, group: 'Equipment Group financing' },
  { key: 'equipment_financing_interest_rate_percent', label: 'Unapproved interest-rate input %', min: 0, max: 30, step: 0.1, group: 'Equipment Group financing' },
  { key: 'equipment_financing_residual_payment', label: 'Residual/balloon payment', min: 0, max: 20000, step: 0.01, group: 'Equipment Group financing' },
  { key: 'equipment_financing_early_payoff_month', label: 'Early payoff month (0=none)', min: 0, max: 36, step: 1, group: 'Equipment Group financing' },
  { key: 'equipment_financing_default_rate_percent', label: 'Default-rate stress %', min: 0, max: 30, step: 0.5, group: 'Equipment Group portfolio' },
  { key: 'equipment_financing_credit_loss_percent', label: 'Credit-loss severity within defaults %', min: 0, max: 20, step: 0.5, group: 'Equipment Group portfolio' },
  { key: 'equipment_financing_cost_of_capital_percent', label: 'Cost of capital %', min: 0, max: 20, step: 0.25, group: 'Equipment Group portfolio' },
  { key: 'equipment_financing_repossession_recovery_cost_per_default', label: 'Recovery cost / default', min: 0, max: 20000, step: 250, group: 'Equipment Group portfolio' },
  { key: 'equipment_reinvest_collections_enabled', label: 'Reinvest collections (0/1)', min: 0, max: 1, step: 1, group: 'Equipment Group capital' },
  { key: 'equipment_minimum_liquidity_reserve', label: 'Minimum liquidity reserve', min: 0, max: 500000, step: 5000, group: 'Equipment Group capital' },
  { key: 'equipment_external_funding_available', label: 'External funding available', min: 0, max: 1000000, step: 5000, group: 'Equipment Group capital' },
  { key: 'escrow_interest_expense_annual', label: 'Escrow interest expense / year', min: 0, max: 10000, step: 50, group: 'Separate costs' },
  { key: 'onboarding_recruiting_cost_annual', label: 'Onboarding cost / year', min: 0, max: 15000, step: 100, group: 'Separate costs' },
  { key: 'legal_compliance_cost_annual', label: 'Legal/compliance cost / year', min: 0, max: 25000, step: 100, group: 'Separate costs' },
  { key: 'defaults_uncollectible_cost_annual', label: 'Defaults/uncollectible / year', min: 0, max: 25000, step: 100, group: 'Separate costs' },
  { key: 'ifta_participation_rate_percent', label: 'IFTA participation %', min: 0, max: 100, step: 5, group: 'IFTA' },
  { key: 'ifta_administration_charge_monthly', label: 'IFTA admin charge / month', min: 0, max: 150, step: 5, group: 'IFTA' },
  { key: 'ifta_service_cost_monthly', label: 'IFTA servicing cost / month', min: 0, max: 100, step: 5, group: 'IFTA' },
  { key: 'ifta_annual_registration_administration_fee', label: 'IFTA registration admin fee', min: 0, max: 250, step: 5, group: 'IFTA' },
  { key: 'ifta_replacement_decals_per_year', label: 'Replacement decals / year', min: 0, max: 10, step: 1, group: 'IFTA' },
  { key: 'ifta_government_fee_passthrough_annual', label: 'IFTA government pass-through', min: 0, max: 2000, step: 10, group: 'IFTA' },
  { key: 'tractor_physical_damage_participation_rate_percent', label: 'Tractor PD participation %', min: 0, max: 100, step: 5, group: 'Insurance' },
  { key: 'trailer_physical_damage_participation_rate_percent', label: 'Trailer PD participation %', min: 0, max: 100, step: 5, group: 'Insurance' },
  { key: 'tractor_physical_damage_actual_premium_monthly', label: 'Tractor premium / month', min: 0, max: 800, step: 10, group: 'Insurance' },
  { key: 'trailer_physical_damage_actual_premium_monthly', label: 'Trailer premium / month', min: 0, max: 300, step: 5, group: 'Insurance' },
  { key: 'physical_damage_markup_percent', label: 'Physical damage markup %', min: 0, max: 25, step: 5, group: 'Insurance' },
  { key: 'indiana_liability_insurance_savings_percent', label: 'IN liability savings %', min: 0, max: 40, step: 1, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'indiana_physical_damage_savings_percent', label: 'IN physical damage savings %', min: 0, max: 40, step: 1, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'indiana_other_operating_savings_monthly', label: 'IN other savings / month', min: 0, max: 1000, step: 25, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'indiana_relocation_one_time_cost', label: 'Relocation one-time cost', min: 0, max: 100000, step: 1000, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'indiana_contractor_premium_savings_annual', label: 'Contractor premium savings / year', min: 0, max: 20000, step: 100, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'indiana_registration_licensing_expense_annual', label: 'IN registration/licensing cost / year', min: 0, max: 20000, step: 100, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'indiana_recurring_operating_cost_increase_annual', label: 'IN recurring cost increase / year', min: 0, max: 20000, step: 100, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'indiana_authorized_insurance_compensation_change_annual', label: 'IN insurance compensation change / year', min: 0, max: 20000, step: 100, group: 'Indiana relocation — NOT USED (Illinois permanent)' },
  { key: 'target_operating_profit_margin_percent', label: 'Target margin %', min: 5, max: 25, step: 0.5, group: 'Targets' },
  { key: 'dso_weeks', label: 'DSO weeks', min: 0, max: 12, step: 0.5, group: 'Working capital' },
  { key: 'settlement_float_weeks', label: 'Settlement float weeks', min: 0, max: 6, step: 0.5, group: 'Working capital' },
  { key: 'claims_reserve_weeks', label: 'Claims reserve weeks', min: 0, max: 20, step: 1, group: 'Working capital' }
];

function money(value: number) {
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function money2(value: number) {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function ChartGroup({ title, detail, defaultOpen = false, children }: { title: string; detail: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return <section className="premium-panel overflow-hidden rounded-2xl">
    <button type="button" aria-expanded={open} onClick={() => setOpen((current) => !current)} className="flex w-full items-center justify-between gap-4 p-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600">
      <span><span className="block text-base font-bold tracking-tight">{title}</span><span className="mt-1 block text-xs text-muted">{detail}. {open ? 'Charts are mounted.' : 'Expand to render charts on demand.'}</span></span>
      <span className="rounded-full border border-border bg-panel px-3 py-1 text-xs font-bold text-muted">{open ? 'Collapse' : 'Expand'}</span>
    </button>
    {open ? <div className="grid gap-5 border-t border-border p-5 xl:grid-cols-2">{children}</div> : null}
  </section>;
}

function ChartCard({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return <section className="min-w-0 premium-panel rounded-2xl p-4"><h3 className="text-sm font-semibold">{title}</h3>{note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}<MeasuredChart className="mt-3 h-64 w-full min-w-0 overflow-hidden">{children}</MeasuredChart></section>;
}

function WaterfallChart({ data }: { data: { name: string; base: number; value: number; fill: string }[] }) {
  return <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-25} textAnchor="end" height={70} /><YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} /><Tooltip formatter={(value) => money(Number(value))} /><Bar dataKey="base" stackId="waterfall" fill="transparent" /><Bar dataKey="value" stackId="waterfall">{data.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}</Bar></BarChart></ResponsiveContainer>;
}

export function ProfitabilityDashboard({ scenarios: initialScenarios, catalogServices }: { scenarios: ScenarioRow[]; catalogServices: AncillaryServiceModelInput[] }) {
  const [scenarios, setScenarios] = useState(initialScenarios);
  const [inputs, setInputs] = useState<FinancialInputs>({ ...DEFAULT_FINANCIAL_INPUTS, ancillary_service_catalog: catalogServices });
  const [fleetCounts, setFleetCounts] = useState<FleetCounts>({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 });
  const [scenarioName, setScenarioName] = useState('Base synthetic scenario');
  const [scenarioType, setScenarioType] = useState<'base' | 'conservative' | 'optimistic' | 'stress' | 'custom'>('base');
  const [compareScenarioId, setCompareScenarioId] = useState('');
  const [actualAnnualProfit, setActualAnnualProfit] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [pending, startTransition] = useTransition();

  const programs = useMemo(() => calculateAllPrograms(inputs), [inputs]);
  const fleet = useMemo(() => fleetMix(fleetCounts, inputs), [fleetCounts, inputs]);
  const ancillary = useMemo(() => ancillaryContribution(inputs), [inputs]);
  const catalogPortfolio = useMemo(() => ancillaryCatalogContribution(inputs, 1), [inputs]);
  const inclusiveComparison = useMemo(() => inclusiveOptionContractorComparison(inputs), [inputs]);
  const comparisonScenario = scenarios.find((scenario) => scenario.id === compareScenarioId);
  const comparisonFleet = useMemo(() => comparisonScenario ? fleetMix(comparisonScenario.fleet_counts, mergedInputs(comparisonScenario.inputs)) : null, [comparisonScenario]);
  const actualComparison = useMemo(() => actualVsProjected(fleet.annualProfitBeforeSeparatelyModeledCosts, actualAnnualProfit ? Number(actualAnnualProfit) : null), [fleet, actualAnnualProfit]);

  const perProgramData = programKeys.map((key) => ({ key, program: PROGRAMS[key].label.replace('77% ', '').replace('70% ', ''), annual: programs[key].profitAfterSeparatelyModeledCostsAnnual, monthly: programs[key].profitAfterSeparatelyModeledCostsMonthly, carrier: programs[key].carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual, equipment: programs[key].equipmentLessorNetIndependentScenarioAnnual, contractor: programs[key].contractorModeledNetBeforeOtherDeductionsAndTaxAnnual, margin: programs[key].freightMarginPercentBeforeSeparate, consolidatedMargin: programs[key].consolidatedMarginPercentBeforeSeparate }));
  const monthlyAnnualData = programKeys.map((key) => ({ name: PROGRAMS[key].label, monthly: programs[key].profitAfterSeparatelyModeledCostsMonthly, annual: programs[key].profitAfterSeparatelyModeledCostsAnnual }));
  const marginData = perProgramData.map((row) => ({ name: row.program, freight: row.margin, consolidated: row.consolidatedMargin }));
  const fleetMixData = programKeys.map((key) => ({ name: PROGRAMS[key].label, trucks: fleetCounts[key], contribution: programs[key].profitBeforeSeparatelyModeledCostsAnnual * fleetCounts[key], equipment: programs[key].equipmentLessorNetIndependentScenarioAnnual * fleetCounts[key] }));
  const contractorData = programKeys.map((key) => ({ name: PROGRAMS[key].label, annual: programs[key].contractorModeledNetBeforeOtherDeductionsAndTaxAnnual, weekly: programs[key].contractorModeledNetWeeklyBeforeOtherDeductionsAndTax }));
  const expenseData = [
    { name: 'Dispatch/accounting', value: inputs.annual_freight_revenue_per_truck * inputs.dispatch_accounting_eld_monitoring_percent / 100 },
    { name: 'Factoring', value: inputs.annual_freight_revenue_per_truck * inputs.factoring_percent / 100 },
    { name: 'Claims reserve', value: inputs.annual_freight_revenue_per_truck * inputs.claims_risk_reserve_percent / 100 },
    { name: 'Liability insurance', value: inputs.liability_insurance_weekly * 52 },
    { name: 'Other overhead', value: inputs.other_operating_overhead_weekly * 52 }
  ];
  const ancillaryData = [
    { name: 'IRP', gross: ancillary.irpGross, cost: ancillary.irpCost, net: ancillary.irpNet },
    { name: 'ELD', gross: ancillary.eldGross, cost: ancillary.eldCost, net: ancillary.eldNet },
    { name: 'Fuel admin', gross: ancillary.fuelGross, cost: ancillary.fuelCost, net: ancillary.fuelNet },
    { name: 'IFTA admin', gross: ancillary.iftaGross, cost: ancillary.iftaCost, net: ancillary.iftaNet },
    { name: 'Physical damage', gross: ancillary.physicalDamageInsuranceGross, cost: ancillary.physicalDamageInsuranceCost, net: ancillary.physicalDamageInsuranceNet },
    { name: 'Catalog services', gross: programs.standard_rental.ancillaryCatalog.commercialRevenueAnnual, cost: programs.standard_rental.ancillaryCatalog.commercialRevenueAnnual - programs.standard_rental.ancillaryCatalog.totalNetAnnual, net: programs.standard_rental.ancillaryCatalog.totalNetAnnual }
  ];
  const relocation = programs.standard_rental.indianaRelocationComparison;
  const waterfall = useMemo(() => {
    const share = programs.standard_rental.economicShareRevenue;
    const ancillaryNet = programs.standard_rental.ancillary.net;
    const rental = programs.standard_rental.trailerRentalRevenue;
    const opExp = programs.standard_rental.carrierOperatingExpensesBeforeTrailerAndAncillary;
    const ownership = programs.standard_rental.trailerOwnershipNontireCost;
    let running = 0;
    const rows: { name: string; base: number; value: number; fill: string }[] = [
      { name: 'Economic share', amount: share, fill: chartColors.revenue },
      { name: 'Ancillary net', amount: ancillaryNet, fill: chartColors.profit },
      { name: 'Trailer rent', amount: rental, fill: chartColors.financing },
      { name: 'Operating expenses', amount: -opExp, fill: chartColors.danger },
      { name: 'Trailer ownership', amount: -ownership, fill: chartColors.warning }
    ].map((row) => {
      const start = row.amount >= 0 ? running : running + row.amount;
      running += row.amount;
      return { name: row.name, base: start, value: Math.abs(row.amount), fill: row.fill };
    });
    rows.push({ name: 'Profit', base: 0, value: Math.max(0, running), fill: chartColors.equipment });
    return rows;
  }, [programs]);
  const freightSensitivity = sensitivitySeries('standard_rental', 'annual_freight_revenue_per_truck', [350000, 400000, 450000, 500000, 550000, 600000, 650000], inputs);
  const trailerSensitivity = sensitivitySeries('standard_rental', 'standard_trailer_ownership_nontire_cost_weekly', [100, 150, 200, 250, 300, 350], inputs);
  const tireSensitivity = sensitivitySeries('all_inclusive', 'annual_trailer_tire_expense_all_inclusive', [0, 1000, 2000, 3000, 4000, 5000], inputs);
  const utilizationSensitivity = sensitivitySeries('standard_rental', 'billable_trailer_rental_weeks', [0, 13, 26, 39, 52], inputs);
  const retentionSensitivity = [20, 21, 22, 23, 24, 25, 26].map((retention) => ({ retention, profit: Math.round((inputs.annual_freight_revenue_per_truck * retention / 100 + ancillary.net - operatingExpenses(inputs)) * 100) / 100 }));
  const savingsData = programKeys.map((key) => ({ name: PROGRAMS[key].label, required: programs[key].carrierOnlyRequiredExpenseReductionToTarget, gap: programs[key].carrierOnlyProfitGapTo15PercentTarget }));
  const breakEvenData = programKeys.filter((key) => breakEvenTrailerCost(key, inputs) !== null).map((key) => ({ name: PROGRAMS[key].label, breakEven: breakEvenTrailerCost(key, inputs), actual: key === 'standard_rental' ? inputs.standard_trailer_ownership_nontire_cost_weekly : key === 'newer_rental' ? inputs.newer_model_trailer_ownership_nontire_cost_weekly : inputs.all_inclusive_trailer_ownership_nontire_cost_weekly }));
  const escrowProjection = [0, 1, 2, 3, 4, 5].map((year) => ({ year, annual: inputs.escrow_interest_expense_annual, cumulative: inputs.escrow_interest_expense_annual * year }));
  const growthData = [5, 10, 25, 50, 100].map((trucks) => {
    const scale = fleet.totalTrucks ? trucks / fleet.totalTrucks : trucks / 15;
    const scaledCounts = Object.fromEntries(programKeys.map((key) => [key, Math.round(fleetCounts[key] * scale)])) as FleetCounts;
    const result = fleetMix(scaledCounts, inputs);
    return { trucks, profit: result.annualProfitBeforeSeparatelyModeledCosts, workingCapital: result.workingCapitalRequirement, revenue: result.annualFreightRevenue };
  });
  const cashFlowData = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const workingCapitalInvestment = fleet.workingCapitalRequirement / 6;
    const operatingCash = fleet.monthlyOperatingCashFlowBeforeWorkingCapital;
    return { month, operatingCash, workingCapitalInvestment: month <= 6 ? -workingCapitalInvestment : 0, net: operatingCash - (month <= 6 ? workingCapitalInvestment : 0) };
  });
  const heatmapFreight = [400000, 450000, 500000, 550000, 600000];
  const heatmapTrailerCost = [150, 175, 200, 225, 250];
  const heatmap = heatmapFreight.map((freight) => ({
    freight,
    values: heatmapTrailerCost.map((cost) => calculateAllPrograms({ ...inputs, annual_freight_revenue_per_truck: freight, standard_trailer_ownership_nontire_cost_weekly: cost }).standard_rental.freightMarginPercentBeforeSeparate)
  }));
  const equipmentPortfolio = fleet.equipmentGroupPortfolio;
  const equipmentGroup = equipmentPortfolio.enabled && 'acquisition' in equipmentPortfolio ? equipmentPortfolio : null;
  const equipmentAcquisitionData = equipmentGroup ? [
    { name: 'Per-truck economics', auction: equipmentGroup.acquisition.auctionPurchasePrice, documentedBasis: equipmentGroup.acquisition.documentedAcquisitionCostBasis, fixedMarkup: equipmentGroup.acquisition.fixedProgramMarkupAmount, landed: equipmentGroup.acquisition.totalLandedAcquisitionCostPerTruck, market: equipmentGroup.acquisition.fairMarketValue, selling: equipmentGroup.acquisition.contractorSellingPrice, grossProfit: equipmentGroup.acquisition.grossEquipmentSaleProfitPerTruck }
  ] : [];
  const equipmentMonthlyData = equipmentGroup ? equipmentGroup.monthly.map((row) => ({
    month: Number(row.month), collections: Number(row.installmentCollections), outstandingPrincipal: Number(row.outstandingPrincipal), financingIncome: Number(row.financingIncomeCollected), financingIncomeAccrued: Number(row.financingIncomeAccrued), principalRecovered: Number(row.principalRecovered), saleProfit: Number(row.saleProfitRecognizedOnPlacement), netProfit: Number(row.netOperatingProfit), activeTrucks: Number(row.activeFinancedTrucks), availableCapital: Number(row.availableCapital), accountsReceivable: Number(row.accountsReceivable), expectedCreditLosses: Number(row.expectedCreditLosses), recoveryCosts: Number(row.repossessionRecoveryCosts), costOfCapital: Number(row.costOfCapital), operatingCashFlow: Number(row.operatingCashFlow), inventoryUnits: Number(row.inventoryUnits), beginningReceivables: Number(row.beginningReceivables), newFinancingOriginations: Number(row.newFinancingOriginations), cashSaleCollections: Number(row.cashSaleCollections), downPaymentsCollected: Number(row.downPaymentsCollected), recoveryProceeds: Number(row.recoveryProceeds), uncollectedAccruedInterest: Number(row.uncollectedAccruedInterest), endingReceivables: Number(row.endingReceivables), delinquentReceivables: Number(row.delinquentReceivables)
  })) : [];
  const capitalRecoveryData = equipmentMonthlyData.map((row, index) => ({
    ...row,
    cumulativePrincipalRecovered: equipmentMonthlyData.slice(0, index + 1).reduce((sum, entry) => sum + entry.principalRecovered, 0),
    capitalDeployed: equipmentGroup?.capitalDeployed ?? 0
  }));
  const equipmentDefaultSensitivity = equipmentGroup ? [0, 2, 5, 10, 15].map((rate) => {
    const projection = projectEquipmentGroupPortfolio({ ...inputs, equipment_financing_default_rate_percent: rate });
    return { rate, netProfit: projection.enabled && 'netOperatingProfit' in projection ? projection.netOperatingProfit : 0, outstandingPrincipal: projection.enabled && 'outstandingPrincipal' in projection ? projection.outstandingPrincipal : 0 };
  }) : [];
  const equipmentRepairSensitivity = equipmentGroup ? [0, 1000, 3000, 5000, 10000].map((cost) => {
    const projection = projectEquipmentGroupPortfolio({ ...inputs, equipment_reconditioning_repairs_cost: cost });
    return { cost, saleProfit: projection.enabled && 'equipmentSaleProfitRecognized' in projection ? projection.equipmentSaleProfitRecognized : 0, netProfit: projection.enabled && 'netOperatingProfit' in projection ? projection.netOperatingProfit : 0 };
  }) : [];
  const equipmentCombinedData = [
    { name: 'Truck Provider carrier-only', profit: fleet.annualCarrierOperatingProfitAfterIncrementalExpenses },
    { name: 'Trailer/legacy equipment lessor', profit: fleet.annualEquipmentLessorNetIndependentScenario },
    { name: 'Equipment Group year one', profit: fleet.equipmentGroupYearOneNetOperatingProfit },
    { name: 'Combined contribution', profit: fleet.annualCombinedEconomicContributionBeforeEntityAllocation }
  ];
  const assumptionGroups = Array.from(new Set(inputControls.map((control) => control.group))).map((group) => ({ group, controls: inputControls.filter((control) => control.group === group) }));
  const targetMargin = inputs.target_operating_profit_margin_percent;
  const modeledMargin = fleet.carrierOnlyFreightMarginPercent;
  const targetProgress = targetMargin > 0 ? Math.max(0, Math.min(100, modeledMargin / targetMargin * 100)) : 0;

  const formatIrr = (value: number | null | undefined) => value === null || value === undefined ? 'n/a' : `${value}%`;

  const stressInputs: Array<[string, FinancialInputs]> = [
    ['Base case', inputs],
    ['Lower auction discount', { ...inputs, equipment_auction_discount_percent: Math.max(0, inputs.equipment_auction_discount_percent - 10) }],
    ['Higher reconditioning', { ...inputs, equipment_reconditioning_repairs_cost: inputs.equipment_reconditioning_repairs_cost + 5000 }],
    ['Delayed placement', { ...inputs, equipment_placement_delay_months: inputs.equipment_placement_delay_months + 5 }],
    ['Early exits / shorter term', { ...inputs, equipment_financing_term_months: 12, equipment_financing_weekly_installment: inputs.equipment_financing_weekly_installment * 2 }],
    ['Elevated defaults', { ...inputs, equipment_financing_default_rate_percent: Math.min(30, inputs.equipment_financing_default_rate_percent + 10), equipment_financing_credit_loss_percent: Math.min(20, inputs.equipment_financing_credit_loss_percent + 5) }],
    ['Reduced equipment values', { ...inputs, equipment_fair_market_value: inputs.equipment_fair_market_value * 0.9, equipment_auction_purchase_price: (inputs.equipment_auction_purchase_price > 0 ? inputs.equipment_auction_purchase_price : inputs.equipment_fair_market_value * (1 - inputs.equipment_auction_discount_percent / 100)) * 0.9 }],
    ['Financing liquidity shortage', { ...inputs, equipment_reinvest_collections_enabled: 0, equipment_minimum_liquidity_reserve: inputs.equipment_minimum_liquidity_reserve + 250000 }]
  ];
  const equipmentStressScenarios = equipmentGroup ? stressInputs.map(([name, scenarioInputs]) => {
    const projection = projectEquipmentGroupPortfolio(scenarioInputs);
    const enabled = projection.enabled && 'netOperatingProfit' in projection ? projection : null;
    return {
      name,
      saleProfit: enabled?.equipmentSaleProfitRecognized ?? 0,
      financingIncome: enabled?.financingIncomeCollected ?? 0,
      creditLosses: enabled?.expectedCreditLosses ?? 0,
      recoveryAndCapitalCosts: (enabled?.repossessionRecoveryCosts ?? 0) + (enabled?.costOfCapital ?? 0),
      netProfit: enabled?.netOperatingProfit ?? 0,
      cashFlow: enabled?.cashFlow ?? 0,
      availableCapital: enabled?.availableCapitalForAdditionalPurchases ?? 0,
      capitalRecoveryMonths: enabled?.capitalRecoveryPeriodMonths ?? 'not reached',
      irr: enabled?.internalRateOfReturnPercent ?? null,
      reinvestedUnits: enabled?.fleetGrowthFundedThroughReinvestedCollectionsUnits ?? 0
    };
  }) : [];

  function updateInput(key: NumericFinancialInputKey, value: number) {
    setInputs((current) => ({ ...current, [key]: value }));
  }

  function updateEquipmentEvidence(key: 'comparableEquipmentDescription' | 'mileage' | 'condition' | 'specifications' | 'valuationDate' | 'source', value: string | number) {
    setInputs((current) => ({
      ...current,
      equipment_group_valuation_evidence: {
        comparableEquipmentDescription: '', mileage: 0, condition: '', specifications: '', valuationDate: '', source: '',
        ...(current.equipment_group_valuation_evidence ?? {}),
        [key]: value
      }
    }));
  }

  function updateCatalogService(key: string, patch: Partial<AncillaryServiceModelInput>) {
    setInputs((current) => ({
      ...current,
      ancillary_service_catalog: (current.ancillary_service_catalog ?? []).map((service) => service.key === key ? { ...service, ...patch } : service)
    }));
  }

  function loadScenario(id: string) {
    const scenario = scenarios.find((row) => row.id === id);
    if (!scenario) return;
    setInputs({ ...mergedInputs(scenario.inputs), ancillary_service_catalog: scenario.inputs.ancillary_service_catalog ?? catalogServices });
    setFleetCounts(scenario.fleet_counts);
    setScenarioName(scenario.name);
    setScenarioType(scenario.scenario_type as typeof scenarioType);
  }

  function exportRows() {
    return [
      ['Synthetic profitability scenario', scenarioName],
      ['Generated control', 'Modeling only; not actual performance, legal approval, accounting advice, or contractual terms'],
      [],
      ['Program', 'Annual profit before separately modeled costs', 'Annual profit after incremental expenses', 'Monthly profit after incremental expenses', 'Carrier-only annual', 'Equipment-lessor annual', 'Freight margin %', 'Consolidated margin %', 'Contractor annual before deductions/tax'],
      ...programKeys.map((key) => [PROGRAMS[key].label, programs[key].profitBeforeSeparatelyModeledCostsAnnual, programs[key].profitAfterSeparatelyModeledCostsAnnual, programs[key].profitAfterSeparatelyModeledCostsMonthly, programs[key].carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual, programs[key].equipmentLessorNetIndependentScenarioAnnual, programs[key].freightMarginPercentBeforeSeparate, programs[key].consolidatedMarginPercentBeforeSeparate, programs[key].contractorModeledNetBeforeOtherDeductionsAndTaxAnnual]),
      [],
      ['Fleet trucks', fleet.totalTrucks],
      ['Annual freight revenue', fleet.annualFreightRevenue],
      ['Recurring carrier/equipment contribution after incremental expenses excluding Equipment Group', fleet.annualRecurringCarrierEquipmentContributionAfterIncrementalExpenses],
      ['First-year combined economic contribution including Equipment Group one-time sale economics', fleet.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale],
      ['Carrier contribution before incremental expenses', fleet.annualCarrierContributionBeforeIncrementalExpenses],
      ['Carrier operating profit after incremental expenses', fleet.annualCarrierOperatingProfitAfterIncrementalExpenses],
      ['Independent equipment lessor net', fleet.annualEquipmentLessorNetIndependentScenario],
      ['Working capital requirement', fleet.workingCapitalRequirement],
      ['IFTA commercial administration net fleet', fleet.supplementalIftaCommercialNetAnnual],
      ['Supplemental insurance net fleet', fleet.supplementalPhysicalDamageInsuranceNetAnnual],
      ['Government pass-through excluded from carrier revenue', ancillary.iftaGovernmentPassThroughExcludedFromCarrierRevenue],
      ['Indiana modeled fleet savings annual (not used)', fleet.indianaModeledFleetSavingsAnnual],
      ['Indiana first-year fleet profit impact (not used)', fleet.indianaFirstYearFleetProfitImpact],
      ['Indiana subsequent-year fleet profit impact (not used)', fleet.indianaSubsequentYearFleetProfitImpact],
      ['Indiana contractor premium savings excluded from carrier profit (not used)', fleet.indianaRelocationComparison.contractorPremiumSavingsAnnual],
      ['Indiana relocation break-even months', fleet.indianaRelocationComparison.relocationBreakEvenMonths ?? 'not applicable — not used'],
      ['Equipment Group enabled', inputs.equipment_group_enabled],
      ['Equipment Group trucks purchased', equipmentGroup?.acquisition.trucksPurchased ?? 0],
      ['Equipment Group selling value', equipmentGroup?.acquisition.totalSellingValue ?? 0],
      ['Equipment Group landed capital deployed initial regression', equipmentGroup?.acquisition.capitalDeployedForPurchases ?? 0],
      ['Equipment Group gross sale contribution before losses/overhead', equipmentGroup?.acquisition.grossEquipmentSaleContributionBeforeExpenses ?? 0],
      ['Equipment Group financed balance per truck', equipmentGroup?.financing.financedBalance ?? 0],
      ['Equipment Group total financing charges per truck', equipmentGroup?.financing.totalFinancingCharges ?? 0],
      ['Equipment Group effective annual rate-equivalent percent', equipmentGroup?.financing.effectiveAnnualRateEquivalentPercent ?? 0],
      ['Equipment Group principal recovered 60 months', equipmentGroup?.principalRecovered ?? 0],
      ['Equipment Group financing income collected 60 months', equipmentGroup?.financingIncomeCollected ?? 0],
      ['Equipment Group expected credit losses 60 months', equipmentGroup?.expectedCreditLosses ?? 0],
      ['Equipment Group net operating profit 60 months', equipmentGroup?.netOperatingProfit ?? 0],
      ['Equipment Group available capital', equipmentGroup?.availableCapitalForAdditionalPurchases ?? 0],
      ['Equipment Group financing control', equipmentGroup?.financing.legalControl ?? 'disabled'],
      ['Equipment Group initial acquisition capital', equipmentGroup?.initialAcquisitionCapital ?? 0],
      ['Equipment Group capital deployed including rolling reinvestment', equipmentGroup?.capitalDeployed ?? 0],
      ['Equipment Group ending inventory units', equipmentGroup?.equipmentInventoryUnits ?? 0],
      ['Equipment Group accounts receivable', equipmentGroup?.accountsReceivable ?? 0],
      ['Equipment Group modeled delinquency', equipmentGroup?.delinquencyModeledAmount ?? 0],
      ['Equipment Group repossession/recovery costs', equipmentGroup?.repossessionRecoveryCosts ?? 0],
      ['Equipment Group cost of capital', equipmentGroup?.costOfCapital ?? 0],
      ['Equipment Group capital recovery period months', equipmentGroup?.capitalRecoveryPeriodMonths ?? 'not reached'],
      ['Equipment Group return on invested capital percent', equipmentGroup?.returnOnInvestedCapitalPercent ?? 0],
      ['Equipment Group net present value', equipmentGroup?.netPresentValue ?? 0],
      ['Equipment Group internal rate of return percent', equipmentGroup?.internalRateOfReturnPercent ?? 'n/a'],
      ['Equipment Group actual cash collections', equipmentGroup?.actualCashCollections ?? 0],
      ['Equipment Group principal recovery', equipmentGroup?.principalRecovered ?? 0],
      ['Equipment Group accrued financing income', equipmentGroup?.financingIncomeAccrued ?? 0],
      ['Equipment Group ending receivables', equipmentGroup?.endingReceivables ?? 0],
      ['Equipment Group remaining inventory value', equipmentGroup?.remainingInventoryValue ?? 0],
      ['Equipment Group terminal portfolio value', equipmentGroup?.terminalPortfolioValue ?? 0],
      ['Equipment Group gross return on acquisition cost percent', equipmentGroup?.grossReturnOnAcquisitionCostPercent ?? 0],
      ['Equipment Group external funding used', equipmentGroup?.externalFundingUsed ?? 0],
      [],
      ['Equipment Group stress scenarios'],
      ['Scenario', 'Sale profit', 'Financing income', 'Credit losses', 'Recovery and capital costs', 'Net profit', 'Cash flow', 'Available capital', 'Capital recovery months', 'IRR percent', 'Reinvested units'],
      ...equipmentStressScenarios.map((row) => [row.name, row.saleProfit, row.financingIncome, row.creditLosses, row.recoveryAndCapitalCosts, row.netProfit, row.cashFlow, row.availableCapital, row.capitalRecoveryMonths, row.irr, row.reinvestedUnits]),
      [],
      ['Equipment Group 60-month portfolio projection'],
      ['Month', 'Beginning receivables', 'New financing originations', 'Installment collections', 'Cash sale collections', 'Down payments collected', 'Principal recovered', 'Financing income accrued', 'Financing income collected', 'Recovery proceeds', 'Sale profit recognized', 'Net operating profit', 'Operating cash flow', 'Outstanding principal', 'Uncollected accrued interest', 'Ending receivables', 'Delinquent receivables', 'Expected credit losses', 'Available capital', 'Active financed trucks', 'Inventory units'],
      ...equipmentMonthlyData.map((row) => [row.month, row.beginningReceivables, row.newFinancingOriginations, row.collections, row.cashSaleCollections, row.downPaymentsCollected, row.principalRecovered, Number(row.financingIncomeAccrued ?? 0), row.financingIncome, row.recoveryProceeds, row.saleProfit, row.netProfit, row.operatingCashFlow, row.outstandingPrincipal, row.uncollectedAccruedInterest, row.endingReceivables, row.delinquentReceivables, row.expectedCreditLosses, row.availableCapital, row.activeTrucks, row.inventoryUnits]),
      [],
      ['Ancillary catalog commercial revenue fleet', fleet.ancillaryCatalogCommercialRevenueAnnual],
      ['Ancillary catalog carrier net fleet', fleet.ancillaryCatalogCarrierNetAnnual],
      ['Ancillary catalog equipment-owner net fleet', fleet.ancillaryCatalogEquipmentOwnerNetAnnual],
      ['Ancillary catalog other-entity net fleet', fleet.ancillaryCatalogOtherEntityNetAnnual],
      ['Ancillary catalog approved net fleet', fleet.ancillaryCatalogApprovedNetAnnual],
      ['Ancillary catalog legally unapproved net opportunity fleet', fleet.ancillaryCatalogUnapprovedNetAnnual],
      ['Ancillary catalog contractor cost fleet', fleet.ancillaryCatalogContractorCostAnnual]
    ];
  }

  async function exportCsv() {
    downloadBlob(new Blob([rowsToCsv(exportRows())], { type: 'text/csv' }), 'synthetic-profitability.csv');
  }

  async function exportXlsx() {
    downloadBlob(await rowsToXlsx(exportRows()), 'synthetic-profitability.xlsx');
  }

  async function exportPdf() {
    const response = await fetch('/api/finance/profitability-pdf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ inputs, fleetCounts, scenarioName }) });
    if (!response.ok) throw new Error('PDF export failed');
    downloadBlob(await response.blob(), 'synthetic-profitability.pdf');
  }

  return <div className="space-y-6">
    <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm text-foreground"><strong>Synthetic modeling only.</strong> Contractual percentages and fixed charges remain the approved configuration. Editable assumptions affect analysis only and do not modify executed or proposed agreements. Independent equipment-lessor profit is separately identified and never classified as carrier income.</div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Fleet trucks" value={fleet.totalTrucks} detail="Scenario fleet mix; not actual operating fleet" tone="blue" icon={<Truck className="h-5 w-5" />} />
      <MetricCard label="Recurring carrier/equipment contribution" value={money(fleet.annualRecurringCarrierEquipmentContributionAfterIncrementalExpenses)} detail="After incremental expenses; excludes EG one-time sale margin" tone="green" icon={<ChartSpline className="h-5 w-5" />} />
      <MetricCard label="First-year combined incl. EG one-time sale" value={money(fleet.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale)} detail="Mixed-period management economics; not recurring run-rate or approved GAAP profit" tone="violet" icon={<LineChartIcon className="h-5 w-5" />} />
      <MetricCard label="Carrier operating profit after expenses" value={money(fleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario)} detail={`${fleet.carrierOnlyFreightMarginPercent}% modeled freight margin`} tone="blue" icon={<BadgeDollarSign className="h-5 w-5" />} />
      <MetricCard label="Working capital requirement" value={money(fleet.workingCapitalRequirement)} detail="Scenario liquidity need before working-capital recovery" tone="amber" icon={<WalletCards className="h-5 w-5" />} />
      <MetricCard label="Supplemental IFTA/insurance net" value={money(fleet.supplementalCombinedNetAnnual)} detail="Commercial administration only; government pass-throughs excluded" tone="cyan" icon={<ShieldCheck className="h-5 w-5" />} />
      <MetricCard label="Catalog net contribution" value={money(fleet.ancillaryCatalogNetAnnual)} detail={`Approved ${money(fleet.ancillaryCatalogApprovedNetAnnual)}; unapproved opportunity ${money(fleet.ancillaryCatalogUnapprovedNetAnnual)}`} tone="green" icon={<UsersRound className="h-5 w-5" />} />
      <MetricCard label="Indiana first-year impact (not used)" value={money(fleet.indianaFirstYearFleetProfitImpact)} detail={`Subsequent years ${money(fleet.indianaSubsequentYearFleetProfitImpact)}; contractor savings are not carrier profit`} tone="amber" icon={<Banknote className="h-5 w-5" />} />
      <MetricCard label="Equipment sale contribution" value={money(equipmentGroup?.acquisition.grossEquipmentSaleContributionBeforeExpenses ?? 0)} detail={`${equipmentGroup?.acquisition.trucksSold ?? 0} sold/placed; one-time margin, not recurring revenue`} tone="violet" icon={<Landmark className="h-5 w-5" />} />
      <MetricCard label="EG financing income / principal recovered" value={money(equipmentGroup?.financingIncomeCollected ?? 0)} detail={`Principal recovered ${money(equipmentGroup?.principalRecovered ?? 0)}; principal is never profit`} tone="cyan" icon={<WalletCards className="h-5 w-5" />} />
      <MetricCard label="EG available capital / 5-year growth" value={money(equipmentGroup?.availableCapitalForAdditionalPurchases ?? 0)} detail={`${equipmentGroup?.fleetGrowthFundedThroughReinvestedCollectionsUnits ?? 0} reinvested units; reserves/escrow prohibited`} tone="violet" icon={<Landmark className="h-5 w-5" />} />
    </div>

    <section className="premium-panel overflow-hidden rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><div className="text-xs font-semibold uppercase tracking-[.1em] text-muted">15% carrier operating-margin target</div><div className="mt-2 text-3xl font-bold tracking-tight">{targetMargin}% <span className="text-base font-medium text-muted">target</span></div></div>
        <div className="text-right"><div className="text-sm font-semibold text-muted">modeled scenario margin — not actual results</div><div className={modeledMargin >= targetMargin ? 'text-2xl font-bold text-success' : 'text-2xl font-bold text-warning'}>{modeledMargin.toFixed(2)}%</div></div>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-panel" role="img" aria-label={`Modeled margin ${modeledMargin.toFixed(2)} percent compared with ${targetMargin} percent target`}><div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 transition-all" style={{ width: `${targetProgress}%` }} /></div>
      <p className="mt-3 text-xs leading-5 text-muted">This is a real-time synthetic scenario comparison only. It is not verified carrier operating performance and does not include unapproved revenue streams.</p>
    </section>

    <section className="premium-panel rounded-2xl p-5">
      <h2 className="text-base font-semibold">Scenario management</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-[1fr_180px_180px_auto_auto_auto_auto]">
        <input className={inputClass} value={scenarioName} onChange={(event) => setScenarioName(event.target.value)} aria-label="Scenario name" />
        <select className={inputClass} value={scenarioType} onChange={(event) => setScenarioType(event.target.value as typeof scenarioType)} aria-label="Scenario type">{['base','conservative','optimistic','stress','custom'].map((type) => <option key={type} value={type}>{type}</option>)}</select>
        <select className={inputClass} value="" onChange={(event) => loadScenario(event.target.value)} aria-label="Load scenario"><option value="">Load saved scenario</option>{scenarios.map((scenario) => <option key={scenario.id} value={scenario.id}>{scenario.name} v{scenario.version} ({scenario.scenario_type})</option>)}</select>
        <button className={buttonClass} disabled={pending} onClick={() => startTransition(async () => { const result = await saveFinancialScenarioAction({ name: scenarioName, scenarioType, inputs, fleetCounts }); setScenarios((current) => [{ id: result.id, name: scenarioName, version: result.version, scenario_type: scenarioType, inputs, fleet_counts: fleetCounts, created_at: new Date().toISOString() }, ...current.filter((scenario) => scenario.id !== result.id)]); setSaveMessage(`Saved version ${result.version}`); })} type="button">Save</button>
        <button className={secondaryButtonClass} onClick={exportCsv} type="button">CSV</button>
        <button className={secondaryButtonClass} onClick={exportXlsx} type="button">XLSX</button>
        <button className={secondaryButtonClass} onClick={exportPdf} type="button">PDF</button>
      </div>
      {saveMessage ? <p className="mt-2 text-sm text-success">{saveMessage}. Scenario hash/version history is audit logged.</p> : null}
      <div className="mt-4 grid gap-3 md:grid-cols-[280px_1fr]"><select className={inputClass} value={compareScenarioId} onChange={(event) => setCompareScenarioId(event.target.value)} aria-label="Comparison scenario"><option value="">No comparison scenario</option>{scenarios.map((scenario) => <option key={scenario.id} value={scenario.id}>{scenario.name} v{scenario.version}</option>)}</select><div className="text-sm text-muted">{comparisonFleet ? <span>Comparison of first-year combined economics including EG one-time sale: current {money(fleet.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale)} vs saved {money(comparisonFleet.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale)}; variance {money(fleet.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale - comparisonFleet.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale)}</span> : 'Select a saved scenario to compare fleet economics.'}</div></div>
    </section>

    <section className="premium-panel rounded-2xl p-5">
      <h2 className="text-base font-semibold">Fleet mix planning</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-4">{programKeys.map((key) => <label key={key} className="text-sm font-medium"><span className="mb-1 block">{PROGRAMS[key].label}</span><input aria-label={`${PROGRAMS[key].label} fleet count`} className={inputClass} type="number" min="0" max="200" step="1" value={fleetCounts[key]} onChange={(event) => setFleetCounts((current) => ({ ...current, [key]: Math.max(0, Number(event.target.value)) }))} /></label>)}</div>
    </section>

    <section className="premium-panel rounded-2xl p-5">
      <h2 className="text-base font-semibold">Editable assumptions</h2>
      <div className="mt-4 space-y-3">
        {assumptionGroups.map(({ group, controls }, index) => <details key={group} open={index < 4} className="rounded-2xl border border-border bg-panel/40 p-3">
          <summary className="cursor-pointer list-none text-sm font-bold tracking-tight">{group} <span className="ml-2 rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-muted">{controls.length} inputs</span></summary>
          <div className="mt-3 grid gap-3 xl:grid-cols-2">{controls.map((control) => <label key={control.key} className="grid gap-2 rounded-xl border border-border/70 bg-card p-3 text-sm md:grid-cols-[190px_1fr_110px] md:items-center"><span><span className="block font-medium">{control.label}</span><span className="text-xs text-muted">slider and exact numeric input</span></span><input aria-label={`${control.label} slider`} type="range" min={control.min} max={control.max} step={control.step} value={inputs[control.key]} onChange={(event) => updateInput(control.key, Number(event.target.value))} /><input aria-label={`${control.label} numeric input`} className={inputClass} type="number" min={control.min} max={control.max} step={control.step} value={inputs[control.key]} onChange={(event) => updateInput(control.key, Number(event.target.value))} /></label>)}</div>
        </details>)}
      </div>
    </section>

    <section className="premium-panel rounded-2xl p-5">
      <h2 className="text-base font-semibold">Documented Equipment Group market valuation evidence</h2>
      <p className="mt-1 text-xs text-muted">Synthetic valuation evidence is required before acquisition modeling. Do not assume auction units are retail-equivalent without mileage, condition, specifications, repair needs, valuation source and valuation date.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="text-sm">Comparable equipment<input aria-label="Comparable equipment valuation description" className={inputClass} value={inputs.equipment_group_valuation_evidence?.comparableEquipmentDescription ?? ''} onChange={(event) => updateEquipmentEvidence('comparableEquipmentDescription', event.target.value)} /></label>
        <label className="text-sm">Mileage<input aria-label="Comparable equipment mileage" className={inputClass} type="number" min="0" value={inputs.equipment_group_valuation_evidence?.mileage ?? 0} onChange={(event) => updateEquipmentEvidence('mileage', Number(event.target.value))} /></label>
        <label className="text-sm">Condition<input aria-label="Comparable equipment condition" className={inputClass} value={inputs.equipment_group_valuation_evidence?.condition ?? ''} onChange={(event) => updateEquipmentEvidence('condition', event.target.value)} /></label>
        <label className="text-sm">Specifications<input aria-label="Comparable equipment specifications" className={inputClass} value={inputs.equipment_group_valuation_evidence?.specifications ?? ''} onChange={(event) => updateEquipmentEvidence('specifications', event.target.value)} /></label>
        <label className="text-sm">Valuation date<input aria-label="Equipment valuation date" className={inputClass} type="date" value={inputs.equipment_group_valuation_evidence?.valuationDate ?? ''} onChange={(event) => updateEquipmentEvidence('valuationDate', event.target.value)} /></label>
        <label className="text-sm">Valuation source<input aria-label="Equipment valuation source" className={inputClass} value={inputs.equipment_group_valuation_evidence?.source ?? ''} onChange={(event) => updateEquipmentEvidence('source', event.target.value)} /></label>
      </div>
    </section>

    <section className="premium-panel rounded-2xl p-5">
      <h2 className="text-base font-semibold">Integrated ancillary service scenario catalog</h2>
      <p className="mt-1 text-xs text-muted">Every enabled service feeds the same authoritative profitability engine, entity allocation, contractor-cost view, working-capital/cash-flow projections, comparisons and exports. Pending or rejected regulated compensation is labeled as an unapproved opportunity, never actual earnings.</p>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Ancillary service scenario catalog table"><table className="min-w-full text-left text-xs"><thead><tr className="border-b border-border">{['Service','Enabled','Entity','Pricing/legal','Participation %','Events/truck/year','Annual net / truck'].map((head) => <th key={head} className="px-2 py-2">{head}</th>)}</tr></thead><tbody>{(inputs.ancillary_service_catalog ?? []).map((service) => {
        const result = catalogPortfolio.services.find((row) => row.key === service.key);
        const serviceAnnualNetDollars = service.enabled === false ? 0 : (result?.annualNetContributionCents ?? 0) / 100;
        return <tr key={service.key} className="border-b border-border/60"><td className="px-2 py-2 font-medium">{service.name}<div className="text-[10px] text-muted">{service.key}</div></td><td className="px-2 py-1"><input aria-label={`${service.name} scenario enabled`} type="checkbox" checked={service.enabled !== false} onChange={(event) => updateCatalogService(service.key, { enabled: event.target.checked })} /></td><td className="px-2 py-1">{service.responsibleEntityKey ?? 'truck_provider'}</td><td className="px-2 py-1">{service.pricingMode ?? 'inferred'}<br /><span className={service.legalApprovalStatus === 'approved' || service.legalApprovalStatus === 'not_required' ? 'text-success' : 'text-warning'}>{service.legalApprovalStatus ?? 'pending'}</span></td><td className="px-2 py-1"><input aria-label={`${service.name} participation percent`} className="w-20 input-compact" type="number" min="0" max="100" value={service.participationRatePercent} onChange={(event) => updateCatalogService(service.key, { participationRatePercent: Number(event.target.value) })} /></td><td className="px-2 py-1"><input aria-label={`${service.name} events per truck`} className="w-20 input-compact" type="number" min="0" value={service.eventsPerTruckPerYear} onChange={(event) => updateCatalogService(service.key, { eventsPerTruckPerYear: Number(event.target.value) })} /></td><td className="px-2 py-1">{money(serviceAnnualNetDollars)}{service.enabled === false ? <div className="text-[10px] text-muted">disabled — zero scenario contribution</div> : result?.includedInModel === false ? <div className="text-[10px] text-muted">already included in legacy inputs</div> : null}</td></tr>;
      })}</tbody></table></div>
    </section>

    <section className="premium-panel rounded-2xl p-5">
      <h3 className="font-semibold">Equipment Group financing portfolio metrics</h3>
      <div className="mt-3 grid gap-3 md:grid-cols-4 xl:grid-cols-6">{[
        ['Initial acquisition capital', money(Number(equipmentGroup?.initialAcquisitionCapital ?? 0))],
        ['Capital deployed incl. rolling cohorts', money(Number(equipmentGroup?.capitalDeployed ?? 0))],
        ['Ending inventory units', equipmentGroup?.equipmentInventoryUnits ?? 0],
        ['Accounts receivable', money(Number(equipmentGroup?.accountsReceivable ?? 0))],
        ['Modeled delinquency', money(Number(equipmentGroup?.delinquencyModeledAmount ?? 0))],
        ['Portfolio cash flow', money(Number(equipmentGroup?.cashFlow ?? 0))],
        ['Actual cash collections', money(Number(equipmentGroup?.actualCashCollections ?? 0))],
        ['Principal recovery', money(Number(equipmentGroup?.principalRecovered ?? 0))],
        ['Ending receivables', money(Number(equipmentGroup?.endingReceivables ?? 0))],
        ['Uncollected accrued interest', money(Number(equipmentGroup?.uncollectedAccruedInterest ?? 0))],
        ['Remaining inventory value', money(Number(equipmentGroup?.remainingInventoryValue ?? 0))],
        ['Terminal portfolio value', money(Number(equipmentGroup?.terminalPortfolioValue ?? 0))],
        ['Gross return on acquisition cost', `${equipmentGroup?.grossReturnOnAcquisitionCostPercent ?? 0}%`],
        ['External funding used', money(Number(equipmentGroup?.externalFundingUsed ?? 0))],
        ['Capital shortfall alerts', equipmentGroup?.capitalShortfallAlerts?.length ?? 0],
        ['Capital recovery period', equipmentGroup?.capitalRecoveryPeriodMonths ? `${equipmentGroup.capitalRecoveryPeriodMonths} months` : 'not reached'],
        ['ROIC', `${equipmentGroup?.returnOnInvestedCapitalPercent ?? 0}%`],
        ['NPV', money(Number(equipmentGroup?.netPresentValue ?? 0))],
        ['IRR', formatIrr(equipmentGroup?.internalRateOfReturnPercent)],
        ['Reinvested units', equipmentGroup?.fleetGrowthFundedThroughReinvestedCollectionsUnits ?? 0],
        ['Projection months', equipmentGroup?.monthly.length ?? 0]
      ].map(([label, value]) => <div key={String(label)} className="rounded-xl bg-panel p-3"><div className="text-xs text-muted">{label}</div><div className="text-lg font-bold">{value}</div></div>)}</div>
      <p className="mt-3 text-xs text-muted">Company-level portfolio costs are separated from per-truck acquisition economics. Principal recovery, inventory value, external funding and available liquidity are capital measures rather than profit. Cash collections, accrued financing income, credit losses, ending receivables and terminal portfolio value are separately reconciled.</p>
      {(equipmentGroup?.capitalShortfallAlerts?.length ?? 0) > 0 ? <div className="mt-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-warning">{equipmentGroup?.capitalShortfallAlerts?.map((alert) => <div key={alert}>{alert}</div>)}</div> : null}
    </section>
    <section className="premium-panel rounded-2xl p-5">
      <h3 className="font-semibold">Equipment Group stress scenarios and five-year rolling-cohort outcomes</h3>
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Equipment Group stress scenario comparison table"><table className="w-full min-w-[1100px] border-collapse text-xs"><thead><tr>{['Scenario','Sale profit','Financing income','Credit losses','Recovery+capital cost','Net profit','Cash flow','Available capital','Capital recovery','IRR','Reinvested units'].map((head) => <th key={head} className="border border-border p-2 text-left">{head}</th>)}</tr></thead><tbody>{equipmentStressScenarios.map((row) => <tr key={row.name}><th className="border border-border p-2 text-left">{row.name}</th><td className="border border-border p-2">{money(row.saleProfit)}</td><td className="border border-border p-2">{money(row.financingIncome)}</td><td className="border border-border p-2">{money(row.creditLosses)}</td><td className="border border-border p-2">{money(row.recoveryAndCapitalCosts)}</td><td className="border border-border p-2">{money(row.netProfit)}</td><td className="border border-border p-2">{money(row.cashFlow)}</td><td className="border border-border p-2">{money(row.availableCapital)}</td><td className="border border-border p-2">{row.capitalRecoveryMonths}</td><td className="border border-border p-2">{formatIrr(row.irr)}</td><td className="border border-border p-2">{row.reinvestedUnits}</td></tr>)}</tbody></table></div>
      <p className="mt-3 text-xs text-muted">Stress cases are independently recomputed synthetic scenarios. They do not change saved configuration or represent approved financing terms.</p>
    </section>
    <div className="space-y-5">
      <ChartGroup title="Core carrier economics" detail="Profitability, margins, waterfall, expenses, ancillary contribution and fleet mix" defaultOpen>
      <ChartCard title="1. Profitability per truck by program"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={perProgramData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="program" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Bar dataKey="annual" fill={chartColors.revenue} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="2. Monthly and annual profitability"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={monthlyAnnualData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis yAxisId="left" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar yAxisId="left" dataKey="monthly" fill={chartColors.profit} /><Line yAxisId="right" dataKey="annual" stroke={chartColors.revenue} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="3. Carrier-only versus combined economics" note="Independent equipment-lessor economics are separate and never carrier income."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={perProgramData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="program" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar dataKey="carrier" name="Carrier-only" fill={chartColors.revenue} /><Bar dataKey="equipment" name="Equipment lessor" fill={chartColors.warning} /><Bar dataKey="annual" name="Combined" fill={chartColors.profit} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="4. Freight and consolidated margins"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={marginData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis unit="%" /><Tooltip formatter={(v) => `${Number(v).toFixed(2)}%`} /><Legend /><Bar dataKey="freight" fill={chartColors.revenue} /><Bar dataKey="consolidated" fill={chartColors.equipment} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="5. Revenue-to-profit waterfall" note="Standard rental per-truck illustrative waterfall."><WaterfallChart data={waterfall} /></ChartCard>
      <ChartCard title="6. Operating expense breakdown"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><PieChart><Pie data={expenseData} dataKey="value" nameKey="name" outerRadius={90} label>{expenseData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(v) => money(Number(v))} /><Legend /></PieChart></ResponsiveContainer></ChartCard>
      <ChartCard title="7. Ancillary contribution breakdown"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={ancillaryData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar dataKey="gross" fill={chartColors.revenue} /><Bar dataKey="cost" fill={chartColors.danger} /><Bar dataKey="net" fill={chartColors.profit} /></BarChart></ResponsiveContainer></ChartCard>
      </ChartGroup>
      <ChartGroup title="Sensitivity and operating forecasts" detail="Growth, cost, utilization, retention, contractor earnings, working capital and heatmap analysis">
      <ChartCard title="8. Fleet growth projections"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><LineChart data={growthData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="trucks" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Line dataKey="profit" stroke={chartColors.revenue} strokeWidth={2} /><Line dataKey="revenue" stroke={chartColors.profit} strokeWidth={2} /></LineChart></ResponsiveContainer></ChartCard>
      <ChartCard title="9. Fleet mix profitability"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={fleetMixData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar dataKey="contribution" fill={chartColors.revenue} /><Bar dataKey="equipment" fill={chartColors.warning} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="10. Freight revenue sensitivity"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><LineChart data={freightSensitivity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="inputValue" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Line dataKey="profit" stroke={chartColors.revenue} strokeWidth={2} /></LineChart></ResponsiveContainer></ChartCard>
      <ChartCard title="11. Trailer ownership cost sensitivity"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><LineChart data={trailerSensitivity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="inputValue" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Line dataKey="profit" stroke={chartColors.danger} strokeWidth={2} /></LineChart></ResponsiveContainer></ChartCard>
      <ChartCard title="12. Tire expense sensitivity"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><LineChart data={tireSensitivity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="inputValue" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Line dataKey="profit" stroke={chartColors.warning} strokeWidth={2} /></LineChart></ResponsiveContainer></ChartCard>
      <ChartCard title="13. Rental utilization sensitivity"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><LineChart data={utilizationSensitivity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="inputValue" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Line dataKey="profit" stroke={chartColors.financing} strokeWidth={2} /></LineChart></ResponsiveContainer></ChartCard>
      <ChartCard title="14. Retained compensation sensitivity" note="Sensitivity only; it does not alter approved 77%/70% contractual compensation."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><LineChart data={retentionSensitivity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="retention" unit="%" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Line dataKey="profit" stroke={chartColors.equipment} strokeWidth={2} /></LineChart></ResponsiveContainer></ChartCard>
      <ChartCard title="15. Required cost savings to achieve 15%"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={savingsData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Bar dataKey="required" fill={chartColors.danger} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="16. Break-even analysis" note="Maximum weekly non-tire trailer ownership cost consistent with zero pre-separate-cost profit."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={breakEvenData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis /><Tooltip formatter={(v) => money2(Number(v))} /><Legend /><Bar dataKey="breakEven" fill={chartColors.profit} /><Bar dataKey="actual" fill={chartColors.danger} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="17. Contractor earnings" note="Modeled compensation before other deductions and income tax; not actual contractor earnings."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={contractorData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis yAxisId="left" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><YAxis yAxisId="right" orientation="right" /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar yAxisId="left" dataKey="annual" fill={chartColors.revenue} /><Line yAxisId="right" dataKey="weekly" stroke={chartColors.profit} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="18. Escrow interest projections" note="Editable modeling input only; production Treasury methodology remains counsel-controlled."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><AreaChart data={escrowProjection}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="year" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Area dataKey="annual" fill="#bfdbfe" stroke={chartColors.revenue} /><Area dataKey="cumulative" fill="#bbf7d0" stroke={chartColors.profit} /></AreaChart></ResponsiveContainer></ChartCard>
      <ChartCard title="19. Working capital forecasts"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={growthData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="trucks" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar dataKey="workingCapital" fill={chartColors.warning} /><Line dataKey="profit" stroke={chartColors.revenue} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="20. Financial sensitivity heatmap" note="Standard rental freight margin %: annual freight revenue rows versus weekly trailer ownership cost columns."><div className="h-full overflow-auto"><table className="w-full border-collapse text-xs"><thead><tr><th className="border p-2 text-left">Freight \ cost</th>{heatmapTrailerCost.map((cost) => <th key={cost} className="border p-2">${cost}/wk</th>)}</tr></thead><tbody>{heatmap.map((row) => <tr key={row.freight}><th className="border p-2 text-left">${row.freight / 1000}k</th>{row.values.map((value, index) => <td key={index} className="border p-2 text-center" style={{ backgroundColor: value >= 15 ? '#bbf7d0' : value >= 10 ? '#fef3c7' : '#fecaca' }}>{value.toFixed(1)}%</td>)}</tr>)}</tbody></table></div></ChartCard>
      </ChartGroup>
      <ChartGroup title="Equipment Group acquisition and financing" detail="Auction economics, financing portfolio, capital recovery, credit sensitivity and five-year growth">
      <ChartCard title="21. Auction acquisition, fixed markup, and cash price" note="Documented synthetic market valuation; cash price is derived as documented vehicle purchase cost plus documented pre-sale reconditioning cost plus the fixed 25 percent markup."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={equipmentAcquisitionData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar dataKey="auction" name="Auction price" fill={chartColors.warning} /><Bar dataKey="documentedBasis" name="Documented cost basis" fill={chartColors.revenue} /><Bar dataKey="fixedMarkup" name="Fixed 25% markup" fill={chartColors.equipment} /><Bar dataKey="landed" name="Landed cost" fill={chartColors.danger} /><Bar dataKey="market" name="Market value" fill={chartColors.revenue} /><Bar dataKey="selling" name="Derived cash price" fill={chartColors.profit} /><Bar dataKey="grossProfit" name="Gross sale profit" fill={chartColors.equipment} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="22. Equipment Group profit composition" note="Sale margin, financing income, and net operating profit remain separate; principal is capital recovery."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={equipmentMonthlyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar dataKey="saleProfit" name="Sale profit on placement" fill={chartColors.profit} /><Bar dataKey="financingIncome" name="Financing income" fill={chartColors.revenue} /><Line dataKey="netProfit" name="Net EG profit" stroke={chartColors.equipment} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="23. Monthly installment collections and outstanding balances"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={equipmentMonthlyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis yAxisId="left" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar yAxisId="left" dataKey="collections" name="Installment collections" fill={chartColors.revenue} /><Line yAxisId="right" dataKey="outstandingPrincipal" name="Outstanding principal" stroke={chartColors.danger} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="24. Capital recovery and liquidity" note="Contractor escrow/refundable reserves are never acquisition funding."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={capitalRecoveryData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Line dataKey="cumulativePrincipalRecovered" name="Cumulative principal recovered" stroke={chartColors.revenue} strokeWidth={2} /><Line dataKey="capitalDeployed" name="Capital deployed" stroke={chartColors.danger} strokeWidth={2} /><Line dataKey="availableCapital" name="Available capital" stroke={chartColors.profit} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="25. Default-rate sensitivity"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={equipmentDefaultSensitivity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="rate" unit="%" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Line dataKey="netProfit" name="Net EG profit" stroke={chartColors.danger} strokeWidth={2} /><Line dataKey="outstandingPrincipal" name="Outstanding principal" stroke={chartColors.revenue} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="26. Reconditioning-cost sensitivity"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={equipmentRepairSensitivity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="cost" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Line dataKey="saleProfit" name="Sale profit recognized" stroke={chartColors.profit} strokeWidth={2} /><Line dataKey="netProfit" name="Net EG profit" stroke={chartColors.warning} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="27. Five-year financing portfolio growth"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={equipmentMonthlyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis yAxisId="left" /><YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip /><Legend /><Bar yAxisId="left" dataKey="activeTrucks" name="Active financed trucks" fill={chartColors.revenue} /><Line yAxisId="right" dataKey="availableCapital" name="Available capital" stroke={chartColors.profit} strokeWidth={2} /></ComposedChart></ResponsiveContainer></ChartCard>
      <ChartCard title="28. Combined business profitability" note="Carrier-only 15% target assessment excludes Equipment Group economics; combined contribution requires legal/accounting approval."><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={equipmentCombinedData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={70} /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Bar dataKey="profit" fill={chartColors.profit} /></BarChart></ResponsiveContainer></ChartCard>
      </ChartGroup>
    </div>

    <div className="grid gap-5 xl:grid-cols-2">
      <section className="premium-panel rounded-2xl p-5"><h3 className="font-semibold">Monthly cash flow forecast</h3><MeasuredChart className="mt-3 h-64 min-w-0"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={cashFlowData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis tickFormatter={(v) => `$${Number(v) / 1000}k`} /><Tooltip formatter={(v) => money(Number(v))} /><Legend /><Bar dataKey="operatingCash" fill={chartColors.revenue} /><Bar dataKey="workingCapitalInvestment" fill={chartColors.danger} /><Line dataKey="net" stroke={chartColors.profit} strokeWidth={2} /></ComposedChart></ResponsiveContainer></MeasuredChart></section>
      <section className="premium-panel rounded-2xl p-5"><h3 className="font-semibold">Actual versus forecast</h3><label className="mt-3 block text-sm font-medium">Actual annual profit input (optional synthetic actual)<input aria-label="Actual annual profit input" className={inputClass} type="number" value={actualAnnualProfit} onChange={(event) => setActualAnnualProfit(event.target.value)} placeholder="Leave blank when actual data is unavailable" /></label><div className="mt-4 rounded-xl bg-panel p-4 text-sm">{actualComparison.status === 'insufficient_data' ? <span><strong>Insufficient data.</strong> Missing actual results are not treated as zero and no actual-versus-forecast variance is fabricated.</span> : <span>Projected {money2(Number(actualComparison.projected ?? 0))}; actual {money2(Number(actualComparison.actual ?? 0))}; variance {money2(Number(actualComparison.variance ?? 0))} ({actualComparison.variancePercent}%) — {actualComparison.result}</span>}</div></section>
      <section className="premium-panel rounded-2xl p-5 xl:col-span-2"><h3 className="font-semibold">IFTA and optional supplemental insurance modeling</h3><div className="mt-3 grid gap-3 md:grid-cols-4 xl:grid-cols-6">{Object.entries({ 'IFTA commercial net / truck': { value: ancillary.iftaNet, type: 'money' }, 'IFTA registration profit / truck': { value: ancillary.iftaRegistrationAdministrationProfit, type: 'money' }, 'IFTA decal profit / truck': { value: ancillary.iftaReplacementDecalProcessingProfit, type: 'money' }, 'IFTA participation': { value: ancillary.iftaParticipationRatePercent, type: 'percent' }, 'Physical damage net / truck': { value: ancillary.physicalDamageInsuranceNet, type: 'money' }, 'Tractor insurance net / truck': { value: ancillary.tractorPhysicalDamageInsuranceNet, type: 'money' }, 'Trailer insurance net / truck': { value: ancillary.trailerPhysicalDamageInsuranceNet, type: 'money' }, 'Tractor participation': { value: ancillary.tractorPhysicalDamageParticipationRatePercent, type: 'percent' }, 'Trailer participation': { value: ancillary.trailerPhysicalDamageParticipationRatePercent, type: 'percent' }, 'Combined net / truck': { value: ancillary.iftaNet + ancillary.physicalDamageInsuranceNet, type: 'money' }, 'Fleet supplemental net': { value: fleet.supplementalCombinedNetAnnual, type: 'money' }, 'Government pass-through excluded': { value: ancillary.iftaGovernmentPassThroughExcludedFromCarrierRevenue, type: 'money' } }).map(([label, item]) => <div key={label} className="rounded-xl bg-panel p-3"><div className="text-xs text-muted">{label}</div><div className="text-lg font-bold">{item.type === 'percent' ? `${roundPercent(Number(item.value))}%` : money(Number(item.value))}</div></div>)}</div><p className="mt-3 text-xs text-amber-800">Modeling only. IFTA charges, insurance markups, commissions, referral fees, group policies, licensing, contractor choice, refunds, and cancellation/proration require insurer/counsel/licensing approval before activation. Government taxes and fees are pass-through amounts and are never classified as carrier profit.</p></section>
      <section className="premium-panel rounded-2xl p-5 xl:col-span-2"><h3 className="font-semibold">Indiana versus Illinois relocation sensitivity</h3><div className="mt-3 grid gap-3 md:grid-cols-5">{Object.entries({ 'IL liability baseline': relocation.illinoisLiabilityInsuranceAnnual, 'IN liability savings (not used)': relocation.indianaModeledLiabilitySavingsAnnual, 'IN physical damage savings (not used)': relocation.indianaModeledPhysicalDamageSavingsAnnual, 'Total modeled annual savings (not used)': relocation.indianaTotalModeledAnnualSavings, 'Break-even months': relocation.relocationBreakEvenMonths ?? 'not applicable — not used' }).map(([label, value]) => <div key={label} className="rounded-xl bg-panel p-3"><div className="text-xs text-muted">{label}</div><div className="text-lg font-bold">{typeof value === 'number' ? money(value) : value}</div></div>)}</div><p className="mt-3 text-xs text-muted">{relocation.status}. Address changes alone do not establish insurance eligibility, tax nexus, operating authority, or governing-law outcomes.</p></section>
      <section className="premium-panel rounded-2xl p-5 xl:col-span-2"><h3 className="font-semibold">Trailer-inclusive contractor comparison</h3><div className="mt-3 grid gap-3 md:grid-cols-4">{Object.entries({ '7-point difference': inclusiveComparison.sevenPointImpliedCompensationDifference, 'Standard rent': inclusiveComparison.standardRentAnnual, 'Newer rent': inclusiveComparison.newerRentAnnual, 'Standard fixed cost': inclusiveComparison.standardFixedRentalEconomicCost, 'Newer fixed cost': inclusiveComparison.newerFixedRentalEconomicCost, 'Incremental vs standard': inclusiveComparison.incrementalCostVsStandard, 'Incremental vs newer': inclusiveComparison.incrementalCostVsNewer }).map(([label, value]) => <div key={label} className="rounded-xl bg-panel p-3"><div className="text-xs text-muted">{label}</div><div className="text-lg font-bold">{money(Number(value))}</div></div>)}</div><p className="mt-3 text-xs text-muted">Transparent contractor-facing comparison before any genuine additional included services. It does not represent the inclusive option as necessarily cheaper.</p></section>
    </div>
  </div>;
}
