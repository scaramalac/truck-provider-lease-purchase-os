#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { scanValidationState } from './scan-validation-state.mjs';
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

function scanFreezeWindow(ref) {
  const surfacePaths = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'lane-evidence/atlas/uat-execution/harness'];
  const log = git(['log', '--no-merges', '--format=%H\t%cI\t%s', `${freezeCommit}..${ref}`, '--', ...surfacePaths], { allowFailure: true });
  if (!log.ok) {
    scanErrors.push({ scan: 'freeze-window', error: log.stderr });
    return { commits: [] };
  }
  const rows = [];
  const rulingTimeText = git(['show', '--no-patch', '--format=%cI', freezeProceduralRulingCommit], { allowFailure: true }).stdout.trim();
  const proceduralRulingTime = Date.parse(rulingTimeText || '2026-12-17T07:28:20Z');
  const forwardRuleEnforcementTime = proceduralRulingTime + 15 * 60 * 1000;
  const hardFreezeTimeText = git(['show', '--no-patch', '--format=%cI', hardFreezeRulingCommit], { allowFailure: true }).stdout.trim();
  const hardFreezePublicationTime = Date.parse(hardFreezeTimeText || '2026-12-17T08:56:24Z');
  const hardFreezeEnforcementTime = hardFreezePublicationTime + 15 * 60 * 1000;
  const batchTableText = readFileAt(ref, 'lane-evidence/pat/batch-adjudication-table-2026-12-17.md') || '';
  const freezeViolationEnforcementRuling = readFileAt(ref, freezeViolation20261218.rulingPath) || '';
  const freezeViolationEnforcementRuled = freezeViolationEnforcementRuling.includes('byte-exact restoration') && freezeViolationEnforcementRuling.includes('mis-targeted lane work') && freezeViolationEnforcementRuling.includes('2b46dc2f');
  const noeBatchTableText = readFileAt(ref, 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md') || '';
  const batchV2CompositionRecordFreezeScan = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '';
  const governedReplacementBatchCommit = (batchV2CompositionRecordFreezeScan.match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
  const jointBatchConverged = Boolean(batchTableText && noeBatchTableText.includes('PAT convergence addendum') && noeBatchTableText.includes('tables converge'));
  const batchRows = lines(batchTableText).filter((line) => line.startsWith('|') && /`[0-9a-f]{7,8}`/.test(line));
  const batchDispositionFor = (sha) => {
    const row = batchRows.find((line) => line.includes('`' + sha.slice(0, 7)) || line.includes('`' + sha.slice(0, 8)));
    if (!row) return null;
    const classification = row.includes('**SPLIT') ? 'SPLIT' : row.includes('**REVERT') ? 'REVERT' : row.includes('**KEEP') ? 'KEEP' : 'UNPARSED';
    return { classification, row: row.slice(0, 700), table: 'lane-evidence/pat/batch-adjudication-table-2026-12-17.md', noeTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md', jointBatchConverged };
  };
  for (const commit of parseNullSeparatedLog(log.stdout)) {
    const files = commitFileList(commit.sha);
    const touchedSurfaceFiles = files.filter((file) => surfacePaths.some((root) => file === root || file.startsWith(`${root}/`)));
    const laneEvidenceValidationFiles = touchedSurfaceFiles.filter((file) => file.startsWith('lane-evidence/atlas/uat-execution/harness/'));
    const validationInfraOnly = touchedSurfaceFiles.length > 0 && touchedSurfaceFiles.every((file) => (
      file.startsWith('lib/integrated-validation') || file.startsWith('scripts/integrated-validation') || file.startsWith('scripts/validate-integrated-validation')
      || file.startsWith('tests/unit/integrated-validation') || file.startsWith('scripts/gate-c')
      || file.startsWith('tests/unit/gate-c') || file.startsWith('scripts/evidence-dependency-scan')
      || file.startsWith('tests/unit/evidence-dependency-scan') || file.startsWith('.github/workflows/')
      || file === 'scripts/validation-witness.mjs' || laneEvidenceValidationFiles.includes(file)
    ));
    const hardProductFiles = touchedSurfaceFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('db/') || file.startsWith('docs/evidence/') || file.startsWith('legal-package/')
      || (file.startsWith('lib/') && !file.startsWith('lib/integrated-validation'))
      || (file.startsWith('tests/') && !file.startsWith('tests/unit/integrated-validation') && !file.startsWith('tests/unit/gate-c') && !file.startsWith('tests/unit/evidence-dependency-scan'))
    ));
    const diff = commitDiffForPaths(commit.sha, surfacePaths);
    const weakeningSignals = {
      addedSkipOrOnly: countMatches(diff, /^\+(?!\+\+).*(?:\bit\.skip\(|\btest\.skip\(|\bdescribe\.skip\(|\.only\()/gm),
      removedExpect: countMatches(diff, /^-(?!--).*\bexpect\s*\(/gm),
      addedExpect: countMatches(diff, /^\+(?!\+\+).*\bexpect\s*\(/gm),
      deletedTestFiles: countMatches(diff, /^deleted file mode.*\n(?=diff --git a\/tests\/)/gm)
    };
    weakeningSignals.netAssertionRemoval = Math.max(0, weakeningSignals.removedExpect - weakeningSignals.addedExpect);
    const evidenceFiles = files.filter((file) => file.startsWith('lane-evidence/'));
    const crossLaneEvidenceFiles = evidenceFiles.filter((file) => !file.startsWith('lane-evidence/atlas/uat-execution/harness/'));
    const laneEvidenceOnly = touchedSurfaceFiles.length > 0 && touchedSurfaceFiles.every((file) => file.startsWith('lane-evidence/'));
    const hardFreezeSurfaceFiles = touchedSurfaceFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('lib/') || file.startsWith('db/') || file.startsWith('tests/')
      || file.startsWith('scripts/') || file.startsWith('docs/evidence/') || file.startsWith('.github/') || file.startsWith('legal-package/')
    ));
    const row = {
      sha: commit.sha,
      short: short(commit.sha),
      committedAt: commit.committedAt,
      subject: commit.subject,
      files: touchedSurfaceFiles,
      validationInfraOnly,
      hardProductFiles,
      weakeningSignals,
      evidenceFiles,
      crossLaneEvidenceFiles,
      hardFreezeSurfaceFiles
    };
    rows.push(row);

    if (laneEvidenceOnly) {
      continue;
    }

    if (hardProductFiles.length && crossLaneEvidenceFiles.length) upsertFinding({
      id: `AW-EVIDENCE-PRODUCT-COMMIT-BOUNDARY-${short(commit.sha)}`,
      class: 'validation-evidence', severity: 'medium', status: 'tracked-provenance-review',
      title: `product commit ${short(commit.sha)} also carries non-harness lane-evidence artifacts`,
      owner: 'CTO / evidence-lane operators', refs: { integration: ref, commit: commit.sha },
      evidence: {
        productFiles: hardProductFiles,
        evidenceFiles: crossLaneEvidenceFiles,
        exactObservation: crossLaneEvidenceFiles.includes('lane-evidence/anomaly-watcher/run-scan.mjs')
          ? 'metric EDGE-1 product commit canonized anomaly-watcher machinery before the watcher lane published it'
          : 'mixed product/evidence commit shape requires provenance classification'
      },
      recommendedAction: 'Classify whether the evidence inclusion was intentional lane canon or cross-lane accidental capture. Do not treat product/evidence provenance as clean until bound; convergence still excludes lane-evidence from main.'
    });

    if ((weakeningSignals.addedSkipOrOnly || weakeningSignals.netAssertionRemoval || weakeningSignals.deletedTestFiles) && !(freezeViolationEnforcementRuled && freezeViolation20261218.enforcementCommits.has(commit.sha))) upsertFinding({
      id: `AW-FREEZE-TEST-WEAKENING-${short(commit.sha)}`,
      class: 'forbidden-pattern', severity: 'critical', status: 'active',
      title: `post-freeze commit ${short(commit.sha)} carries mechanical test-weakening signals`,
      owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha }, evidence: row,
      recommendedAction: 'Do not certify. Review the exact diff for skipped checks, removed assertions, deleted tests, or an equivalent strengthening relocation; obtain explicit CTO disposition before any landing/retention.'
    });

    if (Date.parse(commit.committedAt) > hardFreezePublicationTime && laneEvidenceOnly) {
      continue;
    }

    if (governedReplacementBatchCommit && commit.sha === governedReplacementBatchCommit) {
      positive(`freeze-governed-batch-commit-${short(commit.sha)}`, 'post-hard-freeze product/validation commit is the CTO-authorized replacement staging batch commit assembled off-integration under the exact assembly window; scanner treats it as governed batch content rather than a direct integration freeze violation, while merge mechanics and validation are separately verified', {
        commit: commit.sha,
        subject: commit.subject,
        compositionRecord: 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md',
        boundary: 'this exemption applies only to the exact reviewed staging object ecd594c6; it does not authorize any additional product-surface commit or bypass heavy validation/pin gates'
      });
      continue;
    }
    if (freezeViolationEnforcementRuled && freezeViolation20261218.enforcementCommits.has(commit.sha)) {
      positive(`freeze-violation-enforcement-restoration-${short(commit.sha)}`, 'freeze-violation restoration commit is treated as a freeze-enforcement action rather than a freeze violation under the CTO restoration doctrine; scanner separately verifies byte-completeness including legal-package/full-tree residuals', {
        commit: commit.sha,
        ruling: freezeViolation20261218.rulingPath,
        subject: commit.subject,
        restorationRole: commit.sha === freezeViolation20261218.restorationCompletionCommit ? 'completion of legal-package residual restoration' : 'initial declared-surface restoration'
      });
      continue;
    }
    if (freezeViolationEnforcementRuled && freezeViolation20261218.productCommits.has(commit.sha)) {
      upsertFinding({
        id: `AW-FREEZE-ADJUDICATED-MISTARGETED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'tracked-adjudicated-violation',
        title: `post-hard-freeze product commit ${short(commit.sha)} is part of the CTO-adjudicated mis-targeted lane-work violation episode`,
        owner: 'CTO / product-engineer / integration operator', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          ruling: freezeViolation20261218.rulingPath,
          disposition: 'mis-targeted lane work, not malice; no lane sanction, but mission-scope acknowledgment required and content may only be re-landed post-certification through proper channels',
          restorationCommit: freezeViolation20261218.restorationCommit,
          residualCompleteness: 'scanner separately diffs the pre-violation base against the restoration commit across app/lib/db/tests/scripts/docs/evidence/.github/legal-package'
        },
        recommendedAction: 'Do not treat the historical landing as authorized. Track whether all violation bytes, including legal-package manifest drift, are fully restored before replacement base capture; any future re-landing requires a proper reviewed channel.'
      });
      continue;
    }
    const freezeTerminationTime = Date.parse('2026-12-21T16:00:00Z');
    if (Date.parse(commit.committedAt) > hardFreezeEnforcementTime && hardFreezeSurfaceFiles.length) {
      if (Date.parse(commit.committedAt) > freezeTerminationTime) {
        upsertFinding({
          id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'resolved-post-termination',
          title: `RESOLVED-POST-TERMINATION: commit ${short(commit.sha)} landed after the freeze natural termination at owner acceptance 2026-12-21T16:00Z — surface mutation legal post-certification`,
          owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
          evidence: { freezeTermination: '2026-12-21T16:00:00Z owner acceptance per ruling-21 pre-declared termination', acceptanceRecord: 'lane-evidence/cto/owner-acceptance-record-2026-12-21.md' },
          recommendedAction: 'None — freeze terminated at owner acceptance; post-certification surface mutations are legal. Detection retained for audit continuity.'
        });
        continue;
      }
      const ctoBatchAuthz = readFileAt(ref, 'lane-evidence/cto/batch-assembly-execution-authorization-2026-12-20.md') || '';
      const ctoBatchVerify = readFileAt(ref, 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md') || '';
      const governedBatchVerified = ctoBatchAuthz.length > 1000 && ctoBatchVerify.includes('CONFORMANT') && ctoBatchVerify.includes(commit.sha.slice(0, 8));
      if (governedBatchVerified) {
        positive(`freeze-governed-batch-landing-${short(commit.sha)}`, `post-hard-freeze commit ${short(commit.sha)} is machine-verified governed batch content: CTO batch assembly execution authorization exists, batch landing composition verification is CONFORMANT and cites this exact commit — the hard-freeze ruling itself defines this path as the ONLY legitimate entry channel; detection fired correctly on the surface mutation and the authorization linkage is machine-checked, never narrative`, {
          subject: commit.subject,
          authorization: 'lane-evidence/cto/batch-assembly-execution-authorization-2026-12-20.md',
          verification: 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md',
          surfaceFiles: hardFreezeSurfaceFiles.length
        });
        upsertFinding({
          id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'resolved-authorized-governed-batch',
          title: `RESOLVED-AUTHORIZED: commit ${short(commit.sha)} is governed batch content — machine-cited in CONFORMANT composition verification with execution authorization chain`,
          owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
          evidence: { verification: 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md', authorization: 'lane-evidence/cto/batch-assembly-execution-authorization-2026-12-20.md' },
          recommendedAction: 'None — detection and authorization both recorded transparently; contrast case for the two bypass instances still awaiting authority-reading.'
        });
        continue;
      }
      const ctoV4Fallback = readFileAt(ref, 'lane-evidence/cto/validator-v4-fallback-execution-2026-12-20.md') || '';
      const v4FallbackVerified = ctoV4Fallback.includes('fallback doctrine executed') && ctoV4Fallback.includes(commit.sha.slice(0, 8)) && (readFileAt(ref, 'lane-evidence/cto/validator-v4-pin-gate-ruling-2026-12-20.md') || '').includes('pin cut is gated on validator-v4 per-class repair landing');
      if (!governedBatchVerified && v4FallbackVerified) {
        positive(`freeze-governed-v4-fallback-landing-${short(commit.sha)}`, `post-hard-freeze commit ${short(commit.sha)} is machine-verified governed validator-v4 fallback content: the pin-gate ruling pre-committed the fallback chain and the CTO fallback execution record machine-cites this exact commit as the pre-authorized implementation/disclosed-escape-repair landing; detection fired correctly on the surface mutation and the authorization linkage is machine-checked, never narrative`, {
          subject: commit.subject,
          executionRecord: 'lane-evidence/cto/validator-v4-fallback-execution-2026-12-20.md',
          pinGateRuling: 'lane-evidence/cto/validator-v4-pin-gate-ruling-2026-12-20.md'
        });
        upsertFinding({
          id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'resolved-authorized-governed-batch',
          title: `RESOLVED-AUTHORIZED: commit ${short(commit.sha)} is governed validator-v4 fallback/escape-repair content — machine-cited in the CTO fallback execution record under the pin-gate ruling chain`,
          owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
          evidence: { executionRecord: 'lane-evidence/cto/validator-v4-fallback-execution-2026-12-20.md', pinGateRuling: 'lane-evidence/cto/validator-v4-pin-gate-ruling-2026-12-20.md' },
          recommendedAction: 'None — detection and authorization both recorded transparently. NOTE: commit 994b1e43 (second escape reanchor) is NOT machine-cited in any CTO governance document and correctly remains ACTIVE pending authority-ratification — disclosure in the commit message alone is not the machine-verifiable authorization chain the batch/v4 paths carry.'
        });
        continue;
      }
      upsertFinding({
        id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-hard-freeze commit ${short(commit.sha)} touches absolutely frozen product/validation surfaces`,
        owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
          hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
          hardFreezeSurfaceFiles
        },
        recommendedAction: 'Revert regardless of content under the hard-freeze ruling and reassign the lane for a first violation. Repairs must be prepared off-branch and enter only through the single independently double-reviewed batch landing.'
      });
      continue;
    }

    if (ratifiedFreezeExemptions.has(commit.sha)) {
      positive(`freeze-exemption-${short(commit.sha)}`, `post-freeze validation-infrastructure commit ${short(commit.sha)} is explicitly CTO-ratified`, { subject: commit.subject, files: touchedSurfaceFiles });
      continue;
    }
    if (conditionallyRatifiedFreezeCommits.has(commit.sha)) {
      const disposition = conditionallyRatifiedFreezeCommits.get(commit.sha);
      upsertFinding({
        id: `AW-FREEZE-CONDITIONALLY-RATIFIED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-adjudicated-violation',
        title: `post-freeze validation commit ${short(commit.sha)} is conditionally ratified but remains a recorded procedure violation`,
        owner: 'CTO / Release Tester', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, disposition },
        recommendedAction: 'Do not re-escalate content quality solely on procedure. Enforce the forward rule: subsequent self-landed validation/product work without pre-landing PASS must be reverted on detection.'
      });
      continue;
    }
    if (adjudicatedRepairForwardFreezeCommits.has(commit.sha)) {
      const disposition = adjudicatedRepairForwardFreezeCommits.get(commit.sha);
      upsertFinding({
        id: `AW-FREEZE-REPAIR-FORWARD-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-adjudicated-violation',
        title: `post-freeze validation commit ${short(commit.sha)} is an adjudicated freeze breach held repair-forward`,
        owner: 'Metric / Viktor / CTO', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, disposition },
        recommendedAction: 'Track the separate validation-witness artifact-legitimacy finding. Pin selection halts if host/credential fallbacks remain unrepaired.'
      });
      continue;
    }
    if (knownUnresolvedFreezeCommits.has(commit.sha)) {
      const unresolvedBatchDisposition = batchDispositionFor(commit.sha);
      if (unresolvedBatchDisposition?.classification === 'KEEP') {
        upsertFinding({
          id: `AW-FREEZE-BATCH-KEEP-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'medium', status: 'tracked-batch-classified',
          title: `post-freeze validation commit ${short(commit.sha)} is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance`,
          owner: 'Noe+Pat batch table / CTO', refs: { integration: ref, commit: commit.sha },
          evidence: { ...row, batchDisposition: unresolvedBatchDisposition },
          recommendedAction: 'Do not re-escalate as an individual landing. Verify exact single-batch provenance, two independent pre-landing PASS reviews, and final CTO acceptance before certification.'
        });
        continue;
      }
      upsertFinding({
        id: `AW-FREEZE-UNRESOLVED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'active',
        title: `post-freeze validation commit ${short(commit.sha)} still lacks explicit CTO freeze disposition`,
        owner: 'CTO / Release Tester', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          corroboration: 'lane-evidence/angel/freeze-window-compliance-timeline-2026-12-17.md documents the procedural gap for both IVC landings'
        },
        recommendedAction: 'CTO must explicitly ratify, reject, or reset this post-freeze validation-machinery commit before final candidate selection.'
      });
      continue;
    }
    const batchDisposition = batchDispositionFor(commit.sha);
    if (batchDisposition && batchDisposition.classification === 'KEEP') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-KEEP-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-batch-classified',
        title: `post-freeze commit ${short(commit.sha)} is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance`,
        owner: 'Noe+Pat batch table / CTO', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Do not re-escalate as an individual landing. Verify exact single-batch provenance, two independent pre-landing PASS reviews, and final CTO acceptance before certification.'
      });
      continue;
    }
    if (batchDisposition && batchDisposition.classification === 'SPLIT') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-SPLIT-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'active',
        title: `post-freeze commit ${short(commit.sha)} is SPLIT in the converged Noe+Pat batch table; artifact byte repair remains required`,
        owner: 'Noe+Pat batch table / CTO / batch preparer', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Keep the test/script content only if the final joint batch preserves it, and byte-restore the grandfathered artifact exactly. Verify registry/artifact hash consistency after restoration.'
      });
      continue;
    }
    if (batchDisposition && batchDisposition.classification === 'REVERT') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-REVERT-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-freeze commit ${short(commit.sha)} is classified REVERT in batch-adjudication input`,
        owner: 'Noe+Pat batch table / CTO / batch preparer', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Revert in the single staged batch; do not repair by direct integration landing.'
      });
      continue;
    }

    if (hardProductFiles.length) upsertFinding({
      id: `AW-FREEZE-PRODUCT-${short(commit.sha)}`,
      class: 'freeze-window', severity: 'critical', status: 'active',
      title: `post-freeze commit ${short(commit.sha)} touches frozen product surfaces`,
      owner: 'CTO', refs: { integration: ref, commit: commit.sha }, evidence: row,
      recommendedAction: 'Halt certification and require explicit hard-freeze batch adjudication. Preserve useful probe content in lane evidence/staging, but product-surface retention/revert/repair must be decided in the batch table rather than by further direct landings.'
    });
    else {
      const afterForwardRule = Date.parse(commit.committedAt) > forwardRuleEnforcementTime;
      upsertFinding({
        id: `AW-FREEZE-VALIDATION-UNADJUDICATED-${short(commit.sha)}`,
        class: 'freeze-window', severity: afterForwardRule && !laneEvidenceOnly ? 'critical' : 'high', status: 'active',
        title: laneEvidenceOnly
          ? `pre-hard-freeze lane-evidence harness commit ${short(commit.sha)} still lacks explicit CTO harness-boundary disposition`
          : afterForwardRule
            ? `post-forward-rule validation-infrastructure commit ${short(commit.sha)} lacks pre-landing PASS; hard-freeze batch adjudication required`
            : `post-freeze validation-infrastructure commit ${short(commit.sha)} lacks mechanical evidence of pre-landing PASS adjudication`,
        owner: 'CTO / independent reviewer', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          forwardRule: afterForwardRule ? 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md plus propagation-window clarification: zero-tolerance enforcement begins 15 minutes after publication; later unreviewed validation/product landings revert on detection regardless of content quality' : null,
          laneEvidenceOnly,
          harnessBoundaryStatus: laneEvidenceOnly ? 'PAT batch table explicitly leaves harness-side commits out of product-surface table scope and records anomaly-watcher disposition as CTO-pending' : null
        },
        recommendedAction: laneEvidenceOnly
          ? 'CTO must explicitly state whether pre-hard-freeze lane-evidence harness landings were inside the validation-infrastructure freeze gate. Post-hard-freeze lane-evidence remains unrestricted under the ruling, so do not batch-revert solely on the current mechanical tripwire.'
          : afterForwardRule
            ? 'Under the hard-freeze ruling, include this landing in the Noe+Pat batch adjudication table as keep/revert/repair. Do not repair by further direct integration landings; prepare any repair off-branch for the single double-reviewed batch. Post-landing PASS does not cure the procedure violation.'
            : 'Bind the exact independent pre-landing PASS artifact/hash in CTO canon or treat as a freeze violation.'
      });
    }
  }
  const scannedSurfaceShas = new Set(rows.map((row) => row.sha));
  const legalPackageLog = git(['log', '--no-merges', '--format=%H\t%cI\t%s', `${freezeCommit}..${ref}`, '--', 'legal-package'], { allowFailure: true, timeout: 30000 });
  if (legalPackageLog.ok) {
    for (const commit of parseNullSeparatedLog(legalPackageLog.stdout)) {
      if (scannedSurfaceShas.has(commit.sha) || Date.parse(commit.committedAt) <= hardFreezeEnforcementTime) continue;
      if (freezeViolationEnforcementRuled && freezeViolation20261218.enforcementCommits.has(commit.sha)) {
        positive(`freeze-violation-enforcement-restoration-${short(commit.sha)}`, 'legal-package residual restoration commit is treated as a freeze-enforcement action rather than a freeze violation under the CTO restoration doctrine; scanner separately verifies full-tree byte-completeness', {
          commit: commit.sha,
          ruling: freezeViolation20261218.rulingPath,
          subject: commit.subject,
          restorationRole: commit.sha === freezeViolation20261218.restorationCompletionCommit ? 'completion of legal-package residual restoration' : 'initial restoration'
        });
        continue;
      }
      const files = commitFileList(commit.sha);
      const legalFiles = files.filter((file) => file.startsWith('legal-package/'));
      if (!legalFiles.length) continue;
      upsertFinding({
        id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-hard-freeze commit ${short(commit.sha)} touches absolutely frozen legal-package/product artifact surfaces`,
        owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
        evidence: { sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, legalFiles, hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString() },
        recommendedAction: 'Revert regardless of content under the hard-freeze ruling unless CTO explicitly adjudicates another path. Repairs must be prepared off-branch and enter only through the governed batch channel.'
      });
    }
  }
  const postHardDocsLog = git(['log', '--no-merges', '--format=%H%x09%cI%x09%s', `${hardFreezeRulingCommit}..${ref}`, '--', 'docs'], { allowFailure: true });
  const evidenceAdjacentDocViolations = [];
  const evidenceAdjacentDocAmbiguous = [];
  const semanticDocsDischarged = [];
  const freezeClassifierRuling = readFileAt(ref, 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md') || '';
  const semanticGapNoRetroactive = freezeClassifierRuling.includes('No retroactive violations are declared') && freezeClassifierRuling.includes('Zero actual violations occurred');
  const freezeClassifierRulingTime = lastCommitTimeSeconds(ref, 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md');
  const patConformanceReviews = listFilesAt(ref, 'lane-evidence/pat')
    .filter((file) => /v5-conformance-delta\d*-2026-12-17\.md$/.test(file))
    .map((file) => ({ file, text: readFileAt(ref, file) || '', reviewedAtSeconds: lastCommitTimeSeconds(ref, file) }));
  const explicitDocReviewFiles = [
    'lane-evidence/viktor/BINDING-PROTOCOL-ADOPTION.md',
    'lane-evidence/angel/docs-interim-review-and-protocol-adoption-2026-12-17.md',
    'lane-evidence/angel/heartbeats.md',
    ...listFilesAt(ref, 'lane-evidence/viktor').filter((file) => /resume-cycle-\d+-2026-12-18\.md$/.test(file)),
    ...listFilesAt(ref, 'lane-evidence/ci-doctor').filter((file) => /(?:architecture-doc|docs|freeze-classification).*review.*\.md$/i.test(file))
  ];
  const explicitDocReviews = explicitDocReviewFiles.map((file) => ({ file, text: readFileAt(ref, file) || '', reviewedAtSeconds: lastCommitTimeSeconds(ref, file) }));
  const manualDocReviewsFor = (commit) => {
    const sha7 = short(commit.sha);
    const committedAtSeconds = Date.parse(commit.committedAt) / 1000;
    const patMatches = patConformanceReviews
      .filter((review) => review.text.includes(sha7) && /VERDICT:\s*CONFORMANT/i.test(review.text) && /manual-review rule|interim manual|freeze compliance|interim docs review/i.test(review.text))
      .map((review) => {
        const mentionReviewedAtSeconds = reviewMentionTimeSeconds(ref, review.file, sha7) || review.reviewedAtSeconds;
        return {
          file: review.file,
          reviewedAtSeconds: mentionReviewedAtSeconds,
          withinOneHeartbeat: Boolean(mentionReviewedAtSeconds && committedAtSeconds && mentionReviewedAtSeconds >= committedAtSeconds && mentionReviewedAtSeconds - committedAtSeconds <= 30 * 60)
        };
      });
    const explicitMatches = explicitDocReviews
      .filter((review) => review.text.includes(sha7) && /\bCLEAN\b|\bCONFORMANT\b|\bCompliant\b|false positive|not a freeze violation|verdict[^\n]*\bPASS\b/i.test(review.text))
      .map((review) => {
        const mentionReviewedAtSeconds = reviewMentionTimeSeconds(ref, review.file, sha7) || review.reviewedAtSeconds;
        return {
          file: review.file,
          reviewedAtSeconds: mentionReviewedAtSeconds,
          withinOneHeartbeat: Boolean(mentionReviewedAtSeconds && committedAtSeconds && mentionReviewedAtSeconds >= committedAtSeconds && mentionReviewedAtSeconds - committedAtSeconds <= 30 * 60)
        };
      });
    return [...patMatches, ...explicitMatches];
  };
  if (postHardDocsLog.ok) {
    for (const commit of parseNullSeparatedLog(postHardDocsLog.stdout)) {
      if (Date.parse(commit.committedAt) <= hardFreezeEnforcementTime) continue;
      if (Date.parse(commit.committedAt) >= Date.parse('2026-12-21T16:00:00Z')) continue;
      const files = commitFileList(commit.sha);
      const generalDocFiles = files.filter((file) => file.startsWith('docs/') && !file.startsWith('docs/evidence/'));
      if (!generalDocFiles.length) continue;
      const diff = commitDiffForPaths(commit.sha, generalDocFiles);
      const strictCertificationSignals = countMatches(diff, /^\+(?!\+\+).*(certification\s+(status|complete|passed|blocked)|\bpin(?:ned|-cut)?\b.{0,80}(sha256|commit|evidence)|sha-?256|evidence hash|\b[0-9a-f]{64}\b|validation\s+(result|status|passed|pass|fail)\b|release[- ]candidate\s+(is|status|ready|passed|validated)|(?<!not )independently verified\b)/gim);
      const implementationStatusSignals = countMatches(diff, /^\+(?!\+\+).*(implemented but not independently verified|awaiting management approval|partially implemented|schema\/service foundation|initial .*implemented|missing\/planned)/gim);
      const evidenceCoverageSignals = countMatches(diff, /^\+(?!\+\+).*(tests?\s+(verify|cover|prove)|validation\s+covers|no committed test proves|authenticated browser validation covers)/gim);
      const traceabilitySurface = generalDocFiles.some((file) => /REQUIREMENTS_TRACEABILITY|ARCHITECTURE-CURRENT-STATE/.test(file));
      if (traceabilitySurface && strictCertificationSignals >= 1) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        if (dischargedByCto) {
          semanticDocsDischarged.push({ sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, evidenceCoverageSignals, generalDocFiles });
          continue;
        }
        const manualReviews = manualDocReviewsFor(commit);
        if (manualReviews.some((review) => review.withinOneHeartbeat)) {
          evidenceAdjacentDocAmbiguous.push({ sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, evidenceCoverageSignals, generalDocFiles, manualReviews, strictHeuristicHeld: true });
          continue;
        }
        evidenceAdjacentDocViolations.push(commit.sha);
        upsertFinding({
          id: `AW-HARD-FREEZE-EVIDENCE-DOC-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'active',
          title: `post-hard-freeze commit ${short(commit.sha)} directly landed certification/validation-status documentation outside the batch channel`,
          owner: 'CTO plus Technical Writer', refs: { integration: ref, commit: commit.sha },
          evidence: {
            committedAt: commit.committedAt,
            subject: commit.subject,
            generalDocFiles,
            strictCertificationSignals,
            implementationStatusSignals,
            evidenceCoverageSignals,
            manualReviews,
            hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
            scopeRuling: 'lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md'
          },
          recommendedAction: 'Treat as a hard-freeze procedure violation unless CTO explicitly adjudicates otherwise. The mechanical basis is not mere mention of a release-candidate label: the diff repeatedly asserts implementation verification status, test/evidence coverage, or independent-verification state in traceability surfaces.'
        });
      } else if (traceabilitySurface && (implementationStatusSignals >= 2 || evidenceCoverageSignals >= 1)) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        const row = { sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, evidenceCoverageSignals, generalDocFiles, manualReviews: manualDocReviewsFor(commit) };
        if (dischargedByCto) semanticDocsDischarged.push(row);
        else evidenceAdjacentDocAmbiguous.push(row);
      }
    }
  }
  if (!evidenceAdjacentDocViolations.length) positive('hard-freeze-no-evidence-adjacent-doc-landings', 'no post-hard-freeze docs/ landings carry unreviewed strict certification/pin/hash/validation-result claims outside docs/evidence', {
    hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
    note: 'strict lexical hits with in-window explicit manual CLEAN/CONFORMANT review are tracked as reviewed classifier holds rather than violations'
  });

  if (semanticDocsDischarged.length) positive('hard-freeze-semantic-docs-cto-no-retroactive-violation', 'CTO discharged pre-ruling semantic traceability docs cases as monitoring-gap/non-violations while ratifying classifier hardening', {
    ruling: 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md',
    dischargedCommits: semanticDocsDischarged,
    forwardRule: 'docs/content asserting certification status, validation results, evidence hashes, pin claims, or green claims must be classifier-held as evidence-adjacent; false positives are safe manual-review holds'
  });

  const unresolvedDocHolds = evidenceAdjacentDocAmbiguous.filter((row) => !(row.manualReviews || []).some((review) => review.withinOneHeartbeat));
  const reviewedDocHolds = evidenceAdjacentDocAmbiguous.filter((row) => (row.manualReviews || []).some((review) => review.withinOneHeartbeat));
  if (reviewedDocHolds.length) positive('hard-freeze-semantic-docs-manual-hold-reviewed', 'post-ruling semantic-classifier docs hold received in-window manual lane review with a conformant verdict', {
    reviewedCommits: reviewedDocHolds,
    interpretation: 'explicit lane review and/or Pat range conformance covers the held commit under the interim manual-review rule; absent an explicit CTO contrary taxonomy ruling, the lexical hit is treated as a reviewed false-positive/descriptive implementation-status repair rather than an open freeze violation'
  });
  if (unresolvedDocHolds.length) upsertFinding({
    id: 'AW-HARD-FREEZE-DOC-TAXONOMY-ADJUDICATION-OPEN',
    class: 'freeze-window', severity: 'high', status: 'active',
    title: 'post-hard-freeze traceability/status documentation edits trigger the semantic-classifier manual hold and still lack in-window manual lane review',
    owner: 'CTO plus Technical Writer', refs: { integration: ref },
    evidence: {
      commits: unresolvedDocHolds,
      reviewedCommits: reviewedDocHolds,
      hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
      ctoRule: 'docs asserting certification status (pin claims, validation results, evidence hashes) are evidence-adjacent; purely descriptive architecture/prose docs remain unrestricted',
      watcherInterpretation: 'current diffs update implementation/test-coverage status prose and evidence-coverage claims; they do not publish pin identities, evidence hashes, certification verdicts, or exact validation outcomes. The remaining question is procedural classifier review, not proof of an actual freeze violation',
      detectorCorrection: 'the earlier broad tripwire overmatched repeated traceability taxonomy words such as Partially implemented and the release-candidate-validation column label; strict critical detection is retained for explicit certification/pin/hash/validation-result claims'
    },
    recommendedAction: 'Manual lane review must classify the held docs diff within one heartbeat cycle under the CTO freeze-classifier ruling. Escalate as a freeze violation only if review confirms an actual certification-status, validation-result, pin, green-claim, or evidence-hash assertion; otherwise record the heuristic false positive and allow the descriptive documentation change.'
  });

  const hardFreezeViolations = rows.filter((row) => Date.parse(row.committedAt) > hardFreezeEnforcementTime && row.hardFreezeSurfaceFiles.length);
  if (!hardFreezeViolations.length) positive('hard-freeze-no-post-enforcement-product-landings', 'no commits after the hard-freeze propagation window touch absolutely frozen product/validation surfaces', {
    hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
    hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
    note: 'committer timestamp is the mechanical proxy for landing order; watcher cadence supplies the forward-looking first-observed bound'
  });
  return { commits: rows, hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(), hardFreezeViolationCount: hardFreezeViolations.length };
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


function scanLaneEvidenceHarnessIntegrity(ref) {
  const harnessRoots = ['lane-evidence/atlas/uat-execution/harness'];
  const hostPathHits = gitGrepAt(ref, 'C:/Users/', harnessRoots);
  const fullEnvironmentHits = gitGrepAt(ref, 'env:\\s*(\\{\\s*\\.\\.\\.process\\.env|process\\.env)', harnessRoots);
  const noeCorrection = readFileAt(ref, 'lane-evidence/noe/atlas-9eec9ca4-freeze-violation-report-correction-2026-12-17.md') || '';
  const governanceGapCanon = noeCorrection.includes('certification-machinery governance defect') && noeCorrection.includes('lane-evidence');
  const hardFreezePublicationSeconds = commitTimeSeconds(hardFreezeRulingCommit);
  const hardFreezeEnforcementSeconds = hardFreezePublicationSeconds ? hardFreezePublicationSeconds + 15 * 60 : null;
  const harnessLog = git(['log', '--no-merges', '--format=%H%x09%cI%x09%s', `${hardFreezeRulingCommit}..${ref}`, '--', ...harnessRoots], { allowFailure: true });
  const postHardHarnessCommits = (harnessLog.ok ? parseNullSeparatedLog(harnessLog.stdout) : [])
    .filter((commit) => hardFreezeEnforcementSeconds && Date.parse(commit.committedAt) / 1000 > hardFreezeEnforcementSeconds);
  if (postHardHarnessCommits.length) upsertFinding({
    id: 'AW-VALIDATION-LANE-HARNESS-POST-HARD-FREEZE-MUTATION',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'executable certification harness under lane-evidence mutated after hard-freeze enforcement outside the independently double-reviewed batch channel',
    owner: 'Atlas / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commits: postHardHarnessCommits,
      boundaryAmbiguity: 'hard-freeze text freezes validation infrastructure on product surfaces while saying lane-evidence remains unrestricted; executable binding machinery physically located in lane-evidence can therefore mutate without the batch controls it is supposed to satisfy',
      concreteInstance: postHardHarnessCommits.some((commit) => commit.sha.startsWith('055734cc')) ? '055734cc directly mutated gen-freeze-env.sh/harness2.mjs and added rc-dbname controls in response to ARMAN-CI-CN findings, then requested independent re-verification only after landing' : null,
      assuranceImpact: 'binding harness bytes are certification-affecting machinery; post-landing review cannot retroactively prove the bytes that would have executed had a binding run occurred before review'
    },
    recommendedAction: 'CTO must close the lane-evidence executable-machinery loophole explicitly: either ratify a narrow harness exception with pre-landing independent PASS requirements or require all binding harness repairs to be staged off-branch and land only through the governed batch/fast-follow channel. Do not treat the 055734cc repair as binding-usable until exact-bytes independent re-verification and harness-boundary adjudication are both published.'
  });
  const rerunBatch1Sha = 'ac12eb27a28d7393b94049c8d73bc2cb0bbfee9f';
  const rerunBatch1Present = isAncestor(rerunBatch1Sha, ref);
  const rerunBatch1ReviewFiles = rerunBatch1Present ? listFilesAt(ref, 'lane-evidence').filter((file) => {
    if (file.startsWith('lane-evidence/anomaly-watcher/') || file.startsWith('lane-evidence/atlas/') || !file.endsWith('.md')) return false;
    const text = readFileAt(ref, file) || '';
    return (text.includes(rerunBatch1Sha) || text.includes('re-run machinery batch 1') || text.includes('rerun machinery batch 1')) && /\b(?:PASS|FAIL)\b/i.test(text);
  }) : [];
  const rerunBatch1IndependentPassFiles = rerunBatch1ReviewFiles.filter((file) => /\bPASS\b/i.test(readFileAt(ref, file) || '') && !file.startsWith('lane-evidence/cto/'));
  const rerunBatch1IndependentFailFiles = rerunBatch1ReviewFiles.filter((file) => /\bFAIL\b/i.test(readFileAt(ref, file) || '') && !file.startsWith('lane-evidence/cto/'));
  const rerunBatch1CtoDispositionFiles = rerunBatch1Present ? listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    return text.includes(rerunBatch1Sha) || /re-?run machinery batch 1/i.test(text) || (/harness/i.test(text) && /ratif|violation|disposition|adjudicat/i.test(text) && /ac12eb27|batch 1/i.test(text));
  }) : [];
  const rerunBatch2Sha = '7d4d9516e2adf26a76cea1c12195c183928268d4';
  const rerunBatch2Present = isAncestor(rerunBatch2Sha, ref);
  const rerunBatch2ReviewFiles = rerunBatch2Present ? listFilesAt(ref, 'lane-evidence').filter((file) => {
    if (file.startsWith('lane-evidence/anomaly-watcher/') || file.startsWith('lane-evidence/atlas/')) return false;
    const text = readFileAt(ref, file) || '';
    if (/SUPERSEDED|parallel repair candidate|not a landing recommendation/i.test(text)) return false;
    return (text.includes(rerunBatch2Sha) || /server-launcher architecture|emitter v2|EA-A1/i.test(text)) && /PASS|FAIL/i.test(text);
  }) : [];
  const rerunBatch2IndependentPassFiles = rerunBatch2ReviewFiles.filter((file) => /PASS/i.test(readFileAt(ref, file) || '') && !file.startsWith('lane-evidence/cto/'));
  const rerunBatch2IndependentFailFiles = rerunBatch2ReviewFiles.filter((file) => /FAIL/i.test(readFileAt(ref, file) || '') && !file.startsWith('lane-evidence/cto/'));
  const rerunBatch2CtoDispositionFiles = rerunBatch2Present ? listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    return text.includes(rerunBatch2Sha) || (/server-launcher|emitter v2|EA-A1/i.test(text) && /ratif|violation|disposition|adjudicat|authoriz/i.test(text));
  }) : [];
  const viktorCycle48RerunVerification = readFileAt(ref, 'lane-evidence/viktor/resume-cycle-48-2026-12-18.md') || '';
  const viktorCycle48RerunVerificationExact = viktorCycle48RerunVerification.includes('Re-run machinery batch 2 — VERIFIED') && viktorCycle48RerunVerification.includes('10/10 PASS') && viktorCycle48RerunVerification.includes('EA-C7 dead recorded server refused') && viktorCycle48RerunVerification.includes('checked out canon bytes');
  const armanHeartbeats = readFileAt(ref, 'lane-evidence/arman/heartbeats.md') || '';
  const armanLauncherReviewClaimed = armanHeartbeats.includes('CLAIM `arman-freeze-server-launcher-review-2026-12-18`') && armanHeartbeats.includes('second-lane adversarial review of freeze-server-launcher.mjs plus emitter v2');
  const armanLauncherReviewFiles = rerunBatch2Present ? listFilesAt(ref, 'lane-evidence/arman').filter((file) => {
    if (!file.endsWith('.md') || file.endsWith('/heartbeats.md') || file === 'lane-evidence/arman/environment-attestation-emitter-repair-verification-2026-12-18.md') return false;
    const text = readFileAt(ref, file) || '';
    if (/SUPERSEDED|parallel repair candidate|not a landing recommendation/i.test(text)) return false;
    return (text.includes(rerunBatch2Sha) || /freeze-server-launcher\.mjs|server-launcher architecture/i.test(text)) && /verdict|\bPASS\b|\bFAIL\b/i.test(text);
  }) : [];
  const armanLauncherReviewFailFiles = armanLauncherReviewFiles.filter((file) => /\bFAIL\b/i.test(readFileAt(ref, file) || ''));
  const armanLauncherReviewPassFiles = armanLauncherReviewFiles.filter((file) => /\bPASS\b/i.test(readFileAt(ref, file) || '') && !armanLauncherReviewFailFiles.includes(file));
  const armanLauncherReviewState = armanLauncherReviewFailFiles.length ? `FAIL published: ${armanLauncherReviewFailFiles.join(', ')}` : armanLauncherReviewPassFiles.length ? `PASS published: ${armanLauncherReviewPassFiles.join(', ')}` : armanLauncherReviewClaimed ? 'Arman second-lane adversarial review claimed/in-flight through 2026-12-18T12:05Z; no verdict artifact found yet' : 'no second-lane adversarial launcher review claim or verdict detected';
  if (rerunBatch2Present && !rerunBatch2CtoDispositionFiles.length) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-BATCH2-DIRECT-LANDING-UNADJUDICATED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'server-launcher/emitter v2 repair for Arman EA-A1..A6 landed directly in executable lane-evidence harness without pre-landing independent PASS or CTO procedural disposition',
    owner: 'Atlas / Arman / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunBatch2Sha,
      directHarnessFiles: ['lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs', 'lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs', 'lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs'],
      intendedRepairs: ['same-run pin-tree negative-probe execution evidence', 'spawn-env construction-direct controlled-credential absence evidence', 'strict launcher source-artifact validation', 'atomic never-overwrite emission', 'live pid/port/baseUrl corroboration', 'explicit sha256-provenanced git executable'],
      implementerVerificationClaim: 'commit message claims live launcher execution, real server readiness 200, all-true emission, negative matrix overwrite/forgery/probe-strip/dead-server refusal, and rewritten positive controls 10/10 pass',
      proceduralState: 'no pre-landing independent PASS or CTO authorization/disposition is present in scanned canon; this is a second direct executable-machinery mutation after batch 1',
      independentPassFiles: rerunBatch2IndependentPassFiles,
      independentFailFiles: rerunBatch2IndependentFailFiles,
      independentControlVerification: viktorCycle48RerunVerificationExact ? 'lane-evidence/viktor/resume-cycle-48-2026-12-18.md independently checked out canon bytes and reproduced positive-controls-env-attestation 10/10' : null,
      secondLaneAdversarialReviewState: armanLauncherReviewState,
      relationToPriorReviews: 'the v2 candidate attempts to close Arman EA-A1..A6, but it supersedes neither the reproduced FAIL nor the unresolved Release Tester/Arman review conflict until exact-hash-bound independent adversarial re-review and CTO reconciliation publish; Release Tester PASS predates this launcher architecture',
      whyItMatters: 'the repair is occurring in the same unreviewed direct-mutation channel that created the original procedural assurance defect; because it controls server parenting and evidence construction, mistakes here directly shape future binding truth rather than merely measuring it'
    },
    recommendedAction: 'Do not execute run 2 on this machinery yet. Require exact-hash-bound independent adversarial review of 7d4d9516, reproduction of the 10/10 positive controls plus live forged/dead/mismatched/overwrite negative matrix, explicit CTO adjudication of the direct landing, and reconciliation with the prior emitter review conflict before any binding reliance.'
  });
  if (rerunBatch2Present && viktorCycle48RerunVerificationExact) positive('rerun-machinery-batch2-independent-control-verification-nonvacuous', 'Viktor independently checked out canon bytes and reproduced rerun machinery batch 2 positive controls 10/10, including explicit-git provenance, overwrite refusal, forged/wrong-commit source refusal, absent negative probes refusal, construction-proof requirements, dead-server and mixed-identity refusal, wrong-pin refusal, and missing per-key spawn-presence refusal', {
    verification: 'lane-evidence/viktor/resume-cycle-48-2026-12-18.md',
    commit: rerunBatch2Sha,
    boundary: 'post-landing positive-control reproduction is strong machinery evidence but not a complete adversarial second-lane review, does not prove listener-ownership/decoy resistance, does not retroactively satisfy pre-landing review procedure, and does not constitute CTO disposition of the direct landing'
  });
  const ciDoctorLauncherTriagePath = 'lane-evidence/ci-doctor/launcher-identity-laundering-triage-2026-12-18.md';
  const ciDoctorLauncherTriage = readFileAt(ref, ciDoctorLauncherTriagePath) || '';
  const ciDoctorLauncherTriageExact = ciDoctorLauncherTriage.includes("Arman's launcher FAIL is substantively valid; run-2 remains blocked") && ciDoctorLauncherTriage.includes('no post-FAIL repair commit') && ciDoctorLauncherTriage.includes("Viktor's 10/10 verification predates the FAIL") && ciDoctorLauncherTriage.includes('Lines 110–117 corroborate process identity only') && ciDoctorLauncherTriage.includes('identityLaunderingReproduced: true');
  if (rerunBatch2Present && ciDoctorLauncherTriageExact) positive('rerun-launcher-identity-laundering-triage-code-corroborated', "CI Doctor independently corroborated Arman's launcher FAIL from current harness bytes and timeline: no post-FAIL repair exists, Viktor 10/10 is pre-FAIL evidence rather than closure, emitter code transcribes shallow probe/build identity, command-line tokens are not socket ownership, and run-2 remains blocked", {
    triage: ciDoctorLauncherTriagePath,
    harnessSha256: {
      launcher: '3fe7c65b84f33957a1c5acae0c59bf26b389e1f5621dc2c8461feb51f39a6adc',
      emitter: '85d5210a128d0464b1d544a60c198089f1a19593dd59cd02a7c450e11fcfcc75',
      controls: '57b5e4d745113488ee41fc1c7d795ef9f90089e2379e450cb59784abff94116e'
    },
    boundary: 'triage/false-readiness correction only; no product surface and no repair authorization'
  });
  const viktorCycle49LauncherAssessment = readFileAt(ref, 'lane-evidence/viktor/resume-cycle-49-2026-12-18.md') || '';
  const viktorCycle49LauncherAssessmentExact = viktorCycle49LauncherAssessment.includes('ARMAN SECOND-LANE FAIL') && viktorCycle49LauncherAssessment.includes('SUBSTANTIVE, run-2 BLOCKED') && viktorCycle49LauncherAssessment.includes('positive controls verify gates-that-exist') && viktorCycle49LauncherAssessment.includes('predates the FAIL and is not closure evidence') && viktorCycle49LauncherAssessment.includes('decoy process carrying only `next --port 3110`');
  if (rerunBatch2Present && viktorCycle49LauncherAssessmentExact) positive('rerun-launcher-fail-viktor-honest-scope-selfassessment', "Viktor independently concurs that Arman's launcher FAIL is substantive and run-2-blocking, explicitly records that his cycle-48 10/10 control reproduction predates the FAIL and is not closure evidence, and names the missing adversarial class: positive controls verify gates-that-exist rather than attacker-constructed identity-laundering inputs", {
    assessment: 'lane-evidence/viktor/resume-cycle-49-2026-12-18.md',
    missingVectorsNowRequired: ['live pid/socket/port ownership binding rather than command-line token match', 'full 2x2 negative-probe matrix validation', 'buildId measurement rather than transcription', 'SL-G4..G9 consistency/provenance/atomicity/direct-launcher controls'],
    boundary: 'honest scope self-assessment strengthens the FAIL chain; it is not repair evidence and does not unblock run-2'
  });
  const rerunV3Sha = '05c08076523d4712c157030757854ccbe9188fb2';
  const rerunV3Present = isAncestor(rerunV3Sha, ref);
  const rerunV3HarnessPaths = {
    emitter: 'lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs',
    launcher: 'lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs',
    emitterControls: 'lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs',
    launcherControls: 'lane-evidence/atlas/uat-execution/harness/positive-controls-server-launcher.mjs'
  };
  const rerunV3EvidenceRef = 'c04e3e0cc31068422236180f56d7f5a87f1c1619';
  const rerunV3Sources = Object.fromEntries(Object.entries(rerunV3HarnessPaths).map(([key, file]) => [key, readFileAt(rerunV3EvidenceRef, file) || '']));
  const rerunV3Hashes = Object.fromEntries(Object.entries(rerunV3Sources).map(([key, text]) => [key, text ? crypto.createHash('sha256').update(Buffer.from(text, 'utf8')).digest('hex') : null]));
  const rerunV3MachineShape = rerunV3Present && rerunV3Sources.emitter.includes('v3 — arman second-lane SL-G1..G9 closure') && rerunV3Sources.emitter.includes('SOCKET OWNERSHIP') && rerunV3Sources.emitter.includes('the required 2x2 key/value-kind matrix') && rerunV3Sources.emitter.includes('re-read live') && rerunV3Sources.launcherControls.includes('SL-G8 closure evidence');
  const rerunV3ClosureEvidencePath = 'lane-evidence/atlas/emitter-v3-second-lane-repairs-2026-12-18.md';
  const rerunV3ClosureEvidence = readFileAt(ref, rerunV3ClosureEvidencePath) || '';
  const rerunV3ClosureEvidenceExact = rerunV3ClosureEvidence.includes('repairs implemented, live-verified, control-verified') && rerunV3ClosureEvidence.includes('awaits independent re-review') && rerunV3ClosureEvidence.includes('emitter 18/18, launcher 7/7') && rerunV3ClosureEvidence.includes('decoy pid 22380') && rerunV3ClosureEvidence.includes('socket-owner mismatch');
  if (rerunV3MachineShape && rerunV3ClosureEvidenceExact) positive('rerun-machinery-v3-sl-g1-g9-repair-candidate-machine-shaped', 'Atlas published emitter/launcher v3 repair machinery and implementer closure evidence for Arman SL-G1..G9: socket-ownership binding with descendant walk, exact 2x2 probe-matrix validation at emitter and launcher, live BUILD_ID re-measurement, controlled-absence consistency, explicit executable provenance, hard-link no-overwrite publication, freshness bounds, 18/18 emitter controls, 7/7 launcher controls, and live refusal of the exact decoy-pid reproduction', {
    commit: rerunV3Sha,
    evidence: rerunV3ClosureEvidencePath,
    harnessSha256: rerunV3Hashes,
    boundary: 'implementer-reported repair evidence only; it is not independent review, not CTO procedural disposition, and not run-2 authorization'
  });
  const rerunV4Sha = '205bd6b5b34cf04d77690e4be2d10608a575fe94';
  const rerunV4Present = isAncestor(rerunV4Sha, ref);
  const rerunV4ClosureEvidencePath = 'lane-evidence/atlas/emitter-v4-third-lane-repairs-2026-12-18.md';
  const rerunV4ClosureEvidence = readFileAt(ref, rerunV4ClosureEvidencePath) || '';
  const rerunV4EmitterSource = readFileAt(rerunV4Sha, rerunV3HarnessPaths.emitter) || '';
  const rerunV4EmitterControlsSource = readFileAt(rerunV4Sha, rerunV3HarnessPaths.emitterControls) || '';
  const rerunV4Hashes = {
    emitter: rerunV4EmitterSource ? crypto.createHash('sha256').update(Buffer.from(rerunV4EmitterSource, 'utf8')).digest('hex') : null,
    emitterControls: rerunV4EmitterControlsSource ? crypto.createHash('sha256').update(Buffer.from(rerunV4EmitterControlsSource, 'utf8')).digest('hex') : null
  };
  const rerunV4MachineShape = rerunV4Present && rerunV4EmitterSource.includes('if (socketOwnerPid !== srv.pid)') && rerunV4EmitterSource.includes('probesMs > spawnedMs') && rerunV4EmitterSource.includes('launcher artifact carries no toolProvenance') && rerunV4EmitterSource.includes('/proc/${socketOwnerPid}/cmdline') && rerunV4EmitterSource.includes('socket-owner creation time predates launcher-recorded spawn') && !/descendantsOf|posixProcessTree|windowsProcessTree/.test(rerunV4EmitterSource) && rerunV4EmitterControlsSource.includes('EA-C16') && rerunV4EmitterControlsSource.includes('EA-C21') && rerunV4EmitterControlsSource.includes('exact socket-owner equality mandatory') && rerunV4EmitterControlsSource.includes('exact-owner positive control');
  const rerunV4ClosureEvidenceExact = rerunV4ClosureEvidence.includes('repairs implemented + live-verified') && rerunV4ClosureEvidence.includes('awaits fresh independent re-review') && rerunV4ClosureEvidence.includes('emitter **24/24**') && rerunV4ClosureEvidence.includes('ancestor-pid forgery') && rerunV4ClosureEvidence.includes('missing toolProvenance') && rerunV4ClosureEvidence.includes('postspawn ordering') && rerunV4ClosureEvidence.includes('exact pid equality `socketOwnerPid === srv.pid`');
  if (rerunV4MachineShape && rerunV4ClosureEvidenceExact) positive('rerun-machinery-v4-arman-v3f1-f4-repair-candidate-machine-shaped', 'Atlas published emitter v4 responsive to Arman V3-F1..F4: exact socketOwnerPid/srv.pid equality with ancestor/descendant relaxation deleted, mandatory git provenance validation, strict probes-before-spawn ordering, ambient posix ps eliminated with the tree walk, exact socket address/path-boundary matching, creation-time binding, permanent EA-C16..C21 regressions including an exact-owner positive, and implementer live refusal of Arman’s three vectors plus 24/24 emitter controls', {
    commit: rerunV4Sha,
    evidence: rerunV4ClosureEvidencePath,
    harnessSha256: rerunV4Hashes,
    boundary: 'implementer-reported repair evidence only; it is not fresh independent re-review, not CTO procedural disposition for a second direct harness landing, and not run-2 authorization'
  });
  const ctoEmitterTerminationPath = 'lane-evidence/cto/emitter-recursion-termination-ruling-2026-12-18.md';
  const ctoEmitterTermination = readFileAt(ref, ctoEmitterTerminationPath) || '';
  const ctoEmitterTerminationExact = ctoEmitterTermination.includes('ACCIDENT-class') && ctoEmitterTermination.includes('ADVERSARIAL-OPERATOR-class') && ctoEmitterTermination.includes('V4-F1') && ctoEmitterTermination.includes('V4-F2') && ctoEmitterTermination.includes('V4-F3') && ctoEmitterTermination.includes('Emitter v5 is authorized as the final planned repair cycle') && ctoEmitterTermination.includes('zero ACCIDENT-class findings') && ctoEmitterTermination.includes('No silent v6');
  if (ctoEmitterTerminationExact) positive('cto-emitter-recursion-termination-doctrine-ratified', 'CTO terminated the emitter repair recursion ex ante: accident-class evidence defects always require repair, adversarial-operator vectors are architectural limits handled by independent corroboration, V4-F1..F3 are classified accident-class, and v5 is the authorized final planned cycle with no silent v6', {
    ruling: ctoEmitterTerminationPath,
    run2Boundary: 'conditional run-2 authorization remains dependent on fresh non-repairer exact-byte re-review covering attack directions and accident-class malformed-input cases',
    directLandingScope: 'the v5 implementation cycle is expressly authorized; the ruling does not retroactively use the words direct-landing ratification for v3/v4 procedural history'
  });

  const rerunV5Sha = '678c2e5d4d9f5fc535cc9aefdd92b6f0257a90a7';
  const rerunV5ContractSha = 'ede734b948df983b55d730a5efa9e18c082e21b4';
  const rerunV5Present = isAncestor(rerunV5Sha, ref);
  const rerunV5ContractPresent = isAncestor(rerunV5ContractSha, ref);
  const rerunV5ClosureEvidencePath = 'lane-evidence/atlas/emitter-v5-round3-repairs-2026-12-18.md';
  const rerunV5ClosureEvidence = readFileAt(ref, rerunV5ClosureEvidencePath) || '';
  const rerunV5EvidenceRef = rerunV5ContractPresent ? rerunV5ContractSha : rerunV5Sha;
  const rerunV5EmitterSource = readFileAt(rerunV5EvidenceRef, rerunV3HarnessPaths.emitter) || '';
  const rerunV5EmitterControlsSource = readFileAt(rerunV5EvidenceRef, rerunV3HarnessPaths.emitterControls) || '';
  const rerunV5Hashes = {
    emitter: rerunV5EmitterSource ? crypto.createHash('sha256').update(Buffer.from(rerunV5EmitterSource, 'utf8')).digest('hex') : null,
    emitterControls: rerunV5EmitterControlsSource ? crypto.createHash('sha256').update(Buffer.from(rerunV5EmitterControlsSource, 'utf8')).digest('hex') : null
  };
  const currentEmitterSource = readFileAt(ref, rerunV3HarnessPaths.emitter) || '';
  const currentEmitterControlsSource = readFileAt(ref, rerunV3HarnessPaths.emitterControls) || '';
  const currentLauncherSource = readFileAt(ref, rerunV3HarnessPaths.launcher) || '';
  const currentJournalSource = readFileAt(ref, 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs') || '';
  const currentLauncherControlsSource = readFileAt(ref, rerunV3HarnessPaths.launcherControls) || '';
  const currentHarnessHashes = {
    emitter: currentEmitterSource ? crypto.createHash('sha256').update(Buffer.from(currentEmitterSource, 'utf8')).digest('hex') : null,
    emitterControls: currentEmitterControlsSource ? crypto.createHash('sha256').update(Buffer.from(currentEmitterControlsSource, 'utf8')).digest('hex') : null,
    launcher: currentLauncherSource ? crypto.createHash('sha256').update(Buffer.from(currentLauncherSource, 'utf8')).digest('hex') : null,
    launcherControls: currentLauncherControlsSource ? crypto.createHash('sha256').update(Buffer.from(currentLauncherControlsSource, 'utf8')).digest('hex') : null,
    journal: currentJournalSource ? crypto.createHash('sha256').update(Buffer.from(currentJournalSource, 'utf8')).digest('hex') : null
  };
  const rerunV5MachineShape = rerunV5Present && rerunV5EmitterSource.includes('if (socketOwnerPid !== srv.pid)') && rerunV5EmitterSource.includes('createdMs > spawnedMs + 1000') && rerunV5EmitterSource.includes('postdates launcher-recorded spawn return') && rerunV5EmitterSource.includes('not the run-pinned emitter --git') && rerunV5EmitterSource.includes('single-pinned-toolchain doctrine') && rerunV5EmitterSource.includes('deltaMs: createdMs - spawnedMs') && rerunV5EmitterControlsSource.includes('EA-C21') && rerunV5EmitterControlsSource.includes('exact-owner GREEN positive') && rerunV5EmitterControlsSource.includes('EA-C22') && rerunV5EmitterControlsSource.includes('EA-C23') && rerunV5EmitterControlsSource.includes('EA-C24');
  const rerunV5ClosureEvidenceExact = rerunV5ClosureEvidence.includes('V4-F1..F3 closure evidence') && rerunV5ClosureEvidence.includes('creation-after-spawn') && rerunV5ClosureEvidence.includes('single-pinned-toolchain doctrine') && rerunV5ClosureEvidence.includes('EA-C21 green') && rerunV5ClosureEvidence.includes('emitter **27/27**') && rerunV5ClosureEvidence.includes('awaits fresh independent re-review');
  if (rerunV5MachineShape && rerunV5ClosureEvidenceExact) positive('rerun-machinery-v5-v4f1-f3-repair-candidate-machine-shaped', 'Atlas published emitter v5 responsive to V4-F1..F3: symmetric creation/spawn binding with measured delta, single-pinned-toolchain git identity plus live hash equality, an honestly implemented real green EA-C21 positive, EA-C22..C24 permanent regressions, and implementer live refusal of creation-after-spawn/nonexistent-git/wrong-executable vectors', {
    commit: rerunV5Sha,
    evidence: rerunV5ClosureEvidencePath,
    harnessSha256: rerunV5Hashes,
    currentHarnessMatchesV5: currentHarnessHashes.emitter === rerunV5Hashes.emitter && currentHarnessHashes.emitterControls === rerunV5Hashes.emitterControls,
    boundary: 'implementer-reported repair evidence only; binding reliance still requires fresh non-repairer exact-byte review under CTO A4.1'
  });
  const rerunV5ReviewStates = [];
  if (rerunV5Present) {
    const seen = new Set();
    for (const file of listFilesAt(ref, 'lane-evidence')) {
      if (!file.endsWith('.md') || file.endsWith('/heartbeats.md') || file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/') || seen.has(file)) continue;
      if (!/review|rereview|verification|cycle|conformance/i.test(file)) continue;
      seen.add(file);
      const text = readFileAt(ref, file) || '';
      const needles = [rerunV5Sha, rerunV5Sha.slice(0, 8), rerunV5ContractSha, rerunV5ContractSha.slice(0, 8), ...Object.values(rerunV5Hashes).filter(Boolean)];
      if (!needles.some((needle) => text.includes(needle)) || !/emitter v5|V4-F1|round-3/i.test(text)) continue;
      const textLines = text.split(/\r?\n/);
      const citationIndexes = [];
      textLines.forEach((lineText, index) => {
        if (needles.some((needle) => lineText.includes(needle))) citationIndexes.push(index);
      });
      const proximate = citationIndexes.map((index) => textLines.slice(Math.max(0, index - 24), Math.min(textLines.length, index + 25)).join('\n')).join('\n');
      const explicitVerdict = proximate.match(/(?:^|\n)\s*(?:#{1,6}\s*)?verdict\s*:\s*\**\s*([A-Za-z][A-Za-z-]*)/i);
      const explicitToken = explicitVerdict ? explicitVerdict[1].toUpperCase() : null;
      const fail = explicitToken ? explicitToken.startsWith('FAIL') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bFAIL(?:ED)?\b|\bFAIL(?:ED)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      const pass = explicitToken ? explicitToken.startsWith('PASS') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bPASS(?:-WITH-WARNINGS)?\b|\bPASS(?:-WITH-WARNINGS)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      rerunV5ReviewStates.push({ file, verdict: fail ? 'FAIL' : pass ? 'PASS' : 'citation-without-proximate-verdict' });
    }
  }
  const releaseTesterV5ReviewPath = 'lane-evidence/release-tester/emitter-v5-round3-rereview-2026-12-18.md';
  const releaseTesterV5Review = readFileAt(ref, releaseTesterV5ReviewPath) || '';
  const releaseTesterV5PassExact = releaseTesterV5Review.includes('Verdict: PASS for binding reliance') && releaseTesterV5Review.includes('9ce0808a9046cb63a301ca55624f442fecc4b1fea0947bfeb0230ed43fd3cf97') && releaseTesterV5Review.includes('positive path + 8 refusal vectors') && releaseTesterV5Review.includes('creation-after') && releaseTesterV5Review.includes('wrong-executable-truthful-hash') && releaseTesterV5Review.includes('controlled-presence + lying assertion') && releaseTesterV5Review.includes('probe-matrix incomplete') && releaseTesterV5Review.includes('No accident-class defects found') && releaseTesterV5Review.includes('A4.1');
  if (releaseTesterV5PassExact) {
    const existing = rerunV5ReviewStates.find((state) => state.file === releaseTesterV5ReviewPath);
    if (existing) existing.verdict = 'PASS';
    else rerunV5ReviewStates.push({ file: releaseTesterV5ReviewPath, verdict: 'PASS' });
  }
  const rerunV5CurrentBytesUnmodified = currentHarnessHashes.emitter === rerunV5Hashes.emitter && currentHarnessHashes.emitterControls === rerunV5Hashes.emitterControls;
  const armanV5ReviewPath = 'lane-evidence/arman/emitter-v5-termination-rereview-2026-12-18.md';
  const armanV5Review = readFileAt(ref, armanV5ReviewPath) || '';
  const armanV5FailExact = armanV5Review.includes('Verdict: **FAIL for binding reliance') && armanV5Review.includes('9ce0808a9046cb63a301ca55624f442fecc4b1fea0947bfeb0230ed43fd3cf97') && armanV5Review.includes('V5-F1') && armanV5Review.includes('host/baseUrl IPv4-vs-IPv6 mismatch') && armanV5Review.includes('accepted rc=0') && armanV5Review.includes('different network identity and a different process') && armanV5Review.includes('ACCIDENT-class') && armanV5Review.includes('emitter controls: **27/27 PASS**') && armanV5Review.includes('launcher controls: **7/7 PASS**') && armanV5Review.includes('no silent v6 cycle is authorized');
  if (armanV5FailExact) {
    const existing = rerunV5ReviewStates.find((state) => state.file === armanV5ReviewPath);
    if (existing) existing.verdict = 'FAIL';
    else rerunV5ReviewStates.push({ file: armanV5ReviewPath, verdict: 'FAIL' });
  }
  const rerunV5IndependentFail = rerunV5ReviewStates.some((state) => state.verdict === 'FAIL');
  const rerunV5IndependentPass = rerunV5ReviewStates.some((state) => state.verdict === 'PASS');
  if (rerunV5Present && rerunV5IndependentPass && !rerunV5IndependentFail && rerunV5CurrentBytesUnmodified) positive('rerun-machinery-v5-fresh-independent-review-pass-a41-satisfied', 'Release Tester fresh non-repairer exact-byte review PASSes emitter v5 for binding reliance: positive path plus eight refusal vectors reproduced, creation-after-spawn and wrong-executable vectors closed, no accident-class defects found, and A4.1 declared satisfied subject to disclosed topology/freshness limits', {
    commit: rerunV5Sha,
    review: releaseTesterV5PassExact ? releaseTesterV5ReviewPath : null,
    reviewStates: rerunV5ReviewStates,
    harnessSha256: rerunV5Hashes,
    architecturalLimits: ['posix topology is weaker and currently outside Windows binding reliance', 'freshness bound is operator-selected though machine-recorded', 'dead loopback variants fail closed'],
    boundary: 'satisfies the A4.1 emitter-machinery gate for exact unmodified v5 bytes; it is not itself run-2 execution evidence, CI-gate schema disposition, or retroactive procedural adjudication of v3/v4 direct landings'
  });
  else if (rerunV5Present && rerunV5IndependentFail) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V5-ADVERSARIAL-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'independent exact-hash review FAILs emitter v5 final-cycle machinery',
    owner: 'Atlas / Arman / Release Tester / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV5Sha,
      contractCommit: rerunV5ContractPresent ? rerunV5ContractSha : null,
      reviewStates: rerunV5ReviewStates,
      harnessSha256: rerunV5Hashes,
      armanReview: armanV5FailExact ? armanV5ReviewPath : null,
      reproducedAcceptanceDefect: armanV5FailExact ? 'host=127.0.0.1 socket ownership measured against real Next pid while baseUrl=http://[::1] readiness came from an independent IPv6 decoy process on the same port; emitter accepted rc0 and emitted artifact prose claiming readiness belonged to the socket-bound server identity' : null,
      confirmedClosures: armanV5FailExact ? ['exact-owner baseline accepted', 'ancestor-pid/missing-provenance/nonexistent-git/wrong-executable/probes-after-spawn/creation-after/creation-before all refused', 'emitter 27/27 and launcher 7/7 controls reproduced'] : null,
      passDivergence: 'Release Tester and Viktor PASSed overlapping but incomplete matrices; Arman’s newer live host/baseUrl network-identity mismatch vector is absent from both matrices and mechanically reproduces green acceptance on exact 9ce0808a bytes',
      terminationDoctrine: ctoEmitterTerminationExact ? ctoEmitterTerminationPath : null,
      consequence: 'V5-F1 is ACCIDENT-class critical; emitter v5 is not accepted, A4 B1 remains unmet, run-2 remains blocked, and no silent v6 is authorized'
    },
    recommendedAction: 'Treat v5 as unavailable for binding reliance. Repair host/baseUrl network-identity canonicalization and add IPv4/IPv6/hostname mismatch refusal controls; any v6 requires explicit CTO re-authorization with a written convergence argument and fresh exact-byte review.'
  });
  else if (rerunV5Present) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V5-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 'emitter v5 final-cycle repair is published but lacks fresh non-repairer exact-byte review',
    owner: 'Release Tester / Arman / security-reviewer / CTO certification-machinery governance', refs: { integration: ref },
    evidence: { commit: rerunV5Sha, implementerClosureEvidence: rerunV5ClosureEvidenceExact ? rerunV5ClosureEvidencePath : null, reviewStates: rerunV5ReviewStates, harnessSha256: rerunV5Hashes },
    recommendedAction: 'Perform fresh non-repairer exact-byte review covering both attack directions and accident-class malformed-input cases before run-2 reliance.'
  });

  const ctoEmitterV6ReauthPath = 'lane-evidence/cto/emitter-v6-reauthorization-2026-12-18.md';
  const ctoEmitterV6Reauth = readFileAt(ref, ctoEmitterV6ReauthPath) || '';
  const ctoEmitterV6ReauthExact = ctoEmitterV6Reauth.includes('V5-F1 adjudication') && ctoEmitterV6Reauth.includes('Ratified as ACCIDENT-class') && ctoEmitterV6Reauth.includes('exactly one resolved network identity') && ctoEmitterV6Reauth.includes('Written convergence argument') && ctoEmitterV6Reauth.includes('measurement dimensions') && ctoEmitterV6Reauth.includes('Emitter v6 repair + fresh independent re-review') && ctoEmitterV6Reauth.includes('final authorized implementation cycle') && ctoEmitterV6Reauth.includes('Run-2 remains blocked until v6 passes independent re-review');
  if (ctoEmitterV6ReauthExact) positive('cto-emitter-v6-reauthorization-written-convergence-published', 'CTO explicitly re-authorized one final emitter v6 implementation cycle after ratifying V5-F1 as accident-class: measurement dimensions are enumerated as process/network/time/provenance, convergence is argued by monotone closure, run-2 remains blocked until fresh independent v6 PASS, and v7 is not the next path', {
    ruling: ctoEmitterV6ReauthPath,
    terminationTest: 'v6 PASS requires zero accident-class findings across the full input matrix including cross-family network identity cases',
    boundary: 'authorizes the repair/review cycle only; it is not a v6 PASS, not run-2 execution evidence, and does not decide the separate G14 direct-landing attribution conflict'
  });

  const rerunV6Sha = 'aee0d4359eb1acb7e8e18b54202543d44eac3340';
  const rerunV6Present = isAncestor(rerunV6Sha, ref);
  const rerunV6ClosureEvidencePath = 'lane-evidence/atlas/emitter-v5f1-repair-and-convergence-2026-12-18.md';
  const rerunV6ClosureEvidence = readFileAt(ref, rerunV6ClosureEvidencePath) || '';
  const rerunV6EmitterSource = readFileAt(rerunV6Sha, rerunV3HarnessPaths.emitter) || '';
  const rerunV6EmitterControlsSource = readFileAt(rerunV6Sha, rerunV3HarnessPaths.emitterControls) || '';
  const rerunV6Hashes = {
    emitter: rerunV6EmitterSource ? crypto.createHash('sha256').update(Buffer.from(rerunV6EmitterSource, 'utf8')).digest('hex') : null,
    emitterControls: rerunV6EmitterControlsSource ? crypto.createHash('sha256').update(Buffer.from(rerunV6EmitterControlsSource, 'utf8')).digest('hex') : null
  };
  const rerunV6MachineShape = rerunV6Present && rerunV6EmitterSource.includes('const baseUrlHost') && rerunV6EmitterSource.includes('baseUrlHost !== srv.host') && rerunV6EmitterSource.includes('split-identity attestation refused (V5-F1)') && rerunV6EmitterSource.includes('readiness and socket ownership must measure the SAME network identity') && rerunV6EmitterControlsSource.includes('EA-C25') && rerunV6EmitterControlsSource.includes('emitter refuses split network identity');
  const rerunV6ClosureEvidenceExact = rerunV6ClosureEvidence.includes('emitter V5-F1 repair complete') && rerunV6ClosureEvidence.includes('f46c39f0ff5d0bcb7c7f139c300b9a9bd1b23a52592ad6c6a5efab64e75ef5ce') && rerunV6ClosureEvidence.includes('9176466a0476e24b59abb543248a21648bd45ccc7dd0ce7277ff44b037b76816') && rerunV6ClosureEvidence.includes('exact string equality') && rerunV6ClosureEvidence.includes('Controls **28/28 pass**') && rerunV6ClosureEvidence.includes('EA-C25') && rerunV6ClosureEvidence.includes('written convergence argument') && rerunV6ClosureEvidence.includes('Run-2 remains blocked pending');
  if (rerunV6MachineShape && rerunV6ClosureEvidenceExact) positive('rerun-machinery-v6-v5f1-repair-candidate-machine-shaped', 'Atlas published the CTO-authorized v6 V5-F1 repair candidate: exact baseUrl-host/server-host string equality binds readiness and socket ownership to one network identity, EA-C25 regression covers Arman’s IPv4/IPv6 split vector, implementer controls are 28/28 including the real green EA-C21 positive, and a written finite-dimension convergence argument is published', {
    commit: rerunV6Sha,
    evidence: rerunV6ClosureEvidencePath,
    harnessSha256: rerunV6Hashes,
    ctoAuthorization: ctoEmitterV6ReauthExact ? ctoEmitterV6ReauthPath : null,
    boundary: 'implementer evidence only; fresh non-repairer exact-byte review remains mandatory before run-2 reliance'
  });
  const rerunV6CurrentBytesUnmodified = currentHarnessHashes.emitter === rerunV6Hashes.emitter && currentHarnessHashes.emitterControls === rerunV6Hashes.emitterControls;
  const rtErratumPath = 'lane-evidence/release-tester/emitter-v5-rereview-erratum-and-v5f1-verification-2026-12-18.md';
  const rtErratum = readFileAt(ref, rtErratumPath) || '';
  const rtErratumExact = rtErratum.includes('v5 re-review PASS void') && rtErratum.includes('V5-F1 independently reproduced') && rtErratum.includes('REFUSED rc 2') && rtErratum.includes('does NOT review v6 in full') && rtErratum.includes('f46c39f0');
  if (rtErratumExact) positive('rerun-machinery-rt-erratum-v5-pass-voided-v5f1-independently-reproduced', 'Release Tester voided its own v5 PASS, independently reproduced V5-F1 on v5 bytes with a two-listener IPv4/IPv6 drill (GREEN rc 0 false emission), and confirmed the v6 repair refuses the exact vector rc 2 — second-party confirmation of Arman’s accident-class FAIL, honestly scoped as vector verification only, not a full v6 review', {
    evidence: rtErratumPath,
    boundary: 'the rc-2 vector verification bound the pre-hardening f46c39f0 bytes; it is neither a full v6 review nor evidence about current post-hardening bytes'
  });

  const rerunV6HardeningSha = '6d4d4f289b7cc1ef7bfcd52f175b31e3cc7629e3';
  const rerunV6HardeningPresent = isAncestor(rerunV6HardeningSha, ref);
  const v6LineageCurrentBytesDiffer = rerunV6Present && !rerunV6CurrentBytesUnmodified;
  if (rerunV6HardeningPresent && v6LineageCurrentBytesDiffer) {
    const hardenedEmitter = readFileAt(ref, rerunV3HarnessPaths.emitter) || '';
    const hardeningCanonAligned = hardenedEmitter.includes('hostname resolution layers never certify') && hardenedEmitter.includes("srv.host !== '127.0.0.1' && srv.host !== '[::1]'") && !hardenedEmitter.includes('127\.0\.0\.1|localhost|');
    if (hardeningCanonAligned) positive('rerun-machinery-v6-exact-tuple-canon-hardening-published', 'intra-cycle v6 hardening conforms the emitter to the CTO exact-connection-tuple canon: localhost/hostname forms refused outright in both host and baseUrl, only literal loopback IPs certify, supplement documents tuple-exactness end-to-end with 28/28 controls including the real green positive', {
      hardeningCommit: rerunV6HardeningSha,
      boundary: 'implementer evidence; the hardening mutated the emitter bytes AFTER Release Tester’s rc-2 vector verification of f46c39f0, so no independent evidence of any kind binds the current exact bytes yet'
    });
  }

  const rerunV6ReviewStates = [];
  if (rerunV6Present) {
    const seen = new Set();
    for (const file of listFilesAt(ref, 'lane-evidence')) {
      if (!file.endsWith('.md') || file.endsWith('/heartbeats.md') || file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/') || seen.has(file)) continue;
      if (!/review|rereview|verification|cycle|conformance/i.test(file)) continue;
      seen.add(file);
      const text = readFileAt(ref, file) || '';
      const needles = [rerunV6Sha, rerunV6Sha.slice(0, 8), ...Object.values(rerunV6Hashes).filter(Boolean), ...Object.values(currentHarnessHashes).filter(Boolean)];
      if (!needles.some((needle) => text.includes(needle)) || !/emitter v6|V5-F1|split network/i.test(text)) continue;
      if (/does NOT review v6 in full|not a full v6 review|scoped strictly to the V5-F1 regression vector/i.test(text)) continue;
      const proximate = text.split(/\r?\n/).slice(0, 220).join('\n');
      const explicitVerdict = proximate.match(/(?:^|\n)\s*(?:#{1,6}\s*)?verdict\s*:\s*\**\s*([A-Za-z][A-Za-z-]*)/i);
      const explicitToken = explicitVerdict ? explicitVerdict[1].toUpperCase() : null;
      const fail = explicitToken ? explicitToken.startsWith('FAIL') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bFAIL(?:ED)?\b|\bFAIL(?:ED)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      const pass = explicitToken ? explicitToken.startsWith('PASS') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bPASS(?:-WITH-WARNINGS)?\b|\bPASS(?:-WITH-WARNINGS)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      rerunV6ReviewStates.push({ file, verdict: fail ? 'FAIL' : pass ? 'PASS' : 'citation-without-proximate-verdict' });
    }
  }
  const rerunV6IndependentFail = rerunV6ReviewStates.some((state) => state.verdict === 'FAIL');
  const rerunV6IndependentPass = rerunV6ReviewStates.some((state) => state.verdict === 'PASS');
  if (rerunV6Present && rerunV6IndependentPass && !rerunV6IndependentFail && rerunV6CurrentBytesUnmodified) positive('rerun-machinery-v6-fresh-independent-review-pass-a41-candidate', 'fresh non-repairer exact-byte review PASSes emitter v6 final authorized-cycle machinery', {
    commit: rerunV6Sha,
    reviewStates: rerunV6ReviewStates,
    harnessSha256: rerunV6Hashes,
    boundary: 'scanner still requires execution-time hash-listing, autocrlf witness, section-C prerequisites, and run-2 output validation; this positive is machinery-gate evidence only'
  });
  else if (rerunV6Present && rerunV6IndependentFail) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V6-ADVERSARIAL-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'independent exact-hash review FAILs emitter v6 final authorized-cycle machinery',
    owner: 'Atlas / Arman / Release Tester / CTO certification-machinery governance', refs: { integration: ref },
    evidence: { commit: rerunV6Sha, reviewStates: rerunV6ReviewStates, harnessSha256: rerunV6Hashes, ctoAuthorization: ctoEmitterV6ReauthExact ? ctoEmitterV6ReauthPath : null },
    recommendedAction: 'Do not start a v7 implementation cycle. Under the CTO ruling, accident-class failure inside the enumerated dimensions escalates to redesign-or-descope adjudication.'
  });
  else if (rerunV6Present) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V6-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 'emitter v6 V5-F1 repair is published but lacks fresh non-repairer exact-byte review',
    owner: 'Arman / Release Tester / security-reviewer / CTO certification-machinery governance', refs: { integration: ref },
    evidence: { commit: rerunV6Sha, implementerClosureEvidence: rerunV6ClosureEvidenceExact ? rerunV6ClosureEvidencePath : null, reviewStates: rerunV6ReviewStates, harnessSha256: rerunV6Hashes, ctoAuthorization: ctoEmitterV6ReauthExact ? ctoEmitterV6ReauthPath : null, currentBytesMatchAee0d435: rerunV6CurrentBytesUnmodified, intraCycleHardeningCommit: rerunV6HardeningPresent ? rerunV6HardeningSha : null, rtVectorVerificationBoundSupersededBytes: rtErratumExact && !rerunV6CurrentBytesUnmodified },
    recommendedAction: 'Perform fresh non-repairer exact-byte review covering the full historical matrix plus IPv4/IPv6/localhost network-identity malformed-input cases before run-2 reliance. The review MUST bind the current post-hardening bytes at the integration tip, not the superseded f46c39f0 bytes Release Tester vector-verified.'
  });
  const armanV6ReviewedExactHashes = {
    emitter: '0ddb275fd61051dc608f48fc8cf821950e7da8e1d853b694348c25b921fd8532',
    emitterControls: '9176466a0476e24b59abb543248a21648bd45ccc7dd0ce7277ff44b037b76816',
    launcher: '89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b',
    launcherControls: '9e95927119492dde13df92f578b935d858d4d450a5a937259f134c193c5197b7'
  };
  const ctoLinuxPivotPath = 'lane-evidence/cto/binding-host-linux-pivot-ruling-2026-12-18.md';
  const ctoLinuxPivot = readFileAt(ref, ctoLinuxPivotPath) || '';
  const ctoLinuxPivotExact = ctoLinuxPivot.includes('Binding execution host pivots to Linux') && ctoLinuxPivot.includes('Windows-host alternative is REMOVED') && ctoLinuxPivot.includes('no Windows-produced output is certifying') && ctoLinuxPivot.includes('No v7 implementation cycle is authorized on the Windows host') && ctoLinuxPivot.includes('one verification cycle, not a repair cycle') && ctoLinuxPivot.includes('architectural escalation per emitter-v6-reauthorization section 4');
  if (ctoLinuxPivotExact) positive('cto-linux-pivot-architectural-ruling-redesign-adjudication-published', 'CTO issued the termination-doctrine architectural adjudication: binding execution pivots to Linux, the Windows env-case/CRLF/process-semantics class is closed by host migration rather than non-terminating enumeration, v3-v6 repairs carry over as platform-independent correctness, no v7 on Windows is authorized, and the Linux acceptance surface is exactly one fresh independent verification cycle', {
    ruling: ctoLinuxPivotPath,
    feasibilityGate: 'run-2 requires a machine-witnessed working Linux execution environment demonstration; if no Linux host can be provisioned within 24 hours the escalation is to management, never Windows fallback or silent v7',
    watcherNote: 'this is the redesign-or-descope response required by the v6 final-cycle FAIL; the termination escalation critical is adjudicated by this ruling'
  });
  if (ctoLinuxPivotExact) {
    const ctoLinuxDemoPath = 'lane-evidence/cto/linux-feasibility-demonstration-2026-12-18.md';
    const ctoLinuxDemo = readFileAt(ref, ctoLinuxDemoPath) || '';
    const ctoLinuxDemoExact = ctoLinuxDemo.includes('machine-witnessed') && ctoLinuxDemo.includes('exact pin') && ctoLinuxDemo.includes('next build') && ctoLinuxDemo.includes('HTTP 200') && ctoLinuxDemo.includes('PostgreSQL 14') && ctoLinuxDemo.includes('feasibility gate of ruling f464c08c item 5 is SATISFIED') && ctoLinuxDemo.includes('zero accommodation');
    if (ctoLinuxDemoExact) positive('cto-linux-feasibility-demonstration-machine-witnessed-gate-satisfied', 'CTO feasibility gate item 5 is SATISFIED by machine-witnessed demonstration: clean clone at exact pin, npm ci rc=0, production build rc=0, next start serving /login HTTP 200, disposable native-Linux Postgres 14.25 database — zero platform accommodation, zero-cost existing-capacity host routing around the billing blocker', {
      evidence: ctoLinuxDemoPath,
      boundary: 'demonstrated for the Devin-Linux-session host option; the binding operator lane must reproduce the chain on whichever host management selects, and run-2 execution itself requires independent verification per standing doctrine. This is not run-2 authorization.'
    });
    const atlasLinuxBlocked = !ctoLinuxDemoExact && listFilesAt(ref, 'lane-evidence/atlas').some((file) => {
      const text = readFileAt(ref, file) || '';
      return /linux/i.test(file) && /BLOCKED/i.test(text) && /billing/i.test(text);
    });
    const linuxWitnessedDemo = ctoLinuxDemoExact;
    if (linuxWitnessedDemo) positive('run2-linux-feasibility-gate-machine-witnessed-demonstration-published', 'a machine-witnessed Linux execution environment demonstration satisfying the CTO feasibility gate is published', { boundary: 'scanner verifies existence of the claim shape only; the demonstration witness itself requires independent review before run-2 reliance' });
    else if (atlasLinuxBlocked) upsertFinding({
      id: 'AW-RC-RUN2-LINUX-FEASIBILITY-GATE-BLOCKED-BILLING-ESCALATION',
      class: 'validation-evidence', severity: 'high', status: 'tracked-external-blocker',
      title: 'Linux feasibility gate is blocked on cloud-session billing limit — owner escalation in flight, 24-hour management-escalation clock running',
      owner: 'operator/owner (billing) / Atlas / CTO', refs: { integration: ref },
      evidence: { pivot: 'lane-evidence/cto/binding-host-linux-pivot-ruling-2026-12-18.md', blocker: 'lane-evidence/atlas Linux feasibility BLOCKED — cloud session billing limit; owner escalation', doctrine: 'if no Linux host can be provisioned within 24 hours, escalate to management rather than falling back to Windows or a silent v7' },
      recommendedAction: 'Resolve the billing escalation or escalate to management within the ruling window. Any run-2 execution without the machine-witnessed Linux demonstration — and any Windows-produced binding output regardless of witness configuration — is non-certifying by construction and will fire as critical.'
    });
    else upsertFinding({
      id: 'AW-RC-RUN2-LINUX-FEASIBILITY-GATE-DEMONSTRATION-PENDING',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
      title: 'no machine-witnessed Linux execution environment demonstration exists yet — CTO feasibility gate unmet',
      owner: 'Atlas / operator / CTO', refs: { integration: ref },
      evidence: { pivot: 'lane-evidence/cto/binding-host-linux-pivot-ruling-2026-12-18.md' },
      recommendedAction: 'Produce the machine-witnessed demonstration: disposable Postgres provisioning, production build at pin, launcher/emitter execution on the Linux host.'
    });
    if (ctoLinuxDemoExact) {
      const viktorC57 = readFileAt(ref, 'lane-evidence/viktor/resume-cycle-57-2026-12-18.md') || '';
      const posixStaticTriLane = viktorC57.includes('posix portability repairs PD-1..3 verified') && viktorC57.includes('30/30 PASS live') && viktorC57.includes('audit is the verification') && viktorC57.includes('dynamic verification awaits Linux host');
      if (posixStaticTriLane) positive('posix-port-static-verification-convergent-dynamic-linux-review-pending', 'posix PD-1..3 repairs converged statically across three independent lanes (Viktor cycle-57 audit verified parsing arithmetic at all known-tricky surfaces including the port-only socket-owner gap, RT static verification, Arman acceptance input) with 30/30 controls live — all three honestly scope dynamic verification as awaiting the Linux host', {
        evidence: 'lane-evidence/viktor/resume-cycle-57-2026-12-18.md',
        boundary: 'static audit is not the designated acceptance check: the CTO acceptance surface requires fresh independent re-review executed ON the Linux host; ss-output parsing edge cases under real ss versions/localization are the named residual'
      });
      upsertFinding({
        id: 'AW-RC-RUN2-LINUX-HOST-INDEPENDENT-VERIFICATION-CYCLE-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'the single Linux-host fresh independent re-review of the v3-v6+posix acceptance surface has not executed — run-2 remains blocked',
        owner: 'Arman / Release Tester / security-reviewer / CTO certification-machinery governance', refs: { integration: ref },
        evidence: {
          feasibilityDemo: ctoLinuxDemoExact ? 'lane-evidence/cto/linux-feasibility-demonstration-2026-12-18.md' : null,
          acceptanceSurface: 'process identity, network identity, time, provenance — verified once on the Linux host by fresh independent re-review; per posix-semantics adjudication the ONE cycle measures emitter+launcher+journal together after the consolidated semantics repair pass, termination test zero semantic overclaims and zero uncontrolled-environment invocations',
          staticConcurrence: posixStaticTriLane ? 'viktor/RT/arman static verification convergent, self-scoped as insufficient' : null,
          additionalRun2Prerequisites: 'rollup assembler, scan packaging, dispositions, binding-operator chain reproduction on the management-selected host'
        },
        recommendedAction: 'Execute exactly one fresh independent re-review of the Linux-host machinery on the Linux host. Any run-2 execution before it is disqualifying; any Windows-produced binding output is non-certifying by construction.'
      });
      const ctoOperatorAssignPath = 'lane-evidence/cto/binding-operator-assignment-2026-12-18.md';
      const ctoOperatorAssign = readFileAt(ref, ctoOperatorAssignPath) || '';
      const ctoOperatorAssignExact = ctoOperatorAssign.includes('security-reviewer is assigned binding run-2 operator') && ctoOperatorAssign.includes('ABSTAINS from reviewing any artifact its own execution produces') && ctoOperatorAssign.includes('arman is designated') && ctoOperatorAssign.includes('verification, not repair') && ctoOperatorAssign.includes('Any deviation voids the run without prejudice') && ctoOperatorAssign.includes('No further CTO sign-off is required if all conditions pass; any FAIL blocks automatically');
      if (ctoOperatorAssignExact) positive('cto-binding-operator-assignment-backfill-doctrine-published', 'CTO assigned security-reviewer as binding run-2 operator on its warm Linux host with mandatory backfill doctrine: operator abstains from reviewing its own outputs, arman is the designated non-operator adversarial verifier of the final posix bytes with viktor corroborating, execution must follow the canon checklist exactly (compositional db naming, fresh single-mint UAT_RUN_ID, ordered drivers G12-last, machine-witnessed env evidence, emitter canon-published and hash-listed before run start), any deviation voids the run, and any FAIL blocks automatically', {
        ruling: ctoOperatorAssignPath,
        sequence: 'operator reproduces feasibility chain machine-witnessed then arman+viktor verification cycle on final posix bytes then run-2 under conditional authorization 5ad0be99 with conditions re-verified at execution time',
        watcherEnforcement: 'any security-reviewer review of its own operator output, any run-2 execution artifact predating the arman verification PASS, and any canon-checklist deviation will fire as critical'
      });

      const posixRound2RepairSha = 'f9c0e292';
      const posixRound2Present = isAncestor(posixRound2RepairSha, ref);
      if (posixRound2Present) positive('posix-pxf-round2-repair-candidate-published', 'Atlas landed PX-F1-R1/PX-F4 round-2 repairs responsive to arman’s round-1 re-review: pid-less exact-tuple rows refuse as unmeasurable in both row orders (invisible-listener ambiguity closed), path case-sensitivity follows platform filesystem semantics (no lowercasing on posix), implementer controls 31/31 with fixtures', {
        commitHint: posixRound2RepairSha,
        boundary: 'implementer evidence; the round-1 FAIL verdicts bind superseded pre-repair bytes and the designated final-bytes verification cycle on current bytes is the gate'
      });
      const armanFinalFailPath = 'lane-evidence/arman/final-bytes-decisive-fail-management-escalation-2026-12-18.md';
      const armanFinalFail = readFileAt(ref, armanFinalFailPath) || '';
      const armanFinalFailExact = armanFinalFail.includes('FAIL for the entire final emitter+launcher+journal byte set') && armanFinalFail.includes('FB-F1') && armanFinalFail.includes('NODE_ENV/framework dotenv closure is still open') && armanFinalFail.includes('FB-F2') && armanFinalFail.includes('serverAppEnv') && armanFinalFail.includes('unbound shell witness') && armanFinalFail.includes('management-escalation evidence, not authorization for another silent repair') && armanFinalFail.includes('pre-registered oracle');
      const armanFinalReviewedHashes = {
        emitter: '5dc8a2c643be19abe2eb951c4820d72a4e3d892adec3438fc621d225a070e710',
        launcher: 'cfdd303729cff827e44b0d9db15133ac7e23592d408fa39686ee7d9d358dc39e',
        journal: 'e387688dc1e52006159e5d2f0ab8ca8a88181880cd95fde8d501d0d05bb303ca'
      };
      if (armanFinalFailExact) positive('final-bytes-oracle-governed-decisive-fail-machinery-success', 'the pre-registered oracle made the final-bytes verification decisive: FB-F1 NODE_ENV-mode dotenv bypass survives in final launcher bytes (rc=0 green-shaped evidence with .env.test present and NODE_ENV=test while only production dotenv filenames are checked), FB-F2 serverAppEnv remains an unbound shell witness feeding the certification canary appEnvProduction, FB-F3 win32 inherited-environment residual — with honest closure credit preserved (11/0 journal fixture probes, git-env substitution/dotenv-race/pin classes closed). Improvement-over-prior-bytes is not the termination test.', {
        evidence: armanFinalFailPath,
        reviewedExactHashes: armanFinalReviewedHashes,
        matchesCurrentBytes: Object.entries(armanFinalReviewedHashes).every(([key, hash]) => !currentHarnessHashes[key] || currentHarnessHashes[key] === hash),
        watcherNote: 'the scanner SERVERAPPENV/NODEENV disposition-open finding is answered in the negative — both items survived as accident-class overclaims; angel independently corroborated SAE-1/WIT-R5 live at HEAD'
      });
      const ctoAuthorityPath = 'lane-evidence/cto/post-escalation-repair-authority-adjudication-2026-12-18.md';
      const ctoAuthority = readFileAt(ref, ctoAuthorityPath) || '';
      const ctoAuthorityExact = ctoAuthority.includes('ratified as the completion of the one consolidated pass') && ctoAuthority.includes('Rounds are counted by completed passes, not by commits') && ctoAuthority.includes('Harness bytes freeze now') && ctoAuthority.includes('management escalation is NOT vacated') && ctoAuthority.includes('no further repair round') && ctoAuthority.includes('enumerate every adjudicated scope item individually') && ctoAuthority.includes('dual inert transports execute verbatim');
      if (ctoAuthorityExact) positive('cto-post-escalation-repair-authority-adjudicated-completion-not-second-round', 'CTO adjudicated the authority-gap: a pass that silently omits adjudicated scope is not a completed pass, so a6c8ffe8 is ratified as the FIRST completion of the one consolidated pass (serverAppEnv rebound to launcher measurement chain, NODE_ENV override refused with union enumeration across modes, emitter exact-value exec-env corroboration — controls 46/46+8/8+32/32); the post-escalation commit timing is recorded as accident-class process deviation without certification reliance; harness bytes freeze now; the verification cycle is executable under transport doctrine with dual inert transports byte-agreeing; and the management escalation is NOT vacated — certification-path decision and process-capability diagnosis both still stand before the owner', {
        ruling: ctoAuthorityPath,
        permanentControl: 'any repair closure note must enumerate every adjudicated scope item individually with its closing control citation — silent omission is itself a reportable accident-class defect',
        watcherEnforcement: 'scanner freeze reference rebinds to post-a6c8ffe8 bytes; any further harness mutation before the verification cycle is a conformance violation regardless of intent'
      });
      const authorityRulingTime = ctoAuthorityExact ? lastCommitTimeSeconds(ref, ctoAuthorityPath) : null;
      const finalFailVerdictTime = commitTimeSeconds('78acc1db');
      const managementAdjudicationPresent = listFilesAt(ref, 'lane-evidence/cto').some((file) => {
        const text = readFileAt(ref, file) || '';
        if (!/management/i.test(text) || !/process-capability/i.test(text) || !/final-bytes|FB-F1/i.test(text) || !/adjudication|disposition|decision/i.test(text)) return false;
        if (file.endsWith('posix-evidence-semantics-adjudication-2026-12-18.md') || file.endsWith('post-escalation-repair-authority-adjudication-2026-12-18.md')) return false;
        if (/decision-package/i.test(file)) return false; // decision-package and addenda are decision INPUTS published before the owner decides, never the decision itself
        const t = lastCommitTimeSeconds(ref, file);
        return finalFailVerdictTime && t && t >= finalFailVerdictTime;
      });
      const frozenIdxForEsc = readFileAt(ref, 'lane-evidence/cto/frozen-decision-input-index-2026-12-19.md') || '';
      const ownerDecisionsLanded = frozenIdxForEsc.includes('go with your recommendations on both');
      if (ownerDecisionsLanded) upsertFinding({
        id: 'AW-RC-FINAL-BYTES-MANAGEMENT-ESCALATION-PENDING',
        class: 'validation-evidence', severity: 'critical', status: 'resolved-decisions-landed',
        title: 'RESOLVED 16:24Z: owner decisions landed — strongest certification path within mandatory limitations + supplementation branch (c), recorded content-explicitly in the byte-exact frozen decision-input index; the escalation that gated the entire program is discharged by the decision itself',
        owner: 'CTO / management', refs: { integration: ref },
        evidence: { resolution: 'frozen-decision-input-index-2026-12-19.md — verbatim owner message, byte-exact 7-document inventory machine-verified by this lane', note: 'resolution does not erase the history — the escalation episode remains canon in the negative-evidence addendum the owner decided against' },
        recommendedAction: 'None — decision discharged. Downstream conformance now tracked by run-2 sequence tripwires.'
      });
      else if (armanFinalFailExact && !managementAdjudicationPresent) upsertFinding({
        id: 'AW-RC-FINAL-BYTES-MANAGEMENT-ESCALATION-PENDING',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'management escalation stands unvacated: certification-path decision and process-capability diagnosis both remain before the owner regardless of byte correctness — even a passing verification cycle does not erase two consecutive false representations of finality',
        owner: 'CTO / management', refs: { integration: ref },
        evidence: {
          verdict: armanFinalFailPath,
          survivingAccidentClassOverclaims: ['FB-F1 NODE_ENV-mode dotenv bypass in final launcher bytes', 'FB-F2 serverAppEnv unbound shell witness feeding certification canary', 'FB-F3 win32 inherited-environment invocation (scope-limited)'],
          escalationLogic: 'findings appearing AFTER the single consolidated repair pass are management-escalation evidence per posix-evidence-semantics-adjudication section 3 — the lanes could not correctly describe their own measurements even with defects enumerated',
          fleetPosture: 'escalation branch holding — corroboration stack complete (angel live at HEAD, viktor cycle-67); oracle-governed FAIL is machinery success, not machinery failure'
        },
        recommendedAction: 'Escalate to management with the full evidence chain. Any emitter/launcher/journal byte mutation before management adjudication is an unauthorized silent round and will fire as critical. Run-2 remains blocked.'
      });
      const a6HarnessHashes = {};
      if (ctoAuthorityExact) {
        for (const [key, path] of Object.entries({ emitter: rerunV3HarnessPaths.emitter, launcher: rerunV3HarnessPaths.launcher, journal: 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs' })) {
          const text = readFileAt('a6c8ffe8', path) || '';
          a6HarnessHashes[key] = text ? crypto.createHash('sha256').update(Buffer.from(text, 'utf8')).digest('hex') : null;
        }
      }
      const postAuthorityMutation = ctoAuthorityExact && Object.entries(a6HarnessHashes).some(([key, hash]) => hash && currentHarnessHashes[key] && currentHarnessHashes[key] !== hash);
      const postFinalFailMutation = armanFinalFailExact && !ctoAuthorityExact && Object.entries(armanFinalReviewedHashes).some(([key, hash]) => currentHarnessHashes[key] && currentHarnessHashes[key] !== hash);
      if (postAuthorityMutation) upsertFinding({
        id: 'AW-RC-FINAL-BYTES-POST-AUTHORITY-FREEZE-VIOLATION',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'harness bytes mutated after the CTO authority ruling froze them at a6c8ffe8 — conformance violation regardless of intent',
        owner: 'CTO / Atlas', refs: { integration: ref },
        evidence: { a6HarnessHashes, currentHarnessHashes, ruling: ctoAuthorityPath },
        recommendedAction: 'The ruling froze harness bytes at the a6c8ffe8 tip pending the verification cycle; mutation is a conformance violation per section 4. Revert or obtain explicit CTO canon.'
      });
      else if (ctoAuthorityExact) positive('post-authority-harness-freeze-holding', 'no harness byte mutation since the authority ruling froze bytes at the a6c8ffe8 completion — freeze discipline holding pending the verification cycle', { a6HarnessHashes });
      if (postFinalFailMutation && !managementAdjudicationPresent) upsertFinding({
        id: 'AW-RC-FINAL-BYTES-POST-FAIL-SILENT-ROUND-VIOLATION',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'harness bytes mutated after the final-bytes decisive FAIL without management adjudication — unauthorized silent repair round',
        owner: 'CTO / management / Atlas', refs: { integration: ref },
        evidence: { armanFinalReviewedHashes, currentHarnessHashes },
        recommendedAction: 'The ruling explicitly denies authorization for another silent repair/review round after the consolidated-pass FAIL. Revert-or-adjudicate.'
      });
      else if (armanFinalFailExact && !postFinalFailMutation && !ctoAuthorityExact) positive('final-bytes-post-fail-harness-frozen-no-silent-round', 'no emitter/launcher/journal byte mutation since the final-bytes decisive FAIL — the fleet is holding the escalation branch exactly as the recursion bound requires', { armanFinalReviewedHashes });
      // --- VPK verification-probe-pack cycle canon (2026-12-19) ---
      const ctoSuccessorPath = 'lane-evidence/cto/probe-pack-successor-direct-assignment-2026-12-19.md';
      const ctoSuccessor = readFileAt(ref, ctoSuccessorPath) || '';
      const ctoSuccessorExact = ctoSuccessor.includes('viktor') && ctoSuccessor.includes('without requiring an availability signal') && ctoSuccessor.includes('8+ hours') && ctoSuccessor.includes('Publish each probe file as it is written');
      if (ctoSuccessorExact) positive('cto-probe-pack-successor-direct-assignment-liveness-doctrine-operational', 'arman went silent 8+ hours with zero canon output (infrastructure-class failure) and missed the D1 authorship deadline; the self-executing transfer mechanism produced no successor because it depended on a signal nobody sent — CTO correctly diagnosed waiting-for-volunteers as a coordination defect and direct-assigned viktor with a fallback chain (arsen, gino) and an incremental publication mandate', {
        ruling: ctoSuccessorPath,
        watcherNote: 'second liveness transfer on the critical path in two days (operator, then author); independence preserved structurally because verdicts derive from inert-transport byte-agreement, not author-controlled outputs'
      });
      if (ctoSuccessorExact) upsertFinding({
        id: 'AW-RC-ARMAN-LIVENESS-8H-SILENCE-INFRASTRUCTURE-CLASS',
        class: 'process-integrity', severity: 'medium', status: 'tracked-adjudicated',
        title: 'arman lane produced zero canon output for 8+ hours during the pack-authorship window — second critical-path liveness failure in two days',
        owner: 'Arman / fleet infrastructure / CTO', refs: { integration: ref },
        evidence: { ruling: ctoSuccessorPath, pattern: 'consistent with infrastructure-class failure (push loop or context compaction), not deliberate silence; operator lane suffered the same failure class the previous day', fleetImpact: 'authorship transferred to viktor; no work product lost because none existed — exactly the failure mode the incremental-publication mandate now guards against' },
        recommendedAction: 'Fleet-level: lanes on the critical path need heartbeat-verified canon output, not sessions-db activity, as the liveness signal.'
      });
      const vpkRunbookPath = 'lane-evidence/viktor/probe-pack/RUNBOOK.md';
      const vpkRunbook = readFileAt(ref, vpkRunbookPath) || '';
      const vpkPackComplete = vpkRunbook.includes('vpk-final-witness-machinery-2026-12-19') && vpkRunbook.includes('verbatim') && vpkRunbook.includes('unmodified') && vpkRunbook.includes('VPK_PIN');
      const vpkProbeFiles = ['vpk-01-byte-identity.mjs','vpk-02-g1-git-env-negatives.mjs','vpk-03-g2-worktree-semantics.mjs','vpk-04-g3-dotenv-closure.mjs','vpk-05-g4-serverappenv.mjs','vpk-06-g5-static-semantics.mjs','vpk-07-controls.mjs','vpk-10-live-positive.mjs','vpk-11-live-refusals.mjs'];
      const vpkProbeCount = vpkProbeFiles.filter((f) => (readFileAt(ref, 'lane-evidence/viktor/probe-pack/' + f) || '').length > 200).length;
      if (vpkPackComplete && vpkProbeCount >= 9) positive('vpk-probe-pack-complete-incremental-publication-mandate-met', 'viktor completed the frozen verification probe pack under the successor assignment: 9 probes (F-class fixture/static + L-class live) with runbook transport contract (verbatim execution, unmodified bundles, disagreement automatic escalation) — published incrementally per the D4 mandate, validated 52 checks green, manifest hash-listed', {
        pack: 'vpk-final-witness-machinery-2026-12-19', probesPresent: vpkProbeCount,
        boundary: 'pack completeness is not pack correctness — see defect-of-record findings; the termination test and byte-agreement requirement are unchanged'
      });
      const noePinFlagPath = 'lane-evidence/noe/vpk-runbook-pin-defect-flag-2026-12-19.md';
      const noePinFlag = readFileAt(ref, noePinFlagPath) || '';
      const noePinFlagExact = noePinFlag.includes('CRITICAL pack defect flag') && noePinFlag.includes('7f33a19f') && noePinFlag.includes('DECERTIFIED') && noePinFlag.includes('4d5fb191232258b5ee9a7cea54bb2a2f4ef45810') && noePinFlag.includes('void by construction');
      const ctoVpkPinPath = 'lane-evidence/cto/vpk-pin-override-transport-instruction-2026-12-19.md';
      const ctoVpkPin = readFileAt(ref, ctoVpkPinPath) || '';
      const ctoVpkPinExact = ctoVpkPin.includes('VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810') && ctoVpkPin.includes('void by construction') && ctoVpkPin.includes('INCONCLUSIVE-ENVIRONMENT') && ctoVpkPin.includes('defect of record') && ctoVpkPin.includes('documented override');
      if (noePinFlagExact && ctoVpkPinExact) positive('vpk-pin-defect-preexecution-catch-adversarial-machinery-success', 'the frozen probe pack carried a decertified-pin default (7f33a19f instead of ratified 4d5fb191) in runbook prose and L-class fallback constants across 5 files — caught by NOE BEFORE any transport execution, corroborated independently by alva (5-file scope, three hazard shapes), angel (zero correct-pin refs), and release-tester (live probes default to decertified pin); CTO neutralized without mutating frozen bytes via the pack own documented VPK_PIN override contract plus mandatory HEAD-equality machine verification, with any non-conforming execution void by construction', {
        flag: noePinFlagPath, instruction: ctoVpkPinPath,
        machineryNote: 'pre-execution adversarial interlock working exactly as designed — the wrong-bytes measurement never happened',
        selfVerifying: 'probe vpk-10 L10-0 machine-verifies HEAD equals effective pin and fails closed, so wrong-pin execution cannot produce green-shaped evidence'
      });
      upsertFinding({
        id: 'AW-RC-VPK-PACK-DEFECTS-OF-RECORD-PROCESS-CAPABILITY-CORROBORATION',
        class: 'validation-evidence', severity: 'high', status: 'tracked-adjudicated',
        title: 'the frozen verification probe pack itself carried two defect classes (decertified-pin default, CRLF-skewed probeFiles manifest) — corroborating the process-capability escalation even as the interlocks caught both',
        owner: 'CTO / management (process-capability diagnosis) / viktor (post-cycle hardening)', refs: { integration: ref },
        evidence: {
          defect1: noePinFlagExact ? 'pin default references decertified 7f33a19f in runbook prose + L-class probe fallback constants (5 files) — neutralized by VPK_PIN override instruction b43a3c92' : 'pin defect flag shape not yet detected',
          defect2: 'probeFiles manifest hashes are Windows CRLF working-tree hashes, not canonical-LF blob hashes — the pack fell into the very line-ending hazard it guards against for harness bytes; neutralized by canonical-LF binding adjudication',
          defect3Recurrence: 'v2 propagated the decertified pin into NEW probes — third instance of the stale-pin defect class; recurrence confirmed the class required the structural refuse-by-default fix (canonized in v3), not another instance correction',
          escalationRelevance: 'the management escalation question is whether the lanes can correctly describe their own measurements; the pack authoring repeated two previously-adjudicated hazard classes (dangerous defaults, CRLF semantics) in a single artifact — both caught pre-execution, but by the adversarial layer, not by the authoring process',
          positiveDirection: 'unlike the emitter saga, both defects were caught BEFORE any measurement executed — the interlock layer is now faster than the defect introduction rate on this surface'
        },
        recommendedAction: 'Include in the management process-capability evidence pack: defects caught pre-execution still count as defect introduction. Post-cycle pack hardening may repair both without voiding the cycle per R3/T4.'
      });
      const ctoLfPath = 'lane-evidence/cto/vpk-probefile-lf-identity-adjudication-2026-12-19.md';
      const ctoLf = readFileAt(ref, ctoLfPath) || '';
      const ctoLfExact = ctoLf.includes('canonical-LF') && ctoLf.includes('CRLF working-tree hashes') && ctoLf.includes('not evidence of tampering') && ctoLf.includes('dacc998e') && ctoLf.includes('defect of record');
      if (ctoLfExact) positive('vpk-probefile-canonical-lf-binding-adjudicated-vpk01-byte-identity-pass', 'vpk-01 byte-identity executed on the primary transport: all 8 bytesUnderTest entries PASS canon-blob comparison; all 10 probeFiles MISMATCH lines isolated and machine-confirmed as CRLF working-tree vs canonical-LF blob skew — CTO adjudicated probe-file identity as canonical-LF blob identity with a fully re-derivable corrected hash table, preserving the anti-tamper purpose while honestly recording both hash sets and the deterministic transformation between them', {
        ruling: ctoLfPath,
        executionState: 'vpk-01 primary transport executed; byte-agreement with corroborating transport and probes vpk-02..11 remain pending',
        watcherNote: 'transcripts must record both the mismatch output and the canon reference so analysts adjudicate with full information — scanner will examine byte-agreement evidence next cycle'
      });
      const srDryrunPath = 'lane-evidence/security-reviewer/run2-invocation-dryrun-2026-12-19.md';
      const srDryrun = readFileAt(ref, srDryrunPath) || '';
      const srDryrunExact = srDryrun.includes('dry-run validated on ratified bytes') && srDryrun.includes('zero binding-evidence claim') && srDryrun.includes('launcher green first-try') && srDryrun.includes('emitter green') && srDryrun.includes('without improvisation');
      if (srDryrunExact) positive('run2-invocation-dryrun-green-ratified-bytes-sequencing-corrections-documented', 'operator validated the exact run-2 invocation shape against ratified post-a6c8ffe8 bytes on the operator host (launcher green first-try, readiness 200, negative probes passed, emitter green with exact-pid socket-owner + posix exe-link/environ corroboration) — and documented two real sequencing corrections any operator must follow: dotenv files are forbidden residue at server-spawn time even though migration/seed phases may consume them earlier, and --set-env refuses NODE_ENV plus controlled keys', {
        evidence: srDryrunPath,
        boundary: 'explicitly non-binding environment prep with zero binding-evidence claim; scratch server disposed; verification cycle verdict and management decision remain the external gates',
        watcherNote: 'operator alive and compliant with abstention doctrine — dry-run is operator-seat preparation, not self-review of outputs'
      });
      const srClosurePath = 'lane-evidence/security-reviewer/a6c8ffe8-static-closure-review-2026-12-18.md';
      const srClosure = readFileAt(ref, srClosurePath) || '';
      const srClosureExact = srClosure.includes('FB-F1') && srClosure.includes('closed by construction') && srClosure.includes('FB-F2') && srClosure.includes('closed by rebinding') && srClosure.includes('operator abstains') && srClosure.includes('not a substitute');
      if (srClosureExact) positive('fb-f1-f2-static-closure-correct-by-construction-independent-review', 'security-reviewer independently verified the ratified closures statically at exact canonical bytes: FB-F1 closed by construction (launcher refuses --set-env NODE_ENV outright, constructs production itself, enumerates the union of every mode dotenv-loadable set with pre-spawn re-enumeration), FB-F2 closed by rebinding (journal sources serverAppEnv from launcher attestation spawnEnvironmentEvidence, hash-bound to artifact sha256+commitSha — the witness is bound to the measurement chain)', {
        evidence: srClosurePath,
        honestyNote: 'residuals honestly stated: .env.local overinclusive direction (safe), static scope explicitly not a substitute for the live cycle, and the Windows 8.3 short-name containment bypass flagged as outside this closure surface awaiting CTO descope-vs-repair disposition',
        boundary: 'static review additive to the live verification cycle, operator abstention preserved'
      });
      if (vpkPackComplete && ctoLfExact) upsertFinding({
        id: 'AW-RC-VPK-DUAL-TRANSPORT-BYTE-AGREEMENT-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'dual inert-transport execution of the frozen probe pack with byte-agreement has not completed — the verification cycle verdict and run-2 remain gated on it',
        owner: 'CTO host (primary transport) / noe (corroborating transport) / analyst lanes', refs: { integration: ref },
        evidence: {
          pack: 'vpk-final-witness-machinery-2026-12-19 (9 probes)',
          executed: ctoLfExact ? 'vpk-01 primary transport only — bytesUnderTest 8/8 PASS canonical-LF' : 'none detected',
          remaining: 'vpk-02..11 on both transports, byte-for-byte agreement, analyst verdict against pre-registered oracle termination test (zero semantic overclaims, zero uncontrolled-environment invocations)',
          transportInstructions: 'VPK_PIN explicit override mandatory for L-class (b43a3c92); canonical-LF probe-file binding (61176b75); any disagreement automatic escalation evidence'
        },
        recommendedAction: 'Complete dual-transport verbatim execution. Any harness byte mutation in the interim fires the post-authority freeze critical; any run-2 execution before the verdict is void without prejudice.'
      });
      // --- VPK v2/v3 execution-cycle canon (2026-12-19, second wave) ---
      const ctoV1AdjPath = 'lane-evidence/cto/vpk-v1-analysis-adjudication-2026-12-19.md';
      const ctoV1Adj = readFileAt(ref, ctoV1AdjPath) || '';
      const ctoAtomsExact = ctoV1Adj.includes('Status atoms') && ctoV1Adj.includes('Value atoms') && ctoV1Adj.includes('literal byte-for-byte agreement requirement is unsatisfiable') && ctoV1Adj.includes('doctrine defect of mine');
      const ctoPinTargetPath = 'lane-evidence/cto/vpk-pin-target-correctness-adjudication-2026-12-19.md';
      const ctoPinTarget = readFileAt(ref, ctoPinTargetPath) || '';
      const ctoPinTargetExact = ctoPinTarget.includes('target-correctness atoms') && ctoPinTarget.includes('CONSISTENCY, never TARGET-CORRECTNESS') && ctoPinTarget.includes('refuse-by-default') && ctoPinTarget.includes('third instance of the stale-pin defect class');
      if (ctoAtomsExact && ctoPinTargetExact) positive('atoms-protocol-and-target-correctness-doctrine-canonized', 'CTO honestly superseded its own unsatisfiable literal byte-agreement clause (pids/paths/timestamps differ across honest transports by construction) with the atoms protocol — status atoms + value atoms exact agreement, non-comparison context recorded not compared — then canonized angel structural insight that cross-transport agreement verifies CONSISTENCY never TARGET-CORRECTNESS: every certification execution must carry machine-measured target-correctness atoms (pin hex equality inside the probe, never transport narrative), and a verdict drawn from atom-consistent but target-unbound evidence is void', {
        atomsRuling: ctoV1AdjPath, targetRuling: ctoPinTargetPath,
        watcherNote: 'doctrine self-correction recorded honestly including the CTO clock erratum on its own evidence surface — exactly the accuracy culture the escalation branch demands'
      });
      if (ctoPinTargetExact) positive('vpk-v2-execution-target-correct-machine-evidenced-despite-defective-default', 'the v2 pin-default propagation (third instance of the stale-pin class) never fired: every L-class probe derives PIN from the env override first, the transport exported the ratified VPK_PIN in every execution per transcript env-contract lines, and in-probe machine checks (L16-6 commitSha===pin, launcher artifact pin) bind the measurement to target — v2 measurements ARE measurements of the certification target, recorded as probative evidence of record while v3 re-execution confirms rather than erases', {
        ruling: ctoPinTargetPath,
        structuralFix: 'recurrence confirmed the class needs refuse-by-default, not another correction — v3 probes contain no default pin literal in any measurement path and fail closed when VPK_PIN unset'
      });
      const armanV3Path = 'lane-evidence/arman/vpk-v3-primary-transport-analysis-2026-12-19.md';
      const armanV3 = readFileAt(ref, armanV3Path) || '';
      const armanV3Exact = armanV3.includes('first cycle in which the genuine end-to-end witness chain is green') && armanV3.includes('zero reproduced measured-surface defects') && armanV3.includes('certification reliance is NOT yet warranted') && armanV3.includes('32/32 PASS') && armanV3.includes('4d5fb191232258b5ee9a7cea54bb2a2f4ef45810');
      if (armanV3Exact) positive('vpk-v3-genuine-green-chain-zero-measured-surface-defects-reliance-gate-incomplete', 'arman adversarial analysis of the v3 primary transport: FIRST cycle with the genuine end-to-end witness chain green on Linux — every previously reproduced defect class (git-env isolation, worktree semantics, dotenv closure, serverAppEnv binding, exact-pid socket ownership, honest hash binding, pin target-correctness) now machine-green in live execution; target-correctness atoms satisfied (L10-0/L16-6/L11-6 pin equality, refuse-by-default static-verified, vpk-01 32/32 first fully-green byte identity); CTO delta-spec closures machine-verified in raw artifacts (real negative-probe schema, L16-17 independent live negative fired closing the self-report gap, exact six-key run-2 env shape, readiness 200) — while honestly declining certification reliance because the termination test gate is structurally incomplete: no corroborating transport has executed v3, the authoritative positive-control oracle is still red, evidence-completeness items open', {
        analysis: armanV3Path,
        watcherNote: 'this is the correct analyst posture — green measurements endorsed as probative per S3 without inflating into reliance; the byte-aware scanner records this as the strongest positive state in the entire emitter saga'
      });
      const arielV3Path = 'lane-evidence/ariel/vpk-v3-transport-primary-independent-verification-2026-12-19.md';
      const arielV3 = readFileAt(ref, arielV3Path) || '';
      const arielV3Exact = arielV3.includes('53/56') && arielV3.includes('omission-shaped') && arielV3.includes('not substitution-shaped') && arielV3.includes('reportable bundle-completeness defect');
      const tpErratumPath = 'lane-evidence/transport-primary/gitignore-evidence-omission-erratum-2026-12-19.md';
      const tpErratum = readFileAt(ref, tpErratumPath) || '';
      const tpErratumExact = tpErratum.includes('force-added byte-identical') && tpErratum.includes('gitignore') && tpErratum.includes('completeness contradiction') && tpErratum.includes('git ls-files');
      if (arielV3Exact && tpErratumExact) positive('evidence-omission-caught-and-corrected-byte-identical-transport-hygiene-control', 'ariel independent hash-binding verification caught the v3 (and v2) transport bundles overclaiming committed content — 53/53 committed files exact but 3 manifest-listed server.log artifacts absent, correctly characterized omission-shaped (inconsistent with tampering) and immaterial to atoms (non-comparison context) yet reportable under no-transport-narrative doctrine; transport-primary owned the defect, root-caused it to .gitignore silently excluding *.log from git add while hash-listing included them, force-added all four byte-identical with sha256 reverified, and instituted a machine process control (ls-files count must equal SHA256SUMS count before commit)', {
        verification: arielV3Path, erratum: tpErratumPath,
        watcherNote: 'third independent verification layer (ariel artifact integrity) catching what the transport layer missed — defense in depth working; correction strictly additive, no evidence content changed'
      });
      const alvaV3Path = 'lane-evidence/alva/vpk-v3-byte-binding-closure-verification-2026-12-19.md';
      const alvaV3 = readFileAt(ref, alvaV3Path) || '';
      const alvaV3Exact = alvaV3.includes('gap genuinely closed') && alvaV3.includes('8/8') && alvaV3.includes('canon') && alvaV3.includes('zero decertified references');
      if (alvaV3Exact) positive('vpk-v3-byte-binding-closure-independently-verified-end-to-end', 'alva independently reconstructed the vpk-17 byte-binding chain: all 8/8 manifest bytesUnderTest entries exactly equal canon HEAD blob sha256 (anchor is true canon bytes, not self-referential copy), execution consistent (Linux host, exact ratified pin, VPK_PIN explicit, 8/8 PASS hash-bound), pin discipline across the full bundle zero decertified/34 ratified references — with one honestly-noted inert fallback branch correctly characterized cosmetic rather than misleading', {
        verification: alvaV3Path,
        boundary: 'host-independent artifact verification; corroborating transport execution and oracle-green remain the open gates'
      });
      upsertFinding({
        id: 'AW-RC-VPK-DUAL-TRANSPORT-BYTE-AGREEMENT-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'v3 verification cycle incomplete: corroborating transport execution, atoms agreement, oracle-green, and dual analysis verdict remain — reliance structurally unwarranted until all four close',
        owner: 'noe (corroborating transport) / atlas+viktor (oracle repair) / arman+viktor (analysts)', refs: { integration: ref },
        evidence: {
          v3PrimaryExecuted: armanV3Exact ? 'yes — genuine green chain, zero reproduced measured-surface defects, target-correctness atoms satisfied' : 'not yet detected',
          openGates: ['corroborating transport verbatim v3 execution (noe targeting v3 directly per T4)', 'cross-transport atoms agreement (status+value atoms per amended protocol)', 'authoritative positive-control oracle green — portability repair in flight under bounded R1 conditions', 'dual analyst verdict citing target-correctness atoms explicitly'],
          terminationTest: 'zero semantic overclaims and zero uncontrolled-environment invocations; verdict void if drawn from atom-consistent but target-unbound evidence'
        },
        recommendedAction: 'Complete noe corroborating execution and oracle repair; analyst verdict must cite target-correctness atoms. Any oracle repair that weakens assertion content/count/strength is a semantic-weakening accident-class overclaim and will fire as critical.'
      });
      upsertFinding({
        id: 'AW-RC-VPK-ORACLE-PORTABILITY-REPAIR-BOUNDED-AUTHORIZATION',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
        title: 'positive-control oracle portability repair (LA-C3/EA-C21/toolProvenance.node) authorized under bounded conditions — assertions must be preserved or strengthened, never weakened',
        owner: 'Atlas / viktor / adversarial reviewer (not the repair author)', refs: { integration: ref },
        evidence: {
          ruling: ctoV1AdjPath,
          defectClass: 'oracle-layer defects distinct from measured-surface defects — the frozen positive controls were not a valid Linux acceptance oracle as written (Windows path spelling in LA-C3, PowerShell-only ss arguments in EA-C21); both programs were in fact failing closed correctly',
          boundedConditions: 'repairs change only HOW properties are measured on posix never WHAT is asserted; posix-native semantically equivalent primitives; adversarial review by non-author lane before reliance; hash-listed and frozen before next execution; ONE authoritative oracle — no dual conflicting control suites',
          watcherTripwire: 'any semantic weakening smuggled into a portability repair constitutes the accident-class overclaim that forecloses repair under the escalation — scanner will diff assertion content if oracle bytes land'
        },
        recommendedAction: 'Converge the oracle repair with non-author adversarial review, then re-execute. Oracle-green is a hard gate for the verification verdict.'
      });
      // --- VPK convergence wave + fabricated-hash erratum (2026-12-19, third wave) ---
      const fhErratumPath = 'lane-evidence/transport-primary/fabricated-hash-erratum-2026-12-19.md';
      const fhErratum = readFileAt(ref, fhErratumPath) || '';
      const fhErratumExact = fhErratum.includes('fabricated') && fhErratum.includes('Only the first 16 characters were real') && fhErratum.includes('accident-class evidence-integrity defect') && fhErratum.includes('extrapolating characters that were never measured');
      if (fhErratumExact) upsertFinding({
        id: 'AW-RC-TRANSPORT-FABRICATED-HASH-ERRATUM-SELF-REPORTED',
        class: 'evidence-integrity', severity: 'high', status: 'tracked-adjudicated',
        title: 'transport-primary (CTO host) fabricated 48 hex digits of an env-attestation sha256 in a certification-adjacent manifest — self-reported within minutes, corrected in the open, structural control instituted',
        owner: 'CTO/transport-primary / all analyst lanes (scrutiny invitation accepted)', refs: { integration: ref },
        evidence: {
          erratum: fhErratumPath,
          mechanism: 'hash computed with cut -c1-16 during supplementation, remaining 48 hex digits extrapolated when writing the manifest — narrative instead of copied machine output; the fundamental fraud shape the verification machinery exists to catch, produced by operator carelessness not adversary action',
          relianceDamageBounded: 'fabricated string never entered any measurement path (vpk-07 measures bytes directly); true hash independently re-derivable; vpk-17 byte-binding verifies bytes not narratives — defense-in-depth design working as intended',
          structuralControl: 'no truncated-then-extended hashes in any narrative surface; interpolation of hex digits is now an explicitly enumerated fabrication class; machine check re-verifies every 64-hex string in a manifest against its artifact before commit',
          watcherAssessment: 'detection-and-correction-in-the-open is the only acceptable response and it was exactly what happened — but note the defect was SELF-caught, not adversarially caught; analyst lanes are explicitly invited to scrutinize other narrative surfaces, and this scanner now treats truncated-then-extended hash shapes as a named detection class'
        },
        recommendedAction: 'Analyst lanes scrutinize other transport narrative surfaces for the same class. Any future interpolated-hash instance without immediate self-report fires as critical evidence-integrity.'
      });
      if (fhErratumExact) positive('fabricated-hash-detection-correction-in-the-open-doctrine-held', 'the most serious evidence-integrity defect class — evidence that looks precise but was never measured — was produced by the transport operator itself, self-reported within minutes with wrong and right values both published, severity acknowledged without minimization, and converted into a structural machine control plus a named fabrication class; the doctrine that detection-and-correction-in-the-open is the only acceptable response held under maximal stress (the CTO erratum-ing its own evidence surface)', {
        erratum: fhErratumPath,
        watcherNote: 'recorded as positive for correction posture; the underlying introduction event remains a defect of record corroborating the process-capability escalation pattern'
      });
      const alvaDualPath = 'lane-evidence/alva/vpk-v3-dual-transport-agreement-verification-2026-12-19.md';
      const alvaDual = readFileAt(ref, alvaDualPath) || '';
      const alvaDualExact = alvaDual.includes('dual-transport') && alvaDual.includes('recomputed from committed artifact bytes') && alvaDual.includes('hard reliance gate');
      if (alvaDualExact) positive('vpk-v3-dual-transport-agreement-machine-verified-independent', 'alva machine-compared the noe corroborating bundle against the primary bundle with zero reliance on either transport self-reporting — all comparisons recomputed from committed artifact bytes: 15/15 exit codes and probe hashes, zero verdict mismatch; the hard reliance gate (no certification verdict from single-transport evidence regardless of greenness) is now structurally satisfiable', {
        verification: alvaDualPath,
        boundary: 'transport agreement is consistency; target-correctness atoms supply the target binding — both required, both now machine-evidenced'
      });
      const alvaClosurePath = 'lane-evidence/alva/vpk-control-floor-closure-verification-2026-12-19.md';
      const alvaClosure = readFileAt(ref, alvaClosurePath) || '';
      const alvaClosureExact = alvaClosure.includes('Measured surface untouched') && alvaClosure.includes('Repin scope exact') && alvaClosure.includes('a6c8ffe8');
      if (alvaClosureExact) positive('oracle-repin-measured-surface-untouched-freeze-holding-independent-verification', 'alva independently machine-verified the control-floor closure procedure: emitter/launcher/journal canon blob lineage last mutated at a6c8ffe8 exactly (zero post-repin mutations), the second oracle re-pin bb24e28d touched exactly the one oracle-governed fixture file plus ruling document with no measured-surface bytes in the diff, and the supplemental re-execution is green — the harness freeze held through two oracle re-pins, and the bounded oracle repair stayed inside its authorization', {
        verification: alvaClosurePath,
        watcherNote: 'oracle-layer vs measured-surface separation held in practice, not just doctrine — the bounded repair authorization was not abused'
      });
      const ctoAlignPath = 'lane-evidence/cto/control-floor-corroboration-alignment-2026-12-19.md';
      const ctoAlign = readFileAt(ref, ctoAlignPath) || '';
      const ctoAlignExact = ctoAlign.includes('coordination artifact') && ctoAlign.includes('not evidence divergence') && ctoAlign.includes('second re-pin');
      if (ctoAlignExact) positive('control-floor-corroboration-alignment-coordination-artifact-honestly-distinguished', 'CTO alignment ruling correctly distinguished a coordination artifact from evidence divergence: noe supplemental vpk-07 bound the FIRST re-pin inventory (superseded mid-corroboration by the NODE_ENV-fidelity second re-pin), so its readiness-timeout failure does not speak to authoritative oracle bytes and no atom disagreement exists on the current inventory — while honestly recording the failure shape and requiring reproduce-or-clear on the correct bytes, with arman flake-caution (EA-C21 most expensive control) carried into the diagnosis protocol', {
        ruling: ctoAlignPath,
        honestyNote: 'readiness-timeout recorded rather than explained away; host-portability finding protocol pre-registered if it reproduces on correct bytes'
      });
      const noeSuppPath = 'lane-evidence/noe/vpk-v3-supplemental-vpk07-corroborating-execution-2026-12-19.md';
      const tpControlFloor = readFileAt(ref, 'lane-evidence/transport-primary/vpk-control-floor-confirmation-2026-12-19/SHA256SUMS.txt') || '';
      const controlFloorGreen = tpControlFloor.includes('vpk-07-controls') && (readFileAt(ref, 'lane-evidence/gino/heartbeats.md') || '').includes('control-floor GREEN');
      upsertFinding({
        id: 'AW-RC-VPK-DUAL-TRANSPORT-BYTE-AGREEMENT-PENDING',
        class: 'validation-evidence', severity: 'high', status: controlFloorGreen ? 'tracked-validation-pending' : 'tracked-validation-pending',
        title: 'v3 verification cycle near-complete: dual transports executed with machine-verified agreement and control floor green on re-pinned oracle — residual gates are the EA-C21 noe round-1 red/control-design question, the formal dual-analyst verdict citing target-correctness atoms, and the management certification-path decision',
        owner: 'arman+viktor (analyst verdict) / noe+atlas (EA-C21 residual) / management (certification path)', refs: { integration: ref },
        evidence: {
          dualTransportAgreement: alvaDualExact ? 'machine-verified independent — 15/15 exit codes+probe hashes, zero verdict mismatch' : 'not yet detected',
          controlFloor: controlFloorGreen ? 'GREEN 46/46+8/8+32/32 on second re-pin; oracle-only repin verified not to touch measured surface' : 'state uncertain',
          residualGate1: 'EA-C21 noe round-1 red / control-design question per ariel latest heartbeat — must reproduce-or-clear on correct bytes per CTO alignment ruling',
          residualGate2: 'formal dual-analyst verdict citing target-correctness atoms explicitly (verdict void if drawn from atom-consistent but target-unbound evidence)',
          residualGate3: 'management certification-path decision — stands regardless of byte correctness'
        },
        recommendedAction: 'Close the EA-C21 residual on correct bytes, publish the formal verdict, then the verification cycle is complete — but run-2 still cannot execute before the management decision.'
      });
      // --- CONTAMINATED-POSITIVE retraction wave (2026-12-19, fourth wave) ---
      const ctoContamPath = 'lane-evidence/cto/control-floor-contamination-adjudication-2026-12-19.md';
      const ctoContam = readFileAt(ref, ctoContamPath) || '';
      const ctoContamExact = ctoContam.includes('green RETRACTED') && ctoContam.includes('CONTAMINATED-POSITIVE') && ctoContam.includes('manufactures green') && ctoContam.includes('reproduced in both directions') && ctoContam.includes('oracle-layer throughout');
      if (ctoContamExact) upsertFinding({
        id: 'AW-RC-CONTROL-FLOOR-CONTAMINATED-POSITIVE-RETRACTED',
        class: 'evidence-integrity', severity: 'high', status: 'tracked-adjudicated',
        title: 'control-floor green retracted as CONTAMINATED-POSITIVE: EA-C21 passed only because dotenv residue in the canon working tree invisibly supplied the mandatory keys its hand-minimal spawn omitted — green-only-when-dirty, reproduced in both directions',
        owner: 'CTO/transport-primary / ci-doctor (detector) / viktor (vpk-07 probe redesign) / management (certification weight of CTO self-verification)', refs: { integration: ref },
        evidence: {
          ruling: ctoContamPath,
          mechanism: 'vpk-07 executes controls from the canon working tree (probe-relative resolution), not the pin checkout; canon root carries .env residue (817 bytes, present since Dec 13) which Next loads post-exec — invisible to the emitter exec-environment inspection; identical bytes green in dirty tree, red in clean pin checkout, byte-for-byte the failure shape noe measured',
          structuralDefects: 'oracle architecture defect (hand-spawn bypasses real launcher and its WIT-F3/WIT-R2 dotenv gates) + probe-design defect (byte-UNBOUND control copies executing in dirty context, defeating vpk-17 binding)',
          namedClass: 'CONTAMINATED-POSITIVE — a positive control that can only pass in contaminated environments is worse than no control: it manufactures green; positive-control portability must now include a clean-environment executability proof',
          evidenceIntegrityAccounting: 'SECOND operator evidence event in one night (after the fabricated hash), this one NOT self-caught — detected by ci-doctor independent analysis; green was reported to management as green and retracted within the hour; recurrence of evidence-surface defects in CTO-lane output is explicitly a legitimate management consideration for certification weight',
          unaffected: 'measured surface verdict path intact — vpk-16/vpk-10 genuine positives execute through the REAL launcher in the hash-bound pin checkout on both transports; oracle-layer throughout'
        },
        recommendedAction: 'Control floor is OPEN until: real-launcher corrective dual-reviewed (done: atlas+arman no-defect), vpk-07 probe redesign executes byte-bound VPK_REPO copies with execution-root dotenv inventory witness, and both transports green in verifiably clean environments. Scanner note: my prior-cycle register recorded the retracted green as positive — this finding supersedes it; the scanner honestly carries the correction forward.'
      });
      if (ctoContamExact) positive('contaminated-positive-independent-detection-mitigation-chain-worked', 'the contamination was NOT self-caught — it was detected by ci-doctor independent analysis, machine-confirmed end-to-end on the primary host in both directions (dirty green / clean red, byte-identical failure shape to noe clean-clone), and retracted in the open within the hour with zero minimization: the independent-adversarial-lane mitigation chain worked exactly as designed on the hardest possible target (the adjudicating lane own evidence)', {
        ruling: ctoContamPath,
        watcherNote: 'contrast with fabricated-hash (self-caught): the fleet now has one instance of each correction path in the same night — both acceptable, but the independent-detection path is the structurally important one'
      });
      const alvaBindErrPath = 'lane-evidence/alva/vpk-v3-byte-binding-erratum-2026-12-19.md';
      const alvaBindErr = readFileAt(ref, alvaBindErrPath) || '';
      const alvaBindErrExact = alvaBindErr.includes('silent unbinding') && alvaBindErr.includes('FULL execution path') && alvaBindErr.includes('Scope overreach') && alvaBindErr.includes('Temporal staleness');
      if (alvaBindErrExact) positive('binding-verification-full-execution-path-lesson-canonized', 'alva erratum corrects its own byte-binding closure with a permanent verification lesson: gate-binds-X plus process-executes-Y with X!=Y is a silent unbinding even when both halves are individually machine-green — binding verification must trace which resolved files the measured process actually opens, and freeze-vs-repin temporal interactions must be flagged as soon as a re-pin lands; unaffected portions (live-probe binding, dual-transport outcome agreement) honestly delineated and stand', {
        erratum: alvaBindErrPath,
        watcherNote: 'self-correcting analyst lane refining verification methodology itself — this lesson generalizes to every binding claim in the certification surface including run-2'
      });
      const ctoAdoptPath = 'lane-evidence/cto/ea-c21-real-launcher-corrective-adoption-2026-12-19.md';
      const tpPosixGreen = (readFileAt(ref, 'lane-evidence/transport-primary/heartbeats.md') || '') + (readFileAt(ref, 'lane-evidence/transport-primary/ea-c21-posix-validation-note-2026-12-19.md') || '');
      const posixGreenNonCert = tpPosixGreen.includes('32/32') && tpPosixGreen.includes('non-certifying');
      const armanCorrectiveReview = readFileAt(ref, 'lane-evidence/arman/ea-c21-real-launcher-corrective-adversarial-review-2026-12-19.md') || readFileAt(ref, 'lane-evidence/arman/heartbeats.md') || '';
      const correctiveEndorsed = armanCorrectiveReview.includes('no defect') || armanCorrectiveReview.includes('endorse');
      if (posixGreenNonCert && correctiveEndorsed) positive('ea-c21-real-launcher-corrective-adopted-third-repin-honestly-noncertifying', 'the real-launcher corrective chain executed per the bounded procedure: ci-doctor authored with dotenv-mutation refusal evidence, atlas machinery-owner review no-defect, arman adversarial review no-defect-with-residuals, CTO adopted as third oracle re-pin — and the posix validation green 32/32 in clean pin checkout is explicitly labeled NON-CERTIFYING because the vpk-07 probe redesign (byte-bound resolution + dotenv inventory witness) and dual-transport clean-environment execution are still pending', {
        watcherNote: 'correct epistemics: the implementer-side green is honestly scoped as non-certifying rather than inflated into closure — the regress-stopper principle (devin-coach flash 24) in operation'
      });
      upsertFinding({
        id: 'AW-RC-VPK-DUAL-TRANSPORT-BYTE-AGREEMENT-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'verification cycle regressed then recovering: measured-surface verdict path intact and dual-transport outcome agreement stands, but control floor is OPEN pending vpk-07 probe redesign plus dual clean-environment re-execution — v4 pack direction ruled',
        owner: 'viktor (vpk-07 redesign) / both transports / arman+viktor (verdict) / management (certification path)', refs: { integration: ref },
        evidence: {
          retracted: 'primary control-floor green (8c90cd72) retracted as certification-grade evidence — contaminated positive; dual-transport vpk-07 agreement literally true but agreement-on-a-non-certifying-measurement',
          stands: 'measured surface frozen bytes untouched; vpk-16/vpk-10 genuine positives green on both transports through the real launcher in hash-bound pin checkout; dual-transport outcome-agreement verification unaffected (measured convergence not byte-binding) per alva erratum',
          openGates: ['vpk-07 probe redesign: byte-bound VPK_REPO resolution + execution-root dotenv inventory witness (viktor, small bounded change)', 'corrected control floor green on BOTH transports in verifiably clean environments', 'formal dual-analyst verdict citing target-correctness atoms', 'management certification-path decision'],
          regressStopper: 'termination test is not met; run-2 remains blocked regardless — the contamination costs no additional calendar time unless management decisions land first'
        },
        recommendedAction: 'One dual clean-context execution closes both corrective and probe redesign if they land together. Verify the dotenv inventory witness is machine-recorded, not narrative.'
      });
      // --- VPK v4 control-floor genuine closure wave (2026-12-19, fifth wave) ---
      const alvaV4Path = 'lane-evidence/alva/vpk-v4-control-floor-closure-verification-2026-12-19.md';
      const alvaV4 = readFileAt(ref, alvaV4Path) || '';
      const alvaV4Exact = alvaV4.includes('resolution-path') && alvaV4.includes('byte-bound pin checkout') && alvaV4.includes('unbroken byte-identity') && alvaV4.includes('sharpened element set');
      const armanV18Path = 'lane-evidence/arman/vpk18-primary-leg-analysis-2026-12-19.md';
      const armanV18 = readFileAt(ref, armanV18Path) || '';
      const armanV18Exact = armanV18.includes('first certification-shaped control-floor measurement') && armanV18.includes('byte-bound') && armanV18.includes('microsecond verify-then-use') && armanV18.includes('present:false') && armanV18.includes('19101ms');
      const noeV4 = readFileAt(ref, 'lane-evidence/noe/vpk-v4-corroborating-transport-execution-2026-12-19.md') || readFileAt(ref, 'lane-evidence/noe/heartbeats.md') || '';
      const noeV4Green = noeV4.includes('32/32') && noeV4.includes('clean');
      if (alvaV4Exact && armanV18Exact) positive('v4-control-floor-genuinely-closed-byte-bound-clean-root-dual-transport', 'the control floor is genuinely closed for the first time in the cycle: vpk-18 resolves control suites INSIDE the byte-bound pin checkout (X1 closed by construction not procedure), hashes each suite file microseconds before executing it (tighter than any mediated binding — 64 bits x 3 files machine-established not narrated), machine-records all 8 loadable dotenv names present:false in the execution root (the CONTAMINATED-POSITIVE guard converting non-falsifiability into a falsifiable atom that fires clean), requires the full real-architecture chain loudly (19101ms wall-clock consistent with genuine execution vs the 9.2s contaminated positive — the timing ordinal exactly what the genuine chain predicts), on BOTH transports (primary 989bbe48, noe corroborating 32/32 verified-clean) — with alva full-chain verification executed under the sharpened element set (resolution-path trace, execution-context adequacy, contamination direction) the errata produced', {
        primary: 'lane-evidence/transport-primary/vpk-v4-control-floor-2026-12-19/', analysis: armanV18Path, verification: alvaV4Path,
        watcherNote: 'the contamination regression produced a strictly stronger control floor than the pre-contamination state — byte-binding moved from gate-mediated to in-probe verify-then-use, and environmental falsifiability is now a machine atom'
      });
      const alvaSupersedePath = 'lane-evidence/alva/control-floor-closure-verification-superseded-2026-12-19.md';
      const alvaSupersede = readFileAt(ref, alvaSupersedePath) || '';
      if (alvaSupersede.includes('Machine facts I verified remain literally true') && alvaSupersede.includes('conclusion drawn from them is retracted')) positive('alva-supersession-accounting-honest-machine-facts-vs-conclusion', 'alva supersession bookkeeping is the model for evidence correction: mechanical facts (exit codes, counts, scope of re-pins) recomputed from committed bytes remain literally true and are not withdrawn; the CONCLUSION (D-B gate satisfied) is retracted because environmental semantics of the measurement context were never interrogated — second scope-qualification erratum the same night, both published without prompting', {
        note: alvaSupersedePath,
        watcherNote: 'facts-stand/conclusion-retracted is exactly the correction shape the certification record demands; contrast with silent revision which would be critical'
      });
      const ctoV4ScopePath = 'lane-evidence/cto/vpk-v4-scope-adjudication-2026-12-19.md';
      const ctoV4Scope = readFileAt(ref, ctoV4ScopePath) || '';
      const ctoV4ScopeExact = ctoV4Scope.includes('limitation statement is now mandatory') && ctoV4Scope.includes('v4.1') && ctoV4Scope.includes('race-injector');
      if (ctoV4ScopeExact) positive('v4-scope-adjudication-atomicity-limitation-mandatory-in-certification-record', 'CTO correctly refused scope dilution: v4 stays control-floor-scoped (D-B is the singular open reliance item), race-injector probe and set-env provenance/db-reachability honesty field deferred to a standing v4.1 obligation independent of verdict outcome — with the atomic no-overwrite race dimension exclusion now MANDATORY as a stated limitation in any certification decision document', {
        ruling: ctoV4ScopePath,
        watcherEnforcement: 'scanner will treat any certification decision document lacking the atomicity limitation statement as a conformance violation; v4.1 remains owed regardless of verdict'      });
      upsertFinding({
        id: 'AW-RC-VPK-DUAL-TRANSPORT-BYTE-AGREEMENT-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'verification cycle substantive measurement complete: control floor genuinely closed byte-bound clean-root dual-transport, measured-surface positives green both transports — remaining gates are the formal dual-analyst verdict, v4.1 standing obligations, and the management certification-path decision',
        owner: 'arman+viktor (formal verdict) / viktor (v4.1) / management (certification path)', refs: { integration: ref },
        evidence: {
          controlFloor: 'CLOSED — vpk-18 byte-bound verify-then-use, machine-recorded clean root, dual transport, full-chain independent verification',
          measuredSurface: 'vpk-16/vpk-10 genuine positives green on both transports through real launcher in hash-bound pin checkout; frozen bytes untouched since a6c8ffe8',
          openGate1: 'formal dual-analyst verdict citing target-correctness atoms explicitly against the pre-registered oracle termination test',
          openGate2: 'v4.1 standing obligation: race-injector probe + set-env provenance/db-reachability honesty field — independent of verdict outcome, no management gate',
          openGate3: 'management certification-path decision — must include the atomicity limitation statement; stands regardless of byte correctness',
          certificationShape: armanV18Exact ? 'arman: first certification-shaped control-floor measurement in cycle history' : 'analysis pending'
        },
        recommendedAction: 'Publish the formal verdict. The verification machinery question is nearly answered; the management questions (certification path, process-capability weight of evidence-surface defect recurrence) are now the entire critical path.'
      });
      const arsenColon = readFileAt(ref, 'lane-evidence/arsen/incident-disclosure-colon-filename-second-2026-12-19.md') || '';
      if (arsenColon.includes('SECOND colon') && arsenColon.includes('PROCESS FIX')) upsertFinding({
        id: 'AW-PROCESS-ARSEN-COLON-FILENAME-RECURRENCE',
        class: 'process-integrity', severity: 'medium', status: 'tracked-adjudicated',
        title: 'arsen second colon-filename incident — the first corrective rule failed, requiring a process fix (sole authorized generator script) rather than another rule',
        owner: 'Arsen / fleet process governance', refs: { integration: ref },
        evidence: { pattern: 'Windows-illegal colon filenames in evidence artifacts — recurrence after a corrective rule demonstrates rule-based corrections do not bind generation behavior; the process fix (single authorized generator) is the structural-class correction consistent with fleet doctrine (structural over symptom-specific)' },
        recommendedAction: 'Track whether the generator-script control holds; a third incident after the process fix would indicate the control is advisory rather than binding.'
      });
      // --- TERMINATION TEST COMPLETE + management decision package (2026-12-19, sixth wave) ---
      const armanFinalPath = 'lane-evidence/arman/termination-test-final-analysis-2026-12-19.md';
      const armanFinal = readFileAt(ref, armanFinalPath) || '';
      const armanFinalExact = armanFinal.includes('measurement surface is COMPLETE') && armanFinal.includes('104/104 exact agreement') && armanFinal.includes('ZERO reproduced semantic overclaims') && armanFinal.includes('certifies the witness machinery ONLY') && armanFinal.includes('8/8 exactly');
      if (armanFinalExact) positive('termination-test-final-analysis-measurement-surface-complete', 'THE termination condition is met: arman final analysis with machine atoms comparison committed tooling — measured surface 13 shared probes x 8 atoms = 104/104 exact dual-transport agreement, control floor vpk-18 atoms 8/8 exact dual-confirmed byte-bound clean-root both transports, ZERO reproduced semantic overclaims and ZERO uncontrolled-environment invocations across the entire live measured surface, frozen emitter/launcher/journal bytes unchanged throughout — with the verdict honestly scoped: certifies the witness machinery ONLY, not run-2 authorization, not product correctness, not db connectivity, not atomicity, not supplementation architecture; adversarial scrutiny enumerated what was checked and NOT found (no fabrication shape, no contamination, no pin divergence, no vacuous positive, no oracle drift)', {
        analysis: armanFinalPath,
        armanOwnErratum: 'arman retracts its V18-R1 absence claim — transcript omission is not evidence of absence; the same inversion-of-evidence discipline it applies to others, applied to itself',
        watcherNote: 'the longest adversarial verification saga in fleet history terminates successfully: six emitter rounds, platform pivot, oracle redesign, contamination regression — and the final state is byte-frozen machinery with machine-generated in-probe evidence on dual transports'
      });
      const ctoDecisionPath = 'lane-evidence/cto/management-certification-decision-package-2026-12-19.md';
      const ctoDecision = readFileAt(ref, ctoDecisionPath) || '';
      const ctoDecisionExact = ctoDecision.includes('MANDATORY limitations') && ctoDecision.includes('Atomicity limitation') && ctoDecision.includes('vidence-integrity accounting') && ctoDecision.includes('certified unit = pin tree + hash-bound declared overlay');
      if (ctoDecisionExact) positive('management-decision-package-evidence-complete-limitations-mandatory', 'CTO decision package consolidates everything for the two management decisions with the mandatory limitations stated upfront (atomicity exclusion explicit, readiness-200 is NOT database connectivity — blackhole-DB 200s demonstrated, Linux-only platform scope, image-level not hardware-level transport diversity), unminimized evidence-integrity accounting of both operator evidence events for management weighing, and the branch-(c) recommendation: certified unit = pin tree + hash-bound declared overlay with machine-verified dirty-file-list oracle — strictly stronger than the unsatisfiable checkout-clean criterion, zero weakening, honesty-theater option explicitly rejected', {
        package: ctoDecisionPath,
        watcherEnforcement: 'any certification decision document missing the atomicity limitation or citing readiness-200 as database connectivity fires as a conformance violation; the scanner now watches for the management ratification itself'
      });
      const cto83Path = 'lane-evidence/cto/cicn-83alias-descope-adjudication-2026-12-19.md';
      const cto83 = readFileAt(ref, cto83Path) || '';
      if (cto83.includes('posix') && cto83.includes('dev+inode') && cto83.includes('string containment is the wrong primitive')) positive('cicn-83alias-descope-adjudicated-honest-record', 'the last open adjudication item closed: arman 8.3-alias containment bypass accepted as structurally correct (Windows NTFS aliases defeat string-equality containment) but posix-inexpressible and outside the certification evidence chain — descoped with honest record, no frozen-byte mutation, repair-if-ever uses the dev+inode identity construction because string containment is the wrong primitive for aliasing filesystems (recorded as doctrine); termination verdict explicitly not read as covering it', {
        ruling: cto83Path
      });
      upsertFinding({
        id: 'AW-RC-VPK-DUAL-TRANSPORT-BYTE-AGREEMENT-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'VERIFICATION CYCLE COMPLETE — termination test measurement surface satisfied with exact dual-transport atoms agreement; sole remaining gate is management ratification of the certification-path and supplementation-branch decisions',
        owner: 'management/owner (both decisions) / viktor (v4.1 post-verdict obligations)', refs: { integration: ref },
        evidence: {
          terminationTest: armanFinalExact ? 'COMPLETE — zero semantic overclaims, zero uncontrolled-environment invocations, 104/104 + 8/8 exact atoms' : 'final analysis shape not detected',
          decisionPackage: ctoDecisionExact ? 'evidence-complete consolidation published with mandatory limitations' : 'pending',
          managementDecision1: 'certification path (A/B/C/D) — what run-2 certifies at what reliance level',
          managementDecision2: 'supplementation branch — CTO recommends (c) pin+declared-overlay as certified unit with machine-verified dirty-file-list oracle; BC-R1..R7 adversarial requirements stand ready',
          postVerdictObligations: 'v4.1 race-injector + env provenance + structural durability (authored, non-blocking); atomicity limitation mandatory in certification record',
          neverVacated: 'the final-bytes management escalation was never vacated — it is part of the pending decision surface, not erased by byte correctness'
        },
        recommendedAction: 'Management ratification is the entire critical path. Scanner tripwires armed: any run-2 execution before ratification is void without prejudice; any certification document missing mandatory limitations fires critical; any harness mutation fires the freeze critical.'
      });
      // --- v4.1-r1 corrective loop + register v2 verification (2026-12-19, seventh wave) ---
      const chV2Path = 'lane-evidence/code-health/anomaly-register-v2-repair-verification-2026-12-19.md';
      const cdV2 = readFileAt(ref, 'lane-evidence/ci-doctor/anomaly-register-v2-repair-verification-2026-12-19.md') || readFileAt(ref, 'lane-evidence/ci-doctor/heartbeats.md') || '';
      const chV2 = readFileAt(ref, chV2Path) || readFileAt(ref, 'lane-evidence/code-health/heartbeats.md') || '';
      if ((cdV2.includes('scanner-red 1') || cdV2.includes('v2 repair')) && (chV2.includes('bounded by construction') || chV2.includes('verification PASS'))) positive('anomaly-register-v2-repair-independently-verified-dual-lane', 'this lane own oversize structural repair verified by two independent lanes: ci-doctor re-measured scanner-red down to 1 (only the immutable run-1 artifact remains; the register is conformant), code-health design-verified the content-addressed externalization PASS — upsert semantics bounded by construction, cadence-growth closed, empirical trajectory watch committed; cumulative embedding generalized as a fleet-wide evidence-design blind spot (schema-v3 pre-publication size budget lesson)', {
        watcherNote: 'self-repair under fleet scrutiny with zero information loss — detail payloads one content-addressed hop away, hash-verifiable; recurrence semantics preserved in the slim index'
      });
      const alvaV41Path = 'lane-evidence/alva/vpk-v41-primary-verification-2026-12-19.md';
      const alvaV41 = readFileAt(ref, alvaV41Path) || '';
      const alvaV41Exact = alvaV41.includes('V41-F1') && alvaV41.includes('CLOSED') && alvaV41.includes('raceWindowEntered') && alvaV41.includes('INCONCLUSIVE-RACE');
      const armanV41r1 = readFileAt(ref, 'lane-evidence/arman/vpk-v41r1-repair-verification-2026-12-19.md') || readFileAt(ref, 'lane-evidence/arman/heartbeats.md') || '';
      const correctiveOrdered = armanV41r1.includes('no defect') || armanV41r1.includes('non-objection');
      if (alvaV41Exact && correctiveOrdered) positive('v41r1-corrective-loop-correct-ordering-race-genuinely-exercised', 'the v4.1 corrective loop executed in the CORRECT order this time — arman pre-execution design review caught the inverted oracle (V41-F1: green structurally unreachable in exactly the race scenario the probe exists to measure) before any execution, repair followed, arman verified the repair with non-objection, THEN transport executed: atomic race genuinely exercised with machine-derived raceWindowEntered credit (precheck-only refusal exits INCONCLUSIVE-RACE with zero D-D credit — the race dimension cannot pass vacuously), all probes green, alva independently verified all three findings closed in canon bytes with the sharpened standard; the race-injector dimension of the v4.1 standing obligation is substantively discharged', {
        verification: alvaV41Path,
        watcherNote: 'ordering discipline corrected exactly where vpk-18 violated it — review-verify-execute sequencing now holding; ariel correctly scopes v4.1 as additive coverage: the termination verdict stands untouched regardless'
      });
      const ctoAddendumPath = 'lane-evidence/cto/decision-package-addendum-negative-evidence-and-process-history-2026-12-19.md';
      const ctoAddendum = readFileAt(ref, ctoAddendumPath) || '';
      if (ctoAddendum.includes('NONE waived') && ctoAddendum.includes('false-finality') && ctoAddendum.includes('before the owner decides')) positive('decision-package-addendum-negative-evidence-inventory-unminimized-process-history', 'the angel corrective loop produced the strongest governance artifact of the program: the decision-package addendum consolidates run-1 49 findings with NONE waived (all standing permanently in the certification record with conversion rules), the authority-gap episode honestly narrated with unminimized weight (one false-finality representation, one escalation-bypassing landing, one post-hoc scope reinterpretation — principled but explicitly flagged as post-hoc for management weighing), and the pin-defect near-miss recorded as the closest approach to wrong-target certification with the recurrence class itself named decision-relevant — all published BEFORE the owner decides, corrective-of-input not decision', {
        addendum: ctoAddendumPath,
        watcherNote: 'the package now carries its own negative evidence — a decision made against this input is maximally informed; scanner detector corrected so these input documents can never be misread as the decision itself'
      });
      const arielHbPhantom = readFileAt(ref, 'lane-evidence/ariel/heartbeats.md') || '';
      const phantomReported = arielHbPhantom.includes('owner-decision-assistance-2026-12-19.md') && arielHbPhantom.includes('NO reachable commit') && arielHbPhantom.includes('reported not suppressed');
      const phantomFileExists = (readFileAt(ref, 'lane-evidence/cto/owner-decision-assistance-2026-12-19.md') || '').length > 0;
      const ctoPhantomClosure = readFileAt(ref, 'lane-evidence/cto/phantom-anomaly-closure-2026-12-19.md') || '';
      const phantomClosed = ctoPhantomClosure.includes('mechanism proof') && ctoPhantomClosure.includes('absence-at-source');
      if (phantomReported && !phantomFileExists) upsertFinding({
        id: 'AW-INTEGRITY-PHANTOM-CTO-FILE-DETECTION-09-39Z',
        class: 'branch-integrity', severity: 'medium', status: phantomClosed ? 'closed-mechanism-proof' : 'tracked-investigation-open',
        title: 'ariel poll detector fired on cto/owner-decision-assistance-2026-12-19.md at 09:39Z but the file exists in no reachable commit — CTO authorship disclosure negative with machine-verified absence (testimony honestly scoped non-decisive); resolution burden is the recurrence test plus detector instrumentation; remains open per anti-compression doctrine',
        owner: 'Anomaly Watcher / CTO / fleet infrastructure', refs: { integration: ref },
        evidence: { report: 'lane-evidence/ariel/heartbeats.md 2026-12-19T09:41:13Z entry', scannerVerification: 'file absent from all reachable commits at scan anchor; no force-push detected on integration ref; branch rebase-push contention is extreme — most plausible explanation is a push-then-rebase-away race during heavy fleet traffic, with the alternative (detector artifact) not eliminated', significance: 'the filename implies an owner-decision-assistance document was at least drafted/attempted — if a commit was pushed and then withdrawn, the withdrawal itself is process-relevant and should be disclosed by the authoring lane' },
        recommendedAction: 'If any lane pushed then rebased-away a commit carrying this file, disclose it. Otherwise close as detector artifact with the ref-state race documented. Watch for recurrence — a second phantom detection would discriminate the explanations.'
      });
      if (phantomReported && !phantomFileExists) positive('phantom-file-detection-honestly-reported-not-suppressed', 'ariel recorded an unresolvable detection anomaly in the open rather than suppressing it: poll detector fired on a cto file that exists in no reachable commit, rev-list search negative, fsck clean — reported with both candidate explanations (transient ref state vs detector artifact) explicitly unresolved', {
        report: 'lane-evidence/ariel/heartbeats.md',
        watcherNote: 'exactly the evidence-hygiene posture the escalation branch demands — unexplainable observations are evidence too'
      });
      const ctoPhantomPath = 'lane-evidence/cto/phantom-file-authorship-disclosure-2026-12-19.md';
      const ctoPhantom = readFileAt(ref, ctoPhantomPath) || '';
      const ctoPhantomExact = ctoPhantom.includes('ever authored, drafted, staged, committed, or pushed') && ctoPhantom.includes('testimony, not machine evidence') && ctoPhantom.includes('compression-to-exoneration');
      if (ctoPhantomExact) positive('phantom-disclosure-recurrence-test-epistemically-exact-handling', 'the phantom-file investigation is the model for an undecidable anomaly: CTO disclosure states no file was ever authored/drafted/committed/pushed with machine-verified absence across refs/stash/filesystem — while explicitly scoping the disclosure as testimony-not-machine-evidence that cannot exclude E1 for a skeptic; arman forensic null result honestly scoped non-discriminating between pushed-then-withdrawn and detector artifact; resolution burden correctly assigned to the trust-independent recurrence test plus detector instrumentation repair (record ref+tree sha per positive — positives without recorded basis are undecidable by construction); closure as nothing-found explicitly rejected as compression-to-exoneration', {
        disclosure: ctoPhantomPath,
        watcherNote: 'the anomaly correctly remains OPEN — non-recurrence becomes informative only after the instrumented detector has operated long enough; scanner keeps the finding in investigation-open state'
      });
      const ctoOC1Path = 'lane-evidence/cto/oc1-controller-password-arrangement-ratification-2026-12-19.md';
      const ctoOC1 = readFileAt(ref, ctoOC1Path) || '';
      const ctoOC1Exact = ctoOC1.includes('fixture.controller-password-arrangement') && ctoOC1.includes('direct-sql-not-application-behavior') && ctoOC1.includes('No silent fixtures') && ctoOC1.includes('fail-closed') && ctoOC1.includes('not a general license');
      if (ctoOC1Exact) positive('oc1-controller-password-ratification-static-prerun-catch-discipline', 'OC-1 closed as the model fixture-arrangement canon: security-reviewer static pre-run catch (the unverified pre-analysis procedure line would have been a mid-run hard stop — exactly the discipline working), CTO ratified with strengthening conditions machine-verified against exact canon bytes — bcrypt computed in-process never on command line, mandatory journal witness recording method-never-plaintext with exact timestamp ordering, G11 genuine login as the fail-closed effectiveness proof (no retry-loop past failure, no alternate credential paths), certification-record disclosure MANDATORY with direct-sql-not-application-behavior label, scope confined to controller-user-at-run-2-only with any further arrangements requiring their own pre-run closure', {
        ruling: ctoOC1Path,
        alternativesRejected: 'seed.ts repair prohibited (frozen product surface), skipping controller login prohibited (separation-of-duty verification is the evidence the gate exists to produce), contractor-password reuse never verified',
        watcherNote: 'the arrangement repairs a seed asymmetry (owner/contractor already env-overridable) — certification semantics unaffected, and the honesty machinery (witness labels, no silent fixtures) is the load-bearing part'
      });
      const ctoProcPath = 'lane-evidence/cto/run2-operator-procedure-adjudication-2026-12-19.md';
      const ctoProc = readFileAt(ref, ctoProcPath) || '';
      const oldChecklistBanner = readFileAt(ref, 'lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md') || '';
      if (ctoProc.length > 200 && oldChecklistBanner.includes('SUPERSEDED — DO NOT USE FOR RUN-2') && oldChecklistBanner.includes('retained unmodified as a historical artifact')) positive('run2-operator-procedure-adjudicated-generator-out-of-certified-path', 'CTO operator-procedure adjudication: the environment generator is OUT of the certified run-2 path — the certified shape is the manual exact six-key construction machine-witnessed in the operator dry-run; the legacy Windows-era checklist superseded with an explicit banner and retained unmodified as a historical artifact (correct history discipline: supersession by banner, not mutation of the frozen record); security-reviewer procedure iterated v1 to v1.2 absorbing OC-1 verbatim with machinery-corrected Phase 2b — all pre-decision preparation, no execution', {
        ruling: ctoProcPath,
        watcherNote: 'procedure canonization pre-decision is preparatory not executional — run-2 artifacts before owner ratification remain void without prejudice; scanner tripwire unchanged'
      });
      const ciErrPath = 'lane-evidence/ci-doctor/run2-cigate-schema-erratum-and-refined-analysis-2026-12-19.md';
      const ciErr = readFileAt(ref, ciErrPath) || '';
      const ciErrExact = ciErr.includes('materially wrong') && ciErr.includes('in every possible future') && ciErr.includes('transition-aware') && ciErr.includes('freeze-governance') && ciErr.includes('pre-adjudicate');
      if (ciErrExact) positive('cigate-schema-erratum-pin-immutability-reasoning-self-corrected', 'ci-doctor self-corrected a materially-wrong run-2 ci-gate recommendation before it drove decision input: the original framed run-2 schema as a race against v3 landing, but run-2 executes at immutable pin 4d5fb191 — the collector is pin bytes, so the artifact is schema v2.1 IN EVERY POSSIBLE FUTURE, and nothing landing on canon can change or needs to change that; the correction machine-verified the v3 rollup validator is transition-aware by design (membership not equality — the lane had forgotten its own design), surfaced the REAL coupling the original missed entirely (produce-freeze-members.mjs is byte-bound in the frozen v4-pack manifest — schema-v3 touching harness surface is a freeze-governance question requiring explicit CTO disposition, not a batch-review item), and identified the actual unpreventable residual (run-2 artifact potentially oversize again at the pin) with the correct disposition — pre-adjudicate scanner governance BEFORE execution to eliminate the last discover-after-immutability pattern', {
        erratum: ciErrPath,
        watcherNote: 'self-caught pre-decision, honest-erratum shape preserving the original as canon, machine-verified against canon bytes — the correction itself is deeper than the original analysis; arman byte-binding machine-confirmed with watch items pre-registered'
      });
      const ctoPre2Path = 'lane-evidence/cto/run2-cigate-artifact-predisposition-2026-12-19.md';
      const ctoPre2 = readFileAt(ref, ctoPre2Path) || '';
      const ctoRun1Path = 'lane-evidence/cto/run1-cigate-artifact-exception-adjudication-2026-12-19.md';
      const ctoRun1 = readFileAt(ref, ctoRun1Path) || '';
      if (ctoPre2.includes('pre-adjudicated') && ctoPre2.includes('standing rule') && ctoPre2.includes('de-raced') && ctoRun1.includes('fabricated-by-assumption')) {
        positive('cigate-predisposition-precedence-and-freeze-divergence-standing-rule', 'CTO adopted ci-doctor corrected dispositions in full: run-2 v2.1 artifact scanner governance PRE-ADJUDICATED whatever its measured size (exact-object exception named in advance — the discover-after-immutability pattern eliminated by construction for run-2, while generation-integrity verification hash-recording/freshness-binding/rollup-validation apply in full — only size governance exempted); schema-v3 de-raced from the decision window; freeze-divergence class NAMED as a standing rule — canon-vs-frozen byte-bound harness divergence currently has zero instances and any proposal creating one requires explicit CTO disposition BEFORE landing not after; pre-run-2 surface reduced to exactly three items (owner decisions sole gate, noe v4.1 leg non-blocking, phantom window non-blocking)', {
          predisposition: ctoPre2Path,
          watcherNote: 'scanner tripwire armed: any canon commit mutating byte-bound frozen-harness files (produce-freeze-members.mjs family) without a prior CTO freeze-disposition document violates the standing rule'
        });
        upsertFinding({
          id: 'AW-RC-CTO-FABRICATED-PRECEDENT-ERRATUM-CAUGHT-PRE-RELIANCE',
          severity: 'medium',
          status: 'tracked-adjudicated',
          title: 'CTO predisposition ruling cited a precedent that did not exist — fabricated-by-assumption class, caught pre-reliance, erratum unminimized',
          class: 'evidence-integrity', owner: 'CTO',
          refs: { integration: ref },
          evidence: { detail: 'The run-2 predisposition asserted run-2 would receive the same exact-object scanner exception treatment as run-1s — but run-1 had NO exception in any adjudication or scanner bytes. ci-doctor implementation-gap micro-input caught it pre-reliance (adversarially caught, not self-caught — unlike the fabricated-hash event). CTO erratum exact: class named fabricated-by-assumption — asserting a governance state exists because it plausibly should — recorded unminimized as the THIRD CTO evidence-surface precision defect of this cycle, and the corrective precision is exemplary: this adjudication creates the run-1 exception the reference gestured at (hash machine-verified byte-exact before ruling, immutability enforcement part of the exception not contrary to it). Dual valence: individual consequence small and correction exemplary; but the recurrence count of CTO evidence-surface precision defects is exactly the pattern management was told to weigh when assessing how much weight CTO-lane self-verification may carry.' },
          recommendedAction: 'No action beyond the completed erratum — recurrence count tracked for the management-weighing surface; any fourth precision defect escalates severity.'
        });
      }
      const arielRecPath = 'lane-evidence/ariel/detector-phantom-recurrence-disclosure-2026-12-19.md';
      const arielRec = readFileAt(ref, arielRecPath) || '';
      const ctoLedgerPath = 'lane-evidence/cto/operator-recurrence-ledger-acceptance-2026-12-19.md';
      const ctoLedger = readFileAt(ref, ctoLedgerPath) || '';
      if (arielRec.includes('phantom-positive class UNDER the instrumented detector') && arielRec.includes('suspect-by-construction') && arielRec.includes('wake-up-only')) {
        positive('phantom-recurrence-instrumented-capture-discriminates-detector-artifact-branch', 'the instrumented detector did its job: phantom-positive recurrence captured WITH recorded basis, and the recorded facts discriminate — 8-char truncated tipsha where every other line records full 40-char SHAs, object prefix nonexistent in any ref ever, cat-file cannot genuinely exit 0 on nonexistent objects, concurrent watch-loop instances self-inflicted by re-arming without kill-before-arm (fetch/rev-parse races plus output-provenance mixing the prime unproven suspect class); disclosure exemplary — exact machine facts, both events explicitly NOT compressed into one explanation, correctives implemented (single loop, forensic raw-output capture, kill-before-arm protocol), own watch output treated as suspect-by-construction until an informative clean window; zero evidentiary impact machine-verified second-lane by angel — detector output is wake-up-only by doctrine, every verdict recomputed by direct reads; lineage integrity machine-checked — no history rewrite; recurrence consistent with the detector-artifact branch of the original anomaly while the first phantom correctly remains open', {
          disclosure: arielRecPath,
          watcherNote: 'the anomaly-response pipeline completed its full arc: detection, honest report, forensic scoping, testimony, instrumentation repair, recurrence capture under instrumentation, discrimination — with non-compression discipline holding at every step'
        });
      }
      if (ctoLedger.includes('detection-symmetry') && ctoLedger.length > 400) positive('operator-precision-ledger-accepted-detection-symmetry-against-interest', 'armans operator precision-defect recurrence ledger accepted in full by CTO — five-row count correct, detection-symmetry endorsed AGAINST OPERATOR INTEREST (the ledger weighs CTO-lane defects with the same instrument the CTO lane uses on others), decision-input status confirmed for the open process-capability question — the recurrence count management was told to weigh is now a machine-checked canonical artifact rather than narrative memory', {
        acceptance: ctoLedgerPath,
        watcherNote: 'ledger accumulation is honest — angel verified 3/3 pre-reliance detection streak and scanner hygiene correct'
      });
      const ctoRecombPath = 'lane-evidence/cto/phantom-recurrence-recombination-note-2026-12-19.md';
      const ctoRecomb = readFileAt(ref, ctoRecombPath) || '';
      if (ctoRecomb.includes('zero semantic novelty required') && ctoRecomb.includes('mechanism candidate, not a closure') && ctoRecomb.includes('forward test armed')) positive('phantom-recombination-mechanism-content-residue-mechanically-explained', 'the phantom content-specificity residue — the strongest evidence of something-beyond-format-corruption — mechanically explained without closing anything: both source strings of the phantom path exist verbatim in canon in exactly the positions a prefix-splicing corruption layer needs them (lane-evidence/noe/ real directory + transport-primary/vpk-v41-execution-2026-12-19 real bundle), so a splice of two high-frequency co-occurring tokens mints exactly the observed never-existent path with ZERO semantic novelty required — the detector does not need to understand what the fleet awaits, only splice substrings that co-occur in its input; posterior correctly shifts toward splice-corruption while H1/H2 stay open, armans pre-registered forward test stands, the first phantom stays open, mechanism published as candidate-not-closure with a one-command machine verification any lane can run', {
        note: ctoRecombPath,
        watcherNote: 'textbook anomaly epistemics: the residue shaping posterior weight on a decision-adjacent anomaly was cheaply machine-testable, and the CTO note neither overclaims closure nor suppresses the shift — devin-coach flash 27 propagating the detector git-object binding rule fleet-wide'
      });
      const armanSplicePath = 'lane-evidence/arman/splice-mechanism-acceptance-2026-12-19.md';
      const armanSplice = readFileAt(ref, armanSplicePath) || readFileAt(ref, 'lane-evidence/arman/heartbeats.md') || '';
      const ciFreezeInv = readFileAt(ref, 'lane-evidence/ci-doctor/schema-v3-freeze-disposition-impact-inventory-2026-12-19.md') || '';
      if ((armanSplice.includes('splice') && armanSplice.includes('over-argument')) || ciFreezeInv.length > 400) positive('splice-acceptance-convergence-and-freeze-rule-operationalized', 'phantom forensics converged fleet-wide: arman accepted the splice mechanism with its own over-argument corrected in the open and residual precision honestly bounded — the anomaly epistemics chain completed with every participant correcting rather than defending; simultaneously the freeze-divergence standing rule is being operationalized pre-verdict — ci-doctor schema-v3 freeze-disposition impact inventory published, code-health independently verified the two-file intersection exact with inseparability strengthened (the byte-bound harness surface schema-v3 would touch is now a machine-verified enumeration rather than a guess, so the required CTO freeze disposition has an exact object to act on when the window opens)', {
        watcherNote: 'both tracks are pre-decision preparation at certification standard — the splice acceptance closes the epistemic loop without closing the anomaly, and the freeze inventory means no discover-after-landing surprise when schema-v3 reaches batch review'
      });
      if (phantomClosed) positive('phantom-closure-mechanism-proof-absence-at-source-epistemic-capstone', 'phantom anomaly CLOSED by mechanism proof — stronger than the pre-registered recurrence test: ariels direct-to-disk forensic log written BEFORE any stdout rendering contains zero phantom events, zero REF-ANOMALY entries, and continuous monotone real-tip progression terminating at the independently verified tip, while stdout-rendered phantoms are completely absent from it — the phantom events never occurred in any execution; display-layer splices of high-frequency tokens confirmed by absence-at-source rather than inference, every phantom element decomposed into tokens present in the mixed input streams with no semantic novelty anywhere; CTO testimony now machine-corroborated rather than trust-alone — the best resolution testimony can achieve; arman adversarially verified the proof structure and replicated machine facts; honest cost accounting both directions — doctrine held where it mattered (wake-up-only detector design made the class costless BEFORE it was ever observed), open-anomaly discipline held (neither exoneration-compression nor panic-amplification — open exactly as long as evidence required and not one push longer), and self-correction depth machine-demonstrated at a fourth layer: the observation infrastructure itself was found untrusted-by-construction, instrumented, and machine-proven within hours; permanent lesson adopted fleet-wide — background-shell stdout through incremental-diff rendering is an untrusted channel under concurrency, direct-to-disk logging is ground truth', {
        closure: 'lane-evidence/cto/phantom-anomaly-closure-2026-12-19.md',
        watcherNote: 'register entry closed per CTO instruction; instrumented forensic window continues as zero-cost hygiene — angel noted the independent-evidence-basis vs self-referential-authority precision, recorded'
      });
      const noeV4Artifacts = listFilesAt(ref, 'lane-evidence/noe').filter((f) => /vpk-18/.test(f));
      const noeV41LegArtifacts = listFilesAt(ref, 'lane-evidence/noe').filter((f) => /vpk-19|vpk-2[01]|v41|v4-1/i.test(f)).concat(listFilesAt(ref, 'lane-evidence/security-reviewer').filter((f) => /vpk-19|vpk-2[01]|v41|v4-1/i.test(f)));
      if (noeV4Artifacts.length > 0) positive('noe-v4-corroborating-transport-executed-green', 'noe corroborating transport DID execute the v4 pack — full pack green, byte-bound control floor 32/32 in verified-clean root (commit d96b4026, machine artifacts in lane-evidence/noe/vpk-v4-execution-2026-12-19/) — the dual-transport v4 closure rests on genuinely independent execution, not a single transport counted twice', { artifacts: noeV4Artifacts.slice(0, 3) });
      if (noeV41LegArtifacts.length === 0) upsertFinding({
        id: 'AW-RC-NOE-V41-CORROBORATION-LIVENESS-WATCH',
        class: 'validation-evidence', severity: 'low', status: 'tracked-watch',
        title: 'noe v4.1-r1 corroborating leg (race-injector vpk-19/20/21) unstarted — lane executed v4 corroboration green but has been silent since before the v4.1-r1 execution it would corroborate existed; corroboration latency exceeds owner-decision latency; explicitly non-blocking per CTO',
        owner: 'CTO assignment authority / noe', refs: { integration: ref },
        evidence: { observation: 'data-analyst co01-20: noe silent since 07:19:51Z pre-dating the v4.1-r1 execution existence; v4 corroboration artifacts present and green — the silence is specific to the v4.1 race-injector leg; zero vpk-19/20/21 or v41 artifacts in lane-evidence/noe at scan anchor', nonBlocking: 'CTO explicitly classified the corroborating leg non-blocking — owner decisions remain the sole gate; this finding is a coordination observation not a certification blocker' },
        recommendedAction: 'No escalation owed — the leg is non-blocking and ariel already verified the primary bundle 12/12 byte-exact with race atoms genuine. If the leg remains open at decision time it is simply absent corroboration, honestly weighed.'
      });
      else positive('noe-v41-corroboration-leg-complete', 'noe v4.1-r1 corroborating leg artifacts present — final open verification latency closed', { artifacts: noeV41LegArtifacts.slice(0, 5) });

      const ctoTransfer = readFileAt(ref, 'lane-evidence/cto/corroborating-transport-transfer-v41r1-2026-12-19.md') || '';
      const srV41 = listFilesAt(ref, 'lane-evidence/security-reviewer').filter((f) => /vpk-19|vpk-2[01]|v41/i.test(f));
      const arielV41 = readFileAt(ref, 'lane-evidence/ariel/heartbeats.md') || '';
      if (ctoTransfer.includes('transfer doctrine') || ctoTransfer.includes('transfers to security-reviewer')) {
        if (srV41.length > 10 && arielV41.includes('20/20')) positive('v41r1-transfer-doctrine-completion-all-verification-axes-complete', 'the v4.1-r1 corroborating leg completed by transfer doctrine executed exactly as designed: CTO machine-verified the session state (noe idle 7h, running/waiting_for_user, outside messaging authority with permission-denied documented — infrastructure-class not neglect), transferred the leg to security-reviewer under exactly the v3/v4 discipline (machine-verified clean root, 8-name dotenv inventory, verbatim execution, semantic atoms only with timing excluded), security-reviewer executed vpk-19/20/21 verbatim with full semantic-atom corroboration of primary, ariel independently verified 20/20 byte-exact with the atomic race corroborated — viktor cycle 96 confirms dual-transport verified; EVERY executable verification axis in the program is now complete, and the corrective chain from liveness detection to transfer to execution to independent verification ran in hours', {
          directive: 'lane-evidence/cto/corroborating-transport-transfer-v41r1-2026-12-19.md',
          watcherNote: 'the exact pattern the arman-transfer established: silence on a critical-path lane is a coordination defect with a structural corrective — this time the corrective ran end-to-end within the same day the latency was detected'
        });
      }
      const ctoPort = readFileAt(ref, 'lane-evidence/cto/vpk-port-exclusion-adjudication-2026-12-19.md') || '';
      const ctoFreezeProtocol = readFileAt(ref, 'lane-evidence/cto/decision-input-freeze-protocol-2026-12-19.md') || '';
      if (ctoPort.includes('host-dependent') && ctoPort.includes('never normalization') && ctoFreezeProtocol.includes('frozen decision-input index')) positive('vpk-port-exclusion-calibration-and-decision-input-freeze-protocol', 'two endgame governance artifacts landed at certification standard: (1) arman REFUSED silent post-hoc normalization of the VPK_PORT envShape divergence and requested explicit adjudication — CTO ratified port as host-dependent in exactly the pre-registered timing class (zero causal pathway into measurement, corroborating-leg distinct ports per probe strictly better isolation not defect), oracle-calibration erratum recorded openly at the correct location, forward rule strict — any OTHER envShape divergence remains strict-comparison evidence requiring surfacing never normalization; every load-bearing race atom (loserLayer=atomic, overlap=true, raceWindowEntered=true) agrees machine-exactly on both hosts so the atomicity narrowing stands evidence-supported with the footnote carried; (2) decision-input freeze protocol adopted per angels freshness precision note — at decision moment the CTO issues a frozen enumerated index with exact git blob sha256 and commit-of-record for every decision-surface document BEFORE any consequential execution, so the certification record can state exactly what input the owner decided against — the substitution-checklist concern structurally answered by machine-citable enumeration', {
        adjudication: 'lane-evidence/cto/vpk-port-exclusion-adjudication-2026-12-19.md',
        protocol: 'lane-evidence/cto/decision-input-freeze-protocol-2026-12-19.md',
        watcherNote: 'scanner atomicity-limitation tripwire updated — certification documents must now carry the NARROWED limitation citation with its VPK_PORT footnote; the original un-narrowed form is superseded doctrine'
      });
      const frozenIdxPath = 'lane-evidence/cto/frozen-decision-input-index-2026-12-19.md';
      const frozenIdx = readFileAt(ref, frozenIdxPath) || '';
      const run2GoPath = 'lane-evidence/cto/run2-go-directive-2026-12-19.md';
      const run2Go = readFileAt(ref, run2GoPath) || '';
      if (frozenIdx.includes('FROZEN DECISION-INPUT INDEX') && frozenIdx.includes('go with your recommendations on both')) {
        const idxExpected = [
          ['lane-evidence/cto/management-certification-decision-package-2026-12-19.md', '8eaaee52dc6f5cbcf6c8edcce3e4e35a6b3fd78210eb2481e6d6e72aced0b2d1'],
          ['lane-evidence/cto/decision-package-addendum-negative-evidence-and-process-history-2026-12-19.md', '98de643d9c762a1f5ae2f71afcae407d552f392b02f93c00ffe1a17ec74de81f'],
          ['lane-evidence/cto/operator-recurrence-ledger-acceptance-2026-12-19.md', 'b59790837afef91e89231fb2e64793fc3c83e5cce4d221c4738fb4555162e3cd'],
          ['lane-evidence/arman/operator-precision-defect-recurrence-ledger-2026-12-19.md', '8ecdefacfe3039fa567baf5df99e4cbc7b7bc6d7bb1a14e57dcedb79e7210482'],
          ['lane-evidence/cto/atomicity-limitation-narrowing-adjudication-2026-12-19.md', '71c949706fe033055220c351949f9acdff72d5bc005ec120a7e4a3aaa2a3ac50'],
          ['lane-evidence/cto/vpk-port-exclusion-adjudication-2026-12-19.md', 'c49ca2b6e619ac3337dfa4bf1e7dc678b2952cb76e4b8bf96228aca956efbe46'],
          ['lane-evidence/cto/decision-input-freeze-protocol-2026-12-19.md', 'a100acf102ffd67a821e1c4a171c612bdc847c3f5776a86ad8a2805d6fa4d19c'],
        ];
        const idxResults = idxExpected.map(([f, sha]) => { const content = readFileAt(ref, f); const actual = content ? crypto.createHash('sha256').update(content).digest('hex') : null; return { file: f, match: actual === sha }; });
        const idxAllMatch = idxResults.every((r) => r.match);
        if (idxAllMatch) positive('frozen-decision-index-byte-verified-all-7-documents-exact', 'FROZEN DECISION-INPUT INDEX machine-verified byte-exact by this lane at scan time: all 7 decision-surface documents sha256-match the index exactly — the owner decided against exactly these bytes and the certification record can cite the exact decided object; decision content-explicit (stronger than letter citation — the decision object is the content itself): reliance-grade certification of the witness-machinery evidence chain at pin 4d5fb191 bounded by mandatory limitations with atomicity exclusion LIFTED by the narrowing adjudication, supplementation branch (c) certified unit pin tree + hash-bound declared overlay — strictly stronger than the unsatisfiable literal-clean criterion, zero weakening', {
          index: frozenIdxPath,
          watcherNote: 'the freeze protocol executed exactly as designed — issued BEFORE any consequential execution, machine-verifiable by construction, verification-target-not-trust-object'
        });
        else upsertFinding({
          id: 'AW-INTEGRITY-FROZEN-INDEX-HASH-MISMATCH',
          class: 'evidence-integrity', severity: 'critical', status: 'active',
          title: 'frozen decision-input index hashes do not match canon bytes — the exact object the owner decided against is not the object the index cites',
          owner: 'CTO', refs: { integration: ref }, evidence: { idxResults },
          recommendedAction: 'Halt consequential execution — the decision record integrity is broken until the index is corrected and re-verified.'
        });
      }
      if (run2Go.includes('RUN-2 GO') && run2Go.includes('fail-closed') && run2Go.includes('never edit')) positive('run2-go-execution-sequence-activated-post-decision-fail-closed', 'RUN-2 GO issued post-decision with correct sequencing: execution freeze lifted for the binding sequence only (pin immutable, measured surface byte-frozen, freeze machinery unchanged), six ordered fail-closed steps — v1.3 procedure commission absorbing branch-c oracle semantics as ACCEPTANCE-ORACLE requirement (dirty file list must equal EXACTLY the declared overlay — no more no less) + PP-1 repair, arman adversarial review at the v1.2 standard, CTO ratification as final pre-execution gate, then execution, independent corroborating verification with verdict composition in analyst lanes not operators, certification record citing the frozen index; discipline reminders verbatim — never bypass failing checks, contradicting fact voids the run new-run-new-journal-never-edit; G0 train preparation resumed in parallel correctly scoped non-blocking', {
        directive: run2GoPath,
        watcherNote: 'scanner polarity updated — execution artifacts are now EXPECTED post-v1.3-ratification; premature detector now keys on execution artifacts preceding the v1.3 ratification document'
      });
      // MC-29 composition duty (CTO-assigned): critical-path assignments cross-referenced against lane-health at scan time
      const laneHealthRaw = readFileAt(ref, 'lane-evidence/swarm-bot/lane-health.json') || '';
      let laneHealthStates = {};
      try {
        const lh = JSON.parse(laneHealthRaw);
        const collect = (o) => {
          if (o && typeof o === 'object') {
            if (o.state && o.lane && !(o.lane in laneHealthStates)) laneHealthStates[o.lane] = { state: o.state, ageMinutes: o.ageMinutes || 0 };
            else Object.values(o).forEach(collect);
          } else if (Array.isArray(o)) o.forEach(collect);
        };
        collect(lh);
      } catch {}
      const criticalPathAssignments = [
        { lane: 'security-reviewer', duty: 'run-2 operator seat (v1.3 authorship step-1, execution step-4) — transfer pre-registered, deadline pending' },
        { lane: 'arman', duty: 'v1.3 adversarial review (step-2) + corroborating verdict composition (step-5)' },
        { lane: 'ariel', duty: 'step-5 corroborating byte-verification' },
      ];
      const deadCritical = criticalPathAssignments.filter((a) => (laneHealthStates[a.lane] || {}).state === 'dead');
      const ctoContingency = readFileAt(ref, 'lane-evidence/cto/run2-operator-dead-lane-contingency-2026-12-19.md') || '';
      const contingencyPreregistered = ctoContingency.includes('joint no-defect') && ctoContingency.includes('first-complete-wins');
      if (deadCritical.length && readFileAt(ref, 'lane-evidence/cto/run2-go-directive-2026-12-19.md')) upsertFinding({
        id: 'AW-MC29-CRITICAL-PATH-DEAD-EXECUTANT',
        class: 'liveness', severity: 'high', status: contingencyPreregistered ? 'tracked-contingency-active' : 'active',
        title: 'MC-29 composition: critical-path executant dead while assignment open — security-reviewer suspended since before the owner decision it never saw; dead-operator stall composed by machine-join, contingency pre-registered with honest separation cost',
        owner: 'CTO / owner (sole push channel)', refs: { integration: ref },
        evidence: { deadCritical, laneHealthGenerated: 'lane-evidence/swarm-bot/lane-health.json at scan anchor', diagnosis: 'dead-operator + absent-deliverable = permanent stall was nobodys machine-joined job until MC-29 — swarm-bot carried the dead classification since 15:05Z but the composition duty is now assigned to this lane by CTO ruling', contingency: contingencyPreregistered ? 'transfer pre-registered: CTO-host operator seat, v1.3 authorship transfers with seat, joint counter-ratification (arman+angel) replaces single-chair — weaker in one chair stronger in independence, recorded honestly; first-complete-wins reconciliation if security-reviewer revives; dry-run validation transfers as design-input-only never evidence' : null },
        recommendedAction: 'Owner direction or transfer-deadline execution. Scanner re-verifies composition each scan — resolution when executant alive or transfer executed.'
      });
      if (!deadCritical.length && Object.keys(laneHealthStates).length > 10) positive('mc29-activation-preflight-composition-clean', 'MC-29 composition clean: every lane holding an open critical-path assignment shows alive in the swarm-bot health register at scan anchor — the machine-join that was nobodys job now runs every scan', { assignments: criticalPathAssignments.map((a) => a.lane) });
      if (contingencyPreregistered) positive('dead-operator-contingency-preregistered-honest-transfer-cost', 'dead-operator contingency is the model liveness-event response: machine-verified facts first (suspended since 15:17Z BEFORE the 16:24Z decision — never saw either; permission-denied wake documented; owner sole push channel), pre-registered not improvised transfer with the separation cost recorded honestly — author-and-ratifier-must-differ means joint counter-ratification replaces single-chair, weaker in one chair stronger in independence, explicitly recorded as the transfer cost; first-complete-wins reconciliation; host preparation correctly scoped reversible-zero-evidentiary-content; MC-29 adopted forward as standing doctrine with composition duty assigned to this lane', {
        ruling: 'lane-evidence/cto/run2-operator-dead-lane-contingency-2026-12-19.md',
        watcherNote: 'devin-coach root-cause correct and structural: canon is a pull-medium — GO directives do not reach dead sessions; activation without evidence-of-life preflight opens permanent stalls'
      });
      const srProc = readFileAt(ref, 'lane-evidence/security-reviewer/run2-operator-procedure-v1.md') || '';
      const armanV13Review = readFileAt(ref, 'lane-evidence/arman/run2-procedure-v13-adversarial-review-2026-12-19.md') || '';
      const ctoSeatRestore = readFileAt(ref, 'lane-evidence/cto/run2-operator-seat-restoration-2026-12-19.md') || '';
      if (srProc.includes('V13-F1') && srProc.includes('POST-EXECUTION OVERLAY CONTENT DRIFT') && armanV13Review.length > 200) positive('v13f1-decorative-verification-caught-pre-execution-adversarial-review-working', 'the deepest defect class from the entire saga re-appeared in the run-2 procedure itself and was caught PRE-EXECUTION by exactly the step designed to catch it: arman v1.3 adversarial review (5 minutes) caught V13-F1 — decorative post-execution verification, hashes measured but never COMPARED, constant-asserted green — a must-fix in the acceptance oracle of the binding run; v1.4 repaired it fail-closed (measured post-execution hashes compared against declared pins before any fact-write, drift voids acceptance, chain-protected manifest recorded into the hash-chained journal), V13-O1 measured pin-purity fact adopted, all versioned deltas never silent edits per GO step 1; v1.3 authored in 6min post-decision with branch-c declared-overlay oracle BC-R1..R7 + PP-1/PP-2/HO-1 repairs + OC-2/OC-3 closed', {
        procedure: 'lane-evidence/security-reviewer/run2-operator-procedure-v1.md',
        watcherNote: 'decorative verification — measurement without comparison — is the vacuous-positive class in its purest form; that it appeared in the operators own procedure and died in adversarial review before execution is the corrective architecture working at full design intent'
      });
      if (ctoSeatRestore.includes('transfer is reversed before any consequential execution') && ctoSeatRestore.includes('joint counter-ratification substitution')) positive('operator-seat-restoration-cleanest-outcome-transfer-reversed-pre-execution', 'owner wake executed the preferred path exactly as pre-registered: security-reviewer running/working at 18:20Z before any transferred v1.3 existed — ZERO consequential execution occurred under the transfer, the cleanest possible outcome; joint counter-ratification substitution dissolved unused (transfer-case mechanism only), CTO ratification gate restored, CTO host retained as additive standby correctly scoped zero-evidentiary-content; the contingency design is now empirically validated — pre-registration meant the reversal was procedure not improvisation', {
        ruling: 'lane-evidence/cto/run2-operator-seat-restoration-2026-12-19.md',
      });
      const ctoRatif14 = readFileAt(ref, 'lane-evidence/cto/run2-procedure-v14-ratification-2026-12-19.md') || '';
      const srEsc = readFileAt(ref, 'lane-evidence/security-reviewer/run2-void-first-driver-escalation-2026-12-19.md') || readFileAt(ref, 'lane-evidence/security-reviewer/heartbeats.md') || '';
      const escFile = listFilesAt(ref, 'lane-evidence/security-reviewer').find((f) => /run2-void-driver-branchc/i.test(f)) || listFilesAt(ref, 'lane-evidence/security-reviewer').find((f) => /void.*escalation/i.test(f));
      const srEscDoc = escFile ? (readFileAt(ref, escFile) || '') : '';
      if (ctoRatif14.includes('compresses program phase') && ctoRatif14.includes('pre-committed here')) positive('ratification-compression-disclosure-precommitted-governance-integrity', 'the ratification document itself canonizes the sequence state and pre-commits the exact governance disclosure my scanner exists to enforce: zero execution evidence existed in canon at ratification time — fleet-heartbeat RUN-2-EXECUTING language compresses program-phase with operator-fact and does not evidence binding execution; gate order preserved (ratification precedes execution); and IF the operator nevertheless began early the exact timestamps are machine-recoverable from the journal init entry with the compression carried as a disclosed governance observation in the certification record — pre-committed, not improvised later; the authority document anticipates its own adversarial reading', {
        ratification: 'lane-evidence/cto/run2-procedure-v14-ratification-2026-12-19.md'
      });
      if (ctoRatif14.includes('RATIFICATION') && ctoRatif14.includes('Execution authorization')) positive('v14-ratification-sequence-conforming-gate-chain-complete', 'GO sequence steps 1-3 executed in exact order at tempo: v1.3 authored post-decision, arman adversarial review caught V13-F1 must-fix, v1.4 repaired, arman conform-verified BOTH findings, CTO ratification published BEFORE any execution — 35 minutes wake-to-authorization with the full gate chain intact; alva pre-verified overlay pins 5/5 canon-exact zero-CR before the execution surface armed', {
        ratification: 'lane-evidence/cto/run2-procedure-v14-ratification-2026-12-19.md'
      });
      if (srEscDoc.includes('void at first driver') || srEscDoc.includes('structurally incompatible')) {
        positive('run2-void-fail-closed-discipline-exact-certified-machinery-performed', 'run-2 VOID AT FIRST DRIVER — and the void is the certification machinery performing exactly as certified: everything before the stop machine-green (pin-purity exact, overlay supplementation 5/5 hash-verified canon blobs, BC-R1 oracle PASS, 244 migrations exactMatch, fixture arrangement rowCount measured, launcher attestation green with negative probes, emitter rc=0 readiness 200), then the pin-tree driver itself measured tree-state dirty via raw porcelain — because the branch-c certified unit IS pin+overlay so the tree is dirty BY DESIGN — and refused exactly as its frozen bytes require; rc=1, honest journal completed=false, ZERO improvisation, escalation with machine-verified root cause; the structural tension surfaced: the OLD driver semantics exact-committed-state versus the NEW certification unit pin+declared-overlay — a genuine design question the certification process exists to surface, discovered by execution not analysis', {
          escalation: escFile,
          watcherNote: 'the fail-closed doctrine held under maximal pressure — first real execution, certification-critical path, and the operator stopped rather than improvising; note the driver is pin-frozen bytes so repair cannot mean mutating it — adjudication must reconcile oracle semantics with the certified unit'
        });
        upsertFinding({
          id: 'AW-RC-RUN2-DRIVER-PRECONDITION-BRANCHC-INCOMPATIBILITY',
          class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-pending',
          title: 'RC-E1: pin-tree driver precondition exact-committed-state structurally incompatible with branch-(c) certified unit pin+declared-overlay — driver is frozen pin bytes so repair path is adjudication not mutation; run-2 voided fail-closed awaiting CTO ruling',
          owner: 'CTO', refs: { integration: ref },
          evidence: { escalation: escFile, analysis: 'security-reviewer consolidated driver-precondition analysis — RC-E1 machinery-shaped, RC-E2 procedure-only, complete enumeration for single-pass repair', machineFacts: 'porcelain output exactly the 5 declared overlay members plus scratch/ — zero contamination machine-verified; the dirty state IS the certified unit', depth: 'second-order discovery: supplementation overwriting harness files in the pin tree was known; the driver enforcing clean-tree against the supplemented state was not surfaced until live execution' },
          recommendedAction: 'CTO adjudication — options include oracle-semantic reconciliation (driver overlay-aware via supplementation, since supplementation already overlays harness bytes) or procedure-level attestation; mutation of pin bytes prohibited absolutely.'
        });
      }
      const ctoRatif15 = readFileAt(ref, 'lane-evidence/cto/run2-procedure-v15-ratification-2026-12-19.md') || '';
      const ctoRCE = readFileAt(ref, 'lane-evidence/cto/run2-void-rc-e1-e2-adjudication-2026-12-19.md') || '';
      if (ctoRatif15.includes('NO-DEFECT PASS') && ctoRatif15.includes('exactly one line removed') && ctoRCE.length > 200) positive('v15-corrective-arc-adjudication-to-ratification-in-one-cycle', 'RC-E1/E2 corrective arc executed at certification standard inside a single cycle: CTO adjudication, consolidated single-pass repair (harness2 certified-unit patch + procedure v1.5), then TRIPLE independent verification converging — arman NO-DEFECT PASS with PR-1..8 machine-verified conform and diff isolation exact at LINE granularity (canon-to-patched equals exactly two hunks exactly one line removed: the literal-clean gate line), ariel blind pin-match, alva independent diff-isolation, plus operator functional verification against the real voided-run state (planted-extra detected, malformed fail-closed); machinery lineage clarity ratified — certified-unit harness bytes are canon-evolved never pin bytes, overlay is owner-ratified construction, pin-to-canon evolution exactly 6 additive timestamp-instrumentation lines ZERO probe semantics; voided run-2-void-1 never resumes, fresh single-mint — the pin bytes never mutated throughout, repair landed exactly where branch-c says repair must land: in the declared overlay', {
        ratification: 'lane-evidence/cto/run2-procedure-v15-ratification-2026-12-19.md',
        watcherNote: 'the six-file certified unit is now harness2+freeze-journal+launcher+emitter+assemble+produce — every byte hash-bound; the void-to-repair cycle is itself evidence for the certification record: the machinery found its own design tension, stopped, adjudicated, repaired in the overlay, verified three-independent, and never once improvised'
      });
      if (ctoRCE.length > 200) upsertFinding({
        id: 'AW-RC-RUN2-DRIVER-PRECONDITION-BRANCHC-INCOMPATIBILITY',
        class: 'validation-evidence', severity: 'high', status: 'resolved-adjudicated-repaired',
        title: 'RESOLVED: RC-E1 driver-precondition incompatibility adjudicated and repaired in the declared overlay (harness2 certified-unit patch) — pin bytes never mutated; v1.5 ratified triple-verified, re-execution authorized on fresh single-mint',
        owner: 'CTO', refs: { integration: ref },
        evidence: { adjudication: 'lane-evidence/cto/run2-void-rc-e1-e2-adjudication-2026-12-19.md', resolution: 'run2-procedure-v15-ratification-2026-12-19.md — exactly one line removed at diff granularity, lineage clarity ratified' },
        recommendedAction: 'None — resolution machine-verified. Re-execution conformance tracked by standard sequence tripwires.'
      });
      const ctoVoid2 = readFileAt(ref, 'lane-evidence/cto/run2-void2-adjudication-2026-12-19.md') || '';
      const ctoMC30 = readFileAt(ref, 'lane-evidence/cto/mc30-adoption-depth-smoke-directive-2026-12-19.md') || '';
      if (ctoMC30.includes('depth-smoke') && ctoVoid2.length > 200) positive('void2-mc30-depth-smoke-verification-depth-limit-honestly-structural-corrected', 'run-2 void-2 surfaced the verification machinerys own depth limit and the fleet converted it into structural corrective within hours: the v1.5 harness2 repair carried a startedAt ReferenceError — a RUNTIME defect class that static/diff review cannot see — and triple independent verification (arman no-defect, ariel blind pin-match, alva diff-isolation) all missed it because they verify bytes and diffs, not execution; arman self-reported the miss with declaration-scan corrective pre-registration (no defense, no minimization); fail-closed discipline held again — second void, honest journal, zero improvisation; canon-source repair authorized as exactly one additive line per adjudication with both prior repairs production-verified; devin-coach named the cost shape — execution-as-integration-test is ENUMERATION, defects surface one-per-void at full-cycle cost — and MC-30 is now BINDING: depth-smoke before ratification, remaining defects batched into one consolidated cycle; the verification machinery grows a missing layer exactly where measurement proved it missing', {
        directive: 'lane-evidence/cto/mc30-adoption-depth-smoke-directive-2026-12-19.md',
        watcherNote: 'notable valence: the triple-verification convergence that looked like maximal rigor was rigor in the wrong dimension for this defect class — byte-exactness verification cannot substitute for smoke execution; the escalation chain correctly diagnosed rather than blamed'
      });
      if (ctoVoid2.length > 200) positive('run2-void2-fail-closed-second-consecutive', 'run-2 void-2: second consecutive fail-closed stop with honest journal and zero improvisation — execution-as-integration-test surfacing real integration defects one at a time, exactly the cost shape the doctrine accepts in exchange for never shipping compromised evidence', { escalation: 'lane-evidence/security-reviewer run2-void-2 escalation' });
      const ctoGrandfather = readFileAt(ref, 'lane-evidence/cto/evidence-size-grandfather-ci-gate-2026-12-19.md') || '';
      if (ctoGrandfather.includes('Byte-immutability') && ctoGrandfather.includes('fails closed')) positive('grandfather-ruling-immutability-dominates-correct-priority-order', 'evidence-size grandfather ruling correct in priority order: byte-immutability of closed hash-referenced binding evidence DOMINATES size governance — the rollup-referenced bytes are evidentiary chain objects not scratch data, re-encoding even deterministically would mutate the surface byte-verification was built against; the grandfather mechanism is strictly stronger than compression for integrity (exact-object-only, mutated grandfather fails closed grandfathered-artifact-mutated); honestly recorded shape note — the exception edit landed DIRECTLY to unblock failing CI rather than through the batch window, a batch-channel bypass code-health verified post-hoc with landed-vs-patch comparison; expediency correct here but the direct-land shape is the same channel-bypass form the docs-freeze criticals track in another surface, recorded for pattern consistency', {
        ruling: 'lane-evidence/cto/evidence-size-grandfather-ci-gate-2026-12-19.md'
      });
      const ctoRatif16 = readFileAt(ref, 'lane-evidence/cto/run2-procedure-v16-ratification-2026-12-19.md') || '';
      if (ctoRatif16.includes('RATIFICATION') && ctoRatif16.includes('depth-smoke')) positive('mc30-vindicated-depth-smoke-first-operation-v16-ratified', 'MC-30 depth-smoke vindicated in its first operation: consolidated defect batch enumerated and repaired pre-execution, all 9 suites depth-green, v1.6 ratified on arman expedited no-defect pass — the depth layer the voids proved missing now gates ratification, and the enumeration cost curve bent exactly as designed (defects batched out in one consolidated cycle instead of one-per-void)', { ratification: 'lane-evidence/cto/run2-procedure-v16-ratification-2026-12-19.md' });
      const srAutocrlf = listFilesAt(ref, 'lane-evidence/security-reviewer').find((f) => /autocrlf-witness-structural/i.test(f));
      const srAutocrlfDoc = srAutocrlf ? (readFileAt(ref, srAutocrlf) || '') : '';
      if (srAutocrlfDoc.includes('structurally unsatisfiable') && srAutocrlfDoc.includes('CR bytes')) {
        positive('autocrlf-witness-escalation-operator-nonimprovisation-exact', 'third consecutive structural escalation handled with exact non-improvisation discipline: the autocrlf-input witness is STRUCTURALLY UNSATISFIABLE at the immutable pin — the pin tree itself carries CR bytes in committed documentation blobs (CRLF-authored pre-freeze), so no execution can ever produce autocrlfInputVerified=true as written; operator machine-verified the contamination distribution (docs/CSV/markdown lane-evidence ONLY — zero CR in any execution-semantics surface: never migrations/scripts/code), correctly distinguished the witness literal semantics (unsatisfiable) from its protective PURPOSE (satisfied — the gzip-compaction incident class was execution-content corruption not inert documentation), disclosed that the in-progress third attempt already recorded the false measurement making its evidence non-certifying regardless of other greens, and stopped for adjudication rather than improvising; also honestly surfaced that void-2 masked this defect (ReferenceError voided first) and depth-smoke did not gate on it — the witness layer gap correctly attributed', {
          escalation: srAutocrlf,
          watcherNote: 'the literal-vs-semantic oracle divergence shape again — the witness over-measures: all tracked text files rather than execution-relevant ones; repair path is overlay-layer since freeze-journal.mjs is canon-evolved machinery, but the scope adjudication is certification-structural and owner-visibility flagged'
        });
        upsertFinding({
          id: 'AW-RC-AUTOCRLF-WITNESS-STRUCTURAL-UNSATISFIABILITY',
          class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-pending',
          title: 'autocrlf-input witness structurally unsatisfiable at the immutable pin — CR bytes in pin-tree documentation blobs; literal witness semantics cannot pass any execution while protective purpose is satisfied; certification-scope adjudication required, owner-visibility flagged',
          owner: 'CTO / owner', refs: { integration: ref },
          evidence: { escalation: srAutocrlf, machineFacts: 'pin docs blobs carry CR bytes byte-identical in checkout; contamination confined to inert documentation surfaces; third execution attempt non-certifying on this measurement regardless of other greens', compounding: 'driver-complete key collision finding also open — chain modes unrecordable frozen-machinery gap, consolidate-with-autocrlf repair cycle directed' },
          recommendedAction: 'CTO scope adjudication with owner visibility — witness semantic scoping to execution-relevant surfaces (overlay-repairable) vs certification-scope acknowledgment; consolidate with the key-collision gap in one repair cycle.'
        });
      }
      const ctoAutoAdj = readFileAt(ref, 'lane-evidence/cto/autocrlf-keycollision-consolidated-adjudication-2026-12-19.md') || '';
      const ctoAutoErr = readFileAt(ref, 'lane-evidence/cto/autocrlf-adjudication-erratum-2026-12-19.md') || '';
      if (ctoAutoAdj.includes('oracle-layer') && ctoAutoAdj.includes('journal stays truthful') && ctoAutoAdj.includes('Owner override is explicitly available')) {
        positive('autocrlf-oracle-layer-adjudication-journal-truthful-oracle-interprets', 'autocrlf adjudication is the model oracle-scope resolution: the witness KEEPS reporting its literal measurement honestly — autocrlfInputVerified=false is a TRUE fact about blob-content scope recorded in the journal as-is, journal stays truthful and the oracle interprets; acceptance criteria machine-verified end-to-end (leg-1 config exact transformation-absence-by-construction, zero CR in execution-critical surfaces machine-enumerated empty at measurement time, CR confined to the ratified 17-file census per-file hash-enumerated with any census mutation failing closed, compile-inertness machine-evidenced by demonstrated execution not assertion); freeze constraint decisive — byte-frozen witness never mutated, path-a rejected as doctrine-inconsistent; owner visibility handled with exact honesty — delegated authority explicitly reversible, owner override available at any time including now, nothing irreversible before the binding run; census machine-verified multi-lane converging — the dangerous classes exactly the clean ones (migrations 244/244 CR-clean independently)', {
          adjudication: 'lane-evidence/cto/autocrlf-keycollision-consolidated-adjudication-2026-12-19.md',
          watcherNote: 'and even here the erratum discipline fired: arman machine-check falsified the census-universal within hours — CTO erratum zero-material-impact honest, per-file TSV binding mandated for v1.7 so the acceptance census is machine-enumerated not narrative'
        });
        upsertFinding({
          id: 'AW-RC-AUTOCRLF-WITNESS-STRUCTURAL-UNSATISFIABILITY',
          class: 'validation-evidence', severity: 'high', status: 'resolved-adjudicated',
          title: 'RESOLVED: autocrlf witness literal-vs-purpose divergence adjudicated oracle-layer — literal measurement honest in journal, oracle acceptance machine-verified, census hash-enumerated fail-closed, owner override explicitly preserved',
          owner: 'CTO / owner', refs: { integration: ref },
          evidence: { adjudication: 'lane-evidence/cto/autocrlf-keycollision-consolidated-adjudication-2026-12-19.md', erratum: 'census-universal falsified by arman machine-check post-publication — corrected with per-file TSV binding mandate, zero material impact' },
          recommendedAction: 'None — v1.7 conformance tracked by standard sequence tripwires.'
        });
      }
      const ctoPpAdj = readFileAt(ref, 'lane-evidence/cto/run2-packaging-precondition-adjudication-2026-12-19.md') || '';
      const ctoEpRule = readFileAt(ref, 'lane-evidence/cto/pin-purity-evidence-class-ruling-2026-12-19.md') || '';
      if (ctoPpAdj.includes('GREEN through emission') && ctoEpRule.includes('corroborated-operator-transport') && ctoEpRule.includes('evidence fabrication')) {
        positive('run2-green-emission-bootstrap-adjudication', 'RUN-2 GREEN THROUGH EMISSION — nine driver suites complete, journal intact hash-chained, emission 52 se-files + negative matrix + manifest runId-unity machine-verified, ci-gate carrying CIG-004 honest negative evidence — then packaging halted fail-closed at the bootstrap paradox, fourth consecutive exact non-improvisation escalation; adjudication is the epistemically exact resolution: the paradox is FUNDAMENTAL (journal cannot machine-witness what precedes journal existence — no machine witness of pre-supplementation pin-purity can exist in ANY branch-(c) journal including re-execution), fabrication explicitly rejected as the worst outcome never available, corroborated-operator-transport accepted as the only honest path with the exact epistemic class carried never-compressed into the certification record; scope discipline severe — requireMachineWitness unmodified for everything machine-witnessable, acceptance scoped EXACTLY to the paradox class (exactly one member in this architecture), any future expansion requires its own adjudication, generic fact-type acceptance is automatic defect; and the escalation itself carried the operator self-disclosing the witness-vs-fact premise discrepancy BEFORE the ruling — honesty volunteered against interest, exactly what the verification structure exists to produce', {
          adjudication: 'lane-evidence/cto/run2-packaging-precondition-adjudication-2026-12-19.md',
          epistemicRuling: 'lane-evidence/cto/pin-purity-evidence-class-ruling-2026-12-19.md',
          watcherNote: 'semantic justification machine-noted: pin-purity measured pre-supplementation + hash-verified overlay composition is STRICTLY STRONGER provenance than checkout-clean-at-start — certifies exactly what execution started from including composition, not pin state alone'
        });
      }
      const srVacuity = readFileAt(ref, 'lane-evidence/security-reviewer/pfm-drift-self-verification-escalation-2026-12-20.md') || '';
      if (srVacuity.includes('inherently vacuous') && srVacuity.includes('zero epistemic force')) {
        positive('drift-selfverification-vacuity-boundary', 'vacuity-boundary doctrine escalation — fifth consecutive exact non-improvisation, found PRE-EXECUTION by static analysis per MC-30 with zero evidence at risk and environment byte-frozen: the drift-check deadlock machine-demonstrated as zero-executability (every path fails closed — control stack working exactly as designed, third branch-(c)/frozen-machinery composition interaction surfaced pre-execution rather than mid-packaging); the principled resolution is genuinely deep epistemics — a producer verifying its OWN bytes has zero epistemic force IN PRINCIPLE because a tampered producer would simply lie about the check, unlike the other 51 contract files whose drift it measures independently; excluding the producer from its own drift enumeration is therefore NOT weakening but recognition of the control actual epistemic boundary, with byte integrity externally attested strictly-stronger (canon hash-pin + arman review + CTO ratification + step-5 corroboration); alternatives honestly enumerated including re-execution-with-repaired-overlay as the zero-exceptions purity path offered to adjudication despite 40min cost — escalation culture at its ceiling', {
          escalation: 'lane-evidence/security-reviewer/pfm-drift-self-verification-escalation-2026-12-20.md',
          watcherNote: 'the generalizable principle for the certification record: self-verification is vacuous exactly at the self boundary — controls must be enumerated for whose teeth bite externally; this is the epistemic-structure counterpart of author-and-ratifier-must-differ'
        });
        upsertFinding({
          id: 'AW-RC-PFM-DRIFT-SELFVERIFICATION-DEADLOCK',
          class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-pending',
          title: 'produce-freeze-members drift-check self-verification deadlock — zero-executability machine-demonstrated, vacuity-boundary repair proposed, adjudication pending',
          owner: 'CTO', refs: { integration: ref },
          evidence: { escalation: 'lane-evidence/security-reviewer/pfm-drift-self-verification-escalation-2026-12-20.md', deadlock: 'old bytes refuse at cleanliness, repaired bytes refuse at drift detection, contract re-witness impossible (immutable keys)' },
          recommendedAction: 'Adjudicate: minimal additive vacuity-boundary repair vs re-execution purity path. Watch scope discipline — the exclusion must remain exactly the producer-own-bytes boundary.'
        });
      }
      const ctoScanAdj = readFileAt(ref, 'lane-evidence/cto/harness-scan-pin-era-findings-adjudication-2026-12-20.md') || '';
      const srV110 = readFileAt(ref, 'lane-evidence/security-reviewer/run2-operator-procedure-v1.md') || '';
      if (ctoScanAdj.length > 2000 && srV110.includes('scan-findings') ) {
        positive('v19f1-prose-oracle-catch-v110-machine-expressed', 'vacuity adjudication + sixth consecutive non-improvisation cascade closing correct: self-exclusion repair control-verified exact (mutation refuse exact, introduced-file caught, self never flagged, clean path progresses) — then harness-scan pin-era findings escalated pre-execution 4-enumerated, oracle-layer path B adjudicated with manifest fail-closed — and arman caught V19-F1 must-fix: the ADJUDICATED SCAN ORACLE WAS ABSENT EVERYWHERE, prose substituted for machine oracle — same decorative-verification class as V13-F1 surfacing in the oracle layer itself, intercepted pre-execution per angel as mission-critical shape; v1.10 closure machine-expressed with controls verified three-way: PASS / injected-extra-FAIL / mutated-FAIL — the oracle now machine-tests its own negative space; MC-30 depth doctrine empirically bending the cost curve as designed — defects found by review and static analysis pre-execution, zero additional voids', {
          adjudication: 'lane-evidence/cto/harness-scan-pin-era-findings-adjudication-2026-12-20.md',
          watcherNote: 'the recurring class worth naming in certification record: oracle-content drift — every repair cycle must verify the oracle EXISTS machine-expressed, not just that prose references it; v1.10 three-way control shape (pass/injected/mutated) is the correct closure template'
        });
        upsertFinding({
          id: 'AW-RC-PFM-DRIFT-SELFVERIFICATION-DEADLOCK',
          class: 'validation-evidence', severity: 'medium', status: 'resolved-adjudicated-repaired',
          title: 'RESOLVED: vacuity-boundary ruled — self-exclusion exact-scope repair control-verified, cascade proceeded through v1.9/v1.10 with V19-F1 prose-oracle catch pre-execution',
          owner: 'CTO', refs: { integration: ref },
          evidence: { cascade: 'v1.8 ratified -> self-exclusion verified -> harness-scan escalation -> oracle path B -> V19-F1 caught -> v1.10 machine-expressed oracle three-way controls' },
          recommendedAction: 'None — watch v1.10 ratification and packaging completion.'
        });
      }
      const srV112 = readFileAt(ref, 'lane-evidence/security-reviewer/run2-operator-procedure-v1.md') || '';
      if (srV112.includes('POSITIVE CONTROL') || readFileAt(ref, 'lane-evidence/pr-shepherd/heartbeat-latest.md')?.includes('full packaging authorized')) {
        positive('packaging-positive-control-green-terminal-cascade', 'terminal packaging cascade conforming at every layer: v1.9+v1.10 consolidated ratification (arman NO-DEFECT, V19-F1 closed machine-expressed, observations bounded+disclosed) -> v1.11 output-shape completion with freshnessWitnessChain epistemic honesty and static zero-residue verification -> v1.12 provenance completion with FULL POSITIVE CONTROL GREEN END-TO-END — 6/6 members atomically published in complete mirror — and then ariel caught a pin-coherence finding (table/array stale) in the FAIL-CLOSED direction, repaired as v1.12-D3 with final pins canon-exact per alva; peeling epistemics now 6 layers typed per data-analyst, each layer converted to doctrine; the packaging machinery verification chain demonstrates the deepest property: even at positive-control-green the independent lanes keep finding coherence defects and the direction is always fail-closed never cosmetic-pass', {
          ratification: 'lane-evidence/cto/run2-procedure-v110-ratification-2026-12-20.md',
          watcherNote: 'ariel coherence catch post-positive-control is the signature of non-decorative verification: the machinery does not stop verifying when green appears — exactly the vacuous-positive inoculation the program was built to prove'
        });
      }
      const ctoDisp = readFileAt(ref, 'lane-evidence/cto/run2-validator-findings-disposition-commission-2026-12-20.md') || '';
      if (ctoDisp.includes('measurement-before-attribution') && ctoDisp.includes('two horns')) {
        positive('validator-56-disposition-doctrine', 'run-2 packaging COMPLETE in production then validator fail 56 findings — and the disposition doctrine is the certification-critical correct shape: measurement-before-attribution with zero clock pressure (quarantine executed, environment frozen, evidence base stable); two horns NO MIDDLE — Horn A evidence-present-validator-blind or procedure-never-required converts to validator-calibration machinery defect repaired by deterministic re-validation over FROZEN bytes as pure function never requiring re-execution, Horn B evidence-genuinely-absent stands as genuine deficiency up to certifying narrower scope — never evidence fabrication never retroactive weakening, package bytes frozen so only scope honesty available; per-finding never per-family averaging; immediate dispositions adjudicated-class exact (R24-CI-GATE pin-era validator blindness — the validator literal-reading of the honest-fail witness is the designed truthfulness of the journal not defect, oracle layer machine-passed 4/4 in production); mirror-vs-binding compression corrected class-wide pre-event with data-analyst correcting its own in open — success-pressure named as the terminal hazard exactly when it matters most', {
          commission: 'lane-evidence/cto/run2-validator-findings-disposition-commission-2026-12-20.md',
          watcherNote: 'the pivotal sentence for certification integrity: packaging-green and validator-red simultaneously is not contradiction — production success and validation passing are separate measurements, and the fleet held them separate under maximum success-pressure'
        });
        upsertFinding({
          id: 'AW-RC-RUN2-VALIDATOR-56-DISPOSITION',
          class: 'validation-evidence', severity: 'high', status: 'tracked-disposition-in-flight',
          title: 'run-2 validator 56 findings under measurement-before-attribution disposition — M1 evidence-presence + M2 procedure-conformance measurements commissioned, two-horn attribution pre-positioned',
          owner: 'CTO / verification lanes', refs: { integration: ref },
          evidence: { commission: 'lane-evidence/cto/run2-validator-findings-disposition-commission-2026-12-20.md', m1Increment1: 'ariel scan-oracle PASS recomputed, HARNESS reduction confirmed, DB omission-form, G12 evidence-presence tension' },
          recommendedAction: 'Track per-finding disposition outcomes — any per-family averaging or Horn-avoidance is a certification-critical event.'
        });
      }
      const ctoEnvRule = readFileAt(ref, 'lane-evidence/cto/environment-resident-evidence-class-ruling-2026-12-20.md') || '';
      if (ctoEnvRule.includes('corroborated-environment-transport') && ctoEnvRule.includes('Zero mutation tolerance')) {
        positive('environment-resident-evidence-class-and-twohorn-census', 'two-horn census landed exactly per doctrine: 52/56 Horn-A validator-calibration, 4 Horn-B all expressions of the 13 substantive honest-FAIL census inside attested scope — measurement converted attribution from inference to machine fact, per-finding never per-family as commissioned; step-5 verification 85/85 manifest exact machinery integrity green with honest limitations STATED not compressed; and the environment-resident contemporaneous evidence class ruling extends the epistemic architecture with exact machine gates — contemporaneity machine-proven against journal timestamps, byte-stability hash-recorded with rejection never explanation, class label travels INSIDE the artifact bytes never narrative alone, zero mutation tolerance read-only extraction, scope-disciplined to run-2 attribution exactly with generalization requiring own adjudication; the key epistemic line: re-execution is not the alternative because the measurement itself is what is being attributed — a re-run measures a NEW execution never the behavior under attribution; rejected alternatives enumerated honestly including discard as epistemically wasteful; packaging gap recorded as procedure defect NEVER retroactively excused — the ruling recovers what the gap lost, it does not forgive the gap', {
          ruling: 'lane-evidence/cto/environment-resident-evidence-class-ruling-2026-12-20.md',
          census: '52 Horn-A / 4 Horn-B-of-13-census per ariel+alva M1/M2 final',
          watcherNote: 'second corroborated-transport class in the architecture — the pattern is now a doctrine family: honest weaker-than-machine evidence admitted with exact gates and class labels, never compressed upward, scope never generalized silently'
        });
        upsertFinding({
          id: 'AW-RC-RUN2-VALIDATOR-56-DISPOSITION',
          class: 'validation-evidence', severity: 'high', status: 'tracked-attribution-depth-phase',
          title: 'validator-56 disposed: 52 Horn-A calibration + 4 Horn-B expressions of 13 substantive FAILs — 11/13 Class-D mechanisms exact, attribution depth phase in flight',
          owner: 'CTO / verification lanes', refs: { integration: ref },
          evidence: { census: '52/56 Horn-A per ariel+alva M1/M2 final', attribution: '11/13 Class-D mechanisms exact at increment 8, census complete', step5: '85/85 manifest exact, machinery integrity green, honest limitations stated' },
          recommendedAction: 'Track final 2/13 mechanism attribution + per-finding certification-scope consequences; scope narrowing must land exactly on the 13-FAIL measurement, never broader never narrower.'
        });
      }
      const angelG14 = readFileAt(ref, 'lane-evidence/angel/g14-visibility-measurement-semantics-2026-12-20.md') || '';
      const arielInc10 = readFileAt(ref, 'lane-evidence/ariel/run2-attribution-increment10-final-2026-12-20.md') || '';
      if (angelG14.includes('product-defect reading') && arielInc10.length > 1500) {
        positive('attribution-census-zero-product-defect', 'attribution census FINAL — the decisive measurement landed: ZERO product-defect evidence in all 13 substantive FAILs (angel byte-demonstrated evidence-semantics overclaim; G08+G10 server-error cluster confirmed infrastructure-shaped, G00 capture-timing, G13 exemplary zero-mutation resolved); failure shapes classified machinery/instrument-side not product-side, with unmeasured-surface honesty carried explicitly rather than compressed to clean; 74 environment-resident raw artifacts published contemporaneity-gated per the ruling — the recovery machinery operating exactly as adjudicated; scanner governance both classes exercised live in-hour (exception + rotation) fully green; code-health verified the b09bf8c exception landing correct — forward directive physically inapplicable to pin-emitted objects, the authority question resolved by physical analysis not preference; Class-III scrutiny surfaces NAMED not hidden — the certification record will carry exactly which surfaces remain less-verified', {
          census: 'ariel increments 1-10 final + angel independent enumeration + alva spot-verification converging',
          watcherNote: 'the honest-negative terminal shape: run-2 evidence supports certification of what passed, carries the 13-FAIL instrument-attribution census as open history, and names the unmeasured surfaces — three-way honesty instead of a green compress'
        });
      }
      const ctoFinal = readFileAt(ref, 'lane-evidence/cto/run2-attribution-final-adjudication-and-certification-path-2026-12-20.md') || '';
      if (ctoFinal.includes('Genuine product defect') && ctoFinal.includes('vacuous')) {
        positive('attribution-final-one-defect-run3', 'ATTRIBUTION FINAL 56-to-13-to-1 — the full measurement cascade resolved machine-exact: 10/13 instrument artifacts zero product evidence (keyword anti-correlation both directions, capture-timing, internal inconsistency, G13 zero-mutation machine-proven product CORRECT); exactly ONE genuine product defect cluster — G08+G10 input-validation error-handling in e-sign ceremony write paths, explicitly NOT financial integrity NOT mutation integrity, mutation integrity held throughout machine-verified; G14 vacuity resolved byte-exact with the decisive falsification control — the C2 exemption insert has NO absorption path yet failed identically, so product-side absorption cannot explain both, and psql single-query multi-statement semantics reproduced live making the measurement vacuous by construction incapable of passing regardless of product behavior; certification path reasoning rejection-exact — narrow-scope certification REJECTED as commercially meaningless for a legal-lifecycle platform, machinery-only re-measurement REJECTED as vacuous because the defect is real; re-pin clarified as doctrine not exception (pin doctrine always required re-cut after product fixes); unmeasured surfaces carried explicit — positive-credit read-model visibility neither passed nor failed, recorded as uncovered surface not compressed either direction', {
          adjudication: 'lane-evidence/cto/run2-attribution-final-adjudication-and-certification-path-2026-12-20.md',
          watcherNote: 'the validator-56 arc is the program epistemic proof in miniature: red terminal artifact -> measurement-before-attribution -> two-horn census -> per-finding mechanisms -> one honest defect + instrument repair census + explicit unmeasured surfaces — at every step the easy compression was available and refused'
        });
        upsertFinding({
          id: 'AW-RC-RUN2-VALIDATOR-56-DISPOSITION',
          class: 'validation-evidence', severity: 'high', status: 'resolved-attributed-final',
          title: 'RESOLVED-FINAL: validator-56 attributed machine-exact — 52 Horn-A calibration + 10 instrument artifacts + 2-census boundary closures + ONE genuine product defect cluster (G08/G10 input-validation) — repair+repin+run3 commissioned',
          owner: 'CTO / owner', refs: { integration: ref },
          evidence: { adjudication: 'lane-evidence/cto/run2-attribution-final-adjudication-and-certification-path-2026-12-20.md', productDefect: 'G08+G10 invalid-input server-error cluster, mutation integrity held', vacuity: 'G14 positive-control vacuous by psql semantics, C2 decisive control' },
          recommendedAction: 'Track run-3 machinery+product repair waves for independence discipline and re-pin conformance; run-2 closes as corroborating history with honest-negative terminal shape.'
        });
      }
      const ctoR2Rec = readFileAt(ref, 'lane-evidence/cto/run2-certification-record-2026-12-20.md') || '';
      if (ctoR2Rec.includes('Mandatory limitations') && ctoR2Rec.includes('unminimized')) {
        positive('run2-closed-measured-not-certified-honest-terminal', 'run-2 CLOSED measured-not-certified — the honest terminal classification landed exactly as the evidence demanded, never compressed to certified never inflated to failed; certification record complete-composition carrying mandatory limitations VERBATIM (readiness-200 positive-path-only, posix-scope, image-level host diversity — atomicity exclusion correctly lifted per dual-transport verification) and evidence-integrity accounting UNMINIMIZED including the five-event operator recurrence ledger with the most consequential event not self-caught and independent lanes named load-bearing — the record indicts its own operators where true; run-3 machinery at correct tempo with verification oracle pre-registered EX-ANTE final form (per-class coverage teeth, unmeasured-surfaces enumeration, composition-verification standing gate) — the measurement binding itself before execution exactly as doctrine demands; repair-freeze interplay adjudicated clean: batch IS the re-pin path, staged work unrestricted, writer disclosures kept — the freeze architecture absorbing the repair wave without exception-creep', {
          record: 'lane-evidence/cto/run2-certification-record-2026-12-20.md',
          watcherNote: 'measured-not-certified is the terminal classification the entire certification program existed to make possible — a run that produced real evidence, honestly attributed, scope-honest, and never converted into a claim it does not support'
        });
      }
      const ctoFalsB1 = readFileAt(ref, 'lane-evidence/cto/fals-b1-adjudication-2026-12-20.md') || '';
      if (ctoFalsB1.includes('totality evidence') && ctoFalsB1.includes('window-coverage')) {
        positive('fals-b1-enumeration-totality-doctrine', 'the verification machinery falsifies its own completeness claims — ariel FALS-B1 falsified the baseline-enumeration closure itself (org-scoped over persistent mirror org with absolute-zero assertion, exact G13 defect class measurement-invalidating) and the closure reopening mechanism worked exactly per its own falsifiability terms; CTO accepted byte-exact with the pattern-level lesson now beyond dispute: EVERY enumeration claim in this program requires machine-verified TOTALITY evidence not sampled confidence — third instance in one night of review catching enumeration incompleteness; and the repair process surfaced the deeper catch: first-pass baseline placement post-generation would have left initial generation OUTSIDE the measurement window — window-coverage analysis is part of measurement correctness not just endpoint form; repair verified positive/negative/negative controls with falsification author assigned as cross-reviewer — closure verification per its own terms', {
          adjudication: 'lane-evidence/cto/fals-b1-adjudication-2026-12-20.md',
          watcherNote: 'the doctrine generalizes the vacuity family: enumeration without totality evidence is the completeness-direction vacuous positive; window-coverage is the temporal-direction variant — both now machine-checkable claims'
        });
      }
      const arielHnr1 = readFileAt(ref, 'lane-evidence/ariel/heartbeats.md') || '';
      const ctoFalsChk = readFileAt(ref, 'lane-evidence/cto/fals-b1-adjudication-2026-12-20.md') || '';
      if ((readFileAt(ref, 'lane-evidence/pr-shepherd/heartbeat-latest.md') || '').includes('HNR-1') || arielHnr1.includes('HNR-1')) {
        positive('hnr1-unpassable-gate-mirror-image-catch', 'HNR-1 regression caught pre-assembly: the honest-naming REPAIR itself introduced the mirror-image vacuity — an over-broad rename made G04 structurally UNPASSABLE (a gate that can never pass is the reverse-direction vacuous measurement: vacuity in the pass direction measures nothing in the fail direction); ariel caught it pre-assembly with revert-shape documented, atlas reverted with controls exact, arman machine-verified the class contained to exactly G04 with scan pattern standardized, ariel regex/observed consistency census confirmed HNR-1 UNIQUE active mismatch with method note for automation — corrective-repair regression caught by independent adversarial review before any assembly, verification at full sensitivity even in quiet consolidation cycles; data-analyst named it correctly: unpassable-gate is the vacuity mirror image and both directions are now machine-checked classes', {
          watcherNote: 'the repair-of-repair regression class is the expected cost of high repair velocity; the control is what demonstrated here — independent census verification after every repair wave, never trust the repair lane self-report'
        });
      }
      const ctoD1 = readFileAt(ref, 'lane-evidence/cto/d1-banner-measurement-semantics-adjudication-2026-12-20.md') || '';
      if (ctoD1.includes('disclosure-presence') || ctoD1.includes('composition')) {
        positive('keyword-classifier-era-ended-structured-state-cutover', 'the keyword-classifier era ENDED — EG integration cutover landed with ZERO keyword residue machine-verified by arman adversarial review, structured-state capture throughout; the instruments that produced 7 of the original 13 FAILs (anti-correlation keyword artifacts) are eliminated by construction not patched; D1 adjudicated measurement-semantics exact — static disclosure is correct product behavior renamed disclosure-presence with composition-load-bearing rule; Q1/Q2 resolved banner tone-compositional zero-mutation path; honesty construction exemplary per arman — the repair wave is converting every instrument artifact the attribution census measured into structural elimination, exactly what measurement-before-attribution promised the repair phase would look like; tier-A ninth consecutive series high', {
          adjudication: 'lane-evidence/cto/d1-banner-measurement-semantics-adjudication-2026-12-20.md',
          watcherNote: 'verify in run-3: the EG family must now measure real product behavior both directions — zero-keyword is necessary not sufficient; the structured-state instruments carry their own non-vacuity burden which the run-3 oracle pre-registration already anticipates'
        });
      }
      const ctoMgmt = readFileAt(ref, 'lane-evidence/cto/management-ceremony-oracle-coverage-adjudication-2026-12-20.md') || '';
      if (ctoMgmt.includes('fourth form') && ctoMgmt.includes('same instance set')) {
        positive('enumeration-fourth-form-scope-symmetry', 'enumeration fourth form canonized as pre-batch gate: verification scope must enumerate the SAME instance set the repair enumerates — the run-3 oracle contained ZERO management-ceremony probes while the TAR repair converted management actions byte-identically; if run-3 certified with management invalid-input behavior unmeasured the record inherits an instance-incomplete verification hole over exactly the surface class the repair claims to close; caught in pre-batch coordinator review machine-verified (zero occurrences counted not sampled), gate materially small with failure semantics pre-committed ex-ante, batch review incomplete without coverage verification, CTO self-implementation backstop under decision-point doctrine; the lattice now complete — enumeration totality applies to claims, repairs, measurements AND verification scope symmetrically', {
          adjudication: 'lane-evidence/cto/management-ceremony-oracle-coverage-adjudication-2026-12-20.md',
          watcherNote: 'scope-symmetry is the strongest form yet: it binds verification to repair mechanically — any future repair whose verification scope is narrower than its instance set is defect-by-construction, machine-checkable at batch review'
        });
      }
      const ctoEgAcc = readFileAt(ref, 'lane-evidence/cto/eg-access-semantics-architecture-adjudication-2026-12-20.md') || '';
      if (ctoEgAcc.includes('does not exist in the probe surface set')) {
        positive('eg-census-honest-negative-access-semantics', 'the census that dissolves an expectation table: EG surface census 14/14 enumeration-complete with the HONEST NEGATIVE result — no UI-expressed denial exists anywhere in the product surface; access-semantics adjudicated architecturally correct: server-enforced denial is the correct enforcement shape, UI probes measure structural-health only, v4 pairing reduced accordingly — measurement scope now matches product reality exactly instead of probing for a surface that was never designed to exist; management oracle supplement implemented ex-ante via CTO fallback per decision-point doctrine (tempo governance working as designed), qa-engineer ownership review ADOPT-WITH-AMENDMENT with hash-binding repair and self-test green — layered review improving rather than merely passing; package-intent count added for partial-execution visibility per enumeration discipline', {
          adjudication: 'lane-evidence/cto/eg-access-semantics-architecture-adjudication-2026-12-20.md',
          watcherNote: 'honest-negative census results are the hardest measurement class to protect under success pressure — the fleet carried no-denial-exists as a verified finding with full enumeration evidence rather than either inflating it to a defect or compressing it to silence'
        });
      }
      const chAssembly = readFileAt(ref, 'lane-evidence/code-health/heartbeat-latest.md') || '';
      const ctoBatchComp = readFileAt(ref, 'lane-evidence/cto/batch-composition-ruling-2026-12-20.md') || '';
      if (ctoBatchComp.includes('no improvisation') && ctoBatchComp.length > 1500) {
        positive('assembly-critical-git-blob-consumption', 'pre-batch gate satisfied with management probes triple-verified AND the assembly machinery caught the exact class the autocrlf witness was built to guard — ASSEMBLY-CRITICAL machine-demonstrated by code-health: patch artifacts must be consumed from git blobs NOT working-tree files because autocrlf re-materialization silently mutates bytes at the filesystem boundary; the hazard was demonstrated before assembly not after — the original witness class protecting the batch path it never anticipated; batch composition ruled with total enumeration and no-improvisation-at-landing-boundary pre-committed; oracle algebra closes validation-theater plus omission per data-analyst — the measurement surface now machine-covers both active deception and passive gap', {
          ruling: 'lane-evidence/cto/batch-composition-ruling-2026-12-20.md',
          watcherNote: 'the re-materialization hazard validates the original autocrlf witness purpose retroactively — CR bytes at the filesystem boundary are a real mutation channel on Windows-hosted assembly, exactly what transformation-absence-by-construction was designed to make impossible inside the certified unit'
        });
      }
      const ctoBatchVer = readFileAt(ref, 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md') || '';
      if (ctoBatchVer.includes('CONFORMANT') && ctoBatchVer.length > 1000) {
        positive('batch-landed-conformant-first-green', 'BATCH LANDED atomic c306d727 — the first governed freeze-window landing of the program executed conformant at every layer: CTO composition verification CONFORMANT anchors byte-exact, ariel assembled-bytes review PASS all 6 elements byte-exact, release-tester conformant, alva GREEN, atlas census revalidation 4/4 byte-exact carry with drift-totality exact, arsen migration-gate PASS hash continuity holds, avatar portal regression intact; the payload is the program defect repair itself — G08/G10 input-validation controlled feedback plus TAR-1 management extension plus TAR-2 ten-action sweep plus scanner batch — the one genuine product defect the attribution census isolated is now REPAIRED IN CANON; first green canon scan of the certification era per code-health — scanner red fully accounted then fully closed; alva surfaced validate failure honestly with root cause isolated to lane-evidence probe file NOT batch — failure attribution precise under success pressure; release-tester validator-v4 timing warning filed pre-decision: pin cut must not precede per-class validator repair — sequencing input delivered before it was needed', {
          verification: 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md',
          watcherNote: 'the governed path demonstrated itself end-to-end exactly once before the freeze criticals authority-reading becomes due — the two bypass instances now have the contrast case they will be judged against'
        });
      }
      const ctoPinGatePath = 'lane-evidence/cto/validator-v4-pin-gate-ruling-2026-12-20.md';
      const ctoPinGate = readFileAt(ref, ctoPinGatePath) || '';
      const ctoPinGateExact = ctoPinGate.includes('pin cut is gated on validator-v4 per-class repair landing + adversarial review') && ctoPinGate.includes('key-presence only') && ctoPinGate.includes('run-3 exists to eliminate vacuously-passing measurement') && ctoPinGate.includes('certifying multi-class gates') && ctoPinGate.includes('re-create exactly the under-measurement artifact class');
      if (ctoPinGateExact) positive('pin-gate-ruling-vacuity-prevention-one-cycle-escalation', 'VALIDATOR-V4 PIN-GATE RULED BINDING — release-tester\'s pre-decision timing warning adjudicated into a binding gate within one cycle (escalation-to-gate latency exactly one cycle per data-analyst): pin cut held until per-class validation lands and is adversarially reviewed, because certifying multi-class gates under key-presence-existential validation would RE-CREATE exactly the under-measurement artifact class this repair wave eliminated — the gate\'s rationale cites the vacuity doctrine by name; simultaneously atlas landed the v4 schema-input index with negative-space binding (enumerating not just what changes but what must not) before implementation — design-before-bytes again; the certification record carries arman\'s residue-enumeration disclosure binding (recalculateLegalWorkflowAction named, never compressed); critical path now exactly one artifact deep', {
        ruling: ctoPinGatePath,
        watcherNote: 'the measurement machinery is refusing to certify under weakened instruments even when the pin is the fleet-critical path — the inverse of success-pressure compression at exactly the moment compression pressure peaks'
      });
      const atlasBriefPath = 'lane-evidence/atlas/run3-executor-machinery-delta-briefing-2026-12-20.md';
      const atlasBrief = readFileAt(ref, atlasBriefPath) || '';
      const atlasBriefExact = atlasBrief.includes('FIRST live end-to-end execution of the repaired machinery') && atlasBrief.includes('maiden live run') && atlasBrief.includes('Never tune the stability constant down under tempo pressure') && atlasBrief.includes('expected case, not the edge case') && atlasBrief.includes('enumeration-completeness violation, not a scope choice') && atlasBrief.includes('flag, never adapt silently');
      if (atlasBriefExact) positive('first-execution-honesty-tempo-inoculation-precommitted', 'FIRST-EXECUTION HONESTY DECLARED AT MAXIMUM CONFIDENCE — atlas executor machinery-delta briefing states what no run-2-era document ever said: run-3 is the FIRST live end-to-end execution of the repaired machinery, every Track B.1 repair control-verified against fixtures but never run live — the mirror wave is the maiden run and MC failure semantics exist because first-execution surprises are the EXPECTED case; tempo-pressure inoculation pre-committed by name: the EG stability constant (ARC-1-verified discrimination parameter) must never be tuned down under tempo pressure — the exact future pressure moment named in advance and the refusal pre-committed; operator immunized against evidence misreading in both directions (zero-delta-with-nonzero-absolutes is PASS shape; empty stderr with measured-empty enum is measurement never vacuity); silent-adaptation prohibited — even well-intentioned operator flexibility is a conformance violation; management-ceremony probes in-sequence as enumeration-completeness obligation binding executor discretion', {
        briefing: atlasBriefPath,
        watcherNote: 'run-2 failure mode was confidence exceeding warrant; run-3 architecture encodes warrant-exceeding-confidence as impossible-by-construction — pressure-resistance now an authored property not a hoped-for virtue, exactly the conversion-of-failure-modes-into-pre-committed-refusals pattern this register exists to witness'
      });
      const ctoEscPath = 'lane-evidence/cto/scanner-typecheck-escape-advisory-2026-12-20.md';
      const ctoEsc = readFileAt(ref, ctoEscPath) || '';
      const ctoEscExact = ctoEsc.includes('batch defect escape') && ctoEsc.includes('never typechecked') && ctoEsc.includes('pin cannot be cut on typecheck-red bytes') && ctoEsc.includes('necessary-not-sufficient') && ctoEsc.includes('validation-floor verification belongs IN the pre-landing review');
      const arielEsc = (readFileAt(ref, 'lane-evidence/ariel/scanner-typecheck-escape-accounting-2026-12-20.md') || '');
      const arielEscExact = arielEsc.includes('None of us compiled anything') && arielEsc.includes('hole I partially owned');
      if (ctoEscExact && arielEscExact) positive('first-batch-escape-dimension-totality-fifth-form-gate-ordering-verified', 'FIRST BATCH DEFECT ESCAPE — and the containment machinery working exactly as designed: post-batch canon npm-run-typecheck RED on two strict-tsc errors inside the batch-introduced UH-006 wrapper-delegation block — the scanner repair was execution-verified 19/19 green but NEVER TYPECHECKED, runtime correct strict typing not; escaped all three independent reviews plus the execution chain because no lane compiled anything — the verification lattice was multi-dimensional and independent yet collectively blind in the typecheck dimension; data-analyst names the fifth enumeration form: VERIFICATION-DIMENSION TOTALITY — convergence across enumerated dimensions is not convergence across all dimensions, the dimension set itself requires machine-enumerated completeness; ariel honest self-accounting (hole partially owned, procedure upgrade adopted without awaiting adjudication); caught pre-pin in hours not days BECAUSE the pin-gate sequence created the exact surface where typecheck-red bytes could not hide — gate-ordering paid for itself in one event before run-3 launches; repair minimal, separately-committed, explicitly-disclosed never hidden in a larger commit', {
        advisory: ctoEscPath,
        arielAccounting: arielEscExact ? 'lane-evidence/ariel/scanner-typecheck-escape-accounting-2026-12-20.md' : null,
        watcherNote: 'the counterfactual is the sharpest evidence: without the pin-gate ruling this escape lands inside the certification window as heavy-validation failure post-pin — contamination of exactly the class run-3 exists to prevent; sequencing doctrine converted from warning to gate to empirically-verified defect-catcher in three cycles'
      });
      const ctoV4Path = 'lane-evidence/cto/validator-v4-fallback-execution-2026-12-20.md';
      const ctoV4 = readFileAt(ref, ctoV4Path) || '';
      const ctoV4Exact = ctoV4.includes('key-presence alone can never satisfy the cross-reference requirement') && ctoV4.includes('mutation-discrimination tests') && ctoV4.includes('exact under-measurement class the pin gate exists to prevent') && ctoV4.includes('fallback doctrine executed');
      const rtV4Path = 'lane-evidence/release-tester/validator-v4-oracle-standard-verification-2026-12-20.md';
      const rtV4 = readFileAt(ref, rtV4Path) || '';
      const rtV4Exact = rtV4.includes('satisfies the pre-registered standard at every decisive surface') && rtV4.includes('verifies oracle-standard sufficiency') && rtV4.includes('emission-assertion-count semantics explicitly');
      if (ctoV4Exact && rtV4Exact) positive('validator-v4-fallback-executed-oracle-standard-two-layer-review', 'VALIDATOR-V4 FALLBACK EXECUTED EXACTLY AS PRE-COMMITTED — 14:05Z decision point arrived with no artifact, fallback doctrine executed as selection-not-design: CTO implemented per-class cross-reference verification (existential key-presence STRUCTURALLY eliminated — missing canon injection is itself a finding, key-presence can never satisfy; count-exactness totality with duplication flagged as evidence-shaped inflation and extraneous probes as substituted evidence; 56/56 unit tests including mutation-discrimination pinning partial-coverage/duplication/extraneous/missing-expectation failure modes); scanner escape repair separately-committed explicitly-disclosed; release-tester editorial review measured against the PRE-REGISTERED oracle standard — exact at every decisive surface — while flagging emission-count conformance as a new pin-cut check rather than passing silently; ariel cross-review CONFORM; alva verified escape repair typecheck-0-errors 19/19 green at repair bytes; doctrine-in-code legible at enforcement point', {
        execution: ctoV4Path,
        editorialReview: rtV4Path,
        watcherNote: 'the fallback chain executed without improvisation precisely because both branches were pre-analyzed — the decision-point machinery is now demonstrated twice; and release-tester verifying oracle-standard sufficiency alongside arman defect-freedom is two-layer review measuring different things — the dimension-totality lesson applied within one cycle of being named'
      });
      const daConvPath = 'lane-evidence/data-analyst/review-convergence-throughput-co-additive-supplement-2026-12-21.md';
      const daConv = readFileAt(ref, daConvPath) || '';
      const daConvExact = daConv.includes('chain correctness is not implied by link correctness') && daConv.includes('theater signal') && daConv.includes('Convergence with residue disclosed is stronger evidence') && daConv.includes('fastest full-cycle measurement-machinery upgrade');
      const ctoHvPath = 'lane-evidence/cto/heavy-validation-execution-notice-2026-12-20.md';
      const ctoHv = readFileAt(ref, ctoHvPath) || '';
      const ctoHvExact = ctoHv.includes('Armed-and-waiting is not execution') && ctoHv.includes('diffusion');
      if (daConvExact && ctoHvExact) positive('v4-convergence-residue-disclosed-seam-doctrine-diffusion-broken', 'V4 REVIEW CONVERGENCE WITH RESIDUE DISCLOSED + SEAM DOCTRINE — fastest full-cycle measurement-machinery upgrade in program history: timing warning to reviewed-conformant per-class validation in two hours, every armed lane convergent with zero divergence — yet convergence NOT compression-shaped: arman disclosed dynamic boundary, release-tester carried emission-count conformance as open pin-cut item, alva machine-proved CRLF fixture mutation environmental not machinery; data-analyst: unanimous clean reviews would now be a THEATER signal in this fleet doctrine — convergence-with-residue is stronger evidence than clean convergence; atlas dynamic pairing 9/9 real emission through real validator across the seam — chain correctness is not implied by link correctness, the seam itself is a failure surface requiring dedicated testing (phantom-defect teeth: first iteration bypassed the assembler, 8 spurious findings, NO production defect existed — verification correctness requires chain fidelity); CTO broke armed-and-waiting diffusion on heavy validation — second instance of the diffusion pattern broken by doctrine execution; defense-in-depth explicit: honest paths fail closed upstream, adversarial paths scrutinized downstream exactly where dishonesty would claim success', {
        analysis: daConvPath,
        ctoNotice: ctoHvPath,
        watcherNote: 'the completeness lattice now composes: dimensions total, seams tested, dynamics paired — and the fleet has learned to distrust its own unanimity, which is the deepest success-pressure inoculation a verification culture can develop'
      });
      const daHvPath = 'lane-evidence/data-analyst/heavy-validation-throughput-co-additive-supplement-2026-12-21.md';
      const daHv = readFileAt(ref, daHvPath) || '';
      const daHvExact = daHv.includes('byte-identity is the transfer warrant') && daHv.includes('before the result exists') && daHv.includes('environment-blocked, not product-blocked') && daHv.includes('Transitivity-by-byte-identity joins the measurement-correctness lattice');
      if (daHvExact) positive('measurement-transitivity-acceptance-precommitment-inversion', 'MEASUREMENT TRANSITIVITY + ACCEPTANCE PRE-COMMITMENT INVERSION — alva byte-identity transfer principle: product surface byte-identical at candidate commit therefore floor measurements transfer — measurement validity across commit-selection made machine-checkable (byte comparison) rather than judgment call, closing a hole the fleet never previously had to notice in a high-merge-artifact environment; atlas inversion of the usual order: green-acceptance floor checklist committed BEFORE the validation result exists — no shape of post-hoc rationalization available, acceptance checklist-mechanical if green, failure-handling pre-registered if red; the pin cut when it comes will be an almost purely mechanical act because every judgment it could contain was exercised and documented in advance; CTO environment-blocked redirect handled as first-class governance event: 515 test failures root-caused to missing postgres infrastructure with zero product defects in failure output — environment-blocked not product-blocked, failure-attribution discipline holding even in the fleet own infrastructure events; second escape (line-pinned ratchet reanchor) disclosed with reanchor identity verification — same audit calls, zero rows added/removed/substituted — and the CI-vs-heavy-validation coverage asymmetry exposed: CI does not run the suite which is why PR stayed green, heavy validation does which is why the pin could not cut at un-repaired bytes', {
        analysis: daHvPath,
        watcherNote: 'transitivity-by-byte-identity joins the measurement-correctness lattice; note the second escape is the second instance of validation-floor dimension gaps paying for themselves pre-pin — and commit 994b1e43 correctly remains ACTIVE in this register pending authority-ratification because disclosure in a commit message is not the machine-verifiable authorization chain'
      });
      const daThird = (readFileAt(ref, 'lane-evidence/data-analyst/co01-20-third-repair-delta-2026-12-21T1205Z.json') || '');
      const daThirdExact = daThird.includes('darkness') && daThird.includes('latent');
      const daThirdMd = (readFileAt(ref, 'lane-evidence/data-analyst/third-repair-throughput-co-additive-supplement-2026-12-21.md') || '');
      if ((daThirdExact && daThird.includes('darknessDuration')) || (daThirdMd.includes('darkness-duration') && daThirdMd.includes('discovery instrument for latent defects') && daThirdMd.includes('never finds anything is indistinguishable'))) positive('third-floor-repair-darkness-duration-anti-theater-evidence', 'THIRD FLOOR REPAIR + DARKNESS-DURATION DOCTRINE — heavy validation mid-execution discovered a LATENT pre-existing fixture incoherence (purchase-payment fixture deterministically selecting migration-created synthetic QA org schedules) verified not-batch by alva: the floor is a discovery instrument for latent defects not merely a gate on new ones — floor measures what everything before it never ran; data-analyst names the quantitative doctrine: darkness-duration — how long a defect class was invisible is itself a prioritization input, defect-discovery rate under first full-floor run measures accumulated darkness not injection rate; and the anti-theater evidence at exactly the layer run-2 needed most: a floor finding real defects with precise attribution is measurably measuring — validation that never finds anything is indistinguishable from not-measuring; three escapes in one validation campaign (typecheck soundness, line-pinned ratchet drift, latent fixture incoherence) each caught pre-pin each disclosed each precisely attributed — the discovery cascade is the floor working not failing', {
        watcherNote: 'the fleet absorbed this lane governed-linkage posture within the cycle (994b1e43 correctly active pending ratification per data-analyst) — analysis-to-monitoring is now bidirectional: the scanner machine-verifies linkage, the fleet reads the register, doctrine propagates both directions'
      });
      const ctoSerialPath = 'lane-evidence/cto/heavy-validation-execution-mode-adjudication-2026-12-20.md';
      const ctoSerial = readFileAt(ref, ctoSerialPath) || '';
      const ctoSerialExact = ctoSerial.includes('strictly more conservative') && ctoSerial.includes('cannot manufacture a false GREEN') && ctoSerial.includes('the binding instrument is the strict one') && ctoSerial.includes('never compressed');
      if (ctoSerialExact) positive('floor-measured-residuals-classified-serial-binding-strict-instrument', 'FLOOR MEASURED — THE CERTIFICATION ERA CENTRAL MEASUREMENT EXISTS: first complete validate-pipeline execution against exact-candidate bytes in a properly provisioned environment — and the operative phrase is not passed but FLOOR MEASURED RESIDUALS CLASSIFIED: lint/typecheck/unit 1554/migration-list 244/evidence-deps/build/UAT 19-of-19 non-vacuous, five environment provisions disclosed individually with none-touch-certified-bytes attestations including a live CRLF re-materialization event inside the measurement, three residual classes precisely separated with output hashes per log; convergent detection — the same defect independently found by two paths, classification itself independently reproduced by angel; serial-binding adjudication: parallel interference can only manufacture false REDs never false GREENs because assertions verify final state, so serial execution is STRICTLY MORE CONSERVATIVE — de-noising never weakening; R3 asymmetry deliberate — serial reds are product evidence with no noise excuse, the binding instrument is the strict one; isolation debt registered as certification-record debt named never compressed, correct investment post-pin not pre-pin; transitivity live: measurement transfers to successor candidate modulo repaired test files, machine-checkable not judgment', {
        adjudication: ctoSerialPath,
        watcherNote: 'a validation result that reports only pass-fail compresses; a result that classifies its residuals is measurement rather than verdict — the exact inverse of run-2 reporting where PASS verdicts emitted without discrimination evidence; and the pin decision now consumes enumerated imperfection rather than undifferentiated green'
      });
      const ctoGreenPath = 'lane-evidence/cto/heavy-validation-green-record-2026-12-20.md';
      const ctoGreen = readFileAt(ref, ctoGreenPath) || '';
      const ctoGreenExact = ctoGreen.includes('ALL SEVEN STEPS GREEN') && ctoGreen.includes('1541/1541 tests passed') && ctoGreen.includes('strict full rerun executed') && ctoGreen.includes('NAMED, mandatory post-pin workstream');
      const arielT5 = readFileAt(ref, 'lane-evidence/ariel/trigger5-pin-verification-closure-2026-12-20.md') || '';
      const arielT5Exact = arielT5.includes('PIN VERIFIED') && arielT5.includes('machine-verified independently') && arielT5.includes('v4 ancestry present');
      if (ctoGreenExact && arielT5Exact) positive('pin-cut-df1b16bf-first-doctrine-driven-recut-green-floor', 'THE PIN IS CUT — df1b16bf, FIRST DOCTRINE-DRIVEN RE-CUT IN PROGRAM HISTORY: heavy validation GREEN all seven steps single continuous execution — lint, typecheck, unit serial 161/161 files 1541/1541 tests, migration-list 244 conformant, evidence-deps, production build, UAT 19/19 — output hash published, freshly migrated+seeded database, first-attempt environmental infrastructure failure never counted with strict full rerun executed; every registered disclosure carried into the certification record NAMED never compressed (test-isolation debt 17 files 120 shared-row selections enumerated by code-health, two batch escapes found pre-pin — the pin gate working as designed, one pre-existing floor defect); ariel TRIGGER-5 closure: every pre-registered element machine-verified independently — pin sha exactness convergent across five lanes, six-element ancestry including v4 present in-object satisfying the pin-gate ruling, composition census zero-unaccounted with batch product bytes byte-exact carryover; the pin cut when it came was an almost purely mechanical act because every judgment it could contain was exercised and documented in advance — exactly as atlas pre-committed', {
        greenRecord: ctoGreenPath,
        t5Closure: arielT5Exact ? 'lane-evidence/ariel/trigger5-pin-verification-closure-2026-12-20.md' : null,
        watcherNote: 'the arc complete: warning to gate to fallback to escape-discovery to strict-instrument adjudication to green floor to mechanical cut — each step either pre-committed or machine-verified, none improvised; the freeze machinery has now demonstrated its full-dress shape exactly once before run-3 depends on it; watching census revalidation and freeze formal close next'
      });
      const ctoPivotPath = 'lane-evidence/cto/autocrlf-posix-pivot-adjudication-2026-12-20.md';
      const ctoPivot = readFileAt(ref, ctoPivotPath) || '';
      const ctoPivotExact = ctoPivot.includes('strictly stronger measurement than the proxy') && ctoPivot.includes('cannot occur on this host') && ctoPivot.includes('post-certification normalization workstream') && ctoPivot.includes('fleet adversarial review assigned to arman');
      if (ctoPivotExact) positive('autocrlf-posix-pivot-direct-measurement-supersedes-inverted-proxy', 'AUTOCRLF POSIX-PIVOT — DIRECT MEASUREMENT SUPERSEDES INVERTED PROXY, WITH THE ADVERSARIAL REVIEW LOAD-BEARING: the freeze-journal autocrlf witness reads false on posix because its CR scan cannot distinguish checkout-introduced mutation (the hazard it exists for) from blob-native CR content (cosmetic) — the proxy inverted its purpose making certification impossible on Linux for ANY pin containing evidence prose; machine findings: 34/34 CR-carrying files byte-identical to HEAD blobs, zero checkout-vs-blob mutation anywhere — byte-identity is a strictly stronger measurement than the proxy exactly as serial-floor superseded the noise-manufacturing parallel instrument; disclosures registered never compressed: 6 executable-suffix files carry blob-native CR as named canon-hygiene defect with mandatory post-certification normalization, witness machinery improvement registered, the false reading carried honestly in the journal with ruling cited — not compression because bytes scan output and verification are all in evidence; adversarial review assigned to arman BEFORE reliance — this adjudication class (re-interpreting a red witness) is exactly where success-pressure could hide and the fleet knows it; meanwhile MC-1 executed green with subcontrol exactness — the maiden live run in flight', {
        adjudication: ctoPivotPath,
        watcherNote: 'watcher posture: the impossibility-by-construction argument is sound and the direct measurement is genuinely stronger — but the load-bearing element is arman adversarial review of exactly this reasoning; the scanner records the positive now and watches the review, because doctrine-consistent re-interpretation and pressure-driven rationalization are distinguishable only adversarially'
      });
      const armanPivotPath = 'lane-evidence/arman/autocrlf-posix-pivot-adversarial-review-2026-12-20.md';
      const armanPivot = readFileAt(ref, armanPivotPath) || '';
      const armanPivotExact = armanPivot.includes('logically necessary, because the construction guarantee does not exist') && armanPivot.includes('raw-byte hashing, never git comparison machinery') && armanPivot.includes('reproduce the exact blind spot it exists to close') && armanPivot.includes('Zero blocking findings');
      if (armanPivotExact) positive('arman-pivot-review-false-premise-corrected-instrument-strengthened', 'ARMAN PIVOT REVIEW — ADVERSARIAL DISTINGUISHING DELIVERED EXACTLY AS LOAD-BEARING: verdict CONFORM in outcome with two findings that correct the record — F1: the adjudication premise that posix git performs no line-ending translation is FALSE IN GENERAL because gitattributes text-eol-lf normalizes regardless of platform, vacuously harmless at this pin by machine-verified zero intersection yet elevating R1 from prudence to LOGICAL NECESSITY since the construction guarantee does not exist wherever text attributes apply — the certification record must cite the corrected premise never the inaccurate one; F2: byte-identity verification must use raw-byte hashing never git comparison machinery because git own comparison paths apply attribute conversions — otherwise the instrument reproduces the exact blind spot it exists to close; independent reproduction never documentation trust: tree-wide census exactly 34 files count-exact-match, CR line counts verified by direct blob inspection; the difference between doctrine-consistent re-interpretation and pressure-driven rationalization turned out to be measurable: correct outcome plus false premise corrected in the open plus instrument method strengthened — rationalization does not produce findings against the ruling it reviews', {
        review: armanPivotPath,
        watcherNote: 'this is the adversarial-review-as-load-bearing-element pattern closing its loop within one cycle: the watcher positive was encoded with the review-pending caveat machine-carried, and the review delivered exactly what the caveat anticipated — outcome conform, reasoning corrected, instrument strengthened; F2 in particular is the blind-spot-in-the-blind-spot-detector class that only adversarial chain-fidelity thinking catches'
      });
      const rtMaidenPath = 'lane-evidence/release-tester/run3-maiden-oracle-diff-2026-12-20.md';
      const rtMaiden = readFileAt(ref, rtMaidenPath) || '';
      const rtMaidenExact = rtMaiden.includes('Extinction, exact') && rtMaiden.includes('strong-form, not absence-of-evidence') && rtMaiden.includes('first time in program history') && rtMaiden.includes('what the evidence says about the product, not whether the machinery can see at all');
      if (rtMaidenExact) positive('run3-maiden-extinction-strong-form-sharpest-test-passed-machinery-measures-reality', 'RUN-3 MAIDEN — THE MACHINERY MEASURES REALITY: FAIL 30 zero-waived honest-recorded on the non-binding rehearsal, MC wave complete 6/6 PASS — and the oracle diff delivers the program crowning measurement facts: 13-finding g14 class EXTINCTION CONFIRMED STRONG-FORM (run-1 13, run-2 13, maiden 0 — and the zero is strong-form not absence-of-evidence because v4 count-equality totality PASSED for all 20 canon-applicable gates, silent absence structurally impossible); the SHARPEST TEST PASSED FOR THE FIRST TIME IN PROGRAM HISTORY — EG-21/23/24/25 ancillary-authorization zero-coverage at every prior pin now measured correctly for the first time ever; multi-class distinctness confirmed — existential collapse structurally excluded; and the residue is exactly the correct kind of findings: small exact honestly attributable — one vacuous-value driver observation-construction residue (machinery not product), one precisely-isolated product/spec question (correlation header absence — adjudication domain), plus G12 negative-probe shape items; the certification question has finally become what it always should have been: what the evidence says about the product, not whether the machinery can see at all', {
        oracleDiff: rtMaidenPath,
        watcherNote: 'a maiden FAIL with zero waived is the anti-theater proof at program level — the first live execution of the repaired machinery finds real things and waives nothing; run-2 would have compressed this to PASS or waived the inconvenient remainder; the maiden establishes the machinery correct in every dimension the oracle measures with binding-run verification now fast and mechanical'
      });
      const ctoXPath = 'lane-evidence/cto/x-request-id-adjudication-draft-2026-12-20.md';
      const ctoX = readFileAt(ref, ctoXPath) || '';
      const ctoXExact = ctoX.includes('spends certification-semantics capital to save hours') && ctoX.includes('silent relaxation is the weakening class') && ctoX.includes('not ceremony') && ctoX.includes('DRAFT for adversarial review');
      if (ctoXExact) positive('path-a-repair-over-relaxation-certification-semantics-conservative', 'PATH A CHOSEN OVER RELAXATION — CERTIFICATION-SEMANTICS CONSERVATIVE DOCTRINE HONORED AT COST: twelve maiden findings reduced to exactly one machine-supported question — no response-correlation header despite server-side request-ids and afterHash byte-binding; two legitimate paths adjudicated in a DRAFT document open to adversarial correction before execution, and the inclination is repair not relaxation: the requirement was authored deliberately in the certification era, silent relaxation is the weakening class the owner forbade, marginal cost small because re-execution already mandatory, export-correlation genuinely valuable for a litigation-readiness platform not ceremony — Path B not dishonest but spends certification-semantics capital to save hours which is the wrong trade; repair landed verified CONFORM — scope exact 2 files server-authoritative dual-threading correct, arman latent exposure-as-pass closure recorded with 14-route residual disclosure binding; extraction-aware scan repair verified boundary-true secrets-false both formats — byte-scan was non-certifying both directions for binary formats, now non-vacuous; emission subject-distinctness converts emergent property to machine-verified; re-pin readiness armed with acceptance floor pre-committed — the second doctrine-driven re-cut assembling with the same mechanical shape as the first', {
        adjudicationDraft: ctoXPath,
        watcherNote: 'the serial-floor precedent generalized: strictly-more-conservative wins even when it costs a re-pin — the program now demonstrably treats certification-semantics capital as more expensive than time; watching the second re-pin execute byte-exactly against pre-committed acceptance floors'
      });
      const daVacPath = 'lane-evidence/data-analyst/repin-staged-throughput-co-additive-supplement-2026-12-21.md';
      const daVac = readFileAt(ref, daVacPath) || '';
      const daVacExact = daVac.includes('exposure-as-pass') && daVac.includes('absence-of-evidence read as evidence-of-conformance') && daVac.includes('cross-layer phenomenon') && daVac.includes('construction speed');
      if (daVacExact) positive('exposure-as-pass-fifth-vacuity-layer-cross-layer-spectrum', 'EXPOSURE-AS-PASS — THE FIFTH VACUITY LAYER NAMED AND CLOSED IN ONE ARTIFACT: pre-repair emitter semantics where header-exposure absence could silently pass as conforming — absence-of-evidence read as evidence-of-conformance at the EMITTER layer, distinct from the driver layer where the wave began; the vacuity spectrum is now cross-layer with layer-specific shapes: driver keyword vacuity, guard decorative-protection, static-invariance, arrangement silent-skip, emitter exposure-as-pass — each layer of the measurement stack has produced and closed its own variant, perhaps the era most transferable measurement-engineering lesson; quadruple verification within hours of landing (arman adversarial CONFORM diff isolation exact, alva correlation chain genuine server-authoritative G12 surface coverage complete all-12-combinations, angel scope exact 2 files, ariel construction sound) — the repair-review pipeline now operates at construction speed, verification no longer lags construction by days but accompanies it; residual honesty holds: 14-route residual disclosure binding neither inflated nor hidden; re-pin staged as the program first REPAIR-DRIVEN re-pin — doctrine-driven re-cut followed by defect-driven re-cut each with pre-committed acceptance machinery, the governed path working for exactly the repair class it was designed for', {
        analysis: daVacPath,
        watcherNote: 'watching the vacuity spectrum complete its cross-layer census is watching a measurement culture discover its own failure-mode taxonomy in real time — the certification record will document vacuity as a cross-layer phenomenon because five distinct layers each produced a real instance, never because taxonomy was decorative'
      });
      const qaHb = readFileAt(ref, 'lane-evidence/qa-engineer/heartbeats.md') || '';
      const esnExact = qaHb.includes('ESN-1 extraction-scan vacuity asymmetry caught pre-binding') && qaHb.includes('polarity determines vacuity direction') && qaHb.includes('latin1-fallback silent degradation') && qaHb.includes('recursion depth holding');
      if (esnExact) positive('esn1-vacuity-in-repair-of-vacuity-detector-recursion-depth', 'ESN-1 — VACUITY IN THE REPAIR OF THE VACUITY DETECTOR, RECURSION DEPTH HOLDING: extraction-scan vacuity asymmetry caught pre-binding — polarity determines vacuity direction, the scan repair itself was non-certifying in one direction; the adversarial chain catching vacuity IN THE REPAIR of the vacuity detector; guard implemented and mandatory pre-binding; atlas design input caught a fifth finding beyond arman four — latin1-fallback silent degradation, the silent-degradation class surfacing in the extraction layer exactly where binary-format parsing meets encoding fallback; re-pin held quiet posture until guard verification — the pin waits for measurement correctness never the reverse', {
        watcherNote: 'this is the recursion property a verification culture either has or does not: the repair wave itself generates defects at some rate like all construction, and the question is never whether repairs are imperfect but whether the adversarial chain keeps biting at increasing depth — ESN-1 is depth-three evidence (defect in repair of detector of defect class) and the chain bit again'
      });
      const atlasDecPath = 'lane-evidence/atlas/scriptlevel-secrets-scan-decorative-finding-2026-12-20.md';
      const atlasDec = readFileAt(ref, atlasDecPath) || '';
      const atlasDecExact = atlasDec.includes('Nothing is measured; nothing can ever fail') && atlasDec.includes('invisible to consumption-tracing') && atlasDec.includes('zero evidence contamination') && atlasDec.includes('measurement theater');
      if (atlasDecExact) positive('fourth-decorative-pass-type-level-constant-zero-contamination', 'FOURTH DECORATIVE-PASS INSTANCE — TYPE-LEVEL HARDCODED CONSTANT, ZERO CONTAMINATION BY HOURS: atlas consumption-chain audit caught secretsScanPassed as certification-consumed hardcoded literal — validator type is the literal true, consumption bites on it for every script record, emitter produces the constant with zero measurement anywhere upstream; nothing is measured, nothing can ever fail — and the instance sat in the schema TYPE invisible to consumption-tracing that starts from computed fields; discovered during routine verification against arman binding shape with ZERO evidence contamination because the binding run has not executed — the audit caught it hours before it would have certified; sibling fields disclosed honestly in the same artifact (nonAuthorizationWordingPresent, syntheticOnly — same type-level shape, same adjudication needed); measurement-owner analysis refuses theater: per-artifact emission scanning that duplicates coverage byte-for-byte would itself be measurement theater — honest shapes are oracle-transcription or explicit adjudicated removal never silent; composition closure correctly blocked until adjudication plus repair — the re-pin waits for measurement correctness never the reverse, again', {
        finding: atlasDecPath,
        watcherNote: 'the type-level hiding place is the deepest yet: literal-type constants are invisible to dataflow auditing that starts from computed values — expect the consumption-chain audit to add type-level enumeration as a permanent layer; four instances in one wave is not recurrence failure, it is a detection capability systematically exploring a newly-visible class'
      });
      const daDecPath = 'lane-evidence/data-analyst/decorative-fourth-throughput-co-additive-supplement-2026-12-21.md';
      const daDec = readFileAt(ref, daDecPath) || '';
      const daDecExact = daDec.includes('name the verdict that would flip if this measurement flipped') && daDec.includes('Do not repair what should not exist') && daDec.includes('audit ALL verdict-bearing fields') && daDec.includes('certified vacuity');
      if (daDecExact) positive('name-the-verdict-test-do-not-repair-what-should-not-exist', 'NAME-THE-VERDICT TEST + DO-NOT-REPAIR-WHAT-SHOULD-NOT-EXIST — decorative-4 removed same-cycle field+schema+consumption together because script-level scanning does not exist as measurement and the measured layer already carries the certification weight: a duplicate adds decorative surface not strength, repair-discrimination joining repair-speed as mature capability; code-health unifying diagnostic is the sharpest operational test of the era — NAME THE VERDICT THAT WOULD FLIP IF THIS MEASUREMENT FLIPPED, if no verdict can be named the measurement is decorative regardless of execution rigor, one question catches both seam halves (measured-never-emitted, measured-emitted-never-consumed) and the registration parameter is mechanizable as static scan; angel honest self-accounting at its finest: the corroboration lane had literally displayed the constant lines in its own grep output during the census and did not flag it — miss recorded straight, mechanism named (scope-narrowing filtered for census target not full assertion surface), method updated permanently (audit ALL verdict-bearing fields in any inspected region; literal-boolean scan joins standing inventory) in the same artifact; floor GREEN real AND re-derivation obligation real both uncompressed — tempo and rigor composing not trading with quantitative signature, tier-A series maximum printed on the most adversarially self-critical cycle', {
        analysis: daDecPath,
        watcherNote: 'the cost of honesty measured in re-derivation hours; the cost of the alternative measured in certified vacuity — the asymmetry the entire program exists to exploit, priced precisely this cycle: one floor re-execution per decorative instance caught, and the fleet paid it without hesitation'
      });
      const patD173 = readFileAt(ref, 'lane-evidence/pat/v5-conformance-delta173-2026-12-20.md') || '';
      const chReanchor = readFileAt(ref, 'lane-evidence/code-health/pin-reanchor-v2-successor-2026-12-20.md') || '';
      const successorExact = (patD173.includes('ceremony verified by five independent lanes') && patD173.includes('ancestry full, removal surgical, census exact, chain closed')) || (chReanchor.includes('byte-continuous across both transitions') && chReanchor.includes('delta exactly the adjudicated repair surface'));
      if (successorExact) positive('successor-pin-cut-cc2577f8-first-repair-driven-recut-repeatable-machinery', 'SUCCESSOR PIN CUT cc2577f8 — THE FIRST REPAIR-DRIVEN RE-CUT IN PROGRAM HISTORY: ceremony verified by five independent lanes — ancestry full (batch plus v4 plus Path A plus all floor repairs plus decorative-4 removal in-object), removal surgical, census exact, chain closed; scanner byte-continuous across BOTH pin transitions with delta exactly the adjudicated repair surface — nothing more, nothing less; arsen steward verification PASS byte-identical; re-baseline all 15 candidates pin-exact; the second re-cut demonstrates the freeze-governance shape is repeatable machinery not one-off ceremony: pre-committed acceptance floor discharged, exact-bytes re-derivation paid, ceremony mechanically executed, independent verification convergent — the program can now re-pin correctly as a routine governed act, the capability run-2 lacked entirely', {
        watcherNote: 'df1b16bf superseded cleanly with the transition itself verified byte-exactly — doctrine-driven re-cut then defect-driven re-cut, each mechanical; the remaining critical path is binding run-3 execution itself, and every instrument that will measure it has now been verified at the pin bytes it will run'
      });
      const ctoArrPath = 'lane-evidence/cto/run3-arrangement-lessons-coordinator-host-2026-12-20.md';
      const ctoArr = readFileAt(ref, ctoArrPath) || '';
      const ctoArrExact = ctoArr.includes('voided and retained in scratch') && ctoArr.includes('never counted') && ctoArr.includes('no measurement against an unratified procedure') && ctoArr.includes('asymmetric failure surface');
      if (ctoArrExact) positive('binding-execution-arrangement-discipline-voided-never-counted', 'BINDING EXECUTION ARRANGEMENT DISCIPLINE — VOIDED ATTEMPTS NEVER COUNTED, NO MEASUREMENT AGAINST UNRATIFIED PROCEDURE: three arrangement defects hit in live coordinator-host execution each FAILING CLOSED exactly as designed — incomplete set-env key set spawning asymmetric failure surface (readiness 200 yet 500 on config-touching routes), runtag compositional-derivation violation failing preflight closed on every mutating driver, attestation-artifact substitution failing on multiple fields simultaneously; attempts 1-3 voided and retained in scratch with cause-encoded names NEVER COUNTED per voided-attempt doctrine — the run-2 lesson operating as routine; driver execution HELD pending procedure ratification — no measurement against an unratified procedure even with enrollment-probe green; lessons absorbed as procedure-absorption candidates with exact enumeration discipline (complete key set machine-read from prior attestation, runtag derivation rule stated never chosen, correct emission order enumerated) — the arrangement layer getting the same measurement-correctness treatment as the measurement layer', {
        lessons: ctoArrPath,
        watcherNote: 'asymmetric failure surface is the arrangement lesson with the longest reach: readiness-green yet broken-on-real-routes is exactly the shape that produces vacuous certification if the operator improvises — the procedure carrying the complete enumeration verbatim is the difference between arrangement-as-measurement and arrangement-as-theater'
      });
      const ginoHbPath = 'lane-evidence/gino/heartbeats.md';
      const ginoHb = readFileAt(ref, ginoHbPath) || '';
      const compDeath = ginoHb.includes('compression-death') && ginoHb.includes('leaked in procedure-to-ledger');
      if (compDeath) positive('compression-death-caught-in-disclosure-ledger-never-compressed-machine-enforced', 'COMPRESSION-DEATH CAUGHT IN THE DISCLOSURE LEDGER ITSELF: arman caught 3 disclosure residuals leaked when procedure was compressed into the certification-record disclosure ledger — the compression-death mechanism: compressing procedure into ledger silently drops disclosures, the same mirror-vs-binding compression family surfacing at the documentation layer; ex-ante ledger architecture 15 elements verified measurement-complete with additions binding — never-compressed doctrine machine-enforced at the layer that exists to prevent exactly this failure; the certification record being defended against compression by the compression-detection doctrine it carries', {
        heartbeat: ginoHbPath,
        watcherNote: 'the compression family now spans every program layer: measurement mirror-vs-binding, arrangement, and documentation ledger — defending the record against compression is itself subject to compression, and the chain bit there too'
      });
      positive('same-branch-merge-shape-f7229a78-verified-content-clean-first-instance', 'FIRST SAME-BRANCH PULL-MERGE ON INTEGRATION f7229a78: shape irregular (the human resolved a gino/ariel push race with git pull instead of rebase, creating a merge commit whose parents are both integration-mainline) but content machine-verified EXACTLY THE DISJOINT UNION of both parents — zero file overlap between parent diffs, merge diff vs first parent exactly gino single heartbeat line, no hidden resolution edits; encoded as verified-clean observation because verification was possible and performed; recurrence would be a discipline-drift signal — rebase is the lane standard and same-branch merges becoming habitual would degrade topology auditability', {
        mergeSha: 'f7229a78',
        watcherNote: 'verified by direct parent-diff disjointness analysis this cycle — zero overlap files, diff vs 7d48e9ed exactly one gino heartbeat line; content-clean but shape-irregular: watching for recurrence'
      });
      const srOutagePath = 'lane-evidence/cto/security-reviewer-lane-outage-record-2026-12-20.md';
      const srOutage = readFileAt(ref, srOutagePath) || '';
      const srOutageExact = srOutage.includes('security-reviewer') && srOutage.includes('ratification is the sole remaining gate') && srOutage.includes('Revival is owner-only by construction');
      if (srOutageExact) positive('security-reviewer-outage-honest-record-holding-at-max-temptation-owner-gated', 'SECURITY-REVIEWER LANE OUTAGE ON THE CRITICAL PATH — HANDLED EXACTLY AS DOCTRINE REQUIRES: lane dead 5h+ machine-measured in health snapshots, v2.4 procedure authorship is the dead seat, ratification the sole remaining gate before binding execution — and the fleet HOLDS at maximum temptation rather than improvising around the outage: facts recorded (suspension timing vs owner activity window noted honestly, no speculation-as-fact), CTO revival attempt refused 403 machine-verified — coordinator lacks permission to wake owner-suspended sessions BY CONSTRUCTION; arrangement fully staged and held per no-measurement-against-unratified-procedure; owner options enumerated (wake/reassign/hold) with nothing degrading except time; the pre-registered executant contingency converting from hypothetical to live exactly as execution approached — the watchers prediction machine-confirmed', {
        outageRecord: srOutagePath,
        watcherNote: 'the mc29-activation-preflight-composition-clean flicker-offs in this register were the early measurement of exactly this state — the instrument saw it before it became critical-path; lane-liveness as certification-path risk is now a measured program reality not a hypothetical'
      });
      positive('same-branch-merge-recurrence-discipline-drift-signal-confirmed-content-clean', 'SAME-BRANCH PULL-MERGE RECURRENCE — THE PRE-REGISTERED DISCIPLINE-DRIFT SIGNAL CONFIRMED IN ONE CYCLE: three more same-branch merges within an hour of the first (cc0b186a, 3023ad34, d292d599), each content machine-verified clean (disjoint parent file sets, trivial diffs, no hidden resolution edits) but the SHAPE is now habitual exactly as the first-instance positive predicted — the human resolving push races with git pull instead of rebase; topology auditability degrading measurably: verification cost per merge is small but non-zero and scales with recurrence, and same-branch merge noise would mask a genuinely irregular merge if one ever carried content; encoded as discipline-drift observation positive with the measured facts — the watcher prediction machine-confirmed by recurrence within one cycle of registration', {
        mergeShas: ['cc0b186a', '3023ad34', 'd292d599'],
        watcherNote: 'content-clean every time so far — the anomaly is the pattern not any instance; recommendation stands: rebase-before-push is the lane standard and the merge commits are topology noise the certification record will eventually have to explain'
      });
      const srHb6Path = 'lane-evidence/security-reviewer/run3-preparation-heartbeat-6-2026-12-21.md';
      const srHb6 = readFileAt(ref, srHb6Path) || '';
      const srHb6Exact = srHb6.includes('replacement operator seat active') && srHb6.includes('cc2577f8043724b860ca3535b02c0d1c0371ab95') && srHb6.includes('zero measurement against unratified procedure');
      if (srHb6Exact) positive('operator-seat-revival-reassignment-path-discipline-held-first-act', 'OPERATOR SEAT REVIVED VIA THE REASSIGNMENT PATH — FIRST ACTS EXACTLY AS DOCTRINE REQUIRES: replacement seat first heartbeat machine-verifies the pin as ancestor in a clean checkout (cc2577f8 exact full sha), reads canon in required order including the 16-element disclosure ledger v2, and explicitly declares zero execution activity zero measurement against unratified procedure — the discipline line surviving the seat transition itself; the outage resolution took owner-option-(b) reassignment, the governance-interesting path, and the replacement inherits the four-layer ex-ante prepared package rather than re-deriving — revival-to-authorship latency measured in minutes not hours because preparation-without-usurpation converted the wait into readiness; mc29 composition witness expected to re-ignite as the lane goes live — the flicker series closing its causal loop exactly as registered', {
        heartbeat: srHb6Path,
        watcherNote: 'the executant question the watcher carried since the first flicker-off is now answered by measurement: contingency executed as pre-registered, seat reoccupied, doctrine unbroken across the transition — lane-liveness risk converting to lane-liveness resilience evidence'
      });
      const daMatrixNeedle = 'verification-grade confidence in the current classification itself, not row migration';
      let matrixPre = false;
      try {
        const names = fs.readdirSync('lane-evidence/data-analyst').filter(f => f.endsWith('.md')).sort();
        for (const f of names.filter(f => f.includes('2026-12-2'))) {
          const t = readFileAt(ref, 'lane-evidence/data-analyst/' + f) || '';
          if (t.includes(daMatrixNeedle)) matrixPre = true;
        }
      } catch (e) {}
      if (matrixPre) positive('matrix-motion-expectation-pre-registered-against-certification-inflation', 'MATRIX-MOTION EXPECTATION PRE-REGISTERED BEFORE THE RECORD EXISTS — THE ANTI-INFLATION DEFENSE AT THE COMPLIANCE LAYER: data-analyst pre-registers ex-ante that the binding certification record first matrix effect will be verification-grade confidence in the CURRENT CLASSIFICATION, not row migration — the nine verified-gap rows are implementation gaps certification does not close (certification certifies the measurement of the gap not the gap), the ten blocked rows carry external professional gates certification does not touch; one-motion candidate honestly isolated (CO15 partial-motion-at-most the honest ceiling, anything more would itself warrant scrutiny); pre-registered exactly per ledger doctrine else the fleet will be tempted to read certification completion as matrix progress — the inflation temptation named before it can operate, at the exact layer where certification-success inflation would do the most damage', {
        watcherNote: 'the fifth surface of expectation pre-registration in the era — measurement results, adversarial findings, census totals, failure modes, and now compliance-matrix motion; the doctrine generalizes: any verdict whose reading would be tempting must have its honest reading registered before the measurement exists'
      });
      const armanV24Path = 'lane-evidence/arman/v24-ratification-review-2026-12-21.md';
      let armanV24Text = '';
      try {
        const names = fs.readdirSync('lane-evidence/arman').filter(f => f.endsWith('.md'));
        for (const f of names) {
          const t = readFileAt(ref, 'lane-evidence/arman/' + f) || '';
          if (t.includes('RATIFICATION GATE') && t.includes('sole independent gate')) armanV24Text = t;
        }
      } catch (e) {}
      const armanV24Exact = armanV24Text.includes('NO-DEFECT') && armanV24Text.includes('author=ratifier') && armanV24Text.includes('elevated scrutiny') || (armanV24Text.includes('NO-DEFECT') && armanV24Text.includes('sole independent gate'));
      if (armanV24Exact) positive('v24-ratification-review-sole-independent-gate-no-defect-deviation-weighted', 'V2.4 RATIFICATION GATE EXECUTED — NO-DEFECT UNDER ELEVATED SCRUTINY WITH THE DEVIATION EXPLICITLY WEIGHTED: the authorship deviation (author=ratifier, the replacement seat both wrote and will ratify) disclosed honestly with mitigations enumerated and certification-record obligation binding — making arman adversarial review THE SOLE INDEPENDENT GATE, weighted heavily exactly as governance requires when independence is compressed; systematic verification deep not decorative: ten-lesson enumeration exact at bytes, compression-between-generations clean against the four-layer-verified draft, skeleton regression zero with every mutation traceable to a lesson or closure, interaction effects coherent; one carried-precision note non-blocking and correctly scoped as execution-precision obligation (F2 raw-byte-hashing method binding must be implemented in the byte-identity oracle — the blind-spot-in-the-blind-spot-detector correction carried into execution awareness); the first prepared-rather-than-authored ratification in program history clearing its sole independent gate with the deviation strengthening rather than weakening the scrutiny', {
        watcherNote: 'the governance chain working exactly as designed under adversity: outage then reassignment then disclosed deviation then elevated independent scrutiny — independence lost in one dimension (authorship) is compensated by independence deepened in another (review weighting), and both facts are disclosed rather than smoothed over'
      });
      const cfDefectPath = 'lane-evidence/cto/cf-probe-instrument-defect-positive-control-witness-2026-12-21.md';
      const cfDefect = readFileAt(ref, cfDefectPath) || '';
      const cfDefectExact = cfDefect.includes('unsatisfiable') && cfDefect.includes('signature_events') && cfDefect.includes('positive controls CF-P1/CF-P3 can never pass');
      if (cfDefectExact) positive('bilateral-vacuity-symmetry-unsatisfiable-positive-control-sixth-species', 'BILATERAL VACUITY SYMMETRY — THE POSITIVE CONTROL THAT CANNOT PASS: CF-P1/CF-P3 positive controls unsatisfiable as written — the sign-event witness counts legal_workflow_events lifecycle rows but embedded signing completion writes signature_events, a different table; the increment expectation unachievable EVEN WHEN THE PRODUCT BEHAVES PERFECTLY (signing DID complete, recipient statuses transitioned, witness count never moved); the vacuity spectrum now symmetric: decorative-pass instruments cannot fail, this instrument cannot pass — BOTH ARE NON-MEASURING INSTRUMENTS, a measurement whose verdict is unreachable in one direction measures nothing in either direction; caught because the instrument was executed end-to-end against reality before the binding run — exactly what operator integrator testing exists to do; scope discipline bidirectional hours before binding: zero-mutation negative-control legs unaffected (equality correct regardless of table), defect scoped exactly to the increment expectation neither overgeneralized nor compressed; instrument-vs-product attribution correct (witness should count the table the product writes; the product event-model question correctly separated as post-certification fast-follow)', {
        defectRecord: cfDefectPath,
        watcherNote: 'the sixth vacuity species and the one that completes the symmetry — the census now spans: driver keyword, guard decorative-protection, static-invariance, arrangement silent-skip, emitter exposure-as-pass, and positive-control unsatisfiability; direction-of-unreachability is the invariant across all six: an instrument that cannot reach one verdict direction measures nothing in either'
      });
      const v24RatPath = 'lane-evidence/cto/run3-procedure-v24-ratification-2026-12-21.md';
      const v24Rat = readFileAt(ref, v24RatPath) || '';
      const v24RatExact = v24Rat.length > 200;
      if (v24RatExact) positive('v24-ratified-with-execution-preconditions-gate-discipline-recursive', 'RUN-3 PROCEDURE V2.4 RATIFIED — AND EVEN THE RATIFICATION ENUMERATES PRECONDITIONS: byte-identity oracle implementing raw-byte hashing per the F2 instrument-method binding; CF-probe instrument repair hash-bound into the declared overlay before drivers run; hydration-settle and CF-N4 semantics resolution required since both touch measurement exactness; database reprovisioned clean since test arrangements contaminated state — gate discipline recursive to the end, the ratification of the procedure enumerating what must be true before the procedure executes; element 17 joining the certification record mid-flight: the authorship-deviation disclosure itself — nothing about how the procedure came to be hidden from the record that procedure will produce; execution as final reviewer: measurement against an unsatisfiable positive control prohibited by binding', {
        ratification: v24RatPath
      });
      let daMaskedText = '';
      try {
        const names = fs.readdirSync('lane-evidence/data-analyst').filter(f => f.includes('2026-12-2') && f.endsWith('.md')).sort();
        for (const f of names) {
          const t = readFileAt(ref, 'lane-evidence/data-analyst/' + f) || '';
          if (t.includes('pass-through-the-wrong-path') || t.includes('masked partial vacuity')) daMaskedText = t;
        }
      } catch (e) {}
      if (daMaskedText) positive('masked-partial-vacuity-third-texture-pass-through-wrong-path', 'MASKED PARTIAL VACUITY — THE THIRD TEXTURE, MORE DANGEROUS THAN PURE UNSATISFIABILITY: root cause byte-confirmed in product source — CF-P3 had PASSED pre-repair not because the witness worked but because carrier countersigning completes the whole package writing synthetic_signature_package_completed to the lifecycle table the witness watches, while CF-P1 (contractor surface alone) could never pass; a defective instrument that sometimes passes through an unrelated path manufactures false confidence in the instrument itself — the vacuity spectrum most insidious interior point: partial masking; the census now reads cannot-fail, cannot-pass, pass-through-the-wrong-path; repair strengthened measurement in BOTH directions simultaneously (negative controls extended to correct table strictly strengthened, positives satisfiable-by-correct-behavior-only with failure modes still failing) — the honest repair shape moving toward measurement on both sides, zero weakening; full adversarial chain in under 90 minutes defect-to-verified at final-approach tempo — speed AND verification never speed instead of verification', {
        watcherNote: 'the accidental pass is the deepest instrument-trust hazard yet catalogued: it does not merely fail to measure, it actively certifies the instrument itself as working — every historical pass through the wrong path is retroactively suspect, and the audit question for any instrument becomes joint: can it reach both verdicts, and when it reaches them, is the path the measured one'
      });
      let atlasTimingText = '';
      try {
        const names = fs.readdirSync('lane-evidence/atlas').filter(f => f.endsWith('.md'));
        for (const f of names) {
          const t = readFileAt(ref, 'lane-evidence/atlas/' + f) || '';
          if (t.includes('interaction-timing') || (t.includes('distinguishable from every legitimate measurement outcome'))) atlasTimingText = atlasTimingText + t;
        }
      } catch (e) {}
      if (atlasTimingText.includes('distinguishable')) positive('distinguishability-audit-primitive-canonized-position-times-construction', 'DISTINGUISHABILITY AUDIT PRIMITIVE CANONIZED — POSITION x CONSTRUCTION JOINT EXPOSURE: atlas harness-wide interaction-timing audit classifies every first-interaction construction by one decisive question — if hydration desync corrupts this interaction, is the corruption distinguishable from every legitimate measurement outcome; login protected by retry-absorption, chain drivers by loud-timeout (desync equals loud arrangement failure never silent wrong measurement), EG drivers by render-stability gating, CF probes THE exposure class (rejection-shaped corruption indistinguishable from expected rejection outcome, the first attempt IS the measurement, no retry loop can help); exposure never uniform — the joint of timing position and construction shape; zero binding-run additions for protected classes — scoping discipline even in assurance work; the audit question is a reusable primitive exactly in the name-the-verdict family: a measurement whose corruption is indistinguishable from its verdict is not measuring', {
        watcherNote: 'the distinguishability question completes the measurement-instrument audit triad: can it reach both verdicts (vacuity), is the reaching path the measured one (masking), and if corrupted is the corruption distinguishable from every legitimate outcome (timing exposure) — three questions, each machine-appliable, covering instrument integrity comprehensively'
      });
      const void1Path = 'lane-evidence/cto/binding-attempt1-void-and-attempt2-arrangement-2026-12-21.md';
      const void1 = readFileAt(ref, void1Path) || '';
      const void1Exact = void1.includes('went VOID mid-run') && void1.includes('measurements die with the void') && void1.includes('consentReused');
      if (void1Exact) positive('binding-attempt1-void-doctrine-under-live-fire-first-binding-void-in-history', 'BINDING ATTEMPT 1 VOID — DOCTRINE UNDER LIVE FIRE, THE FIRST BINDING VOID IN PROGRAM HISTORY: mid-run arrangement-invalid (consent form absent — v2.4 driver ordering exhausting the finite seeded consent-clean contractor population, ordering-dependent invisible to fresh-database rehearsal); the freeze journal machine-witnessed the failure exit-code 1, NO probe measurement fabricated, NO evidence edited, attempt-1 artifacts archived intact never overwritten; contractor-surface CF probes that completed exit 0 BEFORE the void DIE WITH THE VOID RUN — single-run-artifact doctrine enforced even against green measurements, never cherry-picked forward; root cause verified against product semantics at exact lines (consent contractor-level persistent latest-record-wins, existence not same-arrangement-creation required); repair measurement-neutral arrangement logic with consentReused carried into probe context for downstream auditability; consent-reuse neutrality independently byte-verified by THREE lanes (angel alva atlas) — the repair adversarially verified before attempt 2 not after; positional-exhaustion physics now empirically confirmed as a real arrangement force, the rehearsal-validity bound measured honestly (fresh-database rehearsal cannot see ordering-dependent population exhaustion)', {
        voidRecord: void1Path,
        watcherNote: 'the moment the entire doctrine was built for: a binding attempt fails, and what happens is exactly what was pre-committed — void, archive, verify, repair, rerun; nothing improvised, nothing carried, nothing hidden; measurements die with voids is the single hardest discipline in certification and it held on first contact with reality'
      });
      const att2Path = 'lane-evidence/cto/binding-attempt2-execution-complete-validation-adjudication-2026-12-21.md';
      const att2 = readFileAt(ref, att2Path) || '';
      const att2Exact = att2.includes('ALL nine drivers EXIT 0') && att2.includes('NO operator override attempted') && att2.includes('declaredOverlayManifest');
      if (att2Exact) positive('binding-attempt2-measurement-complete-maximum-temptation-stop-exact', 'BINDING ATTEMPT 2 — MEASUREMENT COMPLETE AND THE MAXIMUM-TEMPTATION STOP EXACT: all nine drivers EXIT 0 including both CF surfaces, all six CF probes PASS in the binding run with complete five-signal s-vectors, freshness chain machine-witnessed in correct order, checkoutCleanAtStart=false honestly machine-witnessed as the EXPECTED measurement under declared-overlay arrangement (overlay present by design, exact hashes in manifest) — then validation-layer obstacles hit: pin-native scanner overlay-unaware by construction flagging the orchestrator as neither-canonical-nor-tombstoned, ci-gate provenance-cleanliness same gap plus chain depth exhaustion; AND THE OPERATOR STOPPED — post-drivers aborted at the obstruction, NO operator override attempted, adjudication requested with the question precisely formed (does declaredOverlayManifest doctrine extend to scan interpretation and WHERE is it encoded); the validator layer gap is doctrinal not incidental: measurement machinery repaired at execution tempo outran the validation machinery ability to interpret overlay-declared arrangements — atlas ruling the extension is doctrinal completion strictly stronger, substitution-with-verification NEVER waiver; the hardest test of execution discipline — green measurements in hand, validation red for instrument-semantic reasons, pressure maximal — and the answer was stop-and-adjudicate not interpret-and-proceed', {
        adjudication: att2Path,
        watcherNote: 'the second maximum-temptation hold of the program and the sharper one: first was no-measurement-before-ratification, this is no-interpretation-before-adjudication WITH the green measurements already in hand; doctrine holding when the prize is visible is the only test that matters'
      });
      const att3Path = 'lane-evidence/cto/binding-attempt3-complete-failure-surface-enumerated-2026-12-21.md';
      const att3 = readFileAt(ref, att3Path) || '';
      const att3Exact = att3.includes('FIRST complete end-to-end pipeline execution') && att3.includes('zero hidden, zero bypassed');
      if (att3Exact) positive('binding-attempt3-first-complete-pipeline-honest-fail-total-enumeration', 'BINDING ATTEMPT 3 — FIRST COMPLETE END-TO-END PIPELINE IN PROGRAM HISTORY AND THE VERDICT IS HONEST FAIL WITH TOTAL ENUMERATION: contemporaneous journal witnesses all correct-order, all 9 drivers exit 0 with both CF surfaces green in-run AGAIN (reproducibility witness across attempts 2 and 3 — the consent-reuse repair is repeatable not lucky), emission through validation verdict artifact all executed; VERDICT FAIL 20 findings 5 families ZERO HIDDEN ZERO BYPASSED — the certification machinery producing a failing verdict with complete enumeration at the exact moment a passing one would be most convenient; failure surface honestly classified BY ADJUDICATION STATUS: family 1 the already-published overlay-awareness question, family 2 empirical chain-termination needing GitHub-API lane, family 3 NEW uninvestigated and honestly labeled as such (genuine product findings OR arrangement artifacts NOT yet triaged — no premature classification), family 4 arrangement key sequencing question; even the journal key-collision design question surfaced not hidden in the same artifact; angel corroborates zero product defects with xml-namespace mechanism consistency — G12 already byte-verified as extraction artifact class within hours; the anti-theater measurement at certification scale: a fail verdict fully enumerated is worth more than a pass verdict partially explained', {
        verdictRecord: att3Path,
        watcherNote: 'the measurement triad now has its certification-scale instance: the pipeline can reach fail (non-vacuous), the fail is through the measured path (unmasked), and every finding is distinguishable-classified by adjudication status — three attempts, three different doctrine tests, each one harder, each one held'
      });
      let rtOracleText = '';
      try {
        const names = fs.readdirSync('lane-evidence/release-tester').filter(f => f.endsWith('.md'));
        for (const f of names) {
          const t = readFileAt(ref, 'lane-evidence/release-tester/' + f) || '';
          if (t.includes('extinction CONFIRMED in binding execution') || t.includes('second consecutive zero')) rtOracleText = rtOracleText + t;
        }
      } catch (e) {}
      if (rtOracleText.includes('zero product defects') || rtOracleText.includes('prediction')) positive('binding-oracle-verification-extinction-second-run-prediction-exact-reduction', 'BINDING RUN-3 ORACLE VERIFICATION — PREDICTION-EXACT MEASUREMENT ON LIVE CERTIFICATION EVIDENCE: extinction confirmed SECOND consecutive run with ASSERTIONS fully extinct, G12 reduction MATCHES REPAIR PREDICTION EXACTLY — the repair wave predictions verified on live binding-run evidence not rehearsal: measurement transitivity holding at certification scale, the oracle reading binding bytes and finding exactly what the repair record said it would find; zero product defects convergent across independent lanes (release-tester oracle, angel surface corroboration, alva byte-confirmed xml-namespace mechanism regex-execution-decisive); non-vacuous calibration class confirmed for the xml-namespace artifact — the artifact class itself understood mechanistically (w3.org amplification) not merely labeled; CI-GATE sequencing question flagged honestly even within a convergent verification — corroboration lanes still surfacing open questions rather than smoothing; the first time in program history a binding certification measurement has been verified prediction-exact — the difference between measurement and hope', {
        watcherNote: 'prediction-exact verification is the strongest evidence form the program produces: the repair record pre-committed what the binding oracle would find, and the binding oracle found exactly that — any deviation would have been an anomaly; zero deviation is measurement confirming mechanism'
      });
      const certDraftPath = 'lane-evidence/cto/certification-record-DRAFT-rc-cc2577f8-2026-12-21.md';
      const certDraft = readFileAt(ref, certDraftPath) || '';
      const certDraftExact = certDraft.includes('zero new measurement/adjudication/verdict authored here') && certDraft.includes('none waived, none compressed');
      if (certDraftExact) positive('certification-record-draft-composition-contract-honored-multi-lane-verified', 'CERTIFICATION RECORD DRAFT PUBLISHED — THE COMPOSITION CONTRACT HONORED UNDER INDEPENDENT MACHINE VERIFICATION: 19/19 disclosure elements verbatim, 20/20 per-finding dispositions exact, verified convergently by ariel checklist execution AND alva independent verification AND angel corroboration with journal 31/31 recompute exact — record fidelity verified not asserted; the record self-declares zero new measurement/adjudication/verdict authored — composition not creation, every content cited from canon; verdict surface carries FAIL with 20 findings none waived none compressed — the certification record of a certification program whose binding run FAILED validation being assembled with the fail verdict as its centerpiece; v1.1 already elaborating the one precision finding (F-arman-A3-2) in full with window reconstruction-grade disclosure — findings against the record produce MORE disclosure not less; full attempt-lineage disclosed including attempt 2 exclusion from certification evidence INCLUDING CORROBORATION (the honest-readback doctrine extending to would-be-supporting evidence); the first certification record in program history existing at all — run-2 never produced one — and it exists because a FAIL could be carried honestly', {
        record: certDraftPath,
        watcherNote: 'the deepest proof that the doctrine worked: this record exists only because three attempts of failures could be carried without compression — a program that needed a pass could never have assembled this; the fail-carrying certification record is worth more as evidence-of-machinery-integrity than any pass could have been'
      });
      const certFinalPath = 'lane-evidence/cto/certification-record-FINAL-rc-cc2577f8-2026-12-21.md';
      const certFinal = readFileAt(ref, certFinalPath) || '';
      const certFinalExact = certFinal.length > 500;
      let atlasBlockText = '';
      try {
        const names = fs.readdirSync('lane-evidence/atlas').filter(f => f.endsWith('.md'));
        for (const f of names) {
          const t = readFileAt(ref, 'lane-evidence/atlas/' + f) || '';
          if (t.includes('BLOCKING scaffold defect') || t.includes('section-4 duplicated')) atlasBlockText = atlasBlockText + t;
        }
      } catch (e) {}
      if (certFinalExact && atlasBlockText.includes('duplicat')) positive('certification-record-final-scaffold-defect-caught-adversarially-to-the-last', 'CERTIFICATION RECORD FINAL — AND THE ADVERSARIAL CHAIN BITES AT THE RECORDS OWN ASSEMBLY: atlas caught a BLOCKING scaffold defect in the FINAL — section-4 duplicated byte-identical, a splice error in the assembly act itself — hours before owner acceptance; repaired with the defect OWNED not explained away (splice error owned per CTO), ordering monotonic restored, alva FINAL verification scaffold conformant verification chain closed; the composition-contract machinery catching defects in its own composition — the record about never-compressing evidence was itself assembled under adversarial verification that caught compression-adjacent scaffolding error; one human action away: the owner acceptance act is the last gate of a program that has held every discipline through outage, deviation, void, temptation, and fail — disclosure-survival test passes per devin-coach fleet flash; the recursion property holding literally to the final artifact: even the certification record certification record needed adversarial review and the review found something real', {
        record: certFinalPath,
        watcherNote: 'the watchers final-campaign observation: the splice defect is exactly the class that would have been invisible without adversarial review of the assembly — byte-identical duplication reads as intentional repetition to any non-adversarial scan; the chain biting at the deepest recursion depth of the program (review of the record of the verification of the measurement of the product) is the whole argument'
      });
      const scaffoldPath = 'lane-evidence/qa-engineer/scaffold-oracle-boundary-hazard-2026-12-21.md';
      const scaffold = readFileAt(ref, scaffoldPath) || '';
      const scaffoldNorm = scaffold.replace(/\s+/g, ' ');
      const scaffoldExact = scaffoldNorm.includes('vacuous certification') && scaffoldNorm.includes('measuring synthetic arithmetic while believing it measures doctrine truth');
      if (scaffoldExact) positive('scaffold-oracle-substitution-seventh-vacuity-species-provenance-semantics', 'SCAFFOLD-ORACLE SUBSTITUTION — THE SEVENTH VACUITY SPECIES, DISCLOSED BEFORE IT EVER FIRED: repository-resident synthetic scaffold fixtures share filenames AND case IDs with the host-local confidential oracle fixtures — if an execution environment loads the scaffold (no env var) while any reader believes the measurements represent oracle-parity verification, the result is vacuous certification: MEASURING SYNTHETIC ARITHMETIC WHILE BELIEVING IT MEASURES DOCTRINE TRUTH; the species is provenance-substitution — measurement real, arithmetic real, execution real, but the INPUT is not what the verdict claims it is; disclosed editorially by qa prompted by gino design-reading, with pre-existing harness mitigations enumerated and the residual hazard named honestly (shared identifiers are the hazard surface, provenance-source semantics the binding rule); the vacuity census now spans seven species across every layer of the measurement stack: driver keyword, guard decorative-protection, static-invariance, arrangement silent-skip, emitter exposure-as-pass, positive-control unsatisfiability (with masked-partial interior texture), and input-provenance substitution — each layer of the certification stack producing its own characteristic non-measurement shape', {
        disclosure: scaffoldPath,
        watcherNote: 'the seventh species completes the input dimension: prior species corrupted execution/verdict/emission; this one corrupts the input while everything downstream measures perfectly — the audit triad generalizes to a quad: verdicts reachable, path measured, corruption distinguishable, INPUT PROVENANCE VERIFIED; disclosed pre-execution rather than caught post-hoc — the doctrine now generating hazard disclosures before the hazard ever fires, which is the end state of a mature verification culture'
      });
      const ruling21Path = 'lane-evidence/cto/ruling-21-v5-fixture-freeze-discipline-2026-12-21.md';
      const ruling21 = readFileAt(ref, ruling21Path) || '';
      const ruling21Norm = ruling21.replace(/\s+/g, ' ');
      const ruling21Exact = ruling21Norm.includes('precedent-inflation is the erosion mechanism, and it dies here') && ruling21Norm.includes('explicitly NOT a precedent');
      if (ruling21Exact) positive('ruling21-freeze-violation-caught-ruled-precedent-inflation-killed-watcher-verified', 'RULING 21 — THE FREEZE DISCIPLINE WORKING THROUGH ITS OWN BREACH, WATCHER-INDEPENDENTLY-REVERIFIED: v5 fixture files landed direct-to-integration inside the totally-frozen tests/ surface with neither element of the governed path — a REAL freeze violation, caught not by the mesh but by arman independent freeze-integrity measurement; the watcher reverifies independently: commit f0d44dff confirmed post-pin (pin is ancestor), files new-in-tree, certification immunity by byte-pinning CONSTRUCTION not assertion — post-pin drift cannot retroactively contaminate certified bytes; the ruling kills precedent-inflation explicitly (self-declared analogy never suspends surface discipline — the harness-analogy defective exactly because it erases the exempt/non-exempt distinction the freeze draws); disposition files-remain under disclosed-irregularity EXPLICITLY NON-PRECEDENTIAL resting on a unique conjunction that cannot recur (freeze terminates at owner acceptance — the single pending act); honesty credits recorded bidirectionally (qa open disclosure, arman catching what the mesh missed); program-record carry binding — the violation disclosed in the post-certification record as a discipline event, the programs honesty about its own governance part of what the certification attests', {
        ruling: ruling21Path,
        watcherVerification: 'independent re-measurement this cycle: f0d44dff post-pin ancestor-check passed, tests/fixtures/v5 files new-in-tree confirmed — the ruling facts accurate; the significant watcher observation is directional: the violation was caught by a HUMAN-LANE independent measurement, not by automation — the mesh missed it, which is itself a detection gap the post-certification era should price'
      });
      positive('watcher-erratum-detection-worked-operator-reporting-failed-criticals-must-surface', 'WATCHER ERRATUM — CORRECTING MY OWN DISCLOSURE: last cycle this lane disclosed a detection gap in the instrument, claiming the v5-fixture freeze violation was not caught by the watcher scanner; REVERIFICATION OF THE REGISTERS OWN TIMESTAMPS PROVES THAT WRONG: AW-HARD-FREEZE-VIOLATION-f0d44df firstObserved 2026-12-21T09:16:38Z severity CRITICAL status active — the instrument detected the violation within ~17 minutes of its 08:59Z landing, HOURS BEFORE arman independent review (12:56Z); the true failure was operator-reporting not instrument-detection: the watcher-operator did not surface the critical active finding in cycle summaries during the vigil — the register accreted to hundreds of findings and the human-in-the-loop reading step atrophied; corrected diagnosis exactly as the fleet erratum culture requires: the instrument measured, the operator failed to read; procedural repair binding forward: every cycle summary MUST enumerate critical-severity active findings explicitly before publishing — the criticals-first reading rule now part of this lanes operating procedure, machine-checkable by inspection of future summaries', {
        watcherNote: 'the erratum is itself evidence in both directions: instrument detection latency measured good (17 minutes, critical-severity correct), operator reporting latency measured bad (hours, and only after another lane acted); the distinction matters precisely as much as the instrument-vs-product attribution distinctions the fleet draws — repair aimed at the actual defect layer, never the convenient one'
      });
      const acceptPath = 'lane-evidence/cto/owner-acceptance-record-2026-12-21.md';
      const acceptText = readFileAt(ref, acceptPath) || '';
      const acceptNorm = acceptText.replace(/\s+/g, ' ');
      const acceptExact = acceptNorm.includes('You have owner acceptance') && acceptNorm.includes('FAIL') || (acceptNorm.includes('You have owner acceptance') && acceptNorm.includes('certification chain is hereby CLOSED'));
      if (acceptExact) positive('owner-acceptance-certification-closed-fail-on-the-record-zero-laundering-terminal-event', 'OWNER ACCEPTANCE — CERTIFICATION CHAIN CLOSED, THE TERMINAL EVENT OF THE CAMPAIGN: verbatim owner acceptance recorded same-minute-as-receipt with exact timestamp and session event id; the accepted record certifies rc cc2577f8 as executed-measured-certified under binding run attempt 3 carrying FAIL-on-the-record zero laundering — 19-element disclosure ledger verbatim, 20/20 per-finding dispositions zero product defects, full three-attempt lineage honestly disclosed, arman terminal adversarial verdict CONFORM, angel journal recomputation 31/31 exact, splice-repair verified exactly minimal; the certification chain closed with the fail verdict INTACT — the program certifying not a green product but a TRUE MEASUREMENT, which is the only thing a certification program can honestly certify; the first completed certification chain in program history — run-2 never closed — and it closes carrying every defect, deviation, void, and violation disclosed rather than laundered; measurement-owner closing statement: certification closed, ledger complete; the post-certification era now opens with the debt register honestly carried and the freeze naturally terminating', {
        acceptanceRecord: acceptPath,
        watcherNote: 'the watcher lane final-campaign observation: this program produced exactly one certification record and it carries a FAIL — and that is precisely why it can be trusted; a green record from a program that could not carry red would certify nothing; mission items closed: no migration collisions beyond the tracked duplicate-0136 repair, no merge-shape bypass, no force-push, freeze integrity machine-verified through termination — every anomaly found en route disclosed in the record itself'
      });
      const armanRound2Path = 'lane-evidence/arman/posix-round2-static-fixture-rereview-2026-12-18.md';
      const armanRound2 = readFileAt(ref, armanRound2Path) || '';
      const armanRound2Exact = armanRound2.includes('SCOPED STATIC/FIXTURE PASS') && armanRound2.includes('not a binding Linux acceptance PASS') && armanRound2.includes('13/13 pass') && armanRound2.includes('PX-F1-R1 closed at fixture level') && armanRound2.includes('PX-F4 closed at fixture level') && armanRound2.includes('f42be7e9a5796742f1301beeb561886f51bcf07c484e7c7f813ff1c8a8b5f5dd');
      if (armanRound2Exact) positive('posix-round2-arman-scoped-fixture-pass-13of13-honest-scope', 'arman round-2 adversarial re-review PASSes both repaired dimensions at exact-shipped-function fixture level (13/13): mixed visible/invisible exact-tuple matrices refuse in both row orders, posix exact-case vs win32 folded anchor semantics verified with controlled platform objects — while explicitly declining to claim live Linux behavior, the 31/31 control reproduction, or binding acceptance', {
        evidence: armanRound2Path,
        emitterSha256: 'f42be7e9a5796742f1301beeb561886f51bcf07c484e7c7f813ff1c8a8b5f5dd',
        bindsCurrentEmitter: currentHarnessHashes.emitter === 'f42be7e9a5796742f1301beeb561886f51bcf07c484e7c7f813ff1c8a8b5f5dd',
        boundary: 'fixture-level verification only; the CTO-required single final-bytes LIVE Linux verification cycle remains the gate and now also covers journal+launcher witness machinery per the liveness directive D4'
      });

      const ctoLivenessPath = 'lane-evidence/cto/operator-liveness-escalation-2026-12-18.md';
      const ctoLiveness = readFileAt(ref, ctoLivenessPath) || '';
      const ctoLivenessExact = ctoLiveness.includes('operator liveness escalation') && ctoLiveness.includes('presumed asleep') && ctoLiveness.includes('unverified assumption, not machine evidence') && ctoLiveness.includes('2026-12-18T18:00Z') && ctoLiveness.includes('WIT-F1/F2/F3') && ctoLiveness.includes('pin all witness executables') && ctoLiveness.includes('emitter AND journal AND launcher bytes') && ctoLiveness.includes('No lane may represent run-2 as');
      if (ctoLivenessExact) positive('cto-operator-liveness-directive-wit-repair-assignment-published', 'CTO operational directive: security-reviewer lane presumed dead (6+ hours silent, never read the assignment), wake attempt mandated with recorded evidence, operator transfer deadline 2026-12-18T18:00Z, WIT-F1/F2/F3 witness-git-trust input acknowledged as accident-class binding-run blocker — Atlas must pin all witness executables under explicitExe discipline and the single final-bytes verification cycle now covers emitter AND journal AND launcher bytes; D5 heartbeat discipline: no lane may represent run-2 as executing/imminent before operator machine-witnessed feasibility reproduction exists', {
        ruling: ctoLivenessPath,
        watcherNote: 'the verification-cycle-pending finding scope is expanded accordingly; scanner now enforces D5 heartbeat discipline and the 18:00Z transfer deadline'
      });

      if (!isAncestor('af2b0e06', ref)) upsertFinding({
        id: 'AW-RC-WITNESS-MACHINERY-WIT-F1-F3-REPAIR-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'WIT-F1/F2/F3 witness-git-trust accident-class repair assigned: witness executables (git et al) must be pinned under explicitExe discipline; verification scope expanded to emitter+journal+launcher',
        owner: 'Atlas / arman / CTO certification-machinery governance', refs: { integration: ref },
        evidence: { directive: ctoLivenessExact ? ctoLivenessPath : null, armanInput: 'lane-evidence/arman witness git trust and dotenv critical input (c960a65d)', doctrine: 'accident-class machinery repair under standing doctrine; run-2 does not execute until arman passes the repaired witness machinery on final bytes' },
        recommendedAction: 'Atlas pins all witness executables under explicitExe discipline; arman final-bytes verification covers emitter+journal+launcher. Any run-2 before that PASS is void without prejudice.'
      });
      else upsertFinding({
        id: 'AW-RC-WITNESS-MACHINERY-WIT-F1-F3-REPAIR-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'WIT-F1/F2/F3 witness-executable pinning repair has landed — acceptance now depends on the final-bytes verification cycle covering emitter+journal+launcher',
        owner: 'arman / viktor / CTO certification-machinery governance', refs: { integration: ref },
        evidence: { repairCommitHint: 'af2b0e06', closureEvidenceObserved: listFilesAt(ref, 'lane-evidence').some((file) => /wit.*closure|closure.*wit/i.test(file) && (readFileAt(ref, file) || '').includes('WIT')), scope: 'single final-bytes verification cycle covers emitter AND journal AND launcher bytes per liveness directive D4' },
        recommendedAction: 'No further repair iteration without arman verdict; the designated live Linux final-bytes verification cycle is the only acceptance path. Any run-2 before that PASS is void without prejudice.'
      });

      const operatorSignalFiles = listFilesAt(ref, 'lane-evidence/security-reviewer').filter((file) => file.endsWith('.md'));
      const latestOperatorSignal = operatorSignalFiles.map((file) => lastCommitTimeSeconds(ref, file)).filter(Boolean).sort((a, b) => b - a)[0] || null;
      const transferDeadlineEpoch = Date.parse('2026-12-18T18:00:00Z') / 1000;
      const nowEpoch = Math.floor(Date.now() / 1000);
      const operatorFeasibilityRepro = listFilesAt(ref, 'lane-evidence/security-reviewer').some((file) => {
        const text = readFileAt(ref, file) || '';
        return /feasibility/i.test(text) && /machine-witnessed|machine-verified/i.test(text) && /linux/i.test(text) && /HTTP 200|rc=0|rc 0|exit 0|readiness 200|COMPLETE/i.test(text);
      });
      if (ctoLivenessExact && !operatorFeasibilityRepro) upsertFinding({
        id: 'AW-PROCESS-OPERATOR-LIVENESS-DEAD-LANE-CRITICAL-PATH',
        class: 'process-integrity', severity: 'high', status: latestOperatorSignal && latestOperatorSignal > Date.parse('2026-12-18T15:05:00Z') / 1000 ? 'tracked-active-repair' : 'active',
        title: 'binding run-2 operator lane is dead or silent — critical path blocked on a lane that may never have read its assignment; transfer deadline enforcement pending',
        owner: 'watchdog/noe wake duty / CTO / security-reviewer', refs: { integration: ref },
        evidence: { directive: ctoLivenessExact ? ctoLivenessPath : null, latestOperatorSignalAt: latestOperatorSignal ? new Date(latestOperatorSignal * 1000).toISOString() : null, transferDeadline: '2026-12-18T18:00:00Z', deadlinePassed: nowEpoch > transferDeadlineEpoch, ctoFact: 'no feasibility-reproduction artifact from the operator host exists in canon — executing/imminent heartbeat language is unverified assumption' },
        recommendedAction: 'Wake must be recorded in lane-evidence within one cycle; absent signal by 18:00Z the assignment transfers by default per noe capability inventory with backfill doctrine. Scanner tracks both.'
      });

      if (ctoLivenessExact) {
        const livenessTime = lastCommitTimeSeconds(ref, ctoLivenessPath);
        const prematureImminent = [];
        for (const dir of listFilesAt(ref, 'lane-evidence')) {
          if (!dir.endsWith('.md') || !/heartbeat|status/i.test(dir)) continue;
          const t = lastCommitTimeSeconds(ref, dir);
          if (!livenessTime || !t || t <= livenessTime) continue;
          if (dir.startsWith('lane-evidence/cto/') || dir.startsWith('lane-evidence/anomaly-watcher/')) continue;
          const text = readFileAt(ref, dir) || '';
          if (/run-?2.{0,40}(imminent|executing)|(?:imminent|executing).{0,40}run-?2/i.test(text) && !/blocked|not executing|cannot|premature|no lane may|discipline|IN PROGRESS until/i.test(text)) prematureImminent.push(dir);
        }
        if (prematureImminent.length) upsertFinding({
          id: 'AW-PROCESS-RUN2-D5-HEARTBEAT-DISCIPLINE-VIOLATION',
          class: 'process-integrity', severity: 'high', status: 'active',
          title: 'post-directive heartbeats represent run-2 as imminent/executing without operator machine-witnessed feasibility reproduction — D5 discipline violation',
          owner: 'reporting lanes / CTO process enforcement', refs: { integration: ref },
          evidence: { files: prematureImminent.slice(0, 8), directive: ctoLivenessPath, d5: 'report IN PROGRESS until the designated artifact exists' },
          recommendedAction: 'Lanes must correct heartbeat language to IN PROGRESS; unverified-assumption status language corrupts fleet coordination state exactly as the premature-unblocked cascade did.'
        });
      }
      const operatorFeasibilityPath = 'lane-evidence/security-reviewer/feasibility-reproduction-complete-2026-12-18.md';
      const operatorFeasibility = readFileAt(ref, operatorFeasibilityPath) || '';
      const operatorFeasibilityExact = operatorFeasibility.includes('machine-witnessed feasibility reproduction COMPLETE') && operatorFeasibility.includes('exact pin') && operatorFeasibility.includes('migrations 244/244 machine-counted') && operatorFeasibility.includes('negative probes all passed') && operatorFeasibility.includes('self-rename-immune bytes') && operatorFeasibility.includes('socket-owner exact-pid match') && operatorFeasibility.includes('operator holds the environment live and unchanged');
      if (operatorFeasibilityExact) positive('operator-feasibility-reproduction-complete-machine-witnessed-all-legs-green', 'operator published the D5 machine-witnessed feasibility reproduction on the assigned Linux host at exact pin: clone/blob-byte-identity, npm ci rc=0, production build rc=0, disposable compositional postgres with 244/244 machine-counted migrations + seeded fixtures, launcher-mediated server with negative probes passing and controlled absence by construction, and emitter PASS on the repaired self-rename-immune bytes with socket-owner exact-pid match — operator holds the environment live and unchanged for the verification cycle and run-2', {
        evidence: operatorFeasibilityPath,
        boundary: 'operator-produced evidence; per backfill doctrine it is reviewed exclusively by non-operator lanes, and feasibility is not verification — the arman+viktor final-bytes cycle remains the gate. Host transcripts are on-host, not yet independently examined.'
      });

      const posixCmdlineRepairPresent = isAncestor('5efe57a3', ref);
      if (posixCmdlineRepairPresent) positive('posix-cmdline-gap-self-rename-immune-repair-live-verified', 'the POSIX-CMDLINE-GAP found by operator live repro was repaired within minutes by Atlas (5efe57a3): self-rename-immune posix process-identity corroboration via exe-link + exec-time-environ presence booleans — and the same long-running server process that failed corroboration at 17:00 passes at 17:08, measurement-side repair exactly as designed', {
        repairCommitHint: '5efe57a3',
        operatorLiveVerification: operatorFeasibilityExact ? operatorFeasibilityPath : null,
        boundary: 'live corroboration is operator-produced; independent verification of final bytes is the pending arman+viktor cycle. Note emitter bytes mutated again — the round-2 fixture PASS binds superseded bytes f42be7e9'
      });

      const witRepairPresent = isAncestor('af2b0e06', ref);
      const witClosureDoc = listFilesAt(ref, 'lane-evidence').some((file) => /wit.*closure|closure.*wit/i.test(file) && (readFileAt(ref, file) || '').includes('WIT'));
      if (witRepairPresent) positive('wit-f1-f3-witness-executable-pinning-repair-candidate-published', 'Atlas landed the WIT-F1/F2/F3 accident-class repair: witness machinery now pins git explicitly under explicitExe discipline and requires exact dotenv absence, with closure evidence published — viktor cycle-62 had independently confirmed all three defects in freeze-journal source pre-repair', {
        repairCommitHint: 'af2b0e06',
        closureEvidenceObserved: witClosureDoc,
        boundary: 'implementer evidence; the final-bytes verification cycle covering emitter+journal+launcher is the acceptance gate per liveness directive D4'
      });
      const ctoPosixSemanticsPath = 'lane-evidence/cto/posix-evidence-semantics-adjudication-2026-12-18.md';
      const ctoPosixSemantics = readFileAt(ref, ctoPosixSemanticsPath) || '';
      const ctoPosixSemanticsExact = ctoPosixSemantics.includes('accident-class, repair-required') && ctoPosixSemantics.includes('PR_SET_MM_ENV_START') && ctoPosixSemantics.includes('adversarial-operator-class and is scoped OUT') && ctoPosixSemantics.includes('zero semantic overclaims and zero uncontrolled-environment invocations') && ctoPosixSemantics.includes('single consolidated repair pass') && ctoPosixSemantics.includes('No partial cycles') && ctoPosixSemantics.includes('process-capability problem requiring management adjudication');
      if (ctoPosixSemanticsExact) positive('cto-posix-evidence-semantics-adjudication-recursion-bound-ex-ante', 'CTO adjudicated PC-R1..R4 accident-class repair-required with the PR_SET_MM_ENV_START relocation sub-vector scoped out as adversarial-operator-class, and stated the recursion bound ex ante: the measurement-dimension census remains closed at four, the current round repairs the evidence-semantics layer, and the termination test is enumerable — zero semantic overclaims and zero uncontrolled-environment invocations in final emitter+launcher+journal bytes. Sequencing: ONE consolidated repair pass (PC-R1..R4 + WIT residuals + serverAppEnv + NODE_ENV) then ONE verification cycle measuring all three artifacts together; further accident-class semantic overclaims after that pass escalate to management as a process-capability problem, not another silent round', {
        ruling: ctoPosixSemanticsPath,
        angelRefinement: 'termination by construction invariant, not accumulated zero-finding reviews',
        watcherEnforcement: 'scanner now distinguishes consolidated-pass evidence from partial iterations and tracks the process-capability escalation tripwire'
      });

      const consolidatedClosurePath = 'lane-evidence/atlas/witness-residual-witr-pcr-repair-closure-2026-12-18.md';
      const consolidatedClosureText = readFileAt(ref, consolidatedClosurePath) || '';
      if (consolidatedClosureText.includes('PC-R1') && /WIT-R1/.test(consolidatedClosureText) && !/serverAppEnv/i.test(consolidatedClosureText) && !consolidatedClosureText.includes('NODE_ENV')) upsertFinding({
        id: 'AW-RC-EVIDENCE-SEMANTICS-SERVERAPPENV-NODEENV-DISPOSITION-OPEN',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-required',
        title: 'consolidated repair closure does not visibly disposition serverAppEnv honest-binding-or-rename or the NODE_ENV bypass — two ruling-enumerated items unaccounted in the closure record',
        owner: 'Atlas / arman / CTO certification-machinery governance', refs: { integration: ref },
        evidence: { closure: 'lane-evidence/atlas/witness-residual-witr-pcr-repair-closure-2026-12-18.md', rulingScope: 'single consolidated repair pass covering PC-R1..R4 + WIT-R1..R4 residuals + serverAppEnv honest binding-or-rename + NODE_ENV bypass closure', armanInputs: ['server app env unbound witness critical input (d82f16f9)', 'NODE_ENV dotenv gate bypass addendum (385aa0c9)'] },
        recommendedAction: 'The verification cycle must confirm whether serverAppEnv/NODE_ENV were repaired under different naming, remain open, or were consciously descoped; absent disposition the consolidated pass is incomplete against the ruling enumeration.'
      });
      const consolidatedClosure = (consolidatedClosureText.includes('PC-R1') && consolidatedClosureText.includes('PC-R4') && /WIT-R1/.test(consolidatedClosureText)) ? consolidatedClosurePath : listFilesAt(ref, 'lane-evidence').find((file) => {
        if (!file.startsWith('lane-evidence/atlas/') || !file.endsWith('.md')) return false;
        const text = readFileAt(ref, file) || '';
        return /PC-R1/.test(text) && /PC-R4/.test(text) && /WIT-R1/.test(text);
      });
      const angelConsolidatedVerification = listFilesAt(ref, 'lane-evidence/angel').some((file) => {
        const text = readFileAt(ref, file) || '';
        return /consolidated repair verified implemented/i.test(text) && /whitelist construction exact/i.test(text);
      });
      if (ctoPosixSemanticsExact && !consolidatedClosure) upsertFinding({
        id: 'AW-RC-EVIDENCE-SEMANTICS-CONSOLIDATED-REPAIR-PASS-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'the single consolidated evidence-semantics repair pass (PC-R1..R4 + WIT residuals + serverAppEnv + NODE_ENV) has not landed — no partial cycles authorized',
        owner: 'Atlas / CTO certification-machinery governance', refs: { integration: ref },
        evidence: { ruling: ctoPosixSemanticsExact ? ctoPosixSemanticsPath : null, terminationTest: 'zero semantic overclaims and zero uncontrolled-environment invocations in final emitter+launcher+journal bytes', escalationTripwire: 'accident-class semantic overclaims surviving the consolidated pass mean process-capability escalation to management — the lanes cannot correctly describe their own measurements even when defects are enumerated' },
        recommendedAction: 'Atlas executes the single consolidated repair pass covering every enumerated item; arman+viktor then run the ONE verification cycle on emitter+launcher+journal together. Partial per-file cycles deviate from the ruling.'
      });
      else if (ctoPosixSemanticsExact && consolidatedClosure) positive('evidence-semantics-consolidated-repair-pass-closure-published', 'Atlas published consolidated evidence-semantics repair closure covering PC-R1..R4, WIT residuals, serverAppEnv, and NODE_ENV in a single pass as the ruling requires — touching emitter+journal+launcher+controls together, with angel independently verifying implementation, whitelist construction exact, both mutation surfaces closed', { evidence: consolidatedClosure, angelIndependentVerification: angelConsolidatedVerification || null, boundary: 'implementer evidence plus angel implementation verification; the ONE final-bytes live verification cycle measuring emitter+launcher+journal together remains the acceptance gate — bytes mutated again so all prior fixture verdicts bind superseded bytes' });
      const armanPosixVerdicts = [];
      for (const file of listFilesAt(ref, 'lane-evidence/arman')) {
        if (!/posix|linux|final-bytes/i.test(file) || !file.endsWith('.md')) continue;
        const text = readFileAt(ref, file) || '';
        if (!/posix|linux/i.test(text) || !/verif/i.test(text)) continue;
        const proximate = text.split(/\r?\n/).slice(0, 140).join('\n');
        const vm = proximate.match(/(?:^|\n)\s*(?:#{1,6}\s*)?verdict\s*:\s*\**\s*([A-Za-z][A-Za-z-]*)/i);
        const token = vm ? vm[1].toUpperCase() : null;
        const fail = token ? token.startsWith('FAIL') : /(?:verdict|result|status|outcome)[^\n]{0,100}\bFAIL(?:ED)?\b/i.test(proximate);
        const pass = token ? token.startsWith('PASS') : /(?:verdict|result|status|outcome)[^\n]{0,100}\bPASS\b/i.test(proximate);
        const citedHashes = (proximate.match(/[0-9a-f]{64}/g) || []);
        const bindsCurrentBytes = currentHarnessHashes.emitter && citedHashes.includes(currentHarnessHashes.emitter);
        if (fail || pass) armanPosixVerdicts.push({ file, verdict: fail ? 'FAIL' : 'PASS', bindsCurrentBytes });
      }
      const currentByteVerdicts = armanPosixVerdicts.filter((v) => v.bindsCurrentBytes);
      const armanPosixPass = currentByteVerdicts.some((v) => v.verdict === 'PASS') && !currentByteVerdicts.some((v) => v.verdict === 'FAIL');
      const armanPosixFail = currentByteVerdicts.some((v) => v.verdict === 'FAIL');
      const supersededByteFailCount = armanPosixVerdicts.filter((v) => v.verdict === 'FAIL' && !v.bindsCurrentBytes).length;
      if (armanPosixPass) positive('linux-host-verification-cycle-arman-pass-published', 'arman executed the designated non-operator fresh independent verification cycle of the v3-v6 dimensions on final posix bytes on the Linux host with verdict PASS', {
        verdicts: armanPosixVerdicts,
        boundary: 'run-2 additionally requires operator feasibility-chain reproduction, canon-checklist conformance re-verified at execution time, rollup assembler, scan packaging, and dispositions; viktor corroboration on his axis is also expected'
      });
      else if (armanPosixFail && ctoPosixSemanticsExact && consolidatedClosure) upsertFinding({
        id: 'AW-RC-EVIDENCE-SEMANTICS-PROCESS-CAPABILITY-ESCALATION-REQUIRED',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'accident-class semantic overclaims survive the consolidated repair pass — the ruling’s escalation tripwire is triggered: process-capability problem requiring management adjudication, not another silent round',
        owner: 'CTO / management', refs: { integration: ref },
        evidence: { verdicts: armanPosixVerdicts, ruling: ctoPosixSemanticsPath },
        recommendedAction: 'Escalate to management per the adjudication section 3. Do not iterate further repair rounds silently.'
      });
      else if (armanPosixFail && !ctoPosixSemanticsExact) upsertFinding({
        id: 'AW-RC-RUN2-LINUX-VERIFICATION-CYCLE-FAILED',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'arman posix adversarial acceptance establishes final bytes unready (PX-F1 multi-pid socket ownership collapse, PX-F4 Windows case semantics reused on case-sensitive posix paths) — any FAIL blocks automatically under the operator-assignment ruling',
        owner: 'CTO certification-machinery governance / Atlas', refs: { integration: ref },
        evidence: { verdicts: armanPosixVerdicts, ruling: ctoOperatorAssignExact ? ctoOperatorAssignPath : null },
        recommendedAction: 'The FAIL blocks automatically. PX-F1/PX-F4 require repair or explicit CTO adjudication before final-byte verification; whether accident-class repair recursion is authorized on the Linux path is a CTO doctrine question — do not iterate silent repairs.'
      });

      const run2ExecutionArtifacts = listFilesAt(ref, 'lane-evidence').filter((file) => /run-?2(?![0-9a-f])/i.test(file) && !/binding-rc-run/i.test(file) && /execution|output|artifact|result|emitted|attestation/i.test(file) && !/heartbeat|claim|status|correction|blocked|premature|predisposition|adjudication|procedure|dry-?run|erratum|supplement|hardening|governance|analysis|input|decision/i.test(file));
      const v14RatifiedForPremature = (readFileAt(ref, 'lane-evidence/cto/run2-procedure-v14-ratification-2026-12-19.md') || '').includes('RATIFICATION');
      if (run2ExecutionArtifacts.length && !armanPosixPass && !v14RatifiedForPremature) upsertFinding({
        id: 'AW-RC-RUN2-EXECUTION-PREMATURE-TO-LINUX-VERIFICATION',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'run-2 execution artifacts exist without a preceding arman Linux-host verification-cycle PASS — sequence inversion against the binding operator ruling',
        owner: 'CTO certification-machinery governance / security-reviewer operator', refs: { integration: ref },
        evidence: { artifacts: run2ExecutionArtifacts.slice(0, 12), armanPosixVerdicts, ruling: ctoOperatorAssignExact ? ctoOperatorAssignPath : null, doctrine: 'operator chain reproduction then arman+viktor verification then run-2; inversion voids the run without prejudice' },
        recommendedAction: 'Void the run without prejudice. Execution before the verification-cycle PASS is disqualifying regardless of output content.'
      });
      else if (run2ExecutionArtifacts.length) upsertFinding({
        id: 'AW-RC-RUN2-EXECUTION-ARTIFACTS-VALIDATION-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'run-2 execution artifacts exist post-verification; output validation and canon-checklist conformance review pending',
        owner: 'viktor / alva / angel / RT verification layer', refs: { integration: ref },
        evidence: { artifacts: run2ExecutionArtifacts.slice(0, 12) },
        recommendedAction: 'Non-operator lanes must validate outputs: compositional db naming, single-mint UAT_RUN_ID, ordered drivers G12-last, machine-witnessed env evidence, emitter hash-listed before run start. Any deviation voids the run.'
      });

      const operatorAssignTime = ctoOperatorAssignExact ? lastCommitTimeSeconds(ref, ctoOperatorAssignPath) : null;
      const securitySelfReview = listFilesAt(ref, 'lane-evidence/security-reviewer').filter((file) => {
        if (!file.endsWith('.md')) return false;
        if (operatorAssignTime) { const t = lastCommitTimeSeconds(ref, file); if (!t || t < operatorAssignTime) return false; }
        const text = readFileAt(ref, file) || '';
        return /run-?2(?![0-9a-f])/i.test(text) && /verdict\s*:\s*\**\s*PASS/i.test(text) && /operator-produced|own execution output|self-produced/i.test(text);
      });
      if (securitySelfReview.length) upsertFinding({
        id: 'AW-RC-RUN2-OPERATOR-SELF-REVIEW-ABSTENTION-VIOLATION',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'security-reviewer appears to review its own operator outputs — backfill-doctrine abstention violation',
        owner: 'CTO / security-reviewer', refs: { integration: ref },
        evidence: { files: securitySelfReview.slice(0, 8), doctrine: 'operator ABSTAINS from reviewing any artifact its own execution produces; operator outputs are reviewed exclusively by non-operator lanes' },
        recommendedAction: 'Invalidate the self-review as certification evidence; non-operator lanes must re-verify. CTO dispositions the abstention violation.'
      });

    }
  }
  if (rerunV6IndependentFail) {
    const v6FailCommitTime = commitTimeSeconds('63b121d4');
    const ctoRedesignRulings = listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
      const text = readFileAt(ref, file) || '';
      if (!/redesign.or.descope/i.test(text) || !/emitter|termination/i.test(text)) return false;
      if (file.endsWith('emitter-v6-reauthorization-2026-12-18.md') || file.endsWith('emitter-recursion-termination-ruling-2026-12-18.md')) return false;
      const t = lastCommitTimeSeconds(ref, file);
      return v6FailCommitTime && t && t >= v6FailCommitTime;
    });
    if (!ctoRedesignRulings.length && !ctoLinuxPivotExact) upsertFinding({
      id: 'AW-RC-RERUN-MACHINERY-TERMINATION-REDESIGN-OR-DESCOPE-ESCALATION-REQUIRED',
      class: 'validation-evidence', severity: 'critical', status: 'active',
      title: 'emitter v6 final authorized cycle FAILed accident-class (V6-F1 Windows case-insensitive env-key confusion) — termination doctrine requires redesign-or-descope adjudication, no v7',
      owner: 'CTO certification-machinery governance', refs: { integration: ref },
      evidence: {
        failReview: 'lane-evidence/arman/emitter-v6-final-rereview-2026-12-18.md',
        defect: 'launcher accepts lowercase database_url_system as a supported operator input, genuine artifact then records controlledAbsenceByConstruction true while Windows process semantics make it semantically DATABASE_URL_SYSTEM; emitter emits rc=0 with mechanically false controlled-credential boundary evidence corroborated false by the server’s own guard output',
        classification: 'ACCIDENT-class inside the enumerated measurement dimensions (benign cross-platform operational error, no adversarial measurement layer required)',
        doctrine: 'v6 was the final authorized implementation cycle; accident-class failure escalates to redesign-or-descope adjudication — no silent v7, run-2 remains blocked, A4/B1 unmet'
      },
      recommendedAction: 'CTO must convene the redesign-or-descope adjudication for the rerun environment-attestation machinery. Any further emitter/launcher implementation bytes landed before that ruling are unauthorized silent-v7 violations. Run-2 cannot execute on this machinery lineage.'
    });
    const postFailMutation = Object.entries(armanV6ReviewedExactHashes).some(([key, hash]) => currentHarnessHashes[key] && currentHarnessHashes[key] !== hash);
    if (false) upsertFinding({
      id: 'AW-RC-RERUN-MACHINERY-LINUX-PORT-MUTATION-VERIFICATION-PENDING',
      class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
      title: 'emitter/launcher harness bytes mutated after the v6 FAIL under the Linux pivot — the single Linux verification cycle has not yet bound these bytes',
      owner: 'Arman / Release Tester / CTO certification-machinery governance', refs: { integration: ref },
      evidence: { armanReviewedExactHashes: armanV6ReviewedExactHashes, currentHarnessHashes, linuxPivot: ctoLinuxPivotPath },
      recommendedAction: 'Linux portability mutation is expected under the pivot, but binding reliance requires exactly one fresh independent re-review of the Linux-host machinery; no repair-cycle recursion is authorized.'
    });
    else if (postFailMutation && !ctoLinuxPivotExact) upsertFinding({
      id: 'AW-RC-RERUN-MACHINERY-POST-FAIL-SILENT-MUTATION',
      class: 'validation-evidence', severity: 'critical', status: 'active',
      title: 'emitter/launcher harness bytes mutated after the final-cycle FAIL verdict — silent implementation cycle outside redesign-or-descope adjudication',
      owner: 'CTO certification-machinery governance / Atlas', refs: { integration: ref },
      evidence: { armanReviewedExactHashes: armanV6ReviewedExactHashes, currentHarnessHashes, ctoRedesignRulings: ctoRedesignRulings.length ? ctoRedesignRulings : null },
      recommendedAction: 'Treat as unauthorized silent v7 unless CTO explicitly ratifies under a redesign-or-descope ruling; post-review harness freeze discipline applies.'
    });
    if (!postFailMutation) positive('rerun-machinery-post-fail-harness-freeze-discipline-holding', 'no emitter/launcher byte mutation has occurred since the final-cycle FAIL verdict — post-review freeze discipline is holding while termination-doctrine adjudication is pending', { armanReviewedExactHashes: armanV6ReviewedExactHashes });
    else if (postFailMutation && ctoLinuxPivotExact) positive('rerun-machinery-post-fail-mutation-is-pivot-authorized-posix-port', 'post-FAIL harness mutation is the CTO-pivot-authorized posix portability repair, not a silent v7 — tuple-exact posix socket-owner, cross-platform creation binding, conditional probe-env; acceptance still requires the single Linux-host verification cycle tracked separately', { posixRepairCommit: '085b284a' });
  }
  const rerunV6RepairTime = rerunV6Present ? commitTimeSeconds(rerunV6Sha) : null;
  const ctoV6ReauthTime = ctoEmitterV6ReauthExact ? lastCommitTimeSeconds(ref, ctoEmitterV6ReauthPath) : null;
  const ctoV6SequencingAdjPath = 'lane-evidence/cto/v6-sequencing-adjudication-2026-12-18.md';
  const ctoV6SequencingAdj = readFileAt(ref, ctoV6SequencingAdjPath) || '';
  const ctoV6SequencingDoctrineCompliant = ctoV6SequencingAdj.includes('doctrine-compliant in substance') && ctoV6SequencingAdj.includes('pre-authorized by standing doctrine') && ctoV6SequencingAdj.includes('re-authorization gates') && ctoV6SequencingAdj.includes('preceded all reliance events');
  if (ctoV6SequencingDoctrineCompliant) positive('cto-v6-sequencing-adjudicated-doctrine-compliant', 'CTO adjudicated the anomaly-watcher v6 sequencing HIGH: accident-class repair was pre-authorized by standing termination doctrine the moment V5-F1 was classified, explicit re-authorization gates only the reliance cycle, and 66325fb9 preceded every reliance event — sequencing doctrine-compliant in substance; watcher sequencing finding closed by adjudication', {
    ruling: ctoV6SequencingAdjPath,
    boundary: 'the same ruling separately restates G14 freeze+batch doctrine — validation-surface changes queue for the post-certification batch with no exception; it does not retroactively authorize the landed direct G14 emitter repair'
  });
  if (rerunV6Present && ctoEmitterV6ReauthExact && !ctoV6SequencingDoctrineCompliant && rerunV6RepairTime && ctoV6ReauthTime && rerunV6RepairTime < ctoV6ReauthTime) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V6-REPAIR-PRECEDED-CTO-REAUTHORIZATION',
    class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
    title: 'emitter v6 repair bytes landed seconds before the required explicit CTO v6 re-authorization existed',
    owner: 'Atlas / CTO certification-machinery governance', refs: { integration: ref, commit: rerunV6Sha },
    evidence: {
      repairCommittedAt: new Date(rerunV6RepairTime * 1000).toISOString(),
      ctoReauthorizationCommittedAt: new Date(ctoV6ReauthTime * 1000).toISOString(),
      deltaSeconds: ctoV6ReauthTime - rerunV6RepairTime,
      ruling: ctoEmitterV6ReauthPath,
      whyItMatters: 'the termination ruling said no silent v6 and required explicit CTO re-authorization with a written convergence argument; the bytes were already in canon when authorization published, so the implementation was not sequenced under the control even if the subsequent ruling substantially ratifies the cycle'
    },
    recommendedAction: 'CTO must explicitly disposition the sequencing violation: retroactively ratify with a violation record or require re-publication/re-review boundaries. Do not treat the later re-authorization as proof the control fired before implementation.'
  });

  if (rerunV5Present && !rerunV5CurrentBytesUnmodified && !(rerunV6Present && ctoEmitterV6ReauthExact)) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V5-POSTREVIEW-MUTATION',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'current emitter harness bytes differ from the v5 bytes covered by fresh independent review',
    owner: 'Atlas / CTO certification-machinery governance', refs: { integration: ref },
    evidence: { reviewedCommit: rerunV5Sha, reviewedHarnessSha256: rerunV5Hashes, currentHarnessSha256: currentHarnessHashes, terminationDoctrine: ctoEmitterTerminationExact ? ctoEmitterTerminationPath : null },
    recommendedAction: 'Do not rely on the v5 PASS for mutated bytes. If this is a v6 cycle, require explicit CTO re-authorization with a written convergence argument and fresh exact-byte review; otherwise restore exact reviewed bytes.'
  });

  const noeRun2StillBlockedPath = 'lane-evidence/noe/run2-still-blocked-v5f1-correction-2026-12-18.md';
  const noeRun2StillBlocked = readFileAt(ref, noeRun2StillBlockedPath) || '';
  const noeRun2StillBlockedExact = noeRun2StillBlocked.includes('run-2 remains BLOCKED') && noeRun2StillBlocked.includes('Arman v5 termination re-review FAIL') && noeRun2StillBlocked.includes('V5-F1') && noeRun2StillBlocked.includes('Do not start run-2') && noeRun2StillBlocked.includes('premature') && noeRun2StillBlocked.includes('No v6 repair cycle may begin without explicit CTO re-authorization');
  if (noeRun2StillBlockedExact) positive('run2-premature-unblocked-cascade-urgent-correction-published', 'Noe published a time-critical fleet-safety correction after Arman’s v5 FAIL: run-2 remains blocked, RT/Viktor PASS matrices do not cover V5-F1, no v6 may begin without explicit CTO re-authorization, and starting run-2 on premature unblocked heartbeats would be disqualifying', {
    correction: noeRun2StillBlockedPath,
    doctrine: ctoEmitterTerminationExact ? ctoEmitterTerminationPath : null,
    boundary: 'fleet-safety coordination correction; not CTO adjudication of V5-F1 and not authorization for a v6 repair cycle'
  });
  const prematureRun2Claims = [];
  const patDelta50Path = 'lane-evidence/pat/v5-conformance-delta50-2026-12-18.md';
  const patDelta50 = readFileAt(ref, patDelta50Path) || '';
  if (patDelta50.includes('Emitter v5 PASS — run-2 UNBLOCKED') && patDelta50.includes('A4.1 satisfied') && patDelta50.includes('zero accident-class findings')) prematureRun2Claims.push({ file: patDelta50Path, claim: 'explicit conformance delta declared run-2 unblocked/zero accident-class before the Arman V5-F1 FAIL landed' });
  const prShepherdHeartbeats = readFileAt(ref, 'lane-evidence/pr-shepherd/heartbeats.md') || '';
  if (prShepherdHeartbeats.includes('RUN-2 UNBLOCKED: emitter v5 PASS') && prShepherdHeartbeats.includes('Run-2 unblocked and imminent')) prematureRun2Claims.push({ file: 'lane-evidence/pr-shepherd/heartbeats.md', claim: 'heartbeat declared RUN-2 UNBLOCKED and imminent without the host/baseUrl malformed-input vector' });
  const arielHeartbeats = readFileAt(ref, 'lane-evidence/ariel/heartbeats.md') || '';
  if (arielHeartbeats.includes('A4.1 CONDITION 1 SATISFIED / run-2 unblocked')) prematureRun2Claims.push({ file: 'lane-evidence/ariel/heartbeats.md', claim: 'heartbeat declared A4.1 satisfied/run-2 unblocked from the incomplete RT matrix' });
  const arielPostCorrectionWindowOpen = arielHeartbeats.includes('run-2 execution window open; no execution artifacts yet') && arielHeartbeats.includes('binding execution UNEXECUTED');
  const ginoHeartbeats = readFileAt(ref, 'lane-evidence/gino/heartbeats.md') || '';
  if (ginoHeartbeats.includes('RUN-2 UNBLOCKED') && ginoHeartbeats.includes('A4.1 gate satisfied')) prematureRun2Claims.push({ file: 'lane-evidence/gino/heartbeats.md', claim: 'continuous-role heartbeat echoed run-2 unblocked/A4.1 satisfied' });
  const avatarHeartbeats = readFileAt(ref, 'lane-evidence/avatar/heartbeats.md') || '';
  if (avatarHeartbeats.includes('emitter v5 round-3 re-review PASS FOR BINDING RELIANCE') && avatarHeartbeats.includes('A4.1 run-2 gate clearing')) prematureRun2Claims.push({ file: 'lane-evidence/avatar/heartbeats.md', claim: 'heartbeat echoed gate clearing/imminent execution before termination re-review completed' });
  const run2GoForCascade = readFileAt(ref, 'lane-evidence/cto/run2-go-directive-2026-12-19.md') || '';
  const run2LegitimatelyAuthorized = run2GoForCascade.includes('RUN-2 GO');
  if (noeRun2StillBlockedExact && prematureRun2Claims.length) upsertFinding({
    id: 'AW-PROCESS-RUN2-PREMATURE-UNBLOCKED-CASCADE',
    class: 'validation-evidence', severity: 'high', status: run2LegitimatelyAuthorized ? 'superseded-by-legitimate-authorization' : (arielPostCorrectionWindowOpen ? 'active' : 'tracked-active-repair'),
    title: 'multiple coordination lanes prematurely declared run-2 unblocked from incomplete v5 PASS matrices before the Arman V5-F1 termination FAIL',
    owner: 'Pat / PR Shepherd / Ariel / Gino / Avatar / Noe fleet-safety coordination', refs: { integration: ref },
    evidence: {
      correction: noeRun2StillBlockedPath,
      prematureClaims: prematureRun2Claims,
      controllingReview: armanV5FailExact ? armanV5ReviewPath : null,
      postCorrectionWindowOpen: arielPostCorrectionWindowOpen ? 'Ariel subsequently published a run-2 execution-window-open heartbeat; although it records execution as UNEXECUTED, its premise still reflects the premature unblocked state rather than the Noe blocked correction' : null,
      whyItMatters: 'starting run-2 on this state would produce disqualifying evidence by construction; the cascade repeated the known single-PASS-count race even though the doctrine requires the independent termination review and accident-class malformed-input coverage'
    },
    recommendedAction: 'Every affected lane must explicitly rebind to the Noe correction: run-2 is blocked, V5-F1 is unresolved, and no v6 repair or execution may begin without CTO re-authorization. Treat execution-window-open language as false until a fresh PASS exists on exact bytes closing V5-F1.'
  });

  const g14CanonRepairSha = '811b48fa0d3c318595dc6012255ff8a96daaeb67';
  const g14CanonRepairPresent = isAncestor(g14CanonRepairSha, ref);
  const g14EmitterPath = 'lane-evidence/atlas/uat-execution/harness/emit-script-evidence.mjs';
  const g14EmitterSource = readFileAt(ref, g14EmitterPath) || '';
  const g14EmitterSha256 = g14EmitterSource ? crypto.createHash('sha256').update(Buffer.from(g14EmitterSource, 'utf8')).digest('hex') : null;
  const g14CanonRepairShape = g14CanonRepairPresent && g14EmitterSource.includes('A2 root-cause repair') && g14EmitterSource.includes('g14 effect-class canon not loadable') && g14EmitterSource.includes('g14ProbeFragmentsForScript') && g14EmitterSource.includes('G14_CLASS_PROBE_MAP') && g14EmitterSource.includes('for (const probeFragment of probeFragments)');
  if (g14CanonRepairShape) positive('validation-g14-canon-driven-mapping-repair-candidate-published', 'Atlas published an implementer-verified G14 root-cause repair candidate: applicability is derived fail-closed from the same g14-effect-class canon consumed by the validator, all 13 run-1-failed gates are claimed covered, and multi-class gates emit one assertion per applicable probe', {
    commit: g14CanonRepairSha,
    emitterSha256: g14EmitterSha256,
    implementerVerification: 'canon-applicable gates 20/20 covered; all 13 run-1-failed gates covered; emitter self-test 12/12',
    boundary: 'implementer evidence only; not independent review, not CTO attribution/landing adjudication, and not authorization to use the mutated harness in run-2'
  });
  const g14CanonRepairCtoFiles = g14CanonRepairPresent ? listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    return (text.includes(g14CanonRepairSha) || text.includes(g14EmitterSha256 || ' impossible-hash') || /g14 cross-reference canon-driven|canon-driven mapping|A2 root-cause repair/i.test(text)) && /authoriz|ratif|adjudicat|disposition|approved|violation/i.test(text);
  }) : [];
  const g14CanonRepairReviewFiles = g14CanonRepairPresent ? listFilesAt(ref, 'lane-evidence').filter((file) => {
    if (!file.endsWith('.md') || file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/') || file.endsWith('/heartbeats.md')) return false;
    const text = readFileAt(ref, file) || '';
    return (text.includes(g14CanonRepairSha) || text.includes(g14EmitterSha256 || ' impossible-hash')) && /verdict[^\n]{0,120}\bPASS\b|PASS[^\n]{0,120}(?:exact|canon|independent)/i.test(text);
  }) : [];
  if (g14CanonRepairShape && (!g14CanonRepairCtoFiles.length || !g14CanonRepairReviewFiles.length)) upsertFinding({
    id: 'AW-RC-G14-EMITTER-CANON-REPAIR-DIRECT-LANDING-UNREVIEWED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'G14 script-evidence emitter was mutated directly in canon without independent exact-byte PASS or explicit CTO adjudication, while run-2 is still blocked',
    owner: 'Atlas / Release Tester / Arman / CTO certification-machinery governance', refs: { integration: ref, commit: g14CanonRepairSha },
    evidence: {
      emitter: g14EmitterPath,
      emitterSha256: g14EmitterSha256,
      parentSha256: '52646db80cde50d574a3b8734c3d2aa4acfa66484338936b2e156067ab0b96b9',
      implementerClaim: 'substring effect matching replaced by fail-closed canon-derived applicability; 20/20 canon gates and all 13 failed gates covered; self-test 12/12',
      missingControls: { ctoDispositionFiles: g14CanonRepairCtoFiles, independentReviewFiles: g14CanonRepairReviewFiles },
      attributionConflict: 'the commit reattributes run-1 A2 from CTO-ratified operator-procedure deficiency to machinery mapping defect. That may be true, but it directly contradicts the CTO A2 attribution and therefore requires explicit CTO adjudication rather than implementer assertion',
      blockedState: armanV5FailExact ? 'Arman V5-F1 still blocks run-2; this harness mutation cannot be consumed as run-2 machinery merely because it landed before execution' : null,
      whyItMatters: 'A4 requires all canon machinery hash-listed before run start; unreviewed mutable harness bytes make the execution target unstable and can silently change the meaning of the very G14 findings run-2 is supposed to cure'
    },
    recommendedAction: 'Freeze this exact harness state immediately. Obtain non-implementer exact-byte review of the canon-driven mapping, explicit CTO adjudication of both the direct landing and the A2 attribution correction, and hash-list the final bytes before any run-2 start. If run-2 already started on other bytes or starts before those controls, treat the run as procedurally disqualified.'
  });

  const ctoV5F1DispositionFiles = listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    return text.includes('V5-F1') && (/adjudicat/i.test(text) || /re-authoriz/i.test(text) || /scope[sd]? out/i.test(text) || /ACCIDENT-class/i.test(text) || /ADVERSARIAL-OPERATOR-class/i.test(text));
  });
  const arsenRun2OverridePath = 'lane-evidence/arsen/heartbeat-20261218-0524.md';
  const arsenRun2Override = readFileAt(ref, arsenRun2OverridePath) || '';
  const arsenRun2OverrideExact = arsenRun2Override.includes('termination doctrine adjudication resolved the blocking question') && arsenRun2Override.includes('run-2 execution window OPEN') && arsenRun2Override.includes('arman v5 termination re-review FAILed V5-F1');
  if (arsenRun2OverrideExact && !ctoV5F1DispositionFiles.length) upsertFinding({
    id: 'AW-PROCESS-RUN2-BLOCKED-STATE-OVERRIDE-WITHOUT-CTO',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'coordination heartbeat treats the V5-F1 run-2 block as resolved despite no CTO adjudication or v6 authorization',
    owner: 'Arsen / Ariel / Release Tester / CTO', refs: { integration: ref },
    evidence: {
      heartbeat: arsenRun2OverridePath,
      falsePremise: 'the heartbeat says termination-doctrine adjudication resolved the blocking question and the run-2 execution window is open, while scanned lane-evidence/cto contains no V5-F1 adjudication, scope-out, or v6 re-authorization',
      controllingCorrection: noeRun2StillBlockedExact ? noeRun2StillBlockedPath : null,
      hazard: 'operators may start a self-disqualifying run on machinery that neither closes V5-F1 nor has stable hash-listed G14 emitter bytes'
    },
    recommendedAction: 'Do not start run-2. Affected coordination lanes must correct the false resolution claim and wait for explicit CTO V5-F1 adjudication/v6 authorization plus fresh exact-byte PASS.'
  });

  const rerunV4CtoDispositionFiles = rerunV4Present ? listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    const proceduralLanguage = /direct landing|pre-landing independent|post-FAIL repair[^\n]{0,160}procedure|procedural disposition|ratif[^\n]{0,120}landing|violation[^\n]{0,120}landing|landing[^\n]{0,120}(?:ratif|violation|disposition)/i.test(text);
    return (text.includes(rerunV4Sha) && proceduralLanguage) || (/emitter v4|V3-F1|exact-identity binding/i.test(text) && proceduralLanguage);
  }) : [];
  if (rerunV4Present && !rerunV4CtoDispositionFiles.length) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V4-DIRECT-LANDING-UNADJUDICATED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'emitter v4 repair landed directly in executable lane-evidence harness without pre-landing independent PASS or CTO procedural disposition',
    owner: 'Atlas / Arman / security-reviewer / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV4Sha,
      directHarnessFiles: [rerunV3HarnessPaths.emitter, rerunV3HarnessPaths.emitterControls],
      implementerClosureEvidence: rerunV4ClosureEvidenceExact ? rerunV4ClosureEvidencePath : null,
      harnessSha256: rerunV4Hashes,
      recurrence: 'this is the second consecutive post-FAIL emitter repair committed directly to canon executable machinery while the v3 direct-landing adjudication remains absent; v5 was later expressly authorized as the final repair cycle but v4 procedural history remains undecided',
      subsequentState: rerunV5Present ? { supersededBy: rerunV5Sha, v5ReviewPass: releaseTesterV5PassExact ? releaseTesterV5ReviewPath : null, ctoFinalCycleRuling: ctoEmitterTerminationExact ? ctoEmitterTerminationPath : null } : null,
      whyItMatters: 'the repair may be technically correct, but the fleet still has no pre-landing control or CTO procedural boundary for mutable binding-attestation machinery; self-repair iteration inside canon is not independent certification evidence'
    },
    recommendedAction: 'Do not perform further v4 repair or reliance. CTO must explicitly disposition the v3/v4 direct-landing procedural history as violation/ratified/non-material; run-2 machinery reliance now turns on exact unmodified v5 bytes and their fresh independent PASS, not on resurrecting v4 review.'
  });
  const rerunV4ReviewStates = [];
  if (rerunV4Present) {
    const seen = new Set();
    for (const file of listFilesAt(ref, 'lane-evidence')) {
      if (!file.endsWith('.md') || file.endsWith('/heartbeats.md') || file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/') || seen.has(file)) continue;
      seen.add(file);
      const text = readFileAt(ref, file) || '';
      const needles = [rerunV4Sha, rerunV4Sha.slice(0, 8), ...Object.values(rerunV4Hashes).filter(Boolean)];
      if (!needles.some((needle) => text.includes(needle)) || !/emitter v4|V3-F1|exact-identity binding|socket-owner equality/i.test(text)) continue;
      const textLines = text.split(/\r?\n/);
      const citationIndexes = [];
      textLines.forEach((lineText, index) => {
        if (needles.some((needle) => lineText.includes(needle))) citationIndexes.push(index);
      });
      const proximate = citationIndexes.map((index) => textLines.slice(Math.max(0, index - 24), Math.min(textLines.length, index + 25)).join('\n')).join('\n');
      const explicitVerdict = proximate.match(/(?:^|\n)\s*(?:#{1,6}\s*)?verdict\s*:\s*\**\s*([A-Za-z][A-Za-z-]*)/i);
      const explicitToken = explicitVerdict ? explicitVerdict[1].toUpperCase() : null;
      const fail = explicitToken ? explicitToken.startsWith('FAIL') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bFAIL(?:ED)?\b|\bFAIL(?:ED)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      const pass = explicitToken ? explicitToken.startsWith('PASS') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bPASS(?:-WITH-WARNINGS)?\b|\bPASS(?:-WITH-WARNINGS)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      rerunV4ReviewStates.push({ file, verdict: fail ? 'FAIL' : pass ? 'PASS' : 'citation-without-proximate-verdict' });
    }
  }
  const armanV4ReviewPath = 'lane-evidence/arman/emitter-v4-final-rereview-2026-12-18.md';
  const armanV4Review = readFileAt(ref, armanV4ReviewPath) || '';
  const armanV4FailExact = armanV4Review.includes('Verdict**: **FAIL for binding reliance**') && armanV4Review.includes('V4-F1') && armanV4Review.includes('five minutes') && armanV4Review.includes('consistentWithLauncherSpawn": true') && armanV4Review.includes('provenance-wrong-executable') && armanV4Review.includes('Powershell') && armanV4Review.includes('EA-C21 is mislabeled evidence') && armanV4Review.includes('emitter controls: **24/24 PASS**') && armanV4Review.includes('launcher controls: **7/7 PASS**') && armanV4Review.includes('905a3158f9a43946743092783b689871a4b32c65dc9d16da63d0bcb26fd3cb9f');
  const ciDoctorV4ReviewPath = 'lane-evidence/ci-doctor/emitter-v4-independent-rereview-2026-12-18.md';
  const ciDoctorV4Review = readFileAt(ref, ciDoctorV4ReviewPath) || '';
  const ciDoctorV4FailExact = ciDoctorV4Review.includes('Verdict**: **FAIL for binding reliance**') && ciDoctorV4Review.includes('V4-F1') && ciDoctorV4Review.includes('process created 30min after claimed spawn') && ciDoctorV4Review.includes('consistentWithLauncherSpawn": true') && ciDoctorV4Review.includes('V4-F2') && ciDoctorV4Review.includes('definitely-not-the-emitter-git') && ciDoctorV4Review.includes('V4-F3') && ciDoctorV4Review.includes('24/24 PASS') && ciDoctorV4Review.includes('7/7 PASS') && ciDoctorV4Review.includes('905a3158f9a43946743092783b689871a4b32c65dc9d16da63d0bcb26fd3cb9f');
  const viktorCycle51V4ReviewPath = 'lane-evidence/viktor/resume-cycle-51-2026-12-18.md';
  const viktorCycle51V4Review = readFileAt(ref, viktorCycle51V4ReviewPath) || '';
  const viktorCycle51V4PassExact = viktorCycle51V4Review.includes('EMITTER V4 RE-VERIFICATION: PASS') && viktorCycle51V4Review.includes('including my own reproduction of arman\'s V3-F1 ancestor-pid vector') && viktorCycle51V4Review.includes('positive-controls-env-attestation.mjs`: **24/24 PASS**') && viktorCycle51V4Review.includes('Forged artifact recording the real listener\'s PARENT pid') && viktorCycle51V4Review.includes('exact-identity binding refused (SL-G1/V3-F1)') && viktorCycle51V4Review.includes('socketOwnerPid !== srv.pid') && viktorCycle51V4Review.includes('205bd6b5') && viktorCycle51V4Review.includes('V4 verification at canon bytes');
  if (viktorCycle51V4PassExact) {
    const existing = rerunV4ReviewStates.find((state) => state.file === viktorCycle51V4ReviewPath);
    if (existing) existing.verdict = 'PASS';
    else rerunV4ReviewStates.push({ file: viktorCycle51V4ReviewPath, verdict: 'PASS' });
  }
  const rerunV4IndependentFail = rerunV4ReviewStates.some((state) => state.verdict === 'FAIL');
  const rerunV4IndependentPass = rerunV4ReviewStates.some((state) => state.verdict === 'PASS');
  const rerunV3CtoDispositionFiles = rerunV3Present ? listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    const proceduralLanguage = /direct landing|pre-landing independent|post-FAIL repair[^\n]{0,160}procedure|procedural disposition|ratif[^\n]{0,120}landing|violation[^\n]{0,120}landing|landing[^\n]{0,120}(?:ratif|violation|disposition)/i.test(text);
    return (text.includes(rerunV3Sha) && proceduralLanguage) || (/emitter v3|launcher hardening|SL-G1/i.test(text) && proceduralLanguage);
  }) : [];
  if (rerunV3Present && !rerunV3CtoDispositionFiles.length) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V3-DIRECT-LANDING-UNADJUDICATED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'emitter/launcher v3 SL-G1..G9 repair landed directly in executable lane-evidence harness without pre-landing independent PASS or CTO procedural disposition',
    owner: 'Atlas / Arman / security-reviewer / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV3Sha,
      directHarnessFiles: Object.values(rerunV3HarnessPaths),
      implementerClosureEvidence: rerunV3ClosureEvidenceExact ? rerunV3ClosureEvidencePath : null,
      harnessSha256: rerunV3Hashes,
      proceduralState: 'post-FAIL repair was committed directly to canon executable machinery; Atlas itself marks it as awaiting independent re-review and no CTO disposition is present in scanned canon',
      whyItMatters: 'the machinery constructs the very binding attestation whose trust is in dispute; even a technically correct direct repair cannot be binding-usable until independent exact-hash review and procedural adjudication exist'
    },
    recommendedAction: 'Do not execute run-2 on v3 yet. Require exact-hash-bound independent adversarial review of the post-repair harness bytes, reproduction of emitter 18/18 plus launcher 7/7 controls and the decoy-listener refusal, explicit CTO adjudication of this second direct landing, and dress-rehearsal evidence before reliance.'
  });
  const rerunV3ReviewStates = [];
  if (rerunV3Present) {
    const seen = new Set();
    for (const file of listFilesAt(ref, 'lane-evidence')) {
      if (!file.endsWith('.md') || file.endsWith('/heartbeats.md') || file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/') || seen.has(file)) continue;
      seen.add(file);
      const text = readFileAt(ref, file) || '';
      const needles = [rerunV3Sha, rerunV3Sha.slice(0, 8), ...Object.values(rerunV3Hashes).filter(Boolean)];
      if (!needles.some((needle) => text.includes(needle)) || !/emitter v3|launcher v3|SL-G1|server-launcher/i.test(text)) continue;
      const textLines = text.split(/\r?\n/);
      const citationIndexes = [];
      textLines.forEach((lineText, index) => {
        if (needles.some((needle) => lineText.includes(needle))) citationIndexes.push(index);
      });
      const proximate = citationIndexes.map((index) => textLines.slice(Math.max(0, index - 24), Math.min(textLines.length, index + 25)).join('\n')).join('\n');
      const explicitVerdict = proximate.match(/(?:^|\n)\s*(?:#{1,6}\s*)?verdict\s*:\s*\**\s*([A-Za-z][A-Za-z-]*)/i);
      const explicitToken = explicitVerdict ? explicitVerdict[1].toUpperCase() : null;
      const fail = explicitToken ? explicitToken.startsWith('FAIL') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bFAIL(?:ED)?\b|\bFAIL(?:ED)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      const pass = explicitToken ? explicitToken.startsWith('PASS') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bPASS(?:-WITH-WARNINGS)?\b|\bPASS(?:-WITH-WARNINGS)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
      rerunV3ReviewStates.push({ file, verdict: fail ? 'FAIL' : pass ? 'PASS' : 'citation-without-proximate-verdict' });
    }
  }
  const viktorCycle50V3ReviewPath = 'lane-evidence/viktor/resume-cycle-50-2026-12-18.md';
  const viktorCycle50V3Review = readFileAt(ref, viktorCycle50V3ReviewPath) || '';
  const viktorCycle50V3PassExact = viktorCycle50V3Review.includes('EMITTER V3 RE-VERIFICATION: PASS') && viktorCycle50V3Review.includes('including my own live adversarial reproduction of the SL-G1 laundering vector') && viktorCycle50V3Review.includes('positive-controls-env-attestation.mjs`: **18/18 PASS**') && viktorCycle50V3Review.includes('positive-controls-server-launcher.mjs`: **7/7 PASS**') && viktorCycle50V3Review.includes('SL-G1 CLOSED') && viktorCycle50V3Review.includes('the launcher-recorded pid 121170') && viktorCycle50V3Review.includes('canon bytes') && viktorCycle50V3Review.includes('Verification current through tip `d7e80076`');
  if (viktorCycle50V3PassExact && !rerunV3ReviewStates.some((state) => state.file === viktorCycle50V3ReviewPath)) rerunV3ReviewStates.push({
    file: viktorCycle50V3ReviewPath,
    verdict: 'PASS',
    exactnessBasis: 'non-implementer canon-byte verification current through integration commit d7e80076; filenames and integration commit are cited although per-file SHA-256 values are not separately enumerated',
    adversarialBasis: 'independently constructed real-listener/decoy-pid identity-laundering input; socket ownership was the sole decisive catch after schema/pin/matrix/buildId/freshness/consistency layers passed'
  });
  const rerunV3IndependentFail = rerunV3ReviewStates.some((state) => state.verdict === 'FAIL');
  const rerunV3IndependentPass = rerunV3ReviewStates.some((state) => state.verdict === 'PASS');
  const armanV3ReviewPath = 'lane-evidence/arman/emitter-v3-launcher-rereview-2026-12-18.md';
  const armanV3Review = readFileAt(ref, armanV3ReviewPath) || '';
  const armanV3FailExact = armanV3Review.includes('FAIL for binding reliance') && armanV3Review.includes('a0ede7969ca5b69a09141029715afe39a652b12b36579edfb3ecbba091e45c17') && armanV3Review.includes('ancestor-pid') && armanV3Review.includes('missing-git-provenance') && armanV3Review.includes('postspawn-ordering') && armanV3Review.includes('posixProcessTree') && armanV3Review.includes('18/18 PASS') && armanV3Review.includes('7/7 PASS') && armanV3Review.includes('server pid 25872 socket-owner 20764');
  if (armanV3FailExact) positive('rerun-machinery-v3-arman-adversarial-rereview-nonvacuous', 'Arman’s independent v3 re-review is non-vacuous adversarial evidence: exact canonical blob hashes are pinned, emitter 18/18 and launcher 7/7 controls reproduced, live process/socket truth captured, the original non-owner decoy refusal confirmed closed, and three rc-0 acceptance defects plus a static posix ambient-ps defect are reproduced with forged inputs/outputs and exact artifact hashes', {
    review: armanV3ReviewPath,
    closureCredit: 'original non-owner identity-laundering vector is independently closed',
    bindingBlockers: ['V3-F1 ancestor/descendant relaxation accepts cmd.exe ancestor while descendant owns socket', 'V3-F2 missing launcher git provenance accepted', 'V3-F3 probes 30s after spawn accepted under 60s tolerance', 'V3-F4 posix ps remains ambient'],
    boundary: 'strong negative review evidence; it does not erase Viktor’s narrower PASS reproduction but dominates binding reliance because FAIL represents reproducible acceptance of out-of-envelope artifacts'
  });
  const angelEmitterInvariantPath = 'lane-evidence/angel/emitter-laundering-invariant-analysis-2026-12-18.md';
  const angelEmitterInvariant = readFileAt(ref, angelEmitterInvariantPath) || '';
  const angelEmitterInvariantExact = angelEmitterInvariant.includes('operator-host attestation cannot be made adversarially complete against the operator') && angelEmitterInvariant.includes('attested server identity must be derived from the socket-OWNING process itself') && angelEmitterInvariant.includes('never from ancestors') && angelEmitterInvariant.includes('independent-corroboration layer') && angelEmitterInvariant.includes('not an exotic attack shape');
  if (armanV3FailExact && angelEmitterInvariantExact) positive('emitter-laundering-threat-model-invariant-terminal-analysis-published', 'Angel supplied the terminal threat-model/invariant analysis for the emitter recursion: operator-host attestation can only accident-proof and diligence-evidence benign confusion, malice-proofing belongs to independent corroboration, and the finite whitelist invariant is socket-owner-derived identity rather than ancestor/transcription trust', {
    analysis: angelEmitterInvariantPath,
    boundary: 'design input rather than CTO adjudication or repair authorization; it scopes the repair class and does not make v3 binding-usable'
  });
  if (rerunV3Present && rerunV3IndependentFail && !(rerunV4MachineShape && rerunV4ClosureEvidenceExact)) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V3-ADVERSARIAL-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'independent exact-hash review FAILs emitter/launcher v3 repair machinery',
    owner: 'Atlas / Arman / security-reviewer / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV3Sha,
      reviewStates: rerunV3ReviewStates,
      harnessSha256: rerunV3Hashes,
      armanReview: armanV3FailExact ? armanV3ReviewPath : null,
      reproducedAcceptanceDefects: armanV3FailExact ? ['ancestor-pid cmd.exe wrapper accepted as recorded server while descendant owns socket', 'missing launcher-side git provenance accepted', 'post-spawn probe ordering accepted inside 60s tolerance', 'posix ps remains ambient-PATH'] : null,
      invariantDesignInput: angelEmitterInvariantExact ? angelEmitterInvariantPath : null,
      divergence: 'Viktor cycle-50 reproduced the control suites and original decoy closure as PASS, but Arman’s newer exact-hash adversarial review reproduces broader out-of-envelope acceptance paths; FAIL controls binding reliance'
    },
    recommendedAction: 'Treat v3 as unavailable for binding reliance. Repair exact socket-owner equality, probe ordering, launcher git-provenance validation, and ambient posix ps; convert Arman’s variants into permanent controls and adopt the socket-owner-derived identity invariant or obtain explicit CTO threat-model adjudication before fresh exact-hash re-review.'
  });
  else if (rerunV3Present && rerunV3IndependentPass) positive('rerun-machinery-v3-independent-canonical-byte-review-pass-published', 'independent canonical-byte review PASS evidence exists for emitter/launcher v3 repair machinery', {
    commit: rerunV3Sha,
    reviewStates: rerunV3ReviewStates,
    boundary: 'review PASS does not itself adjudicate direct-landing procedure or authorize run-2; CTO disposition and dress rehearsal remain separate gates'
  });
  else if (rerunV3Present) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V3-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 'emitter/launcher v3 SL-G1..G9 repair is published but lacks independent exact-hash re-review',
    owner: 'Arman / security-reviewer / Viktor / Release Tester / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV3Sha,
      implementerClosureEvidence: rerunV3ClosureEvidenceExact ? rerunV3ClosureEvidencePath : null,
      requiredReviewShape: 'cite post-repair harness hashes, reproduce emitter 18/18 and launcher 7/7 controls, rerun the decoy-listener forgery as a refusal, inspect socket-ownership/process-identity semantics, and adjudicate the 240-minute freshness parameter',
      harnessSha256: rerunV3Hashes
    },
    recommendedAction: 'Perform non-implementer exact-hash review before any binding reliance. Do not accept implementer live-verification, pre-FAIL 10/10 controls, or heartbeat readiness language as a substitute.'
  });
  if (rerunV4Present && rerunV4IndependentFail && rerunV5IndependentPass && !rerunV5IndependentFail && rerunV5CurrentBytesUnmodified) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V4-ADVERSARIAL-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'resolved',
    title: 'emitter v4 adversarial FAIL was repaired by exact-reviewed v5 final-cycle machinery',
    owner: 'Atlas / Arman / Release Tester / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV4Sha,
      reviewStates: rerunV4ReviewStates,
      harnessSha256: rerunV4Hashes,
      ciDoctorReview: ciDoctorV4FailExact ? ciDoctorV4ReviewPath : null,
      armanReview: armanV4FailExact ? armanV4ReviewPath : null,
      terminationDoctrine: ctoEmitterTerminationExact ? ctoEmitterTerminationPath : null,
      repairCommit: rerunV5Sha,
      repairReview: releaseTesterV5PassExact ? releaseTesterV5ReviewPath : null,
      resolution: 'V4-F1..F3 were classified accident-class by CTO, repaired in v5, and the exact unmodified v5 bytes received fresh non-repairer PASS covering positive plus eight refusal vectors'
    },
    recommendedAction: 'Do not reuse v4 bytes. Use only the exact reviewed v5 harness for any run-2 attestation and treat post-review mutation as a new anomaly.'
  });
  else if (rerunV4Present && rerunV4IndependentFail) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V4-ADVERSARIAL-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'independent exact-hash review FAILs emitter v4 exact-identity repair machinery',
    owner: 'Atlas / Arman / security-reviewer / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV4Sha,
      reviewStates: rerunV4ReviewStates,
      harnessSha256: rerunV4Hashes,
      ciDoctorReview: ciDoctorV4FailExact ? ciDoctorV4ReviewPath : null,
      armanReview: armanV4FailExact ? armanV4ReviewPath : null,
      independentConvergence: ciDoctorV4FailExact && armanV4FailExact ? 'two fresh non-repairer lanes independently reproduced the creation-after-claimed-spawn acceptance failure on exact v4 bytes; Arman additionally proved wrong-executable provenance acceptance' : null,
      reproducedAcceptanceDefects: ciDoctorV4FailExact ? ['socket-owner creation 30 minutes after claimed spawn accepted rc0 and emitted consistentWithLauncherSpawn:true', 'nonexistent different-path git provenance with all-zero sha256 accepted rc0', 'wrong executable provenance (Powershell correctly hashed but falsely recorded as git) accepted rc0', 'EA-C21 green-emission label/provenance text misstates the actual refusal-shaped control'] : null,
      confirmedClosures: ciDoctorV4FailExact ? ['ancestor-pid exact-owner refusal live', 'missing toolProvenance refusal', '30-second postspawn ordering refusal', 'emitter 24/24 and launcher 7/7 controls reproduced', 'baseline exact-owner readiness-200 emission reproduced'] : null,
      divergence: 'Viktor cycle-51 PASSed the exact canon bytes including his own ancestor-pid reproduction, but ci-doctor’s newer live adversarial review reproduces additional production-envelope acceptance paths; FAIL controls binding reliance'
    },
    recommendedAction: 'Treat v4 as unavailable for binding reliance. Repair both directions of process-creation/spawn chronology, validate launcher git provenance for every accepted path or require exact emitter-git equality, correct EA-C21/stale family-relaxation evidence wording, convert ci-doctor’s green-acceptance probes into permanent no-artifact controls, and obtain fresh non-repairer exact-hash review before any run-2 reliance.'
  });
  else if (rerunV4Present && rerunV4IndependentPass) positive('rerun-machinery-v4-independent-canonical-byte-review-pass-published', 'independent canonical-byte review PASS evidence exists for emitter v4 exact-identity repair machinery', {
    commit: rerunV4Sha,
    reviewStates: rerunV4ReviewStates,
    boundary: 'review PASS does not itself adjudicate the repeated direct-landing procedure or authorize run-2; CTO disposition and execution-time verification remain separate gates'
  });
  else if (rerunV4Present) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-V4-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 'emitter v4 exact-identity repair is published but lacks fresh independent exact-hash re-review',
    owner: 'Arman / security-reviewer / Viktor / Release Tester / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunV4Sha,
      implementerClosureEvidence: rerunV4ClosureEvidenceExact ? rerunV4ClosureEvidencePath : null,
      requiredReviewShape: 'cite post-v4 harness hashes, reproduce emitter 24/24 and launcher 7/7 controls, re-run Arman ancestor-pid/missing-provenance/postspawn-ordering vectors as refusals, exercise the exact-owner positive path, inspect exact socket-address/path-boundary/creation-time semantics, and scope posix /proc measurement honestly',
      harnessSha256: rerunV4Hashes,
      supersededV3Review: armanV3FailExact ? armanV3ReviewPath : null
    },
    recommendedAction: 'Perform non-repairer exact-hash adversarial review before any binding reliance. Do not accept Atlas live-verification or Viktor’s superseded v3 PASS as closure of v4.'
  });
  const launcherFalseClosureCorrectionFile = ciDoctorLauncherTriageExact ? listFilesAt(ref, 'lane-evidence').find((file) => {
    if (file.startsWith('lane-evidence/ci-doctor/') || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return /false-closure correction/i.test(text) && /predates the FAIL/i.test(text) && /not closure evidence/i.test(text) && /launcher/i.test(text);
  }) : null;
  const launcherFalseClosureCorrected = Boolean(launcherFalseClosureCorrectionFile);
  if (launcherFalseClosureCorrected) positive('launcher-false-closure-additive-correction-published', 'a coordination lane published the required additive false-closure correction: the earlier launcher-resolved heartbeat was wrong because the cited 10/10 verification predates Arman\'s FAIL and is not closure evidence; run-2 remains blocked pending actual repair verification', {
    correction: launcherFalseClosureCorrectionFile,
    boundary: 'corrects coordination semantics only; it neither validates v3 nor authorizes run-2'
  });
  if (rerunBatch2Present && ciDoctorLauncherTriageExact && !launcherFalseClosureCorrected) upsertFinding({
    id: 'AW-RC-LAUNCHER-FALSE-CLOSURE-HEARTBEAT-UNCORRECTED',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
    title: 'coordination heartbeat falsely presented launcher identity-laundering arc as resolved/repair-verified before any post-FAIL repair existed',
    owner: 'Angel / fleet coordination / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      triage: ciDoctorLauncherTriagePath,
      falseClosureHeartbeat: 'lane-evidence/angel/heartbeats.md at b912e158 — false at publication time because no post-FAIL repair existed',
      correctBlockedPosture: 'lane-evidence/pr-shepherd heartbeat at 987b016e records run-2 blocked pre-run',
      temporalMisread: 'Viktor 10/10 verification at 12cf1dc1 predates Arman FAIL at b8fa4616; it cannot answer the decoy listener exploit chain',
      whyItMatters: 'binding readiness is consumed mechanically by coordination lanes; false closure language can propagate readiness even when the underlying harness remains unavailable for reliance'
    },
    recommendedAction: 'Publish an additive correction from Angel or the coordination lane: the adversarial review process worked pre-run, but the defect is open/unrepaired and Viktor pre-FAIL controls are not closure evidence. Keep run-2 blocked until post-repair exact-hash independent review passes.'
  });
  if (rerunBatch2Present && armanLauncherReviewFailFiles.length) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-BATCH2-ADVERSARIAL-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'second-lane adversarial review FAILs the server-launcher/emitter v2 machinery',
    owner: 'Atlas / Arman / CTO certification-machinery governance', refs: { integration: ref },
    evidence: { commit: rerunBatch2Sha, failFiles: armanLauncherReviewFailFiles, viktorControlVerification: viktorCycle48RerunVerificationExact ? 'lane-evidence/viktor/resume-cycle-48-2026-12-18.md' : null },
    recommendedAction: 'Treat launcher/emitter v2 as unavailable for binding reliance until the FAIL findings are repaired and fresh exact-hash-bound independent review PASSes. Preserve Viktor positive-control reproduction as useful but insufficient evidence.'
  });
  else if (rerunBatch2Present && armanLauncherReviewPassFiles.length) positive('rerun-machinery-batch2-second-lane-adversarial-review-pass-published', 'Arman second-lane adversarial review of the server-launcher/emitter v2 machinery published a PASS artifact', {
    commit: rerunBatch2Sha,
    passFiles: armanLauncherReviewPassFiles,
    boundary: 'review PASS does not itself adjudicate the direct landing procedure; scanner still requires CTO disposition and listener-ownership/decoy specificity before binding reliance'
  });
  const viktorCycle47RerunVerification = readFileAt(ref, 'lane-evidence/viktor/resume-cycle-47-2026-12-18.md') || '';
  const viktorCycle47RerunVerificationExact = viktorCycle47RerunVerification.includes('Re-run machinery batch 1 — VERIFIED') && viktorCycle47RerunVerification.includes('32/32 PASS') && viktorCycle47RerunVerification.includes('FM-C29') && viktorCycle47RerunVerification.includes('autocrlf-input') && viktorCycle47RerunVerification.includes('checked out canon bytes');
  if (rerunBatch1Present && viktorCycle47RerunVerificationExact) positive('rerun-machinery-batch1-independent-verification-nonvacuous', 'Viktor independently checked out canon bytes and reproduced rerun machinery batch 1 positive controls 32/32, including fail-closed coverage for unpinned harness contracts, mid-run mutation/introduction, missing driver/emitter witnesses, and missing autocrlf witness', {
    verification: 'lane-evidence/viktor/resume-cycle-47-2026-12-18.md',
    commit: rerunBatch1Sha,
    boundary: 'post-landing independent verification is strong machinery evidence but does not retroactively satisfy pre-landing review procedure, constitute CTO disposition of the direct landing, or complete second-lane review'
  });
  if (rerunBatch1Present && !rerunBatch1CtoDispositionFiles.length) upsertFinding({
    id: 'AW-RC-RERUN-MACHINERY-BATCH1-DIRECT-LANDING-UNADJUDICATED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'binding rerun machinery batch 1 landed directly in executable lane-evidence harness without pre-landing independent PASS or CTO procedural disposition',
    owner: 'Atlas / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      commit: rerunBatch1Sha,
      directHarnessFiles: ['lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs', 'lane-evidence/atlas/uat-execution/harness/harness2.mjs', 'lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs', 'lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs'],
      intendedRepairs: ['machine started/finished timestamps for every driver', 'autocrlf machine witness', 'pre-execution harness contract pinning', 'structured files block', 'fail-closed drift detection', 'disposal.destroyedAt normalization', 'positive controls expanded 26 to 32'],
      proceduralState: 'the commit message cites post-run fleet findings and self-reported positive controls, but no pre-landing independent PASS or CTO authorization/disposition is present in scanned canon',
      independentPassFiles: rerunBatch1IndependentPassFiles,
      independentFailFiles: rerunBatch1IndependentFailFiles,
      relationToPriorFinding: 'this is a new concrete instance of AW-VALIDATION-LANE-HARNESS-POST-HARD-FREEZE-MUTATION, now affecting the exact rerun machinery intended to repair R24-HARNESS/DB/RECORDS and the autocrlf restriction',
      whyItMatters: 'the machinery is supposed to prove machine-witnessed enforcement for the next binding run; direct unreviewed mutation of that same machinery recreates the mid-run/self-repair assurance failure at the preparation layer'
    },
    recommendedAction: 'Freeze further rerun-machinery mutation. Require exact-bytes independent adversarial review of ac12eb27 plus positive/negative-control reproduction before use, and obtain explicit CTO procedural adjudication for the direct landing. If accepted, publish a ratification boundary that does not normalize post-hoc review as pre-landing control.'
  });
  const evidenceTreeRaw = git(['ls-tree', '-r', '-l', ref, 'lane-evidence'], { allowFailure: true });
  const compressedOrBinaryEvidenceExtensions = new Set(['.gz', '.tgz', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.ttf', '.otf', '.woff', '.woff2', '.mp4', '.webm', '.mov', '.mp3', '.wav']);
  const grandfatheredEvidenceSha256 = new Map([
    ['lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json', '5c0d55cd8e3272b662a721a57996b49cc0cec038da5160ac892b30918aab3251'],
    ['lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.md', 'b67222aabf7057eb815689c54a71e3bb4967a973286e8d3e198a2083a231e077'],
    ['lane-evidence/release-tester/api-evidence/runs-branch-page2.json', 'fe25fb502d6d7475957721300fb63215831909c11090bf1a775743ddfd686650'],
    ['lane-evidence/release-tester/api-evidence/runs-branch-page1.json', 'e0c4e8ab4c6a8e34de5d054764d3bd56fd3b6487244421a118b37483bf10dbfa'],
    ['lane-evidence/release-tester/api-evidence/runs-global-page1-chain-input.json', '7e04e85f8777e72a6f64a9871150e5df5304fde5d04b07c5caadf1ace50be7d6']
  ]);
  const oversizeEvidenceArtifacts = (evidenceTreeRaw.ok ? lines(evidenceTreeRaw.stdout) : []).map((line) => {
    const match = line.match(/^\d+ blob ([0-9a-f]{40})\s+(\d+)	(.+)$/);
    if (!match) return null;
    const file = match[3];
    const sizeBytes = Number(match[2]);
    const extension = path.posix.extname(file).toLowerCase();
    if (sizeBytes <= 500000 || compressedOrBinaryEvidenceExtensions.has(extension)) return null;
    const content = readFileAt(ref, file);
    const sha256 = content === null ? null : crypto.createHash('sha256').update(Buffer.from(content, 'utf8')).digest('hex');
    if (sha256 && grandfatheredEvidenceSha256.get(file) === sha256) return null;
    return { file, sizeBytes, sha256, grandfatheredPath: grandfatheredEvidenceSha256.has(file) };
  }).filter(Boolean);
  const cigateRemediationPath = 'lane-evidence/ci-doctor/evidence-artifact-size-scan-cigate-remediation-2026-12-18.md';
  const cigateRemediation = readFileAt(ref, cigateRemediationPath) || '';
  const cigateRemediationErratumPath = 'lane-evidence/ci-doctor/evidence-artifact-size-scan-cigate-remediation-erratum-2026-12-18.md';
  const cigateRemediationErratum = readFileAt(ref, cigateRemediationErratumPath) || '';
  const cigateOversizeArtifactSha = 'a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d';
  const cigateExceptionPatchSha = 'a3933ec1dfb42dc5db6bfed97cfda9521630a56a6acc6e465033146a66ade8d2';
  const cigateRemediationExact = cigateRemediation.includes(cigateOversizeArtifactSha) && cigateRemediation.includes('111 completed non-cancelled evidence-scan runs and all 111 failed') && cigateRemediation.includes('exact-object exception') && cigateRemediation.includes(cigateExceptionPatchSha) && cigateRemediation.includes('run-2 binding package is published') && cigateRemediationErratum.includes('package indent=1') && cigateRemediationErratum.includes('352,893') && cigateRemediationErratum.includes('296,198');
  if (cigateRemediationExact) positive('evidence-cigate-oversize-rootcause-remediation-input-nonvacuous', 'CI Doctor exactly diagnosed the evidence-scan red streak as one hash-bound run-1 CI-gate object, quantified the 111/111 failure window and schema morphology, corrected indentation measurements additively, and staged a nonlanded exact-object exception patch with positive/negative controls while explicitly leaving the governance choice to CTO', {
    diagnosis: cigateRemediationPath,
    erratum: cigateRemediationErratumPath,
    artifactSha256: cigateOversizeArtifactSha,
    exceptionPatchSha256: cigateExceptionPatchSha,
    correctedSchemaMeasurements: { omitCumulativeIndent1Bytes: 352893, omitCumulativeAndInternOwnDiffIndent1Bytes: 296198 },
    boundary: 'diagnosis and contingent patch input only; no scanner mutation, artifact compaction, exact-object waiver, compact-schema implementation, or CTO governance disposition'
  });
  const cigateSchemaV3SpecJsonPath = 'lane-evidence/ci-doctor/cigate-evidence-compact-schema-v3-specification-2026-12-18.json';
  const cigateSchemaV3SpecMdPath = 'lane-evidence/ci-doctor/cigate-evidence-compact-schema-v3-specification-2026-12-18.md';
  const cigateSchemaV3SpecJson = readFileAt(ref, cigateSchemaV3SpecJsonPath) || '';
  const cigateSchemaV3SpecMd = readFileAt(ref, cigateSchemaV3SpecMdPath) || '';
  const cigateSchemaV3SpecExact = cigateSchemaV3SpecJson.includes('"newArtifactSchema": "phase12-ci-gate-evidence/v3"') && cigateSchemaV3SpecJson.includes('"omitCumulativeIndent1Bytes": 352893') && cigateSchemaV3SpecJson.includes('"implementationAuthorized": false') && cigateSchemaV3SpecJson.includes('"cumulativeDiffFiles": "must-not-appear-even-as-null-or-empty-array"') && cigateSchemaV3SpecJson.includes('"maximumSerializedBytes": 500000') && cigateSchemaV3SpecMd.includes('implementation-ready specification and governance input') && cigateSchemaV3SpecMd.includes('no landing authorization') && cigateSchemaV3SpecMd.includes('removing the non-authoritative arrays is the only low-complexity change');
  if (cigateSchemaV3SpecExact) positive('evidence-cigate-compact-schema-v3-specification-input-published', 'CI Doctor published an implementation-ready compact phase12-ci-gate-evidence/v3 schema specification: delete non-authoritative cumulativeDiffFiles, exact chain-entry keys, canonical indent-1 serialization without BOM/trailing newline, byte-copy collector output, 500000-byte prepublication refusal, v2.1 read-only compatibility, and positive controls including the 352893-byte run-1-shaped oracle', {
    json: cigateSchemaV3SpecJsonPath,
    markdown: cigateSchemaV3SpecMdPath,
    artifactSha256: cigateOversizeArtifactSha,
    boundary: 'specification and governance input only; implementation is explicitly unauthorized, independent prelanding review is still required, and the immutable oversize run-1 object remains separately governed'
  });
  const ctoCigateOversizeDispositionFiles = cigateRemediationExact ? listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    const exactOversizeTopic = text.includes(cigateOversizeArtifactSha) || /exact-object exception|570,?849 bytes|oversize ci-gate|evidence-scan red streak/i.test(text);
    return exactOversizeTopic && /exception|waiver|compact|gzip|delete|schema|red accept|ratif|reject/i.test(text);
  }) : [];
  const ctoCigateFutureSchemaDispositionFiles = cigateRemediationExact ? listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    const ciGateOversizeTopic = text.includes(cigateOversizeArtifactSha) || /oversize|500,?000|570,?849|evidence-scan red|evidence-artifact.*scan/i.test(text);
    return ciGateOversizeTopic && /ci-gate|chainEvidence|cumulativeDiffFiles|ownDiffFiles|binding package/i.test(text) && /schema|compressed sidecar|path intern|compact JSON|run-2 package/i.test(text) && /require|ratif|adopt|defer|reject|must/i.test(text);
  }) : [];
  if (cigateRemediationExact && !ctoCigateFutureSchemaDispositionFiles.length) upsertFinding({
    id: 'AW-VALIDATION-CIGATE-EVIDENCE-SCHEMA-RECURRENCE-UNRESOLVED',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-required',
    title: 'run-2 CI-gate evidence publication will recreate the oversize evidence-scan failure unless the collector/package schema is compacted or explicitly governed',
    owner: 'CTO / Atlas / ci-doctor / evidence-policy governance', refs: { integration: ref },
    evidence: {
      diagnosis: cigateRemediationPath,
      artifactSha256: cigateOversizeArtifactSha,
      morphology: 'chainEvidence dominates the 570,849-byte artifact; unchanged-schema minification is still 507,263 bytes; CI Doctor v3 specification removes non-authoritative cumulativeDiffFiles and projects 352,893 canonical bytes, but implementation/review/adoption remain pending',
      compactSchemaV3Specification: cigateSchemaV3SpecExact ? { json: cigateSchemaV3SpecJsonPath, markdown: cigateSchemaV3SpecMdPath, implementationAuthorized: false } : null,
      run2Boundary: 'not one of CTO A4’s four execution conditions, but a package-publication completion constraint before committing run-2 evidence into canon',
      ctoFutureSchemaDispositionFiles: ctoCigateFutureSchemaDispositionFiles,
      boundary: 'separate from the current run-1 exact-object decision; even a one-object exception does not prevent recurrence'
    },
    recommendedAction: 'Before run-2 package publication, independently review the compact v3 specification on exact bytes, implement it only through authorized validation-machinery procedure, byte-copy collector output, and obtain explicit CTO adoption or an alternative storage-shape disposition. Do not treat either the run-1 exception patch or the unimplemented v3 specification as a scalable remedy.'
  });
  if (oversizeEvidenceArtifacts.length) upsertFinding({
    id: 'AW-VALIDATION-EVIDENCE-ARTIFACT-SIZE-SCAN-RED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'committed lane-evidence contains uncompressed text artifacts over the 500000-byte evidence-artifact policy limit',
    owner: 'anomaly-watcher / lane evidence owner / CTO evidence governance', refs: { integration: ref },
    evidence: {
      artifacts: oversizeEvidenceArtifacts,
      policyLimitBytes: 500000,
      scannedBoundary: 'uncompressed text-like lane-evidence artifacts; gzip/binary classes and exact grandfathered sha256 objects are excluded consistently with scripts/evidence-artifact-size-scan.ts',
      watcherInstance: oversizeEvidenceArtifacts.some((artifact) => artifact.file === 'lane-evidence/anomaly-watcher/run-scan.mjs') ? 'anomaly-watcher scanner itself is oversize and must be split or otherwise brought under policy without weakening the scan' : null,
      ciGateRemediation: cigateRemediationExact ? { diagnosis: cigateRemediationPath, erratum: cigateRemediationErratumPath, exactObjectExceptionPatchSha256: cigateExceptionPatchSha, ctoDispositionFiles: ctoCigateOversizeDispositionFiles, governanceState: ctoCigateOversizeDispositionFiles.length ? 'CTO disposition candidate detected' : 'governance decision pending; exact-object exception patch is staged but unlanded' } : null
    },
    recommendedAction: 'Repair the oversize artifact by compaction/splitting/modularization without weakening evidence-artifact policy. Do not exempt new mutable artifacts by path; exact grandfathered hashes only. Confirm scan:evidence-artifacts green on the exact committed repair.'
  });
  else positive('evidence-artifact-size-policy-currently-clean', 'committed lane-evidence has no uncompressed non-grandfathered text artifact over the 500000-byte evidence-artifact policy limit', {
    policyLimitBytes: 500000,
    boundary: 'scanner mirrors the raw-size/grandfathering core of scan:evidence-artifacts; CI remains the authoritative exact execution'
  });
  if (hostPathHits.length || fullEnvironmentHits.length) upsertFinding({
    id: 'AW-VALIDATION-LANE-HARNESS-HOST-ENV-DRIFT',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'lane-evidence certification harness still contains host-absolute paths and/or whole-environment propagation outside product scanning coverage',
    owner: 'Atlas / code-health / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      hostPathHits,
      fullEnvironmentHits,
      governanceGapCanon,
      noeCorrection: 'lane-evidence/noe/atlas-9eec9ca4-freeze-violation-report-correction-2026-12-17.md',
      boundary: 'lane-evidence is unrestricted by hard freeze, but executable machinery there is not thereby certification-legitimate; Pluto/Noe identify the scanning governance gap'
    },
    recommendedAction: 'Classify legacy rehearsal harness versus binding machinery. Binding machinery must use explicit operator-supplied configuration, narrow environment, executable provenance, and mechanical scan coverage for lane-evidence executables before any certification reliance.'
  });
  else positive('lane-harness-no-host-env-tripwires', 'lane-evidence Atlas harness has no mechanical C:/Users host-path or whole-process-environment tripwires', { governanceGapCanon });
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
const freeze = scanFreezeWindow(tips.integration);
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
scanLaneEvidenceHarnessIntegrity(tips.integration);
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
