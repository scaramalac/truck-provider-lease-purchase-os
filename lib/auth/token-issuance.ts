import type { PoolClient } from 'pg';
import { hashToken, randomToken } from '@/lib/crypto';

type Db = Pick<PoolClient, 'query'>;

export type PasswordResetIssuance =
  | { status: 'created'; token: string; passwordResetTokenId: string }
  | { status: 'duplicate'; passwordResetTokenId: string }
  | { status: 'unavailable' };

export async function issuePasswordResetToken(db: Db, input: { email: string; idempotencyKey: string }): Promise<PasswordResetIssuance> {
  const user = await db.query<{ id: string }>(
    `select id from users where email=$1 and status='active' for update`,
    [input.email]
  );
  const userId = user.rows[0]?.id;
  if (!userId) return { status: 'unavailable' };

  const duplicate = await db.query<{ id: string }>(
    `select id from password_reset_tokens where user_id=$1 and idempotency_key=$2`,
    [userId, input.idempotencyKey]
  );
  if (duplicate.rows[0]) return { status: 'duplicate', passwordResetTokenId: duplicate.rows[0].id };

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
