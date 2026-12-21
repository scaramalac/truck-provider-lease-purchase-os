import type { PoolClient } from 'pg';

export async function resolveOrganizationAuthorityRecipientIds(
  db: Pick<PoolClient, 'query'>,
  input: {
    organizationId: string;
    sessionTokenHash: string | null;
    roleCodes: string[];
  }
) {
  const result = await db.query<{ user_id: string }>(
    `select user_id
       from auth_identity_authority_projection($1,$2,null,null,$3::text[],null)
      order by created_at,user_id`,
    [input.sessionTokenHash, input.organizationId, input.roleCodes]
  );
  return result.rows.map((row) => row.user_id);
}
