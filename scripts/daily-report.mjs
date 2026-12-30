#!/usr/bin/env node
// CTO daily-report backbone — mechanically compiles the owner-required daily
// status fields from git + lane-evidence (never self-reported).
//
// Usage: node scripts/daily-report.mjs [--repo DIR] [--branch NAME]
//   [--hours N] [--v5-docs DIR] [--out DIR] [--no-fetch] [--stdout]
//
// Inputs: git history of the integration branch, lane-evidence/* artifacts,
// V5 planning docs on the fleet host (v5-docs is confidential — only CO
// numbers/titles/phase-lists are emitted, never doc bodies).

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = new Map();
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  if (a.startsWith('--')) {
    const key = a.slice(2);
    if (['no-fetch', 'stdout'].includes(key)) args.set(key, true);
    else args.set(key, process.argv[++i]);
  }
}
const REPO = resolve(args.get('repo') ?? process.cwd());
const BRANCH = args.get('branch') ?? 'devin/phase11-ancillary-election-consent';
const HOURS = Number(args.get('hours') ?? 24);
// v5-docs location comes ONLY from --v5-docs or V5_DOCS_DIR — never a hardcoded
// host path. (Regression-of-repair guard: 4b0105f26 removed exactly such a
// default; the v2 rewrite reintroduced it and the hermetic host-path scan
// caught it red on canon. Host-specific paths do not belong in tree bytes —
// the operator configures the path at invocation time.)
const v5DocsInput = args.get('v5-docs') ?? process.env.V5_DOCS_DIR ?? null;
const V5_DOCS = v5DocsInput ? resolve(v5DocsInput) : null;
const OUT_DIR = args.get('out') ? resolve(args.get('out')) : join(REPO, 'lane-evidence/metric/daily-reports');
const STDOUT = args.has('stdout');
const NO_FETCH = args.has('no-fetch');

const VERIFICATION_PATTERNS = /verdict|verif|validat|sweep|uat|certif|adversarial|probe|regression-evidence/i;
// Blocker lines: real stall signals — excludes `blocked=none` and lines that
// report a blocker being closed/resolved.
const BLOCKER_PATTERNS = /block|escalat|adjudication required|freeze-critical|co-block|paused? until|cannot proceed|stall/i;
const BLOCKER_EXCLUDE = /blocked\s*=\s*["']?none|blocker.{0,40}(closed|resolved|cleared)|CLOSED.*blocker/i;
const GATE_PATTERNS = [
  { gate: 'G0', re: /\bG0\b|consolidat/i },
  { gate: 'G1', re: /\bG1\b|golden.fixture|shared contract/i },
  { gate: 'G2', re: /\bG2\b|narrow pilot|recipe pack|RC-G24/i },
  { gate: 'G3', re: /\bG3\b|commercial readiness|entitlement|marketplace/i },
  { gate: 'G4', re: /\bG4\b|release gate|qualified signoff/i },
  { gate: 'G5', re: /\bG5\b|scale\b|unit economics/i }
];
const GATE_TABLE = [
  { gate: 'G0', name: 'Consolidate', deliverable: 'Inventory submissions/PRs/migrations; freeze cross-cutting writes; one integrated baseline', exit: 'base+candidate SHA, dependency graph, migration replay, independent CI, blocker register' },
  { gate: 'G1', name: 'Shared contracts', deliverable: 'Freeze six engine boundaries, hybrid models, financial interfaces, recipe/event/approval schema, source authority; draft IL legal changes', exit: 'golden regressions, clean upgrade, signed-off internal architecture' },
  { gate: 'G2', name: 'Narrow pilot', deliverable: 'First 20 recipes + reusable execution engine; read-only first and synthetic authorized actions', exit: 'end-to-end synthetic load→recon→opportunity→approval→verified action→measured outcome; replay/kill-switch tests' },
  { gate: 'G3', name: 'Commercial readiness', deliverable: 'Entitlements, usage, onboarding, remaining standard recipes, curated marketplace', exit: 'accurate pricing/tier coverage; no mandatory control gated' },
  { gate: 'G4', name: 'Release', deliverable: 'Exact candidate security/finance/legal review + approved pilot', exit: 'qualified signoffs; no sensitive data in public repo; no live execution before authorization' },
  { gate: 'G5', name: 'Scale', deliverable: 'Remaining advanced recipes, predictive and enterprise workflows', exit: 'real measured outcome, unit economics, independent performance evidence' }
];

function git(...gitArgs) {
  return execFileSync('git', ['-C', REPO, ...gitArgs], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}
function tryGit(...gitArgs) {
  try { return git(...gitArgs); } catch { return ''; }
}
function relTime(ms) {
  const h = Math.floor(ms / 3600000);
  return h < 1 ? `${Math.floor(ms / 60000)}m` : h < 48 ? `${h}h` : `${Math.floor(h / 24)}d`;
}
function firstTimestamp(line) {
  const m = line.match(/(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?Z?/) ?? line.match(/(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2}) PST/);
  if (!m) return null;
  const iso = `${m[1]}T${m[2]}:${m[3]}:${m[4] ?? '00'}Z`;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

if (!NO_FETCH) tryGit('fetch', 'origin', BRANCH);
const tip = git('rev-parse', `origin/${BRANCH}`).trim();
const tipInfo = git('show', '-s', '--format=%H%n%ci%n%s', tip).trim().split('\n');
const sinceIso = new Date(Date.now() - HOURS * 3600000).toISOString();

// Lane roster derived mechanically from the lane-evidence/ directory listing at
// the branch tip — never hardcoded; new lanes are picked up automatically.
// Read from git (not the working copy) so the report reflects canon state.
const evidenceRoot = join(REPO, 'lane-evidence');
const rosterDirs = (() => {
  const listing = tryGit('ls-tree', '--name-only', `origin/${BRANCH}`, 'lane-evidence/').trim();
  if (listing) return listing.split('\n').map((l) => l.replace(/\/$/, '').replace(/^lane-evidence\//, '')).filter(Boolean);
  return existsSync(evidenceRoot)
    ? readdirSync(evidenceRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
    : [];
})();
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rosterRe = rosterDirs.length ? new RegExp(`\\b(${rosterDirs.map(esc).join('|')})\\b`, 'i') : null;

// --- Section: integration activity (commits = merged work under direct-push doctrine)
const windowLog = git('log', `origin/${BRANCH}`, `--since=${sinceIso}`, '--format=%H%x09%s').trim().split('\n').filter(Boolean);
const windowFiles = git('log', `origin/${BRANCH}`, `--since=${sinceIso}`, '--name-only', '--format=COMMIT %H').trim();
const laneCounts = new Map();
for (const line of windowFiles.split('\n')) {
  const m = line.match(/^lane-evidence\/([^/]+)\//);
  if (m) laneCounts.set(m[1], (laneCounts.get(m[1]) ?? 0) + 1);
}
// File-based attribution fallback: map each commit hash to the lane-evidence
// dirs it touched (subjects often carry no lane mention for implementation work).
const commitLaneDirs = new Map();
let cfCommit = null;
for (const line of windowFiles.split('\n')) {
  if (line.startsWith('COMMIT ')) { cfCommit = line.slice(7).trim(); continue; }
  const m = line.match(/^lane-evidence\/([^/]+)\//);
  if (m && cfCommit) {
    if (!commitLaneDirs.has(cfCommit)) commitLaneDirs.set(cfCommit, new Set());
    commitLaneDirs.get(cfCommit).add(m[1]);
  }
}
const laneCommits = new Map();
let mergeCommitCount = 0;
const bump = (lane) => laneCommits.set(lane, (laneCommits.get(lane) ?? 0) + 1);
for (const line of windowLog) {
  const [hash, ...rest] = line.split('\t');
  const subject = rest.join('\t');
  // Merge commits are integration operations, not lane work — counted separately.
  if (/^Merge\b/i.test(subject)) { mergeCommitCount += 1; continue; }
  if (/^m$/i.test(subject.trim())) { bump('trivial-checkpoint'); continue; }
  const m = subject.match(/lane-evidence\(([^)]+)\)/) ?? (rosterRe ? subject.match(rosterRe) : null);
  if (m) { bump((m[1]).toLowerCase()); continue; }
  const dirs = commitLaneDirs.get(hash);
  if (dirs && dirs.size === 1) { bump([...dirs][0]); continue; }
  if (dirs && dirs.size > 1) { bump('multi-lane-evidence'); continue; }
  // No lane mention and no lane-evidence files: implementation-surface work
  // (product code, migrations, tests) — report it as what it is.
  bump('implementation-surface');
}

// --- Open-PR measurement (mechanical, no gh/auth dependency): GitHub exposes
// every PR head as refs/pull/N/head, fetchable with ordinary git credentials.
// A PR head not contained in the canon tip is UNMERGED work. Honest method
// disclosure: the ref channel cannot distinguish open from closed-unmerged,
// and squash-merged PRs would false-positive — under this fleet's direct-push
// doctrine neither species is dominant, and the count is cross-checkable
// against pr-shepherd's age register.
const unmergedPrs = (() => {
  const listing = tryGit('ls-remote', 'origin', 'refs/pull/*/head');
  if (!listing.trim()) return null;
  if (!NO_FETCH) tryGit('fetch', '-q', 'origin', '+refs/pull/*/head:refs/remotes/pr/*/head');
  const out = [];
  for (const line of listing.trim().split('\n')) {
    const [sha, ref] = line.split(/\s+/);
    const n = ref.match(/refs\/pull\/(\d+)\/head/);
    if (!n) continue;
    let ancestor = false;
    try { execFileSync('git', ['-C', REPO, 'merge-base', '--is-ancestor', sha, tip], { stdio: 'ignore' }); ancestor = true; } catch { /* exit 1 = not ancestor; other errors treated same, disclosed */ }
    if (!ancestor) out.push(Number(n[1]));
  }
  return out.sort((a, b) => a - b);
})();

// Cross-reference: pr-shepherd maintains the live open/closed register (they
// curl the API). Compile their most recent open-PR verdict from canon evidence
// — disclosed as a lane-evidence cross-check, not an independent measurement.
const shepherdOpenPrs = (() => {
  const hbPath = join(evidenceRoot, 'pr-shepherd', 'heartbeats.md');
  if (!existsSync(hbPath)) return null;
  const lines = readFileSync(hbPath, 'utf8').split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i];
    const m = l.match(/(zero open PRs|no open PRs|(\d+|one|two|three|four|five) open PRs?|FIRST OPEN PR[^:]*:?\s*#(\d+))/i);
    if (m) return { text: l.replace(/^[-\s]*/, '').trim().slice(0, 200), line: i + 1 };
  }
  return null;
})();

// --- Section: independent verification artifacts added in window
const addedFiles = git('log', `origin/${BRANCH}`, `--since=${sinceIso}`, '--name-only', '--format=COMMIT %H', '--diff-filter=A', '--', 'lane-evidence').trim();
const verifyArtifacts = [];
let currentCommit = '';
for (const line of addedFiles.split('\n')) {
  if (line.startsWith('COMMIT ')) { currentCommit = line.slice(7).slice(0, 7); continue; }
  const m = line.match(/^lane-evidence\/([^/]+)\/(.+)$/);
  if (m && VERIFICATION_PATTERNS.test(m[2])) verifyArtifacts.push({ lane: m[1], file: m[2], commit: currentCommit });
}

// --- Section: agent utilization — last heartbeat per lane
const lanes = existsSync(evidenceRoot) ? readdirSync(evidenceRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
const now = Date.now();
// Utilization honesty constraint: activity is the MAX of the heartbeat-file
// timestamp and the lane's last evidence-commit time. A lane with a stale or
// time-only-format heartbeat file but fresh evidence commits is ACTIVE — the
// heartbeat file alone must never silence a working lane. Both signals are
// measured independently and the fresher one wins.
const laneStatus = lanes.map((lane) => {
  const hbPath = join(evidenceRoot, lane, 'heartbeats.md');
  let hbLast = null;
  if (existsSync(hbPath)) {
    const lines = readFileSync(hbPath, 'utf8').split('\n').filter((l) => l.trim());
    const lastLine = [...lines].reverse().find((l) => firstTimestamp(l) !== null);
    hbLast = lastLine ? firstTimestamp(lastLine) : null;
  }
  const ci = tryGit('log', `origin/${BRANCH}`, '-1', '--format=%cI', '--', `lane-evidence/${lane}`).trim();
  const commitLast = ci ? Date.parse(ci) : null;
  let last = null;
  let source = 'none';
  if (hbLast !== null && (commitLast === null || hbLast >= commitLast)) {
    last = hbLast;
    source = 'heartbeat';
  } else if (commitLast !== null) {
    last = commitLast;
    source = hbLast === null ? 'evidence-commit' : 'evidence-commit(heartbeat-stale)';
  }
  let age = last === null ? null : now - last;
  const futureDated = age !== null && age < 0;
  if (futureDated) age = 0; // mislabeled tz/typo — clamp, but flag the source
  const bucket = age === null ? 'no-signal' : age < 6 * 3600000 ? 'active' : age < 24 * 3600000 ? 'stale' : 'silent';
  return { lane, last, age, bucket, source: futureDated ? `${source}(future-dated ts!)` : source };
});

// --- Section: blockers — matching lines from heartbeats + CTO evidence changed in window
const blockers = [];
for (const ls of laneStatus) {
  const hbPath = join(evidenceRoot, ls.lane, 'heartbeats.md');
  if (!existsSync(hbPath)) continue;
  for (const line of readFileSync(hbPath, 'utf8').split('\n').filter(Boolean).slice(-8)) {
    const ts = firstTimestamp(line);
    if (ts !== null && now - ts <= HOURS * 3600000 && BLOCKER_PATTERNS.test(line) && !BLOCKER_EXCLUDE.test(line)) {
      blockers.push({ lane: ls.lane, line: line.trim().slice(0, 280) });
    }
  }
}

// --- Section: fleet orders — latest HALT/RESUME directive in CTO evidence.
// Mechanically significant: a halt order is a fleet-wide blocker by definition.
let fleetOrder = { state: 'unknown', file: null, date: null };
const ctoOrderFiles = tryGit('log', `origin/${BRANCH}`, '-n', '400', '--name-only', '--format=', '--', 'lane-evidence/cto')
  .split('\n').map((l) => l.trim()).filter((l) => /FLEET-(HALT|RESUME)-ORDER/i.test(l));
if (ctoOrderFiles.length) {
  // git log emits newest-first; first match is the latest order file.
  const f = ctoOrderFiles[0];
  const abs = join(REPO, f);
  const dateMatch = existsSync(abs) ? readFileSync(abs, 'utf8').match(/\*\*Date:\*\*\s*([^\n]+)/) : null;
  fleetOrder = {
    state: /RESUME/i.test(f) ? 'operational (resume order latest)' : 'HALTED',
    file: f.replace(/^lane-evidence\/cto\//, ''),
    date: dateMatch ? dateMatch[1].trim() : null
  };
}

// --- Section: gate progress — evidence mentions per gate in window
const gateEvidence = GATE_PATTERNS.map((g) => {
  const matches = verifyArtifacts.filter((a) => g.re.test(a.file));
  const commits = windowLog.filter((l) => g.re.test(l)).length;
  return { ...g, artifacts: matches.slice(0, 4), mentions: matches.length + commits };
});
// Current gate: declared in the newest CTO posture/directive file that names one.
// Honesty constraint: if no declaration is found, report 'undeclared' — never
// silently default to G0, which would fabricate a posture signal.
let currentGate = null;
const ctoDirPath = join(evidenceRoot, 'cto');
const ctoRecent = tryGit('log', `origin/${BRANCH}`, '-n', '300', '--name-only', '--format=', '--', 'lane-evidence/cto')
  .split('\n').map((l) => l.trim()).filter((l) => l.endsWith('.md'));
if (existsSync(ctoDirPath)) {
  for (const rel of ctoRecent) {
    const abs = join(REPO, rel);
    if (!existsSync(abs)) continue;
    const m = readFileSync(abs, 'utf8').match(/posture under (G\d)|currently at (G\d)|current gate[:\s]+(G\d)|fleet posture[^\n]*\b(G\d)\b/i);
    if (m) { currentGate = m[1] ?? m[2] ?? m[3] ?? m[4]; break; }
  }
}

// --- Section: CO register — titles + phases from v5-docs (titles/numbers only)
// README carries the authoritative "- CO NN: Title — phases ..." lines for
// CO01-10; files CO11-20 declare "Affected ... phases:" in their headers.
const coDir = V5_DOCS ? join(V5_DOCS, 'change-orders') : null;
const readmeMeta = new Map();
const readmePath = coDir ? join(coDir, 'README.md') : null;
if (readmePath && existsSync(readmePath)) {
  for (const line of readFileSync(readmePath, 'utf8').split('\n')) {
    const m = line.match(/CO\s*0*(\d+):\s*(.+?)\s*[—-]\s*phases?\s+([\d,\s–-]+)/i);
    if (m) readmeMeta.set(`CO${m[1].padStart(2, '0')}`, { title: m[2].trim(), phases: m[3].trim().replace(/\s+/g, ' ') });
  }
}
const coRows = [];
if (coDir && existsSync(coDir)) {
  for (const f of readdirSync(coDir).filter((f) => /^CO_\d+\.md$/i.test(f)).sort()) {
    const text = readFileSync(join(coDir, f), 'utf8');
    const num = `CO${f.match(/\d+/)[0].padStart(2, '0')}`;
    const title = readmeMeta.get(num)?.title
      ?? (text.match(/^#\s*(?:Change Order|CO)\s*\d+\s*[—-]\s*(.+)$/m) ?? [])[1]?.trim()
      ?? '(untitled)';
    const phases = readmeMeta.get(num)?.phases
      ?? (text.match(/Affected[^\n]*phases?[: ]+([\d,\s–-]+)/i) ?? text.match(/Phases affected[^\n:]*[: ]+([\d,\s–-]+)/i) ?? [])[1]?.trim().replace(/\s+/g, ' ')
      ?? '';
    const mentions = windowLog.filter((l) => new RegExp(`CO[\\s_-]?0*${num.slice(2)}\\b`, 'i').test(l)).length;
    coRows.push({ num, title, phases, mentions });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  window: { hours: HOURS, since: sinceIso },
  branch: BRANCH,
  integratedCommit: { sha: tip, date: tipInfo[1], subject: tipInfo[2] },
  integration: {
    commitsInWindow: windowLog.length,
    mergeCommitsInWindow: mergeCommitCount,
    contentCommitsInWindow: windowLog.length - mergeCommitCount,
    byLane: Object.fromEntries([...laneCommits.entries()].sort((a, b) => b[1] - a[1])),
    evidenceFilesByLane: Object.fromEntries([...laneCounts.entries()].sort((a, b) => b[1] - a[1])),
    openPrs: 'n/a — direct-push doctrine; no PR channel observable from clone'
  },
  verification: {
    artifactsInWindow: verifyArtifacts.length,
    artifacts: verifyArtifacts.slice(0, 20)
  },
  gates: { current: currentGate ?? 'undeclared', rows: gateEvidence },
  changeOrders: coRows,
  utilization: {
    lanes: laneStatus.length,
    active: laneStatus.filter((l) => l.bucket === 'active').length,
    stale: laneStatus.filter((l) => l.bucket === 'stale').length,
    silent: laneStatus.filter((l) => l.bucket === 'silent' || l.bucket === 'no-signal').length,
    detail: laneStatus.map((l) => ({ lane: l.lane, lastActivityUtc: l.last === null ? null : new Date(l.last).toISOString(), age: l.age === null ? null : relTime(l.age), bucket: l.bucket, source: l.source }))
  },
  blockers,
  fleetOrder
};

// --- markdown rendering
const md = [];
md.push(`# FLEET DAILY REPORT — ${report.generatedAt.slice(0, 10)} (generated ${report.generatedAt.slice(11, 19)}Z)`);
md.push('');
md.push('> Compiled mechanically from `origin/' + BRANCH + '` + `lane-evidence/*` — no lane self-report claims. Statuses are measured signals, not completion assertions.');
md.push('');
md.push('## 1. Integrated commit (exact)');
md.push(`- Tip: \`${tip.slice(0, 12)}\` — ${tipInfo[2]}`);
md.push(`- Committed: ${tipInfo[1]}`);
md.push('');
md.push('## 2. Integration activity (PRs merged/remaining)');
md.push(`- Changesets integrated in last ${HOURS}h: **${windowLog.length - mergeCommitCount}** content commits + ${mergeCommitCount} merge/integration operations (direct-push doctrine: each landed content commit ≈ merged work)`);
if (unmergedPrs === null) {
  md.push(`- Open PRs: **not observable** — refs/pull channel unavailable`);
} else if (unmergedPrs.length === 0) {
  md.push(`- Open PRs: **0** — every PR head is contained in canon tip (method: refs/pull ancestry)`);
} else {
  const shown = unmergedPrs.slice(0, 30).map((n) => `#${n}`).join(', ');
  md.push(`- Unmerged PR heads: **${unmergedPrs.length}** (${shown}${unmergedPrs.length > 30 ? ', …' : ''}) — measured via refs/pull/*/head ancestry vs canon tip; cannot distinguish open from closed-unmerged`);
}
if (shepherdOpenPrs) {
  md.push(`- Open-PR cross-check (pr-shepherd evidence, not independent measurement): "${shepherdOpenPrs.text}"`);
}
if (windowLog.length) {
  md.push('| Lane | Commits | Evidence files |');
  md.push('|---|---|---|');
  for (const [lane, n] of [...laneCommits.entries()].sort((a, b) => b[1] - a[1])) {
    md.push(`| ${lane} | ${n} | ${laneCounts.get(lane) ?? 0} |`);
  }
}
md.push('');
md.push('## 3. Independently verified functionality');
md.push(`- Verification artifacts landed in window: **${verifyArtifacts.length}**`);
if (verifyArtifacts.length) {
  md.push('| Lane | Artifact | Commit |');
  md.push('|---|---|---|');
  for (const a of verifyArtifacts.slice(0, 20)) md.push(`| ${a.lane} | ${a.file} | ${a.commit} |`);
}
md.push('');
md.push('## 4. Gate progress (G0–G5)');
md.push(`- Current posture (CTO-declared): **${currentGate ?? 'undeclared — no gate declaration found in scanned CTO evidence; mention counts below are the only mechanical signal'}**`);
md.push('| Gate | Deliverable | Exit evidence | Window mentions | Latest artifacts |');
md.push('|---|---|---|---|---|');
for (const g of GATE_TABLE) {
  const e = gateEvidence.find((x) => x.gate === g.gate);
  md.push(`| ${g.gate} ${g.name} | ${g.deliverable} | ${g.exit} | ${e?.mentions ?? 0} | ${e?.artifacts.map((a) => `${a.lane}/${a.file}`).join('<br>') || '—'} |`);
}
md.push('');
md.push('## 5. Change orders (CO01–20)');
md.push(`- Register source: \`${coDir ?? 'not configured'}\` (${coRows.length} orders found)`);
md.push('- *No authoritative CO status register exists yet — mentions are commit-evidence signals, not completion claims.*');
md.push('| CO | Title | Affected phases | Window mentions |');
md.push('|---|---|---|---|');
for (const c of coRows) md.push(`| ${c.num} | ${c.title} | ${c.phases} | ${c.mentions} |`);
md.push('');
md.push('## 6. Agent utilization');
md.push(`- Lanes: ${report.utilization.lanes} total — **${report.utilization.active} active (<6h)** / ${report.utilization.stale} stale (6–24h) / ${report.utilization.silent} silent/no-signal`);
md.push('| Lane | Last activity (UTC) | Age | Status | Source |');
md.push('|---|---|---|---|---|');
for (const l of report.utilization.detail.sort((a, b) => (a.lastActivityUtc ?? '').localeCompare(b.lastActivityUtc ?? '')).reverse()) {
  md.push(`| ${l.lane} | ${l.lastActivityUtc ?? '—'} | ${l.age ?? '—'} | ${l.bucket} | ${l.source} |`);
}
md.push('');
md.push('## 7. Fleet orders');
if (fleetOrder.file) {
  md.push(`- Fleet state: **${fleetOrder.state}** — latest order \`${fleetOrder.file}\`${fleetOrder.date ? ` (${fleetOrder.date})` : ''}`);
} else {
  md.push('- No FLEET-HALT/RESUME orders found in scanned CTO evidence');
}
md.push('');
md.push('## 7b. Critical blockers');
if (blockers.length) for (const b of blockers.slice(0, 15)) md.push(`- **${b.lane}:** ${b.line}`);
else md.push('- none detected in window heartbeats');
md.push('');
md.push('## 8. Launch readiness');
md.push(currentGate
  ? `- Gates: currently at **${currentGate}** of G0–G5 (${GATE_TABLE.indexOf(GATE_TABLE.find((g) => g.gate === currentGate)) + 1}/6 in sequence)`
  : '- Gates: **no CTO gate declaration detected** in scanned evidence — sequence position not computable from declarations');
md.push(`- Fleet state: **${fleetOrder.state}**`);
md.push(`- Fleet activity: ${report.integration.contentCommitsInWindow} content changesets + ${mergeCommitCount} merges/${HOURS}h; ${report.utilization.active}/${report.utilization.lanes} lanes heartbeating in <6h`);
md.push(`- Blockers detected: ${blockers.length}; verification artifacts landed: ${verifyArtifacts.length}`);
md.push('- Caveat: readiness is a measured-signal summary; launch authorization remains a CTO/owner decision, not a computed one.');
md.push('');

const mdText = md.join('\n');
if (STDOUT) { console.log(mdText); process.exit(0); }
mkdirSync(OUT_DIR, { recursive: true });
const stamp = report.generatedAt.slice(0, 10);
writeFileSync(join(OUT_DIR, `daily-report-${stamp}.md`), mdText);
writeFileSync(join(OUT_DIR, `daily-report-${stamp}.json`), JSON.stringify(report, null, 2));
writeFileSync(join(OUT_DIR, 'daily-report-latest.md'), mdText);
writeFileSync(join(OUT_DIR, 'daily-report-latest.json'), JSON.stringify(report, null, 2));
console.log(`daily report written to ${OUT_DIR}/daily-report-${stamp}.md (+latest)`);
