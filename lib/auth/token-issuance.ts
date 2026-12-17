import type { PoolClient } from 'pg';
import { hashToken, randomToken } from '@/lib/crypto';

type Db = Pick<PoolClient, 'query'>;

export type PasswordResetIssuance =
  | { status: 'created'; token: string; passwordResetTokenId: string }
  | { status: 'duplicate'; passwordResetTokenId: string }
  | { status: 'terminal_duplicate'; passwordResetTokenId: string }
  | { status: 'unavailable' }
  | { status: 'unauthorized' };

const privilegedRoles = new Set(['company_owner', 'executive_management', 'financial_controller', 'accounting', 'compliance', 'legal_counsel', 'independent_auditor', 'system_administrator']);

export async function issuePasswordResetToken(db: Db, input: { organizationId: string; actorUserId: string; email: string; idempotencyKey: string }): Promise<PasswordResetIssuance> {
  const user = await db.query<{ id: string }>(
    `select u.id
       from users u
       join organization_memberships om on om.user_id=u.id
      where u.email=$1
        and u.status='active'
        and om.organization_id=$2
        and om.membership_status='active'
      for update of u`,
    [input.email, input.organizationId]
  );
  const userId = user.rows[0]?.id;
  if (!userId) return { status: 'unavailable' };

  const authorization = await db.query<{ can_manage: boolean; can_assign_privileged: boolean; is_company_owner: boolean }>(
    `select user_has_permission($1,$2,'users.manage') can_manage,
            user_has_permission($1,$2,'users.assign_privileged') can_assign_privileged,
            exists(select 1 from user_roles where organization_id=$1 and user_id=$2 and role_code='company_owner' and revoked_at is null) is_company_owner`,
    [input.organizationId, input.actorUserId]
  );
  if (!authorization.rows[0]?.can_manage) return { status: 'unauthorized' };

  const targetRoles = await db.query<{ role_code: string }>(
    `select role_code from user_roles where organization_id=$1 and user_id=$2 and revoked_at is null`,
    [input.organizationId, userId]
  );
  const roleCodes = targetRoles.rows.map((row) => row.role_code);
  if (roleCodes.includes('company_owner') && !authorization.rows[0]?.is_company_owner) return { status: 'unauthorized' };
  if (roleCodes.some((role) => privilegedRoles.has(role)) && !authorization.rows[0]?.can_assign_privileged) return { status: 'unauthorized' };

  const duplicate = await db.query<{ id: string; terminal: boolean }>(
    `select id,(used_at is not null or revoked_at is not null or expires_at<=now()) terminal
       from password_reset_tokens
      where user_id=$1 and idempotency_key=$2`,
    [userId, input.idempotencyKey]
  );
  if (duplicate.rows[0]) {
    return duplicate.rows[0].terminal
      ? { status: 'terminal_duplicate', passwordResetTokenId: duplicate.rows[0].id }
      : { status: 'duplicate', passwordResetTokenId: duplicate.rows[0].id };
  }

  const recent = await db.query<{ count: string }>(
    `select count(*)::text count from password_reset_tokens where user_id=$1 and created_at>now() - interval '1 hour'`,
    [userId]
  );
  if (Number(recent.rows[0]?.count ?? 0) >= 5) return { status: 'unavailable' };

  await db.query(
    `update password_reset_tokens
        set revoked_at=now()
      where user_id=$1 and used_at is null and revoked_at is null`,
    [userId]
  );
  const token = randomToken(32);
  const inserted = await db.query<{ id: string }>(
    `insert into password_reset_tokens(user_id,token_hash,expires_at,idempotency_key)
     values($1,$2,now() + interval '30 minutes',$3) returning id`,
    [userId, hashToken(token), input.idempotencyKey]
  );
  return { status: 'created', token, passwordResetTokenId: inserted.rows[0]!.id };
}
