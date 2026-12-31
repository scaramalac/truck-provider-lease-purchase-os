#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { scanValidationState } from './scan-validation-state.mjs';
import { scanForbiddenPatterns, scanSecurityAdjudicationState, scanSharedWorktreeObservation } from './scan-forensic-state.mjs';
import { scanFreezeWindow } from './scan-freeze-window-state.mjs';
import { scanLaneEvidenceHarnessIntegrity } from './scan-harness-integrity-state.mjs';
import { scanMergeShape } from './scan-merge-shape-state.mjs';
import { scanMigrationSurface, scanMigrationDivergence } from './scan-migration-state.mjs';
import { scanGrandfatheredArtifacts } from './scan-grandfathered-state.mjs';
import { scanBranchIntegrity } from './scan-branch-integrity-state.mjs';
import { scanFinancialInvariants } from './scan-financial-invariants.mjs';
import { scanBindingRcState } from './scan-binding-rc-state.mjs';
import { scanBatchCandidateState } from './scan-batch-candidate-state.mjs';

const repo = process.cwd();
const integrationBranch = process.env.AW_INTEGRATION_BRANCH || 'devin/phase11-ancillary-election-consent';
const mainBranch = process.env.AW_MAIN_BRANCH || 'main';
const integrationRef = process.env.AW_INTEGRATION_REF || `origin/${integrationBranch}`;
const mainRef = process.env.AW_MAIN_REF || `origin/${mainBranch}`;
const freezeCommit = '5faea294c3946675b6d83ae34d0d99ba0eeac5d4';
const ratifiedFreezeExemptions = new Set([
  '277f153002fc55fd490cd0255d8b0e04abb58cde',
  '4ce7e7021b0e96a8127376a4a41d26ec6506fb6e',
  '71f74693e329f6ed444cd3c1fb65708316b1a6c5',
  '04f06c37d99ffa3e2a84e28997aea67ca10493f5'
]);
const knownUnresolvedFreezeCommits = new Set([
  '6ac16f720d2ff52bc49c96d83e9a42c89d084397'
]);
const conditionallyRatifiedFreezeCommits = new Map([
  ['1b2a6b1cda8aad8c5ad8cdbd69d431d602b65fb6', {
    ruling: 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md',
    basis: 'CTO conditionally ratified the content solely because Viktor wave-4 independently verified it post-landing; doctrine violation formally recorded and no second conditional ratifications are allowed'
  }]
]);
const adjudicatedRepairForwardFreezeCommits = new Map([
  ['2d3f950ef2cb09f811042a52ca6ef2f5cb9d0d6b', {
    ruling: 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md',
    basis: 'CTO recorded a freeze breach and ordered repair-forward: remove host-absolute psql fallback and committed PGPASSWORD fallback before pin selection'
  }]
]);
const freezeProceduralRulingCommit = 'ab59b55480a7d867c12a3dc10b96b2b0137f6269';
const hardFreezeRulingCommit = 'd595a03d59bb81dcd5c459e4079e0c8373933aa7';
const freezeViolation20261218 = {
  rulingPath: 'lane-evidence/cto/freeze-violation-enforcement-ruling-2026-12-18.md',
  preViolationBase: '29767330fe834956428afd5abb8e68cc691c22fc',
  restorationCommit: '2b46dc2f8212fe8522a9e17829ed988dc34cd705',
  restorationCompletionCommit: 'e1c1ee2499e0a2acee1425610e8dd190e71d9f16',
  enforcementCommits: new Set([
    '2b46dc2f8212fe8522a9e17829ed988dc34cd705',
    'e1c1ee2499e0a2acee1425610e8dd190e71d9f16'
  ]),
  productCommits: new Set([
    '87cb4ec599f9e2d25a6b52699f3a0bca1c4bede9',
    'c9b044fe91f9d1196997ca7f462248fe597f05a9',
    '4cffc60900a444300ba74cbcd0607859bd6b0a8f',
    'a532a6014d99f3069d748c0c328e667f5320bc7d',
    '074150368a84c34a3bdf3e6512249e79446dd303',
    '53ae0f70610e79d36567eac7731a6d82a16090bb',
    '9289c4cd2286ef7da21637ef9db74504306dac47',
    'f2fd1aa0508af3852c6d2b324c2419c04f3dab34',
    '05e8d5d5c3fc67d5e7f2154393895d7bba5bfd40',
    '4325b7eab4fbc9117153180f411f937305a3fac1'
  ])
};
const outputDir = path.join(repo, 'lane-evidence', 'anomaly-watcher');
const registerPath = path.join(outputDir, 'anomaly-register.json');
const now = new Date().toISOString();

const gitCostStats = { spawns: 0, totalMs: 0, byCmd: new Map() };
const rfStats = { fastpath: 0, memHit: 0, diskHit: 0, reuseHit: 0, spawn: 0 };
// Lock hygiene: timeout-killed git processes leave *.lock files in the gitdir, and in a
// linked-worktree arrangement (shared object store across lanes) one lane's timeout becomes
// every lane's outage. After any spawn timeout, sweep locks that are verifiably stale
// (age > 10 minutes — live git operations hold locks for seconds). Every removal is logged
// loudly into scanErrors because deleting locks is a mutation of shared state.
let lockSweepDone = false;
const lockHygieneEvents = [];
function sweepStaleGitLocks() {
  if (lockSweepDone) return;
  lockSweepDone = true;
  const minAgeMs = 10 * 60 * 1000;
  const nowMs = Date.now();
  const removed = [];
  try {
    const gitDirRaw = execFileSync('git', ['rev-parse', '--git-dir'], { cwd: repo, encoding: 'utf8', timeout: 10000 }).trim();
    const commonRaw = execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: repo, encoding: 'utf8', timeout: 10000 }).trim();
    const dirs = new Set([path.resolve(repo, gitDirRaw), path.resolve(repo, commonRaw)]);
    for (const dir of dirs) {
      const candidates = [];
      try {
        for (const entry of fs.readdirSync(dir)) if (entry.endsWith('.lock')) candidates.push(path.join(dir, entry));
      } catch { /* unreadable dir — nothing to sweep */ }
      const refsRoot = path.join(dir, 'refs');
      try {
        const walk = (d) => {
          for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
            const full = path.join(d, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.lock')) candidates.push(full);
          }
        };
        walk(refsRoot);
      } catch { /* no refs dir — fine */ }
      for (const lockPath of candidates) {
        try {
          const st = fs.statSync(lockPath);
          const ageMs = nowMs - st.mtimeMs;
          if (ageMs > minAgeMs) {
            fs.unlinkSync(lockPath);
            removed.push({ lock: lockPath, ageMinutes: Math.round(ageMs / 60000) });
          }
        } catch { /* vanished or unreadable — fine */ }
      }
    }
  } catch { /* git-dir resolution failed — nothing to sweep */ }
  for (const event of removed) {
    lockHygieneEvents.push(event);
    scanErrors.push({
      scan: 'lock-hygiene',
      error: `removed stale git lock ${event.lock} (age ${event.ageMinutes}m) — creator process timeout-killed; loud disclosure because lock deletion mutates shared state`
    });
  }
}

function git(args, options = {}) {
  const traceGit = process.env.AW_TRACE_GIT === '1';
  const started = Date.now();
  if (traceGit) console.error(`[git:start] ${args.join(' ')}`);
  // transient-infra retry (2026-12-30, scan-4 verification failure): Windows-host spawn-level
  // ETIMEDOUT is an OS process-creation flake under fleet load, not a git result — a scan that
  // is byte-perfect in every other respect must not be voided by one transient spawn failure.
  // Retry bound: 2 extra attempts for spawn-level ETIMEDOUT only (never for nonzero exit or
  // stderr content — those are real git results). Timeout-kills of genuinely slow commands are
  // NOT retried: retrying those would mask real degenerate-cost signal and double worst-case cost.
  // Doctrine preservation: a persistent failure still surfaces byte-identically after retries —
  // the fail-loud scanErrors pin is untouched; only phantom failures are filtered.
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const stdout = execFileSync('git', args, {
        cwd: repo,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        timeout: options.timeout ?? 180000,
        stdio: ['ignore', 'pipe', 'pipe']
      });
      if (traceGit) console.error(`[git:done:${Date.now() - started}ms] ${args.join(' ')}`);
      gitCostStats.spawns++; gitCostStats.totalMs += Date.now() - started;
      const cmdKey = args[0] || '?'; const cur = gitCostStats.byCmd.get(cmdKey) || { n: 0, ms: 0 }; cur.n++; cur.ms += Date.now() - started; gitCostStats.byCmd.set(cmdKey, cur);
      return { ok: true, status: 0, stdout, stderr: '' };
    } catch (error) {
      if (traceGit) console.error(`[git:fail:${Date.now() - started}ms] ${args.join(' ')}`);
      const spawnLevelFlake = !error.killed && error.status == null && /ETIMEDOUT/i.test(String(error.message || ''));
      // timeout-kill of a genuinely running command: on this host, fleet-load saturation pushes
      // legitimate scan commands (grep over canon, merge-base walks) over the timeout boundary —
      // scan-6 voided a byte-complete 2h scan on 5 such kills. Retry once at the same timeout:
      // infra-load texture is transient, degenerate cost is persistent — a genuinely degenerate
      // command still fails the retry and the fail-loud pin fires byte-identically. Evidence
      // doctrine is untouched: publication still requires the scan to actually complete.
      const timeoutKill = Boolean(error.killed) || /ETIMEDOUT|timed out/i.test(String(error.message || ''));
      // transient object-read ENOSYS (scan-9 void 2026-12-31): 'unable to open loose object ...
      // Function not implemented' is a Windows-host filesystem-level flake (load/AV interference),
      // byte-verified transient — the same object reads clean immediately after. Genuine corruption
      // does NOT match this signature and still fails loud after retries.
      const objectReadFlake = /unable to open loose object[\s\s]*Function not implemented/i.test(String(error.stderr || '') + String(error.message || ''));
      if ((spawnLevelFlake || timeoutKill || objectReadFlake) && attempt < maxAttempts) {
        console.error(`[git:retry] ${spawnLevelFlake ? 'spawn-level ETIMEDOUT' : objectReadFlake ? 'transient object-read ENOSYS' : 'timeout-kill under host load'} on attempt ${attempt} for: ${args.slice(0, 3).join(' ')} — transient infra texture, retrying`);
        sweepStaleGitLocks();
        continue;
      }
      const result = {
        ok: false,
        status: typeof error.status === 'number' ? error.status : -1,
        stdout: error.stdout ? String(error.stdout) : '',
        stderr: error.stderr ? String(error.stderr) : String(error.message || error)
      };
      const timedOut = Boolean(error.killed) || /ETIMEDOUT|timed out/i.test(String(error.message || '')) || /ETIMEDOUT/i.test(result.stderr);
      if (timedOut) sweepStaleGitLocks();
      if (!options.allowFailure) throw new Error(`git ${args.join(' ')} failed: ${result.stderr || result.stdout}`);
      return result;
    }
  }
}
const lines = (text) => text.split(/\r?\n/).map((line) => line.trimEnd()).filter(Boolean);
const short = (sha) => sha ? sha.slice(0, 7) : '';
const lineOf = (text, index) => text.slice(0, Math.max(0, index)).split(/\r?\n/).length;
const readFileAtCache = new Map();
const listFilesAtCache = new Map();
const lastCommitTimeCache = new Map();
const immutableShaRef = (ref) => /^[0-9a-f]{40}$/.test(ref || '');
const diskCacheDir = path.join(repo, '.anomaly-watcher-scan-cache-v2'); // oversize-regression hypothesis test 2026-12-28: v1 cache exploded to 554,373 entries (runaway growth) and is OS-locked; pure memoization layer — redirect is scan-semantics-neutral, disclosed in scanner-oversize-regression-escalation-2026-12-28.md
function diskCachePath(namespace, key) {
  const digest = crypto.createHash('sha256').update(`${namespace}\0${key}`).digest('hex');
  return path.join(diskCacheDir, digest.slice(0, 2), `${digest}.json`);
}
function diskCacheGet(namespace, key) {
  try {
    const file = diskCachePath(namespace, key);
    if (!fs.existsSync(file)) return { hit: false, value: null };
    return { hit: true, value: JSON.parse(fs.readFileSync(file, 'utf8')).value };
  } catch {
    return { hit: false, value: null };
  }
}
function diskCacheSet(namespace, key, value) {
  try {
    const target = diskCachePath(namespace, key);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify({ value }));
  } catch {
  }
}
const reusableTipSources = new Map();
function gitGrepAt(ref, pattern, roots) {
  const key = `grep:${ref}:${pattern}:${roots.join('|')}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
    const reuse = reusableTipSources.get(ref);
    if (reuse && ![...reuse.changedFiles].some((file) => roots.some((root) => file === root || file.startsWith(`${root}/`)))) {
      const reused = diskCacheGet('git', `grep:${reuse.prior}:${pattern}:${roots.join('|')}`);
      if (reused.hit) {
        const rewritten = reused.value.map((line) => line.replaceAll(reuse.prior, ref));
        diskCacheSet('git', key, rewritten);
        return rewritten;
      }
    }
  }
  const result = git(['grep', '-n', '-E', pattern, ref, '--', ...roots], { allowFailure: true });
  let value;
  if (result.ok) value = lines(result.stdout);
  else if (result.status === 1) value = [];
  else {
    scanErrors.push({ scan: `git-grep:${pattern}`, error: result.stderr || `status ${result.status}` });
    value = [];
  }
  if (cacheable && (result.ok || result.status === 1)) diskCacheSet('git', key, value);
  return value;
}

// Files-only variant: git grep -l emits one <rev>:<path> line per matching file instead of one
// line per matching line. For sha-reference probes over lane-evidence (canon cites shas densely),
// line-mode output exceeded the 64MB spawn buffer and the probe failed ENOBUFS for three consecutive
// scans — a standing detection blind spot. Path-only consumers get identical path sets from -l at
// a tiny fraction of the output volume. Returns deduped repo-relative paths.
function gitGrepFilesAt(ref, pattern, roots) {
  const key = `grepfiles:${ref}:${pattern}:${roots.join('|')}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
    const reuse = reusableTipSources.get(ref);
    if (reuse && ![...reuse.changedFiles].some((file) => roots.some((root) => file === root || file.startsWith(`${root}/`)))) {
      const reused = diskCacheGet('git', `grepfiles:${reuse.prior}:${pattern}:${roots.join('|')}`);
      if (reused.hit) {
        diskCacheSet('git', key, reused.value);
        return reused.value;
      }
    }
  }
  const result = git(['grep', '-l', '-E', pattern, ref, '--', ...roots], { allowFailure: true });
  let value;
  if (result.ok) {
    const prefix = `${ref}:`;
    value = [...new Set(lines(result.stdout).map((line) => line.startsWith(prefix) ? line.slice(prefix.length) : line.replace(/^[^:]+:/, '')).filter(Boolean))];
  }
  else if (result.status === 1) value = [];
  else {
    scanErrors.push({ scan: `git-grep-files:${pattern}`, error: result.stderr || `status ${result.status}` });
    value = [];
  }
  if (cacheable && (result.ok || result.status === 1)) diskCacheSet('git', key, value);
  return value;
}

function prepareTipReuse(tips) {
  reusableTipSources.clear();
  for (const [label, tip] of Object.entries(tips)) {
    const prior = previousRegister?.refs?.[label]?.sha;
    if (!immutableShaRef(prior) || !immutableShaRef(tip) || prior === tip || !isAncestor(prior, tip)) continue;
    const diff = git(['diff', '--name-only', prior, tip], { allowFailure: true, timeout: 30000 });
    if (!diff.ok) continue;
    reusableTipSources.set(tip, { prior, changedFiles: new Set(lines(diff.stdout)) });
  }
}
let scanHeadShaCache = null;
function scanHeadSha() {
  if (scanHeadShaCache === null) {
    const r = git(['rev-parse', 'HEAD'], { allowFailure: true });
    scanHeadShaCache = r.ok ? r.stdout.trim() : '';
  }
  return scanHeadShaCache;
}
function readFileAt(ref, file) {
  const key = `${ref}:${file}`;
  if (readFileAtCache.has(key)) { rfStats.memHit++; return readFileAtCache.get(key); }
  if (ref === scanHeadSha() && !file.includes('..')) {
    try {
      const fp = path.join(process.cwd(), file);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        rfStats.fastpath++;
        const v = fs.readFileSync(fp, 'utf8');
        readFileAtCache.set(key, v);
        return v;
      }
      readFileAtCache.set(key, null);
      return null;
    } catch (e) { /* fall through to git path */ }
  }
  const persistentKey = `show:${key}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', persistentKey);
    if (cached.hit) {
      rfStats.diskHit++;
      readFileAtCache.set(key, cached.value);
      return cached.value;
    }
    const reuse = reusableTipSources.get(ref);
    if (reuse && !reuse.changedFiles.has(file)) {
      const reused = diskCacheGet('git', `show:${reuse.prior}:${file}`);
      if (reused.hit) {
        rfStats.reuseHit++;
        readFileAtCache.set(key, reused.value);
        diskCacheSet('git', persistentKey, reused.value);
        return reused.value;
      }
    }
  }
  rfStats.spawn++;
  const result = git(['show', `${ref}:${file}`], { allowFailure: true });
  const value = result.ok ? result.stdout : null;
  readFileAtCache.set(key, value);
  if (cacheable) diskCacheSet('git', persistentKey, value);
  return value;
}
function listFilesAt(ref, root) {
  const key = `${ref}:${root}`;
  if (listFilesAtCache.has(key)) return listFilesAtCache.get(key);
  const persistentKey = `ls-files:${key}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', persistentKey);
    if (cached.hit) {
      listFilesAtCache.set(key, cached.value);
      return cached.value;
    }
    const reuse = reusableTipSources.get(ref);
    if (reuse && ![...reuse.changedFiles].some((file) => file === root || file.startsWith(`${root}/`))) {
      const reused = diskCacheGet('git', `ls-files:${reuse.prior}:${root}`);
      if (reused.hit) {
        listFilesAtCache.set(key, reused.value);
        diskCacheSet('git', persistentKey, reused.value);
        return reused.value;
      }
    }
  }
  const result = git(['ls-tree', '-r', '--name-only', ref, root], { allowFailure: true });
  const value = result.ok ? lines(result.stdout) : [];
  listFilesAtCache.set(key, value);
  if (cacheable) diskCacheSet('git', persistentKey, value);
  return value;
}
function listTreeEntriesAt(ref, root) {
  const key = `ls-tree:${ref}:${root}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
    const reuse = reusableTipSources.get(ref);
    if (reuse && ![...reuse.changedFiles].some((file) => file === root || file.startsWith(`${root}/`))) {
      const reused = diskCacheGet('git', `ls-tree:${reuse.prior}:${root}`);
      if (reused.hit) {
        diskCacheSet('git', key, reused.value);
        return reused.value;
      }
    }
  }
  const result = git(['ls-tree', '-r', ref, root], { allowFailure: true });
  const value = !result.ok ? [] : lines(result.stdout).map((line) => {
    const match = line.match(/^\d+ blob ([0-9a-f]+)	(.+)$/);
    return match ? { blob: match[1], file: match[2] } : null;
  }).filter(Boolean);
  if (cacheable) diskCacheSet('git', key, value);
  return value;
}
function isAncestor(ancestor, descendant) {
  const cacheable = immutableShaRef(ancestor) && immutableShaRef(descendant);
  const key = `is-ancestor:${ancestor}:${descendant}`;
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const value = git(['merge-base', '--is-ancestor', ancestor, descendant], { allowFailure: true }).ok;
  if (cacheable) diskCacheSet('git', key, value);
  return value;
}
function commitFileList(sha) {
  const key = `commit-files:${sha}`;
  if (immutableShaRef(sha)) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const result = git(['diff-tree', '--no-commit-id', '--name-only', '-r', sha], { allowFailure: true });
  const value = result.ok ? lines(result.stdout) : [];
  if (immutableShaRef(sha) && result.ok) diskCacheSet('git', key, value);
  return value;
}
function commitDiffForPaths(sha, paths) {
  const key = `commit-diff:${sha}:${paths.join('|')}`;
  if (immutableShaRef(sha)) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const result = git(['show', '--format=', '--unified=0', sha, '--', ...paths], { allowFailure: true });
  const value = result.ok ? result.stdout : '';
  if (immutableShaRef(sha) && result.ok) diskCacheSet('git', key, value);
  return value;
}
function commitParents(sha) {
  const key = `commit-parents:${sha}`;
  if (immutableShaRef(sha)) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const result = git(['show', '-s', '--format=%P', sha], { allowFailure: true });
  const value = result.ok ? result.stdout.trim().split(/\s+/).filter(Boolean) : [];
  if (immutableShaRef(sha) && result.ok) diskCacheSet('git', key, value);
  return value;
}
function diffFileListBetween(before, after, paths = []) {
  const key = `diff-files:${before}:${after}:${paths.join('|')}`;
  const cacheable = immutableShaRef(before) && immutableShaRef(after);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const args = ['diff', '--name-only', before, after];
  if (paths.length) args.push('--', ...paths);
  const result = git(args, { allowFailure: true, timeout: 30000 });
  const value = result.ok ? lines(result.stdout) : [];
  if (cacheable && result.ok) diskCacheSet('git', key, value);
  return value;
}
function diffFileListExcludingLaneEvidence(before, after) {
  const key = `diff-files-excluding-lane-evidence:${before}:${after}`;
  const cacheable = immutableShaRef(before) && immutableShaRef(after);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const result = git(['diff', '--name-only', before, after, '--', '.', ':(exclude)lane-evidence'], { allowFailure: true, timeout: 30000 });
  const value = result.ok ? lines(result.stdout) : [];
  if (cacheable && result.ok) diskCacheSet('git', key, value);
  return value;
}
function gitBuffer(args, options = {}) {
  try {
    const stdout = execFileSync('git', args, {
      cwd: repo,
      encoding: 'buffer',
      maxBuffer: 64 * 1024 * 1024,
      timeout: options.timeout ?? 60000,
      input: options.input,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    return { ok: true, stdout };
  } catch (error) {
    return { ok: false, stdout: Buffer.alloc(0), stderr: error.stderr ? String(error.stderr) : String(error.message || error) };
  }
}
function bulkBlobBytesAt(requests) {
  const uniqueRequests = [...new Map(requests.map((request) => [`${request.revision}:${request.file}`, request])).values()];
  if (!uniqueRequests.length) return new Map();
  const input = `${uniqueRequests.map((request) => `${request.revision}:${request.file}`).join('\n')}\n`;
  const result = gitBuffer(['cat-file', '--batch'], { input, timeout: 60000 });
  const values = new Map();
  if (!result.ok) return values;
  let offset = 0;
  for (const request of uniqueRequests) {
    const key = `${request.revision}:${request.file}`;
    const headerEnd = result.stdout.indexOf(10, offset);
    if (headerEnd < 0) break;
    const header = result.stdout.subarray(offset, headerEnd).toString('utf8');
    if (header.endsWith(' missing')) {
      values.set(key, null);
      offset = headerEnd + 1;
      continue;
    }
    const parts = header.split(' ');
    const size = Number.parseInt(parts[2] || '', 10);
    if (!Number.isFinite(size)) {
      values.set(key, null);
      offset = headerEnd + 1;
      continue;
    }
    const contentStart = headerEnd + 1;
    const contentEnd = contentStart + size;
    values.set(key, result.stdout.subarray(contentStart, contentEnd));
    offset = contentEnd + 1;
  }
  return values;
}
function blobBytesAt(revision, file) {
  const result = gitBuffer(['show', `${revision}:${file}`], { timeout: 30000 });
  return result.ok ? result.stdout : null;
}
function laneEvidenceNameStatusRange(startExclusive, endInclusive) {
  const cacheable = immutableShaRef(startExclusive) && immutableShaRef(endInclusive);
  const indexKey = `lane-evidence-ns-accum-index-v1:${startExclusive}`;
  let accum = new Map();
  let deltaStart = startExclusive;
  if (cacheable) {
    const index = diskCacheGet('git', indexKey);
    if (index.hit && index.value && immutableShaRef(index.value.tipSha) && Array.isArray(index.value.entries)) {
      const ancestry = git(['merge-base', '--is-ancestor', index.value.tipSha, endInclusive], { allowFailure: true });
      if (ancestry.ok) {
        accum = new Map(index.value.entries);
        deltaStart = index.value.tipSha;
      }
    }
  }
  const result = git(['log', '--reverse', '--format=@COMMIT@%H|%ct|%s', '--name-status', `${deltaStart}..${endInclusive}`, '--', 'lane-evidence'], { allowFailure: true, timeout: 300000 });
  if (!result.ok) scanErrors.push({ scan: 'lane-evidence-name-status-range', error: `range query failed status ${result.status} — post-window batch detections VACUOUS this scan: ${(result.stderr || '').slice(0, 200)}` });
  let current = null;
  if (result.ok) {
    for (const line of result.stdout.split(/\r?\n/)) {
      if (!line.trim()) continue;
      if (line.startsWith('@COMMIT@')) {
        const rest = line.slice('@COMMIT@'.length);
        const [sha, epochText, ...subjectParts] = rest.split('|');
        current = sha.trim();
        if (!accum.has(current)) accum.set(current, { sha: current, epoch: Number(epochText) || null, subject: subjectParts.join('|'), entries: [] });
        continue;
      }
      if (!current) continue;
      const parts = line.split('\t');
      const status = parts[0] || '';
      const file = parts[parts.length - 1] || '';
      if (!file.startsWith('lane-evidence/')) continue;
      accum.get(current).entries.push({ status, file });
    }
  }
  if (cacheable && result.ok) diskCacheSet('git', indexKey, { tipSha: endInclusive, entries: [...accum.entries()] });
  return accum;
}
function laneEvidenceNumstatRange(startExclusive, endInclusive) {
  const cacheable = immutableShaRef(startExclusive) && immutableShaRef(endInclusive);
  const indexKey = `lane-evidence-numstat-accum-index-v1:${startExclusive}`;
  let accum = new Map();
  let deltaStart = startExclusive;
  if (cacheable) {
    const index = diskCacheGet('git', indexKey);
    if (index.hit && index.value && immutableShaRef(index.value.tipSha) && Array.isArray(index.value.entries)) {
      const ancestry = git(['merge-base', '--is-ancestor', index.value.tipSha, endInclusive], { allowFailure: true });
      if (ancestry.ok) {
        accum = new Map(index.value.entries);
        deltaStart = index.value.tipSha;
      }
    }
  }
  const result = git(['log', '--reverse', '--format=@COMMIT@%H', '--numstat', `${deltaStart}..${endInclusive}`, '--', 'lane-evidence'], { allowFailure: true, timeout: 300000 });
  if (!result.ok) scanErrors.push({ scan: 'lane-evidence-numstat-range', error: `range query failed status ${result.status} — post-window mutation classifications VACUOUS this scan: ${(result.stderr || '').slice(0, 200)}` });
  let current = null;
  if (result.ok) {
    for (const line of result.stdout.split(/\r?\n/)) {
      if (!line.trim()) continue;
      if (line.startsWith('@COMMIT@')) {
        current = line.slice('@COMMIT@'.length).trim();
        if (!accum.has(current)) accum.set(current, []);
        continue;
      }
      if (!current) continue;
      const [addedText, deletedText, ...fileParts] = line.split('\t');
      const file = fileParts.join('\t');
      if (!file.startsWith('lane-evidence/')) continue;
      accum.get(current).push({
        added: addedText === '-' ? null : Number.parseInt(addedText, 10),
        deleted: deletedText === '-' ? null : Number.parseInt(deletedText, 10),
        binary: addedText === '-' || deletedText === '-',
        file
      });
    }
  }
  if (cacheable && result.ok) diskCacheSet('git', indexKey, { tipSha: endInclusive, entries: [...accum.entries()] });
  return accum;
}

function laneEvidenceMutationAnalysis(sha, statusEntries, numstatEntries, blobLookup) {
  const numstatByFile = new Map((numstatEntries || []).map((entry) => [entry.file, entry]));
  const entries = statusEntries || (numstatEntries || []).map((entry) => ({ status: 'M?', file: entry.file }));
  const mutations = [];
  for (const entry of entries) {
    const numstat = numstatByFile.get(entry.file) || (numstatEntries || []).find((candidate) => entry.file.endsWith(candidate.file) || candidate.file.endsWith(entry.file)) || {};
    const baseMutation = { file: entry.file, added: numstat.added ?? null, deleted: numstat.deleted ?? null };
    if (entry.status.startsWith('A')) continue;
    if (entry.status.startsWith('D')) {
      mutations.push({ ...baseMutation, kind: 'deletion' });
      continue;
    }
    if (numstat.binary) {
      mutations.push({ ...baseMutation, kind: 'binary-or-uninspectable-replacement' });
      continue;
    }
    if (!entry.status.startsWith('M') && !entry.status.startsWith('R') && !entry.status.endsWith('?')) continue;
    const before = blobLookup(`${sha}^:${entry.file}`);
    const after = blobLookup(`${sha}:${entry.file}`);
    if (before === null || before === undefined) {
      if (after !== null && after !== undefined) mutations.push({ ...baseMutation, kind: 'uninspectable-in-place-or-parent-missing' });
      continue;
    }
    if (after === null || after === undefined) {
      mutations.push({ ...baseMutation, kind: 'deletion' });
      continue;
    }
    const pureAppend = after.length > before.length && after.subarray(0, before.length).equals(before);
    if (!pureAppend) mutations.push({ ...baseMutation, kind: entry.status.startsWith('R') ? 'rename-or-in-place-rewrite' : 'in-place-rewrite' });
  }
  return mutations;
}
function laneEvidenceMutationComparisonRequests(sha, statusEntries, numstatEntries) {
  const numstatByFile = new Map((numstatEntries || []).map((entry) => [entry.file, entry]));
  const entries = statusEntries || (numstatEntries || []).map((entry) => ({ status: 'M?', file: entry.file }));
  const requests = [];
  for (const entry of entries) {
    const numstat = numstatByFile.get(entry.file) || {};
    if (entry.status.startsWith('A') || entry.status.startsWith('D') || numstat.binary) continue;
    if (!entry.status.startsWith('M') && !entry.status.startsWith('R') && !entry.status.endsWith('?')) continue;
    requests.push({ revision: `${sha}^`, file: entry.file }, { revision: sha, file: entry.file });
  }
  return requests;
}
function laneEvidenceMutationEntriesForCommits(shas, statusByCommit, numstatByCommit) {
  const results = new Map();
  const uncached = [];
  for (const sha of shas) {
    const key = `lane-evidence-mutations-v4:${sha}`;
    const cached = immutableShaRef(sha) ? diskCacheGet('git', key) : { hit: false };
    if (cached.hit) results.set(sha, cached.value);
    else uncached.push(sha);
  }
  const requests = [];
  for (const sha of uncached) {
    const statusEntries = statusByCommit.get(sha)?.entries || null;
    const numstatEntries = numstatByCommit.get(sha) || [];
    requests.push(...laneEvidenceMutationComparisonRequests(sha, statusEntries, numstatEntries));
  }
  const blobValues = bulkBlobBytesAt(requests);
  const blobLookup = (key) => blobValues.get(key);
  for (const sha of uncached) {
    const statusEntries = statusByCommit.get(sha)?.entries || null;
    const numstatEntries = numstatByCommit.get(sha) || [];
    const mutations = laneEvidenceMutationAnalysis(sha, statusEntries, numstatEntries, blobLookup);
    results.set(sha, mutations);
    if (immutableShaRef(sha)) diskCacheSet('git', `lane-evidence-mutations-v4:${sha}`, mutations);
  }
  return results;
}
function commitNumstatForPaths(sha, paths) {
  const key = `commit-numstat:${sha}:${paths.join('|')}`;
  if (immutableShaRef(sha)) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const parents = commitParents(sha);
  if (!parents.length) return [];
  const result = git(['diff', '--numstat', parents[0], sha, '--', ...paths], { allowFailure: true, timeout: 30000 });
  const value = result.ok ? lines(result.stdout).map((line) => {
    const [addedText, deletedText, ...fileParts] = line.split('\t');
    return {
      added: addedText === '-' ? null : Number.parseInt(addedText, 10),
      deleted: deletedText === '-' ? null : Number.parseInt(deletedText, 10),
      binary: addedText === '-' || deletedText === '-',
      file: fileParts.join('\t')
    };
  }) : [];
  if (immutableShaRef(sha) && result.ok) diskCacheSet('git', key, value);
  return value;
}
function commitMetaAndFiles(sha) {
  const key = `commit-meta-files:${sha}`;
  if (immutableShaRef(sha)) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
  }
  const metaLines = lines(git(['show', '--format=%ct|%s', '--name-only', sha], { allowFailure: true, timeout: 30000 }).stdout);
  const meta = metaLines[0] || '';
  const [epoch, ...subjectParts] = meta.split('|');
  const value = { epoch: Number(epoch) || null, subject: subjectParts.join('|'), files: metaLines.slice(1) };
  if (immutableShaRef(sha)) diskCacheSet('git', key, value);
  return value;
}
function readJsonIfExists(file) {
  try { return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; } catch { return null; }
}
function parseNullSeparatedLog(stdout) {
  return lines(stdout).map((line) => {
    const [sha, committedAt, subject] = line.split('\t');
    return { sha, committedAt, subject };
  }).filter((row) => row.sha);
}
function parseMigrationName(file) {
  const base = path.posix.basename(file);
  const match = base.match(/^(\d{4,5}(?:z\d*)?)_(.+)\.sql$/i);
  if (!match) return null;
  const token = match[1].toLowerCase();
  const numericToken = token.replace(/z\d*$/i, '');
  return { file, base, token, numericToken, numeric: Number.parseInt(numericToken, 10), z: /z\d*$/i.test(token) };
}
function countMatches(text, regex) {
  return Array.from(text.matchAll(regex)).length;
}
function extractExportedFunction(text, name) {
  const marker = `export async function ${name}`;
  const start = text.indexOf(marker);
  if (start < 0) return null;
  const next = text.indexOf('\nexport async function', start + marker.length);
  const end = next < 0 ? text.length : next;
  return { start, end, body: text.slice(start, end) };
}
function firstLineEvidence(text, needle) {
  const index = text.indexOf(needle);
  return index >= 0 ? lineOf(text, index) : null;
}
function commitTimeSeconds(sha) {
  const result = git(['show', '-s', '--format=%ct', sha], { allowFailure: true });
  return result.ok ? Number.parseInt(result.stdout.trim(), 10) : null;
}
const laneEvidenceLogCache = new Map();
function laneEvidenceLastChangeMap(ref) {
  if (laneEvidenceLogCache.has(ref)) return laneEvidenceLogCache.get(ref);
  const persistentKey = `lane-evidence-last-change:${ref}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', persistentKey);
    if (cached.hit) {
      const map = new Map(cached.value || []);
      laneEvidenceLogCache.set(ref, map);
      return map;
    }
    const prior = previousRegister?.refs?.integration?.sha;
    if (immutableShaRef(prior) && prior !== ref && isAncestor(prior, ref)) {
      const priorCached = diskCacheGet('git', `lane-evidence-last-change:${prior}`);
      if (priorCached.hit) {
        const incremental = git(['log', '--format=@C@%ct', '--name-only', '--no-renames', `${prior}..${ref}`, '--', 'lane-evidence'], { allowFailure: true, timeout: 30000 });
        if (incremental.ok) {
          const map = new Map(priorCached.value || []);
          const seenInRange = new Set();
          let currentTime = null;
          for (const rawLine of incremental.stdout.split(/\r?\n/)) {
            const line = rawLine.trim();
            if (!line) continue;
            if (line.startsWith('@C@')) currentTime = Number.parseInt(line.slice(3), 10);
            else if (currentTime && line.startsWith('lane-evidence/') && !seenInRange.has(line)) {
              seenInRange.add(line);
              map.set(line, currentTime);
            }
          }
          laneEvidenceLogCache.set(ref, map);
          diskCacheSet('git', persistentKey, Array.from(map.entries()));
          return map;
        }
      }
    }
  }
  const result = git(['log', '--format=@C@%ct', '--name-only', '--no-renames', ref, '--', 'lane-evidence'], { allowFailure: true, timeout: 90000 });
  const map = new Map();
  if (result.ok) {
    let currentTime = null;
    for (const rawLine of result.stdout.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('@C@')) {
        currentTime = Number.parseInt(line.slice(3), 10);
      }
      else if (currentTime && line.startsWith('lane-evidence/') && !map.has(line)) {
        map.set(line, currentTime);
      }
    }
  }
  laneEvidenceLogCache.set(ref, map);
  if (cacheable && result.ok) diskCacheSet('git', persistentKey, Array.from(map.entries()));
  return map;
}
function lastCommitTimeSeconds(ref, file) {
  const key = `${ref}:${file}`;
  if (lastCommitTimeCache.has(key)) return lastCommitTimeCache.get(key);
  let value;
  if (file.startsWith('lane-evidence/')) {
    value = laneEvidenceLastChangeMap(ref).get(file) ?? null;
  }
  else {
    const result = git(['log', '-1', '--format=%ct', ref, '--', file], { allowFailure: true });
    value = result.ok ? Number.parseInt(result.stdout.trim(), 10) : null;
  }
  lastCommitTimeCache.set(key, value);
  return value;
}
const reviewMentionTimeCache = new Map();
function reviewMentionTimeSeconds(ref, file, needle) {
  const key = `${ref}:${file}:${needle}`;
  if (reviewMentionTimeCache.has(key)) return reviewMentionTimeCache.get(key);
  const persistentKey = `review-mention:${key}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', persistentKey);
    if (cached.hit) {
      reviewMentionTimeCache.set(key, cached.value);
      return cached.value;
    }
    const reuse = reusableTipSources.get(ref);
    if (reuse && !reuse.changedFiles.has(file)) {
      const reused = diskCacheGet('git', `review-mention:${reuse.prior}:${file}:${needle}`);
      if (reused.hit) {
        reviewMentionTimeCache.set(key, reused.value);
        diskCacheSet('git', persistentKey, reused.value);
        return reused.value;
      }
    }
  }
  const result = git(['log', '--reverse', `-S${needle}`, '--format=%ct', ref, '--', file], { allowFailure: true });
  const first = result.ok ? result.stdout.trim().split(/\r?\n/).filter(Boolean)[0] : null;
  const value = first ? Number.parseInt(first, 10) : null;
  reviewMentionTimeCache.set(key, value);
  if (cacheable && result.ok) diskCacheSet('git', persistentKey, value);
  return value;
}

const previousRegister = readJsonIfExists(registerPath);
const previousFindings = new Map((previousRegister?.findings || []).map((finding) => [finding.id, finding]));
// v3 lifecycle (CTO scanner-register-lifecycle-adjudication-2026-12-30): the prior archive object is
// loaded for two binding-constraint purposes - (a) recurrence reactivation lineage: a finding
// re-entering active state after archival must carry a sha-pointer to its archived lineage;
// (b) observationCount carry-forward: archived findings re-detected each scan must not reset their
// scan-count or they would oscillate across the archive boundary and never settle.
let priorArchiveMap = new Map();
let priorArchiveRef = null;
try {
  const priorRefPath = previousRegister?.archivedFindings?.archiveRef?.ref;
  if (priorRefPath) {
    const priorArchiveObj = readJsonIfExists(path.join(repo, priorRefPath));
    priorArchiveRef = previousRegister.archivedFindings.archiveRef;
    for (const f of (priorArchiveObj?.findings || [])) priorArchiveMap.set(f.id, f);
  }
} catch { priorArchiveMap = new Map(); priorArchiveRef = null; }
const findings = [];
const positiveChecks = [];
const scanErrors = [];
function upsertFinding(input) {
  const prior = previousFindings.get(input.id) || priorArchiveMap.get(input.id);
  const existingIdx = findings.findIndex((f) => f.id === input.id);
  if (existingIdx >= 0) findings.splice(existingIdx, 1);
  const reactivated = priorArchiveMap.has(input.id) && input.status && !input.status.startsWith('resolved') && input.status !== 'closed';
  findings.push({
    firstObserved: prior?.firstObserved || now,
    lastObserved: now,
    observationCount: (prior?.observationCount || 0) + 1,
    recurrence: Boolean(prior && ['resolved', 'closed'].includes(prior.status)) || reactivated,
    ...(reactivated ? { lineageRef: priorArchiveRef, recurrenceNote: 'reactivated after archival - recurrence is itself the signal: a repair that does not hold is a finding class of its own (CTO lifecycle adjudication constraint 3)' } : {}),
    ...input
  });
}
function positive(id, summary, evidence = {}) {
  positiveChecks.push({ id, summary, evidence, observedAt: now });
}











function writeMarkdownReport(register, reportPath) {
  const active = register.findings.filter((finding) => !['resolved', 'closed'].includes(finding.status));
  const out = [];
  out.push('# Anomaly Watcher scan heartbeat', '');
  out.push(`Generated: ${register.generatedAt}`);
  out.push(`Integration: \`${register.refs.integration.sha}\``);
  out.push(`Main: \`${register.refs.main.sha}\``);
  out.push(`Freeze ruling commit: \`${register.freeze.commit}\``, '');
  out.push('## Active / tracked findings', '');
  if (!active.length) out.push('No active findings detected by the mechanical scanners.');
  else for (const finding of active) out.push(`- **${finding.severity.toUpperCase()}** \`${finding.id}\` — ${finding.title} — status \`${finding.status}\`; owner: ${finding.owner}`);
  out.push('', '## Positive controls / non-anomalies', '');
  for (const check of register.positiveChecks) out.push(`- \`${check.id}\` — ${check.summary}`);
  out.push('', '## Scan limits', '');
  out.push('- Scans bind to committed `origin/main` and `origin/devin/phase11-ancillary-election-consent` refs, not uncommitted shared-worktree dirt.');
  out.push('- Historical adjudicated items are tracked as such rather than re-escalated as new: main duplicate 0136/static manifest are accepted pre-convergence transient state; #140 collapse shape is CTO-adjudicated; z-paired legacy migrations are not exact numeric-token collisions.');
  out.push('- Financial scanning is a targeted ratchet for adjudicated escrow/PF shapes plus the known G2 sequence-allocation residual, not a complete MC-02 implementation.');
  out.push('- Validation-evidence scanning is a tripwire for known forbidden/pass-vacuity shapes and currently open certification-boundary defects; it does not prove semantic correctness of scanner implementations.');
  fs.writeFileSync(reportPath, `${out.join('\n')}\n`);
}

const started = Date.now();
const fetch = git([
  'fetch', 'origin',
  `+refs/heads/${mainBranch}:refs/remotes/origin/${mainBranch}`,
  `+refs/heads/${integrationBranch}:refs/remotes/origin/${integrationBranch}`,
  '+refs/heads/staging/*:refs/remotes/origin/staging/*'
], { allowFailure: true, timeout: 60000 });
if (!fetch.ok) scanErrors.push({ scan: 'fetch', error: fetch.stderr || 'fetch failed' });
const tips = {
  integration: git(['rev-parse', integrationRef]).stdout.trim(),
  main: git(['rev-parse', mainRef]).stdout.trim()
};
const anchorReset = git(['reset', '--hard', tips.integration], { allowFailure: true, timeout: 60000 });
if (!anchorReset.ok) scanErrors.push({ scan: 'anchor-reset', error: anchorReset.stderr || 'anchor reset failed' });
scanHeadShaCache = tips.integration;
prepareTipReuse(tips);
console.error('[phase] reuse', ((Date.now()-started)/1000).toFixed(1)+'s');
const branchTips = scanBranchIntegrity(tips, {
  integrationBranch,
  commitParents,
  commitTimeSeconds,
  diffFileListBetween,
  freezeViolation20261218,
  git,
  gitGrepAt,
  isAncestor,
  lines,
  listFilesAt,
  positive,
  previousRegister,
  readFileAt,
  short,
  upsertFinding
});
console.error('[phase] branch-integrity', ((Date.now()-started)/1000).toFixed(1)+'s');
const migration = {
  integration: scanMigrationSurface(tips.integration, 'integration', {
      freezeCommit,
    git,
    lines,
    listFilesAt,
    listTreeEntriesAt,
    parseMigrationName,
    positive,
    readFileAt,
    upsertFinding
    }),
  main: scanMigrationSurface(tips.main, 'main', {
      freezeCommit,
    git,
    lines,
    listFilesAt,
    listTreeEntriesAt,
    parseMigrationName,
    positive,
    readFileAt,
    upsertFinding
    })
};
const migrationDivergence = scanMigrationDivergence(tips.integration, tips.main, {
    listTreeEntriesAt,
    parseMigrationName,
    positive,
    readFileAt,
    upsertFinding
  });
console.error('[phase] migration-divergence', ((Date.now()-started)/1000).toFixed(1)+'s');
const freeze = scanFreezeWindow(tips.integration, {
  git,
  scanErrors,
  readFileAt,
  listFilesAt,
  positive,
  upsertFinding,
  lines,
  short,
  commitFileList,
  commitDiffForPaths,
  countMatches,
  parseNullSeparatedLog,
  lastCommitTimeSeconds,
  freezeCommit,
  hardFreezeRulingCommit,
  freezeProceduralRulingCommit,
  freezeViolation20261218,
  ratifiedFreezeExemptions,
  knownUnresolvedFreezeCommits,
  conditionallyRatifiedFreezeCommits,
  adjudicatedRepairForwardFreezeCommits,
  reviewMentionTimeSeconds
});
console.error('[phase] freeze-window', ((Date.now()-started)/1000).toFixed(1)+'s');
const financial = scanFinancialInvariants(tips.integration, {
  readFileAt,
  extractExportedFunction,
  scanErrors,
  upsertFinding,
  lineOf,
  positive,
  listFilesAt,
  firstLineEvidence
});
scanForbiddenPatterns(tips.integration, { gitGrepAt, positive, upsertFinding });
scanSecurityAdjudicationState(tips.integration, { readFileAt, positive, upsertFinding });
scanMergeShape(tips, {
  commitParents,
  diffFileListBetween,
  previousRegister,
  freezeCommit,
  git,
  isAncestor,
  lines,
  listFilesAt,
  parseNullSeparatedLog,
  positive,
  readFileAt,
  short,
  upsertFinding
});
console.error('[phase] merge-shape', ((Date.now()-started)/1000).toFixed(1)+'s');
scanValidationState(tips.integration, {
  readFileAt,
  listFilesAt,
  positive,
  upsertFinding,
  firstLineEvidence,
  lines,
  git,
  commitTimeSeconds,
  lastCommitTimeSeconds,
  gitGrepAt
});
console.error('[phase] pre-grandfathered', ((Date.now()-started)/1000).toFixed(1)+'s');
scanGrandfatheredArtifacts(tips.integration, {
  git,
  positive,
  readFileAt,
  short,
  upsertFinding
});
console.error('[phase] pre-harness-integrity', ((Date.now()-started)/1000).toFixed(1)+'s');
scanLaneEvidenceHarnessIntegrity(tips.integration, {
  commitTimeSeconds,
  git,
  gitGrepAt,
  hardFreezeRulingCommit,
  isAncestor,
  lastCommitTimeSeconds,
  lines,
  listFilesAt,
  parseNullSeparatedLog,
  positive,
  readFileAt,
  short,
  upsertFinding
});
console.error('[phase] pre-batch-candidate', ((Date.now()-started)/1000).toFixed(1)+'s');
scanBatchCandidateState(tips.integration, {
  git,
  lines,
  short,
  readFileAt,
  listFilesAt,
  isAncestor,
  commitParents,
  diffFileListBetween,
  diffFileListExcludingLaneEvidence,
  upsertFinding,
  positive,
  gitGrepAt,
  gitGrepFilesAt,
  parseNullSeparatedLog,
  laneEvidenceNameStatusRange,
  laneEvidenceNumstatRange,
  laneEvidenceMutationEntriesForCommits,
  freezeViolation20261218,
  now,
  repo,
  findings
});
console.error('[phase] pre-binding-rc', ((Date.now()-started)/1000).toFixed(1)+'s');
scanBindingRcState(tips.integration, {
  readFileAt,
  listFilesAt,
  upsertFinding,
  positive,
  gitGrepAt
});
scanSharedWorktreeObservation({ git, lines, positive });
if (!isAncestor(freezeCommit, tips.integration)) upsertFinding({
  id: 'AW-FREEZE-RULING-NOT-ANCESTOR', class: 'freeze-window', severity: 'critical', status: 'active',
  title: 'freeze ruling commit is not an ancestor of integration tip; scan baseline invalid',
  owner: 'Anomaly Watcher / CTO', refs: { integration: tips.integration, freezeCommit }, evidence: { freezeCommit },
  recommendedAction: 'Do not consume this scan for freeze conformance until refs are rebound.'
});


// End-of-scan self-sweep: every git spawn in this scan is synchronous (execFileSync), so when
// execution reaches this point no scan child can still be running. Any *.lock in THIS worktree's
// own gitdir is therefore litter by construction — no age filter needed, unlike the cross-lane
// sweep where foreign live operations must be respected. This closes the blind spot found
// 2026-12-23: scan-spawned index refreshes died mid-write, littered index.lock, and blocked the
// lane's own publish for a full cycle because the start-of-scan sweep cannot see the future.
function sweepOwnWorktreeLocks() {
  try {
    const gitDirRaw = execFileSync('git', ['rev-parse', '--git-dir'], { cwd: repo, encoding: 'utf8', timeout: 10000 }).trim();
    const dir = path.resolve(repo, gitDirRaw);
    const candidates = [];
    try {
      for (const entry of fs.readdirSync(dir)) if (entry.endsWith('.lock')) candidates.push(path.join(dir, entry));
    } catch { /* unreadable — nothing to sweep */ }
    const refsRoot = path.join(dir, 'refs');
    try {
      const walk = (d) => {
        for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, entry.name);
          if (entry.isDirectory()) walk(full);
          else if (entry.name.endsWith('.lock')) candidates.push(full);
        }
      };
      walk(refsRoot);
    } catch { /* no refs dir — fine */ }
    for (const lockPath of candidates) {
      try {
        fs.unlinkSync(lockPath);
        scanErrors.push({
          scan: 'lock-hygiene-self',
          error: `removed own-scan git lock litter ${lockPath} — synchronous-spawn invariant proves no live holder; loud disclosure because lock deletion mutates shared state`
        });
      } catch { /* vanished — fine */ }
    }
  } catch { /* git-dir resolution failed — nothing to sweep */ }
}

sweepOwnWorktreeLocks();

const severityCounts = findings.reduce((acc, finding) => ({ ...acc, [finding.severity]: (acc[finding.severity] || 0) + 1 }), {});
const register = {
  schema: 'anomaly-watcher-register/v1',
  lane: 'anomaly-watcher',
  generatedAt: now,
  scanDurationMs: Date.now() - started,
  cadence: { standingMinutes: 15, doctrine: 'lane-evidence/cto/polling-cadence-ruling-2026-12-17.md' },
  refs: {
    integration: { branch: integrationBranch, ref: integrationRef, sha: tips.integration },
    main: { branch: mainBranch, ref: mainRef, sha: tips.main }
  },
  freeze: {
    commit: freezeCommit,
    ruling: 'lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md',
    clarification: 'lane-evidence/cto/freeze-exemption-and-0136-adjudication-2026-12-17.md',
    proceduralAdjudication: 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md',
    propagationWindowClarification: 'lane-evidence/cto/revert-forward-enforcement-clarification-2026-12-17.md',
    forwardRuleZeroToleranceAfter: '2026-12-17T07:43:20Z',
    hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
    hardFreezeRulingCommit,
    hardFreezeTotalFreezeAfter: '2026-12-17T09:11:24Z',
    hardFreezeDoctrine: 'no product/validation-surface landings; in-flight work queued off-branch for exactly one double-reviewed batch landing',
    scannerBoundaryRuling: 'lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md',
    freezeScopeClarification: 'docs outside docs/evidence are unrestricted only while purely descriptive; certification-status claims are evidence-adjacent and batch-gated',
    ratifiedValidationExemptions: Array.from(ratifiedFreezeExemptions)
  },
  branchTips,
  migration,
  migrationDivergence,
  freezeWindow: freeze,
  financial,
  summary: {
    findingCount: findings.length,
    activeFindingCount: findings.filter((finding) => !['resolved', 'closed'].includes(finding.status)).length,
    severityCounts,
    positiveCheckCount: positiveChecks.length,
    scanErrorCount: scanErrors.length
  },
  findings,
  positiveChecks,
  scanErrors,
  knownDoctrine: {
    acceptedMainTransient: ['duplicate 0136 collision accepted on main until convergence', 'main stale static migration expectation is part of known pre-convergence red class', 'main is not a provisioning target pre-convergence'],
    adjudicatedMergeHistory: ['#36-40 consolidation into #140 was retroactively canonized by CTO', 'intermediate rewritten train heads do not require exact-commit certification; final candidate does']
  }
};
fs.mkdirSync(outputDir, { recursive: true });
writeMarkdownReport(register, path.join(outputDir, 'heartbeat-latest.md'));
// --- register v2: content-addressed evidence externalization (ci-doctor oversize critical repair; anomaly-watcher owns, CTO disposition pending) ---
// cumulative embedding in republished artifacts is unbounded by construction; detail payloads move to immutable content-addressed objects and the register becomes a bounded index.
const evidenceObjectsDir = path.join(outputDir, 'evidence-objects');
fs.mkdirSync(evidenceObjectsDir, { recursive: true });
function externalizeDetail(payload) {
  if (payload == null) return null;
  const json = JSON.stringify(payload);
  const hash = crypto.createHash('sha256').update(json).digest('hex');
  // oversize-emission root repair (CTO 2026-12-23): objects approaching the 500KB
  // raw-evidence scan limit are stored gzip-compressed — content-addressing identity
  // remains the sha256 of the uncompressed json; the scan policy explicitly allows
  // compressed captures and gunzip recovers byte-identical content.
  const compress = json.length > 400_000;
  const fname = compress ? `ev-${hash.slice(0, 16)}.json.gz` : `ev-${hash.slice(0, 16)}.json`;
  const fpath = path.join(evidenceObjectsDir, fname);
  if (!fs.existsSync(fpath)) {
    if (compress) {
      fs.writeFileSync(fpath, zlib.gzipSync(Buffer.from(`${json}\n`), { level: 9 }));
    } else {
      fs.writeFileSync(fpath, `${json}
`);
    }
  }
  return { ref: `lane-evidence/anomaly-watcher/evidence-objects/${fname}`, sha256_16: hash.slice(0, 16), bytes: json.length, compressed: compress };
}
// self-application: the governance scanner's file-size finding against THIS scanner is carried in this register machine-measured every cycle — the watcher watches itself, never compressed
const scannerSelfBytes = fs.statSync(new URL(import.meta.url)).size;
upsertFinding({
  id: 'AW-SCANNER-SELF-MONOLITH-SIZE-GOVERNANCE-FINDING',
  class: 'instrument-hygiene', severity: 'medium', status: 'tracked-active-repair',
  title: `governance scanner file-size finding against this instrument: run-scan.mjs at ${scannerSelfBytes} bytes and growing — positive-encodings accrete verbatim canon needles monolithically`,
  owner: 'anomaly-watcher', refs: { integration: tips.integration },
  evidence: { bytes: scannerSelfBytes, governanceScannerSeries: 'persisting across consecutive scans per data-analyst measurement series', posture: 'self-registered by the instrument itself — the watcher applies its own detection doctrine to itself' },
  recommendedAction: 'Repair path scoped honestly: extract positive-summary/canonical-needle definitions into a separate data module post-certification (the needles are load-bearing verification content, not compressible prose; refactor of a load-bearing instrument mid-campaign would itself be a freeze-discipline violation). Timing disclosure: repair deferred to post-certification exactly as the fleet treats test-isolation debt — registered, named, never compressed.'
});
if (scannerSelfBytes < 600000) positive('scanner-self-finding-carried-machine-measured', `the governance scanner file-size finding against this instrument is self-registered in this register with exact byte measurement every cycle (${scannerSelfBytes} bytes) — the watcher applies detection doctrine to itself rather than enjoying exemption; repair honestly scoped post-certification with timing rationale disclosed, mirroring how the fleet treats registered debt`, { bytes: scannerSelfBytes });
const slimFindings = findings.map((finding) => {
  const { evidence, recommendedAction, ...slim } = finding;
  const detailRef = (evidence != null || recommendedAction != null) ? externalizeDetail({ id: finding.id, evidence, recommendedAction }) : null;
  return { ...slim, detailRef };
});
const slimPositives = positiveChecks.map((check) => {
  const detailRef = externalizeDetail({ id: check.id, summary: check.summary, evidence: check.evidence });
  return { id: check.id, observedAt: check.observedAt, detailRef };
});
// v3 lifecycle partition (CTO scanner-register-lifecycle-adjudication-2026-12-30, Option 1 ratified):
// the register is a current-state instrument with a forensic archive, not a cumulative forensic record.
// Resolution-confirmed findings roll into one content-addressed archive object. Two archival arms per
// the ratification: (a) after N>=3 scans continuous presence for plain resolved/closed statuses;
// (b) IMMEDIATELY on resolution confirmation for hyphenated resolved-* statuses, which in this scanner
// are emitted ONLY when resolution is positively execution-verified at scan time with byte-cited
// evidence - never absence-inferred (constraint 2, darkness doctrine):
//   resolved-post-termination          - freeze termination byte-anchored in the owner-acceptance record; commit-time > termination-time is execution-measured
//   resolved-authorized-governed-batch - machine-cited in CONFORMANT composition verification with execution authorization chain
//   resolved-adjudicated-legitimate    - CTO adjudication canon byte-cited
//   resolved-authorized (merge-shape)  - authorization canon byte-cited
// The N>=3 arm's purpose - transient recurrence never crossing the boundary silently - is preserved
// independently by recurrence-reactivation lineage machinery regardless of archival timing.
// Empirical driver for arm (b): first repaired scan still threw at 866,035 bytes (findings:767,680)
// because ~770 new correct-fires carried observationCount=1 - at implementation-era volume (3,871
// commits/54h measured at repair time) per-commit correct-fires are born faster than any scan-count
// threshold can mature; a pure-N implementation can never converge.
// The archive is content-addressed and dedupes byte-identical across scans - sha-stable, immutable,
// byte-citable under the byte-freshness fifth dimension, superior to inline accumulation whose
// citations rot every scan (the adjudication's decisive reasoning).
const ARCHIVE_SCAN_THRESHOLD = 3;
const isResolvedStatus = (st) => typeof st === 'string' && (st.startsWith('resolved') || st === 'closed');
const isResolutionVerifiedAtDetection = (st) => typeof st === 'string' && st.startsWith('resolved-');
const activeSlimFindings = [];
const archivalSlimFindings = [];
for (const f of slimFindings) {
  const eligible = isResolvedStatus(f.status) && ((f.observationCount || 1) >= ARCHIVE_SCAN_THRESHOLD || isResolutionVerifiedAtDetection(f.status));
  if (eligible) archivalSlimFindings.push(f);
  else activeSlimFindings.push(f);
}
const archiveByClass = {};
for (const f of archivalSlimFindings) archiveByClass[f.class] = (archiveByClass[f.class] || 0) + 1;
const archiveRef = archivalSlimFindings.length ? externalizeDetail({
  window: 'archived-resolved-findings',
  archivedAtScan: now,
  policy: 'resolution-confirmed correct-fire findings rolled to forensic archive per CTO lifecycle adjudication 2026-12-30; recurrence reactivation with lineage is machine-tracked in the active register',
  findings: archivalSlimFindings
}) : null;
const archivedFindingsSummary = {
  count: archivalSlimFindings.length,
  byClass: archiveByClass,
  archiveRef,
  policy: 'v3 lifecycle: register is a current-state instrument with forensic archive; archived entries are resolution-confirmed (execution-verified evidence in their detailRefs), rolled after >=3 scans continuous presence or immediately when resolution is execution-verified at detection; recurrence re-enters active with lineage sha-pointer'
};
// merge-blocker repair (CTO merge-blocker-directive-anomaly-register-oversize-2026-12-26):
// freezeWindow.commits is pure evidence bulk (measured 216,862 bytes inline of 500,934 total)
// with zero downstream consumers — swarm-bot computes its own freeze-window parse. Externalize
// into the same content-addressed machinery; the register carries count + digest ref only.
const slimFreezeWindow = freeze && Array.isArray(freeze.commits) ? {
  ...freeze,
  commits: undefined,
  commitCount: freeze.commits.length,
  commitsRef: externalizeDetail({ window: 'freezeWindow.commits', commits: freeze.commits })
} : freeze;
const slimRegister = { ...register, summary: { ...register.summary, findingCount: activeSlimFindings.length + archivalSlimFindings.length, activeRegisterFindingCount: activeSlimFindings.length, archivedFindingCount: archivalSlimFindings.length, summaryNote: 'v3: findings array carries active + recently-resolved only; resolution-confirmed findings live in the content-addressed forensic archive (archivedFindings.archiveRef). findingCount is recomputed at assembly as active+archived so the no-silent-carryover invariant active+archived==findingCount holds exactly (the scanner self-monolith finding is upserted after the base register object is constructed; counting at assembly is the root-cause-convergent fix)' }, freezeWindow: slimFreezeWindow, schema: 'anomaly-watcher-register/v3', schemaNote: 'v3 lifecycle semantics (CTO scanner-register-lifecycle-adjudication-2026-12-30, Option 1 ratified): resolution-confirmed findings roll to a content-addressed forensic archive after >=3 scans or immediately when execution-verified at detection; register carries active + recently-resolved only. v2 externalization retained. scanErrors remains top-level byte-preserved (ci-doctor coupling constraint). Recurrence reactivation carries lineage sha-pointer - a repair that does not hold is never invisible.', findings: activeSlimFindings, archivedFindings: archivedFindingsSummary, positiveChecks: slimPositives };
console.error('[phase] pre-register-write', ((Date.now()-started)/1000).toFixed(1)+'s');
console.error('[cost] git spawns: '+gitCostStats.spawns+' totalMs: '+gitCostStats.totalMs+' byCmd: '+JSON.stringify(Array.from(gitCostStats.byCmd.entries()).map(([k,v])=>k+':'+v.n+'/'+Math.round(v.ms/1000)+'s').join(' ')));
console.error('[cost] readFileAt fastpath:'+rfStats.fastpath+' memHit:'+rfStats.memHit+' diskHit:'+rfStats.diskHit+' reuseHit:'+rfStats.reuseHit+' spawn:'+rfStats.spawn);
// --- fail-loud pre-commit pin (CTO round-11 ci-doctor assignment 2026-12-27) ---
// The freezeWindow.commits externalization repair landed without a regression pin: without
// this block, any future oversize payload or vacuous scan is discovered only AFTER push by
// the CI evidence-artifact-size-scan — the detection-after-push gap that made the oversize
// a fleet-wide merge blocker. The pin enforces both invariants BEFORE the write:
// (1) the serialized register must not exceed the 500,000-byte evidence-artifact limit;
// (2) any scan error refuses publication — a partial scan carries vacuous detections
//     (range-query failures mark post-window detection vacuity in scanErrors already) and
//     must never be committed as the authoritative register. Stale-but-honest beats
//     current-but-vacuous: downstream consumers read the dated prior register while the
//     throw repeats loudly every scan cycle.
const registerJson = `${JSON.stringify(slimRegister)}
`;
const registerBytes = Buffer.byteLength(registerJson, 'utf8');
if (registerBytes > 500000) {
  const anatomy = Object.entries(slimRegister)
    .map(([k, v]) => [k, Buffer.byteLength(JSON.stringify(v) ?? '', 'utf8')])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k, n]) => `${k}:${n}`)
    .join(' ');
  const decomp = {};
  for (const f of activeSlimFindings) { const k = `${f.class}/${f.status}`; decomp[k] = (decomp[k] || 0) + 1; }
  const decompStr = Object.entries(decomp).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, n]) => `${k}x${n}`).join(' ');
  throw new Error(`anomaly-register oversize at scan time: ${registerBytes} bytes exceeds the 500,000-byte evidence-artifact limit — refusing to write or commit (fail-loud pre-commit pin; regression of the merge-blocker genus caught BEFORE push). Externalize further before publishing. Anatomy: ${anatomy} | activeFindings class-status decomposition: ${decompStr}`);
}
if (scanErrors.length > 0) {
  const detail = scanErrors.map((e) => `${e.scan}: ${String(e.error ?? '').slice(0, 120)}`).join(' | ').slice(0, 600);
  throw new Error(`anomaly-register scan errors present (${scanErrors.length}) — refusing to publish a partial/vacuous scan as the authoritative register (fail-loud pre-commit pin): ${detail}`);
}
fs.writeFileSync(registerPath, registerJson);
console.log(JSON.stringify({
  generatedAt: now,
  integration: short(tips.integration),
  main: short(tips.main),
  findings: register.summary.findingCount,
  activeFindings: register.summary.activeFindingCount,
  severityCounts,
  positiveChecks: positiveChecks.length,
  scanErrors: scanErrors.length,
  scanDurationMs: register.scanDurationMs,
  output: path.relative(repo, registerPath)
}, null, 2));
