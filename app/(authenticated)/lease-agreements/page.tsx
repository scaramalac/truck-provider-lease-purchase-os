import Link from 'next/link';
import { requireManagementContext } from '@/lib/auth/guard';
import { isUuidString } from '@/lib/validation-guards';
import { withDbContext } from '@/lib/db';
import { createDraftContractAction } from '@/lib/actions/contracts';
import { Card, DataTable, Pill, inputClass, buttonClass, MetricCard, PageHeader, secondaryButtonClass } from '@/components/ui/primitives';
import { FileArchive, FileSignature, ShieldAlert } from 'lucide-react';
import { RefusalFallbackBanner } from '@/components/refusal-banner';

export default async function LeaseAgreementsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('contracts.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const optionsResult = await db.query(`select po.code,po.label,po.contractor_percent::text,po.gross_pool_percent::text,po.weekly_trailer_rent_cents,po.ordinary_trailer_tires_included,po.tractor_tires_included from program_options po where po.config_version_id=(select id from business_config_versions where organization_id=$1 order by created_at desc limit 1) order by po.code`, [context.organizationId]);
    const contractorsResult = await db.query(`select id,legal_name,status from contractors where synthetic=true order by legal_name`);
    const contractsResult = await db.query(
      `select ci.id,ci.status,ci.transaction_type,ci.contract_package_version,c.legal_name,ci.executable,ci.synthetic,ci.input_hash,ci.rendered_hash,ci.created_at,
              (select count(*)::text from contract_package_assemblies cpa where cpa.contract_instance_id=ci.id and cpa.organization_id=ci.organization_id) assembly_count
         from contract_instances ci join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id
        where ci.organization_id=$1 order by ci.created_at desc`,
      [context.organizationId]
    );
    const assembliesResult = await db.query(
      `select cpa.id,cpa.package_name,cpa.status,cpa.manifest_sha256,cpa.created_at,c.legal_name,d.original_filename,d.id document_object_id
         from contract_package_assemblies cpa join contractors c on c.id=cpa.contractor_id and c.organization_id=cpa.organization_id
         left join document_objects d on d.id=cpa.package_document_id and d.organization_id=cpa.organization_id
        where cpa.organization_id=$1 order by cpa.created_at desc limit 25`,
      [context.organizationId]
    );
    const assembliesCountResult = await db.query(`select count(*)::text count from contract_package_assemblies where organization_id=$1`, [context.organizationId]);
    const blockers = await db.query(`select count(*)::text count from management_decisions where organization_id=$1 and execution_blocking=true and status not in ('resolved','not_applicable')`, [context.organizationId]);
    const assembledId = typeof params.assembled === 'string' ? params.assembled : '';
    const assembledVerified = isUuidString(assembledId) ? (await db.query<{ id: string }>(`select id from contract_package_assemblies where id=$1 and organization_id=$2 limit 1`, [assembledId, context.organizationId])).rows.length > 0 : false;
    return { options: optionsResult, contractors: contractorsResult, contracts: contractsResult, assemblies: assembliesResult, assembliesTotalCount: assembliesCountResult.rows[0]!.count, blockers, assembledVerified, assembledDocumentCount: typeof params.documents === 'string' && /^[0-9]{1,4}$/.test(params.documents) ? params.documents : '' };
  });
  const canDraft = context.permissions.has('contracts.draft');
  const canGenerate = context.permissions.has('contracts.generate');
  return <div className="space-y-6">
    <RefusalFallbackBanner errorKey={params.error} coveredKeys={[]} className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />
    <PageHeader
      eyebrow={<Pill tone="red">Execution disabled pending counsel and launch gates</Pill>}
      title="Contract generation workspace"
      description="Guided synthetic drafting and package assembly for workflow validation. Generated packages are populated transaction-specific synthetic drafts, never executable production agreements."
      actions={<Link className={secondaryButtonClass} href="/legal-documents">Open legal library</Link>}
    />
    {data.assembledVerified ? <p role="alert" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Synthetic transaction-specific contract package assembled{data.assembledDocumentCount ? ` with ${data.assembledDocumentCount} applicable populated documents` : ''}. Generated packages are populated transaction-specific synthetic drafts, never executable production agreements.</p> : null}
    <div className="grid gap-4 sm:grid-cols-3">
      <MetricCard label="Execution blockers" value={data.blockers.rows[0]?.count ?? '0'} detail="unresolved decision-register items" tone="red" icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="Contract instances" value={data.contracts.rows.length} detail="synthetic drafts and lifecycle records" tone="violet" icon={<FileSignature className="h-5 w-5" />} />
      <MetricCard label="Package assemblies" value={data.assembliesTotalCount} detail={`hash-manifest ZIP assemblies; archive table shows most recent ${data.assemblies.rows.length}`} tone="cyan" icon={<FileArchive className="h-5 w-5" />} />
    </div>
    <Card title="Guided generation workflow" subtitle="A linear transaction workflow with immutable checkpoints; authorization controls remain enforced server-side">
      <ol className="grid gap-3 md:grid-cols-4">
        {[['1', 'Create draft', 'Select synthetic contractor and program option.'], ['2', 'Prepare transaction', 'Enter parties, equipment, economics and elections with validation.'], ['3', 'Generate package', 'Lock inputs, render immutable HTML/DOCX/PDF artifacts and manifest hashes.'], ['4', 'Review evidence', 'Inspect unresolved blockers before any external approval process.']].map(([step, title, text]) => <li key={step} className="rounded-2xl border border-border bg-panel/60 p-4"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{step}</div><div className="mt-3 text-sm font-bold">{title}</div><p className="mt-1 text-xs text-muted">{text}</p></li>)}
      </ol>
    </Card>
    <Card title="Canonical business program options"><DataTable headers={['Code', 'Program', 'Contractor', 'Carrier/economic pool', 'Trailer rent', 'Trailer tires', 'Tractor tires']} rows={data.options.rows.map((row) => [row.code, row.label, `${row.contractor_percent}%`, `${row.gross_pool_percent}%`, row.weekly_trailer_rent_cents ? `$${(row.weekly_trailer_rent_cents / 100).toFixed(0)}/week` : 'None', row.ordinary_trailer_tires_included ? 'Included' : 'Contractor responsibility/excluded', row.tractor_tires_included ? 'Included' : 'Contractor responsibility'])} /><p className="mt-3 text-xs text-muted">Contractor share is the stated percentage of documented linehaul revenue; documented customer-billed accessorials pass through at 100%.</p></Card>
    <Card title="Create synthetic draft contract">
      {canDraft ? <form action={createDraftContractAction} className="grid gap-3 md:grid-cols-[1fr_260px_auto]">
        <select aria-label="Synthetic contractor" className={inputClass} name="contractorId" required><option value="">Select synthetic contractor</option>{data.contractors.rows.map((row) => <option key={row.id} value={row.id}>{row.legal_name} ({row.status})</option>)}</select>
        <select aria-label="Canonical business program" className={inputClass} name="programCode" required><option value="">Select program</option>{data.options.rows.map((row) => <option key={row.code} value={row.code}>{row.label}</option>)}</select>
        <button className={buttonClass} type="submit">Create draft</button>
      </form> : <p className="text-sm text-muted">Your role does not include contract drafting permission.</p>}
      <p className="mt-3 text-xs text-muted">Transaction characterization remains counsel-unresolved. This workflow never creates a binding or production agreement.</p>
    </Card>
    <Card title="Contract lifecycle tracking"><DataTable headers={['Contractor', 'Status', 'Transaction type', 'Package version', 'Hashes', 'Assemblies', 'Package action']} rows={data.contracts.rows.length ? data.contracts.rows.map((row) => [
      row.legal_name,
      <span key={`${row.id}-status`}><Pill tone="amber">{row.status}</Pill><br /><span className="text-xs text-muted">{row.synthetic ? 'synthetic' : 'production'}</span></span>,
      row.transaction_type,
      row.contract_package_version,
      <code key={`${row.id}-hash`} className="text-xs">input {(row.input_hash ?? '—').slice(0, 12)}…<br />rendered {(row.rendered_hash ?? '—').slice(0, 12)}{row.rendered_hash ? '…' : ''}</code>,
      row.assembly_count,
      canGenerate ? <Link key={`${row.id}-prepare`} className="text-sm font-semibold text-primary" href={`/lease-agreements/${row.id}/prepare`}>Prepare transaction</Link> : '—'
    ]) : [['—', 'No contract instances yet', '—', '—', '—', '—', '—']]} /></Card>
    <Card title="Package assembly archive"><DataTable headers={['Contractor', 'Package', 'Status', 'Manifest hash', 'Created', 'Download']} rows={data.assemblies.rows.length ? data.assemblies.rows.map((row) => [
      row.legal_name,
      row.package_name,
      row.status,
      <code key={row.id} className="text-xs">{row.manifest_sha256.slice(0, 20)}…</code>,
      String(row.created_at),
      row.document_object_id ? <a key={row.id} className="text-primary" href={`/api/documents/${row.document_object_id}/download`}>{row.original_filename}</a> : '—'
    ]) : [['—', 'No packages assembled', '—', '—', '—', '—']]} /></Card>
    <Card title="Legal template library"><p className="text-sm text-muted">Review authoritative templates, redlines, dependencies, approvals, and decision blockers before assembling contract packages.</p><Link className="mt-3 inline-block text-sm font-semibold text-primary" href="/legal-documents">Open legal document library</Link></Card>
  </div>;
}
