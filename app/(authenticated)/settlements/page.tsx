import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { approveSettlementAction, createFreightTransactionAction, createSettlementDraftAction, postSettlementAction, reverseSettlementAction } from '@/lib/actions/settlements';
import { buttonClass, Card, DataTable, Field, Pill, inputClass } from '@/components/ui/primitives';
import { InteractiveTable } from '@/components/ui/interactive-table';
import { ConfirmSubmitButton } from '@/components/ui/confirm-submit-button';

function money(value: unknown) {
  return value == null ? '—' : `$${(Number(value) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function SettlementsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('settlement.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractors = await db.query(`select id,legal_name from contractors order by created_at desc limit 100`);
    const contracts = await db.query(
      `select ci.id,ci.contractor_id,c.legal_name,po.label,po.contractor_percent::text,ci.status
         from contract_instances ci join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id
         join program_options po on po.config_version_id=ci.config_version_id and po.organization_id=ci.organization_id and po.code=ci.program_option_code
        where ci.organization_id=$1 order by ci.created_at desc limit 100`, [context.organizationId]
    );
    const freight = await db.query(`select f.id,c.legal_name,f.external_record_id,f.freight_date::text,f.linehaul_cents::text,f.accessorial_cents::text,f.loaded_miles::text,f.empty_miles::text,f.status,f.settlement_statement_id from freight_transactions f join contractors c on c.id=f.contractor_id and c.organization_id=f.organization_id where f.organization_id=$1 order by f.created_at desc limit 100`, [context.organizationId]);
    const settlements = await db.query(
      `select ss.id,c.legal_name,ss.period_start::text,ss.period_end::text,ss.status,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text,ss.payment_due_date::text,ss.negative_handling,ss.journal_entry_id,ss.synthetic
         from settlement_statements ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
        where ss.organization_id=$1 order by ss.created_at desc limit 100`, [context.organizationId]
    );
    const lines = await db.query(`select sl.line_type,sl.description,sl.amount_cents::text,sl.contractual_basis,ss.id statement_id from settlement_lines sl join settlement_statements ss on ss.id=sl.settlement_statement_id and ss.organization_id=sl.organization_id where sl.organization_id=$1 order by sl.created_at desc limit 150`, [context.organizationId]);
    const reconciliations = await db.query(`select reconciliation_type,period_start::text,period_end::text,source_control_total_cents::text,ledger_control_total_cents::text,variance_cents::text,status from reconciliation_records where organization_id=$1 order by created_at desc limit 50`, [context.organizationId]);
    return { contractors, contracts, freight, settlements, lines, reconciliations };
  });
  const banners: Record<string, string> = {
    'duplicate-freight': 'Freight transaction rejected: this external record/revision already exists for the contractor.',
    'duplicate-settlement': 'Settlement rejected: a statement or deduction source reference already exists.',
    'no-approved-freight': 'No approved unallocated freight transactions exist for that contractor, contract, and period.',
    'deduction-basis-required': 'Deduction rejected: documented contractual or legal basis is required.',
    'not-approvable': 'Only draft or pending-review settlements can be approved.',
    'separation-of-duties': 'The preparer cannot approve the same settlement.',
    'negative-handling-required': 'Negative settlements require an approved handling method before approval.',
    'not-postable': 'Only approved unposted settlements can be posted.',
    'closed-or-missing-period': 'Posting blocked because the accounting period is missing or closed.'
  };
  const settlementTableRows = data.settlements.rows.map((row) => ({
    id: row.id,
    searchText: [row.legal_name, row.period_start, row.period_end, row.status, row.negative_handling, row.synthetic ? 'synthetic' : 'production'].filter(Boolean).join(' '),
    sortValues: [row.legal_name, row.period_start, row.status, Number(row.gross_linehaul_cents), Number(row.accessorial_pass_through_cents), Number(row.contractor_compensation_cents), Number(row.total_deductions_cents), Number(row.net_settlement_cents), row.payment_due_date ?? '', row.negative_handling ?? '', row.journal_entry_id ? 'posted balanced entry' : '', ''],
    cells: [
      row.legal_name, `${row.period_start} – ${row.period_end}`, <span key={row.id}><Pill tone={row.status === 'posted' ? 'green' : row.status === 'approved' ? 'blue' : 'amber'}>{row.status}</Pill>{row.synthetic ? <><br /><Pill tone="amber">synthetic</Pill></> : null}</span>, money(row.gross_linehaul_cents), money(row.accessorial_pass_through_cents), money(row.contractor_compensation_cents), money(row.total_deductions_cents), money(row.net_settlement_cents), row.payment_due_date ?? '—', row.negative_handling ?? '—', row.journal_entry_id ? 'posted balanced entry' : '—',
      <span key={`${row.id}-actions`} className="space-y-2"><a className="block font-semibold text-primary" href={`/settlements/${row.id}`}>View statement</a>
        {row.status === 'draft' && context.permissions.has('settlement.approve') ? <form action={approveSettlementAction} className="flex gap-2"><input type="hidden" name="settlementId" value={row.id} /><select aria-label="Negative settlement handling" className="input-compact" name="negativeHandling"><option value="">negative handling</option><option value="carrier_receivable">carrier receivable</option><option value="deduct_future_settlement">deduct future settlement</option></select><button className="text-primary" type="submit">Approve</button></form> : null}
        {row.status === 'approved' && context.permissions.has('settlement.post') ? <form action={postSettlementAction}><input type="hidden" name="settlementId" value={row.id} /><button className="text-primary" type="submit">Post ledger</button></form> : null}
        {row.status === 'posted' && context.permissions.has('settlement.correct') ? <form action={reverseSettlementAction} className="flex gap-1"><input type="hidden" name="settlementId" value={row.id} /><input aria-label="Reversal reason" className="w-32 input-compact" name="reversalReason" placeholder="reason" required /><ConfirmSubmitButton className="text-primary" confirmLabel="Confirm reversal" message="Reverse this posted settlement? The original ledger history remains immutable and a reversal entry will be posted.">Reverse</ConfirmSubmitButton></form> : null}
      </span>
    ]
  }));
  return <div className="space-y-6">
    <div><Pill tone="red">Real settlement posting disabled</Pill><h1 className="mt-3 text-3xl font-bold">Settlements</h1><a className="mt-2 inline-block text-sm font-semibold text-primary" href="/api/finance/general-ledger.csv">Export synthetic general ledger CSV</a><p className="mt-2 max-w-4xl text-sm text-muted">Synthetic settlement workflow with freight control totals, approved-program compensation, documented deduction bases, separation of duties, exact integer-cent ledger posting, reconciliation records, and 15-day payment deadline tracking.</p>{Object.entries(params).map(([key, value]) => key === 'error' && value ? <p key={key} className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{banners[value] ?? value}</p> : null)}{params.freight ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic freight transaction recorded for settlement review.</p> : null}{params.draft ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic settlement draft created and reconciled to source freight.</p> : null}{params.approved ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Settlement approved.</p> : null}{params.posted ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Settlement posted to the balanced synthetic ledger.</p> : null}{params.reversed ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Settlement correction reversal posted; original history preserved.</p> : null}</div>

    <div className="grid gap-5 xl:grid-cols-2">
      {context.permissions.has('settlement.import') ? <Card title="Record synthetic freight transaction">
        <form action={createFreightTransactionAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Contractor"><select className={inputClass} name="contractorId" required>{data.contractors.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field>
          <Field label="Contract"><select className={inputClass} name="contractInstanceId" required>{data.contracts.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.label}</option>)}</select></Field>
          <Field label="External record ID"><input className={inputClass} name="externalRecordId" required /></Field>
          <Field label="Freight date"><input className={inputClass} name="freightDate" type="date" required /></Field>
          <Field label="Linehaul cents"><input className={inputClass} name="linehaulCents" inputMode="numeric" required /></Field>
          <Field label="Accessorial cents"><input className={inputClass} name="accessorialCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Loaded miles"><input className={inputClass} name="loadedMiles" inputMode="decimal" /></Field>
          <Field label="Empty miles"><input className={inputClass} name="emptyMiles" inputMode="decimal" /></Field>
          <Field label="Delivery documents submitted"><input className={inputClass} name="deliveryDocumentsSubmittedAt" type="date" /></Field>
          <div className="flex items-end"><button className={buttonClass} type="submit">Record freight</button></div>
        </form>
      </Card> : null}

      {context.permissions.has('settlement.draft') ? <Card title="Create synthetic weekly settlement draft">
        <p className="mb-3 text-xs text-muted">Program compensation, trailer rent, tractor payment, IRP, and ELD are calculated from the exact contract/program configuration. Accessorials pass through at 100%. Other deductions require cent amounts and documented authorization.</p>
        <form action={createSettlementDraftAction} className="grid gap-3 md:grid-cols-2">
          <Field label="Contractor"><select className={inputClass} name="contractorId" required>{data.contractors.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name}</option>)}</select></Field>
          <Field label="Contract"><select className={inputClass} name="contractInstanceId" required>{data.contracts.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} — {row.label}</option>)}</select></Field>
          <Field label="Period start"><input className={inputClass} name="periodStart" type="date" required /></Field>
          <Field label="Period end"><input className={inputClass} name="periodEnd" type="date" required /></Field>
          <Field label="Fuel administration cents"><input className={inputClass} name="fuelAdministrationChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Fuel basis"><input className={inputClass} name="fuelAdministrationBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Insurance cents"><input className={inputClass} name="insuranceChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Insurance basis"><input className={inputClass} name="insuranceBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="IFTA administration cents"><input className={inputClass} name="iftaAdministrationChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="IFTA administration basis"><input className={inputClass} name="iftaAdministrationBasis" placeholder="Enrollment/version required when nonzero" /></Field>
          <Field label="Supplemental insurance cents"><input className={inputClass} name="supplementalInsuranceChargeCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Supplemental insurance basis"><input className={inputClass} name="supplementalInsuranceBasis" placeholder="Voluntary enrollment required when nonzero" /></Field>
          <Field label="Other authorized deduction cents"><input className={inputClass} name="authorizedDeductionCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Other deduction contractual/legal basis"><input className={inputClass} name="authorizedDeductionBasis" placeholder="Required when other deduction is nonzero" /></Field>
          <Field label="Maintenance reserve cents"><input className={inputClass} name="maintenanceReserveContributionCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Maintenance reserve basis"><input className={inputClass} name="maintenanceReserveBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Tire reserve cents"><input className={inputClass} name="tireReserveContributionCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Tire reserve basis"><input className={inputClass} name="tireReserveBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Security escrow cents"><input className={inputClass} name="escrowContributionCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Security escrow basis"><input className={inputClass} name="escrowBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Adjustment credit cents"><input className={inputClass} name="adjustmentCreditCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Adjustment credit basis"><input className={inputClass} name="adjustmentCreditBasis" placeholder="Required when amount is nonzero" /></Field>
          <Field label="Adjustment debit cents"><input className={inputClass} name="adjustmentDebitCents" inputMode="numeric" defaultValue="0" /></Field>
          <Field label="Adjustment debit basis"><input className={inputClass} name="adjustmentDebitBasis" placeholder="Required when amount is nonzero" /></Field>
          <label className="flex items-center gap-2 text-sm"><input name="finalSettlement" type="checkbox" /> Final termination settlement</label>
          <div className="flex items-end"><button className={buttonClass} type="submit">Create draft</button></div>
        </form>
      </Card> : null}
    </div>

    <Card title="Settlement statements" subtitle="Search, filter, sort, paginate, tune columns and preserve row-level lifecycle actions"><InteractiveTable tableKey="settlement-statements" caption="Settlement statements" headers={['Contractor', 'Period', 'Status', 'Linehaul', 'Accessorial', 'Compensation', 'Deductions', 'Net', 'Payment due', 'Negative handling', 'Journal', 'Actions']} rows={settlementTableRows} emptyMessage="No settlement records match the current view" /></Card>

    <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Freight source transactions"><DataTable headers={['Contractor', 'Record', 'Date', 'Linehaul', 'Accessorial', 'Loaded/empty miles', 'Status']} rows={data.freight.rows.length ? data.freight.rows.map((row) => [row.legal_name, row.external_record_id, row.freight_date, money(row.linehaul_cents), money(row.accessorial_cents), `${row.loaded_miles ?? '—'} / ${row.empty_miles ?? '—'}`, row.status]) : [['—', 'No freight transactions yet', '—', '—', '—', '—', '—']]} /></Card>
      <Card title="Reconciliation control totals"><DataTable headers={['Type', 'Period', 'Source', 'Ledger/statement', 'Variance', 'Status']} rows={data.reconciliations.rows.length ? data.reconciliations.rows.map((row, index) => [row.reconciliation_type, `${row.period_start} – ${row.period_end}`, money(row.source_control_total_cents), money(row.ledger_control_total_cents), money(row.variance_cents), row.status]) : [['—', 'No reconciliation records yet', '—', '—', '—', '—']]} /></Card>
    </div>

    <Card title="Recent statement lines and deduction basis"><DataTable headers={['Type', 'Description', 'Amount', 'Documented basis']} rows={data.lines.rows.length ? data.lines.rows.map((row, index) => [row.line_type, row.description, money(row.amount_cents), row.contractual_basis ?? '—']) : [['—', 'No statement lines yet', '—', '—']]} /></Card>
  </div>;
}
