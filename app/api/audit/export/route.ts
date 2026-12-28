import { NextResponse } from 'next/server';
import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';
import { csvEscape } from '@/lib/finance/exporters';

function validDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? '' : value;
}

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) return new NextResponse('Unauthorized', { status: 401 });
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) return new NextResponse('Forbidden', { status: 403 });
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  if (!context.organizationId || !context.permissions.has('audit.read_scoped') || !context.permissions.has('reports.export_scoped')) return new NextResponse('Forbidden', { status: 403 });
  const url = new URL(request.url);
  const action = url.searchParams.get('action') ?? '';
  const entityType = url.searchParams.get('entityType') ?? '';
  const dateFrom = validDateInput(url.searchParams.get('dateFrom') ?? '');
  const dateTo = validDateInput(url.searchParams.get('dateTo') ?? '');
  const rows = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query(
    `select created_at event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,contract_instance_id,request_id
     from audit_events where organization_id=$3 and ($1='' or action ilike '%'||$1||'%') and ($2='' or entity_type=$2)
       and ($4='' or created_at::date >= nullif($4,'')::date) and ($5='' or created_at::date <= nullif($5,'')::date)
     order by created_at desc limit 1000`,
    [action, entityType, context.organizationId, dateFrom, dateTo]
  ));
  const universe = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{ total: string }>(
    `select count(*)::text total from audit_events where organization_id=$1`, [context.organizationId]
  ));
  // The guard runs before byte generation so a rejected export is never generated.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: session.userId, actorType: 'management', grain: 'organization', rowCount: rows.rows.length });
  if (!guard.allowed) return new NextResponse(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const header = 'event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,contract_instance_id,request_id\n';
  const body = rows.rows.map((row) => [row.event_time,row.actor_type,row.action,row.entity_type,row.entity_id,row.approval_reference,row.application_version,row.business_config_version_id,row.contract_instance_id,row.request_id].map(csvEscape).join(',')).join('\n');
  // in-band metadata from request input must be structure-escaped: JSON encoding makes
  // newline/control-byte injection impossible inside the hash-authenticated artifact bytes.
  const filterDesc = JSON.stringify({ action: action || 'all', entityType: entityType || 'all', dateFrom: dateFrom || 'open', dateTo: dateTo || 'open' });
  const metaLine = `# export-meta: cap=1000 ordering=created_at_desc universe_count=${universe.rows[0]?.total ?? 'unknown'} filters=${filterDesc} chain_columns=omitted-filtered-export\n`;
  const content = metaLine + header + body + '\n';
  const requestId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId!, actorUserId: session.userId, artifact: 'audit_evidence', format: 'csv', purpose: exportPurpose(url.searchParams.get('purpose')), grain: 'organization', rowCount: rows.rows.length, byteLength: Buffer.byteLength(content, 'utf8'), artifactHash: fingerprintExportContent(content) });
  });
  return new NextResponse(content, { headers: { 'content-type': 'text/csv', 'content-disposition': 'attachment; filename="audit-evidence.csv"', 'cache-control': 'private,no-store', 'x-request-id': requestId } });
}
