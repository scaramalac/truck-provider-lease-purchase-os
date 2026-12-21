import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization } from '../unit/helpers';

const requiredPortalContractors = [
  [1, 'One'],
  [2, 'Two'],
  [3, 'Three'],
  [4, 'Four']
] as const;

describe('freeze seed readiness', () => {
  it('seeds enough distinct active consent-clean portal subjects for all three chain modes plus a spare', async () => {
    const organizationId = await firstOrganization();
    const chainModes = ['complete', 'decline', 'suspend-then-consent'] as const;
    const minimumPortalSubjects = chainModes.length + 1;
    const portalRows = await systemDb(async (db) => db.query<{
      contractor_id: string;
      legal_name: string;
      contractor_email: string;
      portal_status: string;
      user_id: string;
      consent_count: string;
    }>(
      `select c.id::text contractor_id,c.legal_name,c.email contractor_email,cu.portal_status,cu.user_id::text,count(ecr.id)::text consent_count
         from contractors c
         join contractor_users cu on cu.contractor_id=c.id and cu.organization_id=c.organization_id
         left join electronic_consent_records ecr on ecr.contractor_id=c.id and ecr.organization_id=c.organization_id
        where c.organization_id=$1
          and c.status='active'
          and c.synthetic
          and cu.portal_status='active'
          and c.legal_name not like 'UAT-%'
        group by c.id,c.legal_name,c.email,cu.portal_status,cu.user_id,c.created_at
       having count(ecr.id)=0
        order by c.created_at,c.id`,
      [organizationId]
    ));

    const candidateUserIds = [...new Set(portalRows.rows.map((row) => row.user_id))];
    const identities = await withDbContext({ actorType: 'system', organizationId }, async (db) => db.query<{
      user_id: string;
      email: string;
      full_name: string;
      status: string;
    }>(
      `select user_id::text,email,full_name,status
         from auth_identity_user_projection(null::text,$1,$2::uuid[],true,true)`,
      [organizationId, candidateUserIds]
    ));
    const identityByUserId = new Map(identities.rows.map((row) => [row.user_id, row]));
    const activePortalRows = portalRows.rows.filter((row) => identityByUserId.get(row.user_id)?.status === 'active');

    expect(activePortalRows.length).toBeGreaterThanOrEqual(minimumPortalSubjects);
    expect(new Set(activePortalRows.map((row) => row.contractor_id)).size).toBeGreaterThanOrEqual(minimumPortalSubjects);
    expect(new Set(activePortalRows.map((row) => row.user_id)).size).toBeGreaterThanOrEqual(minimumPortalSubjects);
    const selectedContractorIds = new Set<string>();
    const selectedUserIds = new Set<string>();
    for (const mode of chainModes) {
      const subject = activePortalRows.find((row) => !selectedContractorIds.has(row.contractor_id) && !selectedUserIds.has(row.user_id));
      expect(subject, `${mode} chain mode requires a distinct consent-clean subject`).toBeDefined();
      if (subject) {
        selectedContractorIds.add(subject.contractor_id);
        selectedUserIds.add(subject.user_id);
      }
    }
    expect(selectedContractorIds.size).toBe(chainModes.length);
    expect(selectedUserIds.size).toBe(chainModes.length);

    for (const [index, ordinal] of requiredPortalContractors) {
      const email = `synthetic.contractor${index}@example.invalid`;
      const subject = activePortalRows.find((row) => row.legal_name === `Synthetic Contractor ${index} LLC` && row.contractor_email === email);
      expect(subject, `missing active consent-clean portal subject ${email}`).toBeDefined();
      expect(subject).toMatchObject({
        portal_status: 'active',
        consent_count: '0'
      });
      const identity = subject ? identityByUserId.get(subject.user_id) : undefined;
      expect(identity).toMatchObject({
        email,
        full_name: `Synthetic Contractor ${ordinal}`,
        status: 'active'
      });
    }
  });
});
