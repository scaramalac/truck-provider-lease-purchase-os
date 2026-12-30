#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const args = new Map();
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  if (!a.startsWith('--')) continue;
  const key = a.slice(2);
  if (['once', 'no-push', 'no-fetch', 'live-rows'].includes(key)) args.set(key, true);
  else args.set(key, process.argv[++i]);
}

const REPO = resolve(args.get('repo') ?? process.cwd());
const BRANCH = args.get('branch') ?? 'devin/phase11-ancillary-election-consent';
const REF = `origin/${BRANCH}`;
const OUT_PREFIX = 'lane-evidence/swarm-bot';
const INTERVAL_SECONDS = Number(args.get('interval-seconds') ?? 300);
const PUBLISH_INTERVAL_SECONDS = Number(args.get('publish-interval-seconds') ?? 900);
const IDLE_MINUTES = Number(args.get('idle-minutes') ?? 20);
const DEAD_MINUTES = Number(args.get('dead-minutes') ?? 120);
const ONCE = args.has('once');
const NO_PUSH = args.has('no-push');
const NO_FETCH = args.has('no-fetch');
const STORAGE = join(REPO, '.storage', 'swarm-bot');
const OUT_DIR = join(STORAGE, 'out');
const STATE_PATH = join(STORAGE, 'monitor-state.json');
const SESSIONS_DB = args.get('sessions-db') ?? join(process.env.APPDATA ?? '', 'devin', 'cli', 'sessions.db');
const GIT_TIMEOUT_MS = Number(args.get('git-timeout-ms') ?? 45000);
mkdirSync(OUT_DIR, { recursive: true });

function git(gitArgs, options = {}) {
  return execFileSync('git', ['-C', REPO, ...gitArgs], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    input: options.input,
    stdio: ['pipe', 'pipe', 'pipe'],
    timeout: options.timeout ?? GIT_TIMEOUT_MS,
    env: options.env ? { ...process.env, ...options.env } : process.env
  });
}
function tryGit(gitArgs, options = {}) {
  try { return git(gitArgs, options); } catch { return ''; }
}
function tryGitOrNull(gitArgs, options = {}) {
  try { return git(gitArgs, options); } catch { return null; }
}
function readState() {
  try { return JSON.parse(readFileSync(STATE_PATH, 'utf8')); } catch { return { lanes: {}, publish: {} }; }
}
function writeState(state) {
  writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`);
}
function epochMs(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return n > 1e12 ? n : n * 1000;
}
function iso(ms) {
  return ms === null || ms === undefined || !Number.isFinite(ms) ? null : new Date(ms).toISOString();
}
function parseIsoLoose(value) {
  if (!value) return null;
  const direct = Date.parse(String(value));
  if (Number.isFinite(direct)) return direct;
  const normalized = String(value).replace(/^([^+Z]*\.\d{3})\d+(\+00:00|Z)$/, '$1$2');
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? ms : null;
}
function parseCanonTimestamp(line) {
  const m = line.match(/(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(UTC|Z|PST|PDT)?/i);
  if (!m) return null;
  let ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6] ?? 0));
  const zone = (m[7] ?? 'UTC').toUpperCase();
  if (zone === 'PST') ms += 8 * 3600000;
  if (zone === 'PDT') ms += 7 * 3600000;
  return ms;
}
function relAge(ms) {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return 'n/a';
  const mins = Math.max(0, Math.floor(ms / 60000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h${mins % 60 ? ` ${mins % 60}m` : ''}`;
  return `${Math.floor(hours / 24)}d`;
}
function mdCell(value) {
  return String(value ?? '—').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
}
function canonicalLane(raw) {
  const compact = String(raw ?? '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
  const aliases = {
    ctocoordinator: 'cto',
    swarmbot: 'swarm-bot',
    cidoctor: 'ci-doctor',
    softwarefactory: 'software-factory',
    anomalywatcher: 'anomaly-watcher',
    latencyoptimizer: 'latency-optimizer',
    technicalwriter: 'technical-writer',
    prshepherd: 'pr-shepherd',
    releasetester: 'release-tester',
    codehealthengineer: 'code-health',
    codehealth: 'code-health',
    complianceengineer: 'compliance',
    productengineer: 'product-engineer',
    dataanalyst: 'data-analyst',
    qaengineer: 'qa-engineer',
    devincoach: 'devin-coach',
    securityreviewer: 'security-reviewer'
  };
  if (aliases[compact]) return aliases[compact];
  return String(raw ?? '').toLowerCase().replace(/\(.*?\)/g, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function gitShow(path, ref = REF) {
  try { return git(['show', `${ref}:${path}`]); } catch { return null; }
}
function listFiles(path, ref = REF) {
  const out = tryGit(['ls-tree', '-r', '--name-only', ref, path]);
  return out ? out.split('\n').map((l) => l.trim()).filter(Boolean) : [];
}
function listLaneDirs() {
  const out = tryGit(['ls-tree', '-d', '--name-only', REF, 'lane-evidence/']);
  return out.split('\n').map((l) => l.trim()).filter((l) => /^lane-evidence\/[^/]+$/.test(l)).map((l) => l.split('/')[1]);
}
function heartbeatPaths() {
  const out = tryGit(['grep', '-l', '', REF, '--', 'lane-evidence/*/heartbeats.md']);
  return new Set(out.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.replace(`${REF}:`, '')));
}
function evidenceCommitForLane(commits, lane) {
  const prefix = `lane-evidence/${lane}/`;
  for (const commit of commits) {
    if (commit.files.some((f) => f.startsWith(prefix))) return { at: commit.committedAt, sha: commit.sha, subject: commit.subject };
  }
  return null;
}
function parseRegistry(content, path) {
  const lanes = {};
  if (!content) return { lanes, snapshotAt: null };
  const snapshotAt = parseCanonTimestamp(content.split('\n').slice(0, 4).join('\n'));
  for (const line of content.split('\n')) {
    if (!line.startsWith('|') || !line.endsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 3 || cells[0] === 'Lane' || /^-+$/.test(cells[0].replace(/\s/g, ''))) continue;
    const lane = canonicalLane(cells[0]);
    if (!lane) continue;
    lanes[lane] = {
      lane,
      label: cells[0],
      session: cells[1] || null,
      registryState: cells.length > 3 ? cells[2] : null,
      assignment: cells[cells.length - 1] || null,
      source: path
    };
  }
  return { lanes, snapshotAt };
}
function readSessions() {
  if (!existsSync(SESSIONS_DB)) return { error: `missing ${SESSIONS_DB}`, rows: [] };
  let db;
  try {
    db = new DatabaseSync(SESSIONS_DB, { readOnly: true });
    const rows = db.prepare("select id,title,working_directory,backend_type,agent_mode,created_at,last_activity_at,hidden,metadata from sessions where hidden=0").all();
    const result = [];
    for (const row of rows) {
      let latestRowAt = null;
      if (args.has('live-rows')) {
        try {
          const live = db.prepare('select max(started_at) started_at from live_row_times where session_id=?').get(row.id);
          latestRowAt = parseIsoLoose(live?.started_at);
        } catch {}
      }
      let metadata = {};
      try { metadata = JSON.parse(row.metadata ?? '{}'); } catch {}
      result.push({
        id: row.id,
        title: row.title ?? row.id,
        lane: canonicalLane(row.title ?? row.id),
        workingDirectory: row.working_directory,
        backendType: row.backend_type,
        agentMode: row.agent_mode,
        createdAt: iso(epochMs(row.created_at)),
        createdAtMs: epochMs(row.created_at),
        lastActivityAt: iso(epochMs(row.last_activity_at)),
        lastActivityAtMs: epochMs(row.last_activity_at),
        latestRowAt: iso(latestRowAt),
        latestRowAtMs: latestRowAt,
        totalAcuCost: metadata.total_acu_cost ?? null,
        totalCreditCost: metadata.total_credit_cost ?? null
      });
    }
    db.close();
    return { rows: result };
  } catch (error) {
    try { db?.close(); } catch {}
    return { error: error?.message ?? String(error), rows: [] };
  }
}
function parseCommitLine(line) {
  if (!line) return null;
  const [at, sha, ...subject] = line.trim().split('\t');
  if (!at || !sha) return null;
  return { at, sha, subject: subject.join('\t') };
}
function readCommitsSince(sinceIso) {
  const out = git(['log', REF, '--first-parent', `--since=${sinceIso}`, '--format=@%H%x1f%cI%x1f%P%x1f%s', '--name-only']);
  const commits = [];
  let current = null;
  for (const raw of out.split('\n')) {
    const line = raw.trimEnd();
    if (line.startsWith('@')) {
      const [sha, committedAt, parentsRaw, ...subject] = line.slice(1).split('\x1f');
      current = { sha, committedAt, parents: (parentsRaw ?? '').split(' ').filter(Boolean), subject: subject.join('\x1f'), files: [] };
      commits.push(current);
    } else if (current && line.trim()) current.files.push(line.trim());
  }
  return commits;
}
function classifyCommit(commit) {
  const files = commit.files;
  if (!files.length) return 'metadata-only';
  const runtime = files.filter((f) => /^(app|lib|db)\//.test(f));
  const validation = files.filter((f) => /^(tests|scripts)\//.test(f) || f.startsWith('.github/'));
  if (!runtime.length && !validation.length) return files.every((f) => f.startsWith('lane-evidence/')) ? 'evidence-only' : 'non-product-other';
  if (runtime.length) return 'product-runtime-touch';
  return 'validation-surface-touch';
}
function hashMatches(sha, prefixes) {
  const lower = sha.toLowerCase();
  return prefixes.some((p) => lower.startsWith(p.toLowerCase()) || p.toLowerCase().startsWith(lower));
}
function filesForCommit(sha) {
  if (immutableCache.commitFiles[sha]) return immutableCache.commitFiles[sha];
  const out = tryGitOrNull(['show', '--format=', '--name-only', sha], { timeout: 10000 });
  if (out == null) return []; // failure is unknown, never negative knowledge — do not cache
  const files = out.split('\n').map((l) => l.trim()).filter(Boolean);
  immutableCache.commitFiles[sha] = files;
  immutableCacheDirty = true;
  return files;
}
function mergeSideProductCommits(commit) {
  if ((commit.parents ?? []).length < 2) return [];
  if (immutableCache.mergeSide[commit.sha]) return immutableCache.mergeSide[commit.sha];
  const firstParent = commit.parents[0];
  const out = tryGitOrNull(['log', '--no-merges', '--format=%H', `${firstParent}..${commit.sha}`], { timeout: 15000 });
  if (out == null) return []; // failure is unknown — do not cache
  const shas = out.split('\n').map((l) => l.trim()).filter(Boolean);
  const productTouching = shas.filter((sha) => {
    const files = filesForCommit(sha);
    return files.some((f) => /^(app|lib|db|tests|scripts)\//.test(f) || f.startsWith('.github/'));
  });
  immutableCache.mergeSide[commit.sha] = productTouching;
  immutableCacheDirty = true;
  return productTouching;
}
function readBatchAdjudications() {
  const files = [...listFiles('lane-evidence/pat'), ...listFiles('lane-evidence/noe')].filter((f) => /batch-adjudication.*\.md$/i.test(f));
  const ranks = { keep: 1, 'repair-forward': 2, 'split-artifact-restore': 3, revert: 4 };
  const statuses = new Map();
  for (const path of files) {
    const content = gitShow(path);
    if (!content) continue;
    for (const line of content.split('\n')) {
      if (!line.startsWith('|')) continue;
      const hash = line.match(/`([0-9a-f]{7,40})`/i)?.[1]?.toLowerCase();
      if (!hash) continue;
      const bold = line.match(/\*\*([^*]+)\*\*/)?.[1]?.toLowerCase() ?? line.toLowerCase();
      let status = null;
      if (/split/.test(bold)) status = 'split-artifact-restore';
      else if (/repair-forward|repair required/.test(bold)) status = 'repair-forward';
      else if (/\brevert\b/.test(bold) && !/0 full revert/.test(bold)) status = 'revert';
      else if (/\bkeep\b/.test(bold)) status = 'keep';
      if (!status) continue;
      const prior = statuses.get(hash);
      if (!prior || ranks[status] > ranks[prior]) statuses.set(hash, status);
    }
  }
  return statuses;
}
function batchAdjudicationFor(sha, statuses) {
  for (const [hash, status] of statuses) if (hashMatches(sha, [hash])) return status;
  return null;
}
const CERTIFICATION_CLAIM_RE = /certification|certified|\bpin(?:ned|ning|candidate)?\b|\bgreen\b|heavy\s+validation|validation\s+(?:green|pass|result|evidence)|evidence\s+(?:hash|sha256)|sha256|binding\s+(?:run|certification)|exact[- ]sha/i;
const UPPERCASE_PASS_RE = /(^|[^A-Z])PASS([^A-Z]|$)/;
const EVIDENCE_ADJ_CACHE_PATH = join(STORAGE, 'evidence-adj-cache.json');
const evidenceAdjCache = (() => {
  try { return new Map(Object.entries(JSON.parse(readFileSync(EVIDENCE_ADJ_CACHE_PATH, 'utf8')))); } catch { return new Map(); }
})();
let evidenceAdjCacheDirty = false;
function evidenceAdjCached(key, compute) {
  if (evidenceAdjCache.has(key)) return evidenceAdjCache.get(key);
  const result = compute();
  if (result == null) return [];
  evidenceAdjCache.set(key, result);
  evidenceAdjCacheDirty = true;
  return result;
}
function persistEvidenceAdjCache(validShas) {
  if (!evidenceAdjCacheDirty) return;
  const keep = {};
  for (const [key, value] of evidenceAdjCache) {
    if (validShas.has(key.split(':')[0])) keep[key] = value;
  }
  try { writeFileSync(EVIDENCE_ADJ_CACHE_PATH, JSON.stringify(keep)); } catch { }
}
// Persistent immutable-identity cache: commit file lists, merge-side analyses, and blob
// contents are immutable once keyed by SHA — caching them across scans is semantically exact.
// Failure results (null from git contention timeouts) are NEVER cached, per the
// negative-caching poison doctrine: only positive results persist.
const IMMUTABLE_CACHE_PATH = join(STORAGE, 'immutable-cache.json');
const immutableCache = (() => {
  try {
    const raw = JSON.parse(readFileSync(IMMUTABLE_CACHE_PATH, 'utf8'));
    return { commitFiles: raw.commitFiles ?? {}, mergeSide: raw.mergeSide ?? {}, blobs: raw.blobs ?? {} };
  } catch { return { commitFiles: {}, mergeSide: {}, blobs: {} }; }
})();
let immutableCacheDirty = false;
function flushImmutableCache() {
  if (!immutableCacheDirty) return;
  try {
    const tmp = `${IMMUTABLE_CACHE_PATH}.tmp`;
    writeFileSync(tmp, JSON.stringify(immutableCache));
    renameSync(tmp, IMMUTABLE_CACHE_PATH);
    immutableCacheDirty = false;
  } catch { }
}
// Batch content reader: one ls-tree for the whole directory, then gitShow only for blobs
// not already in the persistent cache. Blob-sha keyed, so unchanged files cost zero spawns.
function gitShowBatch(paths, ref = REF) {
  const results = new Map();
  if (!paths.length) return results;
  const dirs = [...new Set(paths.map((p) => p.split('/').slice(0, -1).join('/')))];
  const blobByPath = new Map();
  for (const dir of dirs) {
    const out = tryGit(['ls-tree', '-r', ref, '--', `${dir}/`], { timeout: 30000 });
    for (const line of out.split('\n')) {
      const m = line.match(/^\d+ blob ([0-9a-f]{40})\t(.+)$/);
      if (m) blobByPath.set(m[2], m[1]);
    }
  }
  const missing = [];
  for (const path of paths) {
    const blob = blobByPath.get(path);
    if (blob && immutableCache.blobs[blob] !== undefined) {
      results.set(path, immutableCache.blobs[blob]);
    } else missing.push(path);
  }
  for (const path of missing) {
    const content = gitShow(path, ref);
    if (content != null) {
      results.set(path, content);
      const blob = blobByPath.get(path);
      if (blob) { immutableCache.blobs[blob] = content; immutableCacheDirty = true; }
    }
  }
  return results;
}
const docsDiffCache = new Map();
function addedDocsDiffForCommit(commit) {
  if (docsDiffCache.has(commit.sha)) return docsDiffCache.get(commit.sha);
  const base = commit.parents?.[0] ?? `${commit.sha}^`;
  const diff = tryGitOrNull(['diff', '--unified=0', base, commit.sha, '--', 'docs/'], { timeout: 30000 });
  if (diff == null) return null;
  const added = diff.split('\n').filter((line) => line.startsWith('+') && !line.startsWith('+++')).join('\n');
  docsDiffCache.set(commit.sha, added);
  return added;
}
function evidenceAdjacentDocsFiles(commit) {
  const proseDocs = commit.files.filter((f) => f.startsWith('docs/') && !f.startsWith('docs/evidence/'));
  if (!proseDocs.length) return [];
  return evidenceAdjCached(`${commit.sha}:docs`, () => {
    const added = addedDocsDiffForCommit(commit);
    if (added == null) return null;
    return (CERTIFICATION_CLAIM_RE.test(added) || UPPERCASE_PASS_RE.test(added)) ? proseDocs : [];
  });
}
function evidenceAdjacentAnyPathFiles(commit) {
  const candidates = commit.files.filter((f) => !f.startsWith('lane-evidence/') && !/^(app|lib|db|tests|scripts|docs\/evidence)\//.test(f) && !f.startsWith('.github/'));
  if (!candidates.length) return [];
  return evidenceAdjCached(`${commit.sha}:any`, () => {
    const base = commit.parents?.[0] ?? `${commit.sha}^`;
    const diff = tryGitOrNull(['diff', '--unified=0', base, commit.sha, '--', ...candidates], { timeout: 30000 });
    if (diff == null) return null;
    const added = diff.split('\n').filter((line) => line.startsWith('+') && !line.startsWith('+++')).join('\n');
    return (CERTIFICATION_CLAIM_RE.test(added) || UPPERCASE_PASS_RE.test(added)) ? candidates : [];
  });
}
function latestCommitMsForPath(path) {
  const out = tryGit(['log', '-1', '--format=%cI', REF, '--', path], { timeout: 30000 }).trim();
  const ms = Date.parse(out);
  return Number.isFinite(ms) ? ms : null;
}
function parseFreezeWindow(commits24h) {
  const ctoFiles = listFiles('lane-evidence/cto').filter((f) => f.endsWith('.md'));
  const rulings = [];
  const ratified = new Set();
  const conditionalRatified = new Set();
  const repairForward = new Set();
  const enforcementRestorations = new Set();
  const enforcementViolationRanges = [];
  let lifted = null;
  let hardFreeze = null;
  const batchAdjudications = readBatchAdjudications();
  // Fail closed toward attention: if the ruling file exists in canon but the timestamp
  // lookup fails (git contention timeouts on the shared clone), apply the evidence-adjacency
  // scan rather than silently suppressing it — a null anchor must never clear violations.
  const anchorOrConservative = (path) => {
    const ms = latestCommitMsForPath(path);
    if (ms != null) return ms;
    // Null anchor = unknown, never negative knowledge. These rulings are established doctrine;
    // suppression requires positive proof of absence, so any lookup failure applies the scan.
    return ctoFiles.length === 0 || ctoFiles.includes(path) ? 0 : null;
  };
  const evidenceAdjacentDocsAtMs = anchorOrConservative('lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md');
  const evidenceAdjacentAnyPathAtMs = anchorOrConservative('lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md');
  const ctoContents = gitShowBatch(ctoFiles);
  for (const path of ctoFiles) {
    const content = ctoContents.get(path) ?? null;
    if (!content) continue;
    if (/ratified as exemption/i.test(content)) for (const m of content.matchAll(/\b[0-9a-f]{7,40}\b/gi)) ratified.add(m[0]);
    for (const line of content.split('\n')) {
      if (/freeze breach recorded|repair-forward/i.test(line)) for (const m of line.matchAll(/\b[0-9a-f]{7,40}\b/gi)) repairForward.add(m[0]);
      if (/gate-c reanchor/i.test(line) && /correct repair-forward|acknowledged as correct/i.test(line)) {
        for (const c of commits24h) if (/gate-c.*reanchor|reanchor.*gate-c/i.test(c.subject)) repairForward.add(c.sha);
      }
      if (/conditionally ratified/i.test(line)) for (const m of line.matchAll(/\b[0-9a-f]{7,40}\b/gi)) conditionalRatified.add(m[0]);
    }
    const head = content.split('\n').slice(0, 10).join('\n');
    const headMs = parseCanonTimestamp(head);
    if (/freeze window opens now/i.test(content)) rulings.push({ path, openedAtMs: headMs });
    if (/freeze window (is|has been) (now )?lifted/i.test(content)) {
      const at = headMs;
      if (at && (!lifted || at > lifted.atMs)) lifted = { path, atMs: at, at: iso(at) };
    }
    if (/hard freeze/i.test(content) && /total freeze effective immediately/i.test(content)) {
      const at = headMs;
      if (at && (!hardFreeze || at > hardFreeze.atMs)) hardFreeze = { path, atMs: at, at: iso(at) };
    }
    if (/freeze[- ]violation enforcement|enforcement restorations? of this class are freeze-enforcement actions/i.test(content)) {
      for (const m of content.matchAll(/enforcement commit `?([0-9a-f]{7,40})`?/gi)) enforcementRestorations.add(m[1]);
      for (const m of content.matchAll(/\b([0-9a-f]{7,40})\.\.([0-9a-f]{7,40})\b/gi)) enforcementViolationRanges.push([m[1], m[2]]);
    }
  }
  const enforcementViolationShas = new Set();
  for (const [older, newer] of enforcementViolationRanges) {
    const idxNewer = commits24h.findIndex((c) => hashMatches(c.sha, [newer]));
    const idxOlder = commits24h.findIndex((c) => hashMatches(c.sha, [older]));
    if (idxNewer !== -1 && idxOlder !== -1 && idxNewer <= idxOlder) {
      for (let i = idxNewer; i <= idxOlder; i += 1) enforcementViolationShas.add(commits24h[i].sha);
    }
  }
  rulings.sort((a, b) => (b.openedAtMs ?? 0) - (a.openedAtMs ?? 0));
  const ruling = rulings[0];
  if (!ruling?.openedAtMs) return { active: false, status: 'no-active-ruling-detected', commits: [], unratifiedCommits: [], ratifiedExemptions: [] };
  const active = !lifted || lifted.atMs < ruling.openedAtMs;
  const commits = commits24h.filter((c) => Date.parse(c.committedAt) > ruling.openedAtMs && (!lifted || Date.parse(c.committedAt) <= lifted.atMs));
  const rows = commits.map((c) => {
    const classification = classifyCommit(c);
    const hardSurfaceFiles = [...new Set([
      ...c.files.filter((f) => /^(app|lib|db|tests|scripts|docs\/evidence)\//.test(f)),
      ...(evidenceAdjacentDocsAtMs && Date.parse(c.committedAt) >= evidenceAdjacentDocsAtMs ? evidenceAdjacentDocsFiles(c) : []),
      ...(evidenceAdjacentAnyPathAtMs && Date.parse(c.committedAt) >= evidenceAdjacentAnyPathAtMs ? evidenceAdjacentAnyPathFiles(c) : [])
    ])];
    let freezeStatus = 'compliant';
    if (hardSurfaceFiles.length && /merge\s+(?:[^\s]*\s)?staging\/batch-assembly|merge staging\/batch-assembly/i.test(c.subject)) {
      freezeStatus = 'batch-channel-landing';
    } else if (hardSurfaceFiles.length && hashMatches(c.sha, [...enforcementRestorations])) {
      freezeStatus = 'freeze-enforcement-restoration';
    } else if (hardSurfaceFiles.length && enforcementViolationShas.has(c.sha)) {
      freezeStatus = 'adjudicated-mis-targeted-restored';
    } else if (active && hardFreeze && Date.parse(c.committedAt) >= hardFreeze.atMs && hardSurfaceFiles.length) {
      freezeStatus = 'hard-freeze-violation';
    } else if (classification === 'product-runtime-touch' || classification === 'validation-surface-touch') {
      const sideProductCommits = mergeSideProductCommits(c);
      const sideAll = (hashes) => sideProductCommits.length > 0 && sideProductCommits.every((sha) => hashMatches(sha, hashes));
      if (hashMatches(c.sha, [...repairForward]) || sideAll([...repairForward])) freezeStatus = 'procedural-violation-repair-forward';
      else if (hashMatches(c.sha, [...conditionalRatified]) || sideAll([...conditionalRatified])) freezeStatus = 'conditional-ratified-procedure-violation';
      else if (hashMatches(c.sha, [...ratified]) || sideAll([...ratified])) freezeStatus = 'ratified-exemption';
      else {
        const batchStatus = batchAdjudicationFor(c.sha, batchAdjudications);
        freezeStatus = batchStatus ? `batch-adjudicated-${batchStatus}` : classification === 'product-runtime-touch' ? 'unratified-product-touch' : 'unratified-validation-touch';
      }
    }
    return {
      sha: c.sha,
      shortSha: c.sha.slice(0, 7),
      committedAt: c.committedAt,
      subject: c.subject,
      classification,
      freezeStatus,
      productFiles: [...new Set([...c.files.filter((f) => /^(app|lib|db|tests|scripts|docs\/evidence)\//.test(f) || f.startsWith('.github/')), ...hardSurfaceFiles])].slice(0, 30)
    };
  });
  const counts = {};
  for (const row of rows) counts[row.freezeStatus] = (counts[row.freezeStatus] ?? 0) + 1;
  const unratified = rows.filter((r) => r.freezeStatus.startsWith('unratified') || r.freezeStatus === 'hard-freeze-violation');
  const procedural = rows.filter((r) => r.freezeStatus === 'procedural-violation-repair-forward' || r.freezeStatus === 'conditional-ratified-procedure-violation' || r.freezeStatus === 'adjudicated-mis-targeted-restored');
  const batchPending = rows.filter((r) => r.freezeStatus.startsWith('batch-adjudicated'));
  return {
    active,
    status: !active ? 'lifted' : unratified.length ? 'attention-required' : (batchPending.length || procedural.length) ? 'batch-queue-active' : 'compliant',
    openedAt: iso(ruling.openedAtMs),
    rulingPath: ruling.path,
    liftedAt: lifted?.at ?? null,
    liftPath: lifted?.path ?? null,
    hardFreezeAt: hardFreeze?.at ?? null,
    hardFreezePath: hardFreeze?.path ?? null,
    ratifiedExemptions: [...ratified],
    conditionalRatified: [...conditionalRatified],
    repairForward: [...repairForward],
    counts,
    unratifiedCommits: unratified,
    proceduralCommits: procedural,
    batchPendingCommits: batchPending,
    commits: rows.slice(0, 100)
  };
}
function velocityRows(commits, now) {
  const result = {};
  for (const hours of [1, 6, 24]) {
    const cutoff = now - hours * 3600000;
    const rows = commits.filter((c) => Date.parse(c.committedAt) >= cutoff);
    const counts = { total: rows.length, evidenceOnly: 0, productRuntimeTouch: 0, validationSurfaceTouch: 0, nonProductOther: 0, metadataOnly: 0 };
    for (const c of rows) {
      const cls = classifyCommit(c);
      if (cls === 'evidence-only') counts.evidenceOnly += 1;
      else if (cls === 'product-runtime-touch') counts.productRuntimeTouch += 1;
      else if (cls === 'validation-surface-touch') counts.validationSurfaceTouch += 1;
      else if (cls === 'non-product-other') counts.nonProductOther += 1;
      else counts.metadataOnly += 1;
    }
    result[`${hours}h`] = { hours, ...counts, commitsPerHour: Number((rows.length / hours).toFixed(2)) };
  }
  return result;
}
function latestHeartbeat(content, now) {
  if (!content) return { atMs: null, line: null };
  let best = null;
  for (const line of content.split('\n')) {
    const ts = parseCanonTimestamp(line);
    if (ts !== null && ts <= now + 2 * 3600000 && (!best || ts > best.ts)) best = { ts, line: line.trim() };
  }
  return { atMs: best?.ts ?? null, line: best?.line ?? null };
}
function severityForState(state, expectedIdle) {
  if (state === 'dead' || state === 'no-signal') return 'critical';
  if (state === 'idle') return expectedIdle ? 'info' : 'warning';
  return 'none';
}
function buildMarkdown(report) {
  const rows = Object.values(report.lanes).sort((a, b) => a.lane.localeCompare(b.lane));
  const counts = report.summary.laneStates;
  const md = [];
  md.push(`# SWARM BOT fleet lane health — ${report.generatedAt}`);
  md.push('');
  md.push(`Branch: \`${report.branch}\` at \`${report.integrationTip.slice(0, 12)}\`. Sessions DB: \`${report.sessionsDb.path}\` (${report.sessionsDb.fleetSessionCount} fleet sessions${report.sessionsDb.error ? `, error: ${report.sessionsDb.error}` : ''}).`);
  md.push(`Lane states: **${counts.active ?? 0} active** / **${counts.idle ?? 0} idle** / **${counts.dead ?? 0} dead** / **${counts['no-signal'] ?? 0} no-signal**. Idle >${report.thresholds.idleMinutes}m; dead >${report.thresholds.deadMinutes}m.`);
  md.push('');
  md.push('## Freeze-window compliance');
  md.push(`- Status: **${report.freezeWindow.status}**${report.freezeWindow.active ? ' (window active)' : ''}`);
  if (report.freezeWindow.openedAt) md.push(`- Opened: ${report.freezeWindow.openedAt} by \`${report.freezeWindow.rulingPath}\``);
  if (report.freezeWindow.hardFreezeAt) md.push(`- HARD FREEZE: effective ${report.freezeWindow.hardFreezeAt} by \`${report.freezeWindow.hardFreezePath}\`; total product-surface freeze includes \`app/\`, \`lib/\`, \`db/\`, \`tests/\`, \`scripts/\`, \`docs/evidence/\`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted`);
  md.push(`- Unratified/hard-freeze product/validation touches: **${report.freezeWindow.unratifiedCommits?.length ?? 0}** (hard-freeze violations: **${report.freezeWindow.counts?.['hard-freeze-violation'] ?? 0}**); batch-adjudicated items pending batch action/review: **${report.freezeWindow.batchPendingCommits?.length ?? 0}**; adjudicated procedural/conditional exceptions still requiring attention: **${report.freezeWindow.proceduralCommits?.length ?? 0}**; ratified exemptions: ${report.freezeWindow.ratifiedExemptions?.join(', ') || 'none detected'}`);
  const freezeAttention = [...(report.freezeWindow.unratifiedCommits ?? []), ...(report.freezeWindow.batchPendingCommits ?? []), ...(report.freezeWindow.proceduralCommits ?? [])];
  if (freezeAttention.length) {
    md.push('| Commit | Class | Freeze status | Subject | Product files |');
    md.push('|---|---|---|---|---|');
    for (const c of freezeAttention.slice(0, 12)) md.push(`| ${c.shortSha} | ${c.classification} | ${c.freezeStatus} | ${mdCell(c.subject)} | ${mdCell(c.productFiles.join('<br>'))} |`);
  }
  md.push('');
  md.push('## Integration commit velocity');
  md.push('| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |');
  md.push('|---|---:|---:|---:|---:|---:|---:|');
  for (const key of ['1h', '6h', '24h']) {
    const v = report.integrationVelocity.windows[key];
    md.push(`| ${key} | ${v.total} | ${v.commitsPerHour} | ${v.evidenceOnly} | ${v.validationSurfaceTouch} | ${v.productRuntimeTouch} | ${v.nonProductOther + v.metadataOnly} |`);
  }
  md.push('');
  md.push('## Lane health');
  md.push('| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |');
  md.push('|---|---|---:|---:|---|---|---|---|');
  for (const lane of rows) {
    md.push(`| ${lane.lane} | ${lane.state}${lane.expectedIdle ? ' (expected-idle)' : ''} | ${relAge(lane.ageMs)} | ${relAge(lane.sessionAgeMs)} | ${lane.lastActivity ?? '—'} | ${lane.activitySource ?? '—'} | ${mdCell(lane.session?.id ?? 'cloud/evidence-only')} | ${mdCell(lane.assignment?.assignment ?? '—')} |`);
  }
  md.push('');
  md.push('Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.');
  return `${md.join('\n')}\n`;
}
function buildWarningsMarkdown(report) {
  const laneWarnings = report.warnings.filter((w) => w.kind === 'lane');
  const fleetWarnings = report.warnings.filter((w) => w.kind === 'fleet');
  const freezeWarnings = report.warnings.filter((w) => w.kind === 'freeze');
  const md = [];
  md.push(`# SWARM BOT early warnings — current (${report.generatedAt})`);
  md.push('');
  md.push(`Fleet alerts: **${fleetWarnings.length}**; lane alerts: **${laneWarnings.length}**; freeze alerts: **${freezeWarnings.length}**.`);
  md.push('');
  for (const w of fleetWarnings) md.push(`- **${w.severity.toUpperCase()}** ${w.message}`);
  if (fleetWarnings.length) md.push('');
  if (laneWarnings.length) {
    md.push('| Severity | Lane | State | Age | Session | Assignment | Last activity |');
    md.push('|---|---|---|---:|---|---|---|');
    for (const w of laneWarnings) md.push(`| ${w.severity} | ${w.lane} | ${w.state} | ${relAge(w.ageMs)} | ${mdCell(w.sessionId ?? 'cloud/evidence-only')} | ${mdCell(w.assignment)} | ${w.lastActivity ?? 'never observed'} |`);
  } else md.push('No lane idle/dead/no-signal alerts at this scan.');
  md.push('');
  if (freezeWarnings.length) {
    md.push('## Freeze-window warnings');
    for (const w of freezeWarnings) md.push(`- **${w.severity}** ${w.message}`);
  }
  return `${md.join('\n')}\n`;
}
function readExistingWarningLog() {
  const path = `${OUT_PREFIX}/early-warnings-log.md`;
  const content = gitShow(path);
  if (content !== null) return content;
  // null is legitimate only when the file does not exist at the ref (first-run bootstrap).
  // Any other cause is a read failure and MUST fail loud: the previous silent fallback
  // here caused two data-loss resets on 2026-12-26 (370,897B and 42,595B logs destroyed).
  let listing;
  try { listing = git(['ls-tree', REF, '--', path]); }
  catch (e) {
    throw new Error(`early-warnings-log read failure: existence check itself failed at ${REF} - refusing silent reset (git error: ${String(e?.message ?? e).slice(0, 300)})`);
  }
  if (listing.trim()) {
    throw new Error(`early-warnings-log read failure: file exists at ${REF} per ls-tree but git show returned null - refusing silent reset (transient git-read failure genus; content recoverable from git objects)`);
  }
  return '# SWARM BOT early-warning transition log\n';
}
function appendWarningLog(existing, report, transitions) {
  if (!transitions.length) return existing.endsWith('\n') ? existing : `${existing}\n`;
  const md = [existing.trimEnd() || '# SWARM BOT early-warning transition log'];
  md.push('');
  md.push(`## ${report.generatedAt}`);
  for (const t of transitions) {
    if (t.to === 'active') md.push(`- RESOLVED: \`${t.lane}\` returned to active (was ${t.from ?? 'unseen'}); assignment: ${t.assignment ?? 'unknown'}`);
    else md.push(`- ${t.severity.toUpperCase()}: \`${t.lane}\` entered ${t.to} (was ${t.from ?? 'unseen'}), age ${relAge(t.ageMs)}, last activity ${t.lastActivity ?? 'never observed'}; assignment: ${t.assignment ?? 'unknown'}`);
  }
  return `${md.join('\n')}\n`;
}
function writeStageOutputs(outputs) {
  for (const [path, content] of outputs) {
    const outPath = join(OUT_DIR, path.replace(`${OUT_PREFIX}/`, ''));
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, content);
  }
}
function outputsMatchRef(outputs) {
  for (const [path, content] of outputs) if (gitShow(path) !== content) return false;
  return true;
}
function publishOutputs(outputs, report) {
  if (NO_PUSH) return { status: 'disabled' };
  const indexPath = join(STORAGE, `publish-index-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const env = { GIT_INDEX_FILE: indexPath };
  const message = `lane-evidence(swarm-bot): fleet health snapshot ${report.generatedAt}\n\nGenerated with [Devin](https://devin.ai)\n\nCo-Authored-By: Devin <158243242+devin-ai-integration[bot]@users.noreply.github.com>`;
  let lastError = null;
  const publishDeadline = Date.now() + 4 * 60 * 1000; // bounded retry: never consume the scan-child timeout budget
  for (let attempt = 1; attempt <= 8 && Date.now() < publishDeadline; attempt += 1) {
    try {
      git(['fetch', 'origin', BRANCH]);
      const tip = git(['rev-parse', REF]).trim();
      if (outputsMatchRef(outputs)) return { status: 'unchanged', base: tip };
      git(['read-tree', tip], { env });
      for (const [path, content] of outputs) {
        const blob = git(['hash-object', '-w', '--stdin'], { input: content }).trim();
        git(['update-index', '--add', '--cacheinfo', `100644,${blob},${path}`], { env });
      }
      const tree = git(['write-tree'], { env }).trim();
      const commit = git(['commit-tree', tree, '-p', tip, '-m', message], { env }).trim();
      git(['push', 'origin', `${commit}:refs/heads/${BRANCH}`]);
      return { status: 'published', commit, base: tip, attempts: attempt };
    } catch (error) {
      lastError = error?.stderr?.toString?.() || error?.message || String(error);
    }
  }
  return { status: 'failed', error: lastError };
}
function readAssemblyWindow(commits24h) {
  const authPath = 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md';
  if (!gitShow(authPath)) return { open: false };
  const authMs = latestCommitMsForPath(authPath) ?? 0;
  const touched = new Set();
  for (const c of commits24h) {
    if (Date.parse(c.committedAt) <= authMs) continue;
    for (const f of c.files) if (f.startsWith('lane-evidence/cto/') && f.endsWith('.md')) touched.add(f);
  }
  for (const f of touched) {
    const content = gitShow(f) || '';
    if (/assembly[ -]window/i.test(content) && /(window (is )?(now )?(closed|complete)|assembly[- ]window (closed|complete|aborted)|staging (is )?aborted|batch (successfully )?landed)/i.test(content)) return { open: false, closedBy: f, authPath };
  }
  return { open: true, authPath };
}
function scanAndPublish(state) {
  const now = Date.now();
  const phaseT = { start: now };
  const mark = (name) => { phaseT[name] = Date.now(); };
  if (!NO_FETCH) tryGit(['fetch', 'origin', BRANCH]);
  mark('fetch');
  const tip = git(['rev-parse', REF]).trim();
  const tipInfo = parseCommitLine(git(['show', '-s', '--format=%cI%x09%H%x09%s', tip]).trim());
  const registryFiles = listFiles('lane-evidence/noe').filter((f) => /fleet-lane-registry-.*\.md$/i.test(f)).sort();
  const registryPath = registryFiles[registryFiles.length - 1] ?? null;
  const registry = parseRegistry(registryPath ? gitShow(registryPath) : null, registryPath);
  const sessions = readSessions();
  const fleetSessions = sessions.rows.filter((s) => /lane-work/i.test(s.workingDirectory ?? ''));
  const sessionsByLane = new Map(fleetSessions.map((s) => [s.lane, s]));
  const laneKeys = new Set([...listLaneDirs(), ...Object.keys(registry.lanes), ...fleetSessions.map((s) => s.lane)]);
  const commits24h = readCommitsSince(new Date(now - 24 * 3600000).toISOString());
  mark('commits24h');
  if (!commits24h.length) throw new Error('degraded scan: zero commits in 24h window — aborting to avoid vacuous freeze/velocity output');
  const hbPaths = heartbeatPaths();
  const lanes = {};
  for (const lane of [...laneKeys].sort()) {
    const session = sessionsByLane.get(lane) ?? null;
    const hbPath = `lane-evidence/${lane}/heartbeats.md`;
    const commitInfo = evidenceCommitForLane(commits24h, lane);
    const needsHeartbeat = !session || (!commitInfo && hbPaths.has(hbPath));
    const hb = latestHeartbeat(needsHeartbeat && hbPaths.has(hbPath) ? gitShow(hbPath) : null, now);
    const candidates = [];
    if (session?.lastActivityAtMs) candidates.push({ ts: session.lastActivityAtMs, source: 'sessions-db' });
    if (session?.latestRowAtMs) candidates.push({ ts: session.latestRowAtMs, source: 'sessions-db-live-row' });
    if (commitInfo) candidates.push({ ts: Date.parse(commitInfo.at), source: 'evidence-commit' });
    if (hb.atMs) candidates.push({ ts: hb.atMs, source: 'heartbeat' });
    if (lane === 'swarm-bot') candidates.push({ ts: now, source: 'monitor-process' });
    const best = candidates.filter((c) => Number.isFinite(c.ts)).sort((a, b) => b.ts - a.ts)[0];
    const lastMs = best ? Math.min(best.ts, now) : null;
    const ageMs = lastMs === null ? (registry.snapshotAt ? now - registry.snapshotAt : null) : now - lastMs;
    const sessionBestMs = session ? Math.max(session.lastActivityAtMs ?? 0, session.latestRowAtMs ?? 0) : null;
    const sessionAgeMs = sessionBestMs ? now - Math.min(sessionBestMs, now) : null;
    let laneState = 'no-signal';
    if (lastMs !== null && ageMs <= IDLE_MINUTES * 60000) laneState = 'active';
    else if (lastMs !== null && ageMs <= DEAD_MINUTES * 60000) laneState = 'idle';
    else if (lastMs !== null) laneState = 'dead';
    const assignment = registry.lanes[lane] ?? null;
    const assignmentText = assignment?.assignment ?? '';
    const expectedIdle = /await next assignment|idle state expected|standing by|pause|paused|complete/i.test(assignmentText);
    const row = {
      lane,
      label: assignment?.label ?? session?.title ?? lane,
      state: laneState,
      'last-activity': iso(lastMs),
      lastActivity: iso(lastMs),
      ageMinutes: ageMs === null ? null : Number((ageMs / 60000).toFixed(1)),
      ageMs,
      activitySource: best?.source ?? null,
      session: session ? {
        id: session.id,
        title: session.title,
        createdAt: session.createdAt,
        lastActivityAt: session.lastActivityAt,
        latestRowAt: session.latestRowAt,
        totalAcuCost: session.totalAcuCost,
        totalCreditCost: session.totalCreditCost
      } : null,
      sessionAgeMs,
      sessionAgeMinutes: sessionAgeMs === null ? null : Number((sessionAgeMs / 60000).toFixed(1)),
      lastEvidenceCommit: commitInfo,
      lastHeartbeat: hb.atMs ? { at: iso(hb.atMs), line: hb.line } : null,
      assignment: assignment ? { assignment: assignment.assignment, session: assignment.session, registryState: assignment.registryState, source: assignment.source } : null,
      expectedIdle
    };
    row.severity = severityForState(laneState, expectedIdle);
    lanes[lane] = row;
  }
  mark('lanes');
  const freezeWindow = parseFreezeWindow(commits24h);
  mark('freeze');
  const laneStates = {};
  for (const row of Object.values(lanes)) laneStates[row.state] = (laneStates[row.state] ?? 0) + 1;
  const warnings = [];
  for (const row of Object.values(lanes)) {
    if (row.state !== 'active') warnings.push({ kind: 'lane', severity: row.severity, lane: row.lane, state: row.state, ageMs: row.ageMs, lastActivity: row.lastActivity, sessionId: row.session?.id ?? null, assignment: row.assignment?.assignment ?? null, expectedIdle: row.expectedIdle });
  }
  const localRows = Object.values(lanes).filter((r) => r.session);
  const idleLocal = localRows.filter((r) => (r.sessionAgeMs ?? Infinity) > IDLE_MINUTES * 60000);
  const idleRatio = localRows.length ? idleLocal.length / localRows.length : 0;
  if (localRows.length >= 5 && idleRatio >= 0.5) {
    warnings.push({ kind: 'fleet', severity: 'critical', message: `fleet-wide session silence: ${idleLocal.length}/${localRows.length} local sessions idle >${IDLE_MINUTES}m; possible rate-limit/process death recurrence` });
  } else if (localRows.length >= 5 && idleLocal.length >= 6 && idleRatio >= 1 / 3) {
    warnings.push({ kind: 'fleet', severity: 'warning', message: `elevated fleet idleness: ${idleLocal.length}/${localRows.length} local sessions idle >${IDLE_MINUTES}m; watch for rate-limit/process degradation` });
  }
  for (const c of freezeWindow.unratifiedCommits ?? []) warnings.push({ kind: 'freeze', severity: (c.freezeStatus === 'unratified-product-touch' || c.freezeStatus === 'hard-freeze-violation') ? 'critical' : 'warning', message: c.freezeStatus === 'hard-freeze-violation' ? `${c.shortSha} landed on a frozen product surface after HARD FREEZE with no exemption channel: ${c.subject}` : `${c.shortSha} touched ${c.classification} during active freeze without detected ratification: ${c.subject}` });
  for (const c of freezeWindow.batchPendingCommits ?? []) warnings.push({ kind: 'freeze', severity: c.freezeStatus === 'batch-adjudicated-split-artifact-restore' || c.freezeStatus === 'batch-adjudicated-revert' ? 'critical' : 'warning', message: `${c.shortSha} is batch-adjudicated as ${c.freezeStatus}; action/review must flow through the single pre-reviewed batch: ${c.subject}` });
  for (const c of freezeWindow.proceduralCommits ?? []) warnings.push({ kind: 'freeze', severity: 'warning', message: `${c.shortSha} is CTO-adjudicated as ${c.freezeStatus}: ${c.subject}` });
  const assemblyWindow = readAssemblyWindow(commits24h);
  const report = {
    schemaVersion: 1,
    generatedAt: iso(now),
    branch: BRANCH,
    integrationTip: tip,
    integratedCommit: tipInfo,
    sessionsDb: { path: SESSIONS_DB, fleetSessionCount: fleetSessions.length, error: sessions.error ?? null },
    thresholds: { idleMinutes: IDLE_MINUTES, deadMinutes: DEAD_MINUTES },
    cadence: { scanIntervalSeconds: INTERVAL_SECONDS, publishIntervalSeconds: PUBLISH_INTERVAL_SECONDS, note: 'local sqlite scans are cheap; canon publication follows CTO 15-minute standing cadence except urgent transitions' },
    summary: { laneStates, laneCount: Object.keys(lanes).length, warningCount: warnings.length },
    lanes,
    freezeWindow,
    assemblyWindow,
    integrationVelocity: { windows: velocityRows(commits24h, now), observedCommitCount24h: commits24h.length },
    warnings
  };
  const transitions = [];
  state.lanes ??= {};
  for (const row of Object.values(lanes)) {
    const prior = state.lanes[row.lane];
    if (!prior) {
      if (row.state !== 'active') transitions.push({ lane: row.lane, from: null, to: row.state, severity: row.severity, ageMs: row.ageMs, lastActivity: row.lastActivity, assignment: row.assignment?.assignment });
    } else if (prior.state !== row.state) {
      transitions.push({ lane: row.lane, from: prior.state, to: row.state, severity: row.severity, ageMs: row.ageMs, lastActivity: row.lastActivity, assignment: row.assignment?.assignment });
    }
    state.lanes[row.lane] = { state: row.state, lastActivity: row.lastActivity, updatedAt: report.generatedAt };
  }
  const freezeAttentionKeys = [...(freezeWindow.unratifiedCommits ?? []), ...(freezeWindow.batchPendingCommits ?? []), ...(freezeWindow.proceduralCommits ?? [])].map((c) => c.sha).sort();
  const priorFreezeAttention = new Set(state.freezeAttentionKeys ?? []);
  const newFreezeAttention = freezeAttentionKeys.filter((sha) => !priorFreezeAttention.has(sha));
  state.freezeAttentionKeys = freezeAttentionKeys;
  const outputs = new Map();
  outputs.set(`${OUT_PREFIX}/lane-health.json`, `${JSON.stringify(report, null, 2)}\n`);
  outputs.set(`${OUT_PREFIX}/lane-health-latest.md`, buildMarkdown(report));
  outputs.set(`${OUT_PREFIX}/early-warnings-current.md`, buildWarningsMarkdown(report));
  const existingLog = readExistingWarningLog();
  const nextLog = appendWarningLog(existingLog, report, transitions);
  if (nextLog.length < existingLog.length) {
    throw new Error(`early-warnings-log monotonicity violation: output ${nextLog.length}B < input ${existingLog.length}B absent a rotation - refusing to publish regression (fail-loud stop-loss invariant: the log is append-only between rotations)`);
  }
  outputs.set(`${OUT_PREFIX}/early-warnings-log.md`, nextLog);
  outputs.set(`${OUT_PREFIX}/monitor-state.json`, `${JSON.stringify({ generatedAt: report.generatedAt, lanes: state.lanes, publish: state.publish ?? {}, freezeAttentionKeys, thresholds: report.thresholds, cadence: report.cadence }, null, 2)}\n`);
  try { outputs.set(`${OUT_PREFIX}/monitor.mjs`, readFileSync(fileURLToPath(import.meta.url), 'utf8')); } catch {}
  writeStageOutputs(outputs);
  const urgent = transitions.some((t) => t.to !== 'active' && t.severity !== 'info') || warnings.some((w) => w.kind === 'fleet' && w.severity === 'critical') || newFreezeAttention.length > 0;
  const lastSuccess = Date.parse(state.publish?.lastSuccessAt ?? 0) || 0;
  const nextRetry = Date.parse(state.publish?.nextRetryAt ?? 0) || 0;
  const due = now - lastSuccess >= PUBLISH_INTERVAL_SECONDS * 1000;
  let publishResult = { status: 'skipped-not-due' };
  if (NO_PUSH) publishResult = { status: 'disabled' };
  else if ((urgent || due || transitions.length) && now >= nextRetry) {
    publishResult = publishOutputs(outputs, report);
    state.publish = {
      ...(state.publish ?? {}),
      lastAttemptAt: report.generatedAt,
      lastStatus: publishResult.status
    };
    if (publishResult.status === 'published') {
      state.publish.lastSuccessAt = report.generatedAt;
      state.publish.lastCommit = publishResult.commit;
      delete state.publish.nextRetryAt;
      delete state.publish.lastError;
    } else if (publishResult.status === 'failed') {
      state.publish.nextRetryAt = iso(now + 5 * 60000);
      state.publish.lastError = publishResult.error?.slice(0, 1200);
    }
  }
  writeState(state);
  persistEvidenceAdjCache(new Set(commits24h.map((c) => c.sha)));
  mark('publish');
  const phaseMs = {};
  let prev = phaseT.start;
  for (const k of ['fetch', 'commits24h', 'lanes', 'freeze', 'publish']) {
    if (phaseT[k]) { phaseMs[k] = phaseT[k] - prev; prev = phaseT[k]; }
  }
  return { report, transitions, publishResult, phaseMs };
}
function sleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}
const SCAN_LOG_PATH = join(STORAGE, 'scan-rows.jsonl');
function logScanRow(row) {
  const line = JSON.stringify(row);
  try { appendFileSync(SCAN_LOG_PATH, `${line}\n`); } catch {}
  return line;
}
function runCycle() {
  try {
    const result = scanAndPublish(readState());
    console.log(logScanRow({ generatedAt: result.report.generatedAt, lanes: result.report.summary, warnings: result.report.warnings.length, transitions: result.transitions.length, publish: result.publishResult.status, publishError: result.publishResult.error ? String(result.publishResult.error).slice(0, 300) : undefined, publishAttempts: result.publishResult.attempts, freeze: result.report.freezeWindow.status, phaseMs: result.phaseMs }));
  } catch (error) {
    console.error(logScanRow({ at: iso(Date.now()), scanError: error?.message ?? String(error) }));
  } finally {
    flushImmutableCache();
  }
}
const SCAN_CHILD_TIMEOUT_MS = Number(process.env.SWARM_SCAN_TIMEOUT_MS ?? 480000);
const SCRIPT_PATH = fileURLToPath(import.meta.url);
function runCycleInChild() {
  const childArgs = [SCRIPT_PATH, ...process.argv.slice(2).filter((a) => a !== '--supervised-once'), '--once'];
  logScanRow({ at: iso(Date.now()), scanStart: true, pid: process.pid });
  try {
    const out = execFileSync(process.execPath, childArgs, {
      encoding: 'utf8',
      timeout: SCAN_CHILD_TIMEOUT_MS,
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: process.env
    });
    if (out) process.stdout.write(out);
    if (!out || !out.trim()) logScanRow({ at: iso(Date.now()), scanError: 'scan-child-silent: exited 0 with no output' });
  } catch (error) {
    if (error?.stdout) process.stdout.write(error.stdout);
    if (error?.stderr) process.stderr.write(typeof error.stderr === 'string' ? error.stderr : '');
    const kind = error?.killed || /timed out/i.test(error?.message ?? '') ? 'scan-child-timeout' : 'scan-child-exit';
    console.error(logScanRow({ at: iso(Date.now()), scanError: `${kind}: ${error?.message ?? String(error)}` }));
  }
}
async function main() {
  if (args.has('supervised-once')) { runCycleInChild(); return; }
  if (ONCE) { runCycle(); return; }
  while (true) {
    runCycleInChild();
    await sleep(INTERVAL_SECONDS * 1000);
  }
}
main().catch((error) => {
  console.error(error?.stack ?? error?.message ?? String(error));
  process.exit(1);
});
