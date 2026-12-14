'use client';

import { useMemo, useState } from 'react';
import { calculateAncillaryPortfolio, type AncillaryServiceModelInput } from '@/lib/finance/ancillary';

function money(cents: number) { return `$${(cents / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}`; }

export function AncillaryCalculator({ initialServices }: { initialServices: AncillaryServiceModelInput[] }) {
  const [fleetSize, setFleetSize] = useState(15);
  const [scenario, setScenario] = useState<'conservative' | 'base' | 'optimistic'>('base');
  const [services, setServices] = useState(initialServices);
  const scenarioFactor = scenario === 'conservative' ? 0.65 : scenario === 'optimistic' ? 1.25 : 1;
  const portfolio = useMemo(() => calculateAncillaryPortfolio(services.map((service) => ({ ...service, fleetSize, participationRatePercent: Math.min(100, service.participationRatePercent * scenarioFactor) }))), [services, fleetSize, scenarioFactor]);
  const update = (index: number, key: keyof AncillaryServiceModelInput, value: number | boolean) => setServices((current) => current.map((service, i) => i === index ? { ...service, [key]: value } : service));
  return <div className="space-y-4">
    <div className="grid gap-3 md:grid-cols-3">
      <label className="text-sm">Fleet size<input className="mt-1 w-full rounded-lg border border-border px-3 py-2" type="number" min="0" value={fleetSize} onChange={(event) => setFleetSize(Number(event.target.value))} /></label>
      <label className="text-sm">Scenario<select className="mt-1 w-full rounded-lg border border-border px-3 py-2" value={scenario} onChange={(event) => setScenario(event.target.value as typeof scenario)}><option value="conservative">Conservative</option><option value="base">Base</option><option value="optimistic">Optimistic</option></select></label>
      <div className="rounded-lg bg-slate-50 p-3 text-sm"><div>Annual net contribution (approved)</div><div className="text-2xl font-bold">{money(portfolio.totalAnnualNetContributionCents)}</div><div className="text-xs text-muted">Pass-throughs excluded: {money(portfolio.totalAnnualPassThroughCents)} · Pending/rejected approval excluded: {money(portfolio.unapprovedAnnualNetContributionCents)} · Legacy-modeled excluded: {money(portfolio.legacyAnnualNetContributionCents)}</div></div>
    </div>
    <div className="grid gap-3 md:grid-cols-4">
      <div className="rounded-lg border border-border p-3"><div className="text-xs text-muted">Annual billable revenue</div><div className="text-xl font-bold">{money(portfolio.totalAnnualBillableRevenueCents)}</div></div>
      <div className="rounded-lg border border-border p-3"><div className="text-xs text-muted">Annual direct costs</div><div className="text-xl font-bold">{money(portfolio.totalAnnualDirectCostCents)}</div></div>
      <div className="rounded-lg border border-border p-3"><div className="text-xs text-muted">Annual gross contribution</div><div className="text-xl font-bold">{money(portfolio.totalAnnualGrossContributionCents)}</div></div>
      <div className="rounded-lg border border-border p-3"><div className="text-xs text-muted">Blended gross margin</div><div className="text-xl font-bold">{portfolio.blendedGrossMarginPercent.toFixed(2)}%</div></div>
    </div>
    <div className="overflow-x-auto"><table className="min-w-full text-left text-xs"><thead><tr className="border-b border-border">{['Service','Enabled','Pricing mode','Events/truck/year','Participation %','Contractor price cents','Cost cents','Government cents','Incremental admin cents','Annual net'].map((head) => <th key={head} className="px-2 py-2">{head}</th>)}</tr></thead><tbody>{services.map((service, index) => {
      const result = portfolio.services.find((row) => row.key === service.key);
      return <tr key={service.key} className="border-b border-border/60"><td className="px-2 py-2 font-medium">{service.name}</td><td className="px-2 py-1"><input aria-label={`${service.name} enabled`} type="checkbox" checked={service.enabled !== false} onChange={(event) => update(index, 'enabled', event.target.checked)} /></td><td className="px-2 py-1 text-muted">{service.pricingMode ?? 'inferred'}</td>{([
        ['eventsPerTruckPerYear', service.eventsPerTruckPerYear], ['participationRatePercent', service.participationRatePercent], ['contractorPriceCents', service.contractorPriceCents], ['actualCostCents', service.actualCostCents], ['governmentFeeCents', service.governmentFeeCents ?? 0], ['incrementalAdministrationCostCents', service.incrementalAdministrationCostCents ?? 0]
      ] as Array<[keyof AncillaryServiceModelInput, number]>).map(([key, value]) => <td key={key} className="px-2 py-1"><input aria-label={`${service.name} ${key}`} className="w-24 input-compact" type="number" min="0" value={value} onChange={(event) => update(index, key, Number(event.target.value))} /></td>)}<td className="px-2 py-2">{money(result?.annualNetContributionCents ?? 0)}</td></tr>;
    })}</tbody></table></div>
    <p className="text-xs text-muted">Calculator uses the shared ancillary economics module and supports independently enabled/disabled service scenarios. Services already represented in legacy IFTA/IRP/ELD/fuel/insurance assumptions are excluded when marked as included there; services pending or rejected for legal approval are excluded from headline totals; government taxes, refundable deposits and premium pass-throughs are never profit.</p>
  </div>;
}
