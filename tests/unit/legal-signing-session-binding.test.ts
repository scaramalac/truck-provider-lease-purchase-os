import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { recordContractorElectronicConsent, withdrawContractorElectronicConsent } from '@/lib/legal-workflow/contractor-signing';
import { firstOrganization } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

// Wave-2B tranche-1e execution-proven atoms: legal signing/consent session-binding conversion
// (migration 0302). Pre-conversion the statutory ceremony family read organization/contractor/user
// identity entirely from caller-controlled GUCs — the relational validation passes for victim
// users because victims are genuinely active, so a contractor-lane attacker at injection depth
// asserted victim GUCs and forged ESIGN evidence in victim tenants. These atoms verify every
// polarity post-conversion.

type ContractorContext = { organizationId: string; contractorId: string; userId: string; tokenHash?: string };
type Db = Pick<PoolClient, 'query'>;

function contractorDb<T>(context: ContractorContext, fn: (db: Db) => Promise<T>) {
  return withDbContext({
    actorType: 'contractor',
    organizationId: context.organizationId,
    contractorId: context.contractorId,
    userId: context.userId,
    ...(context.tokenHash !== undefined ? { sessionTokenHash: context.tokenHash } : {})
  }, fn);
}

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

async function arrangeContractorContext(organizationId: string, tag: string): Promise<ContractorContext> {
  const email = `t1e-${tag}-${randomUUID()}@example.invalid`;
  await migrationFixtureDb(async (db) => {
    await db.query(`insert into contractors(organization_id,legal_name,email,status) values($1,$2,$3,'active')`, [organizationId, `T1E Fixture ${tag} ${randomUUID()}`, email]);
  });
  const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId, { contractorEmail: email });
  const userId = await migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status) values($1,'T1E Portal User','active') returning id`,
      [`t1e-user-${tag}-${randomUUID()}@example.invalid`]
    );
    const id = user.rows[0]!.id;
    await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'contractor','organization',$1)`, [organizationId, id]);
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, fixture.contractor_id, id]);
    return id;
  });
  return { organizationId, contractorId: fixture.contractor_id, userId };
}

function consentInput() {
  return {
    consentDocumentVersion: 'synthetic-electronic-consent-v1',
    typedLegalName: 'Synthetic Contractor Signer',
    affirmativeConsent: true,
    affirmativeIntent: true,
    identityAssertion: true,
    ipAddress: '203.0.113.10',
    userAgent: 'tranche-1e-atoms'
  };
}

describe('legal signing/consent session-binding conversion (wave-2B tranche 1e)', () => {
  it('refuses the zero-context pivot even with perfectly consistent GUC arrangement', async () => {
    const organizationId = await firstOrganization();
    const context = await arrangeContractorContext(organizationId, 'pivot');

    // Pre-conversion this minted a statutory consent record. No session anywhere.
    await expect(
      contractorDb(context, async (db) => recordContractorElectronicConsent(db, consentInput()))
    ).rejects.toThrow(/requires a session-bound organization context/);

    await expect(
      contractorDb({ ...context, tokenHash: 'not-a-real-token' }, async (db) => recordContractorElectronicConsent(db, consentInput()))
    ).rejects.toThrow(/requires a session-bound organization context/);
  });

  it('mints session-bound consent and withdrawal rows in the genuine path', async () => {
    const organizationId = await firstOrganization();
    const context = await arrangeContractorContext(organizationId, 'genuine');
    const tokenHash = `t1e-genuine-${randomUUID()}`;
    await arrangeSession(organizationId, context.userId, tokenHash);
    const bound = { ...context, tokenHash };

    const consentId = await contractorDb(bound, async (db) => recordContractorElectronicConsent(db, consentInput()));
    expect(consentId).toBeTruthy();

    const withdrawalId = await contractorDb(bound, async (db) => withdrawContractorElectronicConsent(db, {
      consentDocumentVersion: 'synthetic-electronic-consent-v1',
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeWithdrawal: true,
      identityAssertion: true,
      ipAddress: '203.0.113.10',
      userAgent: 'tranche-1e-atoms'
    }));
    expect(withdrawalId).toBeTruthy();

    const rows = await migrationFixtureDb(async (db) => db.query<{ action: string }>(
      `select action from electronic_consent_records where organization_id=$1 and contractor_id=$2 order by occurred_at`,
      [organizationId, context.contractorId]
    ));
    expect(rows.rows.map((row) => row.action)).toEqual(['granted', 'withdrawn']);
  });

  it('refuses attribution forgery: a valid session cannot act as a different user', async () => {
    const organizationId = await firstOrganization();
    const context = await arrangeContractorContext(organizationId, 'forge');
    // Session bound to a DIFFERENT user than the contractor context asserts.
    const otherUserId = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status) values($1,'T1E Other User','active') returning id`,
        [`t1e-other-${randomUUID()}@example.invalid`]
      );
      return user.rows[0]!.id;
    });
    const tokenHash = `t1e-forge-${randomUUID()}`;
    await arrangeSession(organizationId, otherUserId, tokenHash);

    await expect(
      contractorDb({ ...context, tokenHash }, async (db) => recordContractorElectronicConsent(db, consentInput()))
    ).rejects.toThrow(/does not match the session-bound user/);
  });

  it('refuses foreign-tenant scope: session bound to one tenant cannot act in another', async () => {
    const organizationId = await firstOrganization();
    const foreignOrg = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from organizations where id <> $1 order by created_at limit 1`, [organizationId]
    ));
    const foreignId = foreignOrg.rows[0]!.id;
    const context = await arrangeContractorContext(organizationId, 'foreign');
    // Ceremony genuinely arranged in the main tenant; session bound to a FOREIGN tenant —
    // the asserted organization mismatches the session binding and must refuse fail-closed.
    const tokenHash = `t1e-cross-${randomUUID()}`;
    await arrangeSession(foreignId, context.userId, tokenHash);

    await expect(
      contractorDb({ ...context, tokenHash }, async (db) => recordContractorElectronicConsent(db, consentInput()))
    ).rejects.toThrow(/does not match the session-bound organization|session-bound organization context/);
  });
});
