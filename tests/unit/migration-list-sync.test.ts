import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { canonicalizeMigrationSql, sha256MigrationSql } from '@/lib/migration-manifest';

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

  it('canonicalizes CRLF migration bytes before hashing machine manifests', () => {
    const lines = ['select 1;', 'select 2;'];
    const lfRoot = fixtureRoot({ '0001_first.sql': lines.join('\n') });
    const crlfRoot = fixtureRoot({ '0001_first.sql': lines.join('\r\n') });
    const lfManifestPath = path.join(lfRoot, 'manifest.json');
    const crlfManifestPath = path.join(crlfRoot, 'manifest.json');

    expect(runSync(lfRoot, ['--manifest', lfManifestPath]).status).toBe(0);
    expect(runSync(crlfRoot, ['--manifest', crlfManifestPath]).status).toBe(0);
    const lfManifest = JSON.parse(fs.readFileSync(lfManifestPath, 'utf8'));
    const crlfManifest = JSON.parse(fs.readFileSync(crlfManifestPath, 'utf8'));
    expect(crlfManifest.entries).toEqual(lfManifest.entries);
    expect(crlfManifest.canonicalSha256).toBe(lfManifest.canonicalSha256);
  });

  it('keeps machine-manifest canonicalization parity with the TypeScript helper and refuses noncanonical endings', () => {
    const accepted = [
      ['lf', 'select 1;\nselect 2;'],
      ['uniform-crlf', 'select 1;\r\nselect 2;']
    ] as const;
    for (const [name, sql] of accepted) {
      const root = fixtureRoot({ '0001_first.sql': sql });
      const manifestPath = path.join(root, 'manifest.json');
      const result = runSync(root, ['--manifest', manifestPath]);
      expect(result.status, name).toBe(0);
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      expect(manifest.entries).toHaveLength(1);
      expect(manifest.entries[0].sha256).toBe(sha256MigrationSql(sql));
    }

    const refused = [
      ['lone-cr', 'select 1;\rselect 2;'],
      ['mixed-endings', 'select 1;\nselect 2;\r\nselect 3;']
    ] as const;
    for (const [name, sql] of refused) {
      expect(() => canonicalizeMigrationSql(sql), name).toThrow(/lone-CR or mixed LF\/CRLF content is refused/);
      const root = fixtureRoot({ '0001_first.sql': sql });
      const result = runSync(root, ['--check']);
      expect(result.status, name).toBe(1);
      expect(result.stderr).toContain('lone-CR or mixed LF/CRLF content is refused');
    }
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
