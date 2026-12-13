import { readFileSync } from "node:fs";
import "../load-env-helper";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PoolClient } from "pg";
import { systemDb } from "@/lib/db";
import { migrationFixtureDb } from "@/scripts/fixture-db";
import { hashToken, randomToken } from "@/lib/crypto";
import { firstOrganization, suffix } from "./helpers";
import {
  acceptInvitationAction,
  assignUserRoleAction,
  confirmPasswordResetAction,
  inviteUserAction,
  requestPasswordResetAction,
  requestPublicPasswordResetAction,
  revokeUserRoleAction,
  revokeUserSessionsAction,
  type InviteState,
  type ResetState,
} from "@/lib/actions/admin-users";

const sessionState = vi.hoisted(() => ({ token: null as string | null }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "lpos_session" && sessionState.token
        ? { name, value: sessionState.token }
        : undefined,
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const idleInvite: InviteState = { status: "idle", message: "" };
const idleReset: ResetState = { status: "idle", message: "" };

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

function useSession(token: string | null) {
  sessionState.token = token;
}

afterEach(() => useSession(null));

async function createMemberUser(
  db: PoolClient,
  input: {
    organizationId: string;
    tag: string;
    label: string;
    roles?: string[];
    status?: string;
  },
) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required) values($1,$2,$3,false) returning id`,
    [
      `synthetic.cutadmin.${input.label}.${input.tag}@example.invalid`,
      `Synthetic CUT admin ${input.label} ${input.tag}`,
      input.status ?? "active",
    ],
  );
  const userId = user.rows[0]!.id;
  await db.query(
    `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,$3)`,
    [
      input.organizationId,
      userId,
      input.status === "invited" ? "invited" : "active",
    ],
  );
  for (const roleCode of input.roles ?? []) {
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`,
      [input.organizationId, userId, roleCode],
    );
  }
  return userId;
}

async function createActor(
  db: PoolClient,
  input: {
    organizationId: string;
    tag: string;
    label: string;
    roleCode: string;
  },
) {
  const userId = await createMemberUser(db, {
    ...input,
    roles: [input.roleCode],
  });
  const token = randomToken(32);
  await db.query(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3)`,
    [userId, hashToken(token), input.organizationId],
  );
  return { userId, token };
}

async function createAuthSession(
  db: PoolClient,
  input: { userId: string; organizationId: string },
) {
  const token = randomToken(32);
  const session = await db.query<{ id: string }>(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
     values($1,$2,true,now()+interval '2 hours',$3) returning id`,
    [input.userId, hashToken(token), input.organizationId],
  );
  return { token, sessionId: session.rows[0]!.id };
}

async function createOrganization(db: PoolClient, tag: string) {
  const organization = await db.query<{ id: string }>(
    `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
    [`Synthetic CUT Admin Org ${tag}`],
  );
  return organization.rows[0]!.id;
}

type ActionOutcome<T> =
  { kind: "returned"; value: T } | { kind: "thrown"; error: unknown };

async function capture<T>(promise: Promise<T>): Promise<ActionOutcome<T>> {
  try {
    return { kind: "returned", value: await promise };
  } catch (error) {
    return { kind: "thrown", error };
  }
}

// Post-behavior conformance oracle reads use the migration owner because the application action cannot be its own oracle.
async function migrationOwnerOracleDb<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const connectionString = process.env.MIGRATION_DATABASE_URL;
  if (!connectionString) throw new Error("MIGRATION_DATABASE_URL is required for migration-owner conformance oracle reads");
  return systemDb(work, connectionString);
}

function expectNoSuccessfulAction<T>(outcome: ActionOutcome<T>) {
  if (outcome.kind === "thrown") {
    expect(String((outcome.error as Error).message)).toMatch(
      /redirect:\/forbidden|requires users\.assign_privileged|not found in this organization/,
    );
    return;
  }
  const value = outcome.value as { status?: string; message?: string };
  expect(value.status).toBe("error");
  expect(value.message ?? "").not.toBe("");
}

async function invitationSnapshot(organizationId: string, email: string) {
  const result = await migrationOwnerOracleDb(async (db) =>
    db.query<{
      user_count: string;
      membership_count: string;
      invitation_count: string;
      unresolved_count: string;
      accepted_count: string;
      audit_count: string;
    }>(
      `select
       (select count(*)::text from users where email=$2) user_count,
       (select count(*)::text from organization_memberships om join users u on u.id=om.user_id where om.organization_id=$1 and u.email=$2) membership_count,
       (select count(*)::text from auth_invitations ai where ai.organization_id=$1 and ai.email=$2) invitation_count,
       (select count(*)::text from auth_invitations ai where ai.organization_id=$1 and ai.email=$2 and ai.accepted_at is null and ai.revoked_at is null) unresolved_count,
       (select count(*)::text from auth_invitations ai where ai.organization_id=$1 and ai.email=$2 and ai.accepted_at is not null) accepted_count,
       (select count(*)::text from audit_events ae join auth_invitations ai on ai.id=ae.entity_id where ai.organization_id=$1 and ai.email=$2 and ae.action in ('user.invited','user.invite_duplicate_retry','user.invite_conflict_rejected','user.invitation_accepted')) audit_count`,
      [organizationId, email],
    ),
  );
  return result.rows[0]!;
}

async function resetSnapshot(userId: string) {
  const result = await migrationOwnerOracleDb(async (db) =>
    db.query<{
      total_count: string;
      unresolved_count: string;
      used_count: string;
      revoked_count: string;
    }>(
      `select count(*)::text total_count,
       count(*) filter(where used_at is null and revoked_at is null)::text unresolved_count,
       count(*) filter(where used_at is not null)::text used_count,
       count(*) filter(where revoked_at is not null)::text revoked_count
       from password_reset_tokens where user_id=$1`,
      [userId],
    ),
  );
  return result.rows[0]!;
}

async function roleSnapshot(organizationId: string, userId: string) {
  const result = await systemDb(async (db) =>
    db.query<{
      active_count: string;
      revoked_count: string;
      audit_count: string;
    }>(
      `select
       (select count(*)::text from user_roles where organization_id=$1 and user_id=$2 and revoked_at is null) active_count,
       (select count(*)::text from user_roles where organization_id=$1 and user_id=$2 and revoked_at is not null) revoked_count,
       (select count(*)::text from audit_events ae
          where ae.organization_id=$1 and ae.action in ('user.role_assigned','user.role_revoked')
            and (ae.entity_id in (select id from user_roles where organization_id=$1 and user_id=$2)
              or ae.after_reference->>'userId'=$2::text)) audit_count`,
      [organizationId, userId],
    ),
  );
  return result.rows[0]!;
}

async function sessionSnapshot(
  organizationId: string,
  targetUserId: string,
  otherUserId: string,
) {
  const result = await migrationOwnerOracleDb(async (db) =>
    db.query<{
      target_active: string;
      target_revoked: string;
      other_active: string;
      audit_count: string;
    }>(
      `select
       (select count(*)::text from auth_sessions where user_id=$2 and revoked_at is null) target_active,
       (select count(*)::text from auth_sessions where user_id=$2 and revoked_at is not null) target_revoked,
       (select count(*)::text from auth_sessions where user_id=$3 and revoked_at is null) other_active,
       (select count(*)::text from audit_events where organization_id=$1 and entity_type='user' and entity_id=$2 and action in ('auth.sessions_revoked','user.sessions_revoked')) audit_count`,
      [organizationId, targetUserId, otherUserId],
    ),
  );
  return result.rows[0]!;
}

describe("CUT-admin governed-function behavior conformance", () => {
  it("rejects unauthorized invitation issuance before mutation, preserves exact retry behavior, and completes bearer-token claim", async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const email = `synthetic.cutadmin.invitee.${tag}@example.invalid`;
    const actors = await migrationFixtureDb(async (db) => ({
      denied: await createActor(db, {
        organizationId,
        tag,
        label: "invitedenied",
        roleCode: "dispatcher",
      }),
      admin: await createActor(db, {
        organizationId,
        tag,
        label: "inviteadmin",
        roleCode: "system_administrator",
      }),
    }));
    const idempotencyKey = `invite_${tag}_exact_key`;

    useSession(actors.denied.token);
    const beforeDenied = await invitationSnapshot(organizationId, email);
    const deniedOutcome = await capture(
      inviteUserAction(
        idleInvite,
        form({
          email,
          fullName: "Synthetic CUT Invitee",
          roleCode: "dispatcher",
          contractorId: "",
          idempotencyKey,
        }),
      ),
    );
    expectNoSuccessfulAction(deniedOutcome);
    expect(await invitationSnapshot(organizationId, email)).toEqual(
      beforeDenied,
    );
    expect(beforeDenied).toMatchObject({
      user_count: "0",
      membership_count: "0",
      invitation_count: "0",
      audit_count: "0",
    });

    useSession(actors.admin.token);
    const created = await inviteUserAction(
      idleInvite,
      form({
        email,
        fullName: "Synthetic CUT Invitee",
        roleCode: "dispatcher",
        contractorId: "",
        idempotencyKey,
      }),
    );
    expect(created.status).toBe("success");
    expect(created.inviteUrl).toBeTruthy();
    expect(await invitationSnapshot(organizationId, email)).toMatchObject({
      user_count: "1",
      membership_count: "1",
      invitation_count: "1",
      unresolved_count: "1",
      accepted_count: "0",
      audit_count: "1",
    });

    const rawToken = new URL(created.inviteUrl!).searchParams.get("token");
    expect(rawToken).toBeTruthy();
    const storedToken = await systemDb(async (db) =>
      db.query<{ token_hash: string }>(
        `select token_hash from auth_invitations where organization_id=$1 and email=$2`,
        [organizationId, email],
      ),
    );
    expect(storedToken.rows[0]!.token_hash).toBe(hashToken(rawToken!));
    expect(storedToken.rows[0]!.token_hash).not.toBe(rawToken);

    const duplicate = await inviteUserAction(
      idleInvite,
      form({
        email,
        fullName: "Synthetic CUT Invitee",
        roleCode: "dispatcher",
        contractorId: "",
        idempotencyKey,
      }),
    );
    expect(duplicate).toMatchObject({ status: "success" });
    expect(duplicate.inviteUrl).toBeUndefined();
    expect(await invitationSnapshot(organizationId, email)).toMatchObject({
      invitation_count: "1",
      unresolved_count: "1",
      audit_count: "2",
    });

    useSession(null);
    const claim = new FormData();
    claim.set("token", rawToken!);
    claim.set("password", "SyntheticInvitePass123!");
    await acceptInvitationAction(claim);

    const activation = await migrationOwnerOracleDb(async (db) =>
      db.query<{
        user_status: string;
        membership_status: string;
        active_roles: string;
        password_matches: boolean;
      }>(
        `select u.status user_status,om.membership_status,
         count(ur.id) filter(where ur.revoked_at is null and ur.role_code='dispatcher')::text active_roles,
         (u.password_hash is not null and crypt($3,u.password_hash)=u.password_hash) password_matches
         from users u
         join organization_memberships om on om.user_id=u.id and om.organization_id=$1
         left join user_roles ur on ur.organization_id=om.organization_id and ur.user_id=u.id
        where u.email=$2 group by u.id,om.membership_status`,
        [organizationId, email, "SyntheticInvitePass123!"],
      ),
    );
    expect(activation.rows[0]).toMatchObject({
      user_status: "active",
      membership_status: "active",
      active_roles: "1",
    });
    expect(activation.rows[0]!.password_matches).toBe(true);
    expect(await invitationSnapshot(organizationId, email)).toMatchObject({
      unresolved_count: "0",
      accepted_count: "1",
      audit_count: "3",
    });
  });

  it("keeps public reset non-mutating, enforces administrative reset authority, and preserves claim/session revocation semantics", async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const fixture = await migrationFixtureDb(async (db) => {
      const targetUserId = await createMemberUser(db, {
        organizationId,
        tag,
        label: "resettarget",
        roles: ["dispatcher"],
      });
      const ownerTargetId = await createMemberUser(db, {
        organizationId,
        tag,
        label: "resetowner",
        roles: ["company_owner"],
      });
      const denied = await createActor(db, {
        organizationId,
        tag,
        label: "resetdenied",
        roleCode: "equipment_management",
      });
      const admin = await createActor(db, {
        organizationId,
        tag,
        label: "resetadmin",
        roleCode: "system_administrator",
      });
      return { targetUserId, ownerTargetId, denied, admin };
    });
    const targetEmail = `synthetic.cutadmin.resettarget.${tag}@example.invalid`;
    const ownerEmail = `synthetic.cutadmin.resetowner.${tag}@example.invalid`;

    const beforePublic = await resetSnapshot(fixture.targetUserId);
    const publicResult = await requestPublicPasswordResetAction(
      idleReset,
      form({ email: targetEmail, idempotencyKey: `public_${tag}_exact_key` }),
    );
    expect(publicResult.status).toBe("success");
    expect(await resetSnapshot(fixture.targetUserId)).toEqual(beforePublic);
    expect(beforePublic).toMatchObject({
      total_count: "0",
      unresolved_count: "0",
    });

    useSession(fixture.denied.token);
    await expect(
      requestPasswordResetAction(
        idleReset,
        form({ email: targetEmail, idempotencyKey: `denied_${tag}_exact_key` }),
      ),
    ).rejects.toThrow("redirect:/forbidden");
    expect(await resetSnapshot(fixture.targetUserId)).toEqual(beforePublic);

    useSession(fixture.admin.token);
    const privilegedDenied = await requestPasswordResetAction(
      idleReset,
      form({ email: ownerEmail, idempotencyKey: `owner_${tag}_exact_key` }),
    );
    expect(privilegedDenied.status).toBe("error");
    expect(privilegedDenied.message).toMatch(/company owner/);
    expect(await resetSnapshot(fixture.ownerTargetId)).toMatchObject({
      total_count: "0",
      unresolved_count: "0",
    });

    const key = `reset_${tag}_exact_key`;
    const issued = await requestPasswordResetAction(
      idleReset,
      form({ email: targetEmail, idempotencyKey: key }),
    );
    expect(issued.status).toBe("success");
    expect(issued.resetUrl).toBeTruthy();
    expect(await resetSnapshot(fixture.targetUserId)).toMatchObject({
      total_count: "1",
      unresolved_count: "1",
      used_count: "0",
    });
    const rawToken = new URL(issued.resetUrl!).searchParams.get("token");
    expect(rawToken).toBeTruthy();
    const storedToken = await migrationOwnerOracleDb(async (db) =>
      db.query<{ token_hash_matches: boolean }>(
        `select (token_hash=$2) token_hash_matches from password_reset_tokens where user_id=$1`,
        [fixture.targetUserId, hashToken(rawToken!)],
      ),
    );
    expect(storedToken.rows[0]!.token_hash_matches).toBe(true);

    const duplicate = await requestPasswordResetAction(
      idleReset,
      form({ email: targetEmail, idempotencyKey: key }),
    );
    expect(duplicate.status).toBe("success");
    expect(duplicate.resetUrl).toBeUndefined();
    expect(await resetSnapshot(fixture.targetUserId)).toMatchObject({
      total_count: "1",
      unresolved_count: "1",
      used_count: "0",
    });

    const priorSession = await migrationFixtureDb(async (db) =>
      createAuthSession(db, { userId: fixture.targetUserId, organizationId }),
    );
    const claim = new FormData();
    claim.set("token", rawToken!);
    claim.set("password", "SyntheticResetPass123!");
    await confirmPasswordResetAction(claim);

    const afterClaim = await migrationOwnerOracleDb(async (db) =>
      db.query<{
        password_matches: boolean;
        active_sessions: string;
        revoked_sessions: string;
        reset_audit_count: string;
      }>(
        `select (u.password_hash is not null and crypt($2,u.password_hash)=u.password_hash) password_matches,
         count(s.id) filter(where s.revoked_at is null)::text active_sessions,
         count(s.id) filter(where s.revoked_at is not null)::text revoked_sessions,
         (select count(*)::text from audit_events where entity_type='user' and entity_id=u.id and action='auth.password_reset') reset_audit_count
         from users u left join auth_sessions s on s.user_id=u.id
        where u.id=$1 group by u.id`,
        [fixture.targetUserId, "SyntheticResetPass123!"],
      ),
    );
    expect(afterClaim.rows[0]!.password_matches).toBe(true);
    expect(afterClaim.rows[0]).toMatchObject({
      active_sessions: "0",
      reset_audit_count: "1",
    });
    expect(Number(afterClaim.rows[0]!.revoked_sessions)).toBeGreaterThanOrEqual(
      1,
    );
    expect(await resetSnapshot(fixture.targetUserId)).toMatchObject({
      total_count: "1",
      unresolved_count: "0",
      used_count: "1",
    });

    const replay = new FormData();
    replay.set("token", rawToken!);
    replay.set("password", "SyntheticReplayPass123!");
    await expect(confirmPasswordResetAction(replay)).rejects.toThrow(
      /invalid or expired/,
    );
    expect(priorSession.token).toBeTruthy();
  });

  it("enforces role-assignment permission, privileged-role authority, tenant-scoped revocation, and positive role lifecycle", async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const fixture = await migrationFixtureDb(async (db) => {
      const targetUserId = await createMemberUser(db, {
        organizationId,
        tag,
        label: "roletarget",
      });
      const denied = await createActor(db, {
        organizationId,
        tag,
        label: "roledenied",
        roleCode: "dispatcher",
      });
      const admin = await createActor(db, {
        organizationId,
        tag,
        label: "roleadmin",
        roleCode: "system_administrator",
      });
      const owner = await createActor(db, {
        organizationId,
        tag,
        label: "roleowner",
        roleCode: "company_owner",
      });
      const secondOrganizationId = await createOrganization(
        db,
        `second-${tag}`,
      );
      const externalUserId = await createMemberUser(db, {
        organizationId: secondOrganizationId,
        tag,
        label: "externaltarget",
        roles: ["equipment_management"],
      });
      const externalRole = await db.query<{ id: string }>(
        `select id from user_roles where organization_id=$1 and user_id=$2 and role_code='equipment_management'`,
        [secondOrganizationId, externalUserId],
      );
      return {
        targetUserId,
        denied,
        admin,
        owner,
        externalRoleId: externalRole.rows[0]!.id,
      };
    });

    useSession(fixture.denied.token);
    const beforeDenied = await roleSnapshot(
      organizationId,
      fixture.targetUserId,
    );
    await expect(
      assignUserRoleAction(
        form({
          userId: fixture.targetUserId,
          roleCode: "equipment_management",
        }),
      ),
    ).rejects.toThrow("redirect:/forbidden");
    expect(await roleSnapshot(organizationId, fixture.targetUserId)).toEqual(
      beforeDenied,
    );
    expect(beforeDenied).toMatchObject({
      active_count: "0",
      revoked_count: "0",
      audit_count: "0",
    });

    useSession(fixture.admin.token);
    await assignUserRoleAction(
      form({ userId: fixture.targetUserId, roleCode: "equipment_management" }),
    );
    expect(
      await roleSnapshot(organizationId, fixture.targetUserId),
    ).toMatchObject({ active_count: "1", audit_count: "1" });

    await expect(
      assignUserRoleAction(
        form({ userId: fixture.targetUserId, roleCode: "accounting" }),
      ),
    ).rejects.toThrow(/users\.assign_privileged/);
    expect(
      await roleSnapshot(organizationId, fixture.targetUserId),
    ).toMatchObject({ active_count: "1", audit_count: "1" });

    useSession(fixture.owner.token);
    await assignUserRoleAction(
      form({ userId: fixture.targetUserId, roleCode: "accounting" }),
    );
    expect(
      await roleSnapshot(organizationId, fixture.targetUserId),
    ).toMatchObject({ active_count: "2", audit_count: "2" });

    const roles = await systemDb(async (db) =>
      db.query<{ id: string; role_code: string }>(
        `select id,role_code from user_roles where organization_id=$1 and user_id=$2 and revoked_at is null`,
        [organizationId, fixture.targetUserId],
      ),
    );
    const equipmentRoleId = roles.rows.find(
      (row) => row.role_code === "equipment_management",
    )!.id;
    const accountingRoleId = roles.rows.find(
      (row) => row.role_code === "accounting",
    )!.id;

    useSession(fixture.admin.token);
    await expect(
      revokeUserRoleAction(form({ userRoleId: accountingRoleId })),
    ).rejects.toThrow(/users\.assign_privileged/);
    expect(
      await roleSnapshot(organizationId, fixture.targetUserId),
    ).toMatchObject({
      active_count: "2",
      revoked_count: "0",
      audit_count: "2",
    });
    await expect(
      revokeUserRoleAction(form({ userRoleId: fixture.externalRoleId })),
    ).rejects.toThrow(/not found in this organization/);
    const externalRoleState = await systemDb(async (db) =>
      db.query<{ revoked_at: string | null }>(
        `select revoked_at from user_roles where id=$1`,
        [fixture.externalRoleId],
      ),
    );
    expect(externalRoleState.rows[0]!.revoked_at).toBeNull();

    await revokeUserRoleAction(form({ userRoleId: equipmentRoleId }));
    expect(
      await roleSnapshot(organizationId, fixture.targetUserId),
    ).toMatchObject({
      active_count: "1",
      revoked_count: "1",
      audit_count: "3",
    });

    useSession(fixture.owner.token);
    await revokeUserRoleAction(form({ userRoleId: accountingRoleId }));
    expect(
      await roleSnapshot(organizationId, fixture.targetUserId),
    ).toMatchObject({
      active_count: "0",
      revoked_count: "2",
      audit_count: "4",
    });
  });

  it("rejects unauthorized session revocation before mutation and revokes only the authorized target user sessions", async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const fixture = await migrationFixtureDb(async (db) => {
      const targetUserId = await createMemberUser(db, {
        organizationId,
        tag,
        label: "sessiontarget",
      });
      const otherUserId = await createMemberUser(db, {
        organizationId,
        tag,
        label: "sessionother",
      });
      const denied = await createActor(db, {
        organizationId,
        tag,
        label: "sessiondenied",
        roleCode: "dispatcher",
      });
      const admin = await createActor(db, {
        organizationId,
        tag,
        label: "sessionadmin",
        roleCode: "system_administrator",
      });
      await createAuthSession(db, { userId: targetUserId, organizationId });
      await createAuthSession(db, { userId: targetUserId, organizationId });
      await createAuthSession(db, { userId: otherUserId, organizationId });
      return { targetUserId, otherUserId, denied, admin };
    });

    useSession(fixture.denied.token);
    const beforeDenied = await sessionSnapshot(
      organizationId,
      fixture.targetUserId,
      fixture.otherUserId,
    );
    await expect(
      revokeUserSessionsAction(form({ userId: fixture.targetUserId })),
    ).rejects.toThrow("redirect:/forbidden");
    expect(
      await sessionSnapshot(
        organizationId,
        fixture.targetUserId,
        fixture.otherUserId,
      ),
    ).toEqual(beforeDenied);
    expect(beforeDenied).toMatchObject({
      target_active: "2",
      target_revoked: "0",
      other_active: "1",
      audit_count: "0",
    });

    useSession(fixture.admin.token);
    await revokeUserSessionsAction(form({ userId: fixture.targetUserId }));
    expect(
      await sessionSnapshot(
        organizationId,
        fixture.targetUserId,
        fixture.otherUserId,
      ),
    ).toMatchObject({
      target_active: "0",
      target_revoked: "2",
      other_active: "1",
      audit_count: "1",
    });
  });

  it("renders administration session status through the governed inventory function", async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const admin = await migrationFixtureDb(async (db) =>
      createActor(db, {
        organizationId,
        tag,
        label: "pageadmin",
        roleCode: "system_administrator",
      }),
    );

    useSession(admin.token);
    const { default: AdministrationPage } = await import(
      "@/app/(authenticated)/administration/page"
    );
    const page = await AdministrationPage();
    expect(page).toBeTruthy();

    const source = readFileSync(
      "app/(authenticated)/administration/page.tsx",
      "utf8",
    );
    expect(source).toContain("admin_session_inventory");
    expect(source).toContain("admin_identity_console_projection");
    expect(source).toContain("getSessionTokenHash");
    expect(source).not.toMatch(/\b(?:from|join|into|update)\s+(?:users|organization_memberships|user_roles|auth_sessions)\b/);
  });

});
