import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization } from './helpers';

const requiredPortalContractors = [
  [1, 'One'],
  [2, 'Two'],
  [3, 'Three'],
  [4, 'Four']
] as const;

describe('freeze seed readiness', () => {
  it('seeds at least four active consent-clean portal contractor subjects', async () => {
    const organizationId = await firstOrganization();
    const portalRows = await systemDb(async (db) => db.query<{
      legal_name: string;
      contractor_email: string;
      portal_status: string;
      user_id: string;
      consent_count: string;
    }>(
      `select distinct on (u.email)
              c.legal_name,c.email contractor_email,cu.portal_status,cu.user_id::text,count(ecr.id)::text consent_count
         from contractors c
         join contractor_users cu on cu.contractor_id=c.id and cu.organization_id=c.organization_id
         join users u on u.id=cu.user_id
         left join electronic_consent_records ecr on ecr.contractor_id=c.id and ecr.organization_id=c.organization_id
        where c.organization_id=$1
          and c.legal_name in ('Synthetic Contractor 1 LLC','Synthetic Contractor 2 LLC','Synthetic Contractor 3 LLC','Synthetic Contractor 4 LLC')
          and u.email in ('synthetic.contractor1@example.invalid','synthetic.contractor2@example.invalid','synthetic.contractor3@example.invalid','synthetic.contractor4@example.invalid')
        group by c.id,c.legal_name,c.email,cu.portal_status,cu.user_id,u.email
        order by u.email,c.legal_name`,
      [organizationId]
    ));

    expect(portalRows.rows).toHaveLength(4);
    for (const [rowIndex, [index]] of requiredPortalContractors.entries()) {
      expect(portalRows.rows[rowIndex]).toMatchObject({
        legal_name: `Synthetic Contractor ${index} LLC`,
        contractor_email: `synthetic.contractor${index}@example.invalid`,
        portal_status: 'active',
        consent_count: '0'
      });
    }
    expect(new Set(portalRows.rows.map((row) => row.user_id)).size).toBe(4);

    const identities = await withDbContext({ actorType: 'system', organizationId }, async (db) => db.query<{
      user_id: string;
      email: string;
      full_name: string;
      status: string;
    }>(
      `select user_id::text,email,full_name,status
         from auth_identity_user_projection(null::text,$1,$2::uuid[],true,true)`,
      [organizationId, portalRows.rows.map((row) => row.user_id)]
    ));
    const identityByEmail = new Map(identities.rows.map((row) => [row.email, row]));
    const portalByEmail = new Map(portalRows.rows.map((row) => [row.contractor_email, row]));
    expect(identities.rows).toHaveLength(4);
    for (const [index, ordinal] of requiredPortalContractors) {
      const email = `synthetic.contractor${index}@example.invalid`;
      const identity = identityByEmail.get(email);
      expect(identity).toMatchObject({
        full_name: `Synthetic Contractor ${ordinal}`,
        status: 'active'
      });
      expect(identity?.user_id).toBe(portalByEmail.get(email)?.user_id);
    }
  });
});
