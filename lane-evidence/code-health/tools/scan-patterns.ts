/**
 * scan-patterns.ts — targeted financial/security pattern inventory (item 1 audit tooling).
 * Single-pass scan; complements scan-health.ts with semantic duplication and layering patterns.
 *
 * Usage: node node_modules/tsx/dist/cli.mjs lane-evidence/code-health/tools/scan-patterns.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const rawDir = path.join('lane-evidence', 'code-health', 'raw');
fs.mkdirSync(rawDir, { recursive: true });

const tracked = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split(/\r?\n/)
  .filter(Boolean);
const tsFiles = tracked.filter((f) => /\.(ts|tsx)$/.test(f) && !f.startsWith('lane-evidence/') && fs.existsSync(path.join(root, f)));

function readFile(f: string): string {
  try {
    return fs.readFileSync(path.join(root, f), 'utf8');
  } catch {
    return '';
  }
}
const texts = new Map(tsFiles.map((f) => [f, readFile(f)] as const));

type Hit = { file: string; line: number; text: string };
function scanPattern(name: string, re: RegExp, filter?: (file: string) => boolean): Hit[] {
  const hits: Hit[] = [];
  for (const [f, text] of texts) {
    if (filter && !filter(f)) continue;
    text.split(/\r?\n/).forEach((line, idx) => {
      if (re.test(line)) hits.push({ file: f, line: idx + 1, text: line.trim().slice(0, 170) });
    });
  }
  fs.writeFileSync(
    path.join(rawDir, `pattern-${name}.tsv`),
    'file\tline\ttext\n' + hits.map((h) => `${h.file}\t${h.line}\t${h.text.replace(/\t/g, ' ')}`).join('\n') + '\n'
  );
  return hits;
}

const counts: Record<string, number> = {};

// journal table writes outside the canonical finance helpers
counts['journal_insert_sites'] = scanPattern(
  'journal-inserts',
  /insert into journal_(entries|lines)/,
  (f) => !f.startsWith('tests/')
).length;

// day-milliseconds arithmetic (date math duplication)
counts['day_ms_math'] = scanPattern('day-ms-math', /86400000|86400 \* 1000|1000 \* 60 \* 60 \* 24/).length;

// formatCents definitions and usages
counts['format_cents_defs'] = scanPattern('formatcents-defs', /export (function|const) formatCents|function formatCents|const formatCents\s*=/).length;
counts['format_cents_local_defs'] = scanPattern('formatcents-local', /const formatCents\s*=\s*\(|function formatCents\(/).length;

// inline money presentation ($ + /100 patterns in components)
counts['money_present_inline'] = scanPattern(
  'money-present-inline',
  /\$\$\{?\(?(Math\.round|Number)?\(?[A-Za-z0-9_.\[\]()'! ]*(cents|Cents)[A-Za-z0-9_.\[\]()'! ]*\/\s*100\b/,
  (f) => f.endsWith('.tsx')
).length;

// percent of cents inline math outside canonical helper
counts['percent_math'] = scanPattern('percent-math', /\/\s*10000n?|10000n|percent \* 100|Math\.round\(percent/).length;

// server action exported functions per module
const actionRows: string[] = [];
for (const [f, text] of texts) {
  if (!text.startsWith('use server') && !/^['"]use server['"]/.test(text)) continue;
  const fns = [...text.matchAll(/^export async function ([A-Za-z0-9_]+)/gm)].map((m) => m[1]);
  actionRows.push(`${f}\t${fns.length}\t${fns.join(', ')}`);
}
fs.writeFileSync(path.join(rawDir, 'server-action-modules.tsv'), 'file\texported_action_count\tactions\n' + actionRows.join('\n') + '\n');

// RLS-relevant raw SQL embedded in tsx/ts files: count of db.query call sites per area
const queryRows: Record<string, number> = {};
for (const [f, text] of texts) {
  const n = (text.match(/db\.query|client\.query|pool\.query/g) ?? []).length;
  if (n > 0) {
    const area = f.split('/')[0] ?? f;
    queryRows[area] = (queryRows[area] ?? 0) + n;
  }
}
fs.writeFileSync(
  path.join(rawDir, 'dbquery-sites-by-area.tsv'),
  'area\tquery_call_sites\n' + Object.entries(queryRows).map(([a, n]) => `${a}\t${n}`).join('\n') + '\n'
);

// unreachable-code-ish markers: early returns followed by code, throw-then-code — rough, eslint covers real ones.
// instead: count eslint-disable occurrences (suppression debt)
counts['eslint_disable'] = scanPattern('eslint-disable', /eslint-disable/).length;

// console.log in production paths (leftover debug debt)
counts['console_in_production'] = scanPattern(
  'console-in-prod',
  /\bconsole\.(log|debug|info)\(/,
  (f) => (f.startsWith('lib/') || f.startsWith('app/') || f.startsWith('components/')) && !f.includes('test')
).length;

// process.env direct reads outside lib/env.ts (env hygiene)
counts['process_env_reads'] = scanPattern(
  'process-env',
  /process\.env\.[A-Z_]+|process\.env\[/,
  (f) => f !== 'lib/env.ts' && !f.startsWith('scripts/') && !f.startsWith('tests/') && !f.startsWith('deploy/')
).length;

console.log(JSON.stringify(counts, null, 2));
console.log('server action modules:', actionRows.length);
