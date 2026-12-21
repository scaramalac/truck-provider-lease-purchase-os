import type { PoolClient } from 'pg';

const TAX_DEADLINE_RECIPIENT_ROLES = ['compliance', 'financial_controller', 'company_owner'];

export async function createTaxDeadlineNotification(
  db: Pick<PoolClient, 'query'>,
  organizationId: string,
  filingId: string,
  sessionTokenHash: string | null
) {
  await db.query(
    `insert into notifications(organization_id,recipient_user_id,severity,title,body,action_url)
     select $1,recipient.user_id,case when f.due_date < current_date then 'critical' else 'warning' end,
            'Ancillary tax/permit deadline ' || f.jurisdiction_code || ' ' || f.program_type || ' ' || f.id::text,
            'Synthetic filing deadline ' || coalesce(f.due_date::text,'not set') || '; verify jurisdiction applicability, evidence, reconciliation, and pass-through allocation. This alert must never automate punitive contractor action.',
            '/compliance'
       from tax_compliance_filings f
       cross join lateral (
         select projection.user_id,projection.created_at
           from auth_identity_authority_projection($3,$1,null,null,$4::text[],null) projection
       ) recipient
      where f.id=$2 and f.organization_id=$1 and f.due_date is not null and f.due_date <= current_date + interval '14 days'
        and f.status not in ('filed','accepted','cancelled','not_applicable')
        and not exists (select 1 from notifications n where n.organization_id=f.organization_id and n.recipient_user_id=recipient.user_id and n.title='Ancillary tax/permit deadline ' || f.jurisdiction_code || ' ' || f.program_type || ' ' || f.id::text)
      order by recipient.created_at,recipient.user_id`,
    [organizationId, filingId, sessionTokenHash, TAX_DEADLINE_RECIPIENT_ROLES]
  );
}
