import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { getLegalReportRows, legalReportTitle, legalRowsToCsv, legalRowsToPdf, legalRowsToXlsx } from '@/lib/legal-workflow/reports';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';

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
  const rows = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => getLegalReportRows(db, context.organizationId, report));
  const filename = `synthetic-legal-${report}.${format}`;
  const headers = { 'cache-control': 'private,no-store', 'x-content-type-options': 'nosniff' };
  // The guard runs before byte generation: a rejected export must never be
  // generated, both because generation is the expensive resource the rate
  // limit protects and because governance requires rejection before existence.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', grain: 'organization', rowCount: rows.length, artifact: `legal_${report}`, format: format});
  if (!guard.allowed) return new NextResponse(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  // Content is generated before evidence recording so the artifact hash binds
  // the exact exported bytes rather than export metadata alone.
  let content: string | Uint8Array<ArrayBuffer>;
  let contentType: string;
  if (format === 'csv') {
    content = legalRowsToCsv(rows, report);
    contentType = 'text/csv';
  } else if (format === 'xlsx') {
    content = new Uint8Array(await legalRowsToXlsx(rows, legalReportTitle(report)));
    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  } else {
    content = new Uint8Array(await legalRowsToPdf(rows, report));
    contentType = 'application/pdf';
  }
  const bytes = typeof content === 'string' ? Buffer.from(content, 'utf8') : Buffer.from(content);
  const requestId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, artifact: `legal_${report}`, format, purpose: exportPurpose(new URL(request.url).searchParams.get('purpose')), grain: 'organization', rowCount: rows.length, byteLength: bytes.byteLength, artifactHash: fingerprintExportContent(bytes) });
  });
  // x-request-id threads the audit row's server-generated identity into the
  // response — server-authoritative correlation, certification-required.
  return new NextResponse(content, { headers: { ...headers, 'content-type': contentType, 'content-disposition': `attachment; filename="${filename}"`, 'x-request-id': requestId } });
}
