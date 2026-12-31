import PDFDocument from 'pdfkit';
import { pdfBoldFont, pdfRegularFont } from '@/lib/pdf-fonts';
import { requireContractorContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';

export async function GET(request: Request) {
  const context = await requireContractorContext('performance.read_self');
  const data = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    await db.query(`insert into performance_access_logs(organization_id,actor_user_id,actor_type,purpose,resource_type,contractor_id,access_type) values($1,$2,'contractor',$3,'contractor_performance_report',$4,'download')`, [context.organizationId, context.session.userId, 'contractor personal synthetic performance PDF download', context.contractorId]);
    const snapshot = await db.query(`select id,period_start::text,period_end::text,final_score::text,grade,rating_status,coverage_percent::text,safety_ceiling::text from performance_score_snapshots where organization_id=$1 and contractor_id=$2 and subject_type='contractor' and period_type='rolling_90' order by period_end desc limit 1`, [context.organizationId, context.contractorId]);
    const current = snapshot.rows[0];
    const metrics = current ? await db.query(`select category_code,metric_code,max_points::text,earned_points::text,confidence_status,improvement_explanation from performance_metric_results where organization_id=$1 and snapshot_id=$2 order by category_code,metric_code limit 40`, [context.organizationId, current.id]) : { rows: [] as Record<string,string>[] };
    return { current, metrics: metrics.rows };
  });
  // Controlled-export governance: the contractor-facing scorecard export is
  // inside the anti-exfiltration regime at contractor grain. The guard runs
  // before byte generation so a rejected export is never generated.
  const rowCount = data.metrics.length + (data.current ? 1 : 0);
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'contractor', grain: 'contractor', rowCount, artifact: 'contractor_performance_report', format: 'pdf', contractorId: context.contractorId});
  if (!guard.allowed) return new Response(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const pdf = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'letter', font: pdfRegularFont, margins: { top: 52, bottom: 52, left: 52, right: 52 } });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.font(pdfBoldFont).fontSize(16).text('My Synthetic Performance Scorecard', { align: 'center' });
    doc.moveDown();
    doc.font(pdfRegularFont).fontSize(10).text('Synthetic development report only. This is not an FMCSA/CSA/SMS, insurance or government rating and cannot by itself trigger termination, repossession, withheld compensation or other adverse action.');
    doc.moveDown();
    if (!data.current) {
      doc.text('No scorecard is available. Missing information is not treated as perfect or failing performance.');
    } else {
      doc.font(pdfBoldFont).fontSize(12).text(`Period: ${data.current.period_start} – ${data.current.period_end}`);
      doc.font(pdfRegularFont).text(`Score: ${data.current.final_score ?? 'insufficient data'} / 100 · Grade/status: ${data.current.grade ?? data.current.rating_status} · Coverage: ${Number(data.current.coverage_percent).toFixed(0)}% · Safety ceiling: ${data.current.safety_ceiling}`);
      doc.moveDown();
      doc.font(pdfBoldFont).text('Metric explanations');
      for (const metric of data.metrics) {
        doc.font(pdfRegularFont).fontSize(8.5).text(`${metric.category_code} / ${metric.metric_code}: ${metric.earned_points ?? 'not scored'} of ${metric.max_points} points (${metric.confidence_status}). ${metric.improvement_explanation ?? 'Review source evidence for details.'}`, { width: 500 });
        doc.moveDown(0.2);
      }
    }
    doc.moveDown();
    doc.font(pdfBoldFont).text('Protected-process boundaries');
    doc.font(pdfRegularFont).fontSize(9).text('Planned home time, legally required rest, protected complaints, good-faith disputes, DataQs and lawful unsafe-load refusals are not penalties. Missing company/system data reduces confidence rather than becoming a violation or clean performance. Equipment allegations require verified attribution and preventability review.');
    doc.end();
  });
  const requestId = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'contractor', contractorId: context.contractorId, artifact: 'contractor_performance_report', format: 'pdf', purpose: exportPurpose(new URL(request.url).searchParams.get('purpose'), 'contractor_self_service'), grain: 'contractor', rowCount, byteLength: pdf.length, artifactHash: fingerprintExportContent(pdf) });
  });
  return new Response(new Uint8Array(pdf), { headers: { 'content-type': 'application/pdf', 'content-disposition': 'attachment; filename="my-synthetic-performance-scorecard.pdf"', 'cache-control': 'private,no-store', 'x-content-type-options': 'nosniff', 'x-request-id': requestId } });
}
