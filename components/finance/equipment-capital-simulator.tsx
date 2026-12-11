'use client';

import { useMemo, useState } from 'react';
import { CartesianGrid, ComposedChart, Legend, Line, Bar, Tooltip, XAxis, YAxis } from 'recharts';
import { chartColors } from '@/components/charts/palette';
import { MeasuredChart } from '@/components/charts/measured-chart';
import { MeasuredResponsiveContainer } from '@/components/charts/measured-responsive-container';
import { inputClass } from '@/components/ui/primitives';
import { DEFAULT_FINANCIAL_INPUTS } from '@/lib/finance/engine';
import { projectEquipmentGroupPortfolio } from '@/lib/finance/equipment-group';

type SimulatorState = {
  equipment_initial_acquisition_capital: number;
  equipment_trucks_purchased_count: number;
  equipment_trucks_sold_count: number;
  equipment_fair_market_value: number;
  equipment_auction_discount_percent: number;
  equipment_auction_purchase_price: number;
  equipment_reconditioning_repairs_cost: number;
  equipment_contractor_selling_price: number;
  equipment_financing_down_payment: number;
  equipment_financing_term_months: number;
  equipment_financing_weekly_installment: number;
  equipment_financing_interest_rate_percent: number;
  equipment_financing_default_rate_percent: number;
  equipment_financing_credit_loss_percent: number;
  equipment_financing_cost_of_capital_percent: number;
  equipment_reinvest_collections_enabled: number;
  equipment_minimum_liquidity_reserve: number;
  equipment_external_funding_available: number;
};

const controls: { key: keyof SimulatorState; label: string; min: number; max: number; step: number; group: string; unit?: 'currency' | 'percent' | 'count' | 'months' | 'boolean' }[] = [
  { key: 'equipment_initial_acquisition_capital', unit: 'currency', label: 'Acquisition capital', min: 0, max: 2000000, step: 10000, group: 'Capital' },
  { key: 'equipment_trucks_purchased_count', unit: 'count', label: 'Trucks purchased', min: 0, max: 100, step: 1, group: 'Capital' },
  { key: 'equipment_trucks_sold_count', unit: 'count', label: 'Trucks placed', min: 0, max: 100, step: 1, group: 'Capital' },
  { key: 'equipment_minimum_liquidity_reserve', unit: 'currency', label: 'Minimum liquidity reserve', min: 0, max: 500000, step: 5000, group: 'Capital' },
  { key: 'equipment_external_funding_available', unit: 'currency', label: 'External funding available', min: 0, max: 1000000, step: 5000, group: 'Capital' },
  { key: 'equipment_reinvest_collections_enabled', unit: 'boolean', label: 'Reinvest collections (0/1)', min: 0, max: 1, step: 1, group: 'Capital' },
  { key: 'equipment_fair_market_value', unit: 'currency', label: 'Documented market value', min: 30000, max: 90000, step: 500, group: 'Acquisition' },
  { key: 'equipment_auction_discount_percent', unit: 'percent', label: 'Auction discount %', min: 0, max: 50, step: 1, group: 'Acquisition' },
  { key: 'equipment_auction_purchase_price', unit: 'currency', label: 'Auction price (0=derive)', min: 0, max: 90000, step: 500, group: 'Acquisition' },
  { key: 'equipment_reconditioning_repairs_cost', unit: 'currency', label: 'Reconditioning cost', min: 0, max: 15000, step: 250, group: 'Acquisition' },
  { key: 'equipment_contractor_selling_price', unit: 'currency', label: 'Contractor selling price', min: 30000, max: 90000, step: 500, group: 'Acquisition' },
  { key: 'equipment_financing_down_payment', unit: 'currency', label: 'Down payment', min: 0, max: 20000, step: 100, group: 'Financing' },
  { key: 'equipment_financing_term_months', unit: 'months', label: 'Term months', min: 12, max: 36, step: 6, group: 'Financing' },
  { key: 'equipment_financing_weekly_installment', unit: 'currency', label: 'Weekly installment', min: 0, max: 1000, step: 5, group: 'Financing' },
  { key: 'equipment_financing_interest_rate_percent', unit: 'percent', label: 'Unapproved rate input %', min: 0, max: 30, step: 0.25, group: 'Financing' },
  { key: 'equipment_financing_default_rate_percent', unit: 'percent', label: 'Default stress %', min: 0, max: 30, step: 0.5, group: 'Credit risk' },
  { key: 'equipment_financing_credit_loss_percent', unit: 'percent', label: 'Loss severity within defaults %', min: 0, max: 20, step: 0.5, group: 'Credit risk' },
  { key: 'equipment_financing_cost_of_capital_percent', unit: 'percent', label: 'Cost of capital %', min: 0, max: 20, step: 0.25, group: 'Credit risk' }
];

function dollars(value: number) {
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function compact(value: number) {
  return `$${Math.round(value / 1000)}k`;
}

function displayControlValue(value: number, unit?: 'currency' | 'percent' | 'count' | 'months' | 'boolean') {
  if (unit === 'currency') return dollars(value);
  if (unit === 'percent') return `${value}%`;
  if (unit === 'months') return `${value} months`;
  if (unit === 'boolean') return value ? 'On' : 'Off';
  if (unit === 'count') return `${value} units`;
  return value.toLocaleString();
}

export function EquipmentCapitalSimulator() {
  const [state, setState] = useState<SimulatorState>({
    equipment_initial_acquisition_capital: DEFAULT_FINANCIAL_INPUTS.equipment_initial_acquisition_capital,
    equipment_trucks_purchased_count: DEFAULT_FINANCIAL_INPUTS.equipment_trucks_purchased_count,
    equipment_trucks_sold_count: DEFAULT_FINANCIAL_INPUTS.equipment_trucks_sold_count,
    equipment_fair_market_value: DEFAULT_FINANCIAL_INPUTS.equipment_fair_market_value,
    equipment_auction_discount_percent: DEFAULT_FINANCIAL_INPUTS.equipment_auction_discount_percent,
    equipment_auction_purchase_price: DEFAULT_FINANCIAL_INPUTS.equipment_auction_purchase_price,
    equipment_reconditioning_repairs_cost: DEFAULT_FINANCIAL_INPUTS.equipment_reconditioning_repairs_cost,
    equipment_contractor_selling_price: DEFAULT_FINANCIAL_INPUTS.equipment_contractor_selling_price,
    equipment_financing_down_payment: DEFAULT_FINANCIAL_INPUTS.equipment_financing_down_payment,
    equipment_financing_term_months: DEFAULT_FINANCIAL_INPUTS.equipment_financing_term_months,
    equipment_financing_weekly_installment: DEFAULT_FINANCIAL_INPUTS.equipment_financing_weekly_installment,
    equipment_financing_interest_rate_percent: DEFAULT_FINANCIAL_INPUTS.equipment_financing_interest_rate_percent,
    equipment_financing_default_rate_percent: DEFAULT_FINANCIAL_INPUTS.equipment_financing_default_rate_percent,
    equipment_financing_credit_loss_percent: DEFAULT_FINANCIAL_INPUTS.equipment_financing_credit_loss_percent,
    equipment_financing_cost_of_capital_percent: DEFAULT_FINANCIAL_INPUTS.equipment_financing_cost_of_capital_percent,
    equipment_reinvest_collections_enabled: DEFAULT_FINANCIAL_INPUTS.equipment_reinvest_collections_enabled,
    equipment_minimum_liquidity_reserve: DEFAULT_FINANCIAL_INPUTS.equipment_minimum_liquidity_reserve,
    equipment_external_funding_available: DEFAULT_FINANCIAL_INPUTS.equipment_external_funding_available
  });
  const projectionResult = useMemo<{ projection: ReturnType<typeof projectEquipmentGroupPortfolio> | null; error: string | null }>(() => {
    try {
      return { projection: projectEquipmentGroupPortfolio({
        ...DEFAULT_FINANCIAL_INPUTS,
        ...state,
        equipment_group_enabled: 1,
        equipment_financing_enabled: 1
      }), error: null };
    } catch (error) {
      return { projection: null, error: error instanceof Error ? error.message : 'Invalid Equipment Group simulator assumptions' };
    }
  }, [state]);
  const projection = projectionResult.projection;
  const enabled = projection?.enabled && projection && 'netOperatingProfit' in projection ? projection : null;
  const monthly = enabled?.monthly.map((row) => ({ month: row.month, collections: row.installmentCollections, availableCapital: row.availableCapital, outstandingPrincipal: row.outstandingPrincipal, netProfit: row.netOperatingProfit, activeTrucks: row.activeFinancedTrucks })) ?? [];
  const metrics = enabled ? {
    capitalDeployed: enabled.capitalDeployed ?? 0,
    availableCapital: enabled.availableCapitalForAdditionalPurchases ?? 0,
    capitalShortfallAlerts: enabled.capitalShortfallAlerts ?? [],
    outstandingPrincipal: Number(enabled.outstandingPrincipal ?? 0),
    financingIncome: enabled.financingIncomeCollected ?? 0,
    expectedCreditLosses: enabled.expectedCreditLosses ?? 0,
    netOperatingProfit: enabled.netOperatingProfit ?? 0,
    roic: enabled.returnOnInvestedCapitalPercent ?? 0,
    irr: enabled.internalRateOfReturnPercent ?? null,
    saleProfit: enabled.equipmentSaleProfitRecognized ?? 0,
    cashFlow: enabled.cashFlow ?? 0,
    netPresentValue: enabled.netPresentValue ?? 0,
    capitalRecoveryMonths: enabled.capitalRecoveryPeriodMonths ?? null,
    principalRecovered: enabled.principalRecovered ?? 0,
    reinvestedUnits: enabled.fleetGrowthFundedThroughReinvestedCollectionsUnits ?? 0,
    inventoryUnits: enabled.equipmentInventoryUnits ?? 0,
    terminalPortfolioValue: enabled.terminalPortfolioValue ?? 0
  } : null;
  const groups = Array.from(new Set(controls.map((control) => control.group))).map((group) => ({ group, controls: controls.filter((control) => control.group === group) }));

  function update(key: keyof SimulatorState, value: number) {
    setState((current) => ({ ...current, [key]: value }));
  }

  return <div className="space-y-5">
    <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm text-foreground"><strong>Synthetic capital deployment simulator.</strong> Inputs are modeling assumptions only. They do not approve financing terms, activate funding, purchase equipment, alter contracts, or use contractor escrow/reserve funds.</div>
    {projectionResult.error ? <div role="alert" className="rounded-2xl border border-danger/40 bg-danger/10 p-4 text-sm text-foreground"><strong>Invalid simulator assumption.</strong> {projectionResult.error}. Choose a supported value to resume the projection; unsupported intermediate input is not treated as a valid financing term.</div> : null}
    <div className="grid gap-3 lg:grid-cols-3">
      {groups.map(({ group, controls: groupControls }) => <section key={group} className="rounded-2xl border border-border bg-panel/40 p-4"><h3 className="text-sm font-bold tracking-tight">{group}</h3><div className="mt-3 space-y-3">{groupControls.map((control) => <label key={control.key} className="block text-xs font-medium"><span className="mb-1 flex items-center justify-between gap-2"><span>{control.label}</span><span className="text-muted">{displayControlValue(state[control.key], control.unit)}</span></span><input aria-label={`${control.label} simulator slider`} className="w-full accent-blue-600" type="range" min={control.min} max={control.max} step={control.step} value={state[control.key]} onChange={(event) => update(control.key, Number(event.target.value))} /><input aria-label={`${control.label} simulator numeric input`} className={inputClass} type="number" min={control.min} max={control.max} step={control.step} value={state[control.key]} onChange={(event) => update(control.key, Number(event.target.value))} /></label>)}</div></section>)}
    </div>
    {metrics ? <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[
        ['Capital deployed', dollars(metrics.capitalDeployed), 'including rolling reinvestment cohorts'],
        ['Available capital', dollars(metrics.availableCapital), `${metrics.capitalShortfallAlerts.length} liquidity alerts`],
        ['Outstanding principal', dollars(metrics.outstandingPrincipal), 'capital recovery exposure, never profit'],
        ['Financing income', dollars(metrics.financingIncome), `${dollars(metrics.expectedCreditLosses)} modeled credit losses`],
        ['Net operating profit', dollars(metrics.netOperatingProfit), `ROIC ${metrics.roic}% · IRR ${metrics.irr ?? 'n/a'}%`],
        ['Sale contribution', dollars(metrics.saleProfit), 'one-time placement economics'],
        ['Cash flow', dollars(metrics.cashFlow), `NPV ${dollars(metrics.netPresentValue)}`],
        ['Capital recovery', metrics.capitalRecoveryMonths ? `${metrics.capitalRecoveryMonths} months` : 'not reached', `${dollars(metrics.principalRecovered)} principal recovered`],
        ['Reinvested units', metrics.reinvestedUnits, `${metrics.inventoryUnits} ending inventory units`],
        ['Terminal portfolio value', dollars(metrics.terminalPortfolioValue), 'receivables plus remaining inventory value']
      ].map(([label, value, detail]) => <div key={String(label)} className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</div><div className="mt-1 text-xl font-bold tracking-tight">{value}</div><div className="mt-1 text-[11px] leading-4 text-muted">{detail}</div></div>)}</div>
      <div className="rounded-2xl border border-border bg-card p-4"><h3 className="text-sm font-bold">Five-year portfolio deployment projection</h3><p className="mt-1 text-xs text-muted">Monthly installment collections, available capital, outstanding principal, and net Equipment Group model profit. Synthetic forecast only.</p><MeasuredChart className="mt-3 h-72 min-w-0"><MeasuredResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><ComposedChart data={monthly} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}><CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" tick={{ fill: chartColors.neutral, fontSize: 11 }} /><YAxis tickFormatter={compact} tick={{ fill: chartColors.neutral, fontSize: 11 }} /><Tooltip formatter={(value) => dollars(Number(value))} contentStyle={{ borderRadius: 12, border: '1px solid rgba(100,116,139,.35)' }} /><Legend /><Bar dataKey="collections" name="Installment collections" fill={chartColors.financing} radius={[5,5,0,0]} maxBarSize={24} /><Line dataKey="availableCapital" name="Available capital" stroke={chartColors.profit} strokeWidth={2.5} dot={false} /><Line dataKey="outstandingPrincipal" name="Outstanding principal" stroke={chartColors.equipment} strokeWidth={2.5} dot={false} /><Line dataKey="netProfit" name="Net model profit" stroke={chartColors.danger} strokeWidth={2} dot={false} /></ComposedChart></MeasuredResponsiveContainer></MeasuredChart></div>
      {metrics.capitalShortfallAlerts.length ? <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm text-foreground"><strong>Liquidity alerts:</strong><ul className="mt-2 list-disc pl-5">{metrics.capitalShortfallAlerts.map((alert) => <li key={alert}>{alert}</li>)}</ul></div> : null}
    </> : <div className="rounded-xl border border-dashed border-border p-5 text-sm text-muted">Equipment Group modeling is disabled or insufficient for the selected assumptions.</div>}
  </div>;
}
