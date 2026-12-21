import { NextResponse } from 'next/server';
import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { csvEscape } from '@/lib/finance/exporters';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) return new NextResponse('Unauthorized', { status: 401 });
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) return new NextResponse('Forbidden', { status: 403 });
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  if (!context.organizationId || !context.permissions.has('ancillary.read') || !context.permissions.has('reports.export_scoped')) return new NextResponse('Forbidden', { status: 403 });
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => ({
    services: await db.query(
      `select s.service_key,s.name,s.category,le.legal_name responsible_entity,
              count(distinct ce.contractor_service_election_id)::text participants,
              coalesce(sum(ce.contractor_charge_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text billable,
              coalesce(sum(ce.government_fee_cents+ce.premium_reimbursement_cents+ce.tax_collected_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text pass_through,
              coalesce(sum(ce.commercial_revenue_cents+ce.commission_revenue_cents+ce.referral_revenue_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text commercial,
              coalesce(sum(ce.direct_cost_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text direct_cost,
              coalesce(sum(ce.gross_contribution_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text gross_contribution,
              coalesce(sum(ce.net_contribution_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text net_contribution,
              coalesce(sum(ce.refund_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text refunds
         from ancillary_service_catalog s
         join legal_entities le on le.id=s.responsible_legal_entity_id and le.organization_id=s.organization_id
         left join ancillary_service_charge_events ce on ce.service_catalog_id=s.id and ce.organization_id=s.organization_id
        where s.organization_id=$1 group by s.id,s.service_key,s.name,s.category,le.legal_name order by s.category,s.name`,
      [context.organizationId]
    ),
    entity: await db.query(
      `select le.legal_name,
              coalesce(sum(ce.commercial_revenue_cents+ce.commission_revenue_cents+ce.referral_revenue_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text commercial,
              coalesce(sum(ce.net_contribution_cents) filter(where ce.status not in ('cancelled','reversed')),0)::text net_contribution
         from legal_entities le left join ancillary_service_charge_events ce on ce.responsible_legal_entity_id=le.id and ce.organization_id=le.organization_id
        where le.organization_id=$1 group by le.legal_name order by le.legal_name`,
      [context.organizationId]
    )
  }));
  const rows: unknown[][] = [
    ['ancillary_service_key','service','category','responsible_entity','participants','billable_cents','pass_through_cents','commercial_revenue_cents','direct_cost_cents','gross_contribution_cents','net_contribution_cents','refund_cents'],
    ...data.services.rows.map((row) => [row.service_key,row.name,row.category,row.responsible_entity,row.participants,row.billable,row.pass_through,row.commercial,row.direct_cost,row.gross_contribution,row.net_contribution,row.refunds]),
    [],
    ['legal_entity','commercial_revenue_cents','net_contribution_cents'],
    ...data.entity.rows.map((row) => [row.legal_name,row.commercial,row.net_contribution]),
    [],
    ['boundary','Synthetic export reconciles to ancillary dashboard aggregate definitions. Government/premium pass-throughs and refunds are reported separately, and refundable deposits are not profit.']
  ];
  // The guard runs before byte generation so a rejected export is never generated.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId!, actorUserId: session.userId, actorType: 'management', grain: 'organization', rowCount: rows.length });
  if (!guard.allowed) return new NextResponse(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const body = rows.map((row) => row.map(csvEscape).join(',')).join('\n') + '\n';
  const requestId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId!, actorUserId: session.userId, artifact: 'ancillary_revenue_control_report', format: 'csv', purpose: exportPurpose(new URL(request.url).searchParams.get('purpose')), grain: 'organization', rowCount: rows.length, byteLength: Buffer.byteLength(body, 'utf8'), artifactHash: fingerprintExportContent(body) });
  });
  return new NextResponse(body, { headers: { 'content-type': 'text/csv', 'content-disposition': 'attachment; filename="ancillary-revenue-control-report.csv"', 'cache-control': 'private,no-store', 'x-request-id': requestId } });
}
