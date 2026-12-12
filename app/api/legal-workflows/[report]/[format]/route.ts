import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { getLegalReportRows, legalReportTitle, legalRowsToCsv, legalRowsToPdf, legalRowsToXlsx } from '@/lib/legal-workflow/reports';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';

const paramsSchema = z.object({
  report: z.enum(['inventory','dependency_matrix','readiness','audit']),
  format: z.enum(['csv','xlsx','pdf'])
});

export async function GET(request: Request, { params }: { params: Promise<{ report: string; format: string }> }) {
  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ error: 'unknown legal export' }, { status: 404 });
  await requireManagementContext('legal.evidence.read');
  const context = await requireManagementContext('reports.export_scoped');
  const { report, format } = parsed.data;
  const rows = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const data = await getLegalReportRows(db, context.organizationId, report);
    await recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, artifact: `legal_${report}`, format, purpose: exportPurpose(new URL(request.url).searchParams.get('purpose')), rowCount: data.length });
    return data;
  });
  const filename = `synthetic-legal-${report}.${format}`;
  const headers = { 'cache-control': 'private,no-store', 'x-content-type-options': 'nosniff' };
  if (format === 'csv') return new NextResponse(legalRowsToCsv(rows), { headers: { ...headers, 'content-type': 'text/csv', 'content-disposition': `attachment; filename="${filename}"` } });
  if (format === 'xlsx') return new NextResponse(new Uint8Array(await legalRowsToXlsx(rows, legalReportTitle(report))), { headers: { ...headers, 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'content-disposition': `attachment; filename="${filename}"` } });
  return new NextResponse(new Uint8Array(await legalRowsToPdf(rows, report)), { headers: { ...headers, 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="${filename}"` } });
}
