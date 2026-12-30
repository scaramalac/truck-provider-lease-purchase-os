import "../load-env-helper";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { QueryResultRow } from "pg";
import { systemDb, withDbContext } from "@/lib/db";
import { migrationFixtureDb, migrationOwnerDbClient } from "@/scripts/fixture-db";
import { suffix } from "./helpers";

const password = "CorrectHorseBattery123!";
// bcrypt hash for `password`, cost 12. It is fixture material only and is never asserted back out.
const passwordHash =
  "$2a$12$7mSL91uJHuUrdaLtV2yFeuBVnBBJo3duUkWJ1WYaGa.cSAH2OjUsu";
const replacementPasswordHash =
  "$2a$12$vN8AG4aDbRwcAEWhnYzJ5OuH9z8qNzsGchEmxle1J7P5xTdB7uuNu";
const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

type Fixture = {
  organizationId: string;
  userId: string;
  email: string;
};

async function createFixture(): Promise<Fixture> {
  const unique = suffix();
  const email = `synthetic.auth.${unique}@example.invalid`;
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`Synthetic Auth Org ${unique}`],
    );
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required,mfa_enabled,password_hash) values($1,'Synthetic Auth User','active',false,false,$2) returning id`,
      [email, passwordHash],
    );
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
      [organization.rows[0]!.id, user.rows[0]!.id],
    );
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','organization',$1)`,
      [organization.rows[0]!.id, user.rows[0]!.id],
    );
    return {
      organizationId: organization.rows[0]!.id,
      userId: user.rows[0]!.id,
      email,
    };
  });
}

async function anonymous<T extends QueryResultRow>(sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: "anonymous" }, async (db) =>
    db.query<T>(sql, params),
  );
}

async function contractor<T extends QueryResultRow>(sql: string, params: unknown[] = []) {
  return withDbContext({ actorType: "contractor" }, async (db) =>
    db.query<T>(sql, params),
  );
}

async function management<T extends QueryResultRow>(
  organizationId: string,
  sql: string,
  params: unknown[] = [],
) {
  return withDbContext(
    { actorType: "management", organizationId },
    async (db) => db.query<T>(sql, params),
  );
}

async function createVerifiedSession(fixture: Fixture) {
  const begin = await anonymous<{ login_challenge_token: string }>(
    `select * from auth_begin_password_login($1,$2,null)`,
    [fixture.email, password],
  );
  const sessionHash = randomBytes(32).toString("hex");
  await anonymous(
    `select * from auth_complete_password_login($1,$2,false,null,null,'synthetic-probe')`,
    [begin.rows[0]!.login_challenge_token, sessionHash],
  );
  await anonymous(`select * from auth_mfa_enrollment_replace($1,$2,$3)`, [
    sessionHash,
    password,
    `v1:test-${suffix()}`,
  ]);
  await anonymous(`select * from auth_mfa_confirm($1,100)`, [sessionHash]);
  return sessionHash;
}

describe("migration 0225 auth control-plane foundation", () => {
  it("has complete per-actor table registry rows and links transitional legacy rows to the named hardening blocker", async () => {
    await systemDb(async (db) => {
      const tableUniverse = await db.query<{ count: string }>(
        `select count(*)::text count
           from pg_class c join pg_namespace n on n.oid=c.relnamespace
          where n.nspname='public' and c.relkind='r'`,
      );
      expect(Number(tableUniverse.rows[0]!.count)).toBeGreaterThan(0);
      const missing = await db.query(
        `select tables.table_name,actors.actor_class
           from (select c.relname table_name from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r') tables
           cross join (values ('anonymous'),('contractor'),('management'),('system')) actors(actor_class)
           left join runtime_table_privilege_policy policy on policy.table_name=tables.table_name and policy.actor_class=actors.actor_class
          where policy.table_name is null`,
      );
      expect(missing.rows).toEqual([]);
      const legacy = await db.query<{
        total: string;
        linked: string;
        anonymous_linked: string;
        anonymous_total: string;
        control_plane: string;
      }>(
        `select count(*)::text total,
                count(*) filter(where hardening_blocker_key in ('business_table_privilege_classification','anonymous_business_table_mutable_access'))::text linked,
                count(*) filter(where actor_class='anonymous' and hardening_blocker_key='anonymous_business_table_mutable_access')::text anonymous_linked,
                count(*) filter(where actor_class='anonymous')::text anonymous_total,
                count(*) filter(where table_name in ('users','auth_sessions','auth_login_attempts','auth_login_challenges','mfa_enrollments','password_reset_tokens','auth_invitations','organization_memberships','contractor_users','user_roles','roles','permissions','role_permissions','organizations','audit_events','runtime_actor_role_policy','runtime_table_privilege_policy','runtime_security_definer_function_policy','runtime_privilege_hardening_blocker_registry'))::text control_plane
           from runtime_table_privilege_policy
          where privilege_mode='legacy_mutable'`,
      );
      expect(Number(legacy.rows[0]!.total)).toBeGreaterThan(0);
      expect(legacy.rows[0]!.linked).toBe(legacy.rows[0]!.total);
      expect(legacy.rows[0]!.anonymous_linked).toBe(
        legacy.rows[0]!.anonymous_total,
      );
      expect(legacy.rows[0]!.control_plane).toBe("0");
      const blockers = await db.query(
        `select blocker_key,blocker_status from runtime_privilege_hardening_blocker_registry where blocker_key in ('business_table_privilege_classification','anonymous_business_table_mutable_access') order by blocker_key`,
      );
      expect(blockers.rows).toEqual([
        {
          blocker_key: "anonymous_business_table_mutable_access",
          blocker_status: "open",
        },
        {
          blocker_key: "business_table_privilege_classification",
          blocker_status: "open",
        },
      ]);

      const governanceModes = await db.query<{
        table_name: string;
        actor_class: string;
        privilege_mode: string;
      }>(
        `select table_name,actor_class,privilege_mode
           from runtime_table_privilege_policy
          where table_name in ('schema_migrations','runtime_table_privilege_policy','runtime_security_definer_function_policy','runtime_actor_role_policy','runtime_privilege_hardening_blocker_registry')
          order by table_name,actor_class`,
      );
      expect(governanceModes.rows.length).toBeGreaterThan(0);
      expect(
        governanceModes.rows.every(
          (row) => row.privilege_mode !== "legacy_mutable",
        ),
      ).toBe(true);
      const signingProjection = await db.query<{
        privilege_mode: string;
      }>(
        `select privilege_mode from runtime_table_privilege_policy where table_name='signature_envelopes' and actor_class='contractor'`,
      );
      expect(signingProjection.rows[0]?.privilege_mode).toBe("read_only");
    });
  });

  it("fails alignment closed when a future public table has no registry row", async () => {
    const tableName = `unregistered_table_probe_${suffix()}`;
    const runtimeRole = decodeURIComponent(
      new URL(process.env.DATABASE_URL ?? "").username,
    );
    expect(runtimeRole).toBeTruthy();
    await expect(
      systemDb(async (db) => {
        await db.query(`create table public.${tableName}(id uuid primary key)`);
        await expect(
          db.query(`select public.align_runtime_privileges($1)`, [runtimeRole]),
        ).rejects.toThrow(
          new RegExp(
            `missing anonymous runtime privilege policy.*${tableName}`,
          ),
        );
        throw new Error("rollback unregistered table probe");
      }, process.env.MIGRATION_DATABASE_URL),
    ).rejects.toThrow("rollback unregistered table probe");
  });

  it("applies representative positive and negative table privileges by actor lane", async () => {
    const fixture = await createFixture();
    const controlSeed = suffix();
    const controlRoleCode = `rls_control_${controlSeed}`;
    const arrangementWitness = await migrationFixtureDb(async (db) => {
      const role = await db.query<{ code: string }>(
        `insert into roles(code,name) values($1,'RLS lane arrangement witness') returning code`,
        [controlRoleCode],
      );
      const reset = await db.query<{ id: string }>(
        `insert into password_reset_tokens(user_id,token_hash,expires_at,idempotency_key) values($1,$2,now()+interval '5 minutes',$3) returning id`,
        [
          fixture.userId,
          sha256(`rls-reset-token-${controlSeed}`),
          `rls-reset-${controlSeed}`,
        ],
      );
      return { roleCode: role.rows[0]?.code, resetId: reset.rows[0]?.id };
    });
    expect(fixture.userId).toBeTruthy();
    expect(arrangementWitness.roleCode).toBe(controlRoleCode);
    expect(arrangementWitness.resetId).toBeTruthy();

    const contractorTransitionalReads = await contractor<{ count: string }>(
      `select count(*)::text count from users`,
    );
    // 0230 forced RLS: contractor lanes resolve zero control-plane rows.
    expect(Number(contractorTransitionalReads.rows[0]!.count)).toBe(0);
    await expect(contractor(`delete from users`)).rejects.toThrow(
      "permission denied for table users",
    );
    await expect(
      contractor(`select count(*) from auth_login_challenges`),
    ).rejects.toThrow("permission denied for table auth_login_challenges");
    await expect(
      anonymous(`select count(*) from auth_login_challenges`),
    ).rejects.toThrow("permission denied for table auth_login_challenges");
    const transitionalResetReads = await anonymous<{ count: string }>(
      `select count(*)::text count from password_reset_tokens`,
    );
    expect(Number(transitionalResetReads.rows[0]!.count)).toBe(0);
    await expect(
      anonymous(`delete from password_reset_tokens`),
    ).rejects.toThrow("permission denied for table password_reset_tokens");
    await expect(anonymous(`delete from users`)).rejects.toThrow(
      "permission denied for table users",
    );

    const anonymousReads = await anonymous<{ count: string }>(
      `select count(*)::text count from organization_memberships`,
    );
    expect(Number(anonymousReads.rows[0]!.count)).toBe(0);
    const roleRows = await anonymous<{ count: string }>(
      `select count(*)::text count from roles`,
    );
    // 0230 forced RLS: anonymous lanes resolve zero control-plane rows.
    expect(Number(roleRows.rows[0]!.count)).toBe(0);

    await systemDb(async (db) => {
      await db.query(
        `select id,user_id,ip_address,expires_at,consumed_at,created_at from auth_login_challenges limit 1`,
      );
    });
    await expect(
      systemDb(async (db) =>
        db.query(`select challenge_token_hash from auth_login_challenges limit 1`),
      ),
    ).rejects.toThrow("permission denied for table auth_login_challenges");
    await expect(
      systemDb(async (db) =>
        db.query(
          `insert into auth_login_challenges(user_id,challenge_token_hash,expires_at) values('00000000-0000-0000-0000-000000000000'::uuid,$1,now())`,
          [sha256(`system-insert-${suffix()}`)],
        ),
      ),
    ).rejects.toThrow("permission denied for table auth_login_challenges");
    await expect(
      management(
        randomUUID(),
        `select id from auth_login_challenges limit 1`,
      ),
    ).rejects.toThrow("permission denied for table auth_login_challenges");
  });

  it("verifies bcrypt through governed login functions with generic failures and no returned password hashes", async () => {
    const fixture = await createFixture();
    const wrong = await anonymous(
      `select * from auth_begin_password_login($1,'wrong-password',null)`,
      [fixture.email],
    );
    expect(wrong.rows).toEqual([]);
    const missing = await anonymous(
      `select * from auth_begin_password_login('missing-${suffix()}@example.invalid',$1,null)`,
      [password],
    );
    expect(missing.rows).toEqual([]);
    const malformed = await anonymous(
      `select * from auth_begin_password_login(null,null,null)`,
    );
    expect(malformed.rows).toEqual([]);

    const malformedHashEmail = `synthetic.malformed.${suffix()}@example.invalid`;
    const nullHashEmail = `synthetic.nullhash.${suffix()}@example.invalid`;
    const inactiveEmail = `synthetic.inactive.${suffix()}@example.invalid`;
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into users(email,full_name,status,password_hash) values($1,'Synthetic Malformed Hash','active','not-bcrypt'),($2,'Synthetic Null Hash','active',null),($3,'Synthetic Inactive','suspended',$4)`,
        [malformedHashEmail, nullHashEmail, inactiveEmail, passwordHash],
      );
    });
    for (const email of [malformedHashEmail, nullHashEmail, inactiveEmail]) {
      expect(
        (
          await anonymous(
            `select * from auth_begin_password_login($1,$2,null)`,
            [email, password],
          )
        ).rows,
      ).toEqual([]);
    }

    const begin = await anonymous<
      Record<string, unknown> & {
        login_challenge_token: string;
        user_id: string;
        mfa_secret_package: string | null;
      }
    >(`select * from auth_begin_password_login($1,$2,null)`, [
      fixture.email,
      password,
    ]);
    expect(begin.rows).toHaveLength(1);
    expect(begin.rows[0]!.user_id).toBe(fixture.userId);
    expect(begin.rows[0]!.login_challenge_token).toMatch(/^[0-9a-f]{64}$/);
    expect(begin.rows[0]).not.toHaveProperty("password_hash");
    expect(begin.rows[0]).not.toHaveProperty("session_token_hash");
  });

  it("consumes login challenges once, resolves sessions, and exposes organization access context without token material", async () => {
    const fixture = await createFixture();
    const begin = await anonymous<{ login_challenge_token: string }>(
      `select * from auth_begin_password_login($1,$2,null)`,
      [fixture.email, password],
    );
    const challenge = begin.rows[0]!.login_challenge_token;
    const sessionHash = randomBytes(32).toString("hex");
    const complete = await anonymous<
      Record<string, unknown> & {
        session_id: string;
        selected_organization_id: string;
        actor_hint: string;
      }
    >(
      `select * from auth_complete_password_login($1,$2,false,null,null,'synthetic-probe')`,
      [challenge, sessionHash],
    );
    expect(complete.rows).toHaveLength(1);
    expect(complete.rows[0]!.selected_organization_id).toBe(
      fixture.organizationId,
    );
    expect(complete.rows[0]!.actor_hint).toBe("management");
    expect(complete.rows[0]).not.toHaveProperty("session_token_hash");
    expect(complete.rows[0]).not.toHaveProperty("password_hash");

    const replay = await anonymous(
      `select * from auth_complete_password_login($1,$2,false,null,null,'synthetic-probe')`,
      [challenge, randomBytes(32).toString("hex")],
    );
    expect(replay.rows).toEqual([]);

    const resolved = await anonymous<
      Record<string, unknown> & {
        user_id: string;
        selected_organization_id: string;
      }
    >(`select * from auth_resolve_session($1,false)`, [sessionHash]);
    expect(resolved.rows[0]!.user_id).toBe(fixture.userId);
    expect(resolved.rows[0]!.selected_organization_id).toBe(
      fixture.organizationId,
    );
    expect(resolved.rows[0]).not.toHaveProperty("session_token_hash");
    expect(resolved.rows[0]).not.toHaveProperty("password_hash");
    expect(
      (
        await anonymous(
          `select * from auth_resolve_session('not-a-valid-token',false)`,
        )
      ).rows,
    ).toEqual([]);

    const organizations = await anonymous<{ organization_id: string }>(
      `select * from auth_list_session_organizations($1)`,
      [sessionHash],
    );
    expect(organizations.rows.map((row) => row.organization_id)).toEqual([
      fixture.organizationId,
    ]);
    const context = await anonymous<
      Record<string, unknown> & {
        organization_id: string;
        roles: string[];
        actor_hint: string;
      }
    >(`select * from auth_session_access_context($1,$2)`, [
      sessionHash,
      fixture.organizationId,
    ]);
    expect(context.rows[0]!.organization_id).toBe(fixture.organizationId);
    expect(context.rows[0]!.roles).toContain("executive_management"); // follows the fixture role — roundtrip texture, not role semantics
    expect(context.rows[0]!.actor_hint).toBe("management");
    expect(context.rows[0]).not.toHaveProperty("session_token_hash");
    expect(context.rows[0]).not.toHaveProperty("password_hash");

    await migrationFixtureDb(async (db) =>
      db.query(`update users set status='suspended' where id=$1`, [
        fixture.userId,
      ]),
    );
    expect(
      (await anonymous(`select * from auth_resolve_session($1,false)`, [sessionHash])).rows,
    ).toEqual([]);
    expect(
      (
        await anonymous<{ auth_select_session_organization: boolean }>(
          `select * from auth_select_session_organization($1,$2)`,
          [sessionHash, fixture.organizationId],
        )
      ).rows[0]!.auth_select_session_organization,
    ).toBe(false);
  });

  it("enforces execute-only boundaries for internal and cross-lane functions", async () => {
    await expect(
      anonymous(`select public.auth_password_matches('x','y')`),
    ).rejects.toThrow("permission denied for function auth_password_matches");
    await expect(
      anonymous(`select public.auth_session_user_id($1)`, [
        randomBytes(32).toString("hex"),
      ]),
    ).rejects.toThrow("permission denied for function auth_session_user_id");
    await expect(
      contractor(
        `select * from auth_begin_password_login('nobody@example.invalid','x',null)`,
      ),
    ).rejects.toThrow(
      "permission denied for function auth_begin_password_login",
    );
    await expect(
      contractor(`select * from auth_claim_password_reset($1,$2)`, [
        sha256("missing"),
        replacementPasswordHash,
      ]),
    ).rejects.toThrow(
      "permission denied for function auth_claim_password_reset",
    );
    await expect(
      anonymous(
        `select * from admin_issue_password_reset($1,$2,'nobody@example.invalid','probe')`,
        [randomBytes(32).toString("hex"), randomUUID()],
      ),
    ).rejects.toThrow(
      "permission denied for function admin_issue_password_reset",
    );

    const executePolicy = await systemDb(async (db) =>
      db.query<{
        allow_runtime_execute: boolean;
        allow_management_execute: boolean;
        allow_contractor_execute: boolean;
        allow_system_execute: boolean;
        allow_anonymous_execute: boolean;
      }>(
        `select allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute
         from runtime_security_definer_function_policy
         where function_identity='public.auth_begin_password_login(text, text, inet)'`,
      ),
    );
    expect(executePolicy.rows[0]).toEqual({
      allow_runtime_execute: false,
      allow_management_execute: false,
      allow_contractor_execute: false,
      allow_system_execute: false,
      allow_anonymous_execute: true,
    });
  });

  it("enforces production isolation through an opaque anonymous-attestation function", async () => {
    const seededFailure = await anonymous(
      `select auth_assert_production_isolation()`,
    ).then(
      () => null,
      (error: unknown) => error as Error,
    );
    expect(seededFailure).toBeInstanceOf(Error);
    expect(seededFailure!.message).toContain(
      "production authentication isolation check failed",
    );
    expect(seededFailure!.message).not.toContain("@example.invalid");
    expect(seededFailure!.message).not.toContain("synthetic %");
    await expect(
      contractor(`select auth_assert_production_isolation()`),
    ).rejects.toThrow(
      "permission denied for function auth_assert_production_isolation",
    );

    const migrationSource = readFileSync('db/migrations/0225_auth_control_plane_foundation.sql', 'utf8');
    expect(migrationSource).toContain("users.email ilike '%@example.invalid'");
    expect(migrationSource).toContain("lower(users.full_name) like 'synthetic %'");
    const rollbackMarker = `rollback-production-isolation-${suffix()}`;
    let positivePassed = false;
    let invalidDomainFailure: string | null = null;
    let syntheticNameFailure: string | null = null;
    const unique = suffix();
    await expect(
      (async () => {
        await migrationOwnerDbClient(async (client) => {
          try {
            // A repeatable-read snapshot plus a short users write lock isolates the probe
            // against parallel synthetic fixtures while preserving the same table evidence shape.
            // The neutralization predicate intentionally mirrors the exact source patterns asserted above.
            await client.query('begin isolation level repeatable read');
            await client.query('lock table users in access exclusive mode');
            const probeIsolation = async () => {
              await client.query(`savepoint production_isolation_probe`);
              try {
                await client.query(`select auth_assert_production_isolation()`);
                await client.query(`release savepoint production_isolation_probe`);
                return null;
              } catch (error) {
                await client.query(`rollback to savepoint production_isolation_probe`);
                await client.query(`release savepoint production_isolation_probe`);
                return (error as Error).message;
              }
            };

          const violationRows = await client.query<{ id: string }>(
            `select id from users
              where status='active'
                and (email ilike '%@example.invalid' or lower(full_name) like 'synthetic %')
              order by id`
          );
          for (const row of violationRows.rows) {
            await client.query(`update users set status='suspended' where id=$1`, [row.id]);
          }

          await client.query(
            `insert into users(email,full_name,status) values($1,'Production Operations Owner','active')`,
            // synthetic-email-negative-control: production-shaped domain intentionally verifies auth isolation passes only outside example.invalid.
            [`production-owner-${unique}@example.com`],
          );
          positivePassed = (await probeIsolation()) === null;

          await client.query(
            `insert into users(email,full_name,status) values($1,'Production Operations Owner','active')`,
            [`isolation-probe-${unique}@example.invalid`],
          );
          invalidDomainFailure = await probeIsolation();
          await client.query(
            `update users set status='suspended' where email=$1`,
            [`isolation-probe-${unique}@example.invalid`],
          );

          await client.query(
            `insert into users(email,full_name,status) values($1,'synthetic operations owner','active')`,
            // synthetic-email-negative-control: synthetic full_name on a production-shaped domain intentionally verifies the independent name rejection channel.
            [`synthetic-name-${unique}@example.com`],
          );
          syntheticNameFailure = await probeIsolation();
          throw new Error(rollbackMarker);
          } catch (error) {
            await client.query('rollback');
            throw error;
          }
        });
      })(),
    ).rejects.toThrow(rollbackMarker);
    expect(positivePassed).toBe(true);
    expect(invalidDomainFailure).toContain(
      "production authentication isolation check failed",
    );
    expect(invalidDomainFailure).not.toContain("@example.invalid");
    expect(invalidDomainFailure).not.toContain(`isolation-probe-${unique}`);
    expect(syntheticNameFailure).toContain(
      "production authentication isolation check failed",
    );
    expect(syntheticNameFailure).not.toContain("synthetic %");
    expect(syntheticNameFailure).not.toContain("synthetic operations owner");
  });

  it("replaces and confirms opaque MFA packages monotonically without database-verified TOTP claims", async () => {
    const fixture = await createFixture();
    const begin = await anonymous<{ login_challenge_token: string }>(
      `select * from auth_begin_password_login($1,$2,null)`,
      [fixture.email, password],
    );
    const sessionHash = randomBytes(32).toString("hex");
    await anonymous(
      `select * from auth_complete_password_login($1,$2,false,null,null,'synthetic-probe')`,
      [begin.rows[0]!.login_challenge_token, sessionHash],
    );

    expect(
      (
        await anonymous<{ auth_mfa_enrollment_replace: boolean }>(
          `select * from auth_mfa_enrollment_replace($1,'wrong-password','v1:opaque-secret')`,
          [sessionHash],
        )
      ).rows[0]!.auth_mfa_enrollment_replace,
    ).toBe(false);
    expect(
      (
        await anonymous<{ auth_mfa_enrollment_replace: boolean }>(
          `select * from auth_mfa_enrollment_replace($1,$2,'v1:opaque-secret')`,
          [sessionHash, password],
        )
      ).rows[0]!.auth_mfa_enrollment_replace,
    ).toBe(true);
    expect(
      (
        await anonymous<{ auth_mfa_confirm: boolean }>(
          `select * from auth_mfa_confirm($1,100)`,
          [sessionHash],
        )
      ).rows[0]!.auth_mfa_confirm,
    ).toBe(true);
    expect(
      (
        await anonymous<{ auth_mfa_confirm: boolean }>(
          `select * from auth_mfa_confirm($1,100)`,
          [sessionHash],
        )
      ).rows[0]!.auth_mfa_confirm,
    ).toBe(false);
    expect(
      (
        await anonymous<{ auth_mfa_confirm: boolean }>(
          `select * from auth_mfa_confirm($1,101)`,
          [sessionHash],
        )
      ).rows[0]!.auth_mfa_confirm,
    ).toBe(true);

    const enrollment = await anonymous<
      Record<string, unknown> & { secret_package: string }
    >(`select * from auth_mfa_enrollment_read($1)`, [sessionHash]);
    expect(enrollment.rows[0]!.secret_package).toBe("v1:opaque-secret");
    expect(enrollment.rows[0]).not.toHaveProperty("secret_ciphertext");
    expect(enrollment.rows[0]).not.toHaveProperty("password_hash");
  });

  it("issues and claims password resets through narrow functions while revoking existing sessions", async () => {
    const fixture = await createFixture();
    const sessionHash = await createVerifiedSession(fixture);

    const reset = await management<
      Record<string, unknown> & { status: string; reset_token: string }
    >(
      fixture.organizationId,
      `select * from admin_issue_password_reset($1,$2,$3,$4)`,
      [sessionHash, fixture.organizationId, fixture.email, `reset-${suffix()}`],
    );
    expect(reset.rows[0]!.status).toBe("created");
    expect(reset.rows[0]!.reset_token).toMatch(/^[0-9a-f]{64}$/);
    expect(reset.rows[0]).not.toHaveProperty("token_hash");

    const claim = await anonymous<{ user_id: string }>(
      `select * from auth_claim_password_reset($1,$2)`,
      [sha256(reset.rows[0]!.reset_token), replacementPasswordHash],
    );
    expect(claim.rows[0]!.user_id).toBe(fixture.userId);
    expect(
      (
        await anonymous(`select * from auth_claim_password_reset($1,$2)`, [
          sha256(reset.rows[0]!.reset_token),
          replacementPasswordHash,
        ])
      ).rows,
    ).toEqual([]);
    expect(
      (
        await anonymous(`select * from auth_resolve_session($1,false)`, [
          sessionHash,
        ])
      ).rows,
    ).toEqual([]);
  });

  it("issues invitations idempotently and claims one invited credential exactly once", async () => {
    const fixture = await createFixture();
    const sessionHash = await createVerifiedSession(fixture);

    const invitedEmail = `synthetic.invited.${suffix()}@example.invalid`;
    const idempotencyKey = `invite-${suffix()}`;
    const invitation = await management<
      Record<string, unknown> & { status: string; invitation_token: string }
    >(
      fixture.organizationId,
      `select * from admin_invite_user($1,$2,$3,'Synthetic Invitee','dispatcher',null,$4)`,
      [sessionHash, fixture.organizationId, invitedEmail, idempotencyKey],
    );
    expect(invitation.rows[0]!.status).toBe("created");
    expect(invitation.rows[0]!.invitation_token).toMatch(/^[0-9a-f]{64}$/);
    expect(invitation.rows[0]).not.toHaveProperty("token_hash");
    const duplicate = await management<{
      status: string;
      invitation_token: string | null;
    }>(
      fixture.organizationId,
      `select * from admin_invite_user($1,$2,$3,'Synthetic Invitee','dispatcher',null,$4)`,
      [sessionHash, fixture.organizationId, invitedEmail, idempotencyKey],
    );
    expect(duplicate.rows[0]).toMatchObject({
      status: "duplicate",
      invitation_token: null,
    });

    const claim = await anonymous<{ user_id: string; organization_id: string }>(
      `select * from auth_claim_invitation($1,$2)`,
      [sha256(invitation.rows[0]!.invitation_token), replacementPasswordHash],
    );
    expect(claim.rows[0]!.organization_id).toBe(fixture.organizationId);
    expect(
      (
        await anonymous(`select * from auth_claim_invitation($1,$2)`, [
          sha256(invitation.rows[0]!.invitation_token),
          replacementPasswordHash,
        ])
      ).rows,
    ).toEqual([]);
    const membership = await migrationFixtureDb(async (db) =>
      db.query(
        `select u.status,om.membership_status,ur.role_code
         from users u
         join organization_memberships om on om.user_id=u.id and om.organization_id=$2
         join user_roles ur on ur.user_id=u.id and ur.organization_id=$2 and ur.revoked_at is null
        where u.email=$1`,
        [invitedEmail, fixture.organizationId],
      ),
    );
    expect(membership.rows[0]).toMatchObject({
      status: "active",
      membership_status: "active",
      role_code: "dispatcher",
    });
  });

  it("keeps governed sibling invitations organization-scoped without cross-tenant revocation", async () => {
    const firstFixture = await createFixture();
    const secondFixture = await createFixture();
    const firstSessionHash = await createVerifiedSession(firstFixture);
    const secondSessionHash = await createVerifiedSession(secondFixture);
    const invitedEmail = `synthetic.crossorg.invited.${suffix()}@example.invalid`;

    const firstInvitation = await management<
      Record<string, unknown> & { status: string; invitation_token: string }
    >(
      firstFixture.organizationId,
      `select * from admin_invite_user($1,$2,$3,'Synthetic Cross Org Invitee','dispatcher',null,$4)`,
      [firstSessionHash, firstFixture.organizationId, invitedEmail, `invite-first-${suffix()}`],
    );
    expect(firstInvitation.rows[0]!.status).toBe("created");

    const secondInvitation = await management<
      Record<string, unknown> & { status: string; invitation_token: string }
    >(
      secondFixture.organizationId,
      `select * from admin_invite_user($1,$2,$3,'Synthetic Cross Org Invitee','dispatcher',null,$4)`,
      [secondSessionHash, secondFixture.organizationId, invitedEmail, `invite-second-${suffix()}`],
    );
    expect(secondInvitation.rows[0]!.status).toBe("created");

    const invitations = await systemDb(async (db) =>
      db.query<{ organization_id: string; accepted_at: string | null; revoked_at: string | null }>(
        `select organization_id,accepted_at,revoked_at
           from auth_invitations
          where email=$1 and organization_id in ($2,$3)
          order by organization_id`,
        [invitedEmail, firstFixture.organizationId, secondFixture.organizationId],
      ),
    );
    expect(invitations.rows).toHaveLength(2);
    expect(invitations.rows.every((row) => row.accepted_at === null && row.revoked_at === null)).toBe(true);
  }, 60_000);

});

describe("migration 0287 actor-class unclassified-provenance", () => {
  async function createClassifiedFixture(options: {
    roles: string[];
    contractorMapping: boolean;
  }): Promise<Fixture> {
    const unique = suffix();
    const email = `synthetic.auth.cls.${unique}@example.invalid`;
    return migrationFixtureDb(async (db) => {
      const organization = await db.query<{ id: string }>(
        `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
        [`Synthetic Auth Cls Org ${unique}`],
      );
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required,mfa_enabled,password_hash) values($1,'Synthetic Auth Cls User','active',false,false,$2) returning id`,
        [email, passwordHash],
      );
      await db.query(
        `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
        [organization.rows[0]!.id, user.rows[0]!.id],
      );
      for (const role of options.roles) {
        await db.query(
          `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`,
          [organization.rows[0]!.id, user.rows[0]!.id, role],
        );
      }
      if (options.contractorMapping) {
        const contractorRow = await db.query<{ id: string }>(
          `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
          [organization.rows[0]!.id, `Synthetic Cls Contractor ${unique}`],
        );
        await db.query(
          `insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`,
          [organization.rows[0]!.id, contractorRow.rows[0]!.id, user.rows[0]!.id],
        );
      }
      return {
        organizationId: organization.rows[0]!.id,
        userId: user.rows[0]!.id,
        email,
      };
    });
  }

  async function classificationAtBothSites(fixture: Fixture) {
    const begin = await anonymous<{ login_challenge_token: string }>(
      `select * from auth_begin_password_login($1,$2,null)`,
      [fixture.email, password],
    );
    const sessionHash = randomBytes(32).toString("hex");
    const complete = await anonymous<{ actor_hint: string }>(
      `select * from auth_complete_password_login($1,$2,false,null,null,'synthetic-probe')`,
      [begin.rows[0]!.login_challenge_token, sessionHash],
    );
    const context = await anonymous<{ actor_hint: string }>(
      `select * from auth_session_access_context($1,$2)`,
      [sessionHash, fixture.organizationId],
    );
    return {
      login: complete.rows[0]?.actor_hint ?? null,
      context: context.rows[0]?.actor_hint ?? null,
    };
  }

  it("classifies canonical management provenance as management at both surfaces", async () => {
    const fixture = await createClassifiedFixture({ roles: ["company_owner"], contractorMapping: false });
    const result = await classificationAtBothSites(fixture);
    expect(result.login).toBe("management");
    expect(result.context).toBe("management");
  });

  it("records ambiguity as unclassified for contractor-role-only provenance without a portal mapping (the false-management genus)", async () => {
    const fixture = await createClassifiedFixture({ roles: ["contractor"], contractorMapping: false });
    const result = await classificationAtBothSites(fixture);
    expect(result.login).toBe("unclassified");
    expect(result.context).toBe("unclassified");
  });

  it("records ambiguity as unclassified for zero-role provenance", async () => {
    const fixture = await createClassifiedFixture({ roles: [], contractorMapping: false });
    const result = await classificationAtBothSites(fixture);
    expect(result.login).toBe("unclassified");
    expect(result.context).toBe("unclassified");
  });

  it("classifies contractor-only portal provenance as contractor", async () => {
    const fixture = await createClassifiedFixture({ roles: ["contractor"], contractorMapping: true });
    const result = await classificationAtBothSites(fixture);
    expect(result.login).toBe("contractor");
    expect(result.context).toBe("contractor");
  });

  it("classifies dual-hat provenance as management (authority-bearing identity dominates)", async () => {
    const fixture = await createClassifiedFixture({ roles: ["contractor", "company_owner"], contractorMapping: true });
    const result = await classificationAtBothSites(fixture);
    expect(result.login).toBe("management");
    expect(result.context).toBe("management");
  });

  it("pins the shared-vocabulary drift atom: all three derivation sites enumerate the canonical nine roles byte-identically", async () => {
    await systemDb(async (db) => {
      const canonical = [
        "executive_management", "company_owner", "financial_controller",
        "accounting", "compliance", "dispatcher", "equipment_management",
        "independent_auditor", "legal_counsel",
      ];
      for (const fn of ["auth_complete_password_login", "auth_select_session_organization", "auth_session_access_context"]) {
        const def = await db.query<{ def: string }>(
          `select pg_get_functiondef(oid) def from pg_proc where proname=$1`,
          [fn],
        );
        const match = def.rows[0]!.def.match(/role_code in \(([^)]+)\)/);
        expect(match, `${fn} must positively enumerate management provenance`).not.toBeNull();
        const roles = match![1]!.split(",").map((r) => r.trim().replace(/^'|'$/g, ""));
        expect(roles.slice().sort()).toEqual(canonical.slice().sort());
      }
    });
  });
});

describe("migration 0288 throttled-attempt audit visibility", () => {
  async function seedFailures(email: string, count: number, withinWindow: boolean) {
    await migrationFixtureDb(async (db) => {
      for (let i = 0; i < count; i += 1) {
        await db.query(
          `insert into auth_login_attempts(email,ip_address,success,created_at) values($1,null,false,now() - ($2)::interval)`,
          [email, withinWindow ? `${i + 1} minutes` : "20 minutes"],
        );
      }
    });
  }

  it("records throttled attempts with throttled=true once the failure count reaches the lockout threshold (darkness closed)", async () => {
    const fixture = await createFixture();
    await seedFailures(fixture.email, 5, true);
    const begin = await anonymous(
      `select * from auth_begin_password_login($1,$2,null)`,
      [fixture.email, "wrong-password"],
    );
    expect(begin.rows.length).toBe(0);
    await migrationFixtureDb(async (db) => {
      const rows = await db.query<{ throttled: boolean }>(
        `select throttled from auth_login_attempts where email=$1 and success=false order by created_at desc`,
        [fixture.email],
      );
      const throttledRows = rows.rows.filter((r) => r.throttled === true);
      expect(throttledRows.length).toBe(1);
    });
  });

  it("does not count throttled rows toward lockout anchoring — the window cannot self-sustain under throttled-only pressure (lockout-DoS bound preserved)", async () => {
    const fixture = await createFixture();
    await seedFailures(fixture.email, 5, true);
    await anonymous(`select * from auth_begin_password_login($1,$2,null)`, [fixture.email, "wrong-password"]);
    await anonymous(`select * from auth_begin_password_login($1,$2,null)`, [fixture.email, "wrong-password"]);
    await migrationFixtureDb(async (db) => {
      await db.query(
        `update auth_login_attempts set created_at=now() - interval '20 minutes' where email=$1 and throttled=false`,
        [fixture.email],
      );
    });
    const begin = await anonymous<{ login_challenge_token: string }>(
      `select * from auth_begin_password_login($1,$2,null)`,
      [fixture.email, password],
    );
    expect(begin.rows.length).toBe(1);
    await migrationFixtureDb(async (db) => {
      const rows = await db.query<{ throttled: boolean; success: boolean }>(
        `select throttled, success from auth_login_attempts where email=$1`,
        [fixture.email],
      );
      const throttledCount = rows.rows.filter((r) => r.throttled).length;
      expect(throttledCount).toBe(2);
    });
  });

  it("pre-existing rows without the discriminator default to throttled=false (additive migration backward compatibility)", async () => {
    await systemDb(async (db) => {
      const def = await db.query<{ column_default: string; is_nullable: string }>(
        `select column_default, is_nullable from information_schema.columns where table_name='auth_login_attempts' and column_name='throttled'`,
      );
      expect(def.rows[0]?.is_nullable).toBe("NO");
      expect(def.rows[0]?.column_default).toBe("false");
    });
  });
});
