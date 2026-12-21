import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regression ratchet for the migration 0027 fresh-provisioning defect: a
// migration iterating pg_proc filtered only by owner — without a prokind
// restriction — hits citext's min/max aggregates (prokind 'a', created by
// 0001) with ALTER FUNCTION, which raises 'is an aggregate function' and
// rolls back the chain. The failure is environment-dependent: extension
// objects are owner-matched to the scan when the migration user is the
// bootstrap superuser (classic docker/dev fresh provisioning), while a
// non-superuser migration owner (CI) incidentally masks the defect. Every
// pg_proc ownership scan that drives ALTER FUNCTION statements must
// restrict to plain functions.

function migrationSources() {
  return readdirSync('db/migrations')
    .filter((file) => file.endsWith('.sql'))
    .map((file) => ({ file, sql: readFileSync(`db/migrations/${file}`, 'utf8') }));
}

describe('migration pg_proc ownership scans are prokind-restricted', () => {
  it('migration 0027 restricts the search_path pinning scan to plain functions', () => {
    const sql = readFileSync('db/migrations/0027_backup_search_path_hardening.sql', 'utf8');
    const scanBlock = sql.slice(sql.indexOf('from pg_catalog.pg_proc'));
    expect(scanBlock).toContain("p.prokind = 'f'");
    expect(sql.indexOf("p.prokind = 'f'")).toBeGreaterThan(sql.indexOf('p.proowner = current_user::regrole'));
  });

  it('no migration scans pg_proc by owner into alter-function execution without a prokind filter', () => {
    for (const { file, sql } of migrationSources()) {
      if (!sql.includes('pg_proc') || !/alter function/i.test(sql)) continue;
      const normalized = sql.toLowerCase();
      const scansByOwner = normalized.includes('proowner');
      if (!scansByOwner) continue;
      expect(
        normalized.includes('prokind'),
        `${file} scans pg_proc by owner and executes alter function without restricting prokind — aggregates/procedures/window functions raise hard errors and roll back fresh provisioning`
      ).toBe(true);
    }
  });

  it('vacuity control: the unfiltered scan shape is detected as a violation', () => {
    const violative = `do $$\nbegin\n  for r in select p.oid from pg_catalog.pg_proc p where p.proowner = current_user::regrole loop\n    execute format('alter function public.%I() set search_path = public', r.oid);\n  end loop;\nend $$;`;
    const normalized = violative.toLowerCase();
    expect(normalized.includes('proowner') && !normalized.includes('prokind')).toBe(true);
  });
});
