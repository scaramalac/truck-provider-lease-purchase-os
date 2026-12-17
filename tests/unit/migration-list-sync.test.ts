import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const scriptPath = path.resolve('scripts/sync-migration-list.mjs');
const dynamicTestSource = `import { readdirSync } from 'node:fs';
expect(migrations.rows.map((row) => row.filename)).toEqual(readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort());
`;

function fixtureRoot(files: Record<string, string>, testSource = dynamicTestSource) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'migration-list-sync-'));
  fs.mkdirSync(path.join(root, 'db/migrations'), { recursive: true });
  fs.mkdirSync(path.join(root, 'tests/unit'), { recursive: true });
  for (const [filename, contents] of Object.entries(files)) {
    fs.writeFileSync(path.join(root, 'db/migrations', filename), contents);
  }
  fs.writeFileSync(path.join(root, 'tests/unit/database-foundation.test.ts'), testSource);
  return root;
}

function runSync(cwd: string, args: string[] = []) {
  return spawnSync(process.execPath, [scriptPath, ...args], { cwd, encoding: 'utf8' });
}

describe('migration-list sync governance utility', () => {
  it('accepts the canonical dynamic reconciliation control and emits a deterministic machine manifest', () => {
    const root = fixtureRoot({
      '0002_second.sql': 'select 2;',
      '0001_first.sql': 'select 1;'
    });
    const manifestPath = path.join(root, 'manifest.json');
    const result = runSync(root, ['--manifest', manifestPath]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('dynamic reconciliation conformant');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.schemaVersion).toBe('migration-list-sync/v1');
    expect(manifest.migrationCount).toBe(2);
    expect(manifest.canonicalSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(manifest.entries.map((entry: { filename: string }) => entry.filename)).toEqual(['0001_first.sql', '0002_second.sql']);
  });

  it('fails closed in check mode when a handwritten static expectation is present', () => {
    const root = fixtureRoot(
      { '0001_first.sql': 'select 1;' },
      `import { readFileSync } from 'node:fs';
expect(migrations.rows.map((row) => row.filename)).toEqual([
  '0001_first.sql',
]);
`
    );
    const result = runSync(root, ['--check']);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('handwritten/static migration expectation array is prohibited');
    expect(fs.readFileSync(path.join(root, 'tests/unit/database-foundation.test.ts'), 'utf8')).toContain("'0001_first.sql'");
  });

  it('converts a legacy handwritten static expectation to the dynamic control instead of regenerating it', () => {
    const root = fixtureRoot(
      { '0001_first.sql': 'select 1;', '0002_second.sql': 'select 2;' },
      `import { readFileSync } from 'node:fs';
expect(migrations.rows.map((row) => row.filename)).toEqual([
  '0001_first.sql',
]);
`
    );
    const repair = runSync(root);
    expect(repair.status).toBe(0);
    const rewritten = fs.readFileSync(path.join(root, 'tests/unit/database-foundation.test.ts'), 'utf8');
    expect(rewritten).toContain('readdirSync');
    expect(rewritten).toContain("toEqual(readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort())");
    expect(rewritten).not.toContain("'0001_first.sql',");
    const check = runSync(root, ['--check']);
    expect(check.status).toBe(0);
  });

  it('rejects undocumented z-suffix collisions by numeric portion', () => {
    const root = fixtureRoot({
      '0002_good.sql': 'select 1;',
      '0002z_evil.sql': 'select 2;'
    });
    const result = runSync(root, ['--check']);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('undocumented z-suffix');
    expect(result.stderr).toContain('numeric migration identifier 2 is duplicated');
  });

  it('rejects duplicate canonical numeric identifiers', () => {
    const root = fixtureRoot({
      '0002_first.sql': 'select 1;',
      '0002_second.sql': 'select 2;'
    });
    const result = runSync(root, ['--check']);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('numeric migration identifier 2 is duplicated');
  });

  it('accepts only exact documented legacy z-pair filenames', () => {
    const root = fixtureRoot({
      '0158_approval_evidence_type_relevance.sql': 'select 1;',
      '0158z_approval_keying_lineage_bounds.sql': 'select 2;'
    });
    const result = runSync(root, ['--check']);
    expect(result.status).toBe(0);
  });

  it('rejects migration filenames missing valid numeric identifiers', () => {
    const root = fixtureRoot({
      '0001_valid.sql': 'select 1;',
      'missing_identifier.sql': 'select 2;'
    });
    const result = runSync(root, ['--check']);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('missing a valid numeric migration identifier');
  });
});
