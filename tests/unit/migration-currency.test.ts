import { describe, expect, it } from 'vitest';
import { evaluateMigrationCurrency, type EmbeddedMigrationCurrencyManifest } from '@/lib/migration-currency';
import { buildMigrationManifest, sha256MigrationSql } from '@/lib/migration-manifest';

function manifestFor(entries: { filename: string; sha256: string }[]): EmbeddedMigrationCurrencyManifest {
  return { schemaVersion: 1, commitSha: 'test', generatedAt: 'test', migrationCount: entries.length, canonicalSha256: 'x'.repeat(64), entries };
}

const chain = [
  { filename: '0001_init.sql', sql: 'create table a(id int);\n' },
  { filename: '0002_more.sql', sql: 'create table b(id int);\n' }
] as const;
const firstEntry = { filename: chain[0].filename, sha256: sha256MigrationSql(chain[0].sql) };
const secondEntry = { filename: chain[1].filename, sha256: sha256MigrationSql(chain[1].sql) };
const entries = [firstEntry, secondEntry];

describe('migration-currency witness evaluation', () => {
  it('passes when the database exactly matches the embedded chain', () => {
    const verdict = evaluateMigrationCurrency(manifestFor(entries), [...entries]);
    expect(verdict.status).toBe('current');
  });

  it('fails closed when the database is behind the artifact', () => {
    const verdict = evaluateMigrationCurrency(manifestFor(entries), [firstEntry]);
    expect(verdict.status).toBe('noncurrent');
    if (verdict.status === 'noncurrent') {
      expect(verdict.comparison.missingAppliedMigrations).toEqual(['0002_more.sql']);
      expect(verdict.detail).toMatch(/database behind artifact/);
    }
  });

  it('fails closed when the database is ahead of or divergent from the artifact', () => {
    const verdict = evaluateMigrationCurrency(manifestFor(entries), [...entries, { filename: '0003_future.sql', sha256: 'z'.repeat(64) }]);
    expect(verdict.status).toBe('noncurrent');
    if (verdict.status === 'noncurrent') {
      expect(verdict.comparison.unexpectedAppliedMigrations).toEqual(['0003_future.sql']);
      expect(verdict.detail).toMatch(/ahead of or divergent/);
    }
  });

  it('fails closed when applied content drifted from artifact-canonical bytes', () => {
    const drifted = [{ ...firstEntry }, { filename: secondEntry.filename, sha256: 'f'.repeat(64) }];
    const verdict = evaluateMigrationCurrency(manifestFor(entries), drifted);
    expect(verdict.status).toBe('noncurrent');
    if (verdict.status === 'noncurrent') {
      expect(verdict.comparison.mismatchedMigrationHashes).toEqual(['0002_more.sql']);
      expect(verdict.detail).toMatch(/drifted/);
    }
  });

  it('reports all three defect species in one verdict when compositionally divergent', () => {
    const messy = [
      { filename: firstEntry.filename, sha256: 'f'.repeat(64) },
      { filename: '0003_future.sql', sha256: 'z'.repeat(64) }
    ];
    const verdict = evaluateMigrationCurrency(manifestFor(entries), messy);
    expect(verdict.status).toBe('noncurrent');
    if (verdict.status === 'noncurrent') {
      expect(verdict.comparison.missingAppliedMigrations).toEqual(['0002_more.sql']);
      expect(verdict.comparison.unexpectedAppliedMigrations).toEqual(['0003_future.sql']);
      expect(verdict.comparison.mismatchedMigrationHashes).toEqual(['0001_init.sql']);
    }
  });

  it('the placeholder manifest (zero entries) mismatches any real database — fail-closed direction', () => {
    const verdict = evaluateMigrationCurrency(manifestFor([]), [...entries]);
    expect(verdict.status).toBe('noncurrent');
    if (verdict.status === 'noncurrent') {
      expect(verdict.comparison.unexpectedAppliedMigrations.length).toBe(2);
    }
  });

  it('embed input derivation composes with the existing manifest builder byte-exactly', () => {
    const files = chain.map((c) => ({ filename: c.filename, contents: c.sql }));
    const manifest = buildMigrationManifest(files, 'abc123');
    const derived = manifest.entries.map((e) => ({ filename: e.filename, sha256: e.sha256 }));
    expect(derived).toEqual(entries);
  });
});
