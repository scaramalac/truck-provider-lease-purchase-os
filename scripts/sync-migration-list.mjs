#!/usr/bin/env node
// Mechanically regenerate the migration filename expectation inside
// tests/unit/database-foundation.test.ts from the actual db/migrations
// directory. The handwritten list is deprecated as maintenance practice
// (CTO migration-chain-repair-directive-2026-12-17): branches writing
// migrations must never hand-maintain the test list — generator-first is
// the doctrine. The generator defines the canonical formatting: one
// filename per line, trailing comma, two-space indent inside the array.
//
// Usage:
//   node scripts/sync-migration-list.mjs           rewrite in place if drifted
//   node scripts/sync-migration-list.mjs --check   exit 1 if drifted, no write
//
// Fail-loud behavior: if the test file does not carry exactly one
// recognizable migration-list expectation anchored to schema_migrations,
// the generator refuses to guess and exits non-zero.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const TEST_FILE = 'tests/unit/database-foundation.test.ts';
const MIGRATION_DIR = 'db/migrations';
const checkOnly = process.argv.includes('--check');

// Number tokens are 4 digits with an optional single-letter disambiguation
// suffix (e.g. 0158z) — the sanctioned repair shape for historical same-number
// collisions that could not be renumbered forward because they were already
// applied in durable environments. New collisions must be renumbered forward
// instead (CTO migration-0136-adjudication-ruling-2026-12-17).
const NUMBERED = /^(\d{4}[a-z]?)_.+\.sql$/;

const filenames = readdirSync(MIGRATION_DIR)
  .filter((name) => NUMBERED.test(name))
  .sort();

if (filenames.length === 0) {
  console.error('sync-migration-list: no migration files found in db/migrations — refusing to empty the canon');
  process.exit(1);
}
const duplicateNumbers = filenames
  .map((name) => NUMBERED.exec(name)[1])
  .filter((num, index, all) => all.indexOf(num) !== index);
if (duplicateNumbers.length > 0) {
  console.error(`sync-migration-list: duplicate migration numbers in directory: ${[...new Set(duplicateNumbers)].join(', ')} — renumber before syncing`);
  process.exit(1);
}

const canonicalList = `[${filenames.length ? `\n${filenames.map((name) => `    '${name}',`).join('\n')}\n  ` : ''}]`;

const source = readFileSync(TEST_FILE, 'utf8');
const eol = source.includes('\r\n') ? '\r\n' : '\n';

// The expectation is anchored on the schema_migrations filename ordering
// probe: expect(migrations.rows.map((row) => row.filename)).toEqual([...])
// The array literal is the single argument of that toEqual call.
const anchor = /expect\(migrations\.rows\.map\(\(row\) => row\.filename\)\)\.toEqual\(\[/;
const anchorMatch = anchor.exec(source);
if (!anchorMatch) {
  // The deprecated handwritten list may already have been replaced by the
  // mechanical directory read — that is the target end state, conformant.
  if (/toEqual\(readdirSync\('db\/migrations'\)/.test(source)) {
    console.log('sync-migration-list: test already reads db/migrations mechanically — handwritten list fully deprecated, nothing to sync');
    process.exit(0);
  }
  console.error('sync-migration-list: schema_migrations filename expectation anchor not found — test shape drifted beyond generator recognition');
  process.exit(1);
}
const arrayStart = anchorMatch.index + anchorMatch[0].length - 1; // position of '['
// Scan forward balancing brackets, respecting string literals.
let depth = 0;
let end = -1;
let inString = false;
for (let i = arrayStart; i < source.length; i += 1) {
  const ch = source[i];
  if (inString) {
    if (ch === '\\') i += 1;
    else if (ch === "'") inString = false;
    continue;
  }
  if (ch === "'") inString = true;
  else if (ch === '[') depth += 1;
  else if (ch === ']') {
    depth -= 1;
    if (depth === 0) { end = i; break; }
  }
}
if (end === -1) {
  console.error('sync-migration-list: unbalanced array literal in migration expectation — refusing to guess');
  process.exit(1);
}
const currentArray = source.slice(arrayStart, end + 1);

// Extract current entries to compare semantically (formatting-independent).
const currentEntries = [...currentArray.matchAll(/'([^']+\.sql)'/g)].map((m) => m[1]);
const drifted = JSON.stringify(currentEntries) !== JSON.stringify(filenames);

if (!drifted && currentArray.replace(/\r\n/g, '\n') === canonicalList) {
  console.log(`sync-migration-list: already canonical (${filenames.length} migrations)`);
  process.exit(0);
}

if (!drifted) {
  console.log('sync-migration-list: entries correct but formatting non-canonical — normalizing');
} else {
  const missing = filenames.filter((n) => !currentEntries.includes(n));
  const stale = currentEntries.filter((n) => !filenames.includes(n));
  console.log(`sync-migration-list: drift detected — missing: [${missing.join(', ')}] stale: [${stale.join(', ')}]`);
}

if (checkOnly) {
  console.error('sync-migration-list: drift present and --check was passed');
  process.exit(1);
}

const canonicalEol = canonicalList.replace(/\n/g, eol);
const rewritten = source.slice(0, arrayStart) + canonicalEol + source.slice(end + 1);
writeFileSync(TEST_FILE, rewritten);
console.log(`sync-migration-list: regenerated with ${filenames.length} migrations`);
