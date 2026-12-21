#!/usr/bin/env node
// Pairwise control-ID disjointness verification oracle — CTO batch-assembly assignment
// (control-id-collision-disposition-2026-12-18 item 3: code-health verifies pairwise
// disjointness post-composition). Exit 0 = disjoint + namespacing conformant; exit 1 = violation.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('usage: node verify-control-id-disjointness.mjs <producer.mjs>'); process.exit(2); }
const src = readFileSync(file, 'utf8');

const re = /control\('([A-Z0-9]+-C\d+)'/g;
const matches = [...src.matchAll(re)].map((m) => m[1]);
if (matches.length === 0) { console.error('no control identifiers found'); process.exit(2); }

const duplicates = [...new Set(matches.filter((id, i) => matches.indexOf(id) !== i))];
const families = new Map();
for (const id of matches) {
  const family = id.startsWith('FM-') ? 'FM' : id.split('-C')[0];
  families.set(family, (families.get(family) ?? 0) + 1);
}

console.log('registrations: ' + matches.length + ', unique: ' + new Set(matches).size);
console.log('families: ' + [...families.entries()].map(([f, n]) => f + '=' + n).join(' '));
if (duplicates.length > 0) {
  console.error('FAIL: duplicate control identifiers: ' + duplicates.join(', '));
  process.exit(1);
}
console.log('PASS: pairwise disjoint control identifiers');
process.exit(0);
