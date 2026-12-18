#!/usr/bin/env node
// Migration-list governance utility. The canonical product control is
// runtime-dynamic exact reconciliation in tests/unit/database-foundation.test.ts;
// this script must never canonize a replacement handwritten static array.
//
// Usage:
//   node scripts/sync-migration-list.mjs [--check] [--manifest <path>]
//
// Behavior:
// - validates migration filenames, numeric ordering, duplicate numeric IDs,
//   and the exact documented legacy z-pair exceptions;
// - accepts the dynamic readdirSync reconciliation control as conformant;
// - converts a legacy handwritten static expectation to the dynamic control
//   unless --check is passed, in which case it fails closed;
// - optionally emits a deterministic SHA-bound machine manifest.

import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const TEST_FILE = 'tests/unit/database-foundation.test.ts';
const MIGRATION_DIR = 'db/migrations';
const canonicalMigrationPattern = /^(\d{4,})_[a-z0-9_]+\.sql$/;
const legacyZMigrationPattern = /^(\d{4,})z_[a-z0-9_]+\.sql$/;
const documentedLegacyZMigrations = new Set([
  '0158z_approval_keying_lineage_bounds.sql',
  '0181z_legacy_quarantine_transition.sql',
  '0204z_financial_approval_role_bootstrap.sql'
]);
const dynamicExpression = "readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort()";
const dynamicPattern = /toEqual\(\s*readdirSync\(\s*['"]db\/migrations['"]\s*\)\s*\.filter\(\s*\(file\)\s*=>\s*file\.endsWith\(\s*['"]\.sql['"]\s*\)\s*\)\s*\.sort\(\s*\)\s*\)/;

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function canonicalizeMigrationSql(value) {
  let crlfCount = 0;
  let bareLfCount = 0;
  let loneCrCount = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === '\r') {
      if (value[index + 1] === '\n') {
        crlfCount += 1;
        index += 1;
      } else {
        loneCrCount += 1;
      }
    } else if (value[index] === '\n') {
      bareLfCount += 1;
    }
  }
  if (loneCrCount > 0 || (crlfCount > 0 && bareLfCount > 0)) {
    throw new Error('migration SQL line endings are noncanonical: lone-CR or mixed LF/CRLF content is refused');
  }
  return value.replace(/\r\n/g, '\n');
}

function parseArgs(argv) {
  const result = { check: false, manifest: undefined };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--check') result.check = true;
    else if (arg === '--manifest') {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error('--manifest requires a path');
      result.manifest = value;
      index += 1;
    } else if (arg.startsWith('--manifest=')) {
      const value = arg.slice('--manifest='.length);
      if (!value) throw new Error('--manifest requires a path');
      result.manifest = value;
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  return result;
}

function planMigrationFilenames(filenames) {
  const errors = [];
  const planned = [];
  for (const filename of filenames.filter((file) => file.endsWith('.sql'))) {
    const canonical = canonicalMigrationPattern.exec(filename);
    if (canonical) {
      planned.push({ filename, identifier: Number.parseInt(canonical[1], 10), legacyZSuffix: false });
      continue;
    }
    const legacyZ = legacyZMigrationPattern.exec(filename);
    if (legacyZ) {
      if (!documentedLegacyZMigrations.has(filename)) {
        errors.push(`${filename} uses an undocumented z-suffix/lexical migration identifier anomaly`);
      }
      planned.push({ filename, identifier: Number.parseInt(legacyZ[1], 10), legacyZSuffix: true });
      continue;
    }
    errors.push(`${filename} is missing a valid numeric migration identifier`);
  }

  const byIdentifier = new Map();
  for (const migration of planned) {
    const group = byIdentifier.get(migration.identifier) ?? [];
    group.push(migration);
    byIdentifier.set(migration.identifier, group);
  }
  for (const [identifier, migrations] of byIdentifier) {
    if (migrations.length < 2) continue;
    const canonicalCount = migrations.filter((migration) => !migration.legacyZSuffix).length;
    const documentedLegacyCount = migrations.filter((migration) => migration.legacyZSuffix && documentedLegacyZMigrations.has(migration.filename)).length;
    const allowedLegacyPair = migrations.length === 2 && canonicalCount === 1 && documentedLegacyCount === 1;
    if (!allowedLegacyPair) {
      errors.push(`numeric migration identifier ${identifier} is duplicated by ${migrations.map((migration) => migration.filename).join(', ')}`);
    }
  }
  if (errors.length) throw new Error(`migration filename governance failed:\n- ${errors.join('\n- ')}`);
  return planned.sort((left, right) => {
    if (left.identifier !== right.identifier) return left.identifier - right.identifier;
    if (left.legacyZSuffix !== right.legacyZSuffix) return left.legacyZSuffix ? 1 : -1;
    return left.filename.localeCompare(right.filename);
  });
}

function buildManifest(planned) {
  const entries = planned.map((migration, index) => {
    const contents = readFileSync(path.join(MIGRATION_DIR, migration.filename), 'utf8');
    return {
      ordinal: index + 1,
      filename: migration.filename,
      numericIdentifier: migration.identifier,
      legacyZSuffix: migration.legacyZSuffix,
      sha256: sha256(canonicalizeMigrationSql(contents))
    };
  });
  const canonical = JSON.stringify({ schemaVersion: 'migration-list-sync/v1', ordering: 'numeric-then-documented-legacy-z', entries });
  return {
    schemaVersion: 'migration-list-sync/v1',
    ordering: 'numeric-then-documented-legacy-z',
    migrationCount: entries.length,
    canonicalSha256: sha256(canonical),
    entries
  };
}

function locateStaticExpectationArray(source) {
  const anchor = /expect\(migrations\.rows\.map\(\(row\) => row\.filename\)\)\.toEqual\(\[/;
  const anchorMatch = anchor.exec(source);
  if (!anchorMatch) return null;
  const arrayStart = anchorMatch.index + anchorMatch[0].length - 1;
  let depth = 0;
  let end = -1;
  let inString = false;
  for (let index = arrayStart; index < source.length; index += 1) {
    const ch = source[index];
    if (inString) {
      if (ch === '\\') index += 1;
      else if (ch === "'") inString = false;
      continue;
    }
    if (ch === "'") inString = true;
    else if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        end = index;
        break;
      }
    }
  }
  if (end === -1) throw new Error('unbalanced static migration-list array literal');
  return { arrayStart, end };
}

function ensureReaddirImport(source) {
  if (/import\s*\{[^}]*\breaddirSync\b[^}]*\}\s*from\s*['"]node:fs['"]/.test(source)) return source;
  const fsImport = /import\s*\{([^}]+)\}\s*from\s*['"]node:fs['"]\s*;/.exec(source);
  if (fsImport) {
    const names = fsImport[1].split(',').map((name) => name.trim()).filter(Boolean);
    names.push('readdirSync');
    names.sort();
    return source.replace(fsImport[0], `import { ${names.join(', ')} } from 'node:fs';`);
  }
  return `import { readdirSync } from 'node:fs';\n${source}`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const planned = planMigrationFilenames(readdirSync(MIGRATION_DIR));
  if (!planned.length) throw new Error('no migration files found — refusing to validate an empty canon');
  const manifest = buildManifest(planned);

  const source = readFileSync(TEST_FILE, 'utf8');
  let dynamicConformant = dynamicPattern.test(source);
  const staticArray = locateStaticExpectationArray(source);
  const failures = [];
  let repairedStaticArray = false;

  if (staticArray && !args.check) {
    let rewritten = `${source.slice(0, staticArray.arrayStart)}${dynamicExpression}${source.slice(staticArray.end + 1)}`;
    rewritten = ensureReaddirImport(rewritten);
    writeFileSync(TEST_FILE, rewritten);
    repairedStaticArray = true;
    dynamicConformant = dynamicPattern.test(rewritten);
    console.log('sync-migration-list: converted legacy static migration expectation to runtime-dynamic reconciliation');
  } else if (dynamicConformant && !staticArray) {
    console.log(`sync-migration-list: dynamic reconciliation conformant (${planned.length} migrations)`);
  }

  if (!dynamicConformant) failures.push('database-foundation test must use runtime-dynamic readdirSync migration reconciliation');
  if (staticArray && !repairedStaticArray) failures.push('handwritten/static migration expectation array is prohibited');
  if (repairedStaticArray && !dynamicConformant) failures.push('static migration expectation repair failed to produce the dynamic control');

  if (args.manifest && !args.check) {
    mkdirSync(path.dirname(path.resolve(args.manifest)), { recursive: true });
    writeFileSync(args.manifest, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`sync-migration-list: wrote machine manifest ${args.manifest} sha256=${manifest.canonicalSha256}`);
  } else {
    console.log(`sync-migration-list: manifest count=${manifest.migrationCount} sha256=${manifest.canonicalSha256}`);
  }

  if (failures.length) {
    for (const failure of failures) console.error(`sync-migration-list: ${failure}`);
    process.exit(1);
  }
}

try {
  main();
} catch (error) {
  console.error(`sync-migration-list: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
