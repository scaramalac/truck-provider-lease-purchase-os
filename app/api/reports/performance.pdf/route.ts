import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { getPerformanceProfitabilityRows } from '@/lib/performance/financial-correlation';
import { performanceRowsToPdf } from '@/lib/performance/reports';

export async function GET() {
  await requireManagementContext('performance.analytics.read');
  const context = await requireManagementContext('reports.export_scoped');
  const pdf = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`insert into performance_access_logs(organization_id,actor_user_id,actor_type,purpose,resource_type,access_type) values($1,$2,'management',$3,'performance_profitability_report','export')`, [context.organizationId, context.session.userId, 'synthetic performance profitability PDF export']);
    return performanceRowsToPdf(await getPerformanceProfitabilityRows(db, context.organizationId));
  });
  return new Response(new Uint8Array(pdf), { headers: { 'content-type': 'application/pdf', 'content-disposition': 'attachment; filename="synthetic-performance-profitability.pdf"', 'cache-control': 'private,no-store', 'x-content-type-options': 'nosniff' } });
}
