import type { PoolClient } from 'pg';
import { emitAuthEvent } from '@/lib/observability';

type Db = Pick<PoolClient, 'query'>;

export type PasswordResetIssuance =
  | { status: 'created'; token: string; passwordResetTokenId: string }
  | { status: 'duplicate'; passwordResetTokenId: string }
  | { status: 'unavailable' };

type GovernedPasswordResetRow = {
  status: 'created' | 'duplicate' | 'unavailable';
  password_reset_token_id: string | null;
  reset_token: string | null;
};

function mapIssuance(row: GovernedPasswordResetRow | undefined): PasswordResetIssuance {
  if (!row || row.status === 'unavailable') return { status: 'unavailable' };
  if (row.status === 'duplicate') {
    if (!row.password_reset_token_id) throw new Error('governed password reset duplicate omitted token lineage');
    return { status: 'duplicate', passwordResetTokenId: row.password_reset_token_id };
  }
  if (!row.reset_token || !row.password_reset_token_id) throw new Error('governed password reset issuance omitted token material');
  return { status: 'created', token: row.reset_token, passwordResetTokenId: row.password_reset_token_id };
}

export async function issuePasswordResetToken(
  db: Db,
  input: { sessionTokenHash: string; organizationId: string; email: string; idempotencyKey: string }
): Promise<PasswordResetIssuance> {
  const issue = async () => {
    const result = await db.query<GovernedPasswordResetRow>(
      `select * from admin_issue_password_reset($1,$2,$3,$4)`,
      [input.sessionTokenHash, input.organizationId, input.email, input.idempotencyKey]
    );
    return mapIssuance(result.rows[0]);
  };

  // Observability instrumentation (additive-only): emissions are total by
  // construction — they cannot throw. Ids only: never email, never token
  // material. resetTokenId is the id-key naming per the hygiene doctrine.
  const observe = (result: PasswordResetIssuance) => {
    emitAuthEvent({
      action: 'password-reset-issuance',
      outcome: 'success',
      organizationId: input.organizationId,
      entityId: result.status === 'unavailable' ? null : result.passwordResetTokenId,
      detail: { issuanceStatus: result.status }
    });
  };
  await db.query('savepoint governed_password_reset_issue');
  try {
    const result = await issue();
    await db.query('release savepoint governed_password_reset_issue');
    observe(result);
    return result;
  } catch (error) {
    await db.query('rollback to savepoint governed_password_reset_issue');
    if ((error as { code?: string }).code !== '23505') {
      emitAuthEvent({
        action: 'password-reset-issuance',
        outcome: 'failure',
        organizationId: input.organizationId,
        detail: { errorClass: (error as Error)?.constructor?.name ?? 'unknown' }
      });
      throw error;
    }
    const retry = await issue();
    await db.query('release savepoint governed_password_reset_issue');
    observe(retry);
    return retry;
  }
}
