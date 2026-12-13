import { Pill } from '@/components/ui/primitives';

function money(value: unknown) {
  return `$${(Number(value ?? 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

type Statement = Record<string, string | number | null>;
type Line = Record<string, string | number | null>;

export function SettlementStatementDocument({ statement, lines, freight, reconciliation }: { statement: Statement; lines: Line[]; freight: Line[]; reconciliation?: Line[] }) {
  const positiveLines = lines.filter((line) => Number(line.amount_cents) >= 0);
  const deductionLines = lines.filter((line) => Number(line.amount_cents) < 0);
  return <div className="mx-auto max-w-5xl space-y-6 bg-white p-6 text-slate-950 print:p-0">
    <header className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-slate-900 pb-5">
      <div><p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Truck Provider LLC</p><h1 className="mt-2 text-3xl font-bold">Contractor Settlement Statement</h1><p className="mt-1 text-sm text-slate-600">601 N East St, Gardner, IL 60424 · synthetic development statement</p></div>
      <div className="text-right"><Pill tone={statement.status === 'posted' ? 'green' : 'amber'}>{String(statement.status)}</Pill><p className="mt-2 text-sm font-semibold">Payment due: {statement.payment_due_date ?? 'not yet determined'}</p><p className="text-xs text-slate-500">Statement ID {String(statement.id).slice(0, 8)}</p></div>
    </header>
    <section className="grid gap-4 md:grid-cols-3">
      <div className="rounded-xl border p-4"><p className="text-xs uppercase text-slate-500">Contractor</p><p className="mt-1 font-semibold">{statement.legal_name}</p></div>
      <div className="rounded-xl border p-4"><p className="text-xs uppercase text-slate-500">Settlement period</p><p className="mt-1 font-semibold">{statement.period_start} – {statement.period_end}</p></div>
      <div className="rounded-xl border p-4"><p className="text-xs uppercase text-slate-500">Net settlement</p><p className="mt-1 text-2xl font-bold">{money(statement.net_settlement_cents)}</p></div>
    </section>
    <section><h2 className="text-lg font-bold">Compensation</h2><div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Compensation lines"><table className="mt-2 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">Description</th><th>Type</th><th className="text-right">Amount</th></tr></thead><tbody>{positiveLines.map((line) => <tr className="border-b" key={String(line.id)}><td className="py-2">{line.description}</td><td>{line.line_type}</td><td className="text-right">{money(line.amount_cents)}</td></tr>)}</tbody></table></div></section>
    <section><h2 className="text-lg font-bold">Deductions and contractor-owned reserve contributions</h2><div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Deduction and reserve lines"><table className="mt-2 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">Description</th><th>Type</th><th>Documented basis</th><th className="text-right">Amount</th></tr></thead><tbody>{deductionLines.map((line) => <tr className="border-b" key={String(line.id)}><td className="py-2">{line.description}</td><td>{line.line_type}</td><td className="max-w-sm text-xs">{line.contractual_basis ?? 'configured program term'}</td><td className="text-right">{money(line.amount_cents)}</td></tr>)}</tbody></table></div></section>
    <section className="grid gap-4 md:grid-cols-2"><div><h2 className="text-lg font-bold">Freight control totals</h2><div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Freight control totals"><table className="mt-2 w-full text-sm"><tbody>{freight.map((row) => <tr className="border-b" key={String(row.id)}><td className="py-2">{row.external_record_id}<br /><span className="text-xs text-slate-500">{row.freight_date}</span></td><td className="text-right">{money(row.linehaul_cents)} linehaul<br />{money(row.accessorial_cents)} accessorial</td></tr>)}</tbody></table></div></div><div><h2 className="text-lg font-bold">{reconciliation ? 'Reconciliation' : 'Settlement summary'}</h2><div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Reconciliation records"><table className="mt-2 w-full text-sm"><tbody>{(reconciliation ?? []).map((row, index) => <tr className="border-b" key={index}><td className="py-2">{row.reconciliation_type}</td><td>variance {money(row.variance_cents)}</td><td className="text-right font-semibold">{row.status}</td></tr>)}</tbody></table></div><div className="mt-4 rounded-xl bg-slate-100 p-4 text-sm"><p>Gross linehaul: <strong>{money(statement.gross_linehaul_cents)}</strong></p><p>Accessorial pass-through: <strong>{money(statement.accessorial_pass_through_cents)}</strong></p><p>Contractor compensation: <strong>{money(statement.contractor_compensation_cents)}</strong></p><p>Total deductions/reserves: <strong>{money(statement.total_deductions_cents)}</strong></p><p className="mt-2 text-lg">Net settlement: <strong>{money(statement.net_settlement_cents)}</strong></p></div></div></section>
    <footer className="border-t pt-4 text-xs text-slate-500">Synthetic development artifact. This statement does not authorize payment, move funds, or represent final production legal/accounting approval. Rounding rule: exact integer cents; percentage compensation rounded half-up once.</footer>
  </div>;
}
