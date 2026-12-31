import { NextResponse } from 'next/server';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';
import { getPerformanceProfitabilityRows } from '@/lib/performance/financial-correlation';
import { performanceRowsToXlsx } from '@/lib/performance/reports';

export async function GET(request: Request) {
  await requireManagementContext('performance.analytics.read');
  const context = await requireManagementContext('reports.export_scoped');
  const { rows, rowCount } = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`insert into performance_access_logs(organization_id,actor_user_id,actor_type,purpose,resource_type,access_type) values($1,$2,'management',$3,'performance_profitability_report','export')`, [context.organizationId, context.session.userId, 'synthetic performance profitability XLSX export']);
    const rows = await getPerformanceProfitabilityRows(db, context.organizationId);
    return { rows, rowCount: rows.length };
  });
  // Controlled-export governance: bulk performance exports are inside the
  // anti-exfiltration regime at organization grain for management actors. The
  // guard runs before byte generation so a rejected export is never generated.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', grain: 'organization', rowCount, artifact: 'performance_profitability', format: 'xlsx'});
  if (!guard.allowed) return new NextResponse(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const workbook = await performanceRowsToXlsx(rows);
  const requestId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, artifact: 'performance_profitability', format: 'xlsx', purpose: exportPurpose(new URL(request.url).searchParams.get('purpose')), grain: 'organization', rowCount, byteLength: workbook.length, artifactHash: fingerprintExportContent(workbook) });
  });
  return new NextResponse(new Uint8Array(workbook), { headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'content-disposition': 'attachment; filename="synthetic-performance-profitability.xlsx"', 'cache-control': 'private,no-store', 'x-content-type-options': 'nosniff', 'x-request-id': requestId } });
}
