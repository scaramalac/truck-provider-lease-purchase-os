import type { PoolClient } from 'pg';
import { createHash } from 'node:crypto';

type Db = Pick<PoolClient, 'query'>;

// R-3 posted-row privilege audit (lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md).
// Ratchet design sanctioned by the spec ("hash-pinned or ratcheted so privilege drift fails CI"):
// the exact UPDATE/DELETE grantee set on every posted-entry table is pinned. Any privilege drift —
// a new grant outside the governed function paths, or a revocation breaking one — fails the audit
// naming the violating grant.
//
// Honest depth note: posted-ROW immutability is enforced at trigger and force-RLS layer (posted
// content cannot be mutated through any runtime session); table-level UPDATE/DELETE grants to
// runtime roles exist because governed posting/reversal function paths execute as those roles
// under current architecture. Deeper privilege separation (security-definer-only mutation paths)
// is recorded as future work in lane-evidence and is not claimed here.

export const POSTED_ENTRY_TABLES = [
  'journal_entries',
  'journal_lines',
  'posting_batches',
  'settlement_statements',
  'settlement_lines'
] as const;

// Exact pinned grantee set per posted-entry table for UPDATE/DELETE privileges.
// The four runtime roles carry table-level grants because governed posting/reversal
// functions execute as those roles — row-level immutability is trigger/RLS enforced
// (see depth note above). The migration-owner role is deliberately absent: it holds
// no explicit grants — its relacl entries are ownership artifacts, and ownership is
// environment-dependent (lpos on lane hosts, lpos_ci in CI), never a grant in the
// security sense. Auditing it as one was a category error that made the audit
// environment-sensitive; owner-self acl entries are excluded from the scan below.
export const PINNED_MUTATION_GRANTEES = [
  'lpos_runtime_anonymous',
  'lpos_runtime_contractor',
  'lpos_runtime_management',
  'lpos_runtime_system'
] as const;

export const POSTED_ROW_PRIVILEGE_BASELINE_HASH = createHash('sha256')
  .update(JSON.stringify({ tables: POSTED_ENTRY_TABLES, grantees: PINNED_MUTATION_GRANTEES, privileges: ['UPDATE', 'DELETE'] }))
  .digest('hex');

export type PostedRowPrivilegeViolation = {
  tableName: string;
  grantee: string;
  privilegeType: string;
  kind: 'unratcheted_grant' | 'missing_governed_grant';
};

export async function auditPostedRowPrivileges(db: Db): Promise<PostedRowPrivilegeViolation[]> {
  // pg_class.relacl via aclexplode: full grant visibility regardless of the auditing role
  // (information_schema.table_privileges filters by currently-enabled-role visibility and
  // would silently under-report — an audit must never inherit the auditor's blindness).
  const actual = await db.query<{ table_name: string; grantee: string; privilege_type: string }>(
    `select c.relname table_name, case when a.grantee = 0 then 'public' else a.grantee::regrole::text end grantee, a.privilege_type
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
       cross join lateral aclexplode(c.relacl) a
      where c.relname = any($1::text[])
        and a.privilege_type in ('UPDATE','DELETE')
        and (a.grantee = 0 or a.grantee <> c.relowner)
      order by 1,2,3`,
    [POSTED_ENTRY_TABLES as unknown as string[]]
  );
  const violations: PostedRowPrivilegeViolation[] = [];
  const pinned = new Set(PINNED_MUTATION_GRANTEES as unknown as string[]);
  const actualKeys = new Set<string>();
  for (const row of actual.rows) {
    const key = `${row.table_name}|${row.grantee}|${row.privilege_type}`;
    actualKeys.add(key);
    if (!pinned.has(row.grantee)) {
      violations.push({ tableName: row.table_name, grantee: row.grantee, privilegeType: row.privilege_type, kind: 'unratcheted_grant' });
    }
  }
  for (const table of POSTED_ENTRY_TABLES) {
    for (const grantee of PINNED_MUTATION_GRANTEES) {
      for (const privilege of ['UPDATE', 'DELETE']) {
        if (!actualKeys.has(`${table}|${grantee}|${privilege}`)) {
          violations.push({ tableName: table, grantee, privilegeType: privilege, kind: 'missing_governed_grant' });
        }
      }
    }
  }
  return violations;
}
