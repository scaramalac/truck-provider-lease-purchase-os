// Build-time embedding of the migration-currency manifest (round-2 assignment 3).
// Reads db/migrations, builds the canonical manifest per lib/migration-manifest,
// and writes lib/generated/migration-currency-manifest.ts binding the artifact
// to exactly this migration chain. Runs in the prebuild hook so every artifact
// carries its own chain identity.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { buildMigrationManifest } from '@/lib/migration-manifest';

function main() {
  const migrationDir = path.resolve(process.cwd(), 'db/migrations');
  const filenames = fs.readdirSync(migrationDir).filter((name) => name.endsWith('.sql')).sort();
  if (filenames.length === 0) {
    throw new Error('embed-migration-currency: no migrations found — refusing to embed an empty chain');
  }
  const files = filenames.map((filename) => ({
    filename,
    contents: fs.readFileSync(path.join(migrationDir, filename), 'utf8')
  }));
  let commitSha = 'unknown';
  try {
    commitSha = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  } catch {
    commitSha = process.env.GITHUB_SHA ?? 'unknown';
  }
  const manifest = buildMigrationManifest(files, commitSha);
  const body = `// GENERATED BUILD ARTIFACT — written by scripts/embed-migration-currency.ts at build time.
// Do not edit by hand. commitSha=${manifest.commitSha} canonical=${manifest.canonicalSha256}
import type { EmbeddedMigrationCurrencyManifest } from '@/lib/migration-currency';

export const embeddedMigrationCurrencyManifest: EmbeddedMigrationCurrencyManifest = ${JSON.stringify({
    schemaVersion: 1,
    commitSha: manifest.commitSha,
    generatedAt: new Date().toISOString(),
    migrationCount: manifest.entries.length,
    canonicalSha256: manifest.canonicalSha256,
    entries: manifest.entries.map((entry) => ({ filename: entry.filename, sha256: entry.sha256 }))
  }, null, 2)};
`;
  const outPath = path.resolve(process.cwd(), 'lib/generated/migration-currency-manifest.ts');
  fs.writeFileSync(outPath, body, 'utf8');
  console.log(`migration-currency manifest embedded: ${manifest.entries.length} migrations, canonical=${manifest.canonicalSha256.slice(0, 16)}…, commit=${manifest.commitSha.slice(0, 12)}`);
}

main();
