/**
 * scan-clones.mjs — exact/near-exact duplicate block detector (copy-paste clone scan).
 * Sliding-window hash of normalized lines; reports cross-file duplicate blocks >= 6 lines.
 * Type-1 clones (exact after whitespace normalization). Deterministic, dependency-free.
 *
 * Usage: node lane-evidence/code-health/tools/scan-clones.mjs   (from repo root)
 * Output: lane-evidence/code-health/raw/clone-blocks.tsv + clone-summary.json
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';

const WINDOW = 6;
const rawDir = path.join('lane-evidence', 'code-reaper', 'raw');
fs.mkdirSync(rawDir, { recursive: true });

const tracked = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split(/\r?\n/).filter(Boolean);
const files = tracked.filter((f) => /\.(ts|tsx)$/.test(f) && !f.startsWith('lane-evidence/') && fs.existsSync(f));

function normalizeLines(text) {
  return text.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim());
}

// index windows: hash -> [{file, line}]
const index = new Map();
const fileLines = new Map();
for (const f of files) {
  const lines = normalizeLines(fs.readFileSync(f, 'utf8'));
  fileLines.set(f, lines);
  for (let i = 0; i + WINDOW <= lines.length; i++) {
    const slice = lines.slice(i, i + WINDOW);
    if (slice.every((l) => l.length === 0)) continue;
    const joined = slice.join('\n');
    // skip windows that are pure punctuation/brackets (structural noise)
    if (joined.replace(/[\s{}()\[\];,<>='"`/:*&|!?.\-+]/g, '').length < 24) continue;
    const h = crypto.createHash('sha1').update(joined).digest('hex');
    if (!index.has(h)) index.set(h, []);
    index.get(h).push({ file: f, line: i + 1 });
  }
}

// collect clusters: for each duplicated hash, extend forward as far as all copies match
const reported = [];
const seen = new Set();
for (const [h, occ] of index) {
  const distinctFiles = [...new Set(occ.map((o) => o.file))];
  if (distinctFiles.length < 2) continue;
  // use first occurrence per file as anchors
  const anchors = distinctFiles.slice(0, 4).map((f) => occ.find((o) => o.file === f));
  // measure forward extension for the first two anchors
  const [a, b] = anchors;
  if (!a || !b) continue;
  const la = fileLines.get(a.file);
  const lb = fileLines.get(b.file);
  let len = WINDOW;
  while (
    a.line - 1 + len < la.length &&
    b.line - 1 + len < lb.length &&
    la[a.line - 1 + len] === lb[b.line - 1 + len]
  ) {
    len++;
  }
  const key = `${a.file}:${a.line}:${len}`;
  if (seen.has(key)) continue;
  seen.add(key);
  reported.push({ aFile: a.file, aLine: a.line, bFile: b.file, bLine: b.line, len, files: distinctFiles.length });
}

// merge overlapping reports per file-pair (coarse dedupe: drop reports fully inside a larger one on same pair)
reported.sort((x, y) => y.len - x.len);
const kept = [];
for (const r of reported) {
  const dominated = kept.some((k) =>
    k.aFile === r.aFile && k.bFile === r.bFile &&
    r.aLine >= k.aLine && r.aLine + r.len <= k.aLine + k.len
  );
  if (!dominated) kept.push(r);
}
kept.sort((a, b) => b.len - a.len);

fs.writeFileSync(
  path.join(rawDir, 'clone-blocks.tsv'),
  'len_lines\tfile_a\tline_a\tfile_b\tline_b\tdistinct_files\n' +
    kept.map((r) => `${r.len}\t${r.aFile}\t${r.aLine}\t${r.bFile}\t${r.bLine}\t${r.files}`).join('\n') + '\n'
);
const prodPairs = kept.filter((r) => !r.aFile.startsWith('tests/') && !r.bFile.startsWith('tests/'));
fs.writeFileSync(
  path.join(rawDir, 'clone-summary.json'),
  JSON.stringify({
    window_lines: WINDOW,
    duplicate_clusters_raw: reported.length,
    duplicate_clusters_merged: kept.length,
    production_only_clusters: prodPairs.length,
    longest_clone_lines: kept[0]?.len ?? 0
  }, null, 2) + '\n'
);
console.log('clusters merged:', kept.length, '| production-only:', prodPairs.length, '| longest:', kept[0]?.len ?? 0);
