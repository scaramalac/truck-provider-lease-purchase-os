import type { PoolClient } from 'pg';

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

  await db.query('savepoint governed_password_reset_issue');
  try {
    const result = await issue();
    await db.query('release savepoint governed_password_reset_issue');
    return result;
  } catch (error) {
    await db.query('rollback to savepoint governed_password_reset_issue');
    if ((error as { code?: string }).code !== '23505') throw error;
    const retry = await issue();
    await db.query('release savepoint governed_password_reset_issue');
    return retry;
  }
}
