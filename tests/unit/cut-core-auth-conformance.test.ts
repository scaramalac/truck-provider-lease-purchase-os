import '../load-env-helper';
import { randomBytes } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationDb, migrationFixtureDb } from '@/scripts/fixture-db';
import { encryptSecret, hashToken, randomToken } from '@/lib/crypto';
import { generateTotpCode, generateTotpSecret } from '@/lib/mfa';
import { suffix } from './helpers';
import { loginAction, rotateMfaSecretAction } from '@/lib/actions/auth';

const password = 'CorrectHorseBattery123!';
const passwordHash = '$2a$12$7mSL91uJHuUrdaLtV2yFeuBVnBBJo3duUkWJ1WYaGa.cSAH2OjUsu';

const cookieState = vi.hoisted(() => ({ token: null as string | null }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => name === 'lpos_session' && cookieState.token ? { name, value: cookieState.token } : undefined,
    set: (name: string, value: string) => {
      if (name === 'lpos_session') cookieState.token = value;
    },
    delete: (name: string) => {
      if (name === 'lpos_session') cookieState.token = null;
    }
  })
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

async function anonymous<T extends import('pg').QueryResultRow>(sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: 'anonymous' }, async (db) => db.query<T>(sql, params));
}

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

async function expectRedirect(promise: Promise<unknown>) {
  const error = await promise.then(
    () => null,
    (caught: unknown) => caught as Error
  );
  expect(error).toBeInstanceOf(Error);
  return error!.message.replace(/^redirect:/, '');
}

async function createLoginFixture(options: { mfa?: boolean } = {}) {
  const unique = suffix();
  const email = `synthetic.cut.${unique}@example.invalid`;
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic CUT Org ${unique}`]
    );
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required,mfa_enabled,password_hash) values($1,'Synthetic CUT User','active',$2,$2,$3) returning id`,
      [email, options.mfa === true, passwordHash]
    );
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
      [organization.rows[0]!.id, user.rows[0]!.id]
    );
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'company_owner','organization',$1)`,
      [organization.rows[0]!.id, user.rows[0]!.id]
    );
    let secret: string | null = null;
    if (options.mfa) {
      secret = generateTotpSecret();
      await db.query(
        `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at) values($1,$2,now())`,
        [user.rows[0]!.id, encryptSecret(secret)]
      );
    }
    return { organizationId: organization.rows[0]!.id, userId: user.rows[0]!.id, email, secret };
  });
}

async function failureCount(email: string) {
  const result = await migrationDb(async (db) => db.query<{ count: string }>(
    `select count(*)::text count from auth_login_attempts where email=$1 and success=false`,
    [email]
  ));
  return Number(result.rows[0]!.count);
}

describe('CUT-core governed authentication conformance', () => {
  it('logs in successfully through governed challenge/session creation and stores only the session token hash', async () => {
    cookieState.token = null;
    const fixture = await createLoginFixture();
    const destination = await expectRedirect(loginAction(form({ email: fixture.email, password })));
    expect(destination).not.toBe('/login?error=invalid');
    expect(destination).not.toBe('/login?error=mfa');
    expect(cookieState.token).toBeTruthy();

    const sessions = await migrationDb(async (db) => db.query<{ count: string; raw_count: string }>(
      `select count(*)::text count,count(*) filter(where session_token_hash=$2)::text raw_count
       from auth_sessions where user_id=$1`,
      [fixture.userId, cookieState.token]
    ));
    expect(Number(sessions.rows[0]!.count)).toBe(1);
    expect(Number(sessions.rows[0]!.raw_count)).toBe(0);
    const governedHash = await migrationDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from auth_sessions where user_id=$1 and session_token_hash=$2`,
      [fixture.userId, hashToken(cookieState.token!)]
    ));
    expect(Number(governedHash.rows[0]!.count)).toBe(1);
  });

  it('rejects a wrong password generically without setting a cookie and records failure evidence', async () => {
    cookieState.token = null;
    const fixture = await createLoginFixture();
    const before = await failureCount(fixture.email);
    const destination = await expectRedirect(loginAction(form({ email: fixture.email, password: 'wrong-password' })));
    expect(destination).toBe('/login?error=invalid');
    expect(cookieState.token).toBeNull();
    expect(await failureCount(fixture.email)).toBe(before + 1);
  });

  it('rejects wrong MFA, succeeds with a valid step, and rejects replay of the same step', async () => {
    cookieState.token = null;
    const fixture = await createLoginFixture({ mfa: true });
    const validCode = generateTotpCode(fixture.secret!);
    const wrongCode = validCode === '000000' ? '000001' : '000000';

    const wrongDestination = await expectRedirect(loginAction(form({ email: fixture.email, password, otp: wrongCode })));
    expect(wrongDestination).toBe('/login?error=mfa');
    expect(cookieState.token).toBeNull();

    const successDestination = await expectRedirect(loginAction(form({ email: fixture.email, password, otp: validCode })));
    expect(successDestination).not.toBe('/login?error=mfa');
    expect(cookieState.token).toBeTruthy();

    cookieState.token = null;
    const replayDestination = await expectRedirect(loginAction(form({ email: fixture.email, password, otp: validCode })));
    expect(replayDestination).toBe('/login?error=mfa');
    expect(cookieState.token).toBeNull();
  });

  it('resolves no expired or revoked session and makes repeat revocation false', async () => {
    const fixture = await createLoginFixture();
    const expiredHash = randomBytes(32).toString('hex');
    const revokedHash = randomBytes(32).toString('hex');
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at) values($1,$2,true,now()-interval '1 minute'),($1,$3,true,now()+interval '1 hour')`,
        [fixture.userId, expiredHash, revokedHash]
      );
    });
    expect((await anonymous(`select * from auth_resolve_session($1,false)`, [expiredHash])).rows).toEqual([]);
    expect((await anonymous<{ auth_revoke_session: boolean }>(`select * from auth_revoke_session($1)`, [revokedHash])).rows[0]!.auth_revoke_session).toBe(true);
    expect((await anonymous(`select * from auth_resolve_session($1,false)`, [revokedHash])).rows).toEqual([]);
    expect((await anonymous<{ auth_revoke_session: boolean }>(`select * from auth_revoke_session($1)`, [revokedHash])).rows[0]!.auth_revoke_session).toBe(false);
  });

  it('rejects cross-tenant organization selection without mutation and accepts an active membership', async () => {
    const fixture = await createLoginFixture();
    const sessionHash = randomBytes(32).toString('hex');
    const second = await migrationFixtureDb(async (db) => {
      const other = await db.query<{ id: string }>(
        `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
        [`Synthetic CUT Other Org ${suffix()}`]
      );
      await db.query(
        `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id) values($1,$2,true,now()+interval '1 hour',$3)`,
        [fixture.userId, sessionHash, fixture.organizationId]
      );
      return other.rows[0]!.id;
    });

    const denied = await anonymous<{ auth_select_session_organization: boolean }>(
      `select * from auth_select_session_organization($1,$2)`,
      [sessionHash, second]
    );
    expect(denied.rows[0]!.auth_select_session_organization).toBe(false);
    const unchangedResolution = await anonymous<{ selected_organization_id: string }>(
      `select * from auth_resolve_session($1,false)`,
      [sessionHash]
    );
    const unchanged = { rows: [{ selected_organization_id: unchangedResolution.rows[0]!.selected_organization_id }] };
    expect(unchanged.rows[0]!.selected_organization_id).toBe(fixture.organizationId);

    await systemDb(async (db) => db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
      [second, fixture.userId]
    ));
    const allowed = await anonymous<{ auth_select_session_organization: boolean }>(
      `select * from auth_select_session_organization($1,$2)`,
      [sessionHash, second]
    );
    expect(allowed.rows[0]!.auth_select_session_organization).toBe(true);
  });

  it('requires password through governed replacement for initial MFA bootstrap material', async () => {
    const fixture = await createLoginFixture();
    const token = randomToken(32);
    await migrationFixtureDb(async (db) => db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id) values($1,$2,true,now()+interval '1 hour',$3)`,
      [fixture.userId, hashToken(token), fixture.organizationId]
    ));
    cookieState.token = token;

    const wrongDestination = await expectRedirect(rotateMfaSecretAction(form({ password: 'wrong-password' })));
    expect(wrongDestination).toBe('/mfa-setup?error=invalid');
    const missingEnrollment = await anonymous(
      `select * from auth_mfa_enrollment_read($1)`,
      [hashToken(token)]
    );
    const missing = { rows: [{ count: String(missingEnrollment.rows.length) }] };
    expect(Number(missing.rows[0]!.count)).toBe(0);

    const destination = await expectRedirect(rotateMfaSecretAction(form({ password })));
    expect(destination).toBe('/mfa-setup');
    const governedEnrollment = await anonymous<{ secret_package: string; confirmed_at: string | null }>(
      `select * from auth_mfa_enrollment_read($1)`,
      [hashToken(token)]
    );
    const governedSession = await anonymous<{ mfa_enabled: boolean }>(
      `select * from auth_resolve_session($1,false)`,
      [hashToken(token)]
    );
    const enrollment = {
      rows: [{
        secret_ciphertext: governedEnrollment.rows[0]!.secret_package,
        confirmed_at: governedEnrollment.rows[0]!.confirmed_at,
        mfa_enabled: governedSession.rows[0]!.mfa_enabled
      }]
    };
    expect(enrollment.rows[0]!.confirmed_at).toBeNull();
    expect(enrollment.rows[0]!.mfa_enabled).toBe(false);
    expect(enrollment.rows[0]!.secret_ciphertext.split('.')).toHaveLength(3);
  });

  it('proves permission provenance through the governed session access context', async () => {
    const fixture = await createLoginFixture();
    const sessionHash = randomBytes(32).toString('hex');
    await migrationFixtureDb(async (db) => {
      await db.query(`delete from user_roles where organization_id=$1 and user_id=$2`, [fixture.organizationId, fixture.userId]);
      for (const roleCode of ['contractor', 'dispatcher']) {
        await db.query(
          `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`,
          [fixture.organizationId, fixture.userId, roleCode]
        );
      }
      await db.query(
        `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id) values($1,$2,true,now()+interval '1 hour',$3)`,
        [fixture.userId, sessionHash, fixture.organizationId]
      );
    });
    const context = await anonymous<{ roles: string[]; permissions: string[]; management_permissions: string[]; actor_hint: string }>(
      `select * from auth_session_access_context($1,$2)`,
      [sessionHash, fixture.organizationId]
    );
    expect(context.rows[0]!.roles).toEqual(expect.arrayContaining(['contractor', 'dispatcher']));
    // provenance probe re-vehicled per adjudication-ap-enumeration-ratification-2026-12-27 §2:
    // documents.download was dead authority on contractor; performance.read_self is contractor-constitutive
    // and enters the union only via the contractor row — a strictly stronger provenance separation probe.
    expect(context.rows[0]!.permissions).toContain('performance.read_self');
    expect(context.rows[0]!.management_permissions).not.toContain('performance.read_self');
    expect(context.rows[0]!.actor_hint).toBe('management');
  });

  it('keeps cookie issuance ordered after governed session creation in the implementation', async () => {
    const source = await import('node:fs').then((fs) => fs.readFileSync('lib/actions/auth.ts', 'utf8'));
    expect(source.indexOf('const session = complete.rows[0]')).toBeGreaterThanOrEqual(0);
    expect(source.indexOf('if (!session) redirect')).toBeLessThan(source.indexOf('await setSessionCookie'));
    expect(source).not.toContain('insert into auth_sessions');
    expect(source).not.toContain('from users');
  });
});
