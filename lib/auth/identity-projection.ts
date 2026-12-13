import type { PoolClient } from 'pg';

export type IdentityUserProjectionRow = {
  user_id: string;
  email: string;
  full_name: string;
  status: string;
};

export async function listIdentityUserProjection(
  db: PoolClient,
  input: {
    sessionTokenHash: string | null;
    organizationId: string;
    userIds?: string[] | null;
    activeMembersOnly: boolean;
    activeUsersOnly: boolean;
  }
): Promise<IdentityUserProjectionRow[]> {
  const result = await db.query<IdentityUserProjectionRow>(
    `select user_id,email,full_name,status
       from auth_identity_user_projection($1,$2,$3,$4,$5)
      order by full_name`,
    [
      input.sessionTokenHash,
      input.organizationId,
      input.userIds ?? null,
      input.activeMembersOnly,
      input.activeUsersOnly
    ]
  );
  return result.rows;
}

export function identityFullNameMap(rows: IdentityUserProjectionRow[]) {
  return new Map(rows.map((row) => [row.user_id, row.full_name]));
}
