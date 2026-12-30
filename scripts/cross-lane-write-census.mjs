// cross-lane-write-census.mjs — measure cross-lane writes to lane-evidence/<lane>/
// in canon history. A commit attributed to lane A that modifies lane-evidence/B/
// (B != A) is a cross-lane write; if the diff for B's files removes lines without
// adding any, it is a deletion-species instance. Mechanical, no self-report.
// Usage: node scripts/cross-lane-write-census.mjs [--since 2026-12-01] [--stdout]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i].startsWith('--')) {
    const k = process.argv[i].slice(2);
    const v = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true;
    args.set(k, v);
  }
}
const REPO = resolve(args.get('repo') ?? process.cwd());
const BRANCH = args.get('branch') ?? 'devin/phase11-ancillary-election-consent';
const SINCE = args.get('since') ?? '2026-12-28';
const STDOUT = args.has('stdout');

function git(...a) {
  return execFileSync('git', ['-C', REPO, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}
function tryGit(...a) { try { return git(...a); } catch { return ''; } }

if (!args.has('no-fetch')) tryGit('fetch', 'origin', BRANCH);

// Lane roster from canon tip.
const roster = git('ls-tree', '--name-only', `origin/${BRANCH}`, 'lane-evidence/').trim().split('\n')
  .map((l) => l.replace(/\/$/, '').replace(/^lane-evidence\//, '')).filter(Boolean);
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rosterRe = new RegExp(`\\b(${roster.map(esc).join('|')})\\b`, 'i');

// Single-pass commit+numstat scan. Per-commit `git show` subprocesses scale
// linearly with window size and became the bottleneck (~2000 subprocesses at
// fleet commit velocity, minutes-to-never on Windows). One `git log --numstat`
// invocation carries the same information in a single pipe.
const raw = git('log', `origin/${BRANCH}`, `--since=${SINCE}`, '--format=@C@%H%x09%ci%x09%s', '--numstat', '--', 'lane-evidence');
const blocks = []; // [{hash, ci, subject, numstatLines[]}]
for (const line of raw.split('\n')) {
  if (line.startsWith('@C@')) {
    const [hash, ci, ...rest] = line.slice(3).split('\t');
    blocks.push({ hash, ci, subject: rest.join('\t'), numstatLines: [] });
  } else if (blocks.length && /^(\d+|-)\t/.test(line)) {
    blocks[blocks.length - 1].numstatLines.push(line);
  }
}
const log = blocks; // examined-commit count parity with prior format
const rows = [];
for (const b of blocks) {
  const { hash, ci, subject } = b;
  if (/^Merge\b/i.test(subject) || /^m$/i.test(subject.trim())) continue;
  const m = subject.match(/lane-evidence\(([^)]+)\)/) ?? subject.match(rosterRe);
  if (!m) continue; // unattributed commits are out of scope for ownership verdicts
  const owner = (m[1]).toLowerCase();
  const foreign = new Map(); // lane -> {added, removed, files}
  for (const nl of b.numstatLines) {
    const [a, r, path] = nl.split('\t');
    const fm = path?.match(/^lane-evidence\/([^/]+)\//);
    if (!fm) continue;
    const lane = fm[1];
    if (lane === owner) continue;
    if (!foreign.has(lane)) foreign.set(lane, { added: 0, removed: 0, files: [] });
    const f = foreign.get(lane);
    f.added += parseInt(a, 10) || 0;
    f.removed += parseInt(r, 10) || 0;
    f.files.push(path);
  }
  for (const [lane, f] of foreign) {
    const species = f.removed > 0 && f.added === 0 ? 'pure-deletion' : f.removed > 0 ? 'modify-with-deletion' : 'addition-only';
    rows.push({ hash: hash.slice(0, 9), ci, owner, foreignLane: lane, species, added: f.added, removed: f.removed, files: f.files.length, subject: subject.slice(0, 100) });
  }
}

const md = [];
md.push(`# Cross-lane-write census — lane-evidence ownership integrity`);
md.push('');
md.push(`Measured mechanically from \`origin/${BRANCH}\` since ${SINCE}. Attribution: commit subject lane mention; unattributed commits out of scope. A cross-lane write is a commit attributed to lane A touching lane-evidence/B/ (B != A). Species: pure-deletion (removed>0, added=0 — the stale-checkout broad-stage signature), modify-with-deletion, addition-only.`);
md.push('');
md.push(`- Commits examined (touching lane-evidence/): ${log.length}`);
md.push(`- Cross-lane write instances: **${rows.length}**`);
md.push(`- pure-deletion instances: **${rows.filter((r) => r.species === 'pure-deletion').length}**`);
md.push('');
if (rows.length) {
  md.push('| Commit | Date | Owner lane | Foreign lane | Species | +/− | Files | Subject |');
  md.push('|---|---|---|---|---|---|---|---|');
  for (const r of rows) md.push(`| ${r.hash} | ${r.ci.slice(0, 16)} | ${r.owner} | ${r.foreignLane} | ${r.species} | +${r.added}/−${r.removed} | ${r.files} | ${r.subject.replace(/\|/g, '\\|')} |`);
}
md.push('');
md.push('Note: legitimate cross-lane writes exist (restoration repairs performed on behalf of an owning lane after a deletion — compliance/angel restorations of 2026-12-30 are addition-only or modify instances executed as repairs). The verdict-bearing species is pure-deletion by a non-owner lane.');

const out = md.join('\n') + '\n';
if (STDOUT) process.stdout.write(out);
const outPath = resolve(REPO, 'lane-evidence/metric/cross-lane-write-census.md');
writeFileSync(outPath, out);
console.error(`wrote ${outPath}`);
