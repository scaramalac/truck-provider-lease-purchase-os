import '../load-env-helper';
import { randomBytes } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { createTaxDeadlineNotification } from '@/lib/ancillary/tax-deadline-notifications';
import { resolveOrganizationAuthorityRecipientIds } from '@/lib/auth/authority-recipients';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { computeAndStoreKpis } from '@/lib/kpi';
import { suffix } from './helpers';

type Fixture = {
  organizationId: string;
  legalEntityId: string;
  contractorId: string;
  filingId: string;
  sessionTokenHash: string;
  ownerUserId: string;
  executiveUserId: string;
  complianceUserId: string;
  controllerUserId: string;
  suspendedUserId: string;
  removedMembershipUserId: string;
  revokedRoleUserId: string;
  legalEntityScopedUserId: string;
};

async function insertUser(db: PoolClient, input: { organizationId: string; email: string; fullName: string; createdAt: string; status?: string; membershipStatus?: string }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,password_hash,status,created_at,updated_at)
     values($1,$2,'fixture-password-hash',$3,$4::timestamptz,$4::timestamptz) returning id`,
    [input.email, input.fullName, input.status ?? 'active', input.createdAt]
  );
  await db.query(
    `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,$3)`,
    [input.organizationId, user.rows[0]!.id, input.membershipStatus ?? 'active']
  );
  return user.rows[0]!.id;
}

async function insertRole(db: PoolClient, input: { organizationId: string; userId: string; roleCode: string; scopeType?: string; scopeId?: string | null; revoked?: boolean }) {
  await db.query(
    `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id,revoked_at)
     values($1,$2,$3,$4,$5,$6)`,
    [input.organizationId, input.userId, input.roleCode, input.scopeType ?? 'organization', input.scopeId === undefined ? input.organizationId : input.scopeId, input.revoked ? new Date().toISOString() : null]
  );
}

async function createFixture(): Promise<Fixture> {
  const unique = suffix();
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Recipient Cutover Org ${unique}`]
    );
    const organizationId = organization.rows[0]!.id;
    const legalEntity = await db.query<{ id: string }>(
      `insert into legal_entities(organization_id,legal_name,entity_type) values($1,$2,'llc') returning id`,
      [organizationId, `Synthetic Recipient Legal Entity ${unique}`]
    );
    const legalEntityId = legalEntity.rows[0]!.id;
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status) values($1,$2,'active') returning id`,
      [organizationId, `Synthetic Recipient Contractor ${unique}`]
    );
    const contractorId = contractor.rows[0]!.id;

    const insertFixtureUser = (label: string, createdAt: string, options: { status?: string; membershipStatus?: string } = {}) => insertUser(db, {
      organizationId,
      email: `synthetic.recipient.${label}.${unique}@example.invalid`,
      fullName: `Synthetic Recipient ${label}`,
      createdAt,
      ...options
    });
    const ownerUserId = await insertFixtureUser('owner', '2024-01-01T00:00:00Z');
    const executiveUserId = await insertFixtureUser('executive', '2024-01-02T00:00:00Z');
    const complianceUserId = await insertFixtureUser('compliance', '2024-01-03T00:00:00Z');
    const controllerUserId = await insertFixtureUser('controller', '2024-01-04T00:00:00Z');
    const suspendedUserId = await insertFixtureUser('suspended', '2024-01-05T00:00:00Z', { status: 'suspended' });
    const removedMembershipUserId = await insertFixtureUser('removed-member', '2024-01-06T00:00:00Z', { membershipStatus: 'removed' });
    const revokedRoleUserId = await insertFixtureUser('revoked-role', '2024-01-07T00:00:00Z');
    const legalEntityScopedUserId = await insertFixtureUser('legal-scoped', '2024-01-08T00:00:00Z');

    await insertRole(db, { organizationId, userId: ownerUserId, roleCode: 'company_owner' });
    await insertRole(db, { organizationId, userId: executiveUserId, roleCode: 'executive_management' });
    await insertRole(db, { organizationId, userId: complianceUserId, roleCode: 'compliance' });
    await insertRole(db, { organizationId, userId: controllerUserId, roleCode: 'financial_controller' });
    await insertRole(db, { organizationId, userId: suspendedUserId, roleCode: 'company_owner' });
    await insertRole(db, { organizationId, userId: removedMembershipUserId, roleCode: 'executive_management' });
    await insertRole(db, { organizationId, userId: revokedRoleUserId, roleCode: 'compliance', revoked: true });
    await insertRole(db, { organizationId, userId: legalEntityScopedUserId, roleCode: 'financial_controller', scopeType: 'legal_entity', scopeId: legalEntityId });

    const sessionTokenHash = randomBytes(32).toString('hex');
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at)
       values($1,$2,true,now()+interval '1 hour')`,
      [ownerUserId, sessionTokenHash]
    );
    await db.query(
      `insert into kpi_metric_definitions(organization_id,metric_key,name,category,target_text,methodology,alert_operator,alert_threshold)
       values($1,'load_decline_rate','Load decline rate','operations','Synthetic target','Synthetic methodology','gt',0)`,
      [organizationId]
    );
    for (const index of [1, 2]) {
      await db.query(
        `insert into freight_offer_records(organization_id,contractor_id,offer_key,offer_date,outcome,validity_status)
         values($1,$2,$3,'2026-10-15','declined','valid')`,
        [organizationId, contractorId, `offer-${unique}-${index}`]
      );
    }
    const filing = await db.query<{ id: string }>(
      `insert into tax_compliance_filings(organization_id,responsible_legal_entity_id,jurisdiction_code,program_type,due_date,status,synthetic)
       values($1,$2,'CA','ifta',current_date+7,'in_progress',true) returning id`,
      [organizationId, legalEntityId]
    );

    return {
      organizationId,
      legalEntityId,
      contractorId,
      filingId: filing.rows[0]!.id,
      sessionTokenHash,
      ownerUserId,
      executiveUserId,
      complianceUserId,
      controllerUserId,
      suspendedUserId,
      removedMembershipUserId,
      revokedRoleUserId,
      legalEntityScopedUserId
    };
  });
}

function sorted(values: string[]) {
  return [...values].sort();
}

describe('recipient-resolution CUT conformance', () => {
  it('resolves exact ordered active organization authority recipients and fails closed for an invalid session', async () => {
    const fixture = await createFixture();
    await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => {
      const kpiRecipientIds = await resolveOrganizationAuthorityRecipientIds(db, {
        organizationId: fixture.organizationId,
        sessionTokenHash: fixture.sessionTokenHash,
        roleCodes: ['company_owner', 'executive_management', 'compliance']
      });
      expect(kpiRecipientIds).toEqual([fixture.ownerUserId, fixture.executiveUserId, fixture.complianceUserId]);

      const ancillaryRecipientIds = await resolveOrganizationAuthorityRecipientIds(db, {
        organizationId: fixture.organizationId,
        sessionTokenHash: fixture.sessionTokenHash,
        roleCodes: ['compliance', 'financial_controller', 'company_owner']
      });
      expect(ancillaryRecipientIds).toEqual([fixture.ownerUserId, fixture.complianceUserId, fixture.controllerUserId]);

      for (const excluded of [fixture.suspendedUserId, fixture.removedMembershipUserId, fixture.revokedRoleUserId, fixture.legalEntityScopedUserId]) {
        expect(kpiRecipientIds).not.toContain(excluded);
        expect(ancillaryRecipientIds).not.toContain(excluded);
      }

      const invalidSessionRecipients = await resolveOrganizationAuthorityRecipientIds(db, {
        organizationId: fixture.organizationId,
        sessionTokenHash: randomBytes(32).toString('hex'),
        roleCodes: ['company_owner', 'executive_management', 'compliance']
      });
      expect(invalidSessionRecipients).toEqual([]);
    });

    const scopedSystemRecipients = await withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => resolveOrganizationAuthorityRecipientIds(db, {
      organizationId: fixture.organizationId,
      sessionTokenHash: null,
      roleCodes: ['company_owner', 'executive_management', 'compliance']
    }));
    expect(scopedSystemRecipients).toEqual([fixture.ownerUserId, fixture.executiveUserId, fixture.complianceUserId]);

    const unscopedSystemRecipients = await withDbContext({ actorType: 'system' }, async (db) => resolveOrganizationAuthorityRecipientIds(db, {
      organizationId: fixture.organizationId,
      sessionTokenHash: null,
      roleCodes: ['company_owner', 'executive_management', 'compliance']
    }));
    expect(unscopedSystemRecipients).toEqual([]);
  });

  it('creates KPI alert notifications only for governed recipients with exact notification behavior', async () => {
    const fixture = await createFixture();
    await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => {
      const stored = await computeAndStoreKpis(db, fixture.organizationId, fixture.ownerUserId, '2026-10-01', '2026-12-31', 'selected_date_range', fixture.sessionTokenHash);
      expect(stored.find((row) => row.metricKey === 'load_decline_rate')?.alert).toBe(true);

      const notifications = await db.query<{ recipient_user_id: string; severity: string; title: string; body: string; action_url: string; kpi_alert_event_id: string }>(
        `select recipient_user_id,severity,title,body,action_url,kpi_alert_event_id
           from notifications
          where organization_id=$1 and kpi_alert_event_id is not null`,
        [fixture.organizationId]
      );
      expect(sorted(notifications.rows.map((row) => row.recipient_user_id))).toEqual(sorted([fixture.ownerUserId, fixture.executiveUserId, fixture.complianceUserId]));
      expect(notifications.rows).toHaveLength(3);
      for (const row of notifications.rows) {
        expect(row.severity).toBe('warning');
        expect(row.title).toBe('Load decline rate alert');
        expect(row.body).toBe('100.0%. Review data quality and operational causes. Never use this alert for automatic contractor punishment.');
        expect(row.action_url).toBe('/operating-kpis');
        expect(row.kpi_alert_event_id).toBeTruthy();
      }
    });
  });

  it('creates ancillary deadline notifications only for governed recipients and preserves exact-title deduplication', async () => {
    const fixture = await createFixture();
    await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => {
      await createTaxDeadlineNotification(db, fixture.organizationId, fixture.filingId, fixture.sessionTokenHash);
      const notifications = await db.query<{ recipient_user_id: string; severity: string; title: string; body: string; action_url: string }>(
        `select recipient_user_id,severity,title,body,action_url
           from notifications
          where organization_id=$1 and title=$2`,
        [fixture.organizationId, `Ancillary tax/permit deadline CA ifta ${fixture.filingId}`]
      );
      expect(sorted(notifications.rows.map((row) => row.recipient_user_id))).toEqual(sorted([fixture.ownerUserId, fixture.complianceUserId, fixture.controllerUserId]));
      expect(notifications.rows).toHaveLength(3);
      for (const row of notifications.rows) {
        expect(row.severity).toBe('warning');
        expect(row.body).toContain('verify jurisdiction applicability, evidence, reconciliation, and pass-through allocation');
        expect(row.body).toContain('must never automate punitive contractor action');
        expect(row.action_url).toBe('/compliance');
      }

      await createTaxDeadlineNotification(db, fixture.organizationId, fixture.filingId, fixture.sessionTokenHash);
      const afterReplay = await db.query<{ count: string }>(
        `select count(*)::text count from notifications where organization_id=$1 and title=$2`,
        [fixture.organizationId, `Ancillary tax/permit deadline CA ifta ${fixture.filingId}`]
      );
      expect(afterReplay.rows[0]?.count).toBe('3');
    });
  });
});
