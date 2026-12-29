// Intentionally outside mandatory pre-AUTH-A unit CI. Negative-token assertions accept
// either empty rows or errors because the approved contract pins rejection, not error shape;
// scalar boolean functions may additionally reject with one false row.
import '../load-env-helper';
import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { QueryResult } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationDb, migrationFixtureDb } from '@/scripts/fixture-db';
import { suffix } from '../unit/helpers';
import { contractFor, forbiddenAuthOutputKeys } from './auth-cut-contract';

const password = 'CorrectHorseBattery123!';
const replacementPassword = 'ReplacementPassword123!';
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const randomHash = () => randomBytes(32).toString('hex');

let passwordHash = '';
let replacementPasswordHash = '';

type Row = Record<string, unknown>;

type Fixture = {
  organizationId: string;
  secondOrganizationId: string;
  contractorId: string | null;
  userId: string;
  email: string;
};

async function anonymous<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<QueryResult<T>> {
  return withDbContext({ actorType: 'anonymous' }, async (db) => db.query<T>(sql, params));
}

function expectNoSecretOutput(row: Row, sensitiveValues: readonly string[] = [], allowOpaqueSecretPackage = false, allowLoginChallengeToken = false) {
  const forbiddenKeysPresent = Object.keys(row).filter((key) => {
    if ((forbiddenAuthOutputKeys as readonly string[]).includes(key) || /password_hash|token_hash|secret_ciphertext/.test(key)) return true;
    if (/token/i.test(key) && !(allowLoginChallengeToken && key === 'login_challenge_token')) return true;
    return /secret/i.test(key) && !(allowOpaqueSecretPackage && (key === 'mfa_secret_package' || key === 'secret_package'));
  });
  expect(forbiddenKeysPresent).toEqual([]);
  const serialized = JSON.stringify(row);
  expect(sensitiveValues.some((value) => serialized.includes(value))).toBe(false);
}

function expectNoSecretRows(rows: readonly Row[], sensitiveValues: readonly string[] = [], allowOpaqueSecretPackage = false, allowLoginChallengeToken = false) {
  for (const row of rows) expectNoSecretOutput(row, sensitiveValues, allowOpaqueSecretPackage, allowLoginChallengeToken);
}

function expectExactInterfaceKeys(functionName: string, row: Row) {
  expect(Object.keys(row)).toEqual([...contractFor(functionName).resultKeys]);
}

async function expectNoSuccessfulRows(work: Promise<QueryResult<Row>>, sensitiveValues: readonly string[] = []) {
  let rows: Row[];
  try {
    rows = (await work).rows;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    expect(sensitiveValues.some((value) => message.includes(value))).toBe(false);
    return;
  }
  expect.soft(rows.length).toBe(0);
}

async function expectRejectedBoolean(work: Promise<QueryResult<Row>>, sensitiveValues: readonly string[] = []) {
  let rows: Row[];
  try {
    rows = (await work).rows;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    expect(sensitiveValues.some((value) => message.includes(value))).toBe(false);
    return;
  }
  if (rows.length === 0) return;
  expect(rows.length).toBe(1);
  const values = Object.values(rows[0]!);
  expect(values.length === 1 && values[0] === false).toBe(true);
}

async function createFixture(options: { mfaSecretPackage?: string; multiOrganization?: boolean } = {}): Promise<Fixture> {
  const unique = suffix();
  const email = `synthetic.cut.${unique}@example.invalid`;
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic CUT Org ${unique}`]
    );
    const secondOrganization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic CUT Second Org ${unique}`]
    );
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required,mfa_enabled,password_hash)
       values($1,'Synthetic CUT User','active',$3,$4,$2) returning id`,
      [email, passwordHash, Boolean(options.mfaSecretPackage), Boolean(options.mfaSecretPackage)]
    );
    const organizationId = organization.rows[0]!.id;
    const secondOrganizationId = secondOrganization.rows[0]!.id;
    const userId = user.rows[0]!.id;
    if (options.multiOrganization) {
      await db.query(
        `insert into organization_memberships(organization_id,user_id,membership_status,created_at)
         values($1,$3,'active',now()-interval '1 minute'),($2,$3,'active',now())`,
        [organizationId, secondOrganizationId, userId]
      );
    } else {
      await db.query(
        `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
        [organizationId, userId]
      );
    }
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
       values($1,$2,'company_owner','organization',$1)`,
      [organizationId, userId]
    );
    let contractorId: string | null = null;
    if (options.multiOrganization) {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [secondOrganizationId, `Synthetic CUT Contractor ${unique}`]
      );
      contractorId = contractor.rows[0]!.id;
      await db.query(
        `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
         values($1,$2,'contractor','organization',$1)`,
        [secondOrganizationId, userId]
      );
      await db.query(
        `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
        [secondOrganizationId, contractorId, userId]
      );
    }
    if (options.mfaSecretPackage) {
      await db.query(
        `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at) values($1,$2,now())`,
        [userId, options.mfaSecretPackage]
      );
    }
    return { organizationId, secondOrganizationId, contractorId, userId, email };
  });
}

async function beginLogin(fixture: Fixture, candidatePassword = password) {
  return anonymous<Row>(
    `select * from public.auth_begin_password_login($1,$2,$3)`,
    [fixture.email, candidatePassword, '127.0.0.1']
  );
}

async function completeLogin(fixture: Fixture, appVerifiedMfa = false, appVerifiedOtpStep: number | null = null) {
  const begin = await beginLogin(fixture);
  expect(begin.rows).toHaveLength(1);
  const sessionTokenHash = randomHash();
  const complete = await anonymous<Row>(
    `select * from public.auth_complete_password_login($1,$2,$3,$4,$5,$6)`,
    [begin.rows[0]!.login_challenge_token, sessionTokenHash, appVerifiedMfa, appVerifiedOtpStep, '127.0.0.1', 'cut-conformance-probe']
  );
  expect(complete.rows).toHaveLength(1);
  return { begin: begin.rows[0]!, complete: complete.rows[0]!, sessionTokenHash };
}

beforeAll(() => {
  passwordHash = bcrypt.hashSync(password, 12);
  replacementPasswordHash = bcrypt.hashSync(replacementPassword, 12);
});

describe('AUTH-A contract-first CUT consumer conformance', () => {
  it('begins password login with generic failures and no secret output', async () => {
    const fixture = await createFixture({ mfaSecretPackage: `v1:cut-${suffix()}` });
    const malformedHashEmail = `synthetic.cut.malformed.${suffix()}@example.invalid`;
    const nullHashEmail = `synthetic.cut.nullhash.${suffix()}@example.invalid`;
    const throttledEmail = `synthetic.cut.throttled.${suffix()}@example.invalid`;
    const inactiveEmail = `synthetic.cut.inactive.${suffix()}@example.invalid`;
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into users(email,full_name,status,password_hash) values($1,'Synthetic CUT Malformed Hash','active','not-a-bcrypt-hash'),($2,'Synthetic CUT Null Hash','active',null),($3,'Synthetic CUT Throttled','active',$4),($5,'Synthetic CUT Inactive','suspended',$4)`,
        [malformedHashEmail, nullHashEmail, throttledEmail, passwordHash, inactiveEmail]
      );
      await db.query(
        `insert into auth_login_attempts(email,ip_address,success)
         select $1,'127.0.0.1'::inet,false from generate_series(1,20)`,
        [throttledEmail]
      );
    });
    for (const [email, candidate] of [
      [malformedHashEmail, password],
      [nullHashEmail, password],
      [inactiveEmail, password],
      [fixture.email, 'wrong-password'],
      [`missing-${suffix()}@example.invalid`, password],
      [null, password],
      [fixture.email, null]
    ] as const) {
      await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_begin_password_login($1,$2,$3)`, [email, candidate, null]), [password, passwordHash]);
    }
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_begin_password_login($1,$2,$3)`, [throttledEmail, password, '127.0.0.1']), [password, passwordHash]);

    const begin = await beginLogin(fixture);
    expect(begin.rows).toHaveLength(1);
    const row = begin.rows[0]!;
    expectExactInterfaceKeys('auth_begin_password_login', row);
    expect(row.user_id).toBe(fixture.userId);
    expect(row.email).toBe(fixture.email);
    expect(typeof row.login_challenge_token === 'string' && /^[0-9a-f]{64}$/.test(row.login_challenge_token)).toBe(true);
    expect(row.mfa_secret_package).toBeTruthy();
    expectNoSecretOutput(row, [password, passwordHash], true, true);

    const storedChallenge = await systemDb(async (db) => db.query<{ user_id: string; consumed_at: Date | null; expires_at: Date }>(
      `select user_id,consumed_at,expires_at from auth_login_challenges where user_id=$1 order by created_at desc limit 1`,
      [fixture.userId]
    ));
    expect(storedChallenge.rows[0]?.user_id).toBe(fixture.userId);
    expect(storedChallenge.rows[0]?.consumed_at).toBeNull();
    expect(Boolean(storedChallenge.rows[0]?.expires_at)).toBe(true);
  });

  it('completes login once and returns a non-secret session/access summary', async () => {
    const fixture = await createFixture();
    const begin = await beginLogin(fixture);
    const challengeToken = begin.rows[0]!.login_challenge_token as string;
    const sessionTokenHash = randomHash();
    const complete = await anonymous<Row>(
      `select * from public.auth_complete_password_login($1,$2,false,null,$3,$4)`,
      [challengeToken, sessionTokenHash, '127.0.0.1', 'cut-conformance-probe']
    );
    expect(complete.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_complete_password_login', complete.rows[0]!);
    expect(complete.rows[0]!.user_id).toBe(fixture.userId);
    expect(complete.rows[0]!.actor_hint).toBe('management');
    expectNoSecretOutput(complete.rows[0]!, [password, passwordHash, sessionTokenHash, challengeToken]);

    const countSessions = async () => (await migrationDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from auth_sessions where user_id=$1`,
      [fixture.userId]
    ))).rows[0]!.count;
    const sessionsBeforeRejections = await countSessions();
    await expectNoSuccessfulRows(anonymous<Row>(
      `select * from public.auth_complete_password_login($1,$2,false,null,null,'cut-conformance-probe')`,
      [challengeToken, randomHash()]
    ), [challengeToken]);
    await expectNoSuccessfulRows(anonymous<Row>(
      `select * from public.auth_complete_password_login($1,$2,false,null,null,'cut-conformance-probe')`,
      [randomHash(), randomHash()]
    ));
    const expiringBegin = await beginLogin(fixture);
    const expiredChallengeToken = expiringBegin.rows[0]!.login_challenge_token as string;
    // Expiry arrangement uses the migration owner because runtime-system lifecycle writes are intentionally denied.
    await migrationDb(async (db) => db.query(
      `update auth_login_challenges set expires_at=now()-interval '1 minute' where user_id=$1 and consumed_at is null`,
      [fixture.userId]
    ));
    await expectNoSuccessfulRows(anonymous<Row>(
      `select * from public.auth_complete_password_login($1,$2,false,null,null,'cut-conformance-probe')`,
      [expiredChallengeToken, randomHash()]
    ), [expiredChallengeToken]);
    expect(await countSessions()).toBe(sessionsBeforeRejections);
  });

  it('resolves, throttles touch, and revokes only the presented session', async () => {
    const fixture = await createFixture();
    const { sessionTokenHash } = await completeLogin(fixture);

    const resolved = await anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [sessionTokenHash]);
    expect(resolved.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_resolve_session', resolved.rows[0]!);
    expect(resolved.rows[0]!.user_id).toBe(fixture.userId);
    expectNoSecretOutput(resolved.rows[0]!, [sessionTokenHash, passwordHash]);

    await anonymous<Row>(`select * from public.auth_resolve_session($1,true)`, [sessionTokenHash]);
    const firstTouch = await migrationDb(async (db) => db.query<{ last_seen_at: Date | null }>(
      `select last_seen_at from auth_sessions where session_token_hash=$1`,
      [sessionTokenHash]
    ));
    expect(firstTouch.rows[0]!.last_seen_at).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 25));
    await anonymous<Row>(`select * from public.auth_resolve_session($1,true)`, [sessionTokenHash]);
    const secondTouch = await migrationDb(async (db) => db.query<{ last_seen_at: Date | null }>(
      `select last_seen_at from auth_sessions where session_token_hash=$1`,
      [sessionTokenHash]
    ));
    expect(secondTouch.rows[0]!.last_seen_at).toEqual(firstTouch.rows[0]!.last_seen_at);

    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_resolve_session('not-a-valid-token',false)`));
    const { sessionTokenHash: expiredSessionHash } = await completeLogin(fixture);
    await migrationFixtureDb(async (db) => db.query(
      `update auth_sessions set expires_at=now()-interval '1 minute' where session_token_hash=$1`,
      [expiredSessionHash]
    ));
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [expiredSessionHash]), [expiredSessionHash]);

    const revoked = await anonymous<Row>(`select * from public.auth_revoke_session($1)`, [sessionTokenHash]);
    expect(revoked.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_revoke_session', revoked.rows[0]!);
    expect(revoked.rows[0]!.auth_revoke_session).toBe(true);
    expectNoSecretRows(revoked.rows, [sessionTokenHash]);
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [sessionTokenHash]), [sessionTokenHash]);

    const { sessionTokenHash: siblingSessionHash } = await completeLogin(fixture);
    expect((await anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [siblingSessionHash])).rows).toHaveLength(1);
    await migrationFixtureDb(async (db) => db.query(`update users set status='suspended' where id=$1`, [fixture.userId]));
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [siblingSessionHash]), [siblingSessionHash]);
  });

  it('lists, selects, and returns access context only for session-bound organizations', async () => {
    const fixture = await createFixture({ multiOrganization: true });
    const { sessionTokenHash, complete } = await completeLogin(fixture);
    expect.soft(complete.selected_organization_id).toBe(fixture.organizationId);
    // 0287 actor-class provenance: the login-time derivation is org-scoped to the selected
    // (default) organization — the fixture principal is company_owner in fixture.organizationId,
    // so the correct classification is 'management' (positive nine-role enumeration). The
    // pre-0287 assertion pinned the org-less inverted derivation this migration repaired;
    // the contractor arm is exercised below in the second-organization access context where
    // the principal's portal mapping is actually active.
    expect.soft(complete.actor_hint).toBe('management');

    const organizations = await anonymous<Row>(`select * from public.auth_list_session_organizations($1)`, [sessionTokenHash]);
    expect(organizations.rows).toHaveLength(2);
    for (const row of organizations.rows) expectExactInterfaceKeys('auth_list_session_organizations', row);
    expect(organizations.rows.map((row) => row.organization_id).sort()).toEqual([fixture.organizationId, fixture.secondOrganizationId].sort());
    expectNoSecretRows(organizations.rows, [sessionTokenHash]);

    const selected = await anonymous<Row>(`select * from public.auth_select_session_organization($1,$2)`, [sessionTokenHash, fixture.secondOrganizationId]);
    expect(selected.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_select_session_organization', selected.rows[0]!);
    expect(selected.rows[0]!.auth_select_session_organization).toBe(true);
    expectNoSecretRows(selected.rows, [sessionTokenHash]);
    const resolved = await anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [sessionTokenHash]);
    expect(resolved.rows[0]!.selected_organization_id).toBe(fixture.secondOrganizationId);

    const outsiderOrganization = await migrationDb(async (db) => db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic CUT Outsider Org ${suffix()}`]
    ));
    const inactiveOrganization = await migrationDb(async (db) => {
      const organization = await db.query<{ id: string }>(
        `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
        [`Synthetic CUT Inactive Org ${suffix()}`]
      );
      await db.query(
        `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'invited')`,
        [organization.rows[0]!.id, fixture.userId]
      );
      return organization;
    });
    await expectRejectedBoolean(anonymous<Row>(`select * from public.auth_select_session_organization($1,$2)`, [sessionTokenHash, outsiderOrganization.rows[0]!.id]), [sessionTokenHash]);
    await expectRejectedBoolean(anonymous<Row>(`select * from public.auth_select_session_organization($1,$2)`, [sessionTokenHash, inactiveOrganization.rows[0]!.id]), [sessionTokenHash]);
    expect((await anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [sessionTokenHash])).rows[0]!.selected_organization_id).toBe(fixture.secondOrganizationId);
    const organizationsAfterInactiveMembership = await anonymous<Row>(`select * from public.auth_list_session_organizations($1)`, [sessionTokenHash]);
    expect(organizationsAfterInactiveMembership.rows.map((row) => row.organization_id)).not.toContain(inactiveOrganization.rows[0]!.id);

    const managementContext = await anonymous<Row>(`select * from public.auth_session_access_context($1,$2)`, [sessionTokenHash, fixture.organizationId]);
    expect(managementContext.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_session_access_context', managementContext.rows[0]!);
    expect(managementContext.rows[0]!.organization_id).toBe(fixture.organizationId);
    expect(managementContext.rows[0]!.roles).toContain('company_owner');
    expect(managementContext.rows[0]!.actor_hint).toBe('management');
    expectNoSecretOutput(managementContext.rows[0]!, [sessionTokenHash]);

    const contractorContext = await anonymous<Row>(`select * from public.auth_session_access_context($1,$2)`, [sessionTokenHash, fixture.secondOrganizationId]);
    expect(contractorContext.rows).toHaveLength(1);
    expect(contractorContext.rows[0]!.contractor_ids).toContain(fixture.contractorId);
    expect(contractorContext.rows[0]!.roles).toContain('contractor');
    expect(contractorContext.rows[0]!.actor_hint).toBe('contractor');
    expectNoSecretOutput(contractorContext.rows[0]!, [sessionTokenHash]);

    for (const candidateOrganizationId of [outsiderOrganization.rows[0]!.id, inactiveOrganization.rows[0]!.id, null]) {
      const fallbackContext = await anonymous<Row>(`select * from public.auth_session_access_context($1,$2)`, [sessionTokenHash, candidateOrganizationId]);
      expect(fallbackContext.rows).toHaveLength(1);
      expect(fallbackContext.rows[0]!.organization_id).toBe(fixture.organizationId);
      expect(fallbackContext.rows[0]!.actor_hint).toBe('management');
      expectNoSecretOutput(fallbackContext.rows[0]!, [sessionTokenHash]);
    }
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_session_access_context('not-a-valid-token',$1)`, [fixture.organizationId]));
  });

  it('reads, replaces, and monotonically confirms opaque MFA enrollment only for the session user', async () => {
    const fixture = await createFixture();
    const { sessionTokenHash } = await completeLogin(fixture);
    const secretPackage = `v1:cut-opaque-${suffix()}`;

    await expectRejectedBoolean(anonymous<Row>(`select * from public.auth_mfa_enrollment_replace($1,'wrong-password',$2)`, [sessionTokenHash, secretPackage]), [password, passwordHash]);
    const replaced = await anonymous<Row>(`select * from public.auth_mfa_enrollment_replace($1,$2,$3)`, [sessionTokenHash, password, secretPackage]);
    expect(replaced.rows[0]?.auth_mfa_enrollment_replace).toBe(true);
    expectNoSecretRows(replaced.rows, [password, passwordHash]);

    const read = await anonymous<Row>(`select * from public.auth_mfa_enrollment_read($1)`, [sessionTokenHash]);
    expect(read.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_mfa_enrollment_read', read.rows[0]!);
    expect(read.rows[0]!.secret_package).toBe(secretPackage);
    expectNoSecretOutput(read.rows[0]!, [password, passwordHash, sessionTokenHash], true);

    expect((await anonymous<Row>(`select * from public.auth_mfa_confirm($1,100)`, [sessionTokenHash])).rows[0]?.auth_mfa_confirm).toBe(true);
    expect((await anonymous<Row>(`select * from public.auth_mfa_confirm($1,100)`, [sessionTokenHash])).rows[0]?.auth_mfa_confirm).toBe(false);
    expect((await anonymous<Row>(`select * from public.auth_mfa_confirm($1,101)`, [sessionTokenHash])).rows[0]?.auth_mfa_confirm).toBe(true);
    const resolved = await anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [sessionTokenHash]);
    expect(resolved.rows[0]!.mfa_verified).toBe(true);

    const otherSecretPackage = `v1:cut-other-${suffix()}`;
    const otherFixture = await createFixture({ mfaSecretPackage: otherSecretPackage });
    const unverifiedBegin = await beginLogin(otherFixture);
    const unverifiedComplete = await anonymous<Row>(
      `select * from public.auth_complete_password_login($1,$2,false,null,$3,$4)`,
      [unverifiedBegin.rows[0]!.login_challenge_token, randomHash(), '127.0.0.1', 'cut-conformance-probe']
    );
    expectNoSecretRows(unverifiedComplete.rows, [unverifiedBegin.rows[0]!.login_challenge_token as string]);
    expect(unverifiedComplete.rows.length).toBe(0);
    const otherSession = await completeLogin(otherFixture, true, 50);
    const replayedStepBegin = await beginLogin(otherFixture);
    const replayedStepComplete = await anonymous<Row>(
      `select * from public.auth_complete_password_login($1,$2,true,50,$3,$4)`,
      [replayedStepBegin.rows[0]!.login_challenge_token, randomHash(), '127.0.0.1', 'cut-conformance-probe']
    );
    expectNoSecretRows(replayedStepComplete.rows, [replayedStepBegin.rows[0]!.login_challenge_token as string]);
    expect(replayedStepComplete.rows.length).toBe(0);
    const otherRead = await anonymous<Row>(`select * from public.auth_mfa_enrollment_read($1)`, [otherSession.sessionTokenHash]);
    expect(otherRead.rows).toHaveLength(1);
    expect(otherRead.rows[0]!.secret_package).toBe(otherSecretPackage);
    expect(otherRead.rows[0]!.secret_package !== secretPackage).toBe(true);
  });

  it('claims a contractor invitation exactly once and activates membership, role, and contractor mapping atomically', async () => {
    const unique = suffix();
    const invitedEmail = `synthetic.cut.invitee.${unique}@example.invalid`;
    const invitationToken = randomHash();
    const setup = await migrationFixtureDb(async (db) => {
      const organization = await db.query<{ id: string }>(
        `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
        [`Synthetic CUT Invite Org ${unique}`]
      );
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [organization.rows[0]!.id, `Synthetic CUT Invite Contractor ${unique}`]
      );
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status) values($1,'Synthetic CUT Invitee','invited') returning id`,
        [invitedEmail]
      );
      await db.query(
        `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'invited')`,
        [organization.rows[0]!.id, user.rows[0]!.id]
      );
      const invitation = await db.query<{ id: string }>(
        `insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,expires_at)
         values($1,$2,'contractor',$3,$4,now()+interval '1 hour') returning id`,
        [organization.rows[0]!.id, invitedEmail, contractor.rows[0]!.id, sha256(invitationToken)]
      );
      return { organizationId: organization.rows[0]!.id, contractorId: contractor.rows[0]!.id, userId: user.rows[0]!.id, invitationId: invitation.rows[0]!.id };
    });

    const uniqueness = await systemDb(async (db) => db.query<{ indexdef: string }>(
      `select indexdef from pg_indexes where schemaname='public' and tablename='auth_invitations' and indexname='auth_invitations_one_unresolved_per_org_email_idx'`
    ));
    expect(uniqueness.rows[0]?.indexdef).toMatch(/accepted_at IS NULL.*revoked_at IS NULL/);

    const claim = await anonymous<Row>(`select * from public.auth_claim_invitation($1,$2)`, [sha256(invitationToken), replacementPasswordHash]);
    expect(claim.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_claim_invitation', claim.rows[0]!);
    expect(claim.rows[0]!.user_id).toBe(setup.userId);
    expect(claim.rows[0]!.organization_id).toBe(setup.organizationId);
    expectNoSecretOutput(claim.rows[0]!, [replacementPassword, replacementPasswordHash, invitationToken, sha256(invitationToken)]);
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_claim_invitation($1,$2)`, [sha256(invitationToken), replacementPasswordHash]), [invitationToken, sha256(invitationToken), replacementPasswordHash]);

    const activeAccountInvitationToken = randomHash();
    const activeAccountInvitation = await migrationDb(async (db) => db.query<{ id: string }>(
      `insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,expires_at)
       values($1,$2,'contractor',$3,$4,now()+interval '1 hour') returning id`,
      [setup.organizationId, invitedEmail, setup.contractorId, sha256(activeAccountInvitationToken)]
    ));
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_claim_invitation($1,$2)`, [sha256(activeAccountInvitationToken), replacementPasswordHash]), [activeAccountInvitationToken, sha256(activeAccountInvitationToken), replacementPasswordHash]);
    const activeAccountInvitationState = await migrationDb(async (db) => db.query<{ accepted_at: Date | null }>(
      `select accepted_at from auth_invitations where id=$1`,
      [activeAccountInvitation.rows[0]!.id]
    ));
    expect(activeAccountInvitationState.rows[0]!.accepted_at).toBeNull();

    const expiredInvitationToken = randomHash();
    const revokedInvitationToken = randomHash();
    await migrationDb(async (db) => db.query(
      `insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,expires_at)
       values($1,$2,'contractor',$3,$4,now()-interval '1 minute')`,
      [setup.organizationId, `synthetic.cut.expired.${unique}@example.invalid`, setup.contractorId, sha256(expiredInvitationToken)]
    ));
    await migrationDb(async (db) => db.query(
      `insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,expires_at,revoked_at)
       values($1,$2,'contractor',$3,$4,now()+interval '1 hour',now())`,
      [setup.organizationId, `synthetic.cut.revoked.${unique}@example.invalid`, setup.contractorId, sha256(revokedInvitationToken)]
    ));
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_claim_invitation($1,$2)`, [sha256(expiredInvitationToken), replacementPasswordHash]), [expiredInvitationToken, sha256(expiredInvitationToken), replacementPasswordHash]);
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_claim_invitation($1,$2)`, [sha256(revokedInvitationToken), replacementPasswordHash]), [revokedInvitationToken, sha256(revokedInvitationToken), replacementPasswordHash]);

    const state = await migrationDb(async (db) => db.query<Row>(
      `select u.status user_status,(u.password_hash=$5) password_matches,om.membership_status,ur.role_code,cu.portal_status,i.accepted_at
         from users u
         join organization_memberships om on om.user_id=u.id and om.organization_id=$2
         join auth_invitations i on i.id=$3
         left join user_roles ur on ur.organization_id=$2 and ur.user_id=u.id and ur.revoked_at is null
         left join contractor_users cu on cu.organization_id=$2 and cu.user_id=u.id and cu.contractor_id=$4
        where u.id=$1`,
      [setup.userId, setup.organizationId, setup.invitationId, setup.contractorId, replacementPasswordHash]
    ));
    expect(state.rows[0]).toMatchObject({
      user_status: 'active',
      membership_status: 'active',
      role_code: 'contractor',
      portal_status: 'active',
      password_matches: true
    });
    expect(state.rows[0]!.accepted_at).toBeTruthy();
  });

  it('claims a password reset exactly once and revokes existing sessions atomically', async () => {
    const fixture = await createFixture();
    const { sessionTokenHash } = await completeLogin(fixture);
    const resetToken = randomHash();
    await migrationFixtureDb(async (db) => db.query(
      `insert into password_reset_tokens(user_id,token_hash,expires_at) values($1,$2,now()+interval '1 hour')`,
      [fixture.userId, sha256(resetToken)]
    ));

    const claim = await anonymous<Row>(`select * from public.auth_claim_password_reset($1,$2)`, [sha256(resetToken), replacementPasswordHash]);
    expect(claim.rows).toHaveLength(1);
    expectExactInterfaceKeys('auth_claim_password_reset', claim.rows[0]!);
    expect(claim.rows[0]!.user_id).toBe(fixture.userId);
    expectNoSecretOutput(claim.rows[0]!, [replacementPassword, replacementPasswordHash, resetToken, sha256(resetToken)]);
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_claim_password_reset($1,$2)`, [sha256(resetToken), replacementPasswordHash]), [resetToken, sha256(resetToken), replacementPasswordHash]);
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_resolve_session($1,false)`, [sessionTokenHash]), [sessionTokenHash]);

    const expiredResetToken = randomHash();
    const revokedResetToken = randomHash();
    await migrationFixtureDb(async (db) => db.query(
      `insert into password_reset_tokens(user_id,token_hash,expires_at) values($1,$2,now()-interval '1 minute')`,
      [fixture.userId, sha256(expiredResetToken)]
    ));
    await migrationFixtureDb(async (db) => db.query(
      `insert into password_reset_tokens(user_id,token_hash,expires_at,revoked_at) values($1,$2,now()+interval '1 hour',now())`,
      [fixture.userId, sha256(revokedResetToken)]
    ));
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_claim_password_reset($1,$2)`, [sha256(expiredResetToken), replacementPasswordHash]), [expiredResetToken, sha256(expiredResetToken), replacementPasswordHash]);
    await expectNoSuccessfulRows(anonymous<Row>(`select * from public.auth_claim_password_reset($1,$2)`, [sha256(revokedResetToken), replacementPasswordHash]), [revokedResetToken, sha256(revokedResetToken), replacementPasswordHash]);

    const state = await migrationDb(async (db) => db.query<{ password_matches: boolean; used_at: Date | null; revoked_at: Date | null }>(
      `select (u.password_hash=$4) password_matches,prt.used_at,s.revoked_at
         from users u
         join password_reset_tokens prt on prt.user_id=u.id and prt.token_hash=$2
         join auth_sessions s on s.user_id=u.id and s.session_token_hash=$3
        where u.id=$1`,
      [fixture.userId, sha256(resetToken), sessionTokenHash, replacementPasswordHash]
    ));
    expect(state.rows[0]!.password_matches).toBe(true);
    expect(state.rows[0]!.used_at).toBeTruthy();
    expect(state.rows[0]!.revoked_at).toBeTruthy();
  });
});
