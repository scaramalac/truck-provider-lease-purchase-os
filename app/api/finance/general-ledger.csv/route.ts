import { NextResponse } from 'next/server';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';
import { csvEscape } from '@/lib/finance/exporters';

export async function GET(request: Request) {
  const context = await requireManagementContext('reports.export_scoped');
  const rows = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query(
    `select je.entry_date::text,je.status entry_status,je.memo entry_memo,le.legal_name,ca.code account_code,la.name account_name,c.legal_name contractor_name,jl.debit_cents::text,jl.credit_cents::text,jl.memo line_memo,pb.source_type,pb.source_reference
       from journal_lines jl
       join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id
       join legal_entities le on le.id=je.legal_entity_id and le.organization_id=je.organization_id
       join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
       join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id
       join posting_batches pb on pb.id=je.posting_batch_id and pb.organization_id=je.organization_id
       left join contractors c on c.id=jl.contractor_id and c.organization_id=jl.organization_id
      where jl.organization_id=$1
      order by je.entry_date desc,je.created_at desc,jl.created_at
      limit 5000`, [context.organizationId]
  ));
  const universe = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ total: string }>(
    `select count(*)::text total from journal_lines where organization_id=$1`, [context.organizationId]
  ));
  // The guard runs before byte generation so a rejected export is never generated.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', grain: 'organization', rowCount: rows.rows.length, artifact: 'general_ledger', format: 'csv'});
  if (!guard.allowed) return new NextResponse(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const header = 'entry_date,entry_status,legal_entity,account_code,account_name,contractor,debit_cents,credit_cents,entry_memo,line_memo,source_type,source_reference\n';
  const body = rows.rows.map((row) => [row.entry_date,row.entry_status,row.legal_name,row.account_code,row.account_name,row.contractor_name,row.debit_cents,row.credit_cents,row.entry_memo,row.line_memo,row.source_type,row.source_reference].map(csvEscape).join(',')).join('\n');
  const metaLine = `# export-meta: cap=5000 ordering=entry_date_desc universe_count=${universe.rows[0]?.total ?? 'unknown'} filters=none\n`;
  const content = metaLine + header + body + (body ? '\n' : '');
  const requestId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, artifact: 'general_ledger', format: 'csv', purpose: exportPurpose(new URL(request.url).searchParams.get('purpose')), grain: 'organization', rowCount: rows.rows.length, byteLength: Buffer.byteLength(content, 'utf8'), artifactHash: fingerprintExportContent(content) });
  });
  return new NextResponse(content, { headers: { 'content-type': 'text/csv', 'content-disposition': 'attachment; filename="synthetic-general-ledger.csv"', 'cache-control': 'private,no-store', 'x-content-type-options': 'nosniff', 'x-request-id': requestId } });
}
