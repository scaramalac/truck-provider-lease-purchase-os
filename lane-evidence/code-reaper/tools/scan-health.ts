/**
 * scan-health.ts — code-health mechanical scanner (item 1 audit tooling, audit-only).
 *
 * Usage: node node_modules/tsx/dist/cli.mjs lane-evidence/code-health/tools/scan-health.ts
 * Run from the repo root. Writes raw evidence artifacts into lane-evidence/code-reaper/raw/.
 *
 * Read-only: never modifies repo sources. Outputs are tab-separated/markdown evidence files.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const rawDir = path.join('lane-evidence', 'code-reaper', 'raw');
fs.mkdirSync(rawDir, { recursive: true });

const tracked = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((f) => !f.startsWith('node_modules/'));
const tsFiles = tracked.filter((f) => /\.(ts|tsx)$/.test(f) && fs.existsSync(path.join(root, f)));

function readFile(f: string): string {
  try {
    return fs.readFileSync(path.join(root, f), 'utf8');
  } catch {
    return '';
  }
}

// ---------- file metrics ----------
const metrics = tsFiles.map((f) => {
  const text = readFile(f);
  const lines = text.split(/\r?\n/);
  return { file: f, lines: lines.length, bytes: Buffer.byteLength(text) };
});
fs.writeFileSync(
  path.join(rawDir, 'file-metrics.tsv'),
  'file\tlines\tbytes\n' + metrics.map((m) => `${m.file}\t${m.lines}\t${m.bytes}`).join('\n') + '\n'
);

const oversized = metrics.filter((m) => m.lines > 800).sort((a, b) => b.lines - a.lines);
fs.writeFileSync(
  path.join(rawDir, 'oversized-modules.tsv'),
  'file\tlines\n' + oversized.map((m) => `${m.file}\t${m.lines}`).join('\n') + '\n'
);

// ---------- type-coverage leaks ----------
type LeakKind = 'cast_any' | 'double_cast' | 'annotation_any' | 'generic_any' | 'ts_suppress' | 'non_null_assertion';
type Leak = { file: string; line: number; kind: LeakKind; text: string };
const leaks: Leak[] = [];
for (const f of tsFiles) {
  const lines = readFile(f).split(/\r?\n/);
  lines.forEach((text, idx) => {
    const trimmed = text.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) {
      if (/@ts-ignore|@ts-expect-error/.test(text)) leaks.push({ file: f, line: idx + 1, kind: 'ts_suppress', text: trimmed.slice(0, 160) });
      return;
    }
    if (/@ts-ignore|@ts-expect-error/.test(text)) leaks.push({ file: f, line: idx + 1, kind: 'ts_suppress', text: trimmed.slice(0, 160) });
    if (/\bas\s+unknown\s+as\b/.test(text)) leaks.push({ file: f, line: idx + 1, kind: 'double_cast', text: trimmed.slice(0, 160) });
    else if (/\bas\s+any\b/.test(text)) leaks.push({ file: f, line: idx + 1, kind: 'cast_any', text: trimmed.slice(0, 160) });
    if (/:\s*any\b/.test(text)) leaks.push({ file: f, line: idx + 1, kind: 'annotation_any', text: trimmed.slice(0, 160) });
    if (/<any[>,]/.test(text) || /Array<any>/.test(text)) leaks.push({ file: f, line: idx + 1, kind: 'generic_any', text: trimmed.slice(0, 160) });
    if (/[A-Za-z0-9_\)\]]\![\.\,\)\;\s]/.test(text) && !/!=|!==/.test(text)) {
      // non-null assertion heuristic (rough; manual verification required per finding)
      leaks.push({ file: f, line: idx + 1, kind: 'non_null_assertion', text: trimmed.slice(0, 160) });
    }
  });
}
fs.writeFileSync(
  path.join(rawDir, 'type-leaks.tsv'),
  'file\tline\tkind\ttext\n' + leaks.map((l) => `${l.file}\t${l.line}\t${l.kind}\t${l.text.replace(/\t/g, ' ')}`).join('\n') + '\n'
);

// ---------- dependency usage ----------
const pkg = JSON.parse(readFile('package.json'));
const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
const sourceFiles = tsFiles.filter((f) => !f.startsWith('lane-evidence/'));
const fileTexts = new Map(sourceFiles.map((f) => [f, readFile(f)] as const));
const configFiles = tracked.filter((f) => /(^|\/)(next\.config|tailwind\.config|postcss\.config|playwright\.config|vitest.*\.config|eslint\.config|instrumentation|proxy)\.[a-z0-9]+$/.test(f) || f === 'docker-compose.yml');
const depRows: string[] = [];
for (const [name, version] of Object.entries(deps)) {
  const baseName = name.startsWith('@types/') ? name.slice('@types/'.length).replace(/__/g, '/') : name;
  const isTypes = name.startsWith('@types/');
  const needles = isTypes ? [baseName] : [name];
  const refs: string[] = [];
  for (const [f, text] of fileTexts) {
    for (const needle of needles) {
      const importRe = new RegExp(`(from|import|require)\\s*\\(?\\s*['"]${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(/|['"]|$)`, 'm');
      if (importRe.test(text)) {
        refs.push(f);
        break;
      }
    }
  }
  for (const cf of configFiles) {
    const text = readFile(cf);
    if (text.includes(baseName) || text.includes(name)) refs.push(cf + ' (config ref)');
  }
  depRows.push(`${name}\t${version}\t${isTypes ? 'types' : 'runtime/dev'}\t${refs.length}\t${refs.slice(0, 8).join(', ')}`);
}
fs.writeFileSync(
  path.join(rawDir, 'dependency-usage.tsv'),
  'package\tversion\tkind\tref_count\trefs_sample\n' + depRows.join('\n') + '\n'
);

// ---------- duplicate versions in package-lock ----------
const lock = JSON.parse(readFile('package-lock.json'));
const versionMap = new Map<string, Set<string>>();
for (const key of Object.keys(lock.packages ?? {})) {
  const m = key.match(/node_modules\/((?:@[^/]+\/)?[^/]+)$/);
  if (!m || !m[1]) continue;
  const entry = lock.packages[key];
  if (!versionMap.has(m[1])) versionMap.set(m[1], new Set());
  versionMap.get(m[1])!.add(entry.version ?? '?');
}
const dupes = [...versionMap.entries()].filter(([, v]) => v.size > 1).sort((a, b) => b[1].size - a[1].size);
fs.writeFileSync(
  path.join(rawDir, 'duplicate-dep-versions.tsv'),
  'package\tversion_count\tversions\n' + dupes.map(([n, v]) => `${n}\t${v.size}\t${[...v].join(', ')}`).join('\n') + '\n'
);

// ---------- dead-export scan ----------
const frameworkFile = /(^|\/)app\/.*\/(page|layout|loading|error|not-found|template|default|route)\.(ts|tsx)$|^(next\.config|proxy|instrumentation|tailwind\.config|postcss\.config|playwright\.config)\.ts$|^vitest.*\.config\.mts$|^next-env\.d\.ts$|^eslint\.config\.mjs$/;
type ExportSym = { file: string; name: string; kind: string };
const exports_: ExportSym[] = [];
for (const f of sourceFiles) {
  const text = fileTexts.get(f)!;
  const patterns: [RegExp, string][] = [
    [/^export\s+(?:async\s+)?function\s+([A-Za-z0-9_]+)/gm, 'function'],
    [/^export\s+(?:const|let|var)\s+([A-Za-z0-9_]+)/gm, 'const'],
    [/^export\s+class\s+([A-Za-z0-9_]+)/gm, 'class'],
    [/^export\s+type\s+([A-Za-z0-9_]+)/gm, 'type'],
    [/^export\s+interface\s+([A-Za-z0-9_]+)/gm, 'interface'],
    [/^export\s+enum\s+([A-Za-z0-9_]+)/gm, 'enum']
  ];
  for (const [re, kind] of patterns) {
    for (const m of text.matchAll(re)) {
      if (m[1]) exports_.push({ file: f, name: m[1], kind });
    }
  }
  for (const m of text.matchAll(/^export\s+(?:type\s+)?\{([^}]+)\}/gm)) {
    if (!m[1]) continue;
    for (const part of m[1].split(',')) {
      const cleaned = part.trim().replace(/^type\s+/, '');
      const asMatch = cleaned.match(/(?:^|\s)as\s+([A-Za-z0-9_]+)$/);
      const name = asMatch ? asMatch[1] : cleaned.split(/\s/)[0];
      if (name && /^[A-Za-z0-9_]+$/.test(name)) exports_.push({ file: f, name, kind: 'brace-export' });
    }
  }
}
const refCountCache = new Map<string, number>();
function refsOutside(symbol: string, definingFile: string): number {
  const cacheKey = symbol + '' + definingFile;
  if (refCountCache.has(cacheKey)) return refCountCache.get(cacheKey)!;
  const re = new RegExp(`\\b${symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
  let count = 0;
  for (const [f, text] of fileTexts) {
    if (f === definingFile) continue;
    if (re.test(text)) count++;
  }
  refCountCache.set(cacheKey, count);
  return count;
}
const deadRows: string[] = [];
for (const sym of exports_) {
  if (frameworkFile.test(sym.file)) continue;
  if (sym.kind === 'brace-export' && /^export\s*\{[^}]+\}\s*from/m.test(fileTexts.get(sym.file)!)) {
    // re-export pass-through; reference counting still applies, keep it
  }
  const count = refsOutside(sym.name, sym.file);
  deadRows.push(`${sym.file}\t${sym.name}\t${sym.kind}\t${count}`);
}
deadRows.sort((a, b) => Number(a.split('\t')[3]) - Number(b.split('\t')[3]));
fs.writeFileSync(
  path.join(rawDir, 'export-refcounts.tsv'),
  'file\tsymbol\tkind\tref_files_outside_module\n' + deadRows.join('\n') + '\n'
);

// ---------- todo/fixme inventory ----------
const todoRows: string[] = [];
for (const f of sourceFiles) {
  const lines = (fileTexts.get(f) ?? '').split(/\r?\n/);
  lines.forEach((text, idx) => {
    if (/\b(TODO|FIXME|HACK|XXX)\b/.test(text)) {
      todoRows.push(`${f}\t${idx + 1}\t${text.trim().slice(0, 160).replace(/\t/g, ' ')}`);
    }
  });
}
fs.writeFileSync(path.join(rawDir, 'todo-inventory.tsv'), 'file\tline\ttext\n' + todoRows.join('\n') + '\n');

// ---------- summary ----------
const summary = {
  tracked_ts_files: tsFiles.length,
  total_lines: metrics.reduce((s, m) => s + m.lines, 0),
  oversized_over_800: oversized.length,
  type_leaks_total: leaks.length,
  type_leaks_by_kind: leaks.reduce((acc, l) => ({ ...acc, [l.kind]: (acc[l.kind] ?? 0) + 1 }), {} as Record<string, number>),
  deps_total: Object.keys(deps).length,
  deps_zero_refs: depRows.filter((r) => Number(r.split('\t')[3]) === 0).length,
  duplicate_dep_versions: dupes.length,
  exports_total: exports_.length,
  exports_zero_refs: deadRows.filter((r) => Number(r.split('\t')[3]) === 0).length,
  todos: todoRows.length
};
fs.writeFileSync(path.join(rawDir, 'scan-summary.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
