/**
 * scan-orphans.mjs — orphaned module detection: tracks which production modules are never
 * imported by path from any other module. Framework entry points and config files exempt.
 *
 * Usage: node lane-evidence/code-health/tools/scan-orphans.mjs   (from repo root)
 */
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const tracked = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split(/\r?\n/).filter(Boolean);
const files = tracked.filter((f) => /\.(ts|tsx)$/.test(f) && !f.startsWith('lane-evidence/') && fs.existsSync(f));
const texts = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));

// framework-wired files: never orphaned by definition
const framework = /(^|\/)app\/|^(next\.config|proxy|instrumentation|tailwind\.config|postcss\.config|playwright\.config)\.ts$|^vitest.*\.config\.mts$|^next-env\.d\.ts$|^eslint\.config\.mjs$|^db\//;

function moduleKeys(f) {
  // possible import specifiers for this file: path without extension, with ./ or @/ style
  const noExt = f.replace(/\.(ts|tsx)$/, '');
  const keys = [noExt];
  const idx = noExt.split('/');
  if (idx[idx.length - 1] === 'index') keys.push(idx.slice(0, -1).join('/'));
  return keys;
}

const rows = [];
for (const f of files) {
  if (framework.test(f)) continue;
  if (f.startsWith('tests/')) continue; // tests are entry points for the runner
  const keys = moduleKeys(f);
  const base = keys[0].split('/').pop();
  const consumers = [];
  for (const [other, text] of texts) {
    if (other === f) continue;
    // whole-text specifier extraction: static imports/exports (incl. multiline), side-effect, dynamic import(), require()
    const specs = new Set();
    for (const mm of text.matchAll(/(?:from|require\(|import\(|import)\s*[\s(]*['"]([^'"]+)['"]/gm)) {
      if (mm[1]) specs.add(mm[1]);
    }
    for (const spec of specs) {
      // resolve @/ and relative specs
      let resolved = spec.startsWith('@/') ? spec.slice(2) : null;
      if (!resolved && spec.startsWith('.')) {
        const dir = other.split('/').slice(0, -1).join('/');
        const parts = (dir + '/' + spec).split('/');
        const out = [];
        for (const p of parts) {
          if (p === '..') out.pop();
          else if (p !== '.' && p !== '') out.push(p);
        }
        resolved = out.join('/');
      }
      if (!resolved) continue;
      if (keys.some((k) => resolved === k) || keys.some((k) => resolved === k + '/index') || (base === 'index' && keys.some((k) => resolved === k))) {
        consumers.push(other);
        break;
      }
    }
  }
  rows.push(`${f}\t${consumers.length}\t${consumers.slice(0, 6).join(', ')}`);
}

// scripts consumed via package.json script entries or CI workflows are entry points, not orphans
const entryText = (fs.existsSync('package.json') ? fs.readFileSync('package.json', 'utf8') : '') +
  tracked.filter((f) => f.startsWith('.github/')).map((f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '')).join('\n');
for (let i = 0; i < rows.length; i++) {
  const parts = rows[i].split('\t');
  const file = parts[0];
  if (file.startsWith('scripts/') && entryText.includes(file)) {
    parts[1] = String(Number(parts[1]) + 1);
    parts[2] = (parts[2] ? parts[2] + ', ' : '') + '(package.json/CI entry point)';
    rows[i] = parts.join('\t');
  }
}

rows.sort((a, b) => Number(a.split('\t')[1]) - Number(b.split('\t')[1]));
fs.writeFileSync(
  'lane-evidence/code-health/raw/module-consumers.tsv',
  'module\tconsumer_count\tconsumers_sample\n' + rows.join('\n') + '\n'
);
const orphans = rows.filter((r) => Number(r.split('\t')[1]) === 0);
console.log('modules scanned:', rows.length, '| zero-consumer modules:', orphans.length);
for (const o of orphans) console.log('  ORPHAN?', o.split('\t')[0]);
