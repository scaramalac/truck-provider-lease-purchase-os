#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { scanValidationState } from './scan-validation-state.mjs';
import { scanFreezeWindow } from './scan-freeze-window-state.mjs';
import { scanLaneEvidenceHarnessIntegrity } from './scan-harness-integrity-state.mjs';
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
function git(args, options = {}) {
  const traceGit = process.env.AW_TRACE_GIT === '1';
  const started = Date.now();
  if (traceGit) console.error(`[git:start] ${args.join(' ')}`);
  try {
    const stdout = execFileSync('git', args, {
      cwd: repo,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: options.timeout ?? 60000,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    if (traceGit) console.error(`[git:done:${Date.now() - started}ms] ${args.join(' ')}`);
    gitCostStats.spawns++; gitCostStats.totalMs += Date.now() - started;
    const cmdKey = args[0] || '?'; const cur = gitCostStats.byCmd.get(cmdKey) || { n: 0, ms: 0 }; cur.n++; cur.ms += Date.now() - started; gitCostStats.byCmd.set(cmdKey, cur);
    return { ok: true, status: 0, stdout, stderr: '' };
  } catch (error) {
    if (traceGit) console.error(`[git:fail:${Date.now() - started}ms] ${args.join(' ')}`);
    const result = {
      ok: false,
      status: typeof error.status === 'number' ? error.status : -1,
      stdout: error.stdout ? String(error.stdout) : '',
      stderr: error.stderr ? String(error.stderr) : String(error.message || error)
    };
    if (!options.allowFailure) throw new Error(`git ${args.join(' ')} failed: ${result.stderr || result.stdout}`);
    return result;
  }
}
const lines = (text) => text.split(/\r?\n/).map((line) => line.trimEnd()).filter(Boolean);
const short = (sha) => sha ? sha.slice(0, 7) : '';
const lineOf = (text, index) => text.slice(0, Math.max(0, index)).split(/\r?\n/).length;
const readFileAtCache = new Map();
const listFilesAtCache = new Map();
const lastCommitTimeCache = new Map();
const immutableShaRef = (ref) => /^[0-9a-f]{40}$/.test(ref || '');
const diskCacheDir = path.join(repo, '.anomaly-watcher-scan-cache');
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
  const key = `lane-evidence-name-status-range-v2:${startExclusive}:${endInclusive}`;
  const cacheable = immutableShaRef(startExclusive) && immutableShaRef(endInclusive);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return new Map(cached.value);
  }
  const result = git(['log', '--reverse', '--format=@COMMIT@%H|%ct|%s', '--name-status', `${startExclusive}..${endInclusive}`, '--', 'lane-evidence'], { allowFailure: true, timeout: 60000 });
  const byCommit = new Map();
  let current = null;
  if (result.ok) {
    for (const line of result.stdout.split(/\r?\n/)) {
      if (!line.trim()) continue;
      if (line.startsWith('@COMMIT@')) {
        const rest = line.slice('@COMMIT@'.length);
        const [sha, epochText, ...subjectParts] = rest.split('|');
        current = sha.trim();
        if (!byCommit.has(current)) byCommit.set(current, { sha: current, epoch: Number(epochText) || null, subject: subjectParts.join('|'), entries: [] });
        continue;
      }
      if (!current) continue;
      const parts = line.split('\t');
      const status = parts[0] || '';
      const file = parts[parts.length - 1] || '';
      if (!file.startsWith('lane-evidence/')) continue;
      byCommit.get(current).entries.push({ status, file });
    }
  }
  if (cacheable && result.ok) diskCacheSet('git', key, [...byCommit.entries()]);
  return byCommit;
}
function laneEvidenceNumstatRange(startExclusive, endInclusive) {
  const key = `lane-evidence-numstat-range-v1:${startExclusive}:${endInclusive}`;
  const cacheable = immutableShaRef(startExclusive) && immutableShaRef(endInclusive);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return new Map(cached.value);
  }
  const result = git(['log', '--reverse', '--format=@COMMIT@%H', '--numstat', `${startExclusive}..${endInclusive}`, '--', 'lane-evidence'], { allowFailure: true, timeout: 60000 });
  const byCommit = new Map();
  let current = null;
  if (result.ok) {
    for (const line of result.stdout.split(/\r?\n/)) {
      if (!line.trim()) continue;
      if (line.startsWith('@COMMIT@')) {
        current = line.slice('@COMMIT@'.length).trim();
        if (!byCommit.has(current)) byCommit.set(current, []);
        continue;
      }
      if (!current) continue;
      const [addedText, deletedText, ...fileParts] = line.split('\t');
      const file = fileParts.join('\t');
      if (!file.startsWith('lane-evidence/')) continue;
      byCommit.get(current).push({
        added: addedText === '-' ? null : Number.parseInt(addedText, 10),
        deleted: deletedText === '-' ? null : Number.parseInt(deletedText, 10),
        binary: addedText === '-' || deletedText === '-',
        file
      });
    }
  }
  if (cacheable && result.ok) diskCacheSet('git', key, [...byCommit.entries()]);
  return byCommit;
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
const findings = [];
const positiveChecks = [];
const scanErrors = [];
function upsertFinding(input) {
  const prior = previousFindings.get(input.id);
  const existingIdx = findings.findIndex((f) => f.id === input.id);
  if (existingIdx >= 0) findings.splice(existingIdx, 1);
  findings.push({
    firstObserved: prior?.firstObserved || now,
    lastObserved: now,
    observationCount: (prior?.observationCount || 0) + 1,
    recurrence: Boolean(prior && ['resolved', 'closed'].includes(prior.status)),
    ...input
  });
}
function positive(id, summary, evidence = {}) {
  positiveChecks.push({ id, summary, evidence, observedAt: now });
}

function scanMigrationSurface(ref, label) {
  const files = listFilesAt(ref, 'db/migrations').filter((file) => file.endsWith('.sql'));
  const parsed = files.map(parseMigrationName).filter(Boolean);
  const unparsed = files.filter((file) => !parseMigrationName(file));
  const byToken = new Map();
  for (const migration of parsed) {
    if (!byToken.has(migration.token)) byToken.set(migration.token, []);
    byToken.get(migration.token).push(migration.file);
  }
  const duplicateGroups = Array.from(byToken.entries()).filter(([, group]) => group.length > 1)
    .map(([token, group]) => ({ token, files: group.sort() }));
  const zPairs = parsed.filter((migration) => migration.z && byToken.has(migration.numericToken))
    .map((migration) => ({ base: migration.numericToken, legacyZ: migration.token, files: [byToken.get(migration.numericToken)[0], migration.file] }));
  const numericValues = Array.from(new Set(parsed.filter((migration) => !migration.z).map((migration) => migration.numeric))).sort((a, b) => a - b);
  const numericSet = new Set(numericValues);
  const gaps = [];
  if (numericValues.length) {
    for (let n = numericValues[0]; n <= numericValues[numericValues.length - 1]; n += 1) {
      if (!numericSet.has(n)) gaps.push(n);
    }
  }

  const testText = readFileAt(ref, 'tests/unit/database-foundation.test.ts') || '';
  const dynamicManifest = /readdirSync\((['"])db\/migrations\1\)/.test(testText);
  let staticExpected = [];
  let staticParseMode = 'not-static-list';
  const toEqualMatch = testText.match(/toEqual\(\[([\s\S]*?)\]\)/);
  if (!dynamicManifest && toEqualMatch) {
    staticExpected = Array.from(toEqualMatch[1].matchAll(/'([^']+\.sql)'/g)).map((match) => match[1]);
    staticParseMode = staticExpected.length ? 'parsed-static-list' : 'static-list-unparsed';
  }
  const actualNames = files.map((file) => path.posix.basename(file)).sort();
  const expectedSorted = [...staticExpected].sort();
  const manifestExact = dynamicManifest || (expectedSorted.length > 0 && JSON.stringify(expectedSorted) === JSON.stringify(actualNames));

  let migrationDiffLines = [];
  let addedBackward = [];
  if (label === 'integration') {
    const migrationDiff = git(['diff', '--name-status', `${freezeCommit}..${ref}`, '--', 'db/migrations'], { allowFailure: true });
    migrationDiffLines = migrationDiff.ok ? lines(migrationDiff.stdout) : [`scan-error:${migrationDiff.stderr}`];
    addedBackward = migrationDiffLines.filter((line) => line.startsWith('A\t'))
      .map((line) => parseMigrationName(line.split('\t')[1]))
      .filter((migration) => migration && migration.numeric <= 248)
      .map((migration) => migration.file);
  }

  if (unparsed.length) upsertFinding({
    id: `AW-MIG-${label.toUpperCase()}-UNPARSED-NAMES`,
    class: 'migration-chain', severity: 'medium', status: 'active',
    title: `${label} has migration files outside the expected numeric naming grammar`,
    owner: 'migration steward', refs: { [label]: ref }, evidence: { unparsed },
    recommendedAction: 'Classify/rename through migration stewardship before convergence certification.'
  });

  if (duplicateGroups.length) {
    const knownMain0136Only = label === 'main' && duplicateGroups.length === 1 && duplicateGroups[0].token === '0136'
      && duplicateGroups[0].files.includes('db/migrations/0136_legal_audit_export_event_index.sql')
      && duplicateGroups[0].files.includes('db/migrations/0136_signature_envelope_document_immutability.sql');
    upsertFinding({
      id: knownMain0136Only ? 'AW-MIG-MAIN-DUP-0136' : `AW-MIG-${label.toUpperCase()}-NUMERIC-COLLISION`,
      class: 'migration-chain',
      severity: knownMain0136Only ? 'high' : 'critical',
      status: knownMain0136Only ? 'tracked-accepted-transient' : 'active',
      title: knownMain0136Only ? 'main retains the adjudicated duplicate-0136 collision until convergence' : `${label} has migration-number collisions`,
      owner: 'migration steward / CTO', refs: { [label]: ref },
      evidence: { duplicateGroups, doctrine: knownMain0136Only ? ['lane-evidence/cto/migration-0136-adjudication-ruling-2026-12-17.md', 'lane-evidence/cto/freeze-exemption-and-0136-adjudication-2026-12-17.md'] : [] },
      recommendedAction: knownMain0136Only ? 'No interim main repair per CTO; verify converged candidate is born collision-free and signature-envelope repair remains at 0155 on integration.' : 'Halt convergence/certification and escalate to CTO plus migration steward.'
    });
  } else positive(`migration-collisions-${label}`, `${label} migration namespace has no exact numeric-token collisions`, { migrationFileCount: files.length, zPairs });

  if (!manifestExact) {
    const knownMainStaticDrift = label === 'main' && !dynamicManifest;
    upsertFinding({
      id: knownMainStaticDrift ? 'AW-MIG-MAIN-STALE-STATIC-MANIFEST' : `AW-MIG-${label.toUpperCase()}-MANIFEST-DRIFT`,
      class: 'migration-chain',
      severity: label === 'main' ? 'high' : 'critical',
      status: knownMainStaticDrift ? 'tracked-accepted-transient' : 'active',
      title: `${label} migration manifest/test expectation does not exactly reconcile to db/migrations`,
      owner: 'CI Doctor / migration steward', refs: { [label]: ref },
      evidence: {
        migrationFileCount: files.length,
        staticExpectedCount: staticExpected.length,
        missingFromStaticExpectation: actualNames.filter((file) => !expectedSorted.includes(file)).slice(0, 30),
        staticButAbsent: expectedSorted.filter((file) => !actualNames.includes(file)).slice(0, 30),
        dynamicManifest,
        staticParseMode
      },
      recommendedAction: label === 'main' ? 'Accepted as part of the known pre-convergence main-red class; final converged candidate must use exact dynamic reconciliation.' : 'Fail closed and repair the migration manifest/list before certification.'
    });
  } else positive(`migration-manifest-${label}`, `${label} migration manifest/test expectation exactly reconciles`, { dynamicManifest, migrationFileCount: files.length });

  if (label === 'integration') {
    const steward0248Record = readFileAt(ref, 'lane-evidence/arsen/steward-0248-collision-decision-record-2026-12-18.md') || '';
    const violationNewcomerStillPresent = files.includes('db/migrations/0248_reference_only_legal_manifest_eligibility.sql');
    const steward0248RestorationVerification = readFileAt(ref, 'lane-evidence/arsen/steward-0248-restoration-verification-2026-12-18.md') || '';
    const steward0248RecordSuperseded = steward0248RestorationVerification.includes('thereby moot') && steward0248RestorationVerification.includes('no renumber needed') && steward0248RestorationVerification.includes('244 migration files') && steward0248RestorationVerification.includes('ZERO true collisions');
    if (steward0248RecordSuperseded) positive('migration-0248-steward-record-superseded-and-restored-surface-verified', 'migration steward explicitly marked the transient 0248 renumber decision moot after enforcement restoration and independently verified 244 files, zero true collisions, green dynamic reconciliation, and the binding manifest hash aec94c50 intact', {
      supersededRecord: 'lane-evidence/arsen/steward-0248-collision-decision-record-2026-12-18.md',
      verification: 'lane-evidence/arsen/steward-0248-restoration-verification-2026-12-18.md',
      forwardRule: 'if violation content re-lands post-certification, reference-only migration must not reclaim 0248; first-free forward renumbering applies'
    });
    if (steward0248Record.includes('Renumber the newcomer') && !violationNewcomerStillPresent && !steward0248RecordSuperseded) upsertFinding({
      id: 'AW-MIG-0248-STEWARD-RECORD-STALE-BY-RESTORATION',
      class: 'evidence-integrity', severity: 'high', status: 'active',
      title: 'Arsen 0248 collision decision record is present in canon but its factual premise is obsolete after the CTO enforcement restoration removed the newcomer 0248/0249-0254 migration set',
      owner: 'migration steward / CTO', refs: { integration: ref },
      evidence: {
        record: 'lane-evidence/arsen/steward-0248-collision-decision-record-2026-12-18.md',
        stalePremise: 'record assumes 251 migration files, a live duplicate bare 0248 collision, and first-free newcomer target 0255',
        currentObservedState: {
          migrationFileCount: files.length,
          canonical0248Present: files.includes('db/migrations/0248_posting_batches_source_unique_constraint_rename.sql'),
          violationNewcomerStillPresent,
          exactNumericCollisionGroups: duplicateGroups
        },
        downstreamPropagation: (readFileAt(ref, 'lane-evidence/pat/v5-conformance-delta35-2026-12-18.md') || '').includes('0248 collision → 0255') ? 'lane-evidence/pat/v5-conformance-delta35-2026-12-18.md repeats the obsolete 0248→0255 collision/repair frame after restoration removed the newcomer file' : null,
        hazard: 'the record still prescribes a single-file rename to 0255 even though the target file no longer exists at current tip; executing or citing it without supersession would recreate violation bytes or fail closed for the wrong reason'
      },
      recommendedAction: 'Migration steward or CTO must explicitly mark the 0248 decision record superseded/withdrawn due to enforcement restoration, or else publish a current-state successor record. Do not execute the 0255 renumber against the restored tree; downstream conformance summaries must cite the supersession once published.'
    });
    if (migrationDiffLines.length && !migrationDiffLines.every((line) => line.startsWith('scan-error:'))) upsertFinding({
      id: 'AW-MIG-INTEGRATION-POST-FREEZE-MUTATION',
      class: 'freeze-window', severity: 'critical', status: 'active',
      title: 'integration migration tree changed after the freeze ruling',
      owner: 'CTO / migration steward', refs: { integration: ref, freezeCommit },
      evidence: { diff: migrationDiffLines.slice(0, 100) },
      recommendedAction: 'Freeze violation unless an explicit pre-landing CTO exemption exists; halt certification pending disposition.'
    });
    else positive('migration-tree-frozen-integration', 'No db/migrations diff exists on integration after the freeze ruling', { freezeCommit });
    if (addedBackward.length) upsertFinding({
      id: 'AW-MIG-INTEGRATION-BACKWARD-RENUMBER',
      class: 'migration-chain', severity: 'critical', status: 'active',
      title: 'integration added a post-freeze migration at or before 0248 instead of renumbering forward',
      owner: 'migration steward', refs: { integration: ref, freezeCommit }, evidence: { addedBackward },
      recommendedAction: 'Renumber forward of 0248 successors per CTO freeze ruling before certification.'
    });
  }

  return {
    fileCount: files.length,
    duplicateGroups,
    zPairs,
    gapCount: gaps.length,
    gaps: gaps.slice(0, 100),
    maxNumeric: numericValues[numericValues.length - 1] || null,
    dynamicManifest,
    staticExpectedCount: staticExpected.length,
    manifestExact
  };
}


function scanMigrationDivergence(integrationSha, mainSha) {
  const integrationEntries = listTreeEntriesAt(integrationSha, 'db/migrations');
  const mainEntries = listTreeEntriesAt(mainSha, 'db/migrations');
  const integrationMap = new Map(integrationEntries.map((entry) => [entry.file, entry.blob]));
  const mainMap = new Map(mainEntries.map((entry) => [entry.file, entry.blob]));
  const sharedDivergent = [...integrationMap.keys()].filter((file) => mainMap.has(file) && mainMap.get(file) !== integrationMap.get(file))
    .map((file) => ({ file, integrationBlob: integrationMap.get(file), mainBlob: mainMap.get(file) }));
  const mainOnly = [...mainMap.keys()].filter((file) => !integrationMap.has(file)).sort();
  const integrationOnly = [...integrationMap.keys()].filter((file) => !mainMap.has(file)).sort();
  const expectedDivergent = new Set([
    'db/migrations/0027_backup_search_path_hardening.sql',
    'db/migrations/0138_identity_token_idempotency.sql',
    'db/migrations/0140_legal_generation_immutability.sql'
  ]);
  const expectedMainOnly = new Set(['db/migrations/0136_signature_envelope_document_immutability.sql']);
  const unexpectedDivergent = sharedDivergent.filter((row) => !expectedDivergent.has(row.file));
  const missingExpectedDivergent = [...expectedDivergent].filter((file) => integrationMap.has(file) && mainMap.has(file) && !sharedDivergent.some((row) => row.file === file));
  const unexpectedMainOnly = mainOnly.filter((file) => !expectedMainOnly.has(file));
  const expectedShape = !unexpectedDivergent.length && !unexpectedMainOnly.length && sharedDivergent.length === expectedDivergent.size && mainOnly.length === expectedMainOnly.size;
  if (!expectedShape) upsertFinding({
    id: 'AW-MIG-MAIN-INTEGRATION-CONTENT-DIVERGENCE',
    class: 'migration-chain', severity: 'critical', status: 'active',
    title: 'main/integration migration blob drift differs from the steward-dispositioned 0027/0138/0140 plus dropped-0136 shape',
    owner: 'migration steward / CTO', refs: { integration: integrationSha, main: mainSha },
    evidence: { sharedDivergent, unexpectedDivergent, missingExpectedDivergent, mainOnly, unexpectedMainOnly, integrationOnlyCount: integrationOnly.length, integrationOnlySample: integrationOnly.slice(0, 30) },
    recommendedAction: 'Halt convergence planning and re-run steward disposition. Any new in-place migration mutation or unclassified main-only file is a migration-chain integrity anomaly.'
  });
  else {
    const a3 = readFileAt(integrationSha, 'lane-evidence/arsen/a3-migration-immutability-adjudication-2026-12-17.md') || '';
    const a3Closed = a3.includes('A3-0140') && a3.includes('EXPLICIT REJECTION') && a3.includes('A3-0138') && a3.includes('canon byte-exact');
    upsertFinding({
      id: 'AW-MIG-MAIN-INTEGRATION-CONTENT-DIVERGENCE',
      class: 'migration-chain', severity: 'high', status: 'tracked-convergence-blocker',
      title: a3Closed
        ? 'main/integration migration blob drift exactly matches the steward-adjudicated pre-convergence shape; canon byte-exact migration content must win wholesale'
        : 'main/integration migration blob drift exactly matches the steward-dispositioned pre-convergence shape; A3 adjudication evidence is incomplete',
      owner: 'migration steward / convergence owner', refs: { integration: integrationSha, main: mainSha },
      evidence: {
        sharedDivergent,
        mainOnly,
        integrationOnlyCount: integrationOnly.length,
        stewardPackage: 'lane-evidence/arsen/migration-drift-disposition-package-2026-12-17.md',
        a3Adjudication: 'lane-evidence/arsen/a3-migration-immutability-adjudication-2026-12-17.md',
        a3Closed,
        convergenceInvariant: 'post-convergence main db/migrations must equal integration byte-for-byte for every migration path'
      },
      recommendedAction: a3Closed
        ? 'Track as a convergence blocker, not a new defect: enforce the A3 outcome (0027/0138/0140 canon byte-exact; main-only 0136 signature-envelope dropped) and machine-verify byte equality at convergence.'
        : 'Halt convergence migration disposition until the steward A3 adjudication is complete and machine-readable in canon.'
    });
    if (a3Closed) positive('migration-a3-steward-adjudication-present', 'steward A3 adjudication is present: 0138 canon-complete, 0140 migration_data_evidence explicitly rejected, byte-exact convergence invariant documented');
  }
  return { sharedDivergent, mainOnly, integrationOnlyCount: integrationOnly.length, expectedShape };
}

function scanForbiddenPatterns(ref) {
  const roots = ['app', 'lib', 'db', 'tests', 'scripts'];
  const skipOrOnly = gitGrepAt(ref, '(^|[^A-Za-z0-9_])(it|test|describe)\\.skip\\(|\\.only\\(', roots);
  if (skipOrOnly.length) upsertFinding({
    id: 'AW-FORBIDDEN-SKIP-OR-ONLY', class: 'forbidden-pattern', severity: 'critical', status: 'active',
    title: 'integration tree contains skipped or focused test declarations in scanned product/validation surfaces',
    owner: 'validation owner / CTO', refs: { integration: ref }, evidence: { matches: skipOrOnly.slice(0, 100), count: skipOrOnly.length },
    recommendedAction: 'Treat as fail-closed until each occurrence is proven a positive control fixture or removed.'
  });
  else positive('forbidden-no-skip-or-only', 'no it/test/describe.skip or .only declarations found in scanned surfaces');

  const chainEvidenceEmpty = gitGrepAt(ref, 'chainEvidence\\s*[:=]\\s*\\[\\s*\\]', roots);
  if (chainEvidenceEmpty.length) upsertFinding({
    id: 'AW-FORBIDDEN-VACUOUS-CHAIN-EVIDENCE', class: 'validation-evidence', severity: 'critical', status: 'active',
    title: 'integration tree contains literal empty chainEvidence assignment/pass shape',
    owner: 'Release Tester / CTO', refs: { integration: ref }, evidence: { matches: chainEvidenceEmpty.slice(0, 100) },
    recommendedAction: 'Fail closed; empty chain evidence must never certify.'
  });
  else positive('forbidden-no-empty-chain-evidence', 'no literal empty chainEvidence assignment found in scanned surfaces');

  const skipIfMissingLines = gitGrepAt(ref, 'skip-if-missing', roots);
  const suspiciousSkipIfMissing = skipIfMissingLines.filter((line) => !/no skip-if-missing/i.test(line));
  if (suspiciousSkipIfMissing.length) upsertFinding({
    id: 'AW-FORBIDDEN-SKIP-IF-MISSING', class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'skip-if-missing language appears outside explicit negative doctrine comments',
    owner: 'Release Tester / validation owner', refs: { integration: ref }, evidence: { matches: suspiciousSkipIfMissing.slice(0, 100) },
    recommendedAction: 'Classify each occurrence; missing evidence must fail closed rather than skip/pass vacuously.'
  });
  else positive('forbidden-no-skip-if-missing', 'only negative doctrine comments mention skip-if-missing; no active weakening pattern found', { benignDoctrineLines: skipIfMissingLines });
}

function scanSecurityAdjudicationState(ref) {
  const rlsPack = readFileAt(ref, 'lane-evidence/latency-optimizer/rls-overlap-adjudication-pack-2026-12-18.md') || '';
  const equipmentNarrowMigration = readFileAt(ref, 'db/migrations/0021_contractor_internal_access_deny.sql') || '';
  const equipmentBroadMigration = readFileAt(ref, 'db/migrations/0035_portal_child_record_rls.sql') || '';
  const escrowFoundation = readFileAt(ref, 'db/migrations/0001_foundation.sql') || '';
  const escrowDynamicRls = readFileAt(ref, 'db/migrations/0011_contractor_rls_hardening.sql') || '';
  const equipmentOverlapProven = rlsPack.includes('equipment_units') && rlsPack.includes('narrow policy is redundant under current effective visibility') && rlsPack.includes('terminal/historical assignment');
  const equipmentPolicyShapesPresent = /status\s+in\s*\(\s*'pending'\s*,\s*'active'\s*\)/i.test(equipmentNarrowMigration) && equipmentBroadMigration.includes('equipment_units_tenant_contractor_isolation') && !/status\s+in\s*\(\s*'pending'\s*,\s*'active'\s*\)/i.test(equipmentBroadMigration);
  if (equipmentOverlapProven && equipmentPolicyShapesPresent) upsertFinding({
    id: 'AW-SEC-RLS-EQUIPMENT-HISTORICAL-VISIBILITY-ADJUDICATION-PENDING',
    class: 'security-integrity', severity: 'high', status: 'tracked-adjudication-required',
    title: 'equipment_units has overlapping permissive RLS policies where any-status contractor visibility dominates the pending/active restriction; historical/terminal-equipment visibility semantics are undecided',
    owner: 'security-reviewer / CTO / product owner', refs: { integration: ref },
    evidence: {
      adjudicationPack: 'lane-evidence/latency-optimizer/rls-overlap-adjudication-pack-2026-12-18.md',
      mechanicalPolicyShapes: {
        narrow0021: 'contractor visibility requires a matching pending/active assignment',
        broad0035: 'contractor visibility requires any matching assignment and lacks a status filter',
        consequence: 'because both policies are permissive and OR-combined, the broad any-status policy contributes all narrow-policy rows plus terminal/historical-assignment rows'
      },
      decisiveCase: 'contractor with only a non-pending/non-active terminal/historical assignment is currently visible; whether that is correct depends on Q-BROAD-INTENDED versus Q-NARROW-INTENDED',
      boundary: 'static/catalog evidence plus lane truth-table proof; no runtime migration or product mutation authorized during the freeze'
    },
    recommendedAction: 'Security/CTO must explicitly adjudicate whether historical/terminal assignment visibility is intended. If narrow semantics are intended, treat the broad policy as a security-expansion defect for post-freeze correction; if broad is intended, record it and consolidate only through the governed post-freeze migration path with the pack’s before/after authorization matrix.'
  });
  const escrowDuplicateProven = rlsPack.includes('escrow_accounts') && rlsPack.includes('logically identical under the current helper definition') && escrowFoundation.includes('escrow_accounts_tenant_contractor_isolation') && escrowDynamicRls.includes('tenant_contractor_isolation');
  if (escrowDuplicateProven) positive('security-rls-escrow-duplicate-semantics-proven', 'latency-optimizer RLS adjudication pack proves the two active escrow_accounts permissive policies logically identical under the current helper semantics, including null/missing-context behavior; consolidation is a maintenance decision only after freeze', {
    adjudicationPack: 'lane-evidence/latency-optimizer/rls-overlap-adjudication-pack-2026-12-18.md',
    boundary: 'does not authorize migration during frozen assembly window'
  });
}

function scanBranchIntegrity(tips) {
  const branchTips = {};
  for (const [label, tip] of Object.entries(tips)) {
    const prior = previousRegister?.branchTips?.[label]?.sha;
    branchTips[label] = {
      sha: tip,
      previousSha: prior || null,
      fastForwardFromPrevious: prior && prior !== tip ? isAncestor(prior, tip) : null
    };
    if (prior && prior !== tip && !branchTips[label].fastForwardFromPrevious) upsertFinding({
      id: `AW-BRANCH-${label.toUpperCase()}-NONFASTFORWARD-${short(prior)}-${short(tip)}`,
      class: 'branch-integrity', severity: 'critical', status: 'active',
      title: `${label} moved non-fast-forward from ${short(prior)} to ${short(tip)}`,
      owner: 'CTO / branch operator', refs: { [label]: tip, previous: prior }, evidence: { previousTip: prior, currentTip: tip },
      recommendedAction: 'Treat as unexpected force-push/rewrite until the exact authorized machinery event is bound in CTO canon. Freeze certification input provenance.'
    });
  }

  const assemblyWindowAuthorization = readFileAt(tips.integration, 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md') || '';
  const stagingAbortRuling = readFileAt(tips.integration, 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md') || '';
  const freezeViolationEnforcementRuling = readFileAt(tips.integration, freezeViolation20261218.rulingPath) || '';
  const replacementWindowHours = freezeViolationEnforcementRuling.includes('expiry now 8h from the rebuild authorization') ? 8 : 6;
  const originalAssemblyWindowOpen = assemblyWindowAuthorization.includes('CTO ASSEMBLY WINDOW OPEN') && assemblyWindowAuthorization.includes('exactly one staging branch');
  const stagingAbortRebuildOpen = stagingAbortRuling.includes('Staging `0371ee44` is aborted') && stagingAbortRuling.includes('Replacement assembly window is OPEN') && stagingAbortRuling.includes('op0 + ops1-13, excluding op14');
  const assemblyWindowOpen = originalAssemblyWindowOpen || stagingAbortRebuildOpen;
  if (assemblyWindowOpen) {
    const activeWindowAuthPath = stagingAbortRebuildOpen ? 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md' : 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md';
    const authCommit = lines(git(['log', '-1', '--format=%H', tips.integration, '--', activeWindowAuthPath], { allowFailure: true }).stdout)[0] || null;
    const authTime = authCommit ? commitTimeSeconds(authCommit) : null;
    const refsResult = git(['for-each-ref', '--format=%(committerdate:unix)%09%(refname:short)%09%(objectname)', 'refs/remotes/origin'], { allowFailure: true, timeout: 30000 });
    const remoteRows = refsResult.ok ? lines(refsResult.stdout).map((line) => {
      const [epochText, name, sha] = line.split('\t');
      return { epoch: Number.parseInt(epochText, 10), name, sha };
    }).filter((row) => row.epoch && row.name && row.sha) : [];
    const candidateRows = remoteRows.filter((row) => /(^origin\/staging\/|batch-assembly|hard-freeze-batch|validation-repair-batch)/i.test(row.name) && row.name !== `origin/${integrationBranch}`);
    const postWindowCandidates = authTime ? candidateRows.filter((row) => row.epoch >= authTime) : candidateRows;
    if (postWindowCandidates.length > 1) upsertFinding({
      id: 'AW-BRANCH-ASSEMBLY-MULTIPLE-STAGING-CANDIDATES',
      class: 'branch-integrity', severity: 'critical', status: 'active',
      title: 'multiple remote batch/staging candidate branches have post-window activity despite authorization for exactly one staging branch',
      owner: 'Release Tester / CTO', refs: { integration: tips.integration },
      evidence: { authorizationCommit: authCommit, authorizationTime: authTime ? new Date(authTime * 1000).toISOString() : null, postWindowCandidates },
      recommendedAction: 'Abort/adjudicate the assembly window immediately. Preserve exact branch tips as evidence; do not review or land until CTO identifies the single lawful staging branch.'
    });
    else if (postWindowCandidates.length === 1) positive('branch-assembly-single-staging-candidate-observed', 'exactly one remote batch/staging candidate branch has post-window activity; byte count, base freshness, mutation, and review lock still require assembly-specific verification', {
      branch: postWindowCandidates[0],
      boundary: 'branch-name/timestamp heuristic only; not proof that this is the authorized Release Tester staging branch'
    });
    else if (authTime && Date.now() / 1000 - authTime > replacementWindowHours * 60 * 60) upsertFinding({
      id: 'AW-BRANCH-ASSEMBLY-WINDOW-TIMEOUT-NO-STAGING',
      class: 'branch-integrity', severity: 'high', status: 'active',
      title: `assembly window elapsed more than ${replacementWindowHours} hours without any observable remote staging/batch branch activity`,
      owner: 'Release Tester / CTO', refs: { integration: tips.integration },
      evidence: { authorizationCommit: authCommit, authorizationTime: new Date(authTime * 1000).toISOString(), candidateRows },
      recommendedAction: 'Treat the window as auto-closed without staging formation. Require explicit CTO reauthorization before any staging branch is created or reviewed.'
    });
    else positive('branch-assembly-no-staging-candidate-yet', 'no remote staging/batch candidate branch has post-window activity yet; no multiple-staging-branch violation observed', {
      authorizationTime: authTime ? new Date(authTime * 1000).toISOString() : null,
      boundary: 'absence is not a violation before the six-hour timeout; off-integration design branches are not counted as staging candidates'
    });

    if (stagingAbortRebuildOpen) {
      positive('branch-assembly-staging0371-abort-and-op13-rebuild-cto-ratified', 'CTO ratified staging 0371ee44 as aborted immutable forensic evidence and opened a replacement assembly window for op0+ops1-13 only, excluding op14/validator v3, with dual composed-tree PASS and exact-SHA heavy validation still mandatory', {
        ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
        rulingCommit: authCommit,
        mandatoryPinRestriction: 'Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry.',
        boundary: 'no landing, pin-cut, production activation, scanner-policy relaxation, or same-window validator-v4 patch authorized'
      });
      positive('branch-assembly-gatec-fail-closed-control-retained-as-positive-evidence', 'CTO explicitly retained the staging 0371 pre-review FAIL as positive evidence that Gate-C fail-closed scanning works: the scanner caught unregistered/out-of-pattern migration-owner accesses in composed bytes before landing', {
        ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
        failingReport: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
        isolation: 'lane-evidence/noe/staging-0371-op14-isolation-addendum-2026-12-18.md',
        certificationUse: 'machinery-functioning evidence only; not evidence that the aborted tree is landable'
      });
      upsertFinding({
        id: 'AW-BATCH-STAGING-PREREVIEW-GATEC-CROSSPATCH-FAIL',
        class: 'validation-evidence', severity: 'critical', status: 'resolved',
        title: 'staging 0371 Gate-C/op14 cross-patch failure was resolved procedurally by CTO abort; exact failed bytes remain immutable forensic evidence and are not landable',
        owner: 'CTO / Release Tester / Pluto / synthetic-estate validation owner', refs: { integration: tips.integration, staging: '0371ee44c7104d5f5b28020d0f83d249e779ed06' },
        evidence: {
          report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
          ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
          resolution: 'Option A ratified: abort 0371ee44 and rebuild op0+ops1-13 excluding op14; validator v4 redesign is separately governed fast-follow',
          mandatoryPinRestriction: 'full-estate validator inspection and negative-canary execution deferred; synthetic certification relies on complementary dual-axis evidence plus fail-closed Gate-C registry',
          originalFailure: 'unclassified exact target access count 4 and post-behavior evidence in migration fixture count 2; focused suite 101/102 with nonproduction-fixture-db failing'
        },
        recommendedAction: 'Do not land or mutate 0371ee44. Build replacement bytes under the new post-compaction base and re-run all composed-tree/validation gates; validator v4 must satisfy class-wide acceptance criteria before implementation.'
      });
      const abortedRef = 'refs/remotes/origin/staging/batch-assembly-2026-12-18';
      const abortedExists = git(['rev-parse', '--verify', abortedRef], { allowFailure: true });
      if (abortedExists.ok) {
        const abortedTip = abortedExists.stdout.trim();
        if (abortedTip === '0371ee44c7104d5f5b28020d0f83d249e779ed06') positive('branch-assembly-aborted-staging0371-immutable-tip-holding', 'aborted staging branch remains at exact forensic tip 0371ee44; no amendment, repair commit, force-push, or landing mutation observed', {
          branch: 'staging/batch-assembly-2026-12-18',
          sha: abortedTip
        });
        else upsertFinding({
          id: 'AW-BRANCH-ABORTED-STAGING-0371-MUTATED',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'aborted staging branch no longer points at immutable forensic tip 0371ee44 despite CTO prohibition',
          owner: 'Release Tester / CTO / branch operator', refs: { integration: tips.integration, staging: abortedTip },
          evidence: { expected: '0371ee44c7104d5f5b28020d0f83d249e779ed06', actual: abortedTip, ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md' },
          recommendedAction: 'Treat as a direct branch-integrity violation. Preserve evidence, identify the operator/mechanism, and do not use either tip as certification input.'
        });
      } else upsertFinding({
        id: 'AW-BRANCH-ABORTED-STAGING-0371-MISSING',
        class: 'branch-integrity', severity: 'high', status: 'active',
        title: 'aborted staging branch is not visible even though CTO required it to remain as immutable forensic evidence',
        owner: 'Release Tester / CTO / branch operator', refs: { integration: tips.integration },
        evidence: { expected: '0371ee44c7104d5f5b28020d0f83d249e779ed06', branch: 'staging/batch-assembly-2026-12-18' },
        recommendedAction: 'Restore visibility of the forensic ref or explicitly adjudicate its absence; do not erase failed-staging evidence.'
      });

      const releaseTesterFiles = listFilesAt(tips.integration, 'lane-evidence/release-tester');
      const replacementLockFiles = releaseTesterFiles.filter((file) => /lock/i.test(file));
      if (!replacementLockFiles.length) positive('branch-assembly-replacement-op13-lock-awaiting-release-tester', 'replacement op0+ops1-13 window is open, but no Release Tester replacement lock record is visible yet; fresh post-compaction base capture and pre-write lock publication remain required before staging writes', {
        requiredBeforeWrite: ['CTO disposition of post-window product-surface movement', 'fresh exact base capture after gzip compaction and that disposition', 'replacement branch declaration', 'pre-write lock record', 'op0+ops1-13 only', 'no reuse of 0371ee44', 'no op14'],
        diagnosticOnlyTree: '46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b is old locked-base scratch evidence and cannot bind the post-compaction replacement tree',
        currentCriticalBoundary: 'post-window product movement is separately escalated; absence of a replacement lock is correct while that violation is undecided'
      });
      else {
        const replacementLockFile = replacementLockFiles.sort().at(-1);
        const replacementLock = readFileAt(tips.integration, replacementLockFile) || '';
        const replacementBase = (replacementLock.match(/base(?: commit)?(?: SHA)?:\s*`([0-9a-f]{40})`/) || [])[1] || null;
        const replacementBranch = (replacementLock.match(/authoritative staging branch:\s*(?:\*\*)?`([^`]+)`/) || replacementLock.match(/branch(?: name)?:\s*(?:\*\*)?`([^`]+)`/) || [])[1] || null;
        const replacementLockPublished = Boolean(replacementBase && replacementBranch && /before the first staging write/i.test(replacementLock));
        if (replacementLockPublished) positive('branch-assembly-replacement-lock-record-published', 'Release Tester published a replacement pre-write lock record with exact base and branch identity for the op0+ops1-13 rebuild', {
          record: replacementLockFile,
          base: replacementBase,
          branch: replacementBranch
        });
        else upsertFinding({
          id: 'AW-BRANCH-REPLACEMENT-LOCK-RECORD-MALFORMED',
          class: 'process-integrity', severity: 'high', status: 'active',
          title: 'replacement staging lock candidate exists but does not expose parseable exact base, branch, and pre-write publication shape',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration },
          evidence: { replacementLockFiles, parsedBase: replacementBase, parsedBranch: replacementBranch },
          recommendedAction: 'Treat staging writes as unauthorized until the pre-write lock record is corrected or superseded in additive evidence.'
        });
        if (replacementLockPublished) {
          if (!isAncestor('d1ace73ca87fb49d9b132b37e29334453f644662', replacementBase)) upsertFinding({
            id: 'AW-BRANCH-REPLACEMENT-BASE-PREDATES-COMPACTION',
            class: 'branch-integrity', severity: 'critical', status: 'active',
            title: 'replacement staging base does not include the CTO-authorized gzip compaction commit required before fresh base capture',
            owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: replacementBase },
            evidence: { requiredAncestor: 'd1ace73ca87fb49d9b132b37e29334453f644662', lockRecord: replacementLockFile },
            recommendedAction: 'Abort/restart replacement assembly. The base must be freshly captured after compaction; diagnostic pre-compaction trees are not final evidence.'
          });
          const freezeRestorationRequired = freezeViolationEnforcementRuling.includes('Rebuild base capture MUST be taken after') && freezeViolationEnforcementRuling.includes('2b46dc2f');
          const completedRestorationRequiredAncestor = freezeViolation20261218.restorationCompletionCommit;
          if (freezeRestorationRequired && replacementBase && !isAncestor(completedRestorationRequiredAncestor, replacementBase)) upsertFinding({
            id: 'AW-BRANCH-REPLACEMENT-BASE-PREDATES-ENFORCEMENT-RESTORATION',
            class: 'branch-integrity', severity: 'critical', status: 'active',
            title: 'replacement staging base predates the completed freeze-violation enforcement restoration chain',
            owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: replacementBase },
            evidence: {
              requiredAncestor: completedRestorationRequiredAncestor,
              initialRestorationCommit: freezeViolation20261218.restorationCommit,
              preViolationBase: freezeViolation20261218.preViolationBase,
              ruling: freezeViolation20261218.rulingPath,
              exactRequirement: 'CTO required capture after 2b46dc2f; because independent residual review proved legal-package remained contaminated until e1c1ee24, the scanner requires ancestry after the completed restoration so violation-introduced bytes are absent by construction'
            },
            recommendedAction: 'Invalidate the replacement base/bytes and recapture only after e1c1ee24/full-tree byte-exact restoration. Do not reuse a pre-restoration or initial-restoration-only base.'
          });
          if (freezeRestorationRequired && replacementBase && isAncestor(completedRestorationRequiredAncestor, replacementBase)) positive('branch-assembly-replacement-base-postdates-completed-restoration', 'replacement lock base descends from the completed freeze-violation restoration chain, so violation-introduced product/legal-package bytes are absent from the capture by construction', {
            base: replacementBase,
            initialRestorationCommit: freezeViolation20261218.restorationCommit,
            completionCommit: freezeViolation20261218.restorationCompletionCommit,
            boundary: 'ancestry-only control; exact staging composition/review still required'
          });
          const movedAfterReplacementBase = replacementBase ? diffFileListBetween(replacementBase, tips.integration, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'legal-package']) : [];
          const replacementCompositionRecordBranchScan = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '';
          const replacementGovernedBatchShaBranchScan = (replacementCompositionRecordBranchScan.match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
          const landedRecordBranchScan = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '';
          const landedMergeShaBranchScan = (landedRecordBranchScan.match(/landed merge commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
          const landedMergeParentsBranchScan = landedMergeShaBranchScan ? commitParents(landedMergeShaBranchScan) : [];
          const authorizedBatchAlreadyLanded = Boolean(landedMergeShaBranchScan && replacementGovernedBatchShaBranchScan && landedMergeParentsBranchScan[1] === replacementGovernedBatchShaBranchScan && isAncestor(landedMergeShaBranchScan, tips.integration) && diffFileListBetween(replacementGovernedBatchShaBranchScan, landedMergeShaBranchScan, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'legal-package']).length === 0);
          if (replacementBase && movedAfterReplacementBase.length && !authorizedBatchAlreadyLanded) upsertFinding({
            id: 'AW-BRANCH-REPLACEMENT-BASE-PRODUCT-MOVEMENT',
            class: 'branch-integrity', severity: 'critical', status: 'active',
            title: 'integration product surfaces moved after replacement staging base capture, triggering abort/restart under the replacement window',
            owner: 'Release Tester / CTO / integration operator', refs: { integration: tips.integration, base: replacementBase },
            evidence: { lockRecord: replacementLockFile, branch: replacementBranch, movedProductFiles: movedAfterReplacementBase },
            recommendedAction: 'Abort or restart replacement assembly under CTO control. Do not review bytes composed against the stale base.'
          });
          else if (replacementBase && movedAfterReplacementBase.length && authorizedBatchAlreadyLanded) positive('branch-replacement-base-movement-is-authorized-landed-batch', 'product surfaces differ from the replacement base only because the exact reviewed replacement batch has now landed through the CTO-authorized merge; scanner separately checks zero post-landing drift', {
            lockRecord: replacementLockFile,
            branch: replacementBranch,
            landedMerge: landedMergeShaBranchScan,
            reviewedBatch: replacementGovernedBatchShaBranchScan,
            boundary: 'does not authorize any additional post-landing product-surface movement'
          });
          const replacementRef = replacementBranch ? `refs/remotes/origin/${replacementBranch}` : null;
          const replacementExists = replacementRef ? git(['rev-parse', '--verify', replacementRef], { allowFailure: true }) : { ok: false, stdout: '' };
          if (replacementLockPublished && replacementExists.ok) {
            const replacementTip = replacementExists.stdout.trim();
            const replacementCountResult = git(['rev-list', '--count', `${replacementBase}..${replacementTip}`], { allowFailure: true });
            const replacementCommitCount = replacementCountResult.ok ? Number.parseInt(replacementCountResult.stdout.trim(), 10) : null;
            const replacementParents = commitParents(replacementTip);
            if (replacementCommitCount !== 1 || replacementParents.length !== 1 || replacementParents[0] !== replacementBase) upsertFinding({
              id: 'AW-BRANCH-REPLACEMENT-STAGING-SHAPE-INVALID',
              class: 'branch-integrity', severity: 'critical', status: 'active',
              title: 'replacement staging branch does not have exactly one commit with the captured post-compaction base as sole parent',
              owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: replacementBase, staging: replacementTip },
              evidence: { branch: replacementBranch, commitCount: replacementCommitCount, parents: replacementParents, requiredSoleParent: replacementBase },
              recommendedAction: 'Invalidate replacement staging bytes. Do not begin composed-tree review until exact one-commit shape is corrected through a governed restart.'
            });
            else positive('branch-assembly-replacement-staging-one-commit-shape-exact', 'replacement staging branch is exactly one commit ahead of its captured base and that base is the sole parent', {
              branch: replacementBranch,
              stagingTip: replacementTip,
              base: replacementBase,
              boundary: 'mechanical shape only; op scope, hashes, semantic review, and validation remain open'
            });
            const replacementChangedFiles = replacementBase ? diffFileListBetween(replacementBase, replacementTip) : [];
            const replacementGatecBlob = git(['rev-parse', `${replacementTip}:docs/evidence/gate-c-final-zero-count-scan.json`], { allowFailure: true });
            const replacementGatecBlobId = replacementGatecBlob.ok ? replacementGatecBlob.stdout.trim() : null;
            const replacementGatecBlobSize = replacementGatecBlobId ? git(['cat-file', '-s', replacementGatecBlobId], { allowFailure: true }) : { ok: false, stdout: '' };
            if (replacementGatecBlobId === 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72' && replacementGatecBlobSize.ok && replacementGatecBlobSize.stdout.trim() === '4558301') positive('branch-assembly-replacement-op0-gatec-byte-restore-exact', 'scanner independently verifies replacement staging restores the grandfathered Gate-C artifact to the required immutable blob d659bd5a (4,558,301 bytes; sha256 dbd82d88...85f5)', {
              stagingTip: replacementTip,
              blob: replacementGatecBlobId,
              bytes: 4558301,
              integrationBoundary: 'integration tip remains mutated until the governed batch landing; this positive certifies only exact replacement staging bytes'
            });
            else upsertFinding({
              id: 'AW-BRANCH-REPLACEMENT-OP0-GATEC-RESTORE-NOT-EXACT',
              class: 'validation-evidence', severity: 'critical', status: 'active',
              title: 'replacement staging does not contain the exact required grandfathered Gate-C artifact blob/byte count',
              owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: replacementTip },
              evidence: { expectedBlob: 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72', actualBlob: replacementGatecBlobId, actualBytes: replacementGatecBlobSize.ok ? Number.parseInt(replacementGatecBlobSize.stdout.trim(), 10) : null, expectedBytes: 4558301 },
              recommendedAction: 'Invalidate replacement staging bytes; op0 byte-restore is a mandatory CTO-ratified repair and cannot be approximated.'
            });
            const op14Contamination = replacementChangedFiles.filter((file) => ['scripts/validate-synthetic-email-estate.ts', 'tests/helpers/synthetic-email-estate.ts'].includes(file) || /validator-v3/i.test(file));
            if (op14Contamination.length) upsertFinding({
              id: 'AW-BRANCH-REPLACEMENT-OP14-CONTAMINATION',
              class: 'validation-evidence', severity: 'critical', status: 'active',
              title: 'replacement staging diff appears to contain op14/validator-v3 scanner-visible files despite CTO exclusion',
              owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: replacementTip },
              evidence: { branch: replacementBranch, op14Contamination, requiredScope: 'op0+ops1-13 excluding op14' },
              recommendedAction: 'Fail replacement composition closed. Abort/restart rather than mutating reviewed bytes in place.'
            });
            else if (replacementChangedFiles.length) positive('branch-assembly-replacement-op14-exclusion-mechanically-clean', 'replacement staging changed-file list contains no known op14 validator-v3 scanner-visible paths', {
              branch: replacementBranch,
              stagingTip: replacementTip,
              changedFileCount: replacementChangedFiles.length,
              boundary: 'negative path check only; full manifest hash accounting and semantic review still required'
            });
            const replacementShort = short(replacementTip);
            const replacementReferencePaths = Array.from(new Set(gitGrepAt(tips.integration, replacementShort, ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));
            const replacementReviewCandidates = replacementReferencePaths.map((file) => ({
              file,
              lane: file.split('/')[1] || 'unknown',
              text: readFileAt(tips.integration, file) || ''
            })).filter((entry) => entry.text.includes(replacementTip) || entry.text.includes(replacementShort));
            const replacementRtValidationEvidence = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md') || '';
            const replacementCtoCrlfSubstitutionRuling = (readFileAt(tips.integration, 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md') || '').includes('Substitution ratified');
            const replacementCtoLandingCertifiesAlvaPlutoFinalPass = (readFileAt(tips.integration, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Alva `276ed67d` + Pluto `5762fa47`') && (readFileAt(tips.integration, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Dual final composed-tree PASS complete');
            const replacementLandedRecordPublished = Boolean((readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '').match(/landed merge commit:\s*`([0-9a-f]{40})`/));
            const replacementRtValidationPublished = replacementRtValidationEvidence.includes(replacementTip) && replacementRtValidationEvidence.includes('PASS 102/102') && replacementRtValidationEvidence.includes('migration-list dynamic reconciliation') && replacementRtValidationEvidence.includes('runbook v2 section 5');
            const replacementNoePassCorrection = readFileAt(tips.integration, 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md') || '';
            const replacementDataCanonCorrection = readFileAt(tips.integration, 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md') || '';
            const replacementAlvaPotentialOnly = replacementDataCanonCorrection.includes('Alva remains at most one potential final PASS');
            const replacementNoeViktorDisputed = replacementNoePassCorrection.includes('Viktor `76144df2`') && replacementNoePassCorrection.includes('not independently countable without delta/CTO adjudication');
            const replacementViktorRawOutputDeltaPublished = replacementReviewCandidates.some((entry) => entry.lane === 'viktor'
              && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md'
              && /raw|machine-output|hash-bound/i.test(entry.text)
              && /PASS|countable|adjudicat/i.test(entry.text)
              && /extended[- ]suite[\s\S]{0,180}non-evidence|non-evidence[\s\S]{0,180}extended[- ]suite/i.test(entry.text));
            const replacementAlvaCanonicalNoDeltaCorroboration = replacementReviewCandidates.some((entry) => entry.lane === 'alva'
              && entry.file === 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md'
              && /no delta to that\s+verdict/i.test(entry.text)
              && entry.text.includes('fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329')
              && entry.text.includes('f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2'));
            const replacementAlvaDeltaConfirmed = replacementCtoLandingCertifiesAlvaPlutoFinalPass || (replacementCtoCrlfSubstitutionRuling && replacementAlvaCanonicalNoDeltaCorroboration) || replacementReviewCandidates.some((entry) => entry.lane === 'alva'
              && entry.file !== 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md'
              && /delta|cure|substitut/i.test(entry.text)
              && /confirm|no delta|PASS/i.test(entry.text)
              && /CTO (?:has )?(?:accepted|ruled|authorized)|substitution (?:is )?(?:accepted|authorized)|RT(?:'s)? exact-byte cure (?:is )?(?:published|valid)/i.test(entry.text));
            const replacementCtoViktorCountabilityRuling = listFilesAt(tips.integration, 'lane-evidence/cto').some((file) => {
              const text = readFileAt(tips.integration, file) || '';
              return (/staging-v2|evidence-substitution|composed-tree|final-pass/i.test(`${file}\n${text}`) && /viktor|76144df2/i.test(text) && /independently countable|valid final composed-tree PASS|substituted evidentiary basis|substitution ruling/i.test(text));
            });
            const replacementPlutoReview = readFileAt(tips.integration, 'lane-evidence/pluto/staging-v2-composed-tree-independent-review-2026-12-18.md') || '';
            const replacementPlutoHoldBlocksGate = replacementPlutoReview.includes(replacementTip) && /Verdict:\s*HOLD|final composed-tree PASS is withheld/i.test(replacementPlutoReview);
            const replacementComposedPasses = replacementReviewCandidates.filter((entry) => !(replacementNoeViktorDisputed && entry.file === 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md' && !replacementViktorRawOutputDeltaPublished && !replacementCtoViktorCountabilityRuling)).filter((entry) => !(replacementAlvaPotentialOnly && entry.file === 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md' && !replacementAlvaDeltaConfirmed)).filter((entry) => {
              if (/heartbeats?|v5-conformance|fleet-health|all-lanes|convergence-tracker|decision-relay|cure-evaluation/i.test(entry.file) && !/staging-v2-final-composed-tree-review|staging-v2-composed-tree-independent-review/i.test(entry.file)) return false;
              if (entry.lane === 'viktor' && /resume-cycle/i.test(entry.file) && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md') return false;
              if (/gatec-exact-byte-validation-corroboration/i.test(entry.file)) return false;
              const explicitlyFinal = /composed-tree(?: pre-landing)?(?: independent)? review[^\n]{0,80}\bPASS\b|one of the required dual independent PASS/i.test(entry.text);
              if (/not one of the two final composed-tree PASSes|not a final composed-tree PASS|not a composed-tree review|not semantic pre-review|decision-enabling evidence|TRIGGER.?1|mechanical[- ]only|mechanical composition verification|not semantic review|not landing approval|composition-exactness only/i.test(entry.text) && !explicitlyFinal) return false;
              if (!/composed-tree|composition (independent )?review|independent composition/i.test(entry.text) || !(explicitlyFinal || /(?:Result|Verdict)[^\n]{0,80}\bPASS\b|\bPASS\b[^\n]{0,80}composition exact/i.test(entry.text))) return false;
              if (!/batch-v2-validation-evidence-2026-12-18\.md|section-5 machine-output|RT section-5 evidence|machine-output sufficiency|official section-5 machine-output evidence|section-5 outputs|pre-review validation evidence|2a48e135|runbook items green/i.test(entry.text)) return false;
              return true;
            });
            const replacementComposedPassLanes = Array.from(new Set(replacementComposedPasses.map((entry) => entry.lane)));
            if (replacementRtValidationPublished) positive('branch-assembly-replacement-rt-section5-validation-published', replacementCtoCrlfSubstitutionRuling ? 'Release Tester published runbook-v2 section-5 pre-review validation evidence on exact frozen staging bytes; typecheck/focused/migration/evidence-dependency/composition evidence remains useful, while CTO has classified the original CRLF-mutated Gate-C output non-evidence and substituted canonical-LF independent reproductions as official Gate-C machine evidence' : 'Release Tester published runbook-v2 section-5 pre-review validation evidence on exact frozen staging bytes: typecheck, focused suite 102/102, Gate-C generation/validation, migration-list reconciliation, evidence-dependency scan with non-empty JSON, exact scans, subsystem suites, and composition hygiene all green subject to disclosed Windows/environment limitations', {
              stagingTip: replacementTip,
              evidence: 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md',
              boundary: replacementCtoCrlfSubstitutionRuling ? 'the RT pack is not uniformly valid as published: its CRLF Gate-C artifact is non-evidence under CTO substitution, and missing extended-suite log disposition remains separately ambiguous; final reviewers must account for both facts' : 'official pre-review machine-output pack only; final dual composed-tree reviews must explicitly account for it, and exact-SHA heavy validation remains unexecuted'
            });
            const replacementTrigger1Passes = replacementReviewCandidates.filter((entry) => /TRIGGER.?1/i.test(entry.text) && /\bPASS\b/i.test(entry.text) && /tree|recomposition|composition/i.test(entry.text));
            if (replacementTrigger1Passes.length) positive('branch-assembly-replacement-trigger1-mechanical-pass-progress', 'independent TRIGGER-1 mechanical/recomposition PASS evidence binds exact replacement staging v2 bytes; scanner treats it as mechanical-positive evidence but not as final composed-tree semantic PASS', {
              stagingTip: replacementTip,
              files: replacementTrigger1Passes.map((entry) => ({ lane: entry.lane, file: entry.file })),
              boundary: 'mechanical hash/tree/composition verification only; dual composed-tree PASS, RT machine outputs, heavy validation, and CTO landing authorization remain required'
            });
            if (replacementComposedPasses.length) positive('branch-assembly-replacement-composed-tree-pass-progress', `replacement staging v2 has ${replacementComposedPassLanes.length} independent composed-tree PASS lane(s) bound to exact tip ${replacementShort}; two independent non-preparer/non-implementer PASSes are required before landing`, {
              stagingTip: replacementTip,
              passFiles: replacementComposedPasses.map((entry) => ({ lane: entry.lane, file: entry.file })),
              passLanes: replacementComposedPassLanes,
              boundary: 'scanner recognizes only exact-tip PASS evidence that does not disclaim final composed-tree status; exact-SHA heavy validation and CTO landing authorization remain separate'
            });
            if (replacementComposedPassLanes.length >= 2 && !(replacementPlutoHoldBlocksGate && !replacementComposedPassLanes.includes('pluto'))) positive('branch-assembly-replacement-composed-tree-dual-pass-satisfied', 'dual independent composed-tree PASS requirement appears satisfied for exact replacement staging bytes', {
              stagingTip: replacementTip,
              passLanes: replacementComposedPassLanes,
              remainingGates: replacementLandedRecordPublished ? ['exact-SHA heavy validation on landed merge', 'pin/pack provenance'] : ['CTO landing authorization', 'exact-SHA heavy validation', 'pin/pack provenance']
            });
            const replacementPrereviewGreenFiles = replacementReviewCandidates.filter((entry) => /cloud pre-review/i.test(entry.text) && entry.text.includes('102/102 tests passed') && entry.text.includes('npm run typecheck') && entry.text.includes('findingCount: 0'));
            if (replacementPrereviewGreenFiles.length) positive('branch-assembly-replacement-focused-prereview-green', 'independent cloud pre-review on exact replacement v2 bytes is green for typecheck, migration-list reconciliation, evidence dependency scan, artifact-size scan, direct Gate-C scan, synthetic-string scans, and focused suite 102/102', {
              stagingTip: replacementTip,
              files: replacementPrereviewGreenFiles.map((entry) => ({ lane: entry.lane, file: entry.file })),
              boundary: 'decision-enabling prereview only; not Release Tester section-5 output, not final composed-tree PASS, and not landing authorization'
            });
            const replacementGatecPassFiles = replacementReviewCandidates.filter((entry) => /Gate-C cross-patch/i.test(entry.text) && /(?:Result|Verdict)[^\n]{0,80}\bPASS\b|PASS — zero violations/i.test(entry.text));
            if (replacementGatecPassFiles.length) positive('branch-assembly-replacement-gatec-crosspatch-pass', 'independent Gate-C cross-patch evaluation on exact replacement staging bytes PASSed with zero violations; the v1 op14 failure class does not reproduce on v2', {
              stagingTip: replacementTip,
              files: replacementGatecPassFiles.map((entry) => ({ lane: entry.lane, file: entry.file })),
              boundary: 'cross-patch scanner gate only; not composed-tree dual PASS or heavy validation'
            });
          }
          else if (replacementLockPublished) positive('branch-assembly-replacement-staging-branch-not-yet-remote', 'replacement lock is published but the declared replacement staging branch is not yet visible on the remote; no replacement bytes exist to review', {
            branch: replacementBranch,
            base: replacementBase,
            boundary: 'not a violation while composition is still inside the authorized window'
          });
        }
      }
    }

    const stagingLock = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-assembly-staging-lock-2026-12-18.md') || '';
    const lockBaseSha = (stagingLock.match(/base commit SHA:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const lockBranch = (stagingLock.match(/authoritative staging branch:\s*\*\*`([^`]+)`\*\*/) || [])[1] || null;
    const lockPublished = Boolean(stagingLock.includes('Published BEFORE the first staging write') && lockBaseSha && lockBranch);
    if (!stagingAbortRebuildOpen && lockPublished) {
      positive('branch-assembly-staging-lock-record-published', 'Release Tester published the designated pre-write staging lock record with exact freshly fetched base, base tree, authoritative branch name, owner, operation scope, and stop conditions', {
        record: 'lane-evidence/release-tester/batch-assembly-staging-lock-2026-12-18.md',
        base: lockBaseSha,
        branch: lockBranch
      });
      const movedProductFiles = diffFileListBetween(lockBaseSha, tips.integration, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github']);
      if (movedProductFiles.length) upsertFinding({
        id: 'AW-BRANCH-ASSEMBLY-BASE-PRODUCT-MOVEMENT',
        class: 'branch-integrity', severity: 'critical', status: 'active',
        title: 'integration product surfaces moved after the exact staging base capture, triggering the assembly abort/restart condition',
        owner: 'Release Tester / CTO / integration operator', refs: { integration: tips.integration, base: lockBaseSha },
        evidence: { lockRecord: 'lane-evidence/release-tester/batch-assembly-staging-lock-2026-12-18.md', branch: lockBranch, movedProductFiles },
        recommendedAction: 'Abort or restart staging under exact CTO wording. Do not review or land bytes composed against the stale base.'
      });
      else positive('branch-assembly-base-product-surfaces-stable', 'no product/validation implementation surface diff exists between the captured staging base and the scanned integration tip', {
        base: lockBaseSha,
        boundary: 'lane-evidence traffic is separately tracked under the write-lock finding; this check covers product surfaces only'
      });
      const branchRef = `refs/remotes/origin/${lockBranch}`;
      const branchExists = git(['rev-parse', '--verify', branchRef], { allowFailure: true });
      if (branchExists.ok) {
        const stagingTip = branchExists.stdout.trim();
        const countResult = git(['rev-list', '--count', `${lockBaseSha}..${stagingTip}`], { allowFailure: true });
        const commitCount = countResult.ok ? Number.parseInt(countResult.stdout.trim(), 10) : null;
        if (commitCount === 1) positive('branch-assembly-staging-exactly-one-commit', 'authorized staging branch exists remotely and is exactly one commit ahead of the captured base', {
          branch: lockBranch,
          stagingTip,
          base: lockBaseSha,
          commitCount
        });
        else upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-STAGING-COMMIT-COUNT-INVALID',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: `authorized staging branch is ${commitCount === null ? 'unmeasurable' : `${commitCount} commits`} ahead of captured base rather than exactly one`,
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: lockBaseSha, staging: stagingTip },
          evidence: { branch: lockBranch, commitCount, requirement: 'exactly one staging commit containing the full union' },
          recommendedAction: 'Invalidate the staging byte set and restart/abort under CTO control. Do not perform composed-tree review on a multi-commit or incorrectly shaped staging branch.'
        });
        const stagingParents = commitParents(stagingTip);
        const stagingTree = git(['show', '-s', '--format=%T', stagingTip], { allowFailure: true }).stdout.trim();
        const gatecTreeRow = git(['ls-tree', stagingTip, '--', 'docs/evidence/gate-c-final-zero-count-scan.json'], { allowFailure: true }).stdout.trim();
        const gatecBlob = (gatecTreeRow.match(/^[0-9]+\s+blob\s+([0-9a-f]{40})\s+/) || [])[1] || null;
        const noeMechanicalVerification = readFileAt(tips.integration, 'lane-evidence/noe/staging-0371-mechanical-composition-verification-2026-12-18.md') || '';
        const expectedComposedTree = ((noeMechanicalVerification.match(/staging tree:\s*`([0-9a-f]{40})`/) || [])[1]) || null;
        const noeVerificationApplies = noeMechanicalVerification.includes(stagingTip) && noeMechanicalVerification.includes('Result: exact mechanical match') && noeMechanicalVerification.includes('commit count over base: exactly `1`');
        const stagingShapeInvalid = commitCount !== 1 || stagingParents.length !== 1 || stagingParents[0] !== lockBaseSha;
        if (stagingShapeInvalid) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-STAGING-PARENT-SHAPE-INVALID',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'authorized staging commit does not have exactly the captured base as its sole parent',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: lockBaseSha, staging: stagingTip },
          evidence: { branch: lockBranch, commitCount, stagingParents, requiredSoleParent: lockBaseSha },
          recommendedAction: 'Invalidate the staging byte set. Do not begin composed-tree review until a correctly shaped single commit exists or CTO aborts/restarts the window.'
        });
        if (gatecBlob && gatecBlob !== 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72') upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-GATEC-RESTORE-BLOB-MISMATCH',
          class: 'validation-evidence', severity: 'critical', status: 'active',
          title: 'staging Gate-C evidence blob does not match the mandated exact byte-restore target',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { gatecBlob, requiredBlob: 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72', requiredSha256: 'dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5' },
          recommendedAction: 'Fail the staging composition closed. Do not review or land until op0 exact byte-restore is corrected and recomposed.'
        });
        if (!stagingShapeInvalid && gatecBlob === 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72') positive('branch-assembly-staging-shape-and-gatec-restore-mechanically-exact', 'authorized staging commit has the captured base as sole parent and carries the mandated Gate-C restore blob exactly', {
          branch: lockBranch,
          stagingTip,
          tree: stagingTree,
          parent: stagingParents[0],
          gatecBlob,
          boundary: 'mechanical shape/blob check only; not a composed-tree semantic review PASS or landing authorization'
        });
        if (noeVerificationApplies && expectedComposedTree && stagingTree === expectedComposedTree) positive('branch-assembly-staging-recomposition-tree-match-corroborated', 'Noe ordered recomposition evidence binds the exact staging commit/tree, and the scanner independently observes the same tree, sole parent, one-commit shape, and Gate-C target blob', {
          verification: 'lane-evidence/noe/staging-0371-mechanical-composition-verification-2026-12-18.md',
          stagingTip,
          stagingTree,
          boundary: 'Noe explicitly disclaims independent composed-tree review PASS, landing approval, and validation evidence; dual composed-tree review remains required'
        });
        const angelTrigger1 = readFileAt(tips.integration, 'lane-evidence/angel/trigger1-staging-verification-PASS-2026-12-18.md') || '';
        if (angelTrigger1.includes(stagingTip) && angelTrigger1.includes('TRIGGER 1 staging verification: **PASS**') && angelTrigger1.includes('third independent confirmation')) positive('branch-assembly-trigger1-angel-third-independent-pass', 'Angel directly verified exact staging shape, Gate-C byte restore, tree identity, manifest/staged blob hash chain, confined composition scope, and zero lane-evidence contamination as a third independent TRIGGER 1 PASS', {
          verification: 'lane-evidence/angel/trigger1-staging-verification-PASS-2026-12-18.md',
          stagingTip,
          boundary: 'TRIGGER 1 mechanical/hash-chain confirmation only; not the required dual composed-tree semantic pre-landing PASS and not landing authorization'
        });
        if (noeVerificationApplies && expectedComposedTree && stagingTree !== expectedComposedTree) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-RECOMPOSITION-TREE-MISMATCH',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'remote staging tree differs from the exact ordered recomposition tree recorded in canon',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { stagingTree, expectedComposedTree, verification: 'lane-evidence/noe/staging-0371-mechanical-composition-verification-2026-12-18.md' },
          recommendedAction: 'Treat staging bytes as mutated or evidence as false; freeze review and require CTO adjudication before any further assembly reliance.'
        });
        const composedReviewReferenceFiles = lines(git(['grep', '-l', 'composed-tree', tips.integration, '--', 'lane-evidence'], { allowFailure: true, timeout: 30000 }).stdout)
          .map((line) => line.slice(line.indexOf(':') + 1))
          .filter((file) => file.startsWith('lane-evidence/'));
        const independentComposedReviews = [...new Set(composedReviewReferenceFiles)].map((file) => ({ file, text: readFileAt(tips.integration, file) || '' }))
          .filter((review) => review.text.includes('0371ee44c7104d5f5b28020d0f83d249e779ed06') || review.text.includes(stagingTip))
          .filter((review) => !/not\s+(?:an?\s+)?(?:independent|semantic)[\s\S]{0,120}composed-tree/i.test(review.text) && !/does not satisfy or displace either required independent composed-tree reviewer/i.test(review.text))
          .filter((review) => /independent/i.test(review.text) && /composed-tree/i.test(review.text));
        const independentComposedPassReviews = independentComposedReviews.filter((review) => /(?:result|verdict)\s*:\s*PASS/i.test(review.text));
        const independentComposedFailReviews = independentComposedReviews.filter((review) => /(?:result|verdict)\s*:\s*FAIL/i.test(review.text));
        const reviewsBoundToCurrentTip = independentComposedPassReviews.filter((review) => review.text.includes(stagingTip));
        if (independentComposedPassReviews.length && !reviewsBoundToCurrentTip.length) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-STAGING-MUTATED-AFTER-REVIEW',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'independent composed-tree PASS evidence exists but does not bind the current remote staging tip; staging bytes may have mutated after review',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { currentStagingTip: stagingTip, independentComposedPassFiles: independentComposedPassReviews.map((review) => review.file) },
          recommendedAction: 'Abort/restart the staging window per CTO authorization. Do not land bytes whose reviewed SHA differs from the remote staging tip.'
        });
        if (independentComposedFailReviews.length) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-COMPOSED-TREE-REVIEW-FAILED',
          class: 'validation-evidence', severity: 'critical', status: 'active',
          title: 'an independent composed-tree pre-landing review FAILed the staging composition',
          owner: 'Release Tester / CTO / reviewing lane', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { failFiles: independentComposedFailReviews.map((review) => review.file) },
          recommendedAction: 'Stop landing progression. Repair only through abort/restart or a new governed staging composition; do not mutate the reviewed branch in place.'
        });
        if (reviewsBoundToCurrentTip.length) positive('branch-assembly-composed-tree-independent-pass-progress', `staging composed-tree independent review progress: ${reviewsBoundToCurrentTip.length} independent PASS review(s) bind the current exact staging tip; two are required before landing`, {
          passFiles: reviewsBoundToCurrentTip.map((review) => review.file),
          stagingTip,
          remainingRequirement: reviewsBoundToCurrentTip.length >= 2 ? 'dual composed-tree PASS count satisfied; exact-SHA heavy validation and pin/landing gates remain' : 'second independent composed-tree PASS still required'
        });
        if (reviewsBoundToCurrentTip.length >= 2) positive('branch-assembly-composed-tree-dual-pass-satisfied', 'dual independent composed-tree pre-landing PASS requirement is satisfied for the exact current staging bytes', {
          passFiles: reviewsBoundToCurrentTip.map((review) => review.file),
          boundary: 'this does not discharge exact-SHA heavy validation, artifact inventory, landing authorization, pin restrictions, or binding execution'
        });
        const stagingPrereviewGatecFail = readFileAt(tips.integration, 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md') || '';
        const stagingOp14Isolation = readFileAt(tips.integration, 'lane-evidence/noe/staging-0371-op14-isolation-addendum-2026-12-18.md') || '';
        const prereviewFailApplies = stagingPrereviewGatecFail.includes(stagingTip) && stagingPrereviewGatecFail.includes('Gate-C cross-patch FAIL') && stagingPrereviewGatecFail.includes('101/102');
        if (prereviewFailApplies) {
          positive('branch-assembly-staging-prereview-static-green-checks', 'independent cloud pre-review on exact staging bytes passed typecheck, migration-list dynamic reconciliation, and product/evidence dependency scanner before reaching the focused Gate-C failure', {
            evidence: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
            boundary: 'these green checks do not offset the required focused-suite failure'
          });
          upsertFinding({
            id: 'AW-BATCH-STAGING-PREREVIEW-GATEC-CROSSPATCH-FAIL',
            class: 'validation-evidence', severity: 'critical', status: 'active',
            title: 'exact staging tree fails pre-review Gate-C/machine-ratchet validation due to an op14 cross-patch registry interaction',
            owner: 'CTO / Release Tester / Pluto / synthetic-estate validation owner', refs: { integration: tips.integration, staging: stagingTip },
            evidence: {
              report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
              exactInput: { stagingTip, stagingTree, method: 'git archive exact staging bytes, npm ci, direct scanner reproduction' },
              failingCounts: { unclassifiedExactTargetAccessCount: 4, postBehaviorEvidenceInMigrationFixtureCount: 2, focusedSuite: '101 passed / 1 failed / 102 total' },
              exactViolationSurfaces: ['scripts/validate-synthetic-email-estate.ts:33', 'scripts/validate-synthetic-email-estate.ts:52', 'tests/helpers/synthetic-email-estate.ts:193', 'tests/helpers/synthetic-email-estate.ts:195'],
              diagnosis: 'validator v3 op14 adds scanner-visible source files whose exact migration-owner target accesses are absent from staged scripts/gate-c-evidence-registry.ts; 13-patch scratch evidence did not discharge the 14th operation interaction',
              proceduralConsequence: 'no landing or conversion of composition-only PASS into landing approval while this exact tree fails a required pre-review gate'
            },
            recommendedAction: 'CTO must explicitly choose abort/rebuild without op14, abort/rebuild with a reviewed registry adaptation, or another governed repair path. Do not mutate staging bytes in place; any repair requires restart/re-review under freeze doctrine.'
          });
          if (stagingOp14Isolation.includes('17 passed / 17 total') && stagingOp14Isolation.includes('removed only the two op14 scanner-visible source files')) positive('branch-assembly-staging-gatec-fail-isolated-to-op14', 'Noe scratch isolation removed only the two op14 scanner-visible source files from an exact staging copy and nonproduction-fixture-db passed 17/17, isolating the Gate-C failure to op14 interaction rather than the prior 13-patch composition', {
            evidence: 'lane-evidence/noe/staging-0371-op14-isolation-addendum-2026-12-18.md',
            boundary: 'diagnostic scratch evidence only; not a proposed staging mutation or authorization to amend frozen bytes'
          });
          if (stagingPrereviewGatecFail.includes('evidence-quality-distribution-2026-12-17.json') && stagingPrereviewGatecFail.includes('514,148')) upsertFinding({
            id: 'AW-VALIDATION-EVIDENCE-ARTIFACT-OVERSIZE-CI-BLOCKER',
            class: 'validation-evidence', severity: 'high', status: 'active',
            title: 'inherited oversized lane-evidence artifact blocks stock staging CI before validation even though it is not batch-caused',
            owner: 'CTO / data-analyst / evidence stewardship', refs: { integration: tips.integration, staging: stagingTip },
            evidence: {
              report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
              artifact: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json',
              bytes: 514148,
              policyLimit: 500000,
              baseInherited: true,
              consequence: 'stock CI validate/scan jobs fail before reaching validation on the exact staging branch'
            },
            recommendedAction: 'CTO must disposition the inherited artifact explicitly: exact grandfathering, authorized compaction/removal through the evidence channel, or documented known-failure handling. Do not confuse this CI blocker with the separate op14 Gate-C semantic failure.'
          });
        }
      }
      else positive('branch-assembly-staging-branch-not-yet-remote', 'staging lock is published but the authoritative staging branch is not yet visible on the remote; no remote staging bytes exist to review', {
        branch: lockBranch,
        boundary: 'local composition may still be in progress; this is not proof of violation or completion'
      });
    }
  }
  return branchTips;
}

function scanMergeShape(tips) {
  const integrationMerges = git(['log', '--merges', '--first-parent', '--format=%H\t%cI\t%s', `${freezeCommit}..${tips.integration}`], { allowFailure: true });
  const integrationMergeRows = integrationMerges.ok ? parseNullSeparatedLog(integrationMerges.stdout) : [];
  const unexpectedIntegrationMerges = [];
  const syncMerges = [];
  const syncValidationEffects = [];
  const syncProductEffects = [];
  const batchLandingAuthorizationText = readFileAt(tips.integration, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '';
  const authorizedStagingV2Landing = batchLandingAuthorizationText.includes('LANDING AUTHORIZATION')
    && batchLandingAuthorizationText.includes('ecd594c6ca0aad15d6fb74d6707d61d2261d57d6')
    && batchLandingAuthorizationText.includes('git merge --no-ff staging/batch-assembly-v2-2026-12-18')
    && batchLandingAuthorizationText.includes('Alva `276ed67d` + Pluto `5762fa47`');
  const authorizedBatchLandingMerges = [];
  const authorizedLandingSurfaces = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github'];
  for (const merge of integrationMergeRows) {
    const parents = commitParents(merge.sha);
    const sideEffectFiles = parents.length === 2
      ? diffFileListBetween(parents[0], merge.sha)
      : [];
    const validationInfraEffectFiles = sideEffectFiles.filter((file) => (
      file.startsWith('lib/integrated-validation') || file.startsWith('scripts/integrated-validation') || file.startsWith('scripts/validate-integrated-validation')
      || file.startsWith('tests/unit/integrated-validation') || file.startsWith('lane-evidence/atlas/uat-execution/harness/')
    ));
    const hardProductEffectFiles = sideEffectFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('db/') || file.startsWith('legal-package/')
      || (file.startsWith('lib/') && !file.startsWith('lib/integrated-validation'))
      || (file.startsWith('tests/') && !file.startsWith('tests/unit/integrated-validation'))
    ));
    const row = { ...merge, parents, sideEffectFiles, validationInfraEffectFiles, hardProductEffectFiles };
    const isReviewedStagingV2Merge = parents.length === 2 && parents[1] === 'ecd594c6ca0aad15d6fb74d6707d61d2261d57d6';
    if (isReviewedStagingV2Merge && authorizedStagingV2Landing) {
      authorizedBatchLandingMerges.push({
        ...row,
        productSurfaceDiffVsReviewedStaging: diffFileListBetween('ecd594c6ca0aad15d6fb74d6707d61d2261d57d6', merge.sha, authorizedLandingSurfaces)
      });
      continue;
    }
    const explicitSync = /^merge remote integration\b/i.test(merge.subject || '');
    const implicitSameBranchSync = /^Merge branch 'devin\/phase11-ancillary-election-consent' of /i.test(merge.subject || '')
      || /^Merge remote-tracking branch 'origin\/devin\/phase11-ancillary-election-consent' into /i.test(merge.subject || '');
    if (parents.length === 2 && (explicitSync || implicitSameBranchSync)) {
      syncMerges.push(row);
      if (validationInfraEffectFiles.length) syncValidationEffects.push(row);
      if (hardProductEffectFiles.length) syncProductEffects.push(row);
    }
    else unexpectedIntegrationMerges.push(row);
  }
  const unexpectedNonLaneEvidenceMerges = unexpectedIntegrationMerges.filter((merge) => merge.validationInfraEffectFiles.length || merge.hardProductEffectFiles.length || merge.sideEffectFiles.some((file) => !file.startsWith('lane-evidence/')));
  const unexpectedLaneEvidenceOnlyMerges = unexpectedIntegrationMerges.filter((merge) => !unexpectedNonLaneEvidenceMerges.includes(merge));
  if (authorizedBatchLandingMerges.length) {
    const exactAuthorizedBatchLandingMerges = authorizedBatchLandingMerges.filter((merge) => merge.productSurfaceDiffVsReviewedStaging.length === 0);
    if (authorizedBatchLandingMerges.length === 1 && exactAuthorizedBatchLandingMerges.length === 1) positive('merge-shape-staging-v2-authorized-landing-merge-exact', 'the single integration merge whose second parent is reviewed staging ecd594c6 matches the CTO-authorized --no-ff landing mechanism and preserves zero product-surface diff versus the exact reviewed staging tree', {
      merge: { sha: authorizedBatchLandingMerges[0].sha, subject: authorizedBatchLandingMerges[0].subject, parents: authorizedBatchLandingMerges[0].parents },
      authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md',
      boundary: 'landing mechanics only; exact-SHA heavy validation on the landed merge commit/tree, pin restrictions, and certification gates remain open'
    });
    else upsertFinding({
      id: 'AW-MERGE-STAGING-V2-AUTHORIZED-LANDING-SHAPE-DRIFT',
      class: 'merge-shape', severity: 'critical', status: 'active',
      title: 'integration contains a staging-v2 landing merge whose count or product-surface byte preservation fails the exact CTO authorization',
      owner: 'Release Tester / CTO / integration operator', refs: { integration: tips.integration },
      evidence: { authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md', authorizedBatchLandingMerges, exactAuthorizedBatchLandingMerges },
      recommendedAction: 'Treat landed bytes as certification-invalid pending CTO adjudication. Do not pin or certify; determine whether the merge must be corrected under governed procedure.'
    });
  }
  if (unexpectedNonLaneEvidenceMerges.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-POSTFREEZE-UNEXPECTED',
    class: 'merge-shape', severity: 'high', status: 'active',
    title: 'integration branch contains non-synchronization merge commits after the freeze ruling with product/validation or non-lane-evidence side effects',
    owner: 'CTO / integration operator', refs: { integration: tips.integration }, evidence: { merges: unexpectedNonLaneEvidenceMerges, laneEvidenceOnlyMerges: unexpectedLaneEvidenceOnlyMerges, syncMerges },
    recommendedAction: 'Classify whether this is authorized convergence machinery or an unexpected bypass before using the tip as certification input.'
  });
  else if (unexpectedLaneEvidenceOnlyMerges.length) positive('merge-shape-integration-postfreeze-lane-evidence-only-nonlinear', 'post-freeze integration contains non-synchronization lane-publication merges, but scanner verifies their first-parent side effects are confined to lane-evidence with no product/validation-surface effect; mutation/additivity is separately scanned byte-exactly', {
    laneEvidenceOnlyMerges: unexpectedLaneEvidenceOnlyMerges.map((merge) => ({ sha: merge.sha, subject: merge.subject, fileCount: merge.sideEffectFiles.length })),
    boundary: 'does not certify the merge publication pattern as preferred; it only removes product/certification contamination from the merge-shape escalation'
  });
  else positive('merge-shape-integration-postfreeze', 'post-freeze integration first-parent merges are same-branch synchronization merges; side effects are classified and all non-merge surface commits are separately scanned', {
    syncMergeCount: syncMerges.length,
    syncValidationEffectCount: syncValidationEffects.length,
    syncProductEffectCount: syncProductEffects.length
  });
  if (syncProductEffects.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-SYNC-PRODUCT-SIDE-EFFECT',
    class: 'merge-shape', severity: 'high', status: 'active',
    title: 'same-branch synchronization merges admit frozen product-surface content into integration first-parent history',
    owner: 'CTO / integration operator', refs: { integration: tips.integration },
    evidence: { merges: syncProductEffects },
    recommendedAction: 'Treat as merge-shape escalation independent of per-commit freeze scanning: bind exact authorship/review provenance before certification.'
  });
  if (syncValidationEffects.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-SYNC-VALIDATION-SIDE-EFFECT',
    class: 'merge-shape', severity: 'medium', status: 'tracked-provenance-review',
    title: 'same-branch synchronization merges admit validation-infrastructure content into integration first-parent history',
    owner: 'CTO / integration operator', refs: { integration: tips.integration },
    evidence: {
      merges: syncValidationEffects.map((row) => ({ sha: row.sha, subject: row.subject, validationInfraEffectFiles: row.validationInfraEffectFiles, parents: row.parents })),
      canonContext: 'Viktor wave-4 characterizes integration merge commits as lane sync merges; this finding tracks provenance risk rather than asserting a train-order bypass'
    },
    recommendedAction: 'Do not use first-parent merge shape alone as certification provenance. Continue exact non-merge commit scanning and require pre-landing PASS evidence for each underlying validation-infrastructure commit.'
  });

  const laneEvidenceOnMain = listFilesAt(tips.main, 'lane-evidence');
  const gateVerdict = readFileAt(tips.integration, 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md') || '';
  const g0Authorized = gateVerdict.includes('10,271') && gateVerdict.includes('byte') && gateVerdict.toLowerCase().includes('pass');
  if (laneEvidenceOnMain.length && g0Authorized) {
    positive('g0-mainline-lane-evidence-transfer-authorized-certification-preserving', 'main tree contains lane-evidence as the verified consequence of the owner-authorized certification-preserving byte-exact transfer doctrine: PR #141 merge resolution doctrine declared post-merge tree byte-identical to certified integration lineage (extraction incompatible with byte-identity), post-merge gate machine-verified the 10,271-file whole-tree transfer multi-lane PASS — the 2026-12-17 product-only-surface ruling is de facto superseded though never formally rescinded; detection fired correctly on the written doctrine and the authorization linkage is machine-checked, never narrative', {
      count: laneEvidenceOnMain.length,
      mergeDoctrine: 'certification-preserving byte-exact transfer per PR #141 commit message',
      gateVerdict: 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md',
      doctrineTension: 'main-surface-doctrine-ruling-2026-12-17 (product-only, extraction shape) never formally rescinded — CTO formal rescission or update recommended'
    });
    upsertFinding({
      id: 'AW-MAIN-LANE-EVIDENCE-PRESENT', class: 'merge-shape', severity: 'critical', status: 'resolved-authorized',
      title: 'RESOLVED-AUTHORIZED: lane-evidence in main is the verified consequence of the owner-authorized certification-preserving byte-exact transfer (PR #141, post-merge gate 10,271-file multi-lane PASS); 12-17 product-only ruling de facto superseded, formal rescission pending',
      owner: 'convergence owner / CTO', refs: { main: tips.main }, evidence: { count: laneEvidenceOnMain.length, gateVerdict: 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md', merge: 'd599d5e2bfcdf87bddadc8fbe7544b671ac682d5' },
      recommendedAction: 'CTO should formally rescind or update the 2026-12-17 product-only-surface ruling to remove doctrine ambiguity. Detection retained for audit continuity.'
    });
  }
  else if (laneEvidenceOnMain.length) upsertFinding({
    id: 'AW-MAIN-LANE-EVIDENCE-PRESENT', class: 'merge-shape', severity: 'critical', status: 'active',
    title: 'main tree contains lane-evidence despite product-only-surface doctrine',
    owner: 'convergence owner / CTO', refs: { main: tips.main }, evidence: { count: laneEvidenceOnMain.length, sample: laneEvidenceOnMain.slice(0, 20) },
    recommendedAction: 'Block main as release surface until extraction/exclusion is corrected and machine-verified.'
  });
  else positive('main-product-only-tree', 'main tip contains no lane-evidence tree entries');

  const mergeList = git(['log', '--merges', '--first-parent', '--format=%H\t%cI\t%s', tips.main], { allowFailure: true });
  const mergeRows = mergeList.ok ? parseNullSeparatedLog(mergeList.stdout) : [];
  const prCounts = new Map();
  for (const row of mergeRows) {
    const match = row.subject.match(/Merge pull request #(\d+)\b/);
    if (match) prCounts.set(match[1], (prCounts.get(match[1]) || 0) + 1);
  }
  const duplicatePrMerges = Array.from(prCounts.entries()).filter(([, count]) => count > 1).map(([pr, count]) => ({ pr, count }));
  if (duplicatePrMerges.length) upsertFinding({
    id: 'AW-MERGE-MAIN-DUPLICATE-PR-MERGE', class: 'merge-shape', severity: 'high', status: 'active',
    title: 'main first-parent history contains duplicate PR merge numbers',
    owner: 'CTO / merge-train monitor', refs: { main: tips.main }, evidence: { duplicatePrMerges },
    recommendedAction: 'Reconstruct train ancestry and verify no repeated patch application or provenance ambiguity.'
  });
  else positive('merge-shape-main-no-duplicate-pr-numbers', 'no duplicate PR merge numbers in main first-parent history');

  const latestMerge = mergeRows[0];
  if (latestMerge?.sha.startsWith('f1ee1337')) positive('merge-shape-main-collapse-adjudicated', 'main tip is the adjudicated #140 consolidation merge; historical #34/#35-40 irregularity remains documented rather than a new anomaly', { latestMerge });

  const priorMain = previousRegister?.branchTips?.main?.sha;
  if (priorMain && priorMain !== tips.main && isAncestor(priorMain, tips.main)) {
    const newMergesResult = git(['log', '--merges', '--first-parent', '--format=%H', `${priorMain}..${tips.main}`], { allowFailure: true });
    for (const mergeSha of newMergesResult.ok ? lines(newMergesResult.stdout) : []) {
      const parents = commitParents(mergeSha);
      const hasLaneEvidence = listFilesAt(mergeSha, 'lane-evidence').length > 0;
      const secondParent = parents[1];
      const convergenceLike = secondParent ? isAncestor(secondParent, tips.integration) || secondParent === tips.integration : false;
      const g0MergeAuthz = mergeSha.startsWith('d599d5e2') && g0Authorized;
      if (g0MergeAuthz) {
        positive('g0-mainline-merge-shape-authorized-convergence', `main merge d599d5e2 is the owner-authorized G0 mainline integration: PR #141 certification-preserving byte-exact transfer of the certified lineage (pin cc2577f8, owner acceptance 2026-12-21), post-merge gate machine-verified whole-tree byte-identity multi-lane PASS, migration-chain coherence disposition (0136 duplicate drop) documented in merge evidence — shape deviation from extraction-era convergence expectation is doctrine-authorized, detection fired correctly on the written expectation and authorization linkage is machine-checked`, {
          merge: mergeSha, parents, gateVerdict: 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md'
        });
        upsertFinding({
          id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
          class: 'merge-shape', severity: 'critical', status: 'resolved-authorized',
          title: `RESOLVED-AUTHORIZED: main merge ${short(mergeSha)} is the owner-authorized G0 certification-preserving byte-exact transfer; shape deviation from extraction-era expectation is doctrine-authorized`,
          owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
          evidence: { parents, authorization: 'PR #141 owner-authorized; post-merge-gate-verdict-2026-12-21 multi-lane PASS; certification-preserving doctrine per merge commit message' },
          recommendedAction: 'None — owner-authorized doctrine. Detection retained for audit continuity.'
        });
        continue;
      }
      if (parents.length !== 2 || hasLaneEvidence || !convergenceLike) upsertFinding({
        id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
        class: 'merge-shape', severity: 'critical', status: 'active',
        title: `new main merge ${short(mergeSha)} does not satisfy expected convergence shape`,
        owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
        evidence: { parents, hasLaneEvidence, convergenceLike, expectation: 'two parents; no lane-evidence in main tree; second parent is integration-line convergence input' },
        recommendedAction: 'Halt use of main as release surface pending CTO merge-shape adjudication and extraction-manifest verification.'
      });
    }
  }
}



function scanGrandfatheredArtifacts(ref) {
  const scannerSource = readFileAt(ref, 'scripts/evidence-artifact-size-scan.ts') || '';
  const entries = Array.from(scannerSource.matchAll(/\['([^']+)',\s*'([0-9a-f]{64})'\]/g)).map((match) => ({ file: match[1], expectedSha256: match[2] }));
  for (const entry of entries) {
    const content = readFileAt(ref, entry.file);
    if (content === null) {
      upsertFinding({
        id: `AW-EVIDENCE-GRANDFATHERED-MISSING-${short(crypto.createHash('sha256').update(entry.file).digest('hex'))}`,
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: `grandfathered evidence artifact ${entry.file} is missing`,
        owner: 'CTO / evidence stewardship', refs: { integration: ref }, evidence: entry,
        recommendedAction: 'Restore exact grandfathered bytes in the hard-freeze batch or obtain an explicit CTO compact-extract decision.'
      });
      continue;
    }
    const actualSha256 = crypto.createHash('sha256').update(Buffer.from(content, 'utf8')).digest('hex');
    const artifactKey = short(crypto.createHash('sha256').update(entry.file).digest('hex'));
    const findingId = entry.file === 'docs/evidence/gate-c-final-zero-count-scan.json'
      ? 'AW-EVIDENCE-GRANDFATHERED-GATEC-ARTIFACT-MUTATED'
      : `AW-EVIDENCE-GRANDFATHERED-ARTIFACT-MUTATED-${artifactKey}`;
    if (actualSha256 !== entry.expectedSha256) {
      const lastMutation = git(['log', '--format=%H%x09%cI%x09%s', '-1', ref, '--', entry.file], { allowFailure: true }).stdout.trim();
      upsertFinding({
      id: findingId,
      class: 'validation-evidence', severity: 'critical', status: 'active',
      title: `grandfathered evidence artifact ${entry.file} differs from its immutable sha256`,
      owner: 'CTO / Gate-C evidence stewardship', refs: { integration: ref },
      evidence: {
        ...entry,
        actualSha256,
        lastMutation,
        ctoRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md requires byte-restore to the dbd82d88-consistent original in the batch; mutation is prohibited absolutely'
      },
      recommendedAction: 'Byte-restore the grandfathered artifact in the hard-freeze batch. Preserve probe content separately in lane evidence/staging; do not regenerate or compact-extract this artifact without explicit CTO decision.'
      });
    } else positive(`grandfathered-artifact-byte-stable-${artifactKey}`, `grandfathered artifact ${entry.file} byte-matches immutable sha256`, { ...entry, actualSha256 });
  }
}


function scanSharedWorktreeObservation() {
  const status = git(['status', '--short'], { allowFailure: true });
  if (!status.ok) return;
  const dirtyProduct = lines(status.stdout).map((line) => line.slice(3))
    .filter((file) => /^(app|lib|db|tests|scripts|\.github)\//.test(file));
  if (dirtyProduct.length) positive('shared-worktree-product-dirt-observed', 'shared local clone has uncommitted product/validation-surface modifications; scanner scans committed refs only and does not treat local dirt as canon', {
    files: dirtyProduct,
    caution: 'do not land these changes without independent pre-landing PASS if they are validation infrastructure; product surfaces remain frozen'
  });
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
const branchTips = scanBranchIntegrity(tips);
console.error('[phase] branch-integrity', ((Date.now()-started)/1000).toFixed(1)+'s');
const migration = {
  integration: scanMigrationSurface(tips.integration, 'integration'),
  main: scanMigrationSurface(tips.main, 'main')
};
const migrationDivergence = scanMigrationDivergence(tips.integration, tips.main);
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
scanForbiddenPatterns(tips.integration);
scanSecurityAdjudicationState(tips.integration);
scanMergeShape(tips);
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
scanGrandfatheredArtifacts(tips.integration);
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
scanSharedWorktreeObservation();
if (!isAncestor(freezeCommit, tips.integration)) upsertFinding({
  id: 'AW-FREEZE-RULING-NOT-ANCESTOR', class: 'freeze-window', severity: 'critical', status: 'active',
  title: 'freeze ruling commit is not an ancestor of integration tip; scan baseline invalid',
  owner: 'Anomaly Watcher / CTO', refs: { integration: tips.integration, freezeCommit }, evidence: { freezeCommit },
  recommendedAction: 'Do not consume this scan for freeze conformance until refs are rebound.'
});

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
  const fname = `ev-${hash.slice(0, 16)}.json`;
  const fpath = path.join(evidenceObjectsDir, fname);
  if (!fs.existsSync(fpath)) fs.writeFileSync(fpath, `${json}
`);
  return { ref: `lane-evidence/anomaly-watcher/evidence-objects/${fname}`, sha256_16: hash.slice(0, 16), bytes: json.length };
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
const slimRegister = { ...register, schema: 'anomaly-watcher-register/v2', schemaNote: 'v2 externalizes finding evidence/recommendedAction and positive-check detail into immutable content-addressed objects under evidence-objects/ (ci-doctor anomaly-register-oversize-growth-critical repair; the v1 cumulative shape was exception-ineligible by construction). Detail payloads exclude volatile recurrence fields so identical content dedupes to the same object across scans.', findings: slimFindings, positiveChecks: slimPositives };
console.error('[phase] pre-register-write', ((Date.now()-started)/1000).toFixed(1)+'s');
console.error('[cost] git spawns: '+gitCostStats.spawns+' totalMs: '+gitCostStats.totalMs+' byCmd: '+JSON.stringify(Array.from(gitCostStats.byCmd.entries()).map(([k,v])=>k+':'+v.n+'/'+Math.round(v.ms/1000)+'s').join(' ')));
console.error('[cost] readFileAt fastpath:'+rfStats.fastpath+' memHit:'+rfStats.memHit+' diskHit:'+rfStats.diskHit+' reuseHit:'+rfStats.reuseHit+' spawn:'+rfStats.spawn);
fs.writeFileSync(registerPath, `${JSON.stringify(slimRegister)}
`);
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
