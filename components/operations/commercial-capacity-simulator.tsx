'use client';

import { useMemo, useState } from 'react';
import { inputClass, Pill } from '@/components/ui/primitives';
import { simulateCommercialCapacity, type CommercialCapacityInput } from '@/lib/operations/business-systems';

const controlGroups: { title: string; controls: { key: keyof CommercialCapacityInput; label: string; step: number; min?: number; max?: number }[] }[] = [
  {
    title: 'Fleet expansion assumptions',
    controls: [
      { key: 'months', label: 'Projection months', step: 1, min: 1, max: 60 },
      { key: 'startingContractors', label: 'Starting contractors', step: 1, min: 0 },
      { key: 'targetContractors', label: 'Target contractors', step: 1, min: 0 },
      { key: 'initialEquipmentInventory', label: 'Initial equipment inventory', step: 1, min: 0 },
      { key: 'equipmentPlacementsPerMonth', label: 'Equipment units becoming available / month', step: 1, min: 0 },
      { key: 'onboardingCapacityPerMonth', label: 'Contractor onboarding capacity / month', step: 1, min: 0 }
    ]
  },
  {
    title: 'Settlement and compliance capacity',
    controls: [
      { key: 'settlementMinutesPerContractorPerMonth', label: 'Settlement minutes / contractor / month', step: 5, min: 0 },
      { key: 'settlementCapacityMinutesPerMonth', label: 'Settlement staff minutes / month', step: 60, min: 0 },
      { key: 'complianceMinutesPerContractorPerMonth', label: 'Compliance minutes / contractor / month', step: 5, min: 0 },
      { key: 'complianceCapacityMinutesPerMonth', label: 'Compliance staff minutes / month', step: 60, min: 0 }
    ]
  },
  {
    title: 'Support capacity',
    controls: [
      { key: 'supportTicketsPerContractorPerMonth', label: 'Support tickets / contractor / month', step: 0.1, min: 0 },
      { key: 'supportMinutesPerTicket', label: 'Minutes / support ticket', step: 5, min: 0 },
      { key: 'supportCapacityMinutesPerMonth', label: 'Support staff minutes / month', step: 60, min: 0 }
    ]
  }
];

const defaultInput: CommercialCapacityInput = {
  months: 12,
  startingContractors: 0,
  targetContractors: 25,
  initialEquipmentInventory: 2,
  equipmentPlacementsPerMonth: 2,
  onboardingCapacityPerMonth: 4,
  settlementMinutesPerContractorPerMonth: 180,
  settlementCapacityMinutesPerMonth: 9600,
  complianceMinutesPerContractorPerMonth: 120,
  complianceCapacityMinutesPerMonth: 4800,
  supportTicketsPerContractorPerMonth: 1.2,
  supportMinutesPerTicket: 45,
  supportCapacityMinutesPerMonth: 7200
};

function bottleneckTone(bottleneck: string) {
  if (bottleneck === 'demand satisfied') return 'green' as const;
  if (bottleneck === 'equipment availability') return 'amber' as const;
  return 'red' as const;
}

function utilizationLabel(value: number | null) {
  return value === null ? 'no staffed capacity' : `${value}%`;
}

export function sustainableContractorLimitLabel(value: number) {
  return Number.isFinite(value) ? value.toLocaleString() : 'uncapped';
}

export function CommercialCapacitySimulator() {
  const [input, setInput] = useState<CommercialCapacityInput>(defaultInput);
  const simulation = useMemo(() => {
    try {
      return { result: simulateCommercialCapacity(input), error: null };
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : 'invalid capacity assumptions' };
    }
  }, [input]);

  function update(key: keyof CommercialCapacityInput, value: number) {
    setInput((current) => ({ ...current, [key]: value }));
  }

  const result = simulation.result;
  const finalMonth = result?.months.at(-1);

  return <div className="space-y-5">
    <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm text-foreground">
      <strong>Synthetic commercial scaling model.</strong> It estimates operational onboarding, equipment-availability, settlement, compliance, and support capacity only. It does not purchase equipment, commit capital, enroll contractors, approve financing, or represent demand/revenue as guaranteed.
    </div>
    <div className="grid gap-4 xl:grid-cols-3">
      {controlGroups.map((group) => <section key={group.title} className="rounded-2xl border border-border bg-panel/40 p-4">
        <h3 className="text-sm font-bold">{group.title}</h3>
        <div className="mt-3 grid gap-3">
          {group.controls.map((control) => <label key={control.key} className="block text-xs font-semibold text-foreground">
            <span className="mb-1 block">{control.label}</span>
            <input aria-label={`${control.label} capacity input`} className={inputClass} type="number" min={control.min} max={control.max} step={control.step} value={input[control.key]} onChange={(event) => update(control.key, Number(event.target.value))} />
          </label>)}
        </div>
      </section>)}
    </div>
    {simulation.error ? <div role="alert" className="rounded-2xl border border-danger/40 bg-danger/10 p-4 text-sm text-foreground"><strong>Invalid capacity assumptions.</strong> {simulation.error}</div> : null}
    {result ? <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Sustainable contractor limit</div><div className="mt-1 text-2xl font-bold">{sustainableContractorLimitLabel(result.sustainableContractorLimit)}</div><div className="mt-1 text-xs text-muted">staffing-constrained maximum</div></div>
        <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Ending contractors</div><div className="mt-1 text-2xl font-bold">{result.endingContractors}</div><div className="mt-1 text-xs text-muted">after {input.months} months</div></div>
        <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Target gap</div><div className="mt-1 text-2xl font-bold">{result.targetGap}</div><div className="mt-1 text-xs text-muted">contractors below target</div></div>
        <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Target reached</div><div className="mt-1 text-2xl font-bold">{result.firstMonthTargetReached === null ? 'not reached' : result.firstMonthTargetReached === 0 ? 'already at target' : `month ${result.firstMonthTargetReached}`}</div><div className="mt-1 text-xs text-muted">within projection horizon</div></div>
        <div className="rounded-xl border border-border bg-panel/60 p-3"><div className="text-xs font-semibold uppercase text-muted">Final bottleneck</div><div className="mt-1 text-2xl font-bold">{finalMonth?.bottlenecks.join(' + ') ?? '—'}</div><div className="mt-1 text-xs text-muted">synthetic operational constraint</div></div>
      </div>
      <div className="max-w-full overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Commercial scaling month-by-month capacity table">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <caption className="sr-only">Month-by-month commercial capacity simulation</caption>
          <thead><tr className="bg-panel/90 text-left text-[11px] uppercase tracking-wide text-muted">{['Month', 'Added', 'Contractors', 'Equipment inventory', 'Bottleneck', 'Settlement utilization', 'Compliance utilization', 'Support utilization'].map((header) => <th key={header} className="border-b border-border px-3 py-2.5">{header}</th>)}</tr></thead>
          <tbody>{result.months.map((month) => <tr key={month.month} className="border-b border-border/70 last:border-0">
            <td className="px-3 py-2.5 font-semibold">{month.month}</td>
            <td className="px-3 py-2.5">{month.addedContractors}</td>
            <td className="px-3 py-2.5">{month.endingContractors}</td>
            <td className="px-3 py-2.5">{month.endingEquipmentInventory}</td>
            <td className="px-3 py-2.5"><Pill tone={bottleneckTone(month.bottleneck)}>{month.bottlenecks.join(' + ')}</Pill></td>
            <td className="px-3 py-2.5">{utilizationLabel(month.settlementUtilizationPercent)}</td>
            <td className="px-3 py-2.5">{utilizationLabel(month.complianceUtilizationPercent)}</td>
            <td className="px-3 py-2.5">{utilizationLabel(month.supportUtilizationPercent)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </> : null}
  </div>;
}
