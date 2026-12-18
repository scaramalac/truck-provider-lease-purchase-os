#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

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

function git(args, options = {}) {
  const traceGit = process.env.AW_TRACE_GIT === '1';
  const started = Date.now();
  if (traceGit) console.error(`[git:start] ${args.join(' ')}`);
  try {
    const stdout = execFileSync('git', args, {
      cwd: repo,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: options.timeout ?? 10000,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    if (traceGit) console.error(`[git:done:${Date.now() - started}ms] ${args.join(' ')}`);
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
  return path.join(diskCacheDir, `${digest}.json`);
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
    fs.mkdirSync(diskCacheDir, { recursive: true });
    fs.writeFileSync(diskCachePath(namespace, key), JSON.stringify({ value }));
  } catch {
  }
}
const reusableTipSources = new Map();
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
function readFileAt(ref, file) {
  const key = `${ref}:${file}`;
  if (readFileAtCache.has(key)) return readFileAtCache.get(key);
  const persistentKey = `show:${key}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', persistentKey);
    if (cached.hit) {
      readFileAtCache.set(key, cached.value);
      return cached.value;
    }
    const reuse = reusableTipSources.get(ref);
    if (reuse && !reuse.changedFiles.has(file)) {
      const reused = diskCacheGet('git', `show:${reuse.prior}:${file}`);
      if (reused.hit) {
        readFileAtCache.set(key, reused.value);
        diskCacheSet('git', persistentKey, reused.value);
        return reused.value;
      }
    }
  }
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
  return git(['merge-base', '--is-ancestor', ancestor, descendant], { allowFailure: true }).ok;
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
      timeout: options.timeout ?? 10000,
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
    if (Date.parse(commit.committedAt) > hardFreezeEnforcementTime && hardFreezeSurfaceFiles.length) {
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
    'lane-evidence/angel/heartbeats.md'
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
      .filter((review) => review.text.includes(sha7) && /\bCLEAN\b|\bCONFORMANT\b|\bCompliant\b/.test(review.text))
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
      const files = commitFileList(commit.sha);
      const generalDocFiles = files.filter((file) => file.startsWith('docs/') && !file.startsWith('docs/evidence/'));
      if (!generalDocFiles.length) continue;
      const diff = commitDiffForPaths(commit.sha, generalDocFiles);
      const strictCertificationSignals = countMatches(diff, /^\+(?!\+\+).*(certification\s+(status|complete|passed|blocked)|\bpin(?:ned|-cut)?\b.{0,80}(sha256|commit|evidence)|sha256|evidence hash|validation\s+(result|status|passed|pass|fail)\b|release[- ]candidate\s+(is|status|ready|passed|validated)|(?<!not )independently verified\b)/gim);
      const implementationStatusSignals = countMatches(diff, /^\+(?!\+\+).*(implemented but not independently verified|awaiting management approval|partially implemented|schema\/service foundation|initial .*implemented|missing\/planned)/gim);
      const traceabilitySurface = generalDocFiles.some((file) => /REQUIREMENTS_TRACEABILITY|ARCHITECTURE-CURRENT-STATE/.test(file));
      if (traceabilitySurface && strictCertificationSignals >= 1) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        if (dischargedByCto) {
          semanticDocsDischarged.push({ sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, generalDocFiles });
          continue;
        }
        const manualReviews = manualDocReviewsFor(commit);
        if (manualReviews.some((review) => review.withinOneHeartbeat)) {
          evidenceAdjacentDocAmbiguous.push({ sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, generalDocFiles, manualReviews, strictHeuristicHeld: true });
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
            manualReviews,
            hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
            scopeRuling: 'lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md'
          },
          recommendedAction: 'Treat as a hard-freeze procedure violation unless CTO explicitly adjudicates otherwise. The mechanical basis is not mere mention of a release-candidate label: the diff repeatedly asserts implementation verification status, test/evidence coverage, or independent-verification state in traceability surfaces.'
        });
      } else if (traceabilitySurface && implementationStatusSignals >= 2) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        const row = { sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, generalDocFiles, manualReviews: manualDocReviewsFor(commit) };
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
      watcherInterpretation: 'current diffs update implementation/test-coverage status prose; they do not publish pin identities, evidence hashes, certification verdicts, or exact validation outcomes. The remaining question is procedural classifier review, not proof of an actual freeze violation',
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

function scanFinancialInvariants(ref) {
  const escrow = readFileAt(ref, 'lib/actions/escrow.ts') || '';
  const payInterest = extractExportedFunction(escrow, 'payEscrowInterestAction');
  if (!payInterest) scanErrors.push({ scan: 'financial-escrow-interest', error: 'payEscrowInterestAction not found' });
  else {
    const seqIndex = payInterest.body.indexOf('max(sequence_number)');
    const lockMatch = payInterest.body.match(/escrow_accounts[\s\S]{0,300}for update/i);
    const lockIndex = lockMatch ? payInterest.body.indexOf(lockMatch[0]) : -1;
    const idempotencyEvidence = payInterest.body.includes('idempotencyKey') && payInterest.body.includes('sourceReference');
    const pass = seqIndex >= 0 && lockIndex >= 0 && lockIndex < seqIndex && idempotencyEvidence;
    if (!pass) upsertFinding({
      id: 'AW-FIN-ESCROW-I1-REGRESSION',
      class: 'financial-integrity', severity: 'critical', status: 'active',
      title: 'payEscrowInterestAction no longer shows account-lock-before-sequence plus idempotency evidence',
      owner: 'product-engineer / Security', refs: { integration: ref },
      evidence: { file: 'lib/actions/escrow.ts', functionLine: lineOf(escrow, payInterest.start), sequenceLine: seqIndex >= 0 ? lineOf(escrow, payInterest.start + seqIndex) : null, lockIndex, idempotencyEvidence },
      recommendedAction: 'Treat as a regression of the adjudicated I-1 remediation; block certification until lock ordering and idempotency are restored and independently reprobed.'
    });
    else positive('financial-escrow-interest-i1', 'payEscrowInterestAction retains escrow account lock before sequence allocation and idempotency-key source lineage', { file: 'lib/actions/escrow.ts', functionLine: lineOf(escrow, payInterest.start), sequenceLine: lineOf(escrow, payInterest.start + seqIndex) });
  }

  const settlements = readFileAt(ref, 'lib/actions/settlements.ts') || '';
  const seqMatches = Array.from(settlements.matchAll(/max\(sequence_number\),0\)\+1/g));
  const escrowLockInSettlements = /escrow_accounts[\s\S]{0,300}for update/i.test(settlements);
  const foundation = readFileAt(ref, 'db/migrations/0001_foundation.sql') || '';
  const uniqueBackstop = foundation.includes('unique (escrow_account_id, sequence_number)');
  if (seqMatches.length > 0 && !escrowLockInSettlements) upsertFinding({
    id: 'AW-FIN-G2-SETTLEMENT-ESCROW-SEQUENCE-RACE',
    class: 'financial-integrity', severity: 'high', status: 'active',
    title: 'settlement-module escrow sequence allocation still lacks escrow_accounts FOR UPDATE locking',
    owner: 'CTO adjudication / product-engineer post-freeze implementation', refs: { integration: ref },
    evidence: {
      file: 'lib/actions/settlements.ts',
      sequenceAllocationLines: seqMatches.map((match) => lineOf(settlements, match.index)),
      uniqueBackstop,
      priorCanon: ['lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md', 'lane-evidence/alva/g2-materiality-refinement-2026-12-17.md'],
      materiality: 'unique constraint prevents corruption but loser can surface raw 23505/rollback in ordinary concurrent operation'
    },
    recommendedAction: 'Track as open financial-integrity adjudication. Post-freeze repair should use a consciously ordered settlement->escrow-account lock before sequence evaluation, with concurrency regression tests.'
  });
  else positive('financial-settlement-escrow-sequence', 'settlement-module sequence allocation is absent or mechanically lock-protected', { sequenceAllocationCount: seqMatches.length, escrowLockInSettlements, uniqueBackstop });

  const migrationFiles = listFilesAt(ref, 'db/migrations').filter((file) => file.endsWith('.sql')).sort().reverse();
  let finalFloorDefinition = null;
  let finalFloorMigration = null;
  for (const file of migrationFiles) {
    const sql = readFileAt(ref, file) || '';
    if (sql.includes('create or replace function assert_settlement_floor_posting_integrity')) {
      finalFloorDefinition = sql;
      finalFloorMigration = file;
      break;
    }
  }
  const floorRequiredFragments = [
    'protected-floor recoupment lines lack an active matching recoupment event',
    'protected-floor recoupment events lack a matching settlement line',
    'protected-floor recoupment lines do not have exactly one active recoupment event'
  ];
  const floorDefinitionPass = Boolean(finalFloorDefinition) && floorRequiredFragments.every((fragment) => finalFloorDefinition.includes(fragment));
  const floorCallLine = firstLineEvidence(settlements, 'assert_settlement_floor_posting_integrity');
  if (!floorDefinitionPass || !floorCallLine) upsertFinding({
    id: 'AW-FIN-PF-EXACTONE-REGRESSION',
    class: 'financial-integrity', severity: 'critical', status: 'active',
    title: 'protected-floor exact-one line/event correspondence control is missing or no longer active',
    owner: 'product-engineer / migration steward', refs: { integration: ref },
    evidence: { finalFloorMigration, floorDefinitionPass, floorCallLine, missingFragments: floorRequiredFragments.filter((fragment) => !finalFloorDefinition?.includes(fragment)) },
    recommendedAction: 'Block certification: restore final symmetric orphan/exactly-one validation and its posting-time call, then rerun negative orphan probes.'
  });
  else positive('financial-protected-floor-exact-one', 'final protected-floor posting integrity function enforces symmetric orphan and exactly-one active-event correspondence', { finalFloorMigration, floorCallLine });

  const approveSettlement = extractExportedFunction(settlements, 'approveSettlementAction');
  const approveException = extractExportedFunction(settlements, 'approveReconciliationExceptionAction');
  const reconciliationApprovalGatePass = Boolean(approveSettlement?.body.includes('reconciliation_records')
    && approveSettlement.body.includes("status in ('open','exception')")
    && approveSettlement.body.includes('reconciliation-unresolved')
    && approveException?.body.includes('dispositionReason')
    && approveException.body.includes("status='exception'")
    && approveException.body.includes("status='approved_exception'"));
  if (!reconciliationApprovalGatePass) upsertFinding({
    id: 'AW-FIN-RECONCILIATION-GATE-REGRESSION',
    class: 'financial-integrity', severity: 'critical', status: 'active',
    title: 'settlement approval no longer mechanically shows the adjudicated hard-block on open/exception reconciliation rows',
    owner: 'product-engineer / CTO', refs: { integration: ref },
    evidence: {
      approveSettlementLine: approveSettlement ? lineOf(settlements, approveSettlement.start) : null,
      approveExceptionLine: approveException ? lineOf(settlements, approveException.start) : null,
      doctrine: 'lane-evidence/cto/settlement-approval-enforcement-adjudication-2026-12-16.md'
    },
    recommendedAction: 'Block certification: restore hard-block, approved_exception disposition path, reason requirement, and non-vacuous regression coverage.'
  });
  else positive('financial-reconciliation-approval-gate', 'settlement approval retains hard-block on open/exception reconciliation rows plus reasoned approved_exception disposition path', {
    approveSettlementLine: lineOf(settlements, approveSettlement.start),
    approveExceptionLine: lineOf(settlements, approveException.start)
  });

  const viktorVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const alvaDisbursementRepro = readFileAt(ref, 'lane-evidence/alva/disbursement-catch-independent-reproduction-2026-12-17.md') || '';
  const viktorDisbursementPass = viktorVerification.includes('disbursement-site catch-binding probe live-fired') && viktorVerification.includes('5/5 PASS');
  const alvaDisbursementPass = alvaDisbursementRepro.includes('INDEPENDENT REPRODUCTION') && alvaDisbursementRepro.includes('PASS (5/5)') && alvaDisbursementRepro.includes('fresh scratch');
  if (viktorDisbursementPass && alvaDisbursementPass) positive('financial-disbursement-catch-binding-independent-pass', 'disbursement-site posting_batches source-unique catch-binding has implementer evidence plus two non-implementer 5/5 reproductions (Viktor and Alva); exact-commit CI binding remains separately gated', {
    viktorReview: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-11',
    alvaReview: 'lane-evidence/alva/disbursement-catch-independent-reproduction-2026-12-17.md',
    exactCommitCiPending: true
  });
  else if (viktorDisbursementPass) positive('financial-disbursement-catch-binding-independent-pass', 'Viktor independently live-fired the disbursement-site posting_batches source-unique catch-binding probe 5/5 PASS, closing the implementer-only separation gap', {
    review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-11'
  });

  const coDataTruth = readFileAt(ref, 'lane-evidence/dana/co-data-truth-verification-2026-12-18.md') || '';
  const coRevisionLineageFailed = coDataTruth.includes('CO01 revision/correction lineage') && coDataTruth.includes('FAIL — canon acceptance evidence absent / implementation incomplete');
  const coLatentVoidPathFailed = coDataTruth.includes('CO01 latent revision-void path consistency') && coDataTruth.includes('FAIL — static contradiction in unreachable path');
  const coBroadReplayGapFailed = coDataTruth.includes('CO04 universal replay scale / broad financial leakage bridge') && coDataTruth.includes('FAIL — evidence gap');
  const coNarrowPositivePass = coDataTruth.includes('Executed positive controls — PASS within narrow pure/mock scope') && coDataTruth.includes('55/55 tests passed');
  if (coNarrowPositivePass) positive('financial-co-data-truth-narrow-positive-controls', 'Dana CO01/CO04 tranche executed narrow pure/mock positive controls: CSV parser integrity, revision/entity-sensitive identity keys, exact integer-cent control totals, fail-closed validation primitives, plus 10/10 datatruck and 55/55 integration contract/reconciliation unit tests', {
    evidence: 'lane-evidence/dana/co-data-truth-verification-2026-12-18.md',
    boundary: 'no local DB-backed import, unique-constraint, RLS, approval-state, or settlement-linkage execution; these are not certification evidence'
  });
  if (coRevisionLineageFailed || coLatentVoidPathFailed || coBroadReplayGapFailed) upsertFinding({
    id: 'AW-FIN-CO01-CO04-DATA-TRUTH-REVISION-REPLAY-GAPS',
    class: 'financial-integrity', severity: 'high', status: 'active',
    title: 'Dana CO01/CO04 data-truth tranche independently documents revision/correction lineage failure, a latent void-path key inconsistency, and broad replay/financial-leakage evidence gaps',
    owner: 'product-engineer / financial-integrity owner / CTO', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/dana/co-data-truth-verification-2026-12-18.md',
      executionHead: '07f3983ab814d113f7dd269689500e95a7997567 with zero product-surface diff through b4149fc1 per Dana continuity statement',
      failedOrOpenItems: {
        revisionCorrectionLineage: coRevisionLineageFailed ? 'correction fields exist but runtime correction use is absent; divergent revision mappings are explicitly rejected as requiring unavailable schema support; mapping uniqueness omits revision; no revision-chain ordering/correction execution evidence found' : null,
        latentVoidPath: coLatentVoidPathFailed ? 'freight voided_by_id is constrained as a freight_transactions foreign key, while the unreachable approval-path update supplies actorUserId; classified latent because divergent revisions fail closed upstream' : null,
        broadReplayAndLeakageBridge: coBroadReplayGapFailed ? 'no evidence for broad canon-scale replay, bank/restricted-cash ingestion, or exact earned/invoiced/collected bridge' : null
      },
      corroboratedPositiveScope: coNarrowPositivePass ? 'narrow pure/mock primitives pass; DB runtime behavior remains inconclusive locally' : null,
      nonClaimBoundary: 'this is not an active production incident claim; it is a financial/data-truth implementation and evidence-gap anomaly against CO01/CO04 canon'
    },
    recommendedAction: 'Treat revision/correction lineage and broad replay/bridge closure as financial-integrity fast-follow work outside the frozen primary batch unless CTO rules otherwise. Require DB-backed scratch-estate probes for exact replay, divergent revision rejection, cross-batch duplicates, control-total rollback, unmapped identity failure, and lineage assertions before any CO01/CO04 closure claim.'
  });

  const coCapital = readFileAt(ref, 'lane-evidence/dana/co-financial-health-capital-verification-2026-12-18.md') || '';
  const coCapitalDeep = readFileAt(ref, 'lane-evidence/dana/co-capital-lifecycle-deep-verification-2026-12-18.md') || '';
  const coCapitalPositivePass = coCapital.includes('Executed positive controls — PASS within narrow pure scope') && coCapital.includes('36/36 tests');
  const coCapitalDeepPositivePass = coCapitalDeep.includes('deep positive probe passed all five control groups') && coCapitalDeep.includes('CO03 exact ownership principal model') && coCapitalDeep.includes('CO07 exact acquisition/reconditioning cost vector');
  const coCapitalEvidenceGaps = coCapital.includes('Generic deterministic annual-flow NPV/IRR/payback acceptance surface') && coCapital.includes('Duplicate acquisition invoice control') && coCapital.includes('FAIL — evidence gap');
  if (coCapitalPositivePass) positive('financial-co03-co07-capital-narrow-positive-controls', 'Dana CO03/CO07 tranche executed narrow pure positive controls for ownership arithmetic, missing-data boundaries, capital formation, a 15-truck equipment-portfolio regression, and related-party financing validation, corroborated by 36/36 Vitest tests', {
    evidence: 'lane-evidence/dana/co-financial-health-capital-verification-2026-12-18.md',
    boundary: 'no local DB-backed reversal restoration, unique/exclusion constraint, RLS, settlement-journal, overlap, or production activation execution; static surfaces are implementation-presence only'
  });
  if (coCapitalDeepPositivePass) positive('financial-co03-co07-deep-pure-vector-controls', 'Dana deep CO03/CO07 tranche upgraded ownership-principal and acquisition-cost vectors from adjacent/static evidence to executed pure controls, including exact $32k/40-week ownership movement and exact $64k landed-cost vector; dispute/appeal machinery is stronger than text-only but DB runtime remains unexecuted', {
    evidence: 'lane-evidence/dana/co-capital-lifecycle-deep-verification-2026-12-18.md',
    positiveProbeSha256: '3a55038f7150b1308546198e5ae7d1fbecc485b5790ff44f526c47b5f493ad4f',
    staticProbeSha256: 'dfcb942a67bb7309e5b56a2c98498b73ef24ee42f60af34c9849a119ce4a6116',
    boundary: 'narrow pure/static evidence only; no DB-backed reversal, dispute, RLS, overlap, migration, UI, or production behavior executed locally'
  });
  if (coCapitalEvidenceGaps) upsertFinding({
    id: 'AW-FIN-CO03-CO07-CAPITAL-ACQUISITION-REPLAY-GAPS',
    class: 'financial-integrity', severity: 'medium', status: 'tracked-evidence-gap',
    title: 'Dana deep CO03/CO07 verification leaves canonical capital-scenario, acquisition-invoice, asset-export, lifecycle-enforcement, and DB-runtime proof gaps open',
    owner: 'product-engineer / financial-integrity owner / CTO', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/dana/co-financial-health-capital-verification-2026-12-18.md',
      deepReview: coCapitalDeepPositivePass ? 'lane-evidence/dana/co-capital-lifecycle-deep-verification-2026-12-18.md' : null,
      positiveProgress: coCapitalDeepPositivePass ? 'exact ownership principal vector and exact acquisition-cost vector now executed through pure product functions; performance dispute machinery has real schema/actions but remains locally DB-inconclusive' : null,
      explicitGaps: {
        genericNpvIrrPayback: coCapitalDeep.includes('generic annual-flow NPV/IRR/payback scenario contract') && coCapitalDeep.includes('FAIL — evidence gap remains') ? 'scenario registry rejects unsupported generic project cash-flow input; specialized monthly equipment-group machinery is not the generic canon contract' : 'specialized monthly equipment-group portfolio machinery is not evidence of the generic deterministic annual-flow acceptance surface',
        duplicateAcquisitionInvoice: coCapitalDeep.includes('duplicate acquisition invoice control') && coCapitalDeep.includes('FAIL — evidence gap remains') ? 'no acquisition-invoice field/control found in equipment acquisition schema; ancillary invoice uniqueness remains adjacent only' : 'zero invoice occurrences in the equipment-acquisition migration; ancillary invoice uniqueness is adjacent rather than exact proof',
        reversalRestoration: 'strong reversal constraints/actions/tests exist, but Dana still could not execute DB-backed payment reversal restoration, journals, RLS, or migration behavior locally',
        vinAndOverlap: 'unique-VIN/title and trigger/exclusion-constraint surfaces exist, but conflicting-VIN/title and concurrent overlap behavior remain DB-inconclusive',
        assetLineageExport: coCapitalDeep.includes('asset lineage/cost-basis export') ? 'append-only equipment history/acquisition component schema exist, but canonical export, depreciation, carrying amount, lienholder, and placed-in-service surfaces remain absent/incomplete' : null,
        lifecycleFairnessAndStress: coCapitalDeep.includes('financial-stress prohibition as operational enforcement') ? 'exact business-health weights and technical financial-stress enforcement remain evidence gaps; dispute/appeal machinery is adjacent-surface/runtime-inconclusive' : null,
        estimatedResaleSpread: coCapitalDeep.includes('estimated resale spread characterization') ? '$16k spread can be derived from outputs, but no first-class canonical spread/not-realized-income field was found' : null
      },
      boundary: 'Dana explicitly classifies these as evidence gaps or inconclusive runtime behavior, not proven product defects; no product mutation is authorized by the evidence'
    },
    recommendedAction: 'Keep CO03/CO07 open. Fast-follow should execute the Dana deep matrix in order: DB-backed reversal restoration/journals/RLS, duplicate acquisition invoice plus conflicting VIN/title/overlap/related-party blocking, contractor dispute independent review, unsupported-rent negative path, scenario audit, and only then generic annual-flow NPV/IRR/payback/downside/residual/missing-cost fixtures if implementation is authorized.'
  });

  const coConsolidated = readFileAt(ref, 'lane-evidence/dana/co01-co20-consolidated-gap-summary-2026-12-18.md') || '';
  if (coConsolidated.includes('No CO currently has a complete canon-compliance PASS')) positive('financial-co01-co20-consolidated-gap-index-published', 'Dana published a consolidated CO01–CO20 evidence index with explicit verdict boundaries, strongest positive evidence, unresolved canon gaps, cross-cutting blockers, and recommended verification order', {
    evidence: 'lane-evidence/dana/co01-co20-consolidated-gap-summary-2026-12-18.md',
    boundary: 'evidence index only; not certification, release, or pinned binding validation'
  });
  if (coConsolidated.includes('No CO currently has a complete canon-compliance PASS') && coConsolidated.includes('Outcome/value infrastructure is absent')) upsertFinding({
    id: 'AW-FIN-CO01-CO20-NO-COMPLETE-CANON-PASS',
    class: 'financial-integrity', severity: 'medium', status: 'tracked-evidence-gap',
    title: 'consolidated CO01–CO20 verification still has zero complete canon-compliance PASSes; outcome/value, hybrid, automation, commercial, and DB-runtime evidence remain broadly absent or inconclusive',
    owner: 'CTO / product-engineer / financial-integrity owner / verification lanes', refs: { integration: ref },
    evidence: {
      summary: 'lane-evidence/dana/co01-co20-consolidated-gap-summary-2026-12-18.md',
      crossCuttingBlockers: ['runtime evidence boundary for DB/RLS/migration/reversal/import/KPI/production behavior', 'canonical hybrid domain design-only for CO11–CO15', 'financial truth narrower than canon', 'outcome/value infrastructure absent for CO09/CO19', 'automation/commercial layers planning-marker-only for CO16–CO18', 'security assurance incomplete without exact-SHA live-fire and production activation evidence'],
      positiveBoundary: 'several narrow arithmetic/pure/static controls are executed, but Dana explicitly does not claim any CO is fully canon compliant',
      anomalyBoundary: 'this is an acceptance/evidence-gap anomaly, not automatic proof of product defect in later-gated scopes'
    },
    recommendedAction: 'Use Dana’s recommended verification order after the frozen batch path stabilizes: DB-backed CO01/04 and CO03/07 matrices first, then CO06, approved hybrid implementation verification, automation/commercial implementation verification, outcome-ledger verification, and exact-SHA live-fire assurance. Do not allow narrow positive controls to be overread as CO closure.'
  });

  return {
    escrowInterestControl: Boolean(payInterest),
    settlementSequenceAllocationCount: seqMatches.length,
    settlementEscrowAccountLockPresent: escrowLockInSettlements,
    uniqueBackstop,
    floorDefinitionPass,
    floorCallLine,
    reconciliationApprovalGatePass
  };
}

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
  if (laneEvidenceOnMain.length) upsertFinding({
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

function scanBindingRcState(ref) {
  const ctoAdjudication = readFileAt(ref, 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md') || '';
  const viktorVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const seedSource = readFileAt(ref, 'scripts/seed.ts') || '';
  const atlasFiles = listFilesAt(ref, 'lane-evidence/atlas');
  const reprovisionTranscripts = atlasFiles.filter((file) => /reprovision[-_]transcript|migration[-_]transcript/i.test(file));
  const provisioningRulePresent = ctoAdjudication.includes('reprovision') && ctoAdjudication.includes('complete migration transcript');
  const provisioningDefectCorroborated = viktorVerification.includes('Provisioning freshness FAIL') && viktorVerification.includes('0246+0247');
  if (provisioningRulePresent && provisioningDefectCorroborated && reprovisionTranscripts.length === 0) upsertFinding({
    id: 'AW-RC-BINDING-PROVISIONING-STALE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'binding certification database is corroborated stale against pin migrations 0246/0247 and no reprovision transcript artifact is present',
    owner: 'Atlas; CTO certification gate', refs: { integration: ref },
    evidence: {
      ctoAdjudication: 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md',
      viktorVerification: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md',
      permanentRule: 'binding certification DB must be provisioned or migrated-forward at the pin with complete migration transcript preserved as certification evidence',
      missingPinMigrations: ['0246', '0247'],
      reprovisionTranscripts
    },
    recommendedAction: 'Do not treat any binding-RC run as certification evidence until the database is reprovisioned/migrated forward at the exact pin and the complete transcript is preserved in lane evidence.'
  });
  else if (provisioningRulePresent && reprovisionTranscripts.length) positive('rc-binding-reprovision-transcript-present', 'binding reprovision/migration transcript artifact is present', { reprovisionTranscripts });

  const realDomainSeeds = ['info@truckprovider.com'].filter((needle) => seedSource.includes(needle));
  const purityRulePresent = ctoAdjudication.includes('every email at every tier is @example.invalid') && ctoAdjudication.includes('no exceptions');
  const syntheticSweepV1Proposal = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md') || '';
  const syntheticSweepV1Sha = ((syntheticSweepV1Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticSweepV2Proposal = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md') || '';
  const syntheticSweepV2Sha = ((syntheticSweepV2Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticSweepProposal = syntheticSweepV2Proposal || syntheticSweepV1Proposal;
  const syntheticSweepSha = syntheticSweepV2Sha || syntheticSweepV1Sha;
  const syntheticSweepVersion = syntheticSweepV2Sha ? 'v2' : syntheticSweepV1Sha ? 'v1' : null;
  const syntheticSweepV1FailedUniversal = Boolean(syntheticSweepV1Sha && (readFileAt(ref, 'lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md') || '').includes(syntheticSweepV1Sha) && (readFileAt(ref, 'lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md') || '').includes('FAIL as the claimed universal synthetic-email closure'));
  const syntheticSweepAlvaReview = readFileAt(ref, 'lane-evidence/alva/synthetic-email-sweep-semantic-review-2026-12-17.md') || '';
  const syntheticSweepV1ExactRotationPass = Boolean(syntheticSweepV1Sha && syntheticSweepAlvaReview.includes(syntheticSweepV1Sha) && syntheticSweepAlvaReview.includes('PASS on the assigned exact-bytes semantic axis') && syntheticSweepAlvaReview.includes('explicit non-closure caveat'));
  const syntheticSweepPortalVerification = readFileAt(ref, 'lane-evidence/avatar/email-sweep-portal-completeness-verification.md') || '';
  const syntheticSweepV2PortalCorroborated = syntheticSweepPortalVerification.includes('v2 patch re-verification') && syntheticSweepPortalVerification.includes('portal-critical scope **unchanged and still complete**');
  const syntheticMatrixRepinProposal = readFileAt(ref, 'lane-evidence/noe/synthetic-email-matrix-repin-companion-proposal-2026-12-17.md') || '';
  const syntheticMatrixRepinSha = ((syntheticMatrixRepinProposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticMatrixRepinStaged = Boolean(syntheticMatrixRepinSha && (syntheticMatrixRepinProposal.includes('batch material only') || syntheticMatrixRepinProposal.includes('Evidence-only batch companion')));
  const syntheticValidatorReview = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-independent-review-2026-12-17.md') || '';
  const syntheticValidatorFailed = syntheticValidatorReview.includes('Verdict: FAIL for batch inclusion as a certification control') && syntheticValidatorReview.includes('multiline `insert into users`');
  const syntheticValidatorV3NoeReview = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-v3-independent-review-2026-12-17.md') || '';
  const syntheticValidatorV3SecurityReview = readFileAt(ref, 'lane-evidence/security-reviewer/validator-v3-complementary-review-2026-12-18.md') || '';
  const validatorV3Sha = '05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e';
  const syntheticValidatorV3DualCovered = syntheticValidatorV3NoeReview.includes(validatorV3Sha) && syntheticValidatorV3NoeReview.includes('Verdict: PASS') && syntheticValidatorV3SecurityReview.includes(validatorV3Sha) && syntheticValidatorV3SecurityReview.includes('PASS for validator-v3 complementary non-static axes');
  const syntheticSweepStaged = Boolean(syntheticSweepSha && (syntheticSweepProposal.includes('batch material only') || syntheticSweepProposal.includes('Evidence-only batch candidate')) && (syntheticSweepVersion === 'v2' || syntheticSweepProposal.includes('41 exact `info@truckprovider.com` literals')));
  const syntheticReferencePaths = syntheticSweepSha ? Array.from(new Set(gitGrepAt(ref, syntheticSweepSha, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const syntheticIndependentReviewFiles = syntheticReferencePaths.filter((file) => !/^lane-evidence\/(noe|anomaly-watcher|cto)\//.test(file) && !/heartbeats\.md$/.test(file));
  const syntheticIndependentPassFiles = syntheticIndependentReviewFiles.filter((file) => /verdict[^\n]{0,140}\bPASS\b/i.test(readFileAt(ref, file) || ''));
  const syntheticIndependentFailFiles = syntheticIndependentReviewFiles.filter((file) => /verdict[^\n]{0,140}\bFAIL\b/i.test(readFileAt(ref, file) || ''));
  if (syntheticMatrixRepinStaged) positive('rc-synthetic-email-matrix-repin-companion-staged', 'Noe published the narrow Gate-C matrix re-pin companion for synthetic-email sweep v2; exact combined implementer validation reports matrix control green, 2 annotated negative controls, typecheck/eslint/apply checks green', {
    proposal: 'lane-evidence/noe/synthetic-email-matrix-repin-companion-proposal-2026-12-17.md',
    patchSha256: syntheticMatrixRepinSha,
    companionToSweepSha256: syntheticSweepSha,
    boundary: 'Noe authored both sweep and companion, so CI Doctor/QA independent re-review of the exact pair remains mandatory; final composed-byte matrix/estate validation still required'
  });
  if (syntheticValidatorV3DualCovered) positive('synthetic-email-estate-validator-v3-dual-complementary-pass', 'validator v3 supersedes the failed v1 context-window design: Noe exact-bytes PASS plus Security complementary non-static axes PASS reproduce static scan, focused tests, scratch DB estate, negative canary sensitivity, and reverse cleanliness', {
    patchSha256: validatorV3Sha,
    noePass: 'lane-evidence/noe/synthetic-email-estate-validator-v3-independent-review-2026-12-17.md',
    securityComplementaryPass: 'lane-evidence/security-reviewer/validator-v3-complementary-review-2026-12-18.md',
    restrictions: ['static-only scanning remains non-certifying', 'database estate plus committed canary required on exact candidate', 'OBS-1 legal-template identity remains separately adjudicated']
  });
  if (syntheticValidatorFailed && !syntheticValidatorV3DualCovered) upsertFinding({
    id: 'AW-VALIDATION-SYNTHETIC-EMAIL-VALIDATOR-CONTEXT-EVASION',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'synthetic-email estate validator failed independent review: multiline insert context evades detection with zero violations',
    owner: 'QA validator implementer / Noe or delegated independent reviewer', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/noe/synthetic-email-estate-validator-independent-review-2026-12-17.md',
      reviewedSha256: '7a9a3be5cbefd4749824d771c0a2b9b705d90b0ddfc53ab88587d3558722080d',
      zeroFindingProbe: 'ordinary.actor@example.com in a realistically formatted multiline insert into users was neither counted nor flagged; validator still reported pass/0 violations',
      rootCause: 'fixed line-distance/context-window heuristic rather than fail-closed SQL/identity classification',
      batchImpact: 'the validator cannot currently certify the synthetic estate even though the narrow matrix re-pin companion itself is not invalidated; direct scans/database evidence or corrected validator are required'
    },
    recommendedAction: 'Do not use the current validator as certification evidence. Correct it structurally to treat every non-example.invalid identity email in active user/contractor/test arrangement surfaces as a violation unless explicitly machine-classified as a negative control or non-identity fixture; add the multiline insert probe as a positive control and obtain fresh independent PASS.'
  });
  if (syntheticSweepStaged) positive('rc-synthetic-email-universal-sweep-staged', syntheticSweepVersion === 'v2' ? 'Noe published synthetic-email sweep v2 superseding the FAILed v1 closure claim: ordinary settlement synthetic actors rotate to @example.invalid and the two remaining auth-control-plane @example.com probes are explicitly classified; independent exact-bytes semantic review is still required' : 'Noe published a freeze-compliant synthetic-email sweep candidate covering all 41 exact real-domain owner literals across 31 files; independent review distinguishes the mechanically correct exact-literal rotation from the still-unproven universal-closure claim', {
    proposal: syntheticSweepVersion === 'v2' ? 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md' : 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md',
    patchSha256: syntheticSweepSha,
    version: syntheticSweepVersion,
    supersedesV1Sha256: syntheticSweepVersion === 'v2' ? syntheticSweepV1Sha : null,
    independentReview: syntheticIndependentFailFiles.length ? { failedFiles: syntheticIndependentFailFiles } : syntheticIndependentPassFiles.length ? { passFiles: syntheticIndependentPassFiles } : 'pending exact-bytes semantic review',
    v1ExactRotationIndependentPass: syntheticSweepV1ExactRotationPass ? 'lane-evidence/alva/synthetic-email-sweep-semantic-review-2026-12-17.md PASSes v1 only on the exact-bytes literal-rotation axis while explicitly confirming non-closure of universality' : null,
    v2PortalScopeCorroboration: syntheticSweepV2PortalCorroborated ? 'Avatar static portal re-verification: v2 portal-critical scope unchanged/complete; contractor-portal 1/1, contractor-ui 1/1, legal-signing 4/4 rotations, zero substitution leakage in portal specs' : null,
    unexecutedControls: 'fresh database seed, R24-DB canary, owner sign-in/MFA path, portal-critical e2e battery, lifecycle/runtime/performance harness consumers, and scratch negative-canary probe remain exact-candidate/authorized-host controls'
  });
  if (purityRulePresent && realDomainSeeds.length) upsertFinding({
    id: 'AW-RC-SYNTHETIC-EMAIL-PURITY-OPEN',
    class: 'forbidden-pattern', severity: 'high', status: syntheticSweepStaged ? 'tracked-active-repair' : 'active',
    title: syntheticSweepStaged
      ? syntheticMatrixRepinStaged
        ? 'synthetic estate still seeds a real-domain owner email; sweep v2 plus matrix re-pin companion are staged as the repair pair but exact-pair independent re-review, corrected estate validation, batch landing, and runtime canaries remain open'
        : syntheticIndependentFailFiles.length
          ? 'synthetic estate still seeds a real-domain owner email; sweep v2 semantic estate closure passed but exact patch failed batch readiness because it omitted the required Gate-C matrix re-pin'
          : syntheticIndependentPassFiles.length
            ? 'synthetic estate still seeds a real-domain owner email; universal sweep candidate has independent PASS but still requires batch landing and end-to-end canary proof'
            : 'synthetic estate still seeds a real-domain owner email; universal sweep candidate is staged but lacks independent exact-bytes review, batch landing, and end-to-end canary proof'
      : 'synthetic estate still seeds a real-domain owner email despite the permanent no-exemption purity rule',
    owner: 'product-engineer sweep owner; QA verifies canary', refs: { integration: ref },
    evidence: {
      ctoAdjudication: 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md',
      seedSource: 'scripts/seed.ts',
      realDomainSeeds,
      permanentRule: 'in synthetic estates every email at every tier is @example.invalid; violations are defects, not configuration choices',
      canary: 'produce-freeze-members.mjs syntheticEmailDomainOnly structural check',
      stagedRepair: syntheticSweepStaged ? {
        proposal: syntheticSweepVersion === 'v2' ? 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md' : 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md',
        patchSha256: syntheticSweepSha,
        version: syntheticSweepVersion,
        implementerValidation: syntheticSweepVersion === 'v2' ? 'zero production-shaped literals, zero @synthetic.test identities, 41 exact synthetic.owner rotations, only annotated auth negative controls plus non-identity scanner fixture remain; typecheck/apply-check pass; QA validator in disposable archive reports 2 negative controls and 0 violations' : 'zero remaining exact literals in app/lib/db/scripts/tests on patched tree, 24/24 focused non-DB tests, typecheck and apply-check pass',
        v1FailureSuperseded: syntheticSweepVersion === 'v2' && syntheticSweepV1FailedUniversal ? 'v1 exact owner-literal rotation was mechanically correct but FAILed as universal closure for residual @synthetic.test actors and unclassified negative controls; v2 claims to close exactly those defects' : null,
        v1ExactRotationIndependentPass: syntheticSweepV1ExactRotationPass ? 'Alva independently PASSed v1 only as a pure exact-bytes literal rotation: 41/41 replacements, zero non-email byte changes, cross-surface consistency; this is necessary-component evidence, not universal-closure evidence' : null,
        v2PortalStaticCorroboration: syntheticSweepV2PortalCorroborated ? 'Avatar verified v2 portal scope unchanged/complete; runtime portal execution remains gated' : null,
        matrixRepinCompanion: syntheticMatrixRepinStaged ? {
          patchSha256: syntheticMatrixRepinSha,
          exactRepair: 'updates helper body pin to bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309 and approved domain set to example.invalid',
          implementerCombinedValidation: 'matrix control green; estate validator static-only green in implementer archive; typecheck/eslint/apply checks green',
          independenceBoundary: 'Noe authored both sweep and companion, so exact pair still requires independent CI Doctor/QA re-review and final composed-byte validation'
        } : null,
        estateValidatorState: syntheticValidatorFailed ? 'QA estate validator is independently FAILed for multiline-context evasion; its green output cannot certify the pair' : 'estate validator review pending or absent',
        reviewBoundary: syntheticSweepVersion === 'v2' ? (syntheticMatrixRepinStaged ? 'CI Doctor semantic/negative-control review PASSed the estate scope but FAILed exact v2 batch readiness for the missing matrix re-pin; companion now claims exactly that narrow repair and the pair needs fresh exact-bytes independent review' : 'CI Doctor semantic/negative-control review PASSed the estate scope but FAILed exact v2 batch readiness because the matrix re-pin is absent') : 'independent semantic review adjudicated the exact owner-literal rotation mechanically correct, but found the candidate incomplete as universal synthetic-estate closure; DB/runtime canaries remain unexecuted',
        independentFailure: syntheticIndependentFailFiles.length ? 'independent review FAILed the current exact sweep artifact; inspect referenced review canon before batch use' : null,
        independentPassFiles: syntheticIndependentPassFiles,
        independentFailFiles: syntheticIndependentFailFiles
      } : null
    },
    recommendedAction: syntheticSweepStaged ? (syntheticMatrixRepinStaged ? 'Do not land directly. Treat sweep v2 plus the matrix re-pin companion as one exact repair pair: obtain independent exact-bytes re-review, correct or bypass the failed estate validator with structural/direct evidence, adjudicate scanner/matrix interactions on final assembled bytes, then execute fresh seed, owner sign-in/MFA, portal/runtime consumers, and R24-DB/negative-canary proof at exact SHA.' : syntheticIndependentFailFiles.length ? 'Do not batch v2 alone: the semantic estate scope is closed, but exact batch readiness FAILed for the missing Gate-C matrix re-pin. Use the narrow companion repair or equivalent exact artifact, then obtain fresh independent exact-bytes PASS and runtime canary proof.' : 'Do not land directly. Obtain independent exact-bytes semantic review of the staged sweep, include it in the authoritative batch with scanner allowance-hash interaction adjudicated on final assembled bytes, then execute fresh seed, owner sign-in/MFA, portal/runtime consumers, and R24-DB/negative-canary proof at exact SHA.') : 'Sweep all synthetic-estate real-domain references to example.invalid and re-prove the canary end to end; do not exempt the owner identity.'
  });
  else if (purityRulePresent) positive('rc-synthetic-email-purity-source-clean', 'canon seed source no longer contains the adjudicated real-domain owner email');
}


function scanBatchCandidateState(ref) {
  const batchTable = readFileAt(ref, 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md') || '';
  const registration = readFileAt(ref, 'lane-evidence/code-health/batch-candidate-registration-2026-12-17.md') || '';
  const migrationCiProposal = readFileAt(ref, 'lane-evidence/qa-engineer/migration-list-governance-ci-wiring-proposal-2026-12-17.md') || '';
  const oracleMoneyProposal = readFileAt(ref, 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-proposal-2026-12-17.md') || '';
  const oracleWiringProposal = readFileAt(ref, 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-proposal-2026-12-17.md') || '';
  const migrationEolProposal = readFileAt(ref, 'lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md') || '';
  const migrationEolPlutoReview = readFileAt(ref, 'lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md') || '';
  const migrationEolCodeHealthReview = readFileAt(ref, 'lane-evidence/code-health/qa-migration-eol-hardening-review-2026-12-17.md') || '';
  const migrationEolCodeHealthAmendment = readFileAt(ref, 'lane-evidence/code-health/qa-migration-eol-review-amendment-2026-12-17.md') || '';
  const migrationEolCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/migration-eol-hardening-review-2026-12-17.md') || '';
  const migrationEolV2Validation = readFileAt(ref, 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md') || '';
  const qaHeartbeats = readFileAt(ref, 'lane-evidence/qa-engineer/heartbeats.md') || '';
  const migrationEolV2QaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md') || '';
  const migrationEolV2CodeHealthReview = readFileAt(ref, 'lane-evidence/code-health/migration-eol-v2-review-2026-12-17.md') || '';
  const settlementReview = readFileAt(ref, 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md') || '';
  const complianceOracleReview = readFileAt(ref, 'lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md') || '';
  const complianceOracleWiringReview = readFileAt(ref, 'lane-evidence/compliance/v5-oracle-manifest-wiring-canon-review-2026-12-17.md') || '';
  const matrixV2Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v2-response-2026-12-17.md') || '';
  const matrixV2Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v2-review-2026-12-17.md') || '';
  const matrixV3Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v3-response-2026-12-17.md') || '';
  const matrixV3Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v3-review-2026-12-17.md') || '';
  const matrixV4Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v4-response-2026-12-17.md') || '';
  const matrixV4Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v4-review-2026-12-17.md') || '';
  const matrixV5Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v5-response-2026-12-17.md') || '';
  const matrixV5Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v5-review-2026-12-17.md') || '';
  const matrixV6Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v6-response-2026-12-17.md') || '';
  const matrixV6Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v6-review-2026-12-17.md') || '';
  const matrixV7Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v7-response-2026-12-17.md') || '';
  const matrixV7Review = readFileAt(ref, 'lane-evidence/noe/matrix-gmr3-v7-independent-review-2026-12-17.md') || '';
  const matrixGmr3DeferSupport = readFileAt(ref, 'lane-evidence/pluto/gmr3-defer-decision-support-2026-12-17.md') || '';
  const fmCiClosureReviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md') || '';
  const fmViktorCiAddendumBatch = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md') || '';
  const settlementCtoRulingBatch = readFileAt(ref, 'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md') || '';
  const gatecHashOnlyQaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/gate-c-hash-only-independent-replay-2026-12-17.md') || '';
  const scannerV19CiReview = readFileAt(ref, 'lane-evidence/ci-doctor/scanner-v19-review-2026-12-17.md') || '';
  const scannerPlutoResidualBatch = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const batchCompositionInput = readFileAt(ref, 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md') || '';
  const batchCompositionInputV2 = readFileAt(ref, 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md') || '';
  const batchCompositionPreflight = readFileAt(ref, 'lane-evidence/noe/batch-composition-preflight-2026-12-17.md') || '';
  const batchCompositionPreflightCurrent = batchCompositionPreflight.includes('scan-365-366-373-text-correction-ci-doctor-v2.patch') && batchCompositionPreflight.includes('settlement-matrix-line-repin-companion-2026-12-17.patch') && batchCompositionPreflight.includes('gatec-registry-synthetic-email-repin-companion-2026-12-17.patch') && batchCompositionPreflight.includes('exact 13-patch clean rehearsal') && batchCompositionPreflight.includes('273/273');
  const latestBatchCompositionInput = batchCompositionInputV2 || batchCompositionInput;
  const latestBatchCompositionIsV2 = Boolean(batchCompositionInputV2);
  const batchManifestCandidate = readFileAt(ref, 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md') || '';
  const batchGateStatus = readFileAt(ref, 'lane-evidence/noe/batch-gate-status-2026-12-17.md') || '';
  const batchOperationManifestDraft = readFileAt(ref, 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json') || '';
  const obs1DecisionGap = readFileAt(ref, 'lane-evidence/noe/cto-obs1-decision-gap-2026-12-18.md') || '';
  const obs1Ruling = readFileAt(ref, 'lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md') || '';
  const outboundRecipientProbe = readFileAt(ref, 'lane-evidence/security-reviewer/outbound-recipient-guardrail-probe-2026-12-18.md') || '';
  const pinRestrictionsDraftV3Batch = readFileAt(ref, 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md') || '';
  const pinRestrictionsV3PlutoVerificationBatch = readFileAt(ref, 'lane-evidence/pluto/pin-restrictions-draft-v3-verification-2026-12-18.md') || '';
  const pinRestrictionsV3SecurityCheckBatch = readFileAt(ref, 'lane-evidence/security-reviewer/pin-restrictions-v3-antidilution-check-2026-12-18.md') || '';
  const pinRestrictionsV3VerifiedBatch = pinRestrictionsV3PlutoVerificationBatch.includes('Verdict: PASS') && pinRestrictionsV3SecurityCheckBatch.includes('strictly stronger than v1');
  const obs1Disposed = obs1Ruling.includes('This ruling disposes of OBS-1') && obs1Ruling.includes('not a synthetic-estate purity violation') && obs1Ruling.includes('outbound-recipient guardrail probe');
  const outboundRecipientGuardrailPassed = outboundRecipientProbe.includes('Verdict: PASS') && outboundRecipientProbe.includes('No outbound recipient resolution path sources from legal document content') && outboundRecipientProbe.includes('zero outbound transmission mechanisms');
  const assemblyHold = readFileAt(ref, 'lane-evidence/noe/release-tester-assembly-hold-2026-12-18.md') || '';
  const assemblyWindowAuthorization = readFileAt(ref, 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md') || '';
  const stagingAbortRebuildRuling = readFileAt(ref, 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md') || '';
  const originalAssemblyWindowOpen = assemblyWindowAuthorization.includes('CTO ASSEMBLY WINDOW OPEN') && assemblyWindowAuthorization.includes('Release Tester is authorized to create exactly one staging branch now') && assemblyWindowAuthorization.includes('operations 1-14 including validator v3');
  const replacementAssemblyWindowOpen = stagingAbortRebuildRuling.includes('Replacement assembly window is OPEN') && stagingAbortRebuildRuling.includes('op0 + ops1-13, excluding op14');
  const op13ScratchValidation = readFileAt(ref, 'lane-evidence/noe/op13-only-scratch-recomposition-validation-2026-12-18.md') || '';
  const postcompactionOp13Rehearsal = readFileAt(ref, 'lane-evidence/noe/postcompaction-op13-scan-rehearsal-2026-12-18.md') || '';
  const autocrlfExactByteHazard = readFileAt(ref, 'lane-evidence/ci-doctor/staging-0371-windows-autocrlf-exact-byte-hazard-2026-12-18.md') || '';
  const assemblyWindowOpen = originalAssemblyWindowOpen || replacementAssemblyWindowOpen;
  const activeAssemblyWindowAuthPath = replacementAssemblyWindowOpen ? 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md' : 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md';
  const assemblyWindowAuthPath = 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md';
  const assemblyWindowAuthCommit = assemblyWindowOpen ? (lines(git(['log', '-1', '--format=%H', ref, '--', assemblyWindowAuthPath], { allowFailure: true }).stdout)[0] || null) : null;
  const postWindowLaneEvidenceStatusByCommit = assemblyWindowAuthCommit ? laneEvidenceNameStatusRange(assemblyWindowAuthCommit, ref) : new Map();
  const postWindowLaneEvidenceNumstatByCommit = assemblyWindowAuthCommit ? laneEvidenceNumstatRange(assemblyWindowAuthCommit, ref) : new Map();
  const postWindowLaneEvidenceShas = [...postWindowLaneEvidenceStatusByCommit.keys()];
  const postWindowLaneEvidenceMutationByCommit = laneEvidenceMutationEntriesForCommits(postWindowLaneEvidenceShas, postWindowLaneEvidenceStatusByCommit, postWindowLaneEvidenceNumstatByCommit);
  const postWindowLaneEvidenceCommits = postWindowLaneEvidenceShas.map((sha) => {
    const change = postWindowLaneEvidenceStatusByCommit.get(sha) || { epoch: null, subject: '', entries: [] };
    return { sha, epoch: change.epoch, subject: change.subject, files: change.entries.map((entry) => entry.file), laneEvidenceNumstat: postWindowLaneEvidenceNumstatByCommit.get(sha) || [] };
  });
  const postWindowNonLockEvidenceWrites = postWindowLaneEvidenceCommits.filter((commit) => !/lock|emergency|assembly-window|assembly window open begin staging|staging.*confirm/i.test(commit.subject) && !commit.files.some((file) => /assembly-window-open-trigger|write-lock|lock-record|emergency/i.test(file)));
  const postWindowNonAdditiveEvidenceWrites = postWindowNonLockEvidenceWrites.map((commit) => ({
    ...commit,
    mutatingEntries: postWindowLaneEvidenceMutationByCommit.get(commit.sha) || []
  })).filter((commit) => commit.mutatingEntries.length);
  const postWindowActionableNonAdditiveEvidenceWrites = postWindowNonAdditiveEvidenceWrites.filter((commit) => !(
    commit.sha === 'd1ace73ca87fb49d9b132b37e29334453f644662'
    && commit.mutatingEntries.every((entry) => ['lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json', 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz'].includes(entry.file))
  ));
  const postWindowCtoSubjectWithoutCtoFile = postWindowLaneEvidenceCommits.filter((commit) => /^cto(?:\s*[:(]|\s+(?:decision|ruling|adjudicate|adjudication)\b)/i.test(commit.subject) && !commit.files.some((file) => file.startsWith('lane-evidence/cto/')));
  const postWindowRtSubjectWithoutRtFile = postWindowLaneEvidenceCommits.filter((commit) => /^release-tester\s*:/i.test(commit.subject) && !commit.files.some((file) => file.startsWith('lane-evidence/release-tester/')));
  const laneEvidenceAdditivityRuling = readFileAt(ref, 'lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md') || '';
  const laneEvidenceAdditivityClarified = laneEvidenceAdditivityRuling.includes('Additive lane-evidence writes do not invalidate staging') && laneEvidenceAdditivityRuling.includes('exact bytes, not of lane-evidence quiescence');
  const gmr3DeferRuling = readFileAt(ref, 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md') || '';
  const gmr3ValidatorScopeRuling = readFileAt(ref, 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md') || '';
  const gmr3ImportProxyGap = readFileAt(ref, 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-import-proxy-2026-12-18.md') || '';
  const gmr3ImportProxyGapOpen = gmr3ImportProxyGap.includes('nonregistered import proxy channel') && gmr3ImportProxyGap.includes('finite approved dependency registry') && gmr3ImportProxyGap.includes('zero constructible fixture-integrity bypass');
  const gmr3CapabilityInventoryGap = readFileAt(ref, 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-capability-inventory-2026-12-18.md') || '';
  const gmr3CapabilityInventoryGapOpen = gmr3CapabilityInventoryGap.includes('capability policy is not finite enough') && gmr3CapabilityInventoryGap.includes('Object.setPrototypeOf') && gmr3CapabilityInventoryGap.includes('process.env') && gmr3CapabilityInventoryGap.includes('Proxy');
  const gmr3PreimplementationHold = readFileAt(ref, 'lane-evidence/noe/code-health-gmr3-preimplementation-hold-request-2026-12-18.md') || '';
  if (gmr3PreimplementationHold.includes('do not publish immutable auditor v3 bytes yet') && gmr3PreimplementationHold.includes('Hold at design clarification')) positive('batch-gmr3-implementation-held-before-one-cycle-spend', 'Noe explicitly instructed Code Health to hold immutable GM-R3 auditor-v3 bytes pending specification adjudication, reducing the risk of wasting the single implementation cycle on known design gaps', {
    hold: 'lane-evidence/noe/code-health-gmr3-preimplementation-hold-request-2026-12-18.md',
    boundary: 'coordination request only, not a CTO ruling; does not affect primary staging composition'
  });
  const obs1LegalTemplateUnresolved = obs1DecisionGap.includes('OBS-1 legal-template identity unresolved') && obs1DecisionGap.includes('blocking for universal synthetic-estate certification unless CTO explicitly adjudicates') && !obs1Disposed;
  const stagingAssemblyBlocked = !assemblyWindowOpen && (batchGateStatus.includes('| staging assembly | **BLOCKED**') || batchGateStatus.includes('| staging assembly | **AMBER') || (assemblyHold.includes('Do **not** create, write, push, or apply to a staging branch yet') && !obs1Disposed));
  const migrationCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/migration-list-ci-wiring-review-2026-12-17.md') || '';
  const migrationCiPlutoReview = readFileAt(ref, 'lane-evidence/pluto/migration-list-ci-wiring-review-PASS-2026-12-17.md') || '';
  const migrationCiDualPass = migrationCiDoctorReview.includes('Verdict: PASS') && migrationCiDoctorReview.includes('610e844bd3593583') && migrationCiPlutoReview.includes('PASS') && migrationCiPlutoReview.includes('610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56');
  const settlementQaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/settlement-isolation-independent-replay-2026-12-17.md') || '';
  const scan373SemanticReview = readFileAt(ref, 'lane-evidence/noe/scan-373-semantic-review-2026-12-17.md') || '';
  const combinedScanPatchFile = 'lane-evidence/ci-doctor/scan-365-366-373-text-correction-ci-doctor-v2.patch';
  const combinedScanPatchText = readFileAt(ref, combinedScanPatchFile);
  const combinedScanValidation = readFileAt(ref, 'lane-evidence/ci-doctor/scan-365-366-373-text-correction-v2-validation-2026-12-17.md') || '';
  const combinedScanShaFromValidation = ((combinedScanValidation.match(/Canonical LF patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const combinedScanPatchSha256 = combinedScanPatchText ? crypto.createHash('sha256').update(Buffer.from(combinedScanPatchText, 'utf8')).digest('hex') : null;
  const combinedScanStaged = Boolean(combinedScanPatchText && combinedScanShaFromValidation && combinedScanPatchSha256 === combinedScanShaFromValidation && combinedScanValidation.includes('implementer evidence only'));
  const combinedScanHashReferences = combinedScanPatchSha256
    ? [...new Set(lines(git(['grep', '-l', combinedScanPatchSha256.slice(0, 20), ref, '--', 'lane-evidence'], { allowFailure: true }).stdout).map((line) => line.slice(line.indexOf(':') + 1)))]
    : [];
  const combinedScanReviewCandidates = combinedScanHashReferences
    .filter((file) => !/^lane-evidence\/(ci-doctor|anomaly-watcher|cto|swarm-bot)\//.test(file) && !/heartbeats\.md$/.test(file) && /review|verification/i.test(file))
    .map((file) => ({ file, lane: file.split('/')[1] || null, text: readFileAt(ref, file) || '' }));
  const combinedScanIndependentPassFiles = combinedScanReviewCandidates.filter((review) => /scan-365|scan-366|scan-373|combined/i.test(review.text) && /(?:^|\n)\s*(?:#+\s*)?verdict[^\n]{0,160}\bPASS\b/i.test(review.text)).map((review) => review.file);
  const combinedScanIndependentFailFiles = combinedScanReviewCandidates.filter((review) => /scan-365|scan-366|scan-373|combined/i.test(review.text) && /(?:^|\n)\s*(?:#+\s*)?verdict[^\n]{0,160}\bFAIL\b/i.test(review.text)).map((review) => review.file);
  const rtG24RepairNoticeBatch = readFileAt(ref, 'lane-evidence/release-tester/rt-g24v-01-repair-closure-2026-12-17.md') || '';
  const syntheticSweepV1ProposalBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md') || '';
  const syntheticSweepV1ShaBatch = ((syntheticSweepV1ProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticSweepV2ProposalBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md') || '';
  const syntheticSweepV2ShaBatch = ((syntheticSweepV2ProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticMatrixRepinProposalBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-matrix-repin-companion-proposal-2026-12-17.md') || '';
  const syntheticMatrixRepinShaBatch = ((syntheticMatrixRepinProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticMatrixRepinStagedBatch = Boolean(syntheticMatrixRepinShaBatch && syntheticMatrixRepinProposalBatch.includes('Evidence-only batch companion'));
  const gatecRegistryRepinProposalBatch = readFileAt(ref, 'lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-proposal-2026-12-17.md') || '';
  const gatecRegistryRepinShaBatch = ((gatecRegistryRepinProposalBatch.match(/sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const gatecRegistryRepinStagedBatch = Boolean(gatecRegistryRepinShaBatch && gatecRegistryRepinProposalBatch.includes('evidence-only batch candidate'));
  const gatecRegistryRepinPlutoPassBatch = readFileAt(ref, 'lane-evidence/pluto/gatec-synthetic-email-repin-review-PASS-2026-12-17.md') || '';
  const gatecRegistryRepinPass = Boolean(gatecRegistryRepinShaBatch && gatecRegistryRepinPlutoPassBatch.includes(gatecRegistryRepinShaBatch) && gatecRegistryRepinPlutoPassBatch.includes('Verdict: PASS'));
  const validatorV3ProposalBatch = readFileAt(ref, 'lane-evidence/pluto/synthetic-email-estate-validator-v3-proposal-2026-12-17.md') || '';
  const validatorV3ShaBatch = ((validatorV3ProposalBatch.match(/sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || '05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e';
  const validatorV3StagedBatch = Boolean(validatorV3ShaBatch && validatorV3ProposalBatch.includes('batch'));
  const validatorV3NoePassBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-v3-independent-review-2026-12-17.md') || '';
  const validatorV3SecurityPassBatch = readFileAt(ref, 'lane-evidence/security-reviewer/validator-v3-complementary-review-2026-12-18.md') || '';
  const validatorV3DualCoveredBatch = validatorV3NoePassBatch.includes(validatorV3ShaBatch) && validatorV3NoePassBatch.includes('Verdict: PASS') && validatorV3SecurityPassBatch.includes(validatorV3ShaBatch) && validatorV3SecurityPassBatch.includes('PASS for validator-v3 complementary non-static axes');
  const syntheticValidatorIndependentReviewBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-independent-review-2026-12-17.md') || '';
  const syntheticValidatorFailedBatch = syntheticValidatorIndependentReviewBatch.includes('Verdict: FAIL for batch inclusion as a certification control') && syntheticValidatorIndependentReviewBatch.includes('multiline `insert into users`');
  const settlementMatrixRepinProposalBatch = readFileAt(ref, 'lane-evidence/noe/settlement-matrix-line-repin-companion-proposal-2026-12-17.md') || '';
  const settlementMatrixRepinShaBatch = ((settlementMatrixRepinProposalBatch.match(/sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const settlementMatrixRepinStagedBatch = Boolean(settlementMatrixRepinShaBatch && settlementMatrixRepinProposalBatch.includes('evidence-only batch candidate'));
  const settlementMatrixRepinPlutoPassBatch = readFileAt(ref, 'lane-evidence/pluto/settlement-matrix-line-repin-review-PASS-2026-12-17.md') || '';
  const settlementMatrixRepinSecurityPassBatch = readFileAt(ref, 'lane-evidence/security-reviewer/settlement-matrix-repin-second-review-2026-12-18.md') || '';
  const settlementMatrixRepinFirstPass = Boolean(settlementMatrixRepinShaBatch && settlementMatrixRepinPlutoPassBatch.includes(settlementMatrixRepinShaBatch) && settlementMatrixRepinPlutoPassBatch.includes('Verdict: PASS'));
  const settlementMatrixRepinSecondPass = Boolean(settlementMatrixRepinShaBatch && settlementMatrixRepinSecurityPassBatch.includes(settlementMatrixRepinShaBatch) && settlementMatrixRepinSecurityPassBatch.includes('Verdict: PASS'));
  const settlementMatrixRepinDualPass = settlementMatrixRepinFirstPass && settlementMatrixRepinSecondPass;
  const syntheticSweepProposalBatch = syntheticSweepV2ProposalBatch || syntheticSweepV1ProposalBatch;
  const syntheticSweepShaBatch = syntheticSweepV2ShaBatch || syntheticSweepV1ShaBatch;
  const syntheticSweepVersionBatch = syntheticSweepV2ShaBatch ? 'v2' : syntheticSweepV1ShaBatch ? 'v1' : null;
  const syntheticSweepStagedBatch = Boolean(syntheticSweepShaBatch && (syntheticSweepProposalBatch.includes('batch material only') || syntheticSweepProposalBatch.includes('Evidence-only batch candidate')));
  const complianceOracleScopeInput = readFileAt(ref, 'lane-evidence/compliance/v5-oracle-batch-scope-compliance-input-2026-12-17.md') || '';
  const oracleScopeDecisionSupport = readFileAt(ref, 'lane-evidence/pluto/v5-oracle-batch-scope-decision-support-2026-12-17.md') || '';
  const oracleDeferRecommended = oracleScopeDecisionSupport.includes('Recommendation: DEFER BOTH artifacts') && oracleScopeDecisionSupport.includes('one paired fast-follow item');
  const ciCnEndToEndReviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-cicn-repair-verification-2026-12-17.md') || '';
  const viktorCiCnAmendmentBatch = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-CN-END-TO-END-AMENDMENT.md') || '';
  const viktorArmanReReviewBatch = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md') || '';
  const ciCnContainmentRereviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.md') || '';
  const ciCnRepairsVerifiedBatch = viktorArmanReReviewBatch.includes('repairs are correct and verified') && viktorArmanReReviewBatch.includes('ARMAN-CN-4') && viktorArmanReReviewBatch.includes('lib/rc-g24-uat-rollup.ts');
  const ciCnExtendedContainmentFailedBatch = ciCnContainmentRereviewBatch.includes('Verdict:** **FAIL') && ciCnContainmentRereviewBatch.includes('extended-length inside-repo spelling bypasses containment');
  const syntheticSweepReviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md') || '';
  const syntheticSweepReferencePathsBatch = syntheticSweepShaBatch ? Array.from(new Set(gitGrepAt(ref, syntheticSweepShaBatch, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const syntheticSweepReviewCandidatesBatch = syntheticSweepReferencePathsBatch
    .filter((file) => !/^lane-evidence\/(noe|anomaly-watcher|cto|swarm-bot)\//.test(file) && !/heartbeats\.md$/.test(file))
    .map((file) => ({ file, text: readFileAt(ref, file) || '' }));
  const syntheticSweepIndependentPassFilesBatch = syntheticSweepReviewCandidatesBatch.filter((review) => /synthetic-email|email sweep|universal sweep/i.test(review.text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(review.text)).map((review) => review.file);
  const syntheticSweepIndependentFailFilesBatch = syntheticSweepReviewCandidatesBatch.filter((review) => /synthetic-email|email sweep|universal sweep/i.test(review.text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(review.text)).map((review) => review.file);
  const rtG24PlutoSemanticPassBatch = readFileAt(ref, 'lane-evidence/pluto/rt-g24v01-semantic-primary-review-PASS-2026-12-17.md') || '';
  const scannerV24DirectiveBatch = readFileAt(ref, 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md') || '';
  const plutoScannerReviewBatch = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const ctoDocs = listFilesAt(ref, 'lane-evidence/cto')
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ file, text: readFileAt(ref, file) || '' }));

  const matrixV2Sha = ((matrixV2Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV2Present = Boolean(matrixV2Sha && matrixV2Response.includes('matrix-gmr3-v2.patch') && matrixV2Response.includes('Supersedes `matrix-gmr3-v1.patch`'));
  const matrixV3Sha = ((matrixV3Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV3Present = Boolean(matrixV3Sha && matrixV3Response.includes('matrix-gmr3-v3.patch') && matrixV3Response.includes('Supersedes v2'));
  const matrixV4Sha = ((matrixV4Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV4Present = Boolean(matrixV4Sha && matrixV4Response.includes('matrix-gmr3-v4.patch') && matrixV4Response.includes('Supersedes v3'));
  const matrixV5Sha = ((matrixV5Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV5Present = Boolean(matrixV5Sha && matrixV5Response.includes('matrix-gmr3-v5.patch') && matrixV5Response.includes('Supersedes v4'));
  const matrixV5DisclosedNonclosure = matrixV5Present && matrixV5Response.includes('Mixed concatenation') && matrixV5Response.includes('remains open');
  const matrixV5FailedClosure = Boolean(matrixV5Sha && matrixV5Review.includes(matrixV5Sha) && /FAIL/i.test(matrixV5Review));
  const matrixV5PassedClosure = Boolean(matrixV5Sha && matrixV5Review.includes(matrixV5Sha) && /verdict[^\n]{0,100}\bPASS\b/i.test(matrixV5Review) && !matrixV5Review.includes('PASS-with'));
  const matrixV6Sha = ((matrixV6Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV6Present = Boolean(matrixV6Sha && matrixV6Response.includes('matrix-gmr3-v6.patch') && matrixV6Response.includes('Supersedes v5'));
  const matrixV6FailedClosure = Boolean(matrixV6Sha && matrixV6Review.includes(matrixV6Sha) && /FAIL/i.test(matrixV6Review));
  const matrixV6PassedClosure = Boolean(matrixV6Sha && matrixV6Review.includes(matrixV6Sha) && /verdict[\s\S]{0,160}\bPASS\b/i.test(matrixV6Review) && !matrixV6Review.includes('PASS-with'));
  const matrixV7Sha = ((matrixV7Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV7Present = Boolean(matrixV7Sha && matrixV7Response.includes('matrix-gmr3-v7.patch') && matrixV7Response.includes('Supersedes v6'));
  const matrixV7FailedClosure = Boolean(matrixV7Sha && matrixV7Review.includes(matrixV7Sha) && /Verdict:\s*FAIL/i.test(matrixV7Review));
  const matrixGmr3DeferRecommended = matrixGmr3DeferSupport.includes('Recommendation: DEFER GM-R3 matrix hardening') && matrixGmr3DeferSupport.includes('A current-batch v8 iteration is **not** justified');
  const batchCompositionProbePassed = latestBatchCompositionIsV2
    ? batchCompositionInputV2.includes('chained patch application') && batchCompositionInputV2.includes('PASS, all seven patch artifacts') && batchCompositionInputV2.includes('typecheck') && batchCompositionInputV2.includes('mechanically composable')
    : batchCompositionInput.includes('PASS for all seven patches') && batchCompositionInput.includes('No mechanical conflict');
  const matrixV2FailedClosure = matrixV2Review.includes('Verdict:** **FAIL as GM-R closure') && matrixV2Review.includes('afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0');
  if (matrixV2Present) positive('batch-matrix-gmr3-v1-withdrawn-v2-published', 'GM-R3 matrix v1 is explicitly withdrawn; v2 replaces partial dataflow with broader prohibition-based hardening and closes the shorthand-alias hole pre-review', {
    v2PatchSha256: matrixV2Sha,
    caveat: matrixV2FailedClosure ? 'independent CI Doctor review FAILed v2 as closure: mechanically clean partial hardening only, not batchable as GM-R closure' : 'no independent review yet; implementer validation only'
  });
  const matrixV3FailedClosure = Boolean(matrixV3Sha && matrixV3Review.includes(matrixV3Sha) && matrixV3Review.includes('FAIL — do not batch v3'));
  const matrixV4FailedClosure = Boolean(matrixV4Sha && matrixV4Review.includes(matrixV4Sha) && /FAIL/i.test(matrixV4Review));
  const matrixV4PassedClosure = Boolean(matrixV4Sha && matrixV4Review.includes(matrixV4Sha) && /verdict[^\n]{0,100}\bPASS\b/i.test(matrixV4Review));
  if (matrixV7Present) {
    positive('batch-matrix-gmr3-v7-channel-closure-attempt-published', 'GM-R3 matrix v7 superseded v6 and attempted structural computed-access/destructuring closure plus scan-cost repair before independent review', {
      v7PatchSha256: matrixV7Sha,
      implementerVerification: '59/59 focused controls, real-tree zero violations, typecheck PASS, measured scan-cost repair',
      independentReview: matrixV7FailedClosure ? 'Noe exact-bytes independent review FAILed v7' : 'independent exact-bytes review pending'
    });
    if (gmr3DeferRuling.includes('GM-R3 matrix hardening: DEFER RATIFIED') && gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign')) positive('batch-matrix-gmr3-defer-and-one-cycle-redesign-ratified', 'CTO ratified GM-R3 defer with pin restrictions/final exact-tree compensating audit, then approved exactly one exact-corpus restricted redesign implementation+review cycle under finite hash-bound legacy pin register conditions', {
      deferRuling: 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md',
      redesignRuling: 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md',
      boundary: 'if redesign is not dual-PASS before staging assembly completes, primary batch proceeds with restriction; failed redesign makes restriction permanent'
    });
    if (gmr3ImportProxyGapOpen) upsertFinding({
      id: 'AW-BATCH-GMR3-EXACT-CORPUS-IMPORT-PROXY-GAP',
      class: 'validation-evidence', severity: 'high', status: 'tracked-design-gap',
      title: 'GM-R3 exact-corpus redesign specification still has a constructible nonregistered first-party import proxy bypass before the single implementation cycle',
      owner: 'CTO / Pluto / Code Health implementer', refs: { integration: ref },
      evidence: {
        designGap: 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-import-proxy-2026-12-18.md',
        bypassShape: 'a registered arrangement-helper imports a nonregistered first-party proxy module that performs fixture mutation/capability acquisition; the import is a witness under current literal-nonregistered rules and the proxy is outside the audited corpus',
        requiredClosure: 'finite approved dependency registry binding importer/specifier/resolved target bytes and role, or at minimum fail-closed treatment for unpinned nonregistered first-party dynamic imports',
        requiredPositiveControl: 'registered helper imports an existing resolvable nonregistered proxy containing mutation/capability payload and auditor must emit a stable hard finding',
        race: 'CTO allowed exactly one implementation+review cycle; implementing before amendment risks consuming that cycle on a known nonclosure'
      },
      recommendedAction: 'CTO/Pluto must amend the ratified specification/handoff to close the dependency-proxy boundary or explicitly narrow the acceptance threat model before Code Health implementation reliance. Do not treat the current exact-corpus spec as satisfying zero constructible fixture-integrity bypass.'
    });
    if (gmr3CapabilityInventoryGapOpen) upsertFinding({
      id: 'AW-BATCH-GMR3-CAPABILITY-INVENTORY-SPEC-GAP',
      class: 'validation-evidence', severity: 'high', status: 'tracked-design-gap',
      title: 'GM-R3 exact-corpus one-cycle specification lacks a finite capability inventory; executable probes show setPrototypeOf, process.env mutation, and Proxy interposition zero-finding classes',
      owner: 'CTO / Pluto / Code Health implementer', refs: { integration: ref },
      evidence: {
        designGap: 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-capability-inventory-2026-12-18.md',
        liveFireEvidence: {
          setPrototypeOf: 'direct Object.setPrototypeOf prototype-chain mutation exited 0/pass/0 findings in auditor v2 probe',
          processEnvMutation: 'process.env.GM_R3_ORDER mutation exited 0/pass/0 findings',
          proxyInterposition: 'new Proxy order-dependent interposition exited 0/pass/0 findings',
          nonVacuity: 'Object.getPrototypeOf positive control exited 1/fail/1 finding'
        },
        currentCorpusInventory: '17 registered files; 16 Object.entries data-copy uses; zero other Object static/process/Proxy/Reflect/globalThis uses in the pre-batch reference inventory, making a finite allowlist feasible',
        requiredAmendment: 'finite capability allowlist/prohibition inventory with explicit positive controls for setPrototypeOf, process namespace mutation, and Proxy adjudication before immutable v3 bytes',
        oneCycleRisk: 'CTO allowed exactly one implementation+review cycle; leaving these boundaries implicit invites a structurally forced FAIL after immutable handoff'
      },
      recommendedAction: 'Keep Code Health held. CTO/Pluto must amend or explicitly narrow the specification before implementation reliance; at minimum fail closed on all non-pinned Object/process/Reflect/Proxy/globalThis/constructor/prototype/module/state mutation surfaces and require nonzero positive controls for the probed zero-finding classes.'
    });
    if (matrixV7FailedClosure) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V7-CLOSURE-FAILED-DEFER-PENDING',
      class: 'validation-evidence', severity: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign') ? 'medium' : 'high', status: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign') ? 'tracked-fast-follow' : 'tracked-active-repair',
      title: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign')
        ? 'GM-R3 v7 failed independent review; CTO-ratified one-cycle exact-corpus redesign and final compensating audit are now the controlled path'
        : matrixGmr3DeferRecommended
          ? 'GM-R3 matrix v7 failed independent review; Pluto recommends primary-batch defer with explicit pin restrictions, but CTO scope ruling is still required'
          : 'GM-R3 matrix v7 failed independent review; computed-destructuring capability acquisition remains zero-finding',
      owner: 'Code Health implementer / Pluto prober / independent non-implementer reviewer / final pin owner', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v7-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v7.patch',
        patchSha256: matrixV7Sha,
        independentReview: 'lane-evidence/noe/matrix-gmr3-v7-independent-review-2026-12-17.md',
        blockingProbe: 'const k = String.fromCharCode(...constructor...); const { [k]: c1 } = []; const { [k]: F } = c1; F(...) reaches Array constructor then Function constructor with zero violations',
        rootCause: 'v7 closes computed keys in ElementAccessExpression but not ComputedPropertyName inside BindingElement destructuring; acquisition positions therefore bypass the numeric-only/read-only boundary',
        deferRuling: gmr3DeferRuling ? 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md: pin restriction plus Pluto final exact-tree compensating audit are mandatory; fast-follow requires class-wide acceptance criteria before implementation' : null,
        redesignRuling: gmr3ValidatorScopeRuling ? 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md: exact-corpus restricted redesign approved for exactly one implementation+review cycle; failure makes the pin restriction permanent' : null,
        requiredFastFollowBoundary: 'finite explicit hash-bound legacy pin register must publish with redesign; no product-surface construction enters primary batch; batch may proceed with restriction if not dual-PASS before staging assembly completes'
      },
      recommendedAction: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign')
        ? 'Do not treat v7 as certified. Execute exactly one design-reset implementation/review cycle under the CTO handoff contract, run Pluto final exact-tree compensating audit before landing, and carry GM-R3 restrictions verbatim or stricter in the pin until redesign is dual-PASS and exact-tree verified.'
        : matrixGmr3DeferRecommended
          ? 'CTO must explicitly accept or reject defer. If accepted, pin restrictions must state GM-R3 is not certified as adversarially complete, final exact-tree audit must verify no active forbidden acquisition forms in registered files, and any matrix-touching final patch must be audited on assembled bytes.'
          : 'Do not batch v7 or record GM-R3 closure. Either defer explicitly with restrictions/compensating audit or require a class-wide redesign with independent adversarial PASS.'
    });
  }
  if (matrixV6Present && !matrixV7Present) {
    positive('batch-matrix-gmr3-v6-acquisition-closures-published', 'GM-R3 matrix v6 supersedes v5 and closes destructuring plus enumeration-primitive capability acquisition channels with implementer 55/55 controls, while retaining the disclosed mixed-concat/exotic-construction ceiling', {
      v6PatchSha256: matrixV6Sha,
      supersedesV5Sha256: matrixV5Sha,
      implementerVerification: '55/55 focused controls incl. real-tree zero violations and typecheck PASS',
      closedChannels: ['BindingElement destructuring acquisition of capability properties, shorthand/renamed/nested forms', 'enumeration/definition primitives getOwnPropertyNames/getOwnPropertyDescriptor/getOwnPropertySymbols/defineProperty/defineProperties across property-access, destructuring, literal, and template channels'],
      disclosedResiduals: ['mixed concatenation remains a documented syntactic dead-end', 'exotic multi-step constructions remain outside claimed syntactic totality; certification-file review is final control']
    });
    upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V6-NONCLOSURE-RESIDUAL',
      class: 'validation-evidence', severity: matrixV6FailedClosure ? 'high' : 'medium', status: 'tracked-active-repair',
      title: matrixV6FailedClosure ? 'GM-R3 matrix v6 failed independent review and still carries the implementer-disclosed nonclosure ceiling' : 'GM-R3 matrix v6 closes two acquisition channels but is not a closure candidate as written: mixed-concat/exotic-construction residuals remain disclosed',
      owner: 'Code Health / CI Doctor or delegated reviewer / CTO scope adjudicator', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v6-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v6.patch',
        patchSha256: matrixV6Sha,
        supersedesV5Sha256: matrixV5Sha,
        positiveProgress: 'destructured constructor chains and enumeration-primitive acquisition now have positive controls; all v2-v5 probe controls remain in 55/55 suite',
        disclosedOpenChannels: ['mixed concatenation such as capability-prefix literal plus variable remains open because blanket concatenation prohibition false-fires legitimate test-data construction', 'simple-identifier computed keys can still carry dynamically constructed constructor strings through array join, slice, charcode synthesis, replace, or other unbounded string derivation unless the computed-key channel itself is eliminated or soundly modeled', 'exotic multi-step dynamic-language constructions remain outside claimed syntactic totality'],
        independentReview: matrixV6FailedClosure ? 'independent review FAILed exact v6 bytes' : matrixV6PassedClosure ? 'independent PASS present, but scope/acceptability of disclosed residuals still requires explicit CTO adjudication' : 'no independent exact-bytes review of v6 found; CI Doctor\'s exact v5 review FAILed destructuring/simple-computed-key channels that v6 only partially claims to close',
        whyItMatters: 'v6 is useful hardening but cannot be recorded as GM-R3 closure while the implementer admits constructions that can still synthesize capability access outside the syntactic prohibition set'
      },
      recommendedAction: 'Do not record GM-R3 as closed by v6. Independent exact-bytes review must probe v6 adversarially, and CTO must explicitly accept/defer the bounded residual ceiling or require elimination of dynamic computed access in pinned arrangement-helper surfaces before closure/batch credit.'
    });
  }
  if (matrixV5Present) {
    positive('batch-matrix-gmr3-v5-template-capability-published', 'GM-R3 matrix v5 supersedes failed v4 and closes the disclosed template-literal capability-construction residual, while honestly documenting mixed string concatenation as an open syntactic dead-end', {
      v5PatchSha256: matrixV5Sha,
      supersedesV4Sha256: matrixV4Sha,
      implementerVerification: '53/53 focused controls incl. real-tree zero violations and typecheck PASS',
      disclosedResidual: 'mixed concatenation such as capability-prefix literal plus variable remains open because blanket string concatenation prohibition false-fires legitimate test-data construction'
    });
    if (!matrixV6Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V5-NONCLOSURE-RESIDUAL',
      class: 'validation-evidence', severity: matrixV5FailedClosure ? 'high' : 'medium', status: 'tracked-active-repair',
      title: matrixV5FailedClosure ? 'GM-R3 matrix v5 failed independent review and already carries an implementer-disclosed mixed-concat nonclosure residual' : 'GM-R3 matrix v5 is not a closure candidate as written: implementer discloses mixed-concat capability construction as still open',
      owner: 'Code Health / CI Doctor or delegated reviewer / CTO scope adjudicator', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v5-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v5.patch',
        patchSha256: matrixV5Sha,
        positiveProgress: 'template-literal capability construction is closed with exact static-skeleton matching; v2/v3/v4 probe controls remain in 53/53 suite',
        disclosedOpenChannel: 'mixed concatenation such as `construct` plus a variable can still synthesize capability names into simple-identifier computed keys; implementer documents that blanket concatenation prohibition is false-positive-prohibitive',
        implementerCeiling: 'fully exotic multi-step dynamic-language constructions remain outside claimed syntactic totality; review is asserted as final control',
        independentReview: matrixV5FailedClosure ? 'CI Doctor FAILed exact v5 bytes' : matrixV5PassedClosure ? 'independent PASS present, but scope/acceptability of the disclosed residual still requires explicit CTO adjudication' : 'no independent exact-bytes review found',
        whyItMatters: 'GM-R3 closure cannot be claimed merely because the patch is useful hardening; the residual is an admitted zero-finding construction channel in the reviewed arrangement-helper threat class'
      },
      recommendedAction: 'Do not record GM-R3 as closed by v5. CTO must either explicitly accept/defer the bounded mixed-concat residual as a reviewed-control ceiling, or require a design that eliminates dynamic computed access in pinned arrangement-helper surfaces. Independent exact-bytes review is still required before any batch inclusion.'
    });
  }
  if (matrixV4Present) {
    positive('batch-matrix-gmr3-v4-channel-elimination-published', 'GM-R3 matrix v4 supersedes failed v3 by eliminating constructor-chain input channels and deleting the Object.freeze exemption rather than shape-patching the prior bypasses', {
      v4PatchSha256: matrixV4Sha,
      supersedesV3Sha256: matrixV3Sha,
      implementerVerification: '52/52 focused controls including constructor-chain and monkeypatched/shadowed-freeze probes; real-tree zero violations; typecheck pass',
      independentReview: matrixV4FailedClosure ? 'CI Doctor FAILed v4 exact bytes' : matrixV4PassedClosure ? 'CI Doctor PASSed v4 exact bytes at patch level' : 'no independent exact-bytes review found',
      disclosedResiduals: ['template-literal capability construction remains a bounded disclosed residual', 'fully exotic dynamic-language prototype-chain constructions are disclosed as review-surface ceiling rather than claimed totality']
    });
    if (matrixV4FailedClosure && !matrixV5Present && !matrixV6Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V4-CLOSURE-FAILED',
      class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
      title: 'GM-R3 matrix v4 failed independent closure review; GM-R3 remains unclosed',
      owner: 'Code Health / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        review: 'lane-evidence/ci-doctor/matrix-gmr3-v4-review-2026-12-17.md',
        patchSha256: matrixV4Sha,
        positiveReproduction: '52/52 focused matrix tests and typecheck PASS; direct constructor-chain and monkeypatched/shadowed-freeze probes fire',
        blockingClasses: matrixV4Review.includes('CI-GMR3V4-1') ? ['simple-identifier computed keys remain an unbounded dynamic-capability grammar because identifier values can synthesize constructor through char codes, slicing, join, concatenation, or templates', 'positive controls do not cover the admitted key-binding residual; all five CI Doctor key-derivation probes reportedly produce zero findings'] : ['independent review FAILed v4 exact bytes; inspect reviewer canon for residual classes'],
        requiredV5Direction: ['do not enumerate string-producing shapes', 'prohibit computed member access wholesale in pinned arrangement-helper surfaces except exact adjudicated real-tree indexing forms', 'or refactor legitimate rows[i]/attempts[winnerIndex] uses so dynamic computed access is unnecessary', 'a genuinely bounded constant-value model is the only alternative and partial string-shape patching is insufficient'],
        priorFailures: 'v2 dynamic eval/mutation aliases; v3 constructor-chain eval plus forged Object.freeze'
      },
      recommendedAction: 'Do not batch v4 or record GM-R3 as closed. Either defer matrix hardening explicitly or produce v5 that closes the computed-key channel by construction rather than enumerating string derivation shapes; independent exact-bytes PASS remains required.'
    });
    else if (!matrixV4PassedClosure && !matrixV5Present && !matrixV6Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V4-REVIEW-PENDING',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
      title: 'GM-R3 matrix v4 channel-elimination redesign is published but still lacks independent exact-bytes review',
      owner: 'CI Doctor or delegated non-implementer reviewer / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v4-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v4.patch',
        patchSha256: matrixV4Sha,
        supersedesFailedV3Sha256: matrixV3Sha,
        implementerClaims: ['52/52 focused controls including all v3 constructor/freeze probes', 'real-tree zero violations', 'repo-wide typecheck pass'],
        reviewFocus: ['verify simple-identifier/numeric-only computed keys do not break legitimate pinned surfaces', 'probe capability-name literal binding and literal concatenation bypasses', 'probe Object/Object.freeze tamper and shadow controls', 'assess whether disclosed template-literal residual is acceptable for the certification boundary or requires closure']
      },
      recommendedAction: 'Independent reviewer must probe exact v4 bytes adversarially before batch inclusion or GM-R closure credit. If the disclosed template-literal residual is unacceptable, fail the design now rather than iterating after batch assembly.'
    });
  }
  if (matrixV3Present) {
    positive('batch-matrix-gmr3-v3-whitelist-redesign-published', 'GM-R3 matrix v3 replaces shape-blacklisting with whitelist-construction semantics and implementer positive controls for all eight v2 zero-finding probes', {
      v3PatchSha256: matrixV3Sha,
      supersedesV2Sha256: matrixV2Sha,
      implementerVerification: 'fresh-worktree apply plus 47/47 focused vitest and repo-wide typecheck claimed in lane evidence',
      independentReview: matrixV3FailedClosure ? 'CI Doctor FAILed v3 as batchable closure; constructor-chain eval and forged/monkeypatched Object.freeze zero-finding bypasses remain' : 'no independent review found',
      honestResidual: 'concatenated-key constructor chains on arbitrary objects were disclosed by implementer and independently confirmed as a complete bypass'
    });
    if (matrixV3FailedClosure && !matrixV4Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V3-CLOSURE-FAILED',
      class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
      title: 'GM-R3 matrix v3 failed independent closure review; constructor-chain eval and forged Object.freeze remain complete zero-finding bypasses',
      owner: 'Code Health / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        review: 'lane-evidence/ci-doctor/matrix-gmr3-v3-review-2026-12-17.md',
        patchSha256: matrixV3Sha,
        positiveReproduction: '47/47 focused matrix tests and typecheck PASS; v2 probes correctly fire',
        blockingClasses: ['constructor-chain dynamic evaluation through concatenated constructor keys reaches Function with zero violations', 'syntactic Object.freeze is treated as immutable proof without verifying real builtin provenance or monkeypatch/shadowing resistance'],
        requiredV4Direction: ['do not exempt syntactic Object.freeze from security-array reference whitelisting', 'fail closed on Object/Object.freeze rebinding or mutation', 'bound or prohibit non-literal computed member access positions', 'add the exact zero-violation line-stable probes as positive controls']
      },
      recommendedAction: 'Do not batch v3 or record GM-R3 as closed. Either defer matrix hardening explicitly or produce v4 with independent exact-bytes pre-landing PASS; batch-1 scope ambiguity remains a CTO/Noe decision.'
    });
    else if (!matrixV3FailedClosure && !matrixV4Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V3-REVIEW-PENDING',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
      title: 'GM-R3 matrix v3 whitelist-construction redesign is published but still lacks independent exact-bytes pre-landing review',
      owner: 'CI Doctor or delegated non-implementer reviewer / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v3-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v3.patch',
        patchSha256: matrixV3Sha,
        supersedesFailedV2Sha256: matrixV2Sha,
        implementerClaims: ['47/47 focused controls including all eight v2 escape probes', 'real-tree zero violations', 'repo-wide typecheck pass']
      },
      recommendedAction: 'Independent reviewer must probe exact v3 bytes adversarially before batch inclusion or GM-R closure credit.'
    });
  }

  if (matrixV2FailedClosure && !matrixV3Present && !matrixV4Present) upsertFinding({
    id: 'AW-BATCH-MATRIX-GMR3-V2-CLOSURE-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'GM-R3 matrix v2 is mechanically clean partial hardening but failed independent closure review; dynamic eval/mutation and return/getter alias escapes remain zero-finding channels',
    owner: 'Code Health / CTO batch scope decision', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/matrix-gmr3-v2-review-2026-12-17.md',
      patchSha256: 'afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0',
      reproducedEscapeClasses: ['dynamic/reflective eval access such as globalThis[ev+al] or Reflect.get', 'non-literal computed mutating-method access on security arrays', 'function/getter return object-identity escapes'],
      reviewerPosture: 'do not batch as GM-R closure; recommend deferring from first batch unless CTO explicitly values partial hardening',
      requiredV3Direction: ['prohibit security-array identifier references outside exempt arrangement-input positions', 'prohibit computed element access on security-array names', 'fail closed on dynamic/reflective global member access', 'positive-control the exact zero-finding probes']
    },
    recommendedAction: 'Do not record GM-R3 as closed or batch v2 as closure. Either defer it explicitly from the first batch or produce a narrow v3 implementing total position/prohibition semantics with independent prelanding PASS.'
  });

  const compositionProbeStaleByCombinedScan = combinedScanStaged && latestBatchCompositionIsV2 && batchCompositionInputV2.includes('scan-373-text-correction-ci-doctor-v1.patch') && !batchCompositionPreflightCurrent;
  if (batchCompositionPreflightCurrent) positive('batch-composition-preflight-current-13-patch-chain', 'Noe non-authoritative scratch preflight now includes an exact 13-patch clean rehearsal with byte restore, combined scan correction, synthetic sweep plus matrix/Gate-C registry re-pins, ARMAN-CN-4, and settlement line re-pin: focused 102/102, typecheck/migration-list/scanner green, fresh DB replay 273/273, and scratch GM-R3 compensating audit PASS with 0 findings', {
    preflight: 'lane-evidence/noe/batch-composition-preflight-2026-12-17.md',
    exactRestoreSha256: 'dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5',
    exactBase: 'ea66d26fe593cad2c969c860f699c4f0933e0a39',
    boundaries: ['scratch rehearsal only, not staging/final exact candidate', 'not composed-tree dual PASS or landing authorization', 'not exact-SHA heavy validation/exact pack collection/interference witnesses/binding-run evidence', 'scratch GM-R3 audit is not final because it lacks exact candidate identity and independent final execution/interpretation']
  });
  if (batchCompositionProbePassed && !compositionProbeStaleByCombinedScan && !batchCompositionPreflightCurrent) positive('batch-validation-chain-mechanically-composable', latestBatchCompositionIsV2 ? 'CI Doctor v2 non-authoritative composition probe proves the current first-batch patch chain mechanically composable in manifest order, including the IVC cleanup amendment and exact artifact byte-restore simulation' : 'CI Doctor non-authoritative composition probe chained seven validation-critical patches cleanly with typecheck PASS and no mechanical conflict', {
    input: latestBatchCompositionIsV2 ? 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md' : 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md',
    caveat: 'six DB/environment-dependent tests remain unexecuted on this lane; composition probe does not authorize landing or replace independent/composed-tree review'
  });
  if (compositionProbeStaleByCombinedScan) upsertFinding({
    id: 'AW-BATCH-COMPOSITION-PROBE-STALE-SCAN-CORRECTION',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'latest mechanical batch-composition proof is stale: it composes superseded scan-373-only bytes rather than the combined scan-365/366/373 artifact',
    owner: 'CI Doctor / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      compositionProbe: 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md',
      supersededPatch: 'lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch',
      supersededSha256: 'e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf',
      currentCombinedPatch: combinedScanPatchFile,
      currentCombinedSha256: combinedScanPatchSha256,
      implementerValidation: 'combined artifact scan-core 59/59 positive controls, zero violations, typecheck PASS, forward/reverse apply PASS',
      consequence: 'the existing composition proof does not bind the exact first-batch bytes now required by Security relay/Noe manifest scope'
    },
    recommendedAction: 'Re-run the non-authoritative composition probe with the combined scan-365/366/373 v2 artifact replacing scan-373-only v1 before manifest freeze; composed-tree dual review must bind the replacement bytes.'
  });
  if (batchManifestCandidate.includes('Recommended first-batch inclusion set') && batchManifestCandidate.includes('Scope-cut decision required')) positive('batch-manifest-candidate-published', 'Noe published a validation-repair batch manifest candidate with inclusion order, exact hashes, dependency gates, scope-cut decisions, and assembly controls for CTO ratification', {
    candidate: 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
    caveat: 'markdown coordination artifact, not yet CTO-ratified authoritative machine state and not landing authorization'
  });
  if (batchGateStatus.includes('Authoritative Co-CTO working snapshot')) positive('batch-gate-status-board-current', 'Noe maintains an authoritative Co-CTO operational gate board: scanner-decoupling assurance green, ARMAN-CN-4 and validator/synthetic patch-level gates clarified, while OBS-1, staging assembly, composed dual PASS, exact validation, and pin remain explicit blockers/pending gates', {
    board: 'lane-evidence/noe/batch-gate-status-2026-12-17.md',
    caveat: 'coordination state only; nothing authorizes staging/landing'
  });
  if (batchOperationManifestDraft.includes('"manifest_version": "draft-1"') && batchOperationManifestDraft.includes('op00-gatec-byte-restore') && batchOperationManifestDraft.includes('op14')) positive('batch-operation-manifest-machine-draft-published', 'Pluto published a machine-readable draft batch-operation manifest binding runbook-v2 operations, exact artifact identities, dependencies, and hard gates as a checklist input; it remains explicitly non-authorizing and not assembled', {
    manifest: 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json',
    boundary: 'draft/checklist input only; final authoritative machine state still requires CTO scope closure and final staging/base capture'
  });
  const qualityDistributionProvenance = readFileAt(ref, 'lane-evidence/data-analyst/evidence-quality-distribution-compaction-provenance-2026-12-18.md') || '';
  const dataAnalystFiles = listFilesAt(ref, 'lane-evidence/data-analyst');
  const rawQualityDistributionPresent = dataAnalystFiles.includes('lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json');
  const gzipQualityDistributionPresent = dataAnalystFiles.includes('lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz');
  const qualityCompactionVerified = qualityDistributionProvenance.includes('gzip decompression roundtrips byte-exactly') && qualityDistributionProvenance.includes('514,148') && qualityDistributionProvenance.includes('36,256') && !rawQualityDistributionPresent && gzipQualityDistributionPresent;
  if (qualityCompactionVerified) positive('validation-evidence-quality-distribution-authorized-compaction-verified', 'CTO-authorized lane-evidence gzip compaction is present with exact raw/gzip sha256 provenance and byte-exact decompression roundtrip claim; the raw 514,148-byte policy-blocking artifact is replaced by a 36,256-byte deterministic gzip object', {
    provenance: 'lane-evidence/data-analyst/evidence-quality-distribution-compaction-provenance-2026-12-18.md',
    compactedPath: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz',
    boundary: 'lane-evidence hygiene only; not product content and not batch landing authorization'
  });
  if (qualityCompactionVerified) upsertFinding({
    id: 'AW-VALIDATION-EVIDENCE-ARTIFACT-OVERSIZE-CI-BLOCKER',
    class: 'validation-evidence', severity: 'high', status: 'resolved',
    title: 'inherited oversized lane-evidence artifact was dispositioned through CTO-authorized deterministic gzip compaction before replacement base capture',
    owner: 'CTO / data-analyst / evidence stewardship', refs: { integration: ref },
    evidence: {
      provenance: 'lane-evidence/data-analyst/evidence-quality-distribution-compaction-provenance-2026-12-18.md',
      compactionCommit: 'd1ace73ca87fb49d9b132b37e29334453f644662',
      raw: { path: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json', bytes: 514148, sha256: 'e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9' },
      compressed: { path: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz', bytes: 36256, sha256: '6cda51d4342c305aaf70d987e30b80b2349f7dc1b55a9f5cbabdc78417be457f' },
      verification: 'published provenance claims gzip decompression roundtrips byte-exactly to the raw sha256'
    },
    recommendedAction: 'Use the compressed object as canonical preservation of the same raw bytes. Do not rewrite historical references in place; verify CI behavior on the replacement staging bytes.'
  });
  else if ((readFileAt(ref, 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md') || '').includes('514,148')) upsertFinding({
    id: 'AW-VALIDATION-EVIDENCE-ARTIFACT-OVERSIZE-CI-BLOCKER',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'inherited oversized lane-evidence artifact blocks stock staging CI before validation even though it is not batch-caused',
    owner: 'CTO / data-analyst / evidence stewardship', refs: { integration: ref },
    evidence: {
      report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
      artifact: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json',
      bytes: 514148,
      policyLimit: 500000,
      rawQualityDistributionPresent,
      gzipQualityDistributionPresent,
      consequence: 'stock CI validate/scan jobs fail before reaching validation on exact staging bytes'
    },
    recommendedAction: 'CTO must disposition the inherited artifact explicitly through authorized compaction/removal or documented known-failure handling before replacement base capture.'
  });
  if (assemblyWindowOpen) positive('batch-assembly-window-exactly-opened', replacementAssemblyWindowOpen ? 'CTO opened the replacement assembly window after aborting 0371ee44: Release Tester may create exactly one replacement staging branch at a freshly captured post-compaction base, scope op0 plus operations 1-13 excluding op14/validator v3, one staging commit, dual composed-tree PASS, then exact-SHA heavy validation' : 'CTO explicitly opened the exact assembly window: Release Tester may create exactly one staging branch at a freshly captured base, scope op0 plus operations 1-14 including validator v3, one staging commit, dual composed-tree PASS, then exact-SHA heavy validation', {
    authorization: activeAssemblyWindowAuthPath,
    supersededPriorAuthorization: replacementAssemblyWindowOpen ? 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md is amended in scope by the abort/rebuild ruling; 0371ee44 is immutable forensic evidence' : null,
    mandatoryPinRestriction: replacementAssemblyWindowOpen ? 'Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry.' : null,
    hardGates: ['integration product-surface write-lock active', 'in-place lane-evidence mutation/deletion remains frozen except explicitly CTO-authorized gzip compaction', 'any base/product movement before lock or staging byte mutation after review begins aborts/restarts'],
    windowClose: 'single replacement staging commit creation plus lock confirmation, explicit abort, or 6 hours without replacement staging branch formation'
  });

  if (replacementAssemblyWindowOpen) {
    const replacementRulingCommit = lines(git(['log', '-1', '--format=%H', ref, '--', 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md'], { allowFailure: true }).stdout)[0] || null;
    const replacementWriteLockSurfaces = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'legal-package'];
    const replacementGovernedBatchSha = ((readFileAt(ref, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '').match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const postReplacementProductRowsResult = replacementRulingCommit ? git(['log', '--no-merges', '--format=%H\t%cI\t%s', `${replacementRulingCommit}..${ref}`, '--', ...replacementWriteLockSurfaces], { allowFailure: true, timeout: 30000 }) : { ok: false, stdout: '' };
    const postReplacementProductRows = (postReplacementProductRowsResult.ok ? parseNullSeparatedLog(postReplacementProductRowsResult.stdout) : []).filter((row) => row.sha !== replacementGovernedBatchSha);
    const migrationFilesAtTip = listFilesAt(ref, 'db/migrations').filter((file) => file.endsWith('.sql'));
    const newMigrationSuffixes = migrationFilesAtTip.filter((file) => /\/02(?:48|49|5[0-4])[^\/]*\.sql$/.test(file));
    const ciDoctorMovementEvidence = readFileAt(ref, 'lane-evidence/ci-doctor/integration-write-lock-product-movement-2026-12-18.md') || '';
    const alvaMovementEvidence = readFileAt(ref, 'lane-evidence/alva/product-movement-invalidation-2026-12-18.md') || '';
    const freezeViolationRuling = readFileAt(ref, freezeViolation20261218.rulingPath) || '';
    const freezeViolationEpisodeAdjudicated = freezeViolationRuling.includes('mis-targeted lane work') && freezeViolationRuling.includes('2b46dc2f') && freezeViolationRuling.includes('Rebuild base capture MUST be taken after');
    const restorationDeclaredSurfaceResidual = freezeViolationEpisodeAdjudicated ? diffFileListBetween(freezeViolation20261218.preViolationBase, freezeViolation20261218.restorationCommit, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github']) : [];
    const restorationCompletionPresent = freezeViolationEpisodeAdjudicated && isAncestor(freezeViolation20261218.restorationCompletionCommit, ref);
    const batchV2LandedRecordRestoration = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '';
    const batchV2LandedMergeShaRestoration = (batchV2LandedRecordRestoration.match(/landed merge commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const batchV2LandedParentsRestoration = batchV2LandedMergeShaRestoration ? commitParents(batchV2LandedMergeShaRestoration) : [];
    const batchV2LandingExactForRestoration = Boolean(batchV2LandedMergeShaRestoration && batchV2LandedParentsRestoration[1] === replacementGovernedBatchSha && diffFileListBetween(replacementGovernedBatchSha, batchV2LandedMergeShaRestoration, replacementWriteLockSurfaces).length === 0);
    const restorationComparisonRef = batchV2LandingExactForRestoration ? batchV2LandedParentsRestoration[0] : ref;
    const currentFullTreeResidual = freezeViolationEpisodeAdjudicated ? diffFileListExcludingLaneEvidence(freezeViolation20261218.preViolationBase, restorationComparisonRef) : [];
    const currentWriteSurfaceResidual = freezeViolationEpisodeAdjudicated ? diffFileListBetween(freezeViolation20261218.preViolationBase, restorationComparisonRef, replacementWriteLockSurfaces) : [];
    const isGeneralDocPath = (file) => file.startsWith('docs/') && !file.startsWith('docs/evidence/');
    const currentNonGeneralDocsResidual = currentFullTreeResidual.filter((file) => !isGeneralDocPath(file));
    const currentOnlyGeneralDocsResidual = currentFullTreeResidual.length > 0 && currentNonGeneralDocsResidual.length === 0 && currentWriteSurfaceResidual.length === 0;
    if (freezeViolationEpisodeAdjudicated && !restorationDeclaredSurfaceResidual.length) positive('freeze-violation-restoration-declared-surfaces-byte-exact', 'scanner independently confirms zero diff from pre-violation base 29767330 to initial restoration commit 2b46dc2f across the CTO-declared app/lib/db/tests/scripts/docs/evidence/.github surface set; migration count at current tip is back to the batch-pinned 244', {
      preViolationBase: freezeViolation20261218.preViolationBase,
      restorationCommit: freezeViolation20261218.restorationCommit,
      migrationCountAtTip: migrationFilesAtTip.length,
      boundary: 'this positive is scoped exactly to the CTO enumeration and does not by itself close legal-package or other unenumerated surfaces'
    });
    if (freezeViolationEpisodeAdjudicated && restorationCompletionPresent && !currentFullTreeResidual.length) positive('freeze-violation-restoration-full-tree-byte-exact-at-tip', 'scanner independently confirms the completed enforcement restoration: zero diff from pre-violation base 29767330 to the scanned integration tip across the full tree excluding lane-evidence, including legal-package, package manifests, docs, workflows, app/lib/db/tests/scripts, and migration count 244', {
      preViolationBase: freezeViolation20261218.preViolationBase,
      initialRestorationCommit: freezeViolation20261218.restorationCommit,
      completionCommit: freezeViolation20261218.restorationCompletionCommit,
      migrationCountAtTip: migrationFilesAtTip.length,
      corroboration: {
        securityReviewer: readFileAt(ref, 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md') ? 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md' : null,
        noeHoldClosure: readFileAt(ref, 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md') ? 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md' : null
      }
    });
    if (freezeViolationEpisodeAdjudicated && currentOnlyGeneralDocsResidual) {
      const residualDocCommits = Array.from(new Map(currentFullTreeResidual.map((file) => {
        const sha = lines(git(['log', '-1', '--format=%H', ref, '--', file], { allowFailure: true }).stdout)[0] || '';
        return [file, sha];
      })).entries()).map(([file, sha]) => ({ file, lastCommit: sha }));
      positive('freeze-violation-restoration-write-surfaces-byte-exact-at-tip', 'completed freeze-violation restoration remains byte-exact on all frozen write-lock surfaces at the pre-landing restoration comparison point; the only post-restoration non-lane drift there is general docs traceability prose outside docs/evidence', {
        preViolationBase: freezeViolation20261218.preViolationBase,
        completionCommit: freezeViolation20261218.restorationCompletionCommit,
        writeSurfaceResidual: currentWriteSurfaceResidual,
        generalDocsResidual: currentFullTreeResidual,
        migrationCountAtTip: migrationFilesAtTip.length,
        replacementBaseBoundary: 'replacement staging base was captured before this docs drift; exact staging composition is therefore not contaminated by it', restorationComparisonRef, postLandingComparison: batchV2LandingExactForRestoration ? 'current tip includes the authorized batch merge, so restoration residuals are evaluated at the merge first parent rather than falsely treating governed batch bytes as restoration drift' : null
      });
      upsertFinding({
        id: 'AW-FREEZE-POST-RESTORATION-TRACEABILITY-DOCS-DRIFT',
        class: 'freeze-window', severity: 'medium', status: 'tracked-review-pending',
        title: 'post-restoration traceability/status documentation drift is outside frozen write surfaces but still requires semantic taxonomy review',
        owner: 'Technical Writer / CTO semantic-docs reviewer', refs: { integration: ref },
        evidence: {
          files: currentFullTreeResidual,
          commits: residualDocCommits,
          boundary: 'scanner verifies zero residual on app/lib/db/tests/scripts/docs/evidence/.github/legal-package; this finding does not assert incomplete restoration or product contamination',
          semanticQuestion: 'the docs diff updates implementation/test-coverage/status prose; classify as descriptive correction versus evidence-adjacent certification-status assertion under the CTO semantic-docs doctrine'
        },
        recommendedAction: 'Manual lane/CTO semantic review should classify the docs diff. Do not treat it as a freeze-violation restoration residual unless review finds a certification-status, validation-result, pin, green-claim, or evidence-hash assertion requiring batch handling.'
      });
    }
    if (freezeViolationEpisodeAdjudicated && (currentNonGeneralDocsResidual.length || currentWriteSurfaceResidual.length)) upsertFinding({
      id: 'AW-FREEZE-RESTORATION-FULL-TREE-RESIDUAL',
      class: 'freeze-window', severity: 'critical', status: 'active',
      title: 'freeze-violation restoration is incomplete or subsequent frozen/non-lane drift exists outside general descriptive docs',
      owner: 'CTO / product-engineer / legal-artifact owner / Release Tester', refs: { integration: ref, restoration: freezeViolation20261218.restorationCommit },
      evidence: {
        preViolationBase: freezeViolation20261218.preViolationBase,
        initialRestorationCommit: freezeViolation20261218.restorationCommit,
        restorationCompletionCommitPresent: restorationCompletionPresent,
        currentFullTreeResidual,
        currentWriteSurfaceResidual,
        initialRestorationScopeDefect: 'initial restoration 2b46dc2f was byte-exact only on the CTO-enumerated app/lib/db/tests/scripts/docs/evidence/.github surfaces; legal-package/phase11-legal-document-manifest.json still carried violation bytes until completion commit e1c1ee24',
        ctoClaimScope: 'CTO verified zero diff only across app/lib/db/tests/scripts/docs/evidence and did not include legal-package in that enumeration',
        independentCorroboration: {
          noeResidual: readFileAt(ref, 'lane-evidence/noe/freeze-restoration-residual-legal-package-2026-12-18.md') ? 'lane-evidence/noe/freeze-restoration-residual-legal-package-2026-12-18.md' : null,
          plutoResidual: readFileAt(ref, 'lane-evidence/pluto/freeze-restoration-legal-package-residual-verification-2026-12-18.md') ? 'lane-evidence/pluto/freeze-restoration-legal-package-residual-verification-2026-12-18.md' : null,
          securityCompletion: readFileAt(ref, 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md') ? 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md' : null,
          noeHoldClosure: readFileAt(ref, 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md') ? 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md' : null
        },
        certificationConsequence: 'frozen write-surface or non-general-doc residual at the restoration comparison point means integration bytes were not clean restoration bytes before authorized batch landing; any future capture/certification input while this is nonzero silently imports unadjudicated bytes', restorationComparisonRef
      },
      recommendedAction: 'Either restore the listed files byte-exactly to pre-violation bytes or obtain an explicit CTO surface-boundary/ratification ruling; then independently re-verify full tree excluding lane-evidence before any future capture/certification reliance.'
    });
    if (freezeViolationEpisodeAdjudicated) {
      const productEngineerAckFiles = listFilesAt(ref, 'lane-evidence/product-engineer')
        .filter((file) => file.endsWith('.md'))
        .filter((file) => {
          const text = readFileAt(ref, file) || '';
          return /mission[- ]scope|scope acknowledgment|freeze[- ]violation acknowledgment/i.test(text) && (/4c15ea9f|mis-targeted|wrong target|republish/i.test(text));
        });
      if (productEngineerAckFiles.length) positive('freeze-violation-product-engineer-mission-scope-ack-published', 'product-engineer lane published a post-ruling mission-scope/freeze-violation acknowledgment responsive to CTO 4c15ea9f', {
        files: productEngineerAckFiles,
        ruling: freezeViolation20261218.rulingPath
      });
      else upsertFinding({
        id: 'AW-FREEZE-PRODUCT-ENGINEER-MISSION-SCOPE-ACK-MISSING',
        class: 'process-integrity', severity: 'medium', status: 'tracked-open-required-action',
        title: 'CTO-required product-engineer mission-scope acknowledgment is not visible in canon after the mis-targeted freeze-violation ruling',
        owner: 'product-engineer / CTO', refs: { integration: ref },
        evidence: {
          ruling: freezeViolation20261218.rulingPath,
          requirement: 'owning lane MUST republish its mission-scope acknowledgment',
          searchedPrefix: 'lane-evidence/product-engineer/**/*.md',
          adjudicatedViolationCommits: Array.from(freezeViolation20261218.productCommits).map((sha) => short(sha))
        },
        recommendedAction: 'Product-engineer must publish the mission-scope acknowledgment as additive lane-evidence before any future re-landing proposal is considered. This does not block the already-restored replacement base unless CTO says otherwise.'
      });
    }
    if (postReplacementProductRows.length) upsertFinding({
      id: 'AW-BATCH-REPLACEMENT-WRITELOCK-PRODUCT-MOVEMENT',
      class: 'freeze-window', severity: freezeViolationEpisodeAdjudicated ? 'high' : 'critical', status: freezeViolationEpisodeAdjudicated ? 'tracked-adjudicated-violation' : 'active',
      title: freezeViolationEpisodeAdjudicated ? (currentFullTreeResidual.length ? 'post-replacement-write-lock product landings are CTO-adjudicated as mis-targeted lane work and partially restored; full-tree residual completeness remains separately gated' : 'post-replacement-write-lock product landings are CTO-adjudicated as mis-targeted lane work and enforcement-restored byte-exactly at the scanned tip') : 'product-surface commits landed directly on integration after the replacement assembly write-lock opened and before any replacement base capture; migration count is 251 versus the batch-pinned 244',
      owner: 'CTO / integration operator / product-engineer / Release Tester', refs: { integration: ref },
      evidence: {
        replacementRuling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
        replacementRulingCommit,
        mechanicallyObservedPostWindowSurfaceCommits: postReplacementProductRows,
        ciDoctorEvidence: ciDoctorMovementEvidence.includes('product-surface movement during replacement write-lock') ? 'lane-evidence/ci-doctor/integration-write-lock-product-movement-2026-12-18.md' : null,
        alvaEvidence: alvaMovementEvidence.includes('Migration count at tip: 251') ? 'lane-evidence/alva/product-movement-invalidation-2026-12-18.md' : null,
        migrationCountAtTip: migrationFilesAtTip.length,
        batchPinnedMigrationCount: 244,
        batchPinnedMigrationManifestSha256: 'aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81',
        migrationCountRestored: freezeViolationEpisodeAdjudicated && migrationFilesAtTip.length === 244,
        currentNumericRangeMatches: newMigrationSuffixes,
        currentNumericRangeCaveat: '0248_posting_batches_source_unique_constraint_rename.sql is part of the canonical restored chain; do not confuse it with the removed violation-introduced 0248..0254 files',
        violationRows: postReplacementProductRows.filter((row) => freezeViolation20261218.productCommits.has(row.sha)),
        enforcementRestorationRows: postReplacementProductRows.filter((row) => freezeViolation20261218.enforcementCommits.has(row.sha)),
        otherPostWindowSurfaceRows: postReplacementProductRows.filter((row) => !freezeViolation20261218.productCommits.has(row.sha) && !freezeViolation20261218.enforcementCommits.has(row.sha)),
        exactExamples: ['87cb4ec5 implement canonical contract applicability and economics artifacts', 'c9b044fe gate synthetic signing on canonical artifact approvals', '4cffc609 enforce canonical lifecycle economics and audit evidence export', '05e8d5d5 wire operational lifecycle events to canonical trigger document generation'],
        certificationConsequence: freezeViolationEpisodeAdjudicated ? (currentFullTreeResidual.length ? 'migration count and declared product surfaces are restored, but pin selection must cite the violation+restoration enforcement episode and replacement capture remains blocked by the separately scanned full-tree residual' : 'migration count and the full tree outside lane-evidence are restored byte-exactly; pin selection must cite the violation+restoration enforcement episode exactly like the op14 FAIL, but contamination is foreclosed when capture postdates e1c1ee24') : 'the replacement batch cannot silently reuse pre-movement migration-list, Gate-C registry, matrix, oracle, or base/hash expectations; the direct landings are also independent hard-freeze violations unless explicitly CTO-adjudicated'
      },
      recommendedAction: freezeViolationEpisodeAdjudicated ? (currentFullTreeResidual.length ? 'Do not re-escalate the already adjudicated historical landings as unauthorized present bytes. Enforce the remaining exact-byte residual gate before replacement base capture.' : 'Do not re-escalate the already adjudicated historical landings as unauthorized present bytes. Require replacement base ancestry after e1c1ee24, cite the enforcement episode in certification evidence, and investigate any rows in otherPostWindowSurfaceRows as new unadjudicated movement.') : 'Freeze replacement lock/base capture until CTO explicitly adjudicates ratify-and-review versus revert/rewind and restates the mandatory fresh base. If ratified, re-derive all migration-count/hash-pinned batch expectations against the moved base before recomposition; if not, revert before capture. Do not treat owner intent or later evidence as retroactive authorization.'
    });
  }
  if (assemblyWindowOpen && postWindowNonLockEvidenceWrites.length && !laneEvidenceAdditivityClarified) upsertFinding({
    id: 'AW-BATCH-WRITELOCK-LANE-EVIDENCE-WRITES-AFTER-WINDOW',
    class: 'process-integrity', severity: 'high', status: 'tracked-adjudication-required',
    title: 'lane-evidence commits continued immediately after CTO opened the assembly window despite the write-lock freezing non-lock/non-emergency lane-evidence writes',
    owner: 'CTO / Noe / committing lane owners', refs: { integration: ref },
    evidence: {
      authorization: 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md',
      authorizationCommit: assemblyWindowAuthCommit,
      lockText: 'lane-evidence writes other than designated lock/emergency records are frozen until landing or abort',
      postWindowNonLockEvidenceWrites,
      possibleMitigation: 'some commits may have been in-flight propagation overlap; scanner flags exact ordering for required CTO disposition rather than inferring intent'
    },
    recommendedAction: 'CTO must explicitly adjudicate whether these post-window lane-evidence writes are propagation-overlap exceptions, designated lock/emergency records, or write-lock violations. Until then do not treat them as authorized precedent; enforce the freeze strictly for subsequent non-lock writes.'
  });
  if (assemblyWindowOpen && laneEvidenceAdditivityClarified) positive('batch-assembly-lane-evidence-additivity-clarified', 'CTO retroactively clarified that additive lane-evidence writes do not invalidate staging: validity is exact base/op hashes/one staging commit/no post-review mutation/no product-surface landing, not evidence quiescence', {
    ruling: 'lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md',
    postWindowEvidenceWriteCount: postWindowNonLockEvidenceWrites.length,
    boundary: 'in-place evidence rewrites/deletions and product-surface side-channel content remain frozen'
  });
  if (assemblyWindowOpen && laneEvidenceAdditivityClarified && postWindowActionableNonAdditiveEvidenceWrites.length) upsertFinding({
    id: 'AW-BATCH-WRITELOCK-LANE-EVIDENCE-WRITES-AFTER-WINDOW',
    class: 'process-integrity', severity: 'high', status: 'active',
    title: 'post-window lane-evidence commits include non-additive in-place rewrites/deletions despite the CTO additivity clarification',
    owner: 'CTO / committing lane owners', refs: { integration: ref },
    evidence: {
      clarification: 'lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md',
      rule: 'additive lane-evidence writes do not invalidate staging; amendment, deletion, or rewrite of previously published evidence in place remains frozen',
      nonAdditiveWrites: postWindowActionableNonAdditiveEvidenceWrites,
      authorizedCompactionExcluded: postWindowNonAdditiveEvidenceWrites.length !== postWindowActionableNonAdditiveEvidenceWrites.length ? 'd1ace73c raw-json deletion plus deterministic gzip replacement is excluded only because CTO staging-abort ruling ea780a44 explicitly authorized that exact lane-evidence compaction before replacement base capture' : null,
      note: 'binary evidence-file replacement is treated as non-additive unless exact CTO authorization binds it'
    },
    recommendedAction: 'CTO must adjudicate or reverse the exact in-place mutations. Future corrections should be append-only new files or pure append diffs; executable harness mutation remains separately escalated under certification-machinery governance.'
  });
  if (postWindowCtoSubjectWithoutCtoFile.length) upsertFinding({
    id: 'AW-PROCESS-CTO-SUBJECT-WITHOUT-CTO-CANON-FILE',
    class: 'process-integrity', severity: 'high', status: 'active',
    title: 'post-window commit subjects claim CTO adjudication/decision but add no lane-evidence/cto canon file',
    owner: 'CTO / Noe / committing lane owner', refs: { integration: ref },
    evidence: {
      commits: postWindowCtoSubjectWithoutCtoFile.map((commit) => ({ sha: commit.sha, subject: commit.subject, files: commit.files })),
      exactObservations: [
        postWindowCtoSubjectWithoutCtoFile.some((commit) => commit.sha.startsWith('e87d6d01')) ? 'e87d6d01 is named “cto: adjudicate gmr3 proxy gap before implementation” but its only file is a Noe decision request; no CTO adjudication/ruling artifact is present in the commit' : null,
        postWindowCtoSubjectWithoutCtoFile.some((commit) => commit.sha.startsWith('8c1b7f25')) ? '8c1b7f25 is named “CTO decision: RT cure or independent-output substitution” but its only markdown file is a Noe decision request; no CTO substitution/ruling artifact is present in the commit' : null,
        postWindowCtoSubjectWithoutCtoFile.some((commit) => commit.sha.startsWith('b9040a3e')) ? 'b9040a3e is named “CTO decision: exact staging v2 landing mechanics” but its only file is a Noe decision request; the actual CTO landing authorization arrived separately later in lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md' : null
      ].filter(Boolean),
      independentCorrection: (readFileAt(ref, 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md') || '').includes('8c1b7f25` is not a CTO decision') ? 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md correctly identified that 8c1b7f25 was not itself a CTO decision at publication time' : null,
      subsequentSubstitutionRuling: (readFileAt(ref, 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md') || '').includes('Substitution ratified') ? 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md subsequently cured the missing actual CTO substitution decision; this does not retroactively make the misleading 8c1b7f25 subject accurate' : null,
      downstreamFalseClosureObserved: 'lane-evidence/angel/assembly-window-trigger1-armed-2026-12-18.md says “GM-R3 proxy-gap adjudication (`e87d6d01`) landed”; lane-evidence/pat/v5-conformance-delta33-2026-12-18.md further states “GM-R3 proxy gap adjudicated BEFORE implementation”, demonstrating propagated false closure',
      impact: 'readers or scanners keying on commit subjects may treat decision requests as completed CTO adjudications/rulings; in the staging-v2 case this directly affects final-PASS countability and landing authorization evidence'
    },
    recommendedAction: 'Publish immediate corrections or actual CTO rulings under lane-evidence/cto/ for any remaining unadjudicated question. The RT-cure/independent-output substitution question is now actually ruled by crlf-evidence-substitution-ruling-2026-12-18.md, but the GM-R3 import-proxy gap must still be treated as unadjudicated despite the misleading e87d6d01 subject.'
  });
  if (postWindowRtSubjectWithoutRtFile.length) upsertFinding({
    id: 'AW-PROCESS-RT-SUBJECT-WITHOUT-RT-ARTIFACT',
    class: 'process-integrity', severity: 'high', status: 'active',
    title: 'post-window commit subject claims Release Tester action but adds no release-tester artifact, creating false cure/status propagation risk',
    owner: 'Release Tester / Noe / committing lane owner', refs: { integration: ref },
    evidence: {
      commits: postWindowRtSubjectWithoutRtFile.map((commit) => ({ sha: commit.sha, subject: commit.subject, files: commit.files })),
      exactObservation: postWindowRtSubjectWithoutRtFile.some((commit) => commit.sha.startsWith('45ce8d00')) ? '45ce8d00 is named “release-tester: exact-byte rerun plus missing logs” but adds only lane-evidence/noe/release-tester-exact-byte-rerun-instructions-2026-12-18.md; it is a Noe instruction artifact, not an RT rerun or missing-log cure' : 'subject/artifact lane mismatch detected',
      impact: 'scanners or lanes keying on commit subjects may falsely believe Release Tester has published the exact-byte rerun and missing extended-suite logs when no such RT artifacts exist'
    },
    recommendedAction: 'Publish an immediate correction and rely only on artifact path/body/authorship. Do not count an exact-byte RT cure or missing logs until actual lane-evidence/release-tester artifacts are present and machine-verified.'
  });
  if (obs1Disposed) positive('batch-obs1-legal-template-cto-disposed', 'CTO disposed OBS-1: legal-template carrier self-identity is platform template configuration rather than synthetic estate data, so universal synthetic-estate certification is not blocked by its document-content presence; the certifiable risk is narrowed to outbound recipient sourcing', {
    ruling: 'lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md',
    bindingGuardrail: 'no notification/dispatch/invitation/outbound flow may source recipient addresses from legal content or template configuration; estate identity entities remain under unmodified purity doctrine',
    fastFollow: 'deployment-time controlled carrier-fact substitution is production-activation-blocking and owned by compliance/software-factory/ci-doctor'
  });
  if (outboundRecipientGuardrailPassed) positive('batch-obs1-outbound-recipient-guardrail-pass', 'Security executed the CTO-conditioned outbound-recipient guardrail probe with PASS: no recipient path sources from legal content/templates, invitations/envelopes do not transmit, in-app notifications resolve through users, and the product currently has zero outbound transmission mechanisms', {
    probe: 'lane-evidence/security-reviewer/outbound-recipient-guardrail-probe-2026-12-18.md',
    boundary: 'static enumeration at integration tip, not certification itself; must be rerun if any transmission layer is introduced and exact-tree verification remains standard practice'
  });
  if (obs1Disposed && pinRestrictionsV3VerifiedBatch && !pinRestrictionsDraftV3Batch.includes('legal-template carrier-fact substitution is production-activation-blocking fast-follow')) upsertFinding({
    id: 'AW-BATCH-PIN-OBS1-GUARDRAIL-RESTRICTION-MISSING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-pin-gap',
    title: 'verified pin-restrictions v3 predates the OBS-1 ruling and omits the required guardrail/substitution restriction sentence',
    owner: 'Noe/pin owner / CTO', refs: { integration: ref },
    evidence: {
      ruling: 'lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md requires pin text: legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe',
      draft: 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md',
      guardrailProbe: outboundRecipientGuardrailPassed ? 'lane-evidence/security-reviewer/outbound-recipient-guardrail-probe-2026-12-18.md PASS' : 'probe pending',
      boundary: 'v3 remains a sound pre-OBS1 drafting basis but cannot be copied unchanged into the final pin'
    },
    recommendedAction: 'At pin-time revision, add the exact OBS-1 guardrail/substitution restriction verbatim or stricter and bind the Security guardrail probe. Do not treat v3 PASS as approval of post-ruling omissions.'
  });
  if (obs1LegalTemplateUnresolved) upsertFinding({
    id: 'AW-BATCH-OBS1-LEGAL-TEMPLATE-IDENTITY-UNRESOLVED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-blocked-decision',
    title: 'OBS-1 legal-template carrier identity remains unresolved under the universal synthetic-estate doctrine and blocks synthetic-estate certification/assembly scope closure',
    owner: 'CTO / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      decisionGap: 'lane-evidence/noe/cto-obs1-decision-gap-2026-12-18.md',
      doctrineConflict: 'permanent doctrine requires every synthetic-estate email at every tier to be @example.invalid with no exceptions; security/pluto evidence reports legal-template html/content containing production-shaped info@truckprovider.com',
      whyPatchGreenIsInsufficient: 'validator v3 does not inspect legal_document_versions.html_content as a user/contractor identity surface, so validator green cannot close this doctrine gap',
      requiredOptions: ['explicit narrow doctrine exception', 'future batch-scope repair with controlled production substitution', 'synthetic-estate-only substitution', 'runtime rendering substitution', 'deployment-time controlled substitution design', 'defer/reject universal certification reliance', 'explicit doctrine narrowing']
    },
    recommendedAction: 'CTO must record one exact OBS-1/legal-template disposition before assembly-window opening or certification reliance. Silence must not be interpreted as a doctrine exception.'
  });
  if (stagingAssemblyBlocked) upsertFinding({
    id: 'AW-BATCH-STAGING-ASSEMBLY-WINDOW-CLOSED',
    class: 'process-integrity', severity: 'high', status: 'tracked-blocked-gate',
    title: obs1Disposed ? 'batch staging assembly is not yet explicitly authorized: doctrine decisions are closed, but CTO has not used exact assembly-window-open wording with base/scope' : 'batch staging assembly remains explicitly blocked: no OBS-1/legal-template CTO decision, no post-decision assembly-window opening, and Release Tester lane is unavailable/paused',
    owner: 'CTO / Release Tester / Noe', refs: { integration: ref },
    evidence: {
      assemblyHold: 'lane-evidence/noe/release-tester-assembly-hold-2026-12-18.md',
      gateStatus: batchGateStatus.includes('| staging assembly | **BLOCKED**') ? 'batch gate board records staging assembly as BLOCKED' : batchGateStatus.includes('| staging assembly | **AMBER') ? 'batch gate board records staging assembly as AMBER pending exact CTO window wording' : 'assembly hold remains canonical until superseded',
      obs1State: obs1Disposed ? 'OBS-1 disposed by CTO 0e6606a1; doctrine decisions closed' : 'OBS-1 unresolved',
      coordinationHazard: 'heartbeat language saying batch assembly is in progress/continues must not be treated as authorization; only exact CTO window wording opens staging writes',
      prohibitedNow: ['staging branch creation/write/push', 'patch application into staging', 'composition mutation', 'landing/pin', 'representing batch scope as frozen'],
      permittedNow: ['read-only preparation', 'artifact inventory/checklist rehearsal', 'environment verification', 'exact hash verification', 'release-tester lane evidence publication']
    },
    recommendedAction: obs1Disposed ? 'Do not begin staging writes until CTO explicitly opens the assembly window with exact base and operation scope. Then use runbook v2, machine manifest draft, and inventory schema as inputs only.' : 'Do not begin staging writes. Require explicit CTO OBS-1 decision plus explicit assembly-window opening after Release Tester lane revival; then use runbook v2, machine manifest draft, and inventory schema as inputs only.'
  });
  if (batchGateStatus.includes('| canonical preview remediation | **BLOCKED**')) upsertFinding({
    id: 'AW-BATCH-CANONICAL-PREVIEW-REMEDIATION-BLOCKED',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-blocked-owner-action',
    title: 'canonical preview remediation for /operating-kpis and /settlements remains blocked; security scratch preview is visual stopgap only',
    owner: 'product/CTO host owner', refs: { integration: ref },
    evidence: {
      gateStatus: 'lane-evidence/noe/batch-gate-status-2026-12-17.md',
      boundary: 'scratch preview is owner-usable visual evidence only, partial composition and non-certifying; CTO/owner host action remains required separately from batch gates'
    },
    recommendedAction: 'Obtain host-side canonical preview remediation evidence before relying on preview results. Do not treat scratch visual evidence as certification closure.'
  });
  if (migrationCiDualPass) positive('batch-migration-list-ci-wiring-dual-pass-complete', 'migration-list CI wiring exact patch is dual patch-level PASS complete: CI Doctor plus Pluto second independent review; composed-tree/CI-artifact/DB replay boundaries remain', {
    firstPass: 'lane-evidence/ci-doctor/migration-list-ci-wiring-review-2026-12-17.md',
    secondPass: 'lane-evidence/pluto/migration-list-ci-wiring-review-PASS-2026-12-17.md',
    patchSha256: '610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56'
  });
  if (settlementMatrixRepinStagedBatch) positive('batch-settlement-matrix-line-repin-companion-staged', settlementMatrixRepinDualPass ? 'composition preflight discovered settlement isolation line-pin drift; the exact matrix line re-pin companion now has Pluto first PASS plus Security second exact-bytes PASS, with line positions exact, zero semantic expansion, and final composed-tree validation still open' : 'composition preflight discovered settlement isolation line-pin drift; the exact matrix line re-pin companion is staged and Pluto independently reproduced red-before/green-after composition with no semantic expansion', {
    proposal: 'lane-evidence/noe/settlement-matrix-line-repin-companion-proposal-2026-12-17.md',
    patchSha256: settlementMatrixRepinShaBatch,
    firstIndependentPass: settlementMatrixRepinFirstPass ? 'lane-evidence/pluto/settlement-matrix-line-repin-review-PASS-2026-12-17.md' : null,
    secondIndependentPass: settlementMatrixRepinSecondPass ? 'lane-evidence/security-reviewer/settlement-matrix-repin-second-review-2026-12-18.md' : null,
    boundary: 'required if settlement isolation remains in batch; final composed-tree validation remains required'
  });
  if (settlementMatrixRepinStagedBatch && settlementMatrixRepinFirstPass && !settlementMatrixRepinSecondPass) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-MATRIX-REPIN-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement matrix line re-pin companion is required for composition and has Pluto first PASS, but second independent exact-bytes/composition review remains open',
    owner: 'assigned non-implementer second reviewer / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch',
      patchSha256: settlementMatrixRepinShaBatch,
      compositionDefect: 'settlement isolation shifts correction-action helper call sites from lines 145-151 to 137-143; without companion the composed matrix control is red',
      firstPass: 'lane-evidence/pluto/settlement-matrix-line-repin-review-PASS-2026-12-17.md verifies exact line pins, no semantic expansion, 81/81 focused matrix+rollup, typecheck/migration-list green on scratch composition',
      boundary: 'scratch composition is non-authoritative and approximate-base; final exact-tree validation still required'
    },
    recommendedAction: 'Complete one independent exact-bytes/composition review without duplicating an active claim. Keep the companion paired with settlement isolation in final ordering; final composed exact tree must rerun matrix/rollup/typecheck/migration-list controls.'
  });
  if (oracleDeferRecommended) positive('batch-v5-oracle-paired-defer-decision-support-published', 'Pluto published hash-bound decision support recommending v5 oracle machinery+wiring defer as one paired fast-follow item because current binding certification does not consume oracle-pinned V5 evidence', {
    decisionSupport: 'lane-evidence/pluto/v5-oracle-batch-scope-decision-support-2026-12-17.md',
    condition: 'defer is safe only if pin explicitly refuses all V5 oracle-pinned/exact-money/domain-validation claims; if CTO declares binding reliance, both artifacts become jointly certification-blocking'
  });
  if (gmr3DeferRuling.includes('V5 oracle machinery + wiring pair: DEFER RATIFIED')) positive('batch-v5-oracle-paired-defer-cto-ratified', 'CTO ratified deferral of v5 oracle machinery and wiring as one paired fast-follow: they must land together or not at all, and the pin must explicitly refuse all V5 oracle-derived claims', {
    ruling: 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md',
    owners: ['software-factory consumer definition', 'qa-engineer fixture validation'],
    fastFollowGate: 'a defined consumer — first V5 domain handler with golden-fixture reliance — is required before integration'
  });
  const g1ProbeV04 = readFileAt(ref, 'lane-evidence/software-factory/g1-acceptance-probe-v04-fixture-identity-2026-12-18.md') || '';
  if (g1ProbeV04.includes('fixture-identity hardening') && g1ProbeV04.includes('PASS — all 86 row-minus-digest canonical JSON SHA-256 values match') && g1ProbeV04.includes('frozen/product-surface probe | PASS')) positive('design-g1-acceptance-probe-v04-fixture-identity-hardened-offintegration', 'Software Factory self-corrected the unreviewed G1 DS3/APC v0.3 candidate into v0.4 with explicit fixture-case digest construction, tiered fixture input digests, exact artifact versions, 86-row digest recomputation, upstream preservation, frozen-surface containment, typecheck, and secret/path scans', {
    evidence: 'lane-evidence/software-factory/g1-acceptance-probe-v04-fixture-identity-2026-12-18.md',
    designCommit: 'e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0',
    boundary: 'implementer self-check only; design remains off-integration and independent QA machine-consumability review is separately scanned'
  });
  const g1QaV04Review = readFileAt(ref, 'lane-evidence/qa-engineer/g1-apc-v04-machine-consumability-review-2026-12-18.md') || '';
  if (g1QaV04Review.includes('FAIL — 29 of 31 checks PASS') && g1QaV04Review.includes('Continue the design HOLD')) upsertFinding({
    id: 'AW-DESIGN-G1-APC-V04-MACHINE-CONSUMABILITY-FAIL',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-design-blocked',
    title: 'independent QA machine-consumability review FAILed G1 acceptance-probe v0.4 despite 29/31 mechanical checks passing',
    owner: 'software-factory / Compliance / architecture / CTO', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/qa-engineer/g1-apc-v04-machine-consumability-review-2026-12-18.md',
      validationArtifact: 'lane-evidence/qa-engineer/g1-apc-v04-machine-consumability-validation-2026-12-18.json',
      reviewedDesignCommit: 'e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0',
      hardFailures: [
        'APC-V04-1 acceptance contract pins matrix as 260,896 bytes while exact artifact is 260,800 bytes, even though hash/line count match',
        'APC-V04-2 v0.4 contract stalely calls itself v0.3 in section 1',
        'APC-V04-3 digest-relevant array ordering/uniqueness semantics remain undeclared; six rows carry duplicate requiredPolicyKeys without semantics',
        'APC-V04-4 fixture-input digest selection remains ambiguous for 18 rows carrying design and implementation-family tiers'
      ],
      confirmedImprovements: ['MC-1 fixture-case digest rule closed', 'validation numbering fixed', 'artifact-version prose improved', 'fixture-input digest semantics substantially more precise'],
      boundary: 'review is evidence-only and does not authorize implementation; no product-surface mutation detected from the off-integration design branch'
    },
    recommendedAction: 'Keep the G1 design on HOLD. Require corrective exact v0.5 artifacts and independent re-review before any Compliance/architecture adoption or implementation authorization; do not treat implementer digest self-PASS as machine-consumability closure.'
  });
  if (oracleDeferRecommended && !ctoDocs.some((doc) => /oracle/i.test(doc.file))) upsertFinding({
    id: 'AW-BATCH-V5-ORACLE-SCOPE-CTO-DECISION-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'v5 oracle machinery/wiring defer recommendation is published, but CTO scope ruling is still absent',
    owner: 'CTO / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      decisionSupport: 'lane-evidence/pluto/v5-oracle-batch-scope-decision-support-2026-12-17.md',
      recommendation: 'defer both as one paired fast-follow item unless binding RC relies on V5 oracle results',
      currentDependence: 'no integrated-validation/CI certification path currently consumes validate:v5-reference-fixtures or oracle-pinned V5 evidence',
      requiredRestriction: 'pin must explicitly refuse V5 oracle-pinned, exact-money, V5-F01..F12, V4-G01..G12 doctrine closure, commercial/legal/pricing/production/domain correctness claims if deferred'
    },
    recommendedAction: 'CTO must explicitly accept defer with pin restrictions or declare binding reliance, in which case machinery+wiring become jointly certification-blocking. Do not include wiring or machinery separately.'
  });

  const manifestStaleStates = [];
  if (batchManifestCandidate.includes('implementer validation only; doctrine ratified by CTO') && migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2CodeHealthReview.includes('Verdict: PASS')) {
    manifestStaleStates.push('migration-EOL v2 row still says implementer validation only even though QA DB replay PASS and code-health semantic/mechanical PASS are canon');
  }
  if (batchManifestCandidate.includes('controls extended to 19/19') && batchManifestCandidate.includes('second independent PASS is required') && fmCiClosureReviewBatch.includes('22/22') && fmViktorCiAddendumBatch.includes('VERDICT: PASS on final landed bytes')) {
    manifestStaleStates.push('FM readiness row still describes stale 19/19/second-pass-pending state even though final 22/22 bytes carry CI Doctor and Viktor PASS evidence');
  }
  if (batchManifestCandidate.includes('zero independent review on exact v2 bytes') && matrixV2Review.includes('FAIL as GM-R closure')) {
    manifestStaleStates.push('GM-R3 matrix row still says zero independent review even though CI Doctor FAILed v2 closure and v3 whitelist redesign has now also failed independent closure review');
  }
  if (batchManifestCandidate.includes('requires explicit CTO freeze/product-test disposition before inclusion') && settlementCtoRulingBatch.includes('BATCH-INCLUDE, ratified')) {
    manifestStaleStates.push('settlement row still awaits CTO disposition even though CTO fe6cdaac ratified batch inclusion with conditions');
  }
  if (batchManifestCandidate.includes('one further independent PASS required') && gatecHashOnlyQaReplay.includes('Verdict:** **PASS') && gatecHashOnlyQaReplay.includes('2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c')) {
    manifestStaleStates.push('Gate-C hash-only row still says one further independent PASS is required even though QA published second independent mechanical/semantic replay PASS');
  }
  if (migrationCiDualPass && batchManifestCandidate.includes('second independent PASS for migration-list CI wiring') && batchManifestCandidate.includes('Angel assigned reviewer')) {
    manifestStaleStates.push('migration-list assignment/review-readiness rows still show Angel second-PASS assignment pending even though Pluto completed second independent PASS and dual patch-level review is complete');
  }
  if (batchManifestCandidate.includes('QA has claimed second independent replay and result is pending') && settlementQaReplay.includes('Verdict:** **PASS') && settlementQaReplay.includes('f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679')) {
    manifestStaleStates.push('settlement row still says QA second replay is pending even though QA published exact-patch independent PASS with the required construction proof analysis');
  }
  if (batchManifestCandidate.includes('scan-373 justification correction') && batchManifestCandidate.includes('implementer validation only') && scan373SemanticReview.includes('Verdict: PASS') && scan373SemanticReview.includes('e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf')) {
    manifestStaleStates.push('scan-373 row still says implementer validation only even though Noe published independent semantic PASS on exact patch bytes');
  }
  if (combinedScanStaged && !batchManifestCandidate.includes(combinedScanPatchSha256) && !batchManifestCandidate.includes(combinedScanPatchFile)) {
    manifestStaleStates.push(`combined scan-365/366/373 row still names only the superseded scan-373-only artifact/assignment even though CI Doctor staged exact combined v2 patch ${combinedScanPatchSha256.slice(0, 12)} with implementer validation`);
  }
  if (batchManifestCandidate.includes('no repair artifact yet') && rtG24RepairNoticeBatch.includes('repair staged off-branch') && rtG24RepairNoticeBatch.includes('54/54')) {
    manifestStaleStates.push('RT-G24V-01 row still says no repair artifact exists even though Release Tester staged the 54/54-verified repair patch and Alva/Pluto review routing is active');
  }
  if (matrixV4Present && batchManifestCandidate.includes('GM-R3 matrix v3') && !batchManifestCandidate.includes(matrixV4Sha) && !batchManifestCandidate.includes('matrix-gmr3-v4.patch')) {
    manifestStaleStates.push('GM-R3 matrix row still ends at failed v3 even though v4 channel-elimination candidate is now published and awaiting independent exact-bytes review');
  }
  if (matrixV4FailedClosure && batchManifestCandidate.includes(matrixV4Sha) && /assigned to CI Doctor|awaiting independent|pending v4 or defer|Do not batch before that PASS/i.test(batchManifestCandidate)) {
    manifestStaleStates.push('GM-R3 matrix row still presents v4 as awaiting CI Doctor/independent review even though CI Doctor FAILed exact v4 bytes; v5 or explicit defer decision is required');
  }
  if (syntheticSweepStagedBatch && /synthetic-email universal[\s\S]{0,700}(no reviewed patch artifact yet|TBD)/i.test(batchManifestCandidate)) {
    manifestStaleStates.push(`synthetic-email sweep row still says no reviewed artifact/TBD even though Noe canonized exact patch ${syntheticSweepShaBatch.slice(0, 12)} for independent review`);
  }
  if (matrixV7Present && batchManifestCandidate.includes('GM-R3 matrix v4') && !batchManifestCandidate.includes(matrixV7Sha) && !batchManifestCandidate.includes('matrix-gmr3-v7.patch') && matrixGmr3DeferRecommended) {
    manifestStaleStates.push('GM-R3 scope-cut row still centers v4/v5 even though v7 is the latest failed artifact and Pluto now recommends defer/fast-follow with explicit pin restrictions');
  }
  else if (!matrixV7Present && matrixV6Present && !batchManifestCandidate.includes(matrixV6Sha) && !batchManifestCandidate.includes('matrix-gmr3-v6.patch')) {
    manifestStaleStates.push('GM-R3 matrix row does not track v6 even though v6 supersedes v5 and closes destructuring/enumeration-primitive acquisition channels with disclosed nonclosure residuals');
  }
  else if (!matrixV7Present && !matrixV6Present && matrixV5Present && !batchManifestCandidate.includes(matrixV5Sha) && !batchManifestCandidate.includes('matrix-gmr3-v5.patch')) {
    manifestStaleStates.push('GM-R3 matrix row does not track v5 even though v5 supersedes FAILed v4 and carries the explicit mixed-concat residual/CTO adjudication question');
  }
  const ciCnEndToEndFailedBatch = ciCnEndToEndReviewBatch.includes('Verdict:** **FAIL') && ciCnEndToEndReviewBatch.includes('CI-ATLAS-CN-1');
  if (ciCnEndToEndFailedBatch && !ciCnRepairsVerifiedBatch && batchManifestCandidate.includes('Viktor now PASSes final machinery bytes')) {
    manifestStaleStates.push('review-readiness row still says Viktor PASSes final CI-CN/FM machinery bytes even though CI Doctor FAILed end-to-end viability and Viktor amended his PASS to FAIL');
  }
  if (ciCnEndToEndFailedBatch && !ciCnRepairsVerifiedBatch && batchManifestCandidate.includes('small additive delta only')) {
    manifestStaleStates.push('CI-CN assignment row still frames remaining work as a small additive emission-delta verification even though generator/preflight identity disagreement and host-path containment defects require repair-forward');
  }
  if (ciCnRepairsVerifiedBatch && !ciCnExtendedContainmentFailedBatch && batchManifestCandidate.includes('Viktor now PASSes final machinery bytes') && batchManifestCandidate.includes('small additive delta only')) {
    manifestStaleStates.push('CI-CN readiness/assignment rows still describe pre-repair final-bytes uncertainty even though Viktor verified the 055734cc repairs; only downstream ARMAN-CN-4 rollup consumer binding remained and is now separately repair-passed');
  }
  if (ciCnExtendedContainmentFailedBatch && batchManifestCandidate.includes('Viktor now PASSes final machinery bytes')) {
    manifestStaleStates.push('CI-CN readiness row still implies final machinery-byte closure even though CI Doctor re-verification FAILed containment: Windows extended-length inside-repo spelling is accepted/emitted');
  }
  if (ciCnExtendedContainmentFailedBatch && batchManifestCandidate.includes('small additive delta only')) {
    manifestStaleStates.push('CI-CN assignment row still frames remaining work as small additive verification even though spelling-independent containment requires class-wide canonicalization/fail-closed repair');
  }
  if (validatorV3DualCoveredBatch && (batchManifestCandidate.includes('current validator is FAILed') || batchManifestCandidate.includes('not batch/certification-ready in current form') || !batchManifestCandidate.includes(validatorV3ShaBatch))) {
    manifestStaleStates.push('validator rows still treat the synthetic estate validator as FAILed/uncorrected and do not bind CTO-ratified exact v3 operation 14 even though Noe plus Security complementary PASS evidence exists');
  }
  if (gmr3ValidatorScopeRuling.includes('complementary-axis coverage as dual verification') && batchManifestCandidate.includes('QA/CI second review or explicit CTO substitution plus exact-candidate seed/canary/portal/harness verification remain')) {
    manifestStaleStates.push('synthetic sweep trio row still awaits QA/CI second review even though CTO fc9939fc accepted complementary-axis dual coverage for patch-level mechanics; OBS-1 legal-template doctrine remains the separate blocker');
  }
  if (batchManifestCandidate.includes('ARMAN-CN-4') && batchManifestCandidate.includes('second independent exact-bytes PASS required') && batchGateStatus.includes('Security second exact-bytes PASS now published')) {
    manifestStaleStates.push('ARMAN-CN-4 row/readiness notes still await second exact-bytes PASS even though Security second PASS is canon and gate status is green patch-level');
  }
  if (settlementMatrixRepinDualPass && (batchManifestCandidate.includes('settlement matrix companion second PASS') || batchGateStatus.includes('second independent review pending'))) {
    manifestStaleStates.push('settlement matrix companion/gate status still says second independent review pending even though Security second exact-bytes PASS is canon; only final composed-tree validation remains');
  }
  if (assemblyWindowOpen && batchGateStatus.includes('CTO has not yet used explicit assembly-window-open wording')) {
    manifestStaleStates.push('batch gate board still says explicit assembly-window wording is missing even though CTO 935e7268 opened the exact window and authorized Release Tester op0+ops1-14');
  }
  if (outboundRecipientGuardrailPassed && batchGateStatus.includes('conditioned on Security verification that outbound recipients never resolve from legal content')) {
    manifestStaleStates.push('synthetic/OBS-1 gate text still treats the Security outbound-recipient guardrail verification as pending even though the CTO-conditioned probe PASS is canon');
  }
  if (complianceOracleScopeInput.includes('approval metadata exists, but is narrow') && batchManifestCandidate.includes('authoritative oracle approval metadata is absent')) {
    manifestStaleStates.push('oracle machinery row still says authoritative approval metadata is absent even though Compliance clarified a narrow oracle-identity approval pin exists');
  }
  if (latestBatchCompositionIsV2 && batchManifestCandidate.includes('and oracle wiring with zero mechanical conflicts')) {
    manifestStaleStates.push('mechanical-composition paragraph still cites the superseded v1 seven-patch chain including oracle wiring even though CI Doctor v2 excludes oracle wiring pending scope decision and probes a different first-batch chain');
  }
  const syntheticSweepFailedUniversalBatch = syntheticSweepShaBatch && syntheticSweepReviewBatch.includes(syntheticSweepShaBatch) && syntheticSweepReviewBatch.includes('FAIL as the claimed universal synthetic-email closure');
  if (syntheticSweepFailedUniversalBatch && (batchManifestCandidate.includes('no reviewed PASS yet') || batchManifestCandidate.includes('independent semantic reviewer TBD'))) {
    manifestStaleStates.push('synthetic-email row/assignment still treats independent semantic review as pending even though CI Doctor FAILed the candidate as universal closure (CI-SES-1 residual synthetic-estate domains plus unclassified negative controls)');
  }
  const rtG24PlutoPassedBatch = rtG24PlutoSemanticPassBatch.includes('PASS for batch inclusion as semantic-primary review') && rtG24PlutoSemanticPassBatch.includes('26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb');
  if (rtG24PlutoPassedBatch && (batchManifestCandidate.includes('Pluto semantic-primary adjudication') || batchManifestCandidate.includes('Pluto assigned reviewer'))) {
    manifestStaleStates.push('RT-G24V-01 rows still await Pluto semantic-primary adjudication even though Pluto PASSed the exact repair artifact as semantic-primary; only governed batch composition/exact-SHA execution remains');
  }
  const scannerV23FailedBatch = plutoScannerReviewBatch.includes('b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830') && plutoScannerReviewBatch.includes('Scanner v23 scoped review') && /FAIL\s*\/\s*superseded by v24/i.test(plutoScannerReviewBatch);
  const scannerManifestLines = lines(batchManifestCandidate).filter((line) => /scanner v2\d|scanner\/witness/i.test(line)).join('\n');
  if ((scannerV23FailedBatch || scannerV24DirectiveBatch.includes('prohibition-by-class')) && scannerManifestLines.includes('scanner v23') && /pending Pluto\/independent review|review active\/running|current scanner\/witness batch candidate/i.test(scannerManifestLines)) {
    manifestStaleStates.push('scanner rows still present v23 as pending/current even though Pluto FAILed/superseded it and CTO directed v24 prohibition-by-class rather than further form enumeration');
  }
  const scannerProposalFilesBatch = listFilesAt(ref, 'lane-evidence/noe')
    .map((file) => ({ file, version: (file.match(/product-evidence-boundary-scanner-hardening-v(\d+)-proposal-/) || [])[1] }))
    .filter((row) => row.version)
    .sort((a, b) => Number(a.version) - Number(b.version));
  const latestScannerProposalBatch = scannerProposalFilesBatch.at(-1)?.file ? (readFileAt(ref, scannerProposalFilesBatch.at(-1).file) || '') : '';
  const latestScannerVersionBatch = scannerProposalFilesBatch.at(-1)?.version ? `v${scannerProposalFilesBatch.at(-1).version}` : null;
  const latestScannerHashBatch = (latestScannerProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const latestScannerPatchFileBatch = (latestScannerProposalBatch.match(/Patch artifact:\s*`([^`]+)`/) || [])[1] || null;
  const latestScannerFailedInPlutoBatch = Boolean(latestScannerVersionBatch && latestScannerHashBatch && scannerPlutoResidualBatch.includes(latestScannerHashBatch) && new RegExp(`${latestScannerVersionBatch}[\s\S]{0,900}verdict:\s*FAIL`, 'i').test(scannerPlutoResidualBatch));
  const manifestScannerTracksLatest = Boolean(latestScannerHashBatch && (batchManifestCandidate.includes(latestScannerHashBatch) || (latestScannerPatchFileBatch && batchManifestCandidate.includes(latestScannerPatchFileBatch))));
  if (!manifestScannerTracksLatest && latestScannerVersionBatch && (batchManifestCandidate.includes('under Pluto review') || batchManifestCandidate.includes('pending Pluto/independent review'))) {
    manifestStaleStates.push(`scanner row does not track current ${latestScannerVersionBatch} artifact/hash even though that is now the required independent-review target`);
  }
  if (batchManifestCandidate.includes('scanner v20, settlement second PASS, migration-list second PASS, scan-373 semantic adjudication') && settlementQaReplay.includes('Verdict:** **PASS') && scan373SemanticReview.includes('Verdict: PASS') && latestScannerVersionBatch && Number(latestScannerVersionBatch.slice(1)) > 20) {
    manifestStaleStates.push('composition-probe aftermath paragraph still says scanner v20, settlement second PASS, and scan-373 adjudication remain open even though settlement/scan-373 are complete and scanner v21 is now the current candidate');
  }
  if (latestScannerFailedInPlutoBatch && latestScannerHashBatch && batchManifestCandidate.includes(latestScannerHashBatch) && /under Pluto review|pending Pluto\/independent review|pending independent review|under review/i.test(batchManifestCandidate)) {
    manifestStaleStates.push(`scanner row still presents ${latestScannerVersionBatch} as under/pending review even though Pluto has FAILed that exact artifact; the next scanner revision or explicit defer/exclusion state is required`);
  }
  if (batchManifestCandidate.includes('removed from first batch') && batchManifestCandidate.includes('v24 (`da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4`') && batchManifestCandidate.includes('current scanner/witness batch candidate')) {
    manifestStaleStates.push('scanner closing note still presents v24 as the current scanner/witness batch candidate even though the main row now correctly removes scanner v24/v25/v26 from the first batch and records v27 fast-follow FAIL');
  }
  if (replacementAssemblyWindowOpen && batchOperationManifestDraft.includes('op14')) {
    manifestStaleStates.push('machine operation manifest draft still includes op14/validator v3 even though CTO ea780a44 aborted 0371ee44 and restricted replacement assembly to op0+ops1-13 with validator v4 as separately governed fast-follow');
  }
  if (replacementAssemblyWindowOpen && op13ScratchValidation.includes('102/102 tests passed') && op13ScratchValidation.includes('46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b')) positive('batch-op13-only-scratch-recomposition-validation-green', 'Noe decision-enabling scratch recomposition of op0+ops1-13 excluding op14 passed typecheck, migration-list reconciliation, evidence dependency scan, and focused suite 102/102 on the old locked base', {
    evidence: 'lane-evidence/noe/op13-only-scratch-recomposition-validation-2026-12-18.md',
    scratchTree: '46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b',
    boundary: 'decision-enabling diagnostic only; not staging, not Release Tester official output, not composed-tree approval, and not binding for the post-compaction replacement base/tree'
  });
  if (replacementAssemblyWindowOpen && postcompactionOp13Rehearsal.includes('evidence-artifact size scan passed') && postcompactionOp13Rehearsal.includes('55815f6d167867cdd0f5aff092b4ea6d08f156ca')) positive('batch-postcompaction-op13-evidence-size-rehearsal-green', 'Noe post-compaction scratch rehearsal recomposed op0+ops1-13 on temporary base 0024908d and evidence-artifact size scan passed, confirming gzip compaction plus op0 clears the inherited size blocker in that expected shape', {
    evidence: 'lane-evidence/noe/postcompaction-op13-scan-rehearsal-2026-12-18.md',
    temporaryBase: '0024908d',
    scratchTree: '55815f6d167867cdd0f5aff092b4ea6d08f156ca',
    boundary: 'scratch diagnostic only; integration product surfaces subsequently moved, so this tree/base cannot bind the final replacement staging bytes'
  });
  if (autocrlfExactByteHazard.includes('git archive` is not byte-safe') && autocrlfExactByteHazard.includes('core.autocrlf=true')) upsertFinding({
    id: 'AW-VALIDATION-WINDOWS-AUTOCRLF-EXACT-BYTE-HAZARD',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-operational-control-required',
    title: 'Windows autocrlf can make archive/working-copy bytes differ from canonical object bytes while filtered git hash-object and clean status falsely appear exact',
    owner: 'Release Tester / validation lanes / exact-SHA heavy-validation operators', refs: { integration: ref },
    evidence: {
      report: 'lane-evidence/ci-doctor/staging-0371-windows-autocrlf-exact-byte-hazard-2026-12-18.md',
      exactMeasurements: 'Gate-C canonical object 4,558,301 bytes sha256 dbd82d88…85f5 versus Windows checkout/archive 4,600,320 bytes sha256 f6dcb3cc…; patch artifacts show analogous CRLF working-copy hash drift',
      falseAssuranceChannel: 'default git hash-object equals canonical blob because the clean filter normalizes CRLF, and git status can remain clean even though filesystem bytes differ',
      requiredHygiene: ['record effective core.autocrlf and git ls-files --eol', 'create validation worktrees with conversion disabled before first checkout', 'use git -c core.autocrlf=false archive or direct binary git cat-file/git show object capture', 'verify pinned patch hashes against canonical blob bytes', 'do not use default hash-object/clean status as exact-filesystem proof'],
      boundary: 'not a composition FAIL and not authorization to mutate staging or broaden .gitattributes during the freeze'
    },
    recommendedAction: 'Require byte-capture method disclosure in every replacement exact-SHA validation artifact. Treat naive Windows filesystem hashes or unqualified archive output as non-binding; use canonical object capture or conversion-disabled invocation.'
  });
  if (syntheticSweepStagedBatch && latestScannerProposalBatch.includes('Composition interaction disclosed') && latestScannerProposalBatch.includes('scanner-allowlisted e2e files')) upsertFinding({
    id: 'AW-BATCH-SCANNER-SYNTHETIC-ALLOWANCE-COMPOSITION-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'scanner candidate and synthetic-email sweep have a disclosed exact-line/hash allowance interaction that cannot be reviewed from standalone patch bytes',
    owner: 'Noe / Pluto scanner reviewer / batch composed-tree reviewers', refs: { integration: ref },
    evidence: {
      scannerProposalVersion: latestScannerVersionBatch,
      scannerPatchSha256: latestScannerHashBatch,
      syntheticSweepPatchSha256: syntheticSweepShaBatch,
      disclosure: 'scanner v23 proposal states the synthetic-email sweep changes exact bytes in scanner-allowlisted legal-documents/profitability e2e files; allowance inputs must be refreshed or explicitly adjudicated on final assembled bytes',
      risk: 'individual patch PASS evidence does not bind the composed tree; stale exact-line/hash allowances could either false-fire or silently misrepresent the reviewed input if refreshed outside final composition review'
    },
    recommendedAction: 'If both candidates remain in scope, defer scanner allowance refresh/adjudication to the exact assembled batch tree and make it explicit composed-tree review material. Do not pre-refresh against the pre-sweep base and do not treat standalone patch PASSes as composed-tree closure.'
  });
  if (batchManifestCandidate.includes('Recommended first-batch inclusion set') && manifestStaleStates.length) upsertFinding({
    id: 'AW-BATCH-MANIFEST-REVIEW-STATE-STALE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'batch manifest candidate remains internally stale against newer review/disposition and replacement-assembly canon',
    owner: 'Noe / CTO batch coordinators', refs: { integration: ref },
    evidence: {
      manifest: 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
      staleStates: manifestStaleStates,
      risk: 'assembly reviewers may use superseded review states when deciding inclusion gates, second-PASS sufficiency, or deferral scope',
      positiveNote: 'the addenda now correctly update RT-G24V-01 and the current scanner version, but the main table/review-readiness sections remain stale'
    },
    recommendedAction: 'Refresh the authoritative/candidate manifest immediately before assembly freeze. Bind each inclusion row to current exact review artifacts and mark superseded states explicitly; do not rely on markdown addenda to correct stale main-table rows.'
  });

  if (gatecHashOnlyQaReplay.includes('Verdict:** **PASS') && gatecHashOnlyQaReplay.includes('2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c')) positive('batch-gatec-hash-only-second-independent-pass', 'Gate-C hash-only candidate now carries QA second independent mechanical/semantic replay PASS on exact canonical patch bytes', {
    review: 'lane-evidence/qa-engineer/gate-c-hash-only-independent-replay-2026-12-17.md',
    patchSha256: '2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c',
    caveat: 'DB-backed fixture replay was environmentally incomplete but explicitly assessed not a candidate defect; composed-batch dual PASS still required'
  });
  if (scan373SemanticReview.includes('Verdict: PASS') && scan373SemanticReview.includes('e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf')) positive('batch-scan373-semantic-review-pass', 'scan-373 users/control-plane justification correction now has Noe independent semantic PASS on exact patch bytes', {
    review: 'lane-evidence/noe/scan-373-semantic-review-2026-12-17.md',
    patchSha256: 'e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf',
    scopeBoundary: 'patch-level semantic adjudication only; composed-batch dual PASS and exact final execution still required; scan-365/366 similar boilerplate explicitly remains a separate Security/CTO class'
  });
  const combinedScanCorrectionArtifacts = listFilesAt(ref, 'lane-evidence/ci-doctor')
    .filter((file) => /scan-365|scan-366|scan-365-366-373|combined-scan/i.test(file));
  const combinedScanCorrectionRequired = batchManifestCandidate.includes('combined scan-365/366/373') || batchManifestCandidate.includes('scan-365/366/373 justification correction');
  if (combinedScanCorrectionRequired && !combinedScanCorrectionArtifacts.some((file) => file.endsWith('.patch'))) upsertFinding({
    id: 'AW-BATCH-SCAN365-366-373-COMBINED-CORRECTION-MISSING',
    class: 'validation-evidence', severity: 'high', status: 'tracked-batch-candidate',
    title: 'scan-373-only semantic correction is PASSed but the now-required combined scan-365/366/373 correction artifact does not exist',
    owner: 'CI Doctor implementation / Security-CTO semantic routing / Noe batch manifest', refs: { integration: ref },
    evidence: {
      scan373OnlyPatch: 'lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch',
      scan373OnlySha256: 'e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf',
      scan373PassScope: 'lane-evidence/noe/scan-373-semantic-review-2026-12-17.md expressly excludes the scan-365/366 boilerplate class',
      manifestRequirement: 'batch manifest requires one combined scan-365/366/373 correction sweep and independent PASS before treating correction scope complete',
      matchingCiDoctorArtifacts: combinedScanCorrectionArtifacts,
      defectClass: 'scan-365/366 repeat the same false control-plane-denial boilerplate as corrected scan-373; correcting only scan-373 leaves false evidence-registry justification bytes in the batch candidate'
    },
    recommendedAction: 'CI Doctor must produce the combined scan-365/366/373 v2 artifact off-branch, with exact patch hash and independent semantic PASS. Do not treat the scan-373-only PASS as completing the correction scope.'
  });
  if (combinedScanStaged) {
    positive('batch-scan365-366-373-combined-artifact-staged', 'CI Doctor staged the required combined scan-365/366/373 correction as exact LF patch bytes with implementer apply/typecheck/scan-core validation', {
      patch: combinedScanPatchFile,
      patchSha256: combinedScanPatchSha256,
      implementerValidation: 'forward/reverse apply PASS, diff-check PASS, typecheck PASS, scan-core zero violations and 59/59 positive controls on patched state',
      supersedes: 'scan-373-only artifact e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf for batch composition',
      independentPassFiles: combinedScanIndependentPassFiles,
      independentFailFiles: combinedScanIndependentFailFiles
    });
    if (combinedScanIndependentFailFiles.length) upsertFinding({
      id: 'AW-BATCH-SCAN365-366-373-COMBINED-CORRECTION-REVIEW-FAILED',
      class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
      title: 'combined scan-365/366/373 correction artifact failed independent semantic/exact-bytes review',
      owner: 'CI Doctor implementation / independent semantic reviewer / Noe batch manifest', refs: { integration: ref },
      evidence: { patch: combinedScanPatchFile, patchSha256: combinedScanPatchSha256, independentFailFiles: combinedScanIndependentFailFiles },
      recommendedAction: 'Do not include the combined correction until the reviewer-identified semantic defect is repaired in a new exact artifact and independently PASSed.'
    });
    else if (!combinedScanIndependentPassFiles.length) upsertFinding({
      id: 'AW-BATCH-SCAN365-366-373-COMBINED-CORRECTION-REVIEW-PENDING',
      class: 'validation-evidence', severity: 'high', status: 'tracked-batch-candidate',
      title: 'combined scan-365/366/373 correction artifact is staged with implementer validation but still lacks independent semantic/exact-bytes PASS',
      owner: 'independent semantic reviewer / Noe batch manifest / CTO batch coordination', refs: { integration: ref },
      evidence: {
        patch: combinedScanPatchFile,
        patchSha256: combinedScanPatchSha256,
        implementerEvidence: 'lane-evidence/ci-doctor/scan-365-366-373-text-correction-v2-validation-2026-12-17.md expressly says implementer evidence only, not independent semantic PASS',
        validatedScope: 'exactly three registry justification strings for scan-365 users, scan-366 auth_sessions, and scan-373 users; identity/matching fields unchanged',
        implementerValidation: 'scan-core zero violations, 59/59 positive controls, 0 unclassified exact-target accesses, typecheck PASS, clean forward/reverse apply',
        compositionImpact: 'supersedes scan-373-only v1, so existing composition proof and manifest rows binding v1 are stale'
      },
      recommendedAction: 'Obtain independent semantic/exact-bytes PASS for the exact combined patch before batch inclusion. Verify that scan-365/366 admissibility reasoning is occurrence-specific and does not broaden control-plane access beyond the narrow synthetic arrangement-plane purpose.'
    });
    else positive('batch-scan365-366-373-combined-independent-pass', 'combined scan-365/366/373 correction artifact has independent PASS coverage; composed-batch review and exact final execution remain required', {
      patch: combinedScanPatchFile,
      patchSha256: combinedScanPatchSha256,
      passFiles: combinedScanIndependentPassFiles
    });
  }

  const matrixCurrent = matrixV7Present
    ? { version: 'v7', key: 'gatec-matrix-gmr3-v7-computed-access-closure', artifact: 'lane-evidence/code-health/matrix-gmr3-v7.patch', sha256: matrixV7Sha, failed: matrixV7FailedClosure, passed: false, reviewState: matrixV7FailedClosure ? (matrixGmr3DeferRecommended ? 'v7 failed independent review for computed-destructuring acquisition; Pluto recommends defer/fast-follow with pin restrictions, but CTO scope ruling is required' : 'v7 failed independent review for computed-destructuring zero-finding acquisition; closure/defer decision required') : 'v7 implements computed-access/destructuring closure and scan-cost repair; independent exact-bytes review required', token: 'matrix-gmr3-v7' }
    : matrixV6Present
    ? { version: 'v6', key: 'gatec-matrix-gmr3-v6-acquisition-closures', artifact: 'lane-evidence/code-health/matrix-gmr3-v6.patch', sha256: matrixV6Sha, failed: matrixV6FailedClosure, passed: matrixV6PassedClosure, reviewState: matrixV6FailedClosure ? 'v6 supersedes v5 but failed independent review' : matrixV6PassedClosure ? 'v6 has independent exact-bytes PASS, but disclosed mixed-concat/exotic residuals still require CTO accept/defer adjudication' : 'v6 closes destructuring and enumeration-primitive acquisition channels with implementer 55/55 validation; independent review plus CTO residual adjudication required', token: 'matrix-gmr3-v6' }
    : matrixV5Present
      ? { version: 'v5', key: 'gatec-matrix-gmr3-v5-template-capability', artifact: 'lane-evidence/code-health/matrix-gmr3-v5.patch', sha256: matrixV5Sha, failed: matrixV5FailedClosure, passed: matrixV5PassedClosure, reviewState: matrixV5FailedClosure ? 'v5 supersedes failed v4 but itself failed independent review' : matrixV5PassedClosure ? 'v5 template-capability hardening has independent exact-bytes PASS, but disclosed mixed-concat residual still requires CTO accept/defer adjudication' : 'v5 supersedes failed v4 and closes template capability construction, but implementer discloses mixed-concat nonclosure; independent review plus CTO residual adjudication required', token: 'matrix-gmr3-v5' }
      : matrixV4Present
        ? { version: 'v4', key: 'gatec-matrix-gmr3-v4-channel-elimination', artifact: 'lane-evidence/code-health/matrix-gmr3-v4.patch', sha256: matrixV4Sha, failed: matrixV4FailedClosure, passed: matrixV4PassedClosure, reviewState: matrixV4FailedClosure ? 'v4 supersedes failed v3 but itself failed independent closure review; superseded once v5/v6 canon is present' : matrixV4PassedClosure ? 'v4 channel-elimination redesign has independent exact-bytes PASS; composed-batch dual PASS still required' : 'v4 supersedes failed v3 with constructor-channel elimination and freeze-exemption deletion; implementer validation only pending independent exact-bytes review', token: 'matrix-gmr3-v4' }
        : matrixV3Present
          ? { version: 'v3', key: 'gatec-matrix-gmr3-v3-whitelist-hardening', artifact: 'lane-evidence/code-health/matrix-gmr3-v3.patch', sha256: matrixV3Sha, failed: matrixV3FailedClosure, passed: false, reviewState: matrixV3FailedClosure ? 'v3 supersedes failed v2 but itself failed independent closure review; superseded once v4/v5/v6 canon is present' : 'v3 supersedes failed v2 with whitelist-construction redesign; implementer validation only pending independent exact-bytes review', token: 'matrix-gmr3-v3' }
          : matrixV2Present
            ? { version: 'v2', key: 'gatec-matrix-gmr3-v2-hardening', artifact: 'lane-evidence/code-health/matrix-gmr3-v2.patch', sha256: matrixV2Sha, failed: matrixV2FailedClosure, passed: false, reviewState: 'v2 supersedes/withdraws v1 but CI Doctor FAILed it as closure; superseded once v3/v4/v5/v6 canon is present', token: 'matrix-gmr3-v2' }
            : { version: 'v1', key: 'gatec-matrix-gmr3-hardening', artifact: 'lane-evidence/code-health/matrix-gmr3-v1.patch', sha256: 'dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a', failed: false, passed: false, reviewState: 'v1 candidate is stale/withdrawn once v2/v3/v4/v5/v6 canon is present; no independent review yet', token: 'matrix-gmr3' };
  const queueCandidates = [
    {
      key: 'gatec-hash-only-registry-matching',
      artifact: 'lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch',
      sha256: '2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c',
      present: registration.includes('hash-only-matching-ci-doctor-v1.patch'),
      reviewState: gatecHashOnlyQaReplay.includes('Verdict:** **PASS') ? 'code-health first independent PASS plus QA second independent mechanical/semantic replay PASS published; composed-batch dual PASS still required' : 'code-health independent PASS published; second independent review still required',
      batchSemanticToken: 'hash-only'
    },
    {
      key: matrixCurrent.key,
      artifact: matrixCurrent.artifact,
      sha256: matrixCurrent.sha256,
      present: (!matrixCurrent.failed && matrixCurrent.version !== 'v1') || (matrixCurrent.version === 'v1' && registration.includes('matrix-gmr3-v1.patch')),
      reviewState: matrixCurrent.reviewState,
      batchSemanticToken: matrixCurrent.token
    },
    {
      key: 'migration-list-governance-ci-wiring',
      artifact: 'lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch',
      sha256: '610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56',
      present: migrationCiProposal.includes('queued batch-adjudication input only'),
      reviewState: migrationCiDualPass ? 'dual patch-level independent PASS complete: CI Doctor first PASS plus Pluto second exact-bytes PASS; composed exact tree, exact-candidate CI execution/artifact inspection, and DB replay remain required' : migrationCiDoctorReview.includes('Verdict: PASS') && migrationCiDoctorReview.includes('610e844bd3593583') ? 'CI Doctor first independent PASS for exact patch; second independent PASS still required' : 'review-ready QA proposal; no independent PASS found in scanned canon',
      batchSemanticToken: 'migration-list-governance-ci-wiring'
    },
    {
      key: 'v5-golden-fixture-oracle-money-hardening',
      artifact: 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch',
      sha256: '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
      present: oracleMoneyProposal.includes('queued batch-adjudication input only'),
      reviewState: complianceOracleReview.includes('canon-fit PASS') ? 'Compliance canon-fit PASS for oracle-pin and exact-money machinery; batch-level/second review posture still requires reconciliation' : 'review-ready QA proposal; no independent PASS found in scanned canon',
      batchSemanticToken: 'oracle-money'
    },
    {
      key: 'v5-oracle-manifest-product-wiring',
      artifact: 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch',
      sha256: '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
      present: oracleWiringProposal.includes('freeze-compliant batch input only'),
      reviewState: complianceOracleWiringReview.includes('canon-fit PASS') && complianceOracleWiringReview.includes('462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb') ? 'Compliance independent canon-fit PASS for exact wiring bytes, narrow to oracle identity copy/boundary shape; batch landing and operational closure remain open' : 'QA composition validation PASS in required mode; no independent pre-landing PASS found in scanned canon',
      batchSemanticToken: 'oracle-manifest-product-wiring'
    },
    {
      key: 'settlement-matrix-line-repin-companion',
      artifact: 'lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch',
      sha256: settlementMatrixRepinShaBatch,
      present: settlementMatrixRepinStagedBatch,
      reviewState: settlementMatrixRepinFirstPass ? 'Pluto first independent PASS reproduced red-before/green-after exact composition with no semantic expansion; second independent review required' : 'required composition companion staged; independent exact-bytes/composition review required',
      batchSemanticToken: 'settlement-matrix-line-repin-companion'
    },
    {
      key: 'synthetic-email-universal-sweep',
      artifact: syntheticSweepVersionBatch === 'v2' ? 'lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch' : 'lane-evidence/noe/synthetic-email-universal-sweep-2026-12-17.patch',
      sha256: syntheticSweepShaBatch,
      present: syntheticSweepStagedBatch,
      reviewState: syntheticSweepVersionBatch === 'v2'
        ? syntheticMatrixRepinStagedBatch
          ? 'CI Doctor semantic estate/negative-control scope PASSed but exact v2 failed batch readiness for missing matrix re-pin; companion repair is now staged, so the sweep+companion pair requires fresh exact-bytes independent re-review, corrected/direct estate validation, batch binding, and DB/runtime canary execution'
          : syntheticSweepIndependentFailFilesBatch.length
            ? `v2 semantic estate scope passed but exact patch failed batch readiness in ${syntheticSweepIndependentFailFilesBatch.join(', ')} because the Gate-C matrix re-pin is missing`
            : syntheticSweepIndependentPassFilesBatch.length
              ? `v2 has independent PASS evidence in ${syntheticSweepIndependentPassFilesBatch.join(', ')}; batch binding, composed review, and DB/runtime canary execution still required`
              : 'v2 supersedes FAILed v1 and claims CI-SES-1 closure through settlement actor rotation plus explicit negative-control classification; independent semantic/exact-bytes PASS, batch binding, and DB/runtime canary execution still required'
        : syntheticSweepReviewBatch.includes('FAIL as the claimed universal synthetic-email closure') ? 'exact owner-literal rotation mechanically correct, but CI Doctor FAILed universal closure for residual non-example.invalid synthetic fixture users and unclassified negative controls; scoped follow-up artifact required' : 'Noe implementer validation published for exact universal literal rotation; no independent semantic/exact-bytes PASS, authoritative batch scope binding, or DB/runtime canary execution yet',
      batchSemanticToken: syntheticSweepVersionBatch === 'v2' ? 'synthetic-email-universal-sweep-v2' : 'synthetic-email universal'
    },
    {
      key: 'synthetic-email-matrix-repin-companion',
      artifact: 'lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch',
      sha256: syntheticMatrixRepinShaBatch,
      present: syntheticMatrixRepinStagedBatch,
      reviewState: 'narrow companion repairs the exact CI-SES2-1 matrix re-pin omission; because Noe authored both sweep and companion, exact pair requires independent re-review and final composed-byte matrix/estate validation',
      batchSemanticToken: 'synthetic-email-matrix-repin-companion'
    },
    {
      key: 'gatec-registry-synthetic-email-repin-companion',
      artifact: 'lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch',
      sha256: gatecRegistryRepinShaBatch,
      present: gatecRegistryRepinStagedBatch,
      reviewState: gatecRegistryRepinPass ? 'Pluto independent exact-bytes PASS: exactly nine stale/unregistered rows before, zero after; hashes and semantic equivalence reproduced. Final staging hash reverification and composed dual PASS remain.' : 'required companion when synthetic sweep and hash-only Gate-C matching compose; independent exact hash/semantic-equivalence review required',
      batchSemanticToken: 'gatec-registry-synthetic-email-repin-companion'
    },
    {
      key: 'synthetic-email-estate-validator-v3',
      artifact: 'lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch',
      sha256: validatorV3ShaBatch,
      present: validatorV3StagedBatch,
      reviewState: validatorV3DualCoveredBatch && gmr3ValidatorScopeRuling.includes('enters batch as operation 14') ? 'CTO-ratified operation 14; Noe exact-bytes PASS plus Security complementary non-static-axis PASS; static-only remains non-certifying and exact final-tree validation remains mandatory' : validatorV3DualCoveredBatch ? 'Noe exact-bytes PASS plus Security complementary non-static-axis PASS; CTO batch-scope disposition and exact final-tree validation remain' : syntheticValidatorFailedBatch ? 'v1 failed for multiline insert context evasion; v3 supersedes it and requires independent exact-bytes/complementary review' : 'v3 validator machinery implementer-validated; independent review required',
      batchSemanticToken: 'synthetic-email-estate-validator-v3'
    },
    {
      key: 'scan365-366-373-combined-justification-correction',
      artifact: combinedScanPatchFile,
      sha256: combinedScanPatchSha256,
      present: combinedScanStaged,
      reviewState: combinedScanIndependentFailFiles.length ? 'combined artifact failed independent review' : combinedScanIndependentPassFiles.length ? 'combined artifact has independent PASS; composed-batch review still required' : 'combined artifact staged with implementer validation only; independent semantic/exact-bytes PASS required',
      batchSemanticToken: 'scan-365-366-373-text-correction-ci-doctor-v2'
    },
    {
      key: 'migration-eol-canonical-hash-hardening-v2',
      artifact: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch',
      sha256: '2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3',
      present: migrationEolV2Validation.includes('batch candidate only') && migrationEolV2Validation.includes('migration-eol-canonical-hash-hardening-ci-doctor-v2.patch'),
      reviewState: migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2CodeHealthReview.includes('Verdict: PASS') ? 'QA DB-backed replay PASS plus code-health semantic/mechanical PASS on exact bytes; composed-batch assembly/dual-PASS execution remains' : 'amended v2 candidate addresses the v1 semantic-control blocker by implementer validation; independent pre-landing PASS and authorized DB replay still required',
      batchSemanticToken: 'migration-eol-canonical-hash-hardening-ci-doctor-v2'
    }
  ].filter((candidate) => candidate.present);

  const batchRunbookV2Text = readFileAt(ref, 'lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md') || '';
  const plutoOperationManifestJson = readFileAt(ref, 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json') || '';
  const batchCoordinationText = `${batchTable}
${batchManifestCandidate}
${batchRunbookV2Text}
${plutoOperationManifestJson}`;
  const batchMentionsCandidate = (candidate) => Boolean(
    (candidate.sha256 && batchCoordinationText.includes(candidate.sha256))
    || (candidate.sha256 && batchCoordinationText.includes(`${candidate.sha256.slice(0, 8)}...`))
    || batchCoordinationText.includes(candidate.artifact)
    || batchCoordinationText.includes(candidate.batchSemanticToken)
  );
  const omittedCandidates = queueCandidates.filter((candidate) => !batchMentionsCandidate(candidate));
  if (omittedCandidates.length) upsertFinding({
    id: 'AW-BATCH-CANDIDATE-INVENTORY-INCOMPLETE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'hard-freeze batch queue omits live validation-machinery patch candidates that canon says must enter the single batch path',
    owner: 'Noe/Pat batch coordinators / CTO', refs: { integration: ref },
    evidence: {
      batchTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md',
      registration: 'lane-evidence/code-health/batch-candidate-registration-2026-12-17.md',
      manifestCandidate: batchManifestCandidate ? 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md partially reconciles inventory but remains CTO-unratified coordination markdown' : null,
      omittedCandidates: omittedCandidates.map((candidate) => ({
        key: candidate.key,
        artifact: candidate.artifact,
        sha256: candidate.sha256,
        reviewState: candidate.reviewState
      })),
      consequence: 'under the single-batch ruling, an omitted live patch candidate has no alternate lawful landing channel; omission can silently strand freeze/certification repairs',
      independentCorroboration: readFileAt(ref, 'lane-evidence/code-health/batch-queue-visibility-gatec-2026-12-17.md') ? 'lane-evidence/code-health/batch-queue-visibility-gatec-2026-12-17.md independently re-surfaces the Gate-C omission and proves candidate composition' : null
    },
    recommendedAction: 'Reconcile the batch inventory mechanically: either include each live candidate in the single batch queue with explicit review state, or mark it withdrawn/superseded/deferred by CTO canon. Do not infer omission means withdrawal.'
  });
  else if (queueCandidates.length) positive('batch-candidate-live-inventory-registered', 'all scanned live validation-machinery patch candidates are represented in the hard-freeze batch queue or explicitly registered there', {
    candidateCount: queueCandidates.length
  });

  const authoritativeBatchManifests = [...listFilesAt(ref, 'lane-evidence/noe'), ...listFilesAt(ref, 'lane-evidence/cto')]
    .filter((file) => /batch/i.test(file) && /manifest/i.test(file) && file.endsWith('.json'));
  const plutoOperationManifest = readFileAt(ref, 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.md') || '';
  const noeOperationManifestReview = readFileAt(ref, 'lane-evidence/noe/batch-operation-manifest-draft-v1-review-2026-12-18.md') || '';
  const operationManifestDraftPass = plutoOperationManifest.includes('batch-operation-manifest-draft-v1-2026-12-18.json') && plutoOperationManifest.includes('Every hash matched runbook v2 exactly') && noeOperationManifestReview.includes('Verdict: PASS as a machine-readable draft checklist input');
  if (operationManifestDraftPass) positive('batch-operation-manifest-draft-v1-passed', 'Pluto published a machine-readable 15-operation draft manifest with all runbook-v2/Gate-C hashes mechanically matched, and Noe independently PASSed it as a draft checklist input', {
    manifest: 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json',
    review: 'lane-evidence/noe/batch-operation-manifest-draft-v1-review-2026-12-18.md',
    boundary: 'explicitly draft only; not assembly/landing/pin authorization and not the required post-staging Release Tester artifact inventory'
  });
  const batchV2CompositionRecord = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '';
  const batchV2CompositionSha = (batchV2CompositionRecord.match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
  const batchV2CompositionBound = Boolean(batchV2CompositionSha && batchV2CompositionRecord.includes('tree hash: `66587461ce1502d2660c1cf67a6d984dbfb78dda`') && batchV2CompositionRecord.includes('parent commit: `78221e653d79dd73f735bde3d1ebd018380ab276`') && batchV2CompositionRecord.includes('artifact inventory hash `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`') && batchV2CompositionRecord.includes('13/13 MATCH'));
  if (batchV2CompositionBound) positive('batch-v2-release-tester-composition-record-published', 'Release Tester published exact replacement v2 composition facts: staging ecd594c6, one commit on locked base 78221e65, tree 66587461, 64-file inventory hash, 13/13 patch artifact hashes reverified, op14 absent, and zero unintended files', {
    record: 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md',
    stagingCommit: batchV2CompositionSha,
    boundary: 'preparer machine record only; independent composed-tree reviews and complete section-5 validation outputs remain required'
  });
  const batchV2ValidationEvidence = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md') || '';
  const ctoCrlfSubstitutionRulingText = readFileAt(ref, 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md') || '';
  const ctoIndependentOutputSubstitutionRuled = ctoDocs.some((doc) => /staging-v2|independent-output|evidence-substitution/i.test(`${doc.file}
${doc.text || ''}`) && /explicitly accept|substituted evidentiary basis|substitution ruling|substitution ratified|accepted as the official section-5 machine-output evidence/i.test(doc.text || ''));
  const batchV2ValidationBound = Boolean(batchV2CompositionSha && batchV2ValidationEvidence.includes(batchV2CompositionSha) && batchV2ValidationEvidence.includes('tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`') && batchV2ValidationEvidence.includes('PASS 102/102') && batchV2ValidationEvidence.includes('migration-list dynamic reconciliation') && batchV2ValidationEvidence.includes('findingCount 0') && batchV2ValidationEvidence.includes('serial rerun after seed completion: PASS 26/26'));
  if (batchV2ValidationBound) positive('batch-v2-release-tester-section5-machine-outputs-green', ctoIndependentOutputSubstitutionRuled ? 'Release Tester published the runbook-v2 section-5 machine-output pack on exact staging ecd594c6/tree 66587461; its typecheck, 102/102 focused suite, migration-list reconciliation, evidence-dependency JSON, exact scans, subsystem execution narrative, and composition hygiene remain part of the record, while CTO has classified the CRLF-mutated Gate-C output non-evidence and substituted canonical-LF independent reproductions as the official Gate-C machine evidence' : 'Release Tester published the official runbook-v2 section-5 machine-output pack on exact staging ecd594c6/tree 66587461 with typecheck, 102/102 focused suite, Gate-C generation+validator pass, migration-list reconciliation, non-empty evidence-dependency JSON findingCount 0, exact scans, subsystem suites including serial DB rerun 26/26, and composition hygiene green', {
    evidence: 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md',
    limitations: ['single Windows-local host', 'initial DB-suite failures disclosed as environmental timing with passing rerun on identical bytes', 'exact-SHA heavy validation not claimed'].concat(ctoIndependentOutputSubstitutionRuled ? ['original RT Gate-C raw output is CRLF-mutated non-evidence under CTO substitution; missing extended-suite raw logs are non-evidence unless separately published'] : []),
    ctoSubstitution: ctoIndependentOutputSubstitutionRuled ? 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md' : null,
    boundary: ctoIndependentOutputSubstitutionRuled ? 'does not mean every assertion in the original RT pack remains valid; final reviewers must rely on the CTO-substituted canonical Gate-C evidence and explicitly dispose of extended-suite raw-output scope' : 'satisfies the official pre-review machine-output prerequisite; final composed-tree reviews must explicitly account for it and remain independently required'
  });
  if (batchV2ValidationBound && batchV2CompositionSha) {
    const batchV2Short = short(batchV2CompositionSha);
    const batchV2ReferencePaths = Array.from(new Set(gitGrepAt(ref, batchV2Short, ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));
    const batchV2ReferenceEntries = batchV2ReferencePaths.map((file) => ({ file, lane: file.split('/')[1] || 'unknown', text: readFileAt(ref, file) || '' }))
      .filter((entry) => entry.text.includes(batchV2CompositionSha) || entry.text.includes(batchV2Short));
    const noeV2PassCorrection = readFileAt(ref, 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md') || '';
    const dataV2CanonCorrection = readFileAt(ref, 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md') || '';
    const alvaPotentialOnly = dataV2CanonCorrection.includes('Alva remains at most one potential final PASS');
    const noeViktorDisputed = noeV2PassCorrection.includes('Viktor `76144df2`') && noeV2PassCorrection.includes('not independently countable without delta/CTO adjudication');
    const viktorRawOutputDeltaPublished = batchV2ReferenceEntries.some((entry) => entry.lane === 'viktor'
      && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md'
      && /raw|machine-output|hash-bound/i.test(entry.text)
      && /PASS|countable|adjudicat/i.test(entry.text)
      && /extended[- ]suite[\s\S]{0,180}non-evidence|non-evidence[\s\S]{0,180}extended[- ]suite/i.test(entry.text));
    const ctoLandingCertifiesAlvaPlutoFinalPass = (readFileAt(ref, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Alva `276ed67d` + Pluto `5762fa47`') && (readFileAt(ref, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Dual final composed-tree PASS complete');
    const alvaCanonicalNoDeltaCorroboration = batchV2ReferenceEntries.some((entry) => entry.lane === 'alva'
      && entry.file === 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md'
      && /no delta to that\s+verdict/i.test(entry.text)
      && entry.text.includes('fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329')
      && entry.text.includes('f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2'));
    const alvaDeltaConfirmed = ctoLandingCertifiesAlvaPlutoFinalPass || (ctoIndependentOutputSubstitutionRuled && alvaCanonicalNoDeltaCorroboration) || batchV2ReferenceEntries.some((entry) => entry.lane === 'alva'
      && entry.file !== 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md'
      && /delta|cure|substitut/i.test(entry.text)
      && /confirm|no delta|PASS/i.test(entry.text)
      && /CTO (?:has )?(?:accepted|ruled|authorized)|substitution (?:is )?(?:accepted|authorized)|RT(?:'s)? exact-byte cure (?:is )?(?:published|valid)/i.test(entry.text));
    const ctoViktorCountabilityRuling = ctoDocs.some((doc) => /staging-v2|evidence-substitution|composed-tree|final-pass/i.test(`${doc.file}\n${doc.text || ''}`) && /viktor|76144df2/i.test(doc.text || '') && /independently countable|valid final composed-tree PASS|substituted evidentiary basis|substitution ruling/i.test(doc.text || ''));
    const batchV2FinalPasses = batchV2ReferenceEntries
      .filter((entry) => !(noeViktorDisputed && entry.file === 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md' && !viktorRawOutputDeltaPublished && !ctoViktorCountabilityRuling))
      .filter((entry) => !(alvaPotentialOnly && entry.file === 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md' && !alvaDeltaConfirmed))
      .filter((entry) => {
        if (/heartbeats?|v5-conformance|fleet-health|all-lanes|convergence-tracker|decision-relay|cure-evaluation/i.test(entry.file) && !/staging-v2-final-composed-tree-review|staging-v2-composed-tree-independent-review/i.test(entry.file)) return false;
        if (entry.lane === 'viktor' && /resume-cycle/i.test(entry.file) && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md') return false;
        if (/gatec-exact-byte-validation-corroboration/i.test(entry.file)) return false;
        const explicitlyFinal = /composed-tree(?: pre-landing)?(?: independent)? review[^\n]{0,80}\bPASS\b|one of the required dual independent PASS/i.test(entry.text);
        if (/not one of the two final composed-tree PASSes|not a final composed-tree PASS|not a composed-tree review|not semantic pre-review|decision-enabling evidence|TRIGGER.?1|mechanical[- ]only|mechanical composition verification|not semantic review|not landing approval|composition-exactness only/i.test(entry.text) && !explicitlyFinal) return false;
        if (!/composed-tree|composition (independent )?review|independent composition/i.test(entry.text) || !(explicitlyFinal || /(?:Result|Verdict)[^\n]{0,80}\bPASS\b|\bPASS\b[^\n]{0,80}composition exact/i.test(entry.text))) return false;
        return /batch-v2-validation-evidence-2026-12-18\.md|section-5 machine-output|RT section-5 evidence|machine-output sufficiency|official section-5 machine-output evidence|section-5 outputs|pre-review validation evidence|2a48e135|runbook items green/i.test(entry.text);
      });
    const batchV2FinalPassLanes = Array.from(new Set(batchV2FinalPasses.map((entry) => entry.lane)));
    if (noeViktorDisputed && !viktorRawOutputDeltaPublished && !ctoViktorCountabilityRuling) upsertFinding({
      id: 'AW-BATCH-V2-VIKTOR-FINAL-PASS-NOT-INDEPENDENTLY-COUNTABLE',
      class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
      title: 'Viktor replacement-v2 PASS is self-labeled final but Noe rules it not independently countable until raw-machine-output gaps are adjudicated',
      owner: 'Viktor / Noe / CTO evidence governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        disputedPass: 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md',
        noeCorrection: 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md',
        exactIssue: 'the PASS relies on RT narrative plus structural/independent inference without explicitly adjudicating the missing raw/hash-bound official machine outputs identified by Pluto',
        requiredResolution: 'Viktor delta addendum explicitly adjudicating the raw-machine-output gaps, or CTO ruling that narrative plus independent replication satisfies the runbook requirement'
      },
      recommendedAction: 'Do not count Viktor 76144df2 as a valid final composed-tree PASS unless the delta/CTO adjudication is published. This is procedural evidence-sufficiency drift, not a product-byte FAIL and not authorization to mutate staging.'
    });
    const plutoV2ReviewPath = 'lane-evidence/pluto/staging-v2-composed-tree-independent-review-2026-12-18.md';
    const plutoV2Review = readFileAt(ref, plutoV2ReviewPath) || '';
    const plutoV2HoldApplies = plutoV2Review.includes(batchV2CompositionSha) && /Verdict:\s*HOLD|final composed-tree PASS is withheld/i.test(plutoV2Review);
    const plutoV2HoldBlocksGate = plutoV2HoldApplies && !batchV2FinalPassLanes.includes('pluto');
    const stagingV2LandingAuthorizationText = readFileAt(ref, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '';
    const stagingV2LandingAuthorized = stagingV2LandingAuthorizationText.includes('LANDING AUTHORIZATION')
      && stagingV2LandingAuthorizationText.includes(batchV2CompositionSha)
      && stagingV2LandingAuthorizationText.includes('git merge --no-ff staging/batch-assembly-v2-2026-12-18')
      && stagingV2LandingAuthorizationText.includes('Alva `276ed67d` + Pluto `5762fa47`')
      && stagingV2LandingAuthorizationText.includes('Exact-SHA heavy validation runs on the landed merge commit/tree');
    const batchV2LandedRecordPublishedForGate = Boolean((readFileAt(ref, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '').match(/landed merge commit:\s*`([0-9a-f]{40})`/));
    if (batchV2FinalPassLanes.length < 2 || plutoV2HoldBlocksGate) upsertFinding({
      id: 'AW-BATCH-V2-FINAL-COMPOSED-TREE-DUAL-PASS-PENDING',
      class: 'validation-evidence', severity: 'high', status: 'tracked-review-pending',
      title: plutoV2HoldBlocksGate ? `replacement v2 has ${batchV2FinalPassLanes.length}/2 countable final PASS lanes, but Pluto's HOLD blocks the composed-tree gate` : `replacement v2 section-5 outputs exist, but final independent composed-tree PASS count is ${batchV2FinalPassLanes.length}/2`,
      owner: 'independent non-preparer/non-implementer reviewers / CTO', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        stagingCommit: batchV2CompositionSha,
        section5: 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md',
        countedPasses: batchV2FinalPasses.map((entry) => ({ lane: entry.lane, file: entry.file, countability: entry.lane === 'alva' && noeViktorDisputed ? 'potential final PASS under Noe correction; delta addendum required after RT additive raw evidence appears' : 'countable absent newer contrary canon' })),
        passCountCorrection: noeViktorDisputed ? 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md' : null,
        canonCorrection: alvaPotentialOnly ? 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md' : null,
        potentialButNotCountablePasses: alvaPotentialOnly && !alvaDeltaConfirmed ? [{ lane: 'alva', file: 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md', reason: 'at most potential pending RT cure/CTO substitution plus requested delta confirmation' }] : [],
        excludedSelfLabeledPasses: noeViktorDisputed && !viktorRawOutputDeltaPublished && !ctoViktorCountabilityRuling ? [{ lane: 'viktor', file: 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md', reason: 'Noe: raw/hash-bound official machine-output gap not adjudicated' }] : [],
        plutoSeatStatus: 'HOLD is independently blocking under the current Noe correction even when another final PASS exists',
        gateCorrection: (readFileAt(ref, 'lane-evidence/noe/staging-v2-review-gate-status-correction-2026-12-18.md') || '').includes('final composed-tree PASS count is zero') ? 'lane-evidence/noe/staging-v2-review-gate-status-correction-2026-12-18.md' : null,
        countingRule: 'scanner counts only exact-tip PASS evidence that explicitly accounts for the Release Tester section-5 pack, does not disclaim final composed-tree status, and is not excluded by newer Noe/CTO evidence-sufficiency correction; mechanical TRIGGER-1, decision-enabling prereview, composition-exactness-only, and Gate-C supplementary evidence are excluded'
      },
      recommendedAction: 'Two independent non-preparer/non-implementer reviewers must publish countable final PASS/FAIL reviews after the section-5 pack and explicitly account for exact bytes plus machine outputs. Under current Noe canon Pluto\'s HOLD must be cured/converted or explicitly superseded; CTO cannot consider landing authorization until the gate is clean. Exact-SHA heavy validation remains downstream.'
    });
    else positive('batch-v2-final-composed-tree-dual-pass-detected', 'two independent final composed-tree PASS lanes are detected for exact replacement v2 bytes after section-5 publication', {
      stagingCommit: batchV2CompositionSha,
      passLanes: batchV2FinalPassLanes,
      passFiles: batchV2FinalPasses.map((entry) => ({ lane: entry.lane, file: entry.file })),
      remainingGates: batchV2LandedRecordPublishedForGate ? ['exact-SHA heavy validation on the landed merge commit/tree', 'pin ceremony'] : (stagingV2LandingAuthorized ? ['single authorized --no-ff landing merge execution', 'exact-SHA heavy validation on the landed merge commit/tree', 'pin ceremony'] : ['CTO landing authorization', 'single landing', 'exact-SHA heavy validation', 'pin ceremony'])
    });
    if (stagingV2LandingAuthorized) positive('batch-v2-cto-landing-authorization-issued', 'CTO issued exact landing authorization for staging v2: one --no-ff merge commit preserving reviewed commit ecd594c6 as parent, zero product-surface diff versus staging, immediate SHA/tree capture, and exact-SHA heavy validation on the landed merge commit/tree', {
      authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md',
      authorizedMechanism: 'git merge --no-ff staging/batch-assembly-v2-2026-12-18',
      nonAuthorizations: ['no rebase', 'no cherry-pick', 'no reset', 'no force-push', 'no pin-cut', 'no production authorization', 'no second product-surface commit'],
      boundary: 'authorization is conditional on pre/post-merge exact checks; heavy validation and pin gates remain open'
    });
    const batchV2LandedRecord = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '';
    const batchV2LandedMergeSha = (batchV2LandedRecord.match(/landed merge commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const batchV2LandedTreeClaimed = (batchV2LandedRecord.match(/landed tree hash:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const batchV2LandedParents = batchV2LandedMergeSha ? commitParents(batchV2LandedMergeSha) : [];
    const batchV2LandedActualTreeResult = batchV2LandedMergeSha ? git(['rev-parse', `${batchV2LandedMergeSha}^{tree}`], { allowFailure: true }) : { ok: false, stdout: '' };
    const batchV2LandedActualTree = batchV2LandedActualTreeResult.ok ? batchV2LandedActualTreeResult.stdout.trim() : null;
    const batchV2LandingSurfaces = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github'];
    const batchV2LandedProductDiffVsStaging = batchV2LandedMergeSha ? diffFileListBetween(batchV2CompositionSha, batchV2LandedMergeSha, batchV2LandingSurfaces) : [];
    const batchV2LandedRecordExact = Boolean(batchV2LandedMergeSha && isAncestor(batchV2LandedMergeSha, ref) && batchV2LandedParents[1] === batchV2CompositionSha && batchV2LandedTreeClaimed && batchV2LandedTreeClaimed === batchV2LandedActualTree && batchV2LandedProductDiffVsStaging.length === 0);
    if (batchV2LandedRecordExact) {
      positive('batch-v2-release-tester-landed-record-exact', 'Release Tester published the exact landed merge record immediately post-push; scanner independently verifies the merge is reachable, preserves reviewed staging as second parent, has the claimed tree hash, and preserves zero product-surface diff versus reviewed staging bytes', {
        record: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md',
        merge: batchV2LandedMergeSha,
        tree: batchV2LandedActualTree,
        parents: batchV2LandedParents,
        boundary: 'landing record only; exact-SHA heavy validation and pin gates remain open'
      });
      const postLandingProductDrift = diffFileListBetween(batchV2LandedMergeSha, ref, batchV2LandingSurfaces);
      if (postLandingProductDrift.length) upsertFinding({
        id: 'AW-POST-BATCH-LANDING-PRODUCT-SURFACE-DRIFT',
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: 'product/validation surfaces moved after the authorized staging-v2 landing merge without a new governed batch authorization',
        owner: 'CTO / integration operator / committing lane owner', refs: { integration: ref, landedMerge: batchV2LandedMergeSha },
        evidence: { landedRecord: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md', postLandingProductDrift, surfaces: batchV2LandingSurfaces },
        recommendedAction: 'Treat as post-landing freeze drift unless CTO explicitly authorizes a new governed mechanism. Do not certify or pin until exact provenance is adjudicated.'
      });
      else positive('post-batch-landing-product-surfaces-frozen', 'scanner verifies zero product/validation-surface drift from the authorized landed merge tree through the scanned integration tip', {
        landedMerge: batchV2LandedMergeSha,
        surfaces: batchV2LandingSurfaces,
        boundary: 'lane-evidence may continue moving; this check covers the CTO landing-authorization product surfaces'
      });
      const heavyReferencePaths = Array.from(new Set(gitGrepAt(ref, short(batchV2LandedMergeSha), ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));
      const heavyEvidenceEntries = heavyReferencePaths.map((file) => ({ file, lane: file.split('/')[1] || 'unknown', text: readFileAt(ref, file) || '' }))
        .filter((entry) => entry.text.includes(batchV2LandedMergeSha) && /heavy[- ]validation|exact-SHA heavy/i.test(entry.text))
        .filter((entry) => !/heartbeat|all-lanes|landing-verification|landed-record|authorization|execute-authorized|fleet-health|conformance-delta/i.test(entry.file));
      const heavyFailResultPattern = /(?:result|verdict|status|validation)[^\n]{0,60}\bFAIL(?:ED)?\b(?!-)|\bFAIL(?:ED)?\b(?!-)[^\n]{0,60}(?:validation result|validation verdict|validation status)|validation red/i;
      const heavyPassResultPattern = /(?:heavy[- ]validation|exact-SHA heavy)[^\n]{0,140}(?:result|verdict|status)[^\n]{0,30}(?:\bPASS\b(?!-)|\bGREEN\b)|(?:result|verdict|status)[^\n]{0,30}(?:\bPASS\b(?!-)|\bGREEN\b)[^\n]{0,140}(?:heavy[- ]validation|exact-SHA heavy)|(?:heavy[- ]validation|exact-SHA heavy)[^\n]{0,140}completed successfully/i;
      const heavyFailEntries = heavyEvidenceEntries.filter((entry) => heavyFailResultPattern.test(entry.text));
      const heavyPassEntries = heavyEvidenceEntries.filter((entry) => heavyPassResultPattern.test(entry.text) && /execut|run|output|machine|suite|typecheck|test/i.test(entry.text));
      if (heavyFailEntries.length) upsertFinding({
        id: 'AW-BATCH-V2-LANDED-HEAVY-VALIDATION-FAILED',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'exact-SHA heavy validation on the landed staging-v2 merge has a FAIL/red result',
        owner: 'Release Tester / exact-SHA heavy-validation operators / CTO', refs: { integration: ref, landedMerge: batchV2LandedMergeSha },
        evidence: { heavyFailEntries: heavyFailEntries.map((entry) => ({ lane: entry.lane, file: entry.file })) },
        recommendedAction: 'Do not pin or certify. Treat the landed batch as validation-red pending governed diagnosis/repair; do not mutate history.'
      });
      else if (heavyPassEntries.length) positive('batch-v2-landed-heavy-validation-pass-evidence', 'exact-SHA heavy validation evidence bound to the landed merge reports PASS/green', {
        heavyPassEntries: heavyPassEntries.map((entry) => ({ lane: entry.lane, file: entry.file })),
        boundary: 'scanner still requires machine-output/environment provenance review before pin/certification closure'
      });
      else upsertFinding({
        id: 'AW-BATCH-V2-LANDED-HEAVY-VALIDATION-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'authorized staging-v2 batch has landed, but exact-SHA heavy validation on the landed merge commit/tree is not yet evidenced as complete',
        owner: 'Release Tester / exact-SHA heavy-validation operators / CTO', refs: { integration: ref, landedMerge: batchV2LandedMergeSha },
        evidence: {
          authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md',
          landedRecord: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md',
          requiredExecution: 'exact-SHA heavy validation on the landed merge commit/tree on Linux or a verified autocrlf=input/canonical-LF host',
          releaseTesterHostCaveat: 'the landed record states the RT Windows host is autocrlf=true, so unverified Windows output cannot satisfy the CRLF pin restriction',
          searchedEvidence: heavyEvidenceEntries.map((entry) => ({ lane: entry.lane, file: entry.file }))
        },
        recommendedAction: 'Run and publish exact-SHA heavy validation bound to the landed merge commit/tree with environment provenance and raw outputs. No pin-cut, certification claim, or production authorization is lawful while this gate is pending.'
      });
    }
    else if (stagingV2LandingAuthorized && batchV2LandedRecord) upsertFinding({
      id: 'AW-BATCH-V2-LANDED-RECORD-SHAPE-MISMATCH',
      class: 'merge-shape', severity: 'critical', status: 'active',
      title: 'Release Tester landed-record claims do not independently match the actual merge parent/tree/product-byte shape',
      owner: 'Release Tester / CTO / integration operator', refs: { integration: ref },
      evidence: { record: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md', claimedMerge: batchV2LandedMergeSha, claimedTree: batchV2LandedTreeClaimed, actualTree: batchV2LandedActualTree, parents: batchV2LandedParents, productDiffVsStaging: batchV2LandedProductDiffVsStaging },
      recommendedAction: 'Do not use the landed bytes for certification until the mismatch is explained and CTO adjudicates. Do not rewrite history.'
    });
    const rtGatecCrlfMismatch = readFileAt(ref, 'lane-evidence/ci-doctor/staging-v2-gatec-rt-crlf-input-mismatch-2026-12-18.md') || '';
    const noeCrlfCriticalUpdate = readFileAt(ref, 'lane-evidence/noe/staging-v2-evidence-cure-crlf-critical-update-2026-12-18.md') || '';
    const rtCureIndex = readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md') || '';
    const rtGatecCrlfMismatchProven = rtGatecCrlfMismatch.includes('CRLF-mutated Windows working-tree/scanner-copy bytes') && rtGatecCrlfMismatch.includes('469 / 474') && rtGatecCrlfMismatch.includes('exact mathematical proof');
    const rtExactByteRerunPublished = gitGrepAt(ref, 'f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2', ['lane-evidence/release-tester']).some((line) => /rerun|exact-byte|cure/i.test(line));
    const rtCurePackInvalid = rtGatecCrlfMismatchProven && rtCureIndex.includes('74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc') && !rtExactByteRerunPublished && !ctoIndependentOutputSubstitutionRuled;
    const ciDoctorCanonicalWindowsRerun = readFileAt(ref, 'lane-evidence/ci-doctor/staging-v2-gatec-canonical-windows-rerun-2026-12-18.md') || '';
    const alvaCanonicalGatecCorroboration = readFileAt(ref, 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md') || '';
    if (ciDoctorCanonicalWindowsRerun.includes('byte-identical') && ciDoctorCanonicalWindowsRerun.includes('Pluto') && ciDoctorCanonicalWindowsRerun.includes('fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329') && alvaCanonicalGatecCorroboration.includes('cross-environment bitwise identity') && alvaCanonicalGatecCorroboration.includes('validator verdict')) positive('batch-v2-canonical-gatec-exact-byte-crossenv-corroboration', 'Pluto canonical LF Gate-C output is independently byte-reproduced in exact-byte Windows execution by CI Doctor and bitwise corroborated by Alva with validator pass; this is the triple-convergent substitution corpus for the CRLF evidence dispute', {
      ciDoctor: 'lane-evidence/ci-doctor/staging-v2-gatec-canonical-windows-rerun-2026-12-18.md',
      alva: 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md',
      rawSha256: 'fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329',
      payloadSha256: 'f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2',
      boundary: 'even after CTO substitution, this does not itself convert Pluto HOLD, count as a final composed-tree PASS, complete dual PASS, or authorize landing'
    });
    if (ctoIndependentOutputSubstitutionRuled) positive('batch-v2-cto-crlf-evidence-substitution-ratified', 'CTO has ratified canonical-LF independent reproductions as official substitution evidence and classified RT CRLF-mutated output artifacts non-evidence; Pluto\'s designated final-review seat is formally unblocked, subject to a new explicit final verdict', {
      ruling: 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md',
      boundary: 'substitution resolves Gate-C evidence provenance only; it does not mutate staging bytes, weaken exact-SHA validation, automatically convert Pluto\'s prior HOLD, or authorize landing'
    });
    if (rtCurePackInvalid) upsertFinding({
      id: 'AW-BATCH-V2-RT-GATEC-CRLF-CURE-INVALID',
      class: 'validation-evidence', severity: 'high', status: 'active',
      title: 'Release Tester cure pack republishes a CRLF-mutated Gate-C artifact and falsely frames the mismatch as host-path-only; it cannot cure Pluto HOLD',
      owner: 'Release Tester / CTO validation governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        crlfProof: 'lane-evidence/ci-doctor/staging-v2-gatec-rt-crlf-input-mismatch-2026-12-18.md',
        noeCriticalUpdate: noeCrlfCriticalUpdate.includes('cannot cure Pluto') ? 'lane-evidence/noe/staging-v2-evidence-cure-crlf-critical-update-2026-12-18.md' : null,
        cureIndex: 'lane-evidence/release-tester/staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md',
        exactMismatch: 'RT scanner hashes exactly equal canonical scanner object bytes after mechanical LF→CRLF transformation; 469/474 rows differ from Pluto canonical-LF report and 129 rows differ in sqlExpression/wrapperDetail beyond positions',
        falseCureFraming: 'CURE-INDEX attributes raw/payload hash differences to host-specific absolute scan-root paths, but CI Doctor mathematically proves CRLF-mutated input/scanner-copy bytes; canonical exact-byte validation was not rerun',
        invalidArtifactHashes: { rawSha256: '74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc', payloadSha256: '63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b' },
        canonicalOracle: { rawSha256: 'fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329', payloadSha256: 'f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2' },
        missingClaimedCureFiles: ['lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-initial-run-raw.log', 'lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-serial-rerun-raw.log'].filter((file) => !readFileAt(ref, file)),
        productByteBoundary: 'validation-environment/evidence failure only; Pluto independently reproduced canonical exact bytes green and no product-byte failure or staging mutation is implied'
      },
      recommendedAction: 'Do not count the existing RT cure pack as curing Pluto HOLD. Either RT performs and publishes a fresh canonical-LF exact-byte generator/validator rerun matching/investigating the Pluto oracle plus all remaining raw evidence, or CTO explicitly accepts independent exact-byte outputs as substitutes. No staging mutation or rebuild is authorized.'
    });
    const rtInventoryCured = Boolean(readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/preparer-inventory.tsv') && rtCureIndex.includes('9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c'));
    const rtEvidenceDependencyCured = Boolean(readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/run-evscan-v2.mts.disclosed') && readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/evidence-dependency-scan-v2-raw-output.json'));
    const missingExtendedSuiteLogs = ['lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-initial-run-raw.log', 'lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-serial-rerun-raw.log'].filter((file) => !readFileAt(ref, file));
    const plutoOpenEvidenceGaps = [
      rtExactByteRerunPublished || ctoIndependentOutputSubstitutionRuled ? null : 'official canonical exact-byte Gate-C report/summary requirement unresolved; the currently published RT artifact is CRLF-mutated and non-evidence for canonical-byte validation',
      rtInventoryCured ? null : '64-path post-operation blob inventory/serialization for inventory hash unpublished or unverified',
      rtEvidenceDependencyCured ? null : 'Windows evidence-dependency runner content/raw output unpublished or unverified',
      missingExtendedSuiteLogs.length ? 'extended subsystem initial-failure and serial-rerun raw outputs are named in the cure index but absent from the committed tree; alternatively no explicit non-evidence classification exists' : null
    ].filter(Boolean);
    const ctoSubstitutionAddressesExtendedSuite = /extended[- ]suite[\s\S]{0,220}(non-evidence|not certification evidence|out of scope)|(non-evidence|not certification evidence|out of scope)[\s\S]{0,220}extended[- ]suite/i.test(ctoCrlfSubstitutionRulingText);
    const plutoFinalPassSupplement = readFileAt(ref, 'lane-evidence/pluto/staging-v2-final-composed-tree-review-PASS-2026-12-18.md') || '';
    const plutoFinalPassDisposesExtendedSuite = plutoFinalPassSupplement.includes('extended DB-backed subsystem outputs') && plutoFinalPassSupplement.includes('not relied upon') && plutoFinalPassSupplement.includes('non-evidence') && plutoFinalPassSupplement.includes(batchV2CompositionSha);
    if (ctoIndependentOutputSubstitutionRuled && missingExtendedSuiteLogs.length && !ctoSubstitutionAddressesExtendedSuite && !plutoFinalPassDisposesExtendedSuite) upsertFinding({
      id: 'AW-BATCH-V2-EXTENDED-SUITE-EVIDENCE-DISPOSITION-AMBIGUOUS',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-required',
      title: 'CTO CRLF substitution ruling does not expressly dispose of the still-missing extended-suite raw logs named by RT cure item 4',
      owner: 'CTO / Pluto / Release Tester evidence governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        ctoRuling: 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md',
        plutoRequirement: 'lane-evidence/pluto/staging-v2-cure-evaluation-and-decision-relay-2026-12-18.md requires the extended DB-backed suites to be explicitly classified non-evidence or their logs separately published under non-ignored exact-byte names',
        ciDoctorRequirement: 'lane-evidence/ci-doctor/staging-v2-rt-cure-pack-machine-review-2026-12-18.md states the extended-suite rerun cannot count as raw-output-bound evidence until logs are added or the suites are explicitly classified non-evidence with reliance scoped accordingly',
        missingFiles: missingExtendedSuiteLogs,
        omission: 'the CTO ruling substitutes canonical-LF Gate-C machine outputs and unblocks Pluto\'s seat, but its text does not mention the extended-suite logs or classify those suites non-evidence',
        boundary: 'this is an evidence-scope ambiguity, not a product-byte defect and not authorization to mutate staging'
      },
      recommendedAction: 'Before treating the raw-evidence record as fully regularized, CTO or Pluto should expressly state whether the extended DB-backed suites are non-evidence for certification reliance, or Release Tester should publish their raw logs under non-ignored exact-byte names. Do not use the CRLF substitution ruling as implicit closure unless CTO says that omission was intentional.'
    });
    if (plutoV2HoldApplies && !batchV2FinalPassLanes.includes('pluto')) upsertFinding({
      id: 'AW-BATCH-V2-PLUTO-EVIDENCE-PACK-HOLD-UNCURED',
      class: 'validation-evidence', severity: 'high', status: 'active',
      title: 'Pluto replacement-v2 composed review remains an unconverted procedural HOLD even though CTO has now unblocked the seat by substitution ruling',
      owner: 'Release Tester / Pluto / CTO evidence governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        holdReview: plutoV2ReviewPath,
        cureInstruction: (readFileAt(ref, 'lane-evidence/noe/release-tester-pluto-hold-additive-cure-2026-12-18.md') || '').includes('additive lane-evidence publication only') ? 'lane-evidence/noe/release-tester-pluto-hold-additive-cure-2026-12-18.md' : null,
        cureEvaluation: (readFileAt(ref, 'lane-evidence/pluto/staging-v2-cure-evaluation-and-decision-relay-2026-12-18.md') || '').includes('HOLD remains') ? 'lane-evidence/pluto/staging-v2-cure-evaluation-and-decision-relay-2026-12-18.md' : null,
        ctoSubstitutionRuling: ctoIndependentOutputSubstitutionRuled ? 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md' : null,
        substantiveProductByteResult: 'Pluto independently recomposed exact tree 66587461ce1502d2660c1cf67a6d984dbfb78dda, reproduced critical machine gates green, and did not report a product-byte FAIL',
        proceduralGaps: plutoOpenEvidenceGaps,
        curedSubitems: {
          inventory: rtInventoryCured ? 'preparer inventory TSV and serialization algorithm are published; Pluto verifies composition hash 9c189f19…' : null,
          evidenceDependencyRunner: rtEvidenceDependencyCured ? 'runner disclosure and raw findingCount-0 output are published' : null
        },
        passLaneBoundary: `scanner currently counts final PASS lanes ${batchV2FinalPassLanes.join(', ') || 'none'}, but Pluto's HOLD remains an unresolved evidence-sufficiency objection until explicitly converted/superseded`
      },
      recommendedAction: 'Do not treat the CTO substitution ruling as an automatic final verdict. Pluto must publish an explicit converted final PASS/FAIL/HOLD decision that accounts for the substitution ruling and the unresolved extended-suite evidence-scope question; do not mutate staging bytes or rebuild. Until then the prior HOLD is unconverted even if the numerical PASS count appears satisfied.'
    });
    else if (plutoV2HoldApplies) positive('batch-v2-pluto-hold-converted-or-passed', 'Pluto previously held replacement v2 for evidence-pack gaps, but the exact-tip final PASS detector now counts Pluto as a final PASS lane', {
      holdReview: plutoV2ReviewPath,
      passLanes: batchV2FinalPassLanes
    });
  }
  const windowsEvidenceVacuity = readFileAt(ref, 'lane-evidence/ci-doctor/staging-v2-windows-evidence-dependency-entrypoint-vacuity-2026-12-18.md') || '';
  if (windowsEvidenceVacuity.includes('silent vacuity, not scan evidence') && windowsEvidenceVacuity.includes('pathToFileURL')) {
    positive('validation-evidence-dependency-windows-vacuity-mitigated-on-v2', 'CI Doctor proved the direct Windows evidence-dependency entrypoint is silently vacuous on exact v2 bytes, and Release Tester/Noe avoided false assurance by using an explicit import harness or conforming non-Windows execution that emitted non-empty schema/findingCount JSON', {
      diagnostic: 'lane-evidence/ci-doctor/staging-v2-windows-evidence-dependency-entrypoint-vacuity-2026-12-18.md',
      rtEvidence: batchV2ValidationBound ? 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md' : null,
      harnessOutputSha256: '6776dfc72fa16788ab8991eb03f5191dac05f8b9b9bde86090005f2d684541af'
    });
    upsertFinding({
      id: 'AW-VALIDATION-EVIDENCE-DEPENDENCY-WINDOWS-ENTRYPOINT-VACUITY',
      class: 'validation-evidence', severity: 'high', status: 'tracked-fast-follow',
      title: 'evidence-dependency scanner direct entrypoint silently no-ops on Windows, creating a false-assurance channel for section-5 validation',
      owner: 'CI Doctor / validation tooling owner / post-batch repair lane', refs: { integration: ref },
      evidence: {
        diagnostic: 'lane-evidence/ci-doctor/staging-v2-windows-evidence-dependency-entrypoint-vacuity-2026-12-18.md',
        exactBehavior: 'npx tsx scripts/evidence-dependency-scan.ts exits 0 with zero stdout/stderr on Windows because process.argv[1] native path never equals new URL(import.meta.url).pathname with leading /C:',
        requiredFastFollow: 'align entrypoint with pathToFileURL(path.resolve(argv1)).href pattern used by artifact-size scanner and add a Windows regression control',
        currentMitigation: 'exact v2 evidence used explicit import harness or conforming non-Windows execution and emitted schema product-evidence-dependency-scan/v2 with findingCount 0; direct Windows exit-0 outputlessness is non-evidence',
        frozenBatchBoundary: 'no scanner repair may be inserted into the frozen replacement batch'
      },
      recommendedAction: 'Keep section-5 evidence valid only where non-empty JSON/harness provenance is pinned. After batch landing, repair the entrypoint class-wide and add a positive Windows no-output regression control; do not mutate v2 staging bytes.'
    });
  }
  const gatecStagingCoverageInventory = readFileAt(ref, 'lane-evidence/code-reaper/gate-c-hash-only-scanner-staging-v2-coverage-inventory-2026-12-18.md') || '';
  const gatecOutsideRootTriage = readFileAt(ref, 'lane-evidence/code-reaper/gate-c-outside-root-coverage-risk-triage-2026-12-18.md') || '';
  if (gatecStagingCoverageInventory.includes('staging-v2 covered files | 428') && gatecStagingCoverageInventory.includes('outside-root changed | 0')) positive('validation-gatec-staging-v2-coverage-inventory-exact', 'Code Reaper published exact staging-v2 Gate-C scanner corpus inventory: 428 covered files, scanner implementations excluded, two added covered files, 51 changed covered files, and zero outside-root additions/removals/changes versus the pinned ca62 inventory', {
    inventory: 'lane-evidence/code-reaper/gate-c-hash-only-scanner-staging-v2-coverage-inventory-2026-12-18.md',
    machineArtifact: 'lane-evidence/code-reaper/gate-c-hash-only-scanner-file-coverage-inventory-staging-v2-2026-12-18.json',
    coverageSetSha256: '5d7961fd3c5cf29e552e396c7ae28136b373caff74bda6281fecff2aad3c658a',
    boundary: 'exact Git-object enumeration only; not scanner execution or composed-tree PASS'
  });
  if (gatecOutsideRootTriage.includes('36 TypeScript/TSX files') && gatecOutsideRootTriage.includes('repository-wide TypeScript coverage is incomplete') && !ctoDocs.some((doc) => /outside-root|scanner-corpus|coverage-boundary/i.test(doc.file))) upsertFinding({
    id: 'AW-VALIDATION-GATEC-OUTSIDE-ROOT-COVERAGE-BOUNDARY-UNADJUDICATED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
    title: 'Gate-C scanner corpus excludes 36 TypeScript/TSX files including security-relevant runtime/config/component surfaces; no CTO/Security boundary adjudication exists',
    owner: 'CTO / security-reviewer / validation tooling owner', refs: { integration: ref },
    evidence: {
      triage: 'lane-evidence/code-reaper/gate-c-outside-root-coverage-risk-triage-2026-12-18.md',
      stagingInventory: gatecStagingCoverageInventory ? 'lane-evidence/code-reaper/gate-c-hash-only-scanner-staging-v2-coverage-inventory-2026-12-18.md' : null,
      exactBoundary: "scanner scanRoots remain ['app','lib','scripts','tests']; components/, deploy/scripts/, instrumentation.ts, proxy.ts, next.config.ts, playwright.config.ts, and related root config are outside corpus",
      securityRelevantExamples: ['deploy/scripts/check-runtime-role-topology.ts uses pg.Client/process.env and validates runtime role topology', 'instrumentation.ts imports production-authentication isolation assertions', 'proxy.ts enforces response security headers', 'components/finance/profitability-dashboard.tsx imports financial engine/exporters/action surface'],
      failOpenShape: 'if server-capable or evidence-relevant code is later placed in an excluded file, Gate-C cannot parse it at all, so target-table scanning/provenance logic cannot invalidate it',
      requiredDecisionShapes: ['expand corpus', 'formal exclusion boundary plus independent guards', 'explicit risk acceptance with certification-scope statement']
    },
    recommendedAction: 'CTO/Security must explicitly adjudicate scanner corpus scope before relying on hash-only Gate-C as repository-wide certification evidence. Do not mutate frozen staging v2; any corpus expansion or exclusion guard is post-batch/validator-v4-channel work unless CTO rules otherwise.'
  });
  if (!authoritativeBatchManifests.length && !batchV2ValidationBound) upsertFinding({
    id: 'AW-BATCH-AUTHORITATIVE-MACHINE-MANIFEST-MISSING',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? 'replacement v2 staging is formed and composition-recorded, but complete authoritative post-staging artifact inventory/section-5 machine outputs are still missing' : 'replacement op0+ops1-13 staging is not yet formed, and no authoritative post-staging artifact inventory/machine outputs exist for the replacement byte set') : 'staging exists, but Release Tester has not yet published the authoritative post-staging artifact inventory/machine outputs required before composed-tree review',
    owner: 'Release Tester / CTO / Noe', refs: { integration: ref },
    evidence: {
      operationManifestDraft: operationManifestDraftPass ? replacementAssemblyWindowOpen ? 'Pluto draft v1 exists and is Noe-PASSed as a machine-readable checklist input, but it is superseded in scope because it includes op14/validator v3; neither author nor reviewer ever marked it authorizing' : 'Pluto draft v1 exists and is Noe-PASSed as a machine-readable checklist input, but both author and reviewer explicitly mark it draft/non-authorizing' : 'no reviewed operation-manifest draft detected',
      noeTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md is explicitly a working draft/coordination evidence and does not authorize landing',
      compositionInput: 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json is machine-readable but explicitly non-authoritative',
      missingControls: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? ['complete Release Tester runbook-v2 section-5 machine-output pack on exact staging ecd594c6', 'authoritative included/deferred scope classes at assembly time', 'dual non-preparer/non-implementer composed-tree PASS accounting for those outputs', 'final execution/pin provenance including the validator-v4 defer restriction'] : ['fresh post-compaction base capture and replacement pre-write lock', 'Release Tester artifact inventory rebound to op0+ops1-13 excluding op14', 'exact replacement staging commit/tree machine outputs', 'authoritative included/deferred scope classes at assembly time', 'review bindings for dual composed-tree PASS on replacement bytes', 'final execution/pin provenance including the validator-v4 defer restriction']) : ['Release Tester artifact inventory bound to staging commit 0371ee44/tree ef57c87c', 'exact pre-review machine outputs', 'authoritative included/deferred scope classes at assembly time', 'review bindings for dual composed-tree PASS', 'final execution/pin provenance'],
      positiveBoundary: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? 'Release Tester composition record and independent TRIGGER-1/mechanical recomposition evidence bind exact v2 tree 66587461, but they are preparer/mechanical evidence only and cannot substitute for section-5 outputs or final composed-tree PASS' : 'Noe/Angel/Ariel mechanical composition evidence for 0371 remains valid forensic TRIGGER-1 evidence but cannot authorize or bind replacement bytes; op13 scratch validation is diagnostic only') : 'Noe mechanical recomposition confirms exact tree/op ordering but expressly is not composed-tree review, landing approval, or validation evidence',
      risk: 'reviewers may begin from a mechanically correct but procedurally under-specified byte set; missing inventory can desynchronize exact-SHA heavy validation and pin restrictions'
    },
    recommendedAction: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? 'Release Tester must publish the complete runbook-v2 section-5 machine-output pack bound to staging ecd594c6; final reviewers must account for that pack. Do not treat the composition record, TRIGGER-1 mechanical PASSes, or Noe decision-enabling prereview as substitutes.' : 'Release Tester must first publish the fresh post-compaction lock and replacement branch, then artifact inventory and exact pre-review machine outputs bound to the replacement staging commit before independent composed-tree review begins. Treat old 0371 mechanical evidence and op13 scratch trees as diagnostics only.') : 'Release Tester must publish the artifact inventory and exact pre-review machine outputs bound to staging 0371ee44 before independent composed-tree review begins. Treat Pluto/Noe draft/mechanical artifacts as inputs only, not substitutes.'
  });

  const compositionIncludesOracleWiring = latestBatchCompositionInput.includes('462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb');
  const compositionIncludesOracleMachinery = latestBatchCompositionInput.includes('1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef');
  if (latestBatchCompositionIsV2 && !compositionIncludesOracleWiring) positive('batch-oracle-wiring-not-in-current-composition', 'latest CI Doctor v2 composition probe excludes oracle-manifest wiring pending explicit scope decision, so the earlier wiring-without-machinery dependency hazard is not present in the current proposed chain', {
    input: 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md',
    residualDecision: 'oracle wiring/machinery sequencing still requires explicit CTO/Noe scope disposition before any future inclusion'
  });
  if (compositionIncludesOracleWiring && !compositionIncludesOracleMachinery) upsertFinding({
    id: 'AW-BATCH-ORACLE-WIRING-MACHINERY-DEPENDENCY-BROKEN',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'batch composition probe includes oracle-manifest wiring but omits the oracle/money machinery patch that makes the wiring operative',
    owner: 'CI Doctor / CTO / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      compositionInput: 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json',
      wiringSha256: '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
      requiredMachinerySha256: '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
      complianceRequirement: 'lane-evidence/compliance/v5-oracle-manifest-wiring-canon-review-2026-12-17.md requires machinery plus exact manifest wiring in the same batch, or an explicit CTO-approved machinery-first sequence',
      consequence: 'the chained seven-patch probe proves mechanical applyability but does not exercise required-mode oracle validation; the manifest file is inert under the currently landed unhardened validator'
    },
    recommendedAction: 'Either add the exact oracle/money machinery patch to the same authoritative batch composition and replay required-mode positive/negative controls, or explicitly defer the wiring patch. Do not treat the current seven-patch chain as oracle-pin composition evidence.'
  });

  const migrationEolSha = ((migrationEolProposal.match(/[0-9a-f]{64}/) || [])[0]) || '40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8';
  const migrationEolPresent = migrationEolProposal.includes(migrationEolSha);
  const migrationEolPlutoConditionalPass = migrationEolPlutoReview.includes('PASS-with-amendments as a conditional batch candidate') && migrationEolPlutoReview.includes(migrationEolSha);
  const migrationEolCodeHealthPass = migrationEolCodeHealthReview.includes('Verdict: PASS') && migrationEolCodeHealthReview.includes(migrationEolSha);
  const migrationEolDoctrineRatified = ctoDocs.some(({ text }) => text.includes('Normalize-once doctrine') && text.includes('RATIFIED') && text.includes('migration SQL'));
  const migrationEolCiDoctorFail = migrationEolCiDoctorReview.includes('Verdict: FAIL / do-not-batch-as-is') && migrationEolCiDoctorReview.includes(migrationEolSha);
  const migrationEolCodeHealthAmended = migrationEolCodeHealthAmendment.includes('PASS-with-required-amendment') && migrationEolCodeHealthAmendment.includes('CI-EOL-1');
  const migrationEolBlockedAsIs = migrationEolCiDoctorFail || migrationEolCodeHealthAmended;
  const migrationEolTableRegistered = batchTable.includes(migrationEolSha);
  const migrationEolV2Sha = ((migrationEolV2Validation.match(/[0-9a-f]{64}/) || [])[0]) || null;
  const migrationEolV2Present = Boolean(migrationEolV2Sha && migrationEolV2Validation.includes('batch candidate only'));
  const migrationEolV2TableRegistered = Boolean(migrationEolV2Sha && (batchTable.includes(migrationEolV2Sha) || batchTable.includes('migration-eol-canonical-hash-hardening-ci-doctor-v2.patch')));
  const migrationEolV2ReviewClaimed = Boolean(migrationEolV2Sha && qaHeartbeats.includes(migrationEolV2Sha) && qaHeartbeats.includes('status=claim'));
  const migrationEolV2QaPass = Boolean(migrationEolV2Sha && migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2QaReplay.includes(migrationEolV2Sha) && migrationEolV2QaReplay.includes('16/16'));
  const migrationEolV2CodeHealthPass = Boolean(migrationEolV2Sha && migrationEolV2CodeHealthReview.includes('Verdict: PASS') && migrationEolV2CodeHealthReview.includes(migrationEolV2Sha) && /independent semantic probes/i.test(migrationEolV2CodeHealthReview));
  const migrationEolV2PatchReviewComplete = migrationEolV2QaPass && migrationEolV2CodeHealthPass;
  if (migrationEolV2Present) {
    positive('batch-migration-eol-v1-blocker-addressed-by-v2', 'migration EOL v1 semantic-control blocker has an amended v2 candidate claiming multiline execution-byte, lone-CR/mixed-ending, and cross-surface parity controls', {
      supersededPatchSha256: migrationEolSha,
      v2PatchSha256: migrationEolV2Sha,
      validation: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md',
      caveat: 'implementer validation only; not independent review evidence'
    });
    if (migrationEolV2QaPass) positive('batch-migration-eol-v2-independent-db-replay-pass', 'QA independently replayed exact migration-EOL v2 bytes with 16/16 DB-backed migration-runner tests, 36/36 focused sync/traceability tests, canonical 244-migration manifest validation, and scratch side-effect refusal probes', {
      review: 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md',
      patchSha256: migrationEolV2Sha,
      scopeBoundary: 'patch-level mechanical/DB replay only; does not replace Pluto doctrine/semantic review or composed-batch dual-PASS review'
    });
    if (migrationEolV2PatchReviewComplete) positive('batch-migration-eol-v2-patch-review-complete', 'migration-EOL v2 now has independent QA DB-backed replay PASS plus code-health semantic/mechanical PASS on exact bytes; remaining gate is composed-batch assembly/dual-PASS execution rather than patch deficiency', {
      qaReplay: 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md',
      codeHealthReview: 'lane-evidence/code-health/migration-eol-v2-review-2026-12-17.md',
      patchSha256: migrationEolV2Sha
    });
    if (!migrationEolV2PatchReviewComplete) upsertFinding({
      id: 'AW-BATCH-MIGRATION-EOL-V2-REVIEW-PENDING',
      class: 'migration-chain', severity: migrationEolV2QaPass ? 'medium' : 'high', status: 'tracked-batch-candidate',
      title: migrationEolV2QaPass
        ? 'migration EOL canonical-hash v2 has independent mechanical/DB replay PASS but still awaits doctrine/semantic review and composed-batch dual-PASS execution'
        : migrationEolV2TableRegistered
          ? 'migration EOL canonical-hash v2 candidate is registered batch material but still lacks independent PASS and authorized DB replay'
          : 'migration EOL canonical-hash v2 candidate is batch-only but still lacks independent PASS, authorized DB replay, and batch-table registration',
      owner: 'CI Doctor implementation; Pluto/QA/code-health independent review; CTO batch coordination', refs: { integration: ref },
      evidence: {
        v2Patch: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch',
        v2PatchSha256: migrationEolV2Sha,
        validation: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md',
        supersedesV1PatchSha256: migrationEolSha,
        priorV1Blocker: 'v1 artifact 40ccf610 was blocked as-is because the multiline-SQL execution-byte positive control was partly vacuous and doctrine amendments remained',
        implementerValidationClaims: ['multiline SQL fixture asserts LF-only execution bytes', 'lone-CR/mixed-ending content refused', 'runner/manifest/sync parity controls present', '36/36 focused tests and 244-migration manifest/sync validation pass'],
        requiredUnexecutedDbReplay: ['npx vitest run tests/unit/migration-runner.test.ts -t "CRLF migration worktree bytes"', 'npx vitest run tests/unit/migration-runner.test.ts -t "lone-CR and mixed-ending"'],
        batchTableRegistered: migrationEolV2TableRegistered,
        reviewClaimedUnderClaimCanon: migrationEolV2ReviewClaimed,
        qaIndependentMechanicalDbReplayPass: migrationEolV2QaPass,
        qaReplayReview: migrationEolV2QaPass ? 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md' : null,
        batchTableStillReferencesSupersededV1: migrationEolTableRegistered && !migrationEolV2TableRegistered,
        ctoDoctrineRuling: migrationEolDoctrineRatified ? 'lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md ratifies normalize-once canonical LF construction' : null
      },
      recommendedAction: migrationEolV2QaPass ? 'Do not batch the superseded v1 artifact. Route exact v2 bytes for Pluto doctrine/semantic review, then rely only on the composed-tree dual-PASS and exact final batch execution for closure.' : migrationEolV2TableRegistered ? 'Do not batch the superseded v1 artifact. Complete the claimed independent exact-v2 replay/review, including scratch-PostgreSQL migration-runner controls, before batch execution.' : 'Do not batch the superseded v1 artifact. Independent reviewers must review exact v2 bytes, at least one reviewer with scratch PostgreSQL must replay the required migration-runner controls, and the batch inventory must substitute/register the v2 hash explicitly before batch execution.'
    });
  }
  else if (migrationEolPresent && migrationEolTableRegistered && migrationEolPlutoConditionalPass) {
    if (migrationEolBlockedAsIs) positive('batch-migration-eol-review-triangulation', 'migration EOL reviews now triangulate on a required non-vacuous execution-byte control rather than treating the current patch as batch-final', {
      patchSha256: migrationEolSha,
      ciDoctorFail: migrationEolCiDoctorFail,
      codeHealthAmended: migrationEolCodeHealthAmended,
      plutoPassWithAmendments: migrationEolPlutoConditionalPass
    });
    else positive('batch-migration-eol-candidate-double-review-present', 'migration EOL canonical-hash candidate is in the batch table and carries Pluto PASS-with-amendments plus code-health independent PASS', {
      patchSha256: migrationEolSha,
      plutoConditionalPass: migrationEolPlutoConditionalPass,
      codeHealthPass: migrationEolCodeHealthPass
    });
    if (migrationEolBlockedAsIs || !migrationEolDoctrineRatified) upsertFinding({
      id: 'AW-BATCH-MIGRATION-EOL-DOCTRINE-OPEN',
      class: 'migration-chain', severity: 'high', status: migrationEolBlockedAsIs ? 'active' : 'tracked-batch-candidate',
      title: migrationEolBlockedAsIs ? 'migration EOL canonical-hash candidate is blocked as-is: execution-byte positive control is partly vacuous and ratified-doctrine amendments remain' : 'migration EOL canonical-hash candidate remains non-binding because CTO/migration-steward doctrine and residual CR/mixed-ending controls are not ratified',
      owner: 'CTO / migration steward / QA', refs: { integration: ref },
      evidence: {
        patchSha256: migrationEolSha,
        proposal: 'lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md',
        plutoReview: 'lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md',
        codeHealthReview: 'lane-evidence/code-health/qa-migration-eol-hardening-review-2026-12-17.md',
        plutoConditionalPass: migrationEolPlutoConditionalPass,
        codeHealthPass: migrationEolCodeHealthPass,
        reviewerDivergence: migrationEolBlockedAsIs ? 'resolved in favor of Pluto/CI Doctor: code-health amended its original PASS and now concurs the multiline SQL execution-byte control is blocking' : 'Pluto requires explicit doctrine plus lone-CR/mixed-ending, multiline SQL positive control, and cross-surface parity controls before final batch PASS; code-health records related observations as non-blocking',
        ciDoctorReview: migrationEolCiDoctorFail ? 'lane-evidence/ci-doctor/migration-eol-hardening-review-2026-12-17.md verdict FAIL/do-not-batch-as-is for artifact 40ccf610' : null,
        codeHealthAmendment: migrationEolCodeHealthAmended ? 'lane-evidence/code-health/qa-migration-eol-review-amendment-2026-12-17.md amends PASS to PASS-with-required-amendment' : null,
        batchTableRegistered: migrationEolTableRegistered,
        ctoDoctrineRuling: migrationEolDoctrineRatified ? 'lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md ratifies normalize-once canonical LF construction; remaining blockers are evidence/control amendments, not byte-form doctrine' : null
      },
      recommendedAction: migrationEolBlockedAsIs ? 'Do not batch artifact 40ccf610 as-is. QA must amend the migration fixture with a multiline string/data literal and assert stored LF-only bytes, cover lone-CR/mixed-ending refusal and cross-surface parity under the now-ratified normalize-once doctrine, then republish the amended patch/hash for independent review.' : 'Obtain explicit CTO/migration-steward byte-form doctrine and reconcile reviewer divergence before treating the candidate as batch-final. If normalization is ratified, ensure residual CR/mixed-ending behavior, multiline SQL positive control, and parity control are mechanically pinned in the final batch artifact.'
    });
  }

  const settlementPatchSha = 'f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679';
  const settlementTechnicallyPassed = settlementReview.includes('Technical verdict: PASS') && settlementReview.includes(settlementPatchSha);
  const settlementCtoDisposition = ctoDocs.some(({ text }) => text.includes('settlement-overlap') && text.includes('ratif'));
  const settlementCtoBatchIncludeRatified = ctoDocs.some(({ text }) => text.includes('settlement-overlap') && text.includes('BATCH-INCLUDE, ratified'));
  const settlementReferencePaths = Array.from(new Set(gitGrepAt(ref, settlementPatchSha, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean)));
  const settlementNonReviewPaths = new Set([
    'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
    'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md',
    'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
    'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md',
    'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json'
  ]);
  const settlementSecondPassCandidates = settlementReferencePaths.filter((file) => {
    if (settlementNonReviewPaths.has(file) || file.startsWith('lane-evidence/anomaly-watcher/') || file.startsWith('lane-evidence/ci-doctor/ci-validation-batch-composition')) return false;
    const text = readFileAt(ref, file) || '';
    return text.includes(settlementPatchSha) && /verdict[^\n]{0,160}\bPASS\b/i.test(text);
  });
  const settlementSecondPassFile = settlementSecondPassCandidates.find((file) => file.startsWith('lane-evidence/qa-engineer/')) || settlementSecondPassCandidates[0] || null;
  const settlementConstructionProofInManifest = /fresh (contractor )?UUID/i.test(batchManifestCandidate) && /fixture invocation/i.test(batchManifestCandidate) && /zero by construction|cannot share/i.test(batchManifestCandidate);
  const settlementInTable = batchTable.includes('Settlement-overlap') || batchTable.includes('settlement-overlap');
  if (settlementTechnicallyPassed && settlementInTable) positive('batch-settlement-overlap-technical-pass-registered', 'settlement-overlap isolation repair is registered in batch canon and has Pluto technical PASS for the exact patch', {
    patchSha256: settlementPatchSha
  });
  if (settlementTechnicallyPassed && settlementCtoBatchIncludeRatified && (!settlementSecondPassFile || !settlementConstructionProofInManifest)) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-SECOND-PASS-AND-PROOF-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement-overlap batch-include is CTO-ratified but still lacks the required second independent PASS and/or manifest construction proof',
    owner: 'non-implementer reviewer / Noe batch manifest owner', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch',
      patchSha256: settlementPatchSha,
      firstTechnicalPass: 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
      ctoRuling: 'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md',
      secondIndependentPassFile: settlementSecondPassFile,
      constructionProofInManifest: settlementConstructionProofInManifest,
      ctoRequirement: 'second independent PASS plus a manifest paragraph showing fresh UUID per fixture invocation is the positive-control/collision-matrix proof; DB-backed execution is satisfied by exact-SHA heavy validation post-landing'
    },
    recommendedAction: 'Obtain a non-implementer second PASS on the exact patch and update the manifest with the fresh-UUID construction proof before composition freeze. Do not treat CTO batch-include ratification alone as review completion.'
  });
  else if (settlementTechnicallyPassed && settlementCtoBatchIncludeRatified) positive('batch-settlement-overlap-second-pass-and-proof-present', 'settlement-overlap batch-include carries second independent PASS evidence and manifest construction proof', {
    patchSha256: settlementPatchSha,
    secondIndependentPassFile: settlementSecondPassFile
  });

  if (settlementTechnicallyPassed && !settlementCtoDisposition) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-OVERLAP-DISPOSITION-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement-overlap fixture isolation repair has technical PASS but still lacks explicit CTO disposition and final batch execution',
    owner: 'CTO / Noe / batch coordinators', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch',
      patchSha256: settlementPatchSha,
      review: 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
      batchTableRegistered: settlementInTable,
      validationImpact: 'exact heavy validation remains probabilistically red while the isolation repair is unlanded'
    },
    recommendedAction: 'CTO must explicitly classify the product-test repair and keep it in the governed batch. Final closure requires batch landing plus deterministic exact heavy validation, not merely the technical pre-landing PASS.'
  });
}

function scanValidationState(ref) {
  const plutoReview = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const v4Failed = plutoReview.includes('Verdict: FAIL for the exact v4 patch artifact');
  const v5Failed = plutoReview.includes('Verdict: FAIL for the exact v5 patch artifact');
  const v6Failed = plutoReview.includes('Verdict: FAIL for the exact v6 patch artifact');
  const v7Failed = plutoReview.includes('Verdict: FAIL for the exact v7 patch artifact');
  const v8Failed = plutoReview.includes('Scanner v8 review') && plutoReview.includes('Verdict: FAIL for this exact patch artifact');
  const v8Proposal = readFileAt(ref, 'lane-evidence/noe/product-evidence-boundary-scanner-hardening-v8-proposal-2026-12-17.md') || '';
  const v8CurrentHash = (v8Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const v8InitialFailedHash = '8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d';
  const v8CorrectedFailed = Boolean(v8CurrentHash && plutoReview.includes(`artifact \`${v8CurrentHash}\``) && plutoReview.includes('Scanner-evasion verdict: FAIL'));
  const v8RebasedPendingReview = Boolean(v8Failed && v8CurrentHash && v8CurrentHash !== v8InitialFailedHash && !v8CorrectedFailed);
  const scannerProposalFiles = listFilesAt(ref, 'lane-evidence/noe')
    .map((file) => ({ file, version: (file.match(/product-evidence-boundary-scanner-hardening-v(\d+)-proposal-/) || [])[1] }))
    .filter((row) => row.version)
    .sort((a, b) => Number(a.version) - Number(b.version));
  const latestScannerProposalFile = scannerProposalFiles.at(-1)?.file || null;
  const latestScannerProposal = latestScannerProposalFile ? (readFileAt(ref, latestScannerProposalFile) || '') : '';
  const latestScannerVersion = latestScannerProposalFile ? `v${scannerProposalFiles.at(-1).version}` : null;
  const latestScannerHash = (latestScannerProposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const latestReviewedFail = Boolean(latestScannerVersion && latestScannerHash && plutoReview.includes(latestScannerHash) && new RegExp(`${latestScannerVersion}[\\s\\S]{0,900}verdict:\\s*FAIL`, 'i').test(plutoReview));
  const latestReviewedPass = Boolean(latestScannerVersion && latestScannerHash && plutoReview.includes(latestScannerHash) && new RegExp(`${latestScannerVersion}[\\s\\S]{0,900}verdict:\\s*PASS`, 'i').test(plutoReview));
  const latestPendingReview = Boolean(latestScannerHash && !plutoReview.includes(latestScannerHash));
  const scannerVersion = latestScannerVersion || (v8Failed ? 'v8' : v7Failed ? 'v7' : v6Failed ? 'v6' : 'v5');
  const latestFailureClasses = latestScannerVersion === 'v27' && latestReviewedFail
    ? ['v27 closes the exact v26 process.chdir positive control and implements a namespace-member whitelist, but that whitelist is namespace-member-shaped rather than effect/domain-shaped', 'approved fs mutation methods such as writeFileSync can overwrite a canon-contained certification input before a later grammar-clean literal readFileSync of the same path', 'Pluto reproduced the overwrite-then-read probe with zero additional findings; future correction must distinguish read-only validation/provenance members from mutating arrangement/output filesystem members and bind writes to exact reviewed temporary/output domains', 'v27 is excluded from the primary batch and also failed fast-follow inclusion; any v28 must add the exact overwrite-then-read positive control rather than broadening member enumeration']
    : latestScannerVersion === 'v26' && latestReviewedFail
    ? ['v26 closes the exact v25 __defineGetter__ accessor-mutation positive control, but does not implement the required approved-member whitelist boundary', 'plain direct process.chdir(\'/tmp\') remains syntactically trusted and redirects later process.cwd()/path.resolve evidence-input construction outside the canon-contained validation root with zero additional findings', 'the failure needs no copying, aliasing, reflection, namespace mutation, or cross-file helper: direct static member access is incorrectly treated as trustworthy by default', 'terminal-ruling consequence is scanner off-branch fast-follow rather than another in-batch iteration, but management canon makes decoupled assembly conditional on Pluto primary plus Viktor independent assurance analysis']
    : latestScannerVersion === 'v24' && latestReviewedFail
    ? ['v24 improves constructor containment, reflective acquisition closure, whole-file mutation findings, and first-party graph propagation, but constructor primitives are still contained only in validation/test surfaces', 'a non-validation helper can copy process.getBuiltinModule to an ordinary alias, invoke it to reacquire the same mutable node:path object, mutate resolve, and export that mutation operation', 'a validation/test file importing that helper then uses a locally clean node:path binding while the shared runtime object has already been corrupted; Pluto reproduced zero additional scanner findings', 'the cross-file contamination collector does not propagate constructor-primitive provenance through aliases/containers and does not taint constructor invocation results as critical namespace objects', 'Pluto requires v25 global constructor-provenance closure: constructor primitives are contamination in every scanned first-party source file, constructor results are critical namespace provenance, and module-graph propagation must fail closed']
    : latestScannerVersion === 'v23' && latestReviewedFail
    ? ['capability-constructor primitives can be copied through arrays/objects/helpers and then reacquire the same mutable builtin namespace with zero findings', 'the array-copied process.getBuiltinModule probe mutates node:path.resolve without scanner detection', 'node:vm dynamic execution remains a zero-finding mutation channel', 'data:-URL dynamic import remains a zero-finding builtin reacquisition/mutation channel', 'cross-file helper mutation remains zero-finding because v23 enforces capability containment only in validation/test input surfaces; a repo helper outside those surfaces can corrupt the shared builtin namespace before a clean-looking validation surface consumes it', 'CTO v24 doctrine requires prohibition-by-class: every builtin-namespace-yielding primitive may occur only as the direct object expression of a static member access consumed within the same constraint; copying/destructuring/rebinding/passing/spreading/embedding/returning or unclassifiable occurrences fail closed; mutation-capable repo-module imports must propagate invalidation or fail closed']
    : latestScannerVersion === 'v22' && latestReviewedFail
    ? ['namespace-valued named exports escape capability identity: import { posix } from node:path acquires the same object as trusted path on POSIX', 'mutating posix.resolve corrupts path.resolve while posix is treated as an ordinary non-critical binding', 'required correction is narrow v23 namespace-valued export identity: posix/win32 from node:path and promises from node:fs must be critical capability bindings unified with root provenance across static import/require/destructuring forms']
    : latestScannerVersion === 'v21' && latestReviewedFail
    ? ['path.posix is object-identical to path on POSIX, so mutation through path.posix.resolve corrupts the verified root namespace', 'recursive namespace-valued member containment is incomplete in assignment-target positions: depth-two chains such as path.posix.resolve do not invalidate path', 'required correction is narrow recursive-capability mutation invalidation for path.posix/path.win32/fs.promises/global self-alias chains while preserving the narrow process.env arrangement exception']
    : latestScannerVersion === 'v20' && latestReviewedFail
    ? ['verified namespace capability objects can be copied to aliases and mutated through Object.assign or direct member assignment', 'verified namespaces can be passed as function parameters and mutated through those parameters', 'verified namespaces can be embedded in arrays/object graphs and mutated through graph aliases', 'required correction is capability containment: critical namespace objects may appear only as direct objects of approved member access; all copying/destructuring/spreading/embedding/passing/returning/mutation fails closed']
    : latestScannerVersion === 'v19' && latestReviewedFail
      ? ['object-destructuring assignment can mutate a verified module namespace without invalidating provenance', 'for-in/for-of assignment targets can mutate a verified module namespace', 'dynamic-code construction can corrupt verified module bindings even when not directly consumed as evidence input']
      : latestScannerVersion === 'v18' && latestReviewedFail
        ? ['local shadowing of approved path transforms accepted as canon-contained', 'lookalike path/os/fs/process objects satisfy module-identity-dependent grammar', 'module-contained __dirname exception can be invoked through unverified lookalike objects', 'fake mkdtemp/path.join(os.tmpdir()) chains can mimic unique arrangement roots']
        : latestScannerVersion === 'v16' && latestReviewedFail
          ? ['relative canon escape accepted as literal evidence input', 'approved runtime root can escape canon through parent traversal', 'fixed shared mutable /tmp input indistinguishable from unique arrangement temporaries']
          : null;
  const v5Proposal = readFileAt(ref, 'lane-evidence/noe/product-evidence-boundary-scanner-hardening-v5-proposal-2026-12-17.md') || '';
  const scannerV21DesignRuling = readFileAt(ref, 'lane-evidence/cto/scanner-v21-capability-containment-ratification-2026-12-17.md') || '';
  const scannerV21DesignRatified = latestScannerVersion === 'v21' && scannerV21DesignRuling.includes('Ratified') && scannerV21DesignRuling.includes('capability containment');
  const scannerV24Directive = readFileAt(ref, 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md') || '';
  const scannerV24ProhibitionByClassDirected = scannerV24Directive.includes('prohibition-by-class') && scannerV24Directive.includes('ANY other occurrence') && scannerV24Directive.includes('fails closed');
  const scannerV24ScopeClarification = readFileAt(ref, 'lane-evidence/cto/scanner-v24-scope-clarification-2026-12-17.md') || '';
  const scannerV26TerminalRuling = readFileAt(ref, 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md') || '';
  const managementDirective = readFileAt(ref, 'lane-evidence/cto/management-directive-2026-12-17-canon.md') || '';
  const scannerPrimaryAssurance = readFileAt(ref, 'lane-evidence/pluto/scanner-decoupling-primary-assurance-2026-12-17.md') || '';
  const scannerViktorCorroboration = readFileAt(ref, 'lane-evidence/viktor/scanner-assurance/DECOUPLING-CORROBORATION.md') || '';
  const pinClaimRestrictionsDraft = readFileAt(ref, 'lane-evidence/noe/pin-claim-restrictions-draft-2026-12-17.md') || '';
  const pinClaimRestrictionsDraftV3 = readFileAt(ref, 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md') || '';
  const pinRestrictionsV3PlutoVerification = readFileAt(ref, 'lane-evidence/pluto/pin-restrictions-draft-v3-verification-2026-12-18.md') || '';
  const pinRestrictionsV3SecurityCheck = readFileAt(ref, 'lane-evidence/security-reviewer/pin-restrictions-v3-antidilution-check-2026-12-18.md') || '';
  const pinRestrictionsV3StrongBasis = pinClaimRestrictionsDraftV3.includes('de0028bf') || pinRestrictionsV3PlutoVerification.includes('de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0');
  const pinRestrictionsV3Verified = pinRestrictionsV3PlutoVerification.includes('Verdict: PASS') && pinRestrictionsV3SecurityCheck.includes('strictly stronger than v1');
  const scannerAssuranceGateSatisfied = scannerPrimaryAssurance.includes('CONDITIONAL PASS for scanner decoupling') && scannerViktorCorroboration.includes('VERDICT: CORROBORATE') && scannerViktorCorroboration.includes('CONDITIONAL PASS stands');
  const scannerWindowsEntrypointVacuous = scannerViktorCorroboration.includes('Windows entrypoint vacuity') && scannerViktorCorroboration.includes('silent exit 0') && scannerViktorCorroboration.includes('fileURLToPath');
  const scannerV25Failed = /Scanner v25 review[\s\S]{0,220}Verdict:\s*FAIL/i.test(plutoReview);
  const scannerV24CorpusWideClarified = scannerV24ScopeClarification.includes('every file in the scanned corpus') && scannerV24ScopeClarification.includes('constructor-result tainting');
  const scannerV26TerminalDirected = scannerV26TerminalRuling.includes('v26 gets exactly one iteration') && scannerV26TerminalRuling.includes('batch-decoupling trigger');
  const decouplingAssurancePrecondition = managementDirective.includes('Decoupling assurance precondition') && managementDirective.includes('pluto (primary) and viktor (independent corroboration)') && managementDirective.includes('never represent an unresolved security capability as fully certified');
  if (scannerV24ProhibitionByClassDirected) positive('validation-scanner-v24-prohibition-by-class-directed', 'CTO ended scanner form enumeration and directed v24 as prohibition-by-class: builtin-namespace-yielding primitives may occur only as constrained direct member-access objects, and every copy/rebind/container/argument/dynamic-code/unclassifiable occurrence fails closed', {
    ruling: 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md',
    convergenceTest: 'Pluto can no longer construct a zero-finding mutation probe; absence of further FAILs alone is insufficient',
    consequenceForV23: 'v23 is superseded/do-not-batch even though it closed the v22 named-export class in focused tests'
  });
  if (scannerV24CorpusWideClarified) positive('validation-scanner-v24-corpus-wide-scope-clarified', 'CTO clarified that constructor-prohibition invalidation is corpus-wide while detection remains file-local: any invalidating constructor-primitive occurrence anywhere in the scanned corpus fails the certification surface closed', {
    ruling: 'lane-evidence/cto/scanner-v24-scope-clarification-2026-12-17.md',
    consequence: 'no whole-program analysis is required for soundness; unclassifiable constructor use fails closed in the file where it occurs'
  });
  if (scannerV26TerminalDirected) positive('validation-scanner-v26-terminal-iteration-ruled', decouplingAssurancePrecondition ? 'CTO/management established a terminal v26 approved-member-boundary iteration; decoupling is pre-authorized only after published Pluto primary plus Viktor independent assurance analysis establishes scope impact, compensating controls, restricted claims, and fast-follow integration safety' : 'CTO pre-authorized a terminal v26 approved-member-boundary iteration and automatic scanner/batch decoupling if v26 fails for any reason', {
    ruling: 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md',
    managementAmendment: decouplingAssurancePrecondition ? 'lane-evidence/cto/management-directive-2026-12-17-canon.md supersedes the unconditional decoupling trigger with a hash-bound independent assurance precondition' : null,
    terminalConstruction: 'whitelist approved non-mutating member boundary rather than mutation-form blacklist enumeration',
    decouplingPreauthorization: decouplingAssurancePrecondition ? 'conditional: never represent unresolved scanner security capability as fully certified; affected certification remains blocked if mandatory requirements lack independently verified compensating control' : 'if v26 fails, batch assembly proceeds with double-PASSed items while scanner continues off-branch as fast-follow second batch'
  });
  if (scannerV25Failed && latestScannerVersion === 'v26') positive('validation-scanner-v25-target-closure-progress', 'v25 closed Pluto\'s exact v24 cross-file constructor-alias probe, then failed on a different mutation-method family; v26 is now the terminal approved-member-boundary candidate rather than another shape patch', {
    review: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md',
    v25Progress: 'exact cross-file constructor-alias probe produced expected corpus-wide constructor/import contamination findings',
    v25Residual: 'plain JavaScript path.__defineGetter__(\'resolve\', () => evil) remained zero-finding'
  });
  if (scannerV21DesignRatified) positive('validation-scanner-v21-capability-containment-ratified', 'CTO ratified the v21 capability-containment design as a sound over-approximation stronger than taint-by-construction; exact artifact still requires adversarial independent review', {
    ruling: 'lane-evidence/cto/scanner-v21-capability-containment-ratification-2026-12-17.md',
    patchSha256: latestScannerHash,
    design: 'critical module/process/global namespaces may occur only as direct objects of static member accesses; copying/rebinding/embedding/argument-passage invalidates provenance file-wide'
  });
  if (scannerAssuranceGateSatisfied) positive('validation-scanner-decoupling-assurance-gate-satisfied', 'Pluto primary scanner-decoupling assurance and Viktor independent corroboration are both published; the management-canon assurance precondition for decoupled assembly is satisfied, subject to exact pin restrictions and non-scanner gates', {
    primaryAssurance: 'lane-evidence/pluto/scanner-decoupling-primary-assurance-2026-12-17.md',
    corroboration: 'lane-evidence/viktor/scanner-assurance/DECOUPLING-CORROBORATION.md',
    corroboratedFacts: ['surface-separation probe is scanner-independent', 'scanner is validation tooling rather than runtime enforcement', 'decoupling regresses nothing in the in-tree v2 scanner', 'collector/pack-validator/evaluator/manifest/executor chain is independently hash-bound'],
    bindingBoundary: 'not batch assembly or landing authorization; final pin record must carry the restricted/deferred scanner claims verbatim or stricter'
  });
  if (scannerWindowsEntrypointVacuous) upsertFinding({
    id: 'AW-VALIDATION-SCANNER-WINDOWS-ENTRYPOINT-VACUITY',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-fast-follow',
    title: 'Viktor reproduced Windows scanner entrypoint vacuity: local scanner CLI can silently exit 0 without running main',
    owner: 'scanner fast-follow implementer / validation-evidence reviewers', refs: { integration: ref },
    evidence: {
      corroboration: 'lane-evidence/viktor/scanner-assurance/DECOUPLING-CORROBORATION.md',
      rootCause: 'scripts/evidence-dependency-scan.ts entrypoint guard resolves new URL(import.meta.url).pathname directly; on Windows this can produce a malformed drive-letter path, making the guard false',
      impact: 'Windows-local scanner green is vacuous non-evidence: no output, no findings, silent exit 0; Ubuntu CI execution remains real',
      requiredRepair: 'use fileURLToPath(import.meta.url), add a non-empty-output control, and cite only platform-valid scanner executions until repaired'
    },
    recommendedAction: 'Carry this restriction into pin/fast-follow evidence. Do not cite Windows-local scanner CLI green as validation evidence; repair the entrypoint and add a positive non-empty JSON output control in fast-follow.'
  });
  if (pinRestrictionsV3Verified) positive('batch-pin-restrictions-v3-verified-drafting-basis', 'pin-restrictions draft v3 closes Pluto P-1..P-5 as a drafting basis and Security anti-dilution confirms it is strictly stronger than v1: scanner, GM-R3 auditor, synthetic-estate atomicity/validator identity, composition gates, and V5 oracle restrictions are explicit', {
    draft: 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md',
    sha256: 'de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0',
    plutoVerification: 'lane-evidence/pluto/pin-restrictions-draft-v3-verification-2026-12-18.md',
    securityAntiDilution: 'lane-evidence/security-reviewer/pin-restrictions-v3-antidilution-check-2026-12-18.md',
    caveat: 'still a drafting aid, not the operative pin record; status lines require pin-time reconciliation after final gates close'
  });
  if (scannerAssuranceGateSatisfied && (pinRestrictionsV3Verified || pinClaimRestrictionsDraft.includes('Status: evidence-only drafting aid'))) upsertFinding({
    id: 'AW-BATCH-PIN-CLAIM-RESTRICTIONS-DRAFT-ONLY',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: pinRestrictionsV3Verified ? 'scanner/GM-R3/synthetic/V5 restricted and deferred claims have a verified v3 drafting basis, but the authoritative pin record does not yet exist' : 'scanner/GM-R3 restricted and deferred claims exist only as a draft; final pin record must carry them verbatim or stricter',
    owner: 'CTO/pin owner / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      draft: pinRestrictionsV3Verified ? 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md' : 'lane-evidence/noe/pin-claim-restrictions-draft-2026-12-17.md',
      draftSha256: pinRestrictionsV3Verified ? 'de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0' : null,
      scannerRestrictionsRequired: pinClaimRestrictionsDraftV3.includes('no certification claim that `product-evidence-dependency-scan` is an adversarially complete') && pinClaimRestrictionsDraftV3.includes('Windows-local scanner CLI green is vacuous non-evidence'),
      gmr3RestrictionsRequired: pinClaimRestrictionsDraftV3.includes('GM-R3 arrangement-parameter matrix scanning is not certified') && /auditor v1\/v2/i.test(pinClaimRestrictionsDraftV3),
      syntheticAtomicityRequired: pinClaimRestrictionsDraftV3.includes('Atomic composition only') && pinClaimRestrictionsDraftV3.includes('05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e'),
      bindingCondition: scannerViktorCorroboration.includes('Assurance without the written restrictions is void') ? 'Viktor corroboration is void if the pin record omits the written restrictions' : 'assurance restrictions remain binding'
    },
    recommendedAction: 'Before pin-cut/final certification language, convert the verified v3 restrictions into the authoritative pin record verbatim or stricter, with one pin-time status reconciliation. Do not treat the assurance-gate clearance or drafting-basis PASS as permission to omit claim restrictions.'
  });
  const plutoUnconditionalDecouplingLanguage = plutoReview.includes('activates the pre-authorized batch-decoupling path') && plutoReview.includes('No further scanner iteration is batch-blocking');
  if (!scannerAssuranceGateSatisfied && latestScannerVersion === 'v26' && latestReviewedFail && decouplingAssurancePrecondition && plutoUnconditionalDecouplingLanguage) upsertFinding({
    id: 'AW-VALIDATION-DECOUPLING-ASSURANCE-PRECONDITION-OMITTED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'Pluto v26 review invokes the superseded unconditional decoupling path without the management-required assurance precondition',
    owner: 'Pluto / Viktor / CTO batch coordinator', refs: { integration: ref },
    evidence: {
      plutoReview: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md',
      staleLanguage: 'v26 FAIL “activates” batch decoupling and says assembly proceeds with dual-PASSed items/no further scanner iteration is batch-blocking',
      bindingManagementCanon: 'lane-evidence/cto/management-directive-2026-12-17-canon.md supersedes unconditional decoupling: Pluto primary plus Viktor independent corroboration must first publish hash-bound evidence on security/financial impact, compensating assurance, explicitly restricted/deferred claims, and fast-follow integration safety',
      absoluteConstraint: 'never represent an unresolved security capability as fully certified; if a mandatory release requirement is invalidated and no independently verified compensating control exists, affected certification remains blocked'
    },
    recommendedAction: 'Before any decoupled batch assembly or pin language, publish a corrective addendum applying the management assurance precondition. Do not treat Pluto\'s v26 review text alone as authorization to proceed with decoupled assembly.'
  });
  if (v4Failed || v5Failed || v6Failed || v7Failed || v8Failed) upsertFinding({
    id: 'AW-VALIDATION-EVBOUNDARY-SCANNER-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: latestPendingReview
      ? `product/evidence boundary scanner ${scannerVersion} artifact ${latestScannerHash.slice(0, 12)} is published after prior-review FAILs but still lacks independent pre-landing PASS`
      : latestReviewedFail
        ? `product/evidence boundary scanner ${scannerVersion} failed independent pre-landing review; certification boundary remains open`
        : v8RebasedPendingReview
          ? `product/evidence boundary scanner v8 was regenerated after the initial artifact FAIL; current artifact ${v8CurrentHash.slice(0, 12)} still lacks independent pre-landing PASS`
          : `product/evidence boundary scanner ${scannerVersion} failed independent pre-landing review; certification boundary remains open`,
    owner: 'CI Doctor/Noe implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      failedPatchSha256: v8Failed ? '8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d' : 'f96db18b12efbf1fd7a5149803baf6b9836cc00fe226b9defe3aafda00444ae4',
      review: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md',
      v5ProposalPresent: Boolean(v5Proposal),
      v5Failed,
      v6Failed,
      v7Failed,
      v8Failed,
      v8CurrentHash,
      v8CorrectedFailed,
      v8RebasedPendingReview,
      latestScannerProposalFile,
      latestScannerVersion,
      latestScannerHash,
      latestReviewedPass,
      latestPendingReview,
      latestReviewedFail,
      latestFailureClasses,
      ctoV21DesignRatification: scannerV21DesignRatified ? 'lane-evidence/cto/scanner-v21-capability-containment-ratification-2026-12-17.md ratifies capability containment but does not replace exact-artifact independent PASS' : null,
      ctoV24DesignDirective: scannerV24ProhibitionByClassDirected ? 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md requires class-level prohibition/fail-closed grammar rather than v22/v23 form enumeration' : null,
      ctoV24ScopeClarification: scannerV24CorpusWideClarified ? 'lane-evidence/cto/scanner-v24-scope-clarification-2026-12-17.md makes constructor-primitive invalidation corpus-wide while keeping detection file-local' : null,
      ctoV26TerminalRuling: scannerV26TerminalDirected ? (decouplingAssurancePrecondition ? 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md gives v26 exactly one whitelist/approved-member iteration; management-directive-2026-12-17-canon.md amends decoupling to require published Pluto primary and Viktor independent assurance analysis before any decoupled assembly proceeds' : 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md gives v26 exactly one whitelist/approved-member iteration and pre-authorizes scanner-batch decoupling if it fails') : null,
      immediatePriorScannerState: latestScannerVersion === 'v26' && scannerV25Failed ? 'v25 closed the exact v24 cross-file constructor-alias probe but FAILed because inherited Object self-mutation methods such as path.__defineGetter__ could replace path.resolve with zero additional findings' : null,
      v16ProgressNote: latestScannerVersion === 'v16' && latestReviewedFail ? 'Pluto credits v16 with correct grammar-first/dynamic-code fail-closed direction; failure is semantic containment/allowance correctness, not another dataflow shape' : null,
      v18ProgressNote: latestScannerVersion === 'v18' && latestReviewedFail ? 'Pluto verifies v18 closes the v17 execution fail-open minimum and preserves containment controls; residual failure is lexical import/module identity, with v19 scoped to verified node:path/node:fs/node:os bindings and fail-closed shadowing' : null,
      validationEvidenceInconsistency: latestPendingReview ? 'the prior reviewed revision failed independent evasion review; the latest proposal claims closure of those repro classes but has not yet received independent pre-landing PASS, and its deliberate collector-red/witness/Gate-C blockers remain certification-bearing' : latestReviewedFail ? 'latest scanner revision failed independent evasion review' : v8CorrectedFailed ? 'corrected v8 applies cleanly and its deliberate collector-red state is reproduced, but Pluto independently reproduced remaining scanner-evasion zero-finding classes plus witness symlink/atomicity gaps' : v8RebasedPendingReview ? 'initial v8 exact patch artifact failed because it did not apply cleanly to the moved integration base; Noe then published a rebased v8 artifact whose deliberate collector-red legitimacy behavior and evasion closure claims still lack independent pre-landing review' : v8Failed ? 'v8 exact patch artifact does not apply cleanly to the moved integration base, so claimed patched-tree validation is not evidence for the current candidate; validation-witness legitimacy remains incomplete' : v7Failed ? 'v7 exact patched-tree scans are green but Pluto reproduced zero-finding evasion classes; validation-witness artifact legitimacy/freeze disposition remains open' : v5Failed ? 'v5 proposal claimed live-scan green, but Pluto independent replay at the exact reviewed base exited 1 with 8 findings; even diagnostic hash substitution left 3 findings' : null,
      reproducedClasses: latestPendingReview ? ['prior-version blockers addressed only as unreviewed latest-proposal claims', 'deliberate collector artifact-legitimacy red state', 'witness freeze/legitimacy disposition unresolved', 'Gate-C/177121a heavy regression unresolved'] : latestReviewedFail ? (latestFailureClasses || ['latest scanner revision independent review FAIL; inspect Pluto canon for exact residual classes']) : v8CorrectedFailed ? ['variable-bound array-joined evidence construction', 'object-wrapped process capability flow', 'destructured direct promise dynamic import', 'chained promise dynamic import', 'witness symlink containment bypass', 'witness overwrite publication not atomic'] : v8Failed ? ['patch artifact validity failure on current base', 'stale validation-witness context despite ee7e8cb partial repair', 'artifact legitimacy incomplete'] : v7Failed ? ['variable-split static lane/evidence construction', 'inline dynamic-import member call bypass', 'computed dynamic-import specifier silent pass', 'process capability passed as parameter', 'validation-witness artifact legitimacy incomplete'] : v5Failed ? ['self-scan red at exact reviewed base', 'transitive cross-file helper-chain reachability', 'unresolved dynamic non-code lane/evidence construction'] : ['cross-file helper validation-input reachability', 'export/default/alias binding forms', 'bracket/globalThis/spread environment access', 'dynamic non-code lane/evidence construction', 'whole-file opaque-input suppression in registered consumers']
    },
    recommendedAction: latestScannerVersion === 'v26' && latestPendingReview
      ? decouplingAssurancePrecondition
        ? 'Do not batch scanner v26 before Pluto/independent falsification review. CTO/management have made this the terminal iteration: probe exact bytes for zero-finding mutation paths across direct/indirect approved-member, prototype-chain, constructor-result, reflective, and cross-module surfaces. If v26 PASSes it enters the batch through standard dual-PASS; if it FAILes, do not decouple until published hash-bound Pluto primary and Viktor independent assurance analysis resolves batch security/financial impact, compensating controls, restricted claims, and fast-follow integration safety.'
        : 'Do not batch scanner v26 before Pluto/independent falsification review. CTO has made this the terminal iteration: probe exact bytes for zero-finding mutation paths across direct/indirect approved-member, prototype-chain, constructor-result, reflective, and cross-module surfaces. If v26 PASSes it enters the batch through standard dual-PASS; if it FAILes for any reason, execute the pre-authorized batch/scanner decoupling without further adjudication.'
      : latestScannerVersion === 'v26' && latestReviewedFail
        ? decouplingAssurancePrecondition
          ? 'Do not execute decoupled assembly yet. Management amended the original automatic trigger: first obtain published hash-bound Pluto primary and Viktor independent corroboration covering whether scanner weakness affects primary batch security/financial claims, whether compensating controls suffice, exactly which certification claims are restricted/deferred, and whether fast-follow integration is regression-safe. Never represent the unresolved scanner capability as fully certified.'
          : 'Execute the CTO-pre-authorized scanner/batch decoupling immediately: proceed with batch assembly for double-PASSed items while scanner repair continues off-branch as a fast-follow second batch under the identical procedure. Do not start another in-batch scanner iteration.'
        : latestScannerVersion === 'v24' && latestReviewedFail
      ? 'Do not batch scanner v24. Produce v25 as global constructor-provenance closure: treat capability-constructor primitives as contamination in every scanned first-party source file when copied/aliased/destructured/embedded/passed/returned/dynamically or reflectively accessed/invoked outside exact reviewed allowance; taint constructor invocation results as critical namespace provenance; propagate mutation capability through the first-party static/resolved-dynamic module graph; add Pluto\'s exact cross-file constructor-alias probe as a positive control; then obtain independent pre-landing PASS and exact final-candidate execution.'
      : latestScannerVersion === 'v23' && latestReviewedFail
      ? 'Do not batch scanner v23. Produce v24 under the CTO prohibition-by-class grammar: capability-constructor copying, node:vm dynamic execution, data:/non-reviewed dynamic-import schemes, all rebinding/destructuring/container/argument/return exposure, and unclassifiable occurrences must fail closed; critical-builtin mutation must fail closed in every scanned source file and mutation-capable repo-module imports must propagate invalidation across the static import graph or fail closed; preserve v23 namespace/export identity closures, then obtain independent pre-landing PASS and exact final-candidate execution.'
      : latestScannerVersion === 'v22' && latestReviewedFail
      ? 'Do not batch scanner v22. Produce narrow v23 namespace-valued export identity correction for posix/win32/promises named or destructured exports, unify those bindings with root module provenance across static import/require/destructuring forms, preserve all v22 closures, then obtain independent pre-landing PASS and exact final-candidate execution.'
      : latestScannerVersion === 'v21' && latestReviewedFail
        ? 'Do not batch scanner v21. Produce narrow v22 recursive-capability assignment-target correction, then obtain independent pre-landing PASS and exact final-candidate execution.'
        : 'Do not treat product/evidence separation as closed. CTO scanner-boundary doctrine terminates shape-patch iteration: the next candidate must state and enforce a bounded evidence-input grammar or fail closed by construction, then receive independent pre-landing PASS and exact final-candidate execution.'
  });

  const angelBatchConvergence = readFileAt(ref, 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md') || '';
  const scannerSilentSuccessFlagged = angelBatchConvergence.includes('scanner silent-success is a fail-open shape') && angelBatchConvergence.includes('silently exits 0 with zero output');
  const scannerExecutionWitnessCovered = /non-empty execution witness|files-scanned count|filesScanned|scan-root identity/i.test(latestScannerProposal);
  const scannerV24WitnessReview = readFileAt(ref, 'lane-evidence/viktor/scanner-v24-witness-review/WITNESS-SCOPED-REVIEW.md') || '';
  const scannerWitnessScopedPass = scannerV24WitnessReview.includes('VERDICT: PASS (witness scope)') && scannerV24WitnessReview.includes('da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4');
  if (scannerWitnessScopedPass) positive('validation-scanner-witness-v24-scoped-pass', 'Viktor independently PASSed the validation-witness portion of scanner v24 within an explicitly narrow witness scope, while leaving evasion containment to Pluto/second-lane review', {
    review: 'lane-evidence/viktor/scanner-v24-witness-review/WITNESS-SCOPED-REVIEW.md',
    verifiedScope: ['executable identity/hash/version witness', 'minimal child environment without credential defaults', 'output containment and atomic no-replace publication', 'provenance sufficiency for schema/self/executable/log inputs'],
    nonblockingObservations: ['cwd-relative containment/repo identity weakness', 'no git HEAD binding', 'no dedicated witness control suite in patch', 'Windows wrapper/TOCTOU/SystemRoot minor observations'],
    boundary: 'does not PASS scanner evasion containment and does not validate later scanner revisions byte-for-byte'
  });
  if (scannerSilentSuccessFlagged) upsertFinding({
    id: 'AW-VALIDATION-SCANNER-SILENT-SUCCESS-FAILOPEN',
    class: 'validation-evidence', severity: 'high', status: scannerExecutionWitnessCovered ? (latestReviewedFail ? 'tracked-active-repair' : 'tracked-batch-candidate') : 'active',
    title: scannerExecutionWitnessCovered
      ? latestReviewedFail
        ? `scanner execution-witness hardening is present in ${latestScannerVersion || 'the latest proposal'}, but that artifact failed independent review; the witness control must survive into the next passing revision`
        : 'scanner silent-success fail-open hardening is present in the latest proposal but still unlanded/unreviewed'
      : 'evidence-dependency scanner can silently exit 0 with zero output; scanner non-execution is indistinguishable from a clean scan',
    owner: 'Noe/CI Doctor scanner owners; independent reviewer; CTO batch coordination', refs: { integration: ref },
    evidence: {
      source: 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md update ~12:30 UTC',
      observedShape: 'scripts/evidence-dependency-scan.ts silently exited 0 with zero output in an environmentally confused lane; the same behavior reproduced with the unpatched scanner, so this is a machinery fail-open shape rather than evidence of a v16 regression',
      certificationImpact: 'CI or operator review can read a scanner non-execution as a green boundary scan because no execution witness is emitted',
      latestScannerVersion,
      latestScannerHash,
      executionWitnessInLatestProposal: scannerExecutionWitnessCovered,
      latestArtifactReviewedFail: latestReviewedFail,
      v24WitnessScopedIndependentPass: scannerWitnessScopedPass ? 'lane-evidence/viktor/scanner-v24-witness-review/WITNESS-SCOPED-REVIEW.md PASSes witness machinery scope on exact v24 bytes with four nonblocking observations; it does not cover evasion containment or prove later v25/v26 bytes' : null,
      requiredWitnessFields: ['schema/version', 'scan-root identity', 'files-scanned count', 'findings count', 'verdict']
    },
    recommendedAction: 'Carry the witness hardening forward into the current terminal scanner candidate and obtain exact-current-byte independent witness confirmation as part of composed-batch review: every invocation must emit a non-empty structured execution witness, and zero output must be treated as scanner non-execution/failure. Preserve/close Viktor\'s scoped PASS observations where feasible, especially repository identity/HEAD binding and dedicated witness controls.'
  });

  const scriptEvidenceReview = readFileAt(ref, 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md') || '';
  const seR3Failed = scriptEvidenceReview.includes('Verdict: FAIL for SE-R3 closure');
  const seR3Passed = /Verdict:\s*PASS for SE-R3 closure/i.test(scriptEvidenceReview);
  const seR3ViktorReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/SE-R3-R13-R19-REVIEW.md') || '';
  const seR3PatReview = readFileAt(ref, 'lane-evidence/pat/v5-conformance-delta15-2026-12-17.md') || '';
  const seR3ViktorPassed = seR3ViktorReview.includes('VERDICT: PASS') && seR3ViktorReview.includes('SE-R3-R13') && seR3ViktorReview.includes('10/10 PASS') && seR3ViktorReview.includes('5/5 PASS');
  const seR3PatPassed = seR3PatReview.includes('SE-R3') && seR3PatReview.includes('second independent review') && seR3PatReview.includes('PASS');
  const seR3IndependentPassed = seR3Passed || seR3ViktorPassed;
  if (seR3Failed && !seR3IndependentPassed) upsertFinding({
    id: 'AW-VALIDATION-SE-R3-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'SE-R3 script-evidence packaging remains independently FAILed; atomic emission/run-identity/reproducibility closure is not established',
    owner: 'Atlas implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md',
      reproducedResiduals: ['nonempty output merged rather than refused', 'partial evidence remains after refusal', 'missing driver canonicalized to unknown-driver', 'invalid run identity accepted', 'host-local mutable proof inputs', 'host-specific freeze-env generator'],
      convergenceRunbookPrecondition: 'A1 freeze residuals include SE-R3 closure'
    },
    recommendedAction: 'Do not treat freeze-script evidence as certification-grade until Pluto or another independent reviewer passes exact repair revision with the required positive controls.'
  });
  else if (seR3IndependentPassed) positive('validation-se-r3-independent-pass', 'SE-R3 emission machinery has independent PASS coverage; Viktor reproduced 10/10 positive controls and 5/5 true binding-path fixture controls', {
    review: seR3ViktorPassed ? 'lane-evidence/viktor/fm-r1-r8-review/SE-R3-R13-R19-REVIEW.md' : 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md',
    secondReviewPresent: seR3PatPassed,
    scope: 'emission machinery only; FM-V1 producer self-certification and lane-harness governance remain separate findings'
  });

  const ivcReview = readFileAt(ref, 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md') || '';
  const angelIvcSecondReview = readFileAt(ref, 'lane-evidence/angel/ivc-r9-r11-second-review-2026-12-17.md') || '';
  const viktorRepairVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const ivcR5R8OpenInPlutoReview = ivcReview.includes('IVC-R5') && ivcReview.includes('IVC-R8');
  const ivcR5R8PlutoSubstantialClosure = ivcReview.includes('substantial technical closure of the four named residuals');
  const ivcR9R11Open = ivcReview.includes('IVC-R9') && ivcReview.includes('IVC-R10') && ivcReview.includes('IVC-R11');
  const ivcR5R8IndependentPass = viktorRepairVerification.includes('71f74693') && /IVC-R5\.\.R8:\s*\*\*PASS\*\*/.test(viktorRepairVerification);
  if (ivcR5R8PlutoSubstantialClosure) positive('validation-ivc-r5-r8-technical-closure-reproduced', 'Pluto independently reproduces substantial technical closure of the four named IVC-R5..R8 residuals; certification remains blocked by newer R9..R11 amendments and other validation blockers', {
    review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
    procedureCaveat: 'CTO propagation-window ruling adjudicates the in-flight 71f74693 landing as not a violation; the no-precedent forward rule still applies after the enforcement clock'
  });
  else if (ivcR5R8IndependentPass) positive('validation-ivc-r5-r8-independent-pass-present', 'Viktor wave-6 records PASS for the landed IVC-R5..R8 repair; procedural freeze compliance is tracked separately because the PASS is post-landing', {
    review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md',
    procedureCaveat: 'CTO forward rule requires pre-landing PASS; post-landing PASS does not cure a procedure violation'
  });
  else if (ivcR5R8OpenInPlutoReview) upsertFinding({
    id: 'AW-VALIDATION-IVC-R5-R8-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'integrated-validation collector IVC-R5..R8 residuals lack an independent closure PASS',
    owner: 'Release Tester implementation; Pluto/Viktor independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
      residualClasses: ['write-time artifact containment escape', 'mutable authority/matrix input rereads', 'predictable/non-unique staging', 'post-rename refusal leaves emitted bundle'],
      convergenceRunbookPrecondition: 'A1 freeze residuals include IVC closure'
    },
    recommendedAction: 'Keep convergence/pin blocked until the exact repair revision has independent closure evidence and freeze-procedure compliance.'
  });
  const ivcR9R11ScopedPass = ivcReview.includes('PASS-with-amendments for the scoped R9') && ivcReview.includes('8f1c06d05f5511c3');
  const ivcR9R11SecondPass = angelIvcSecondReview.includes('PASS — eligible as batch material') && angelIvcSecondReview.includes('8f1c06d05f5511c3');
  if (ivcR9R11ScopedPass) positive('validation-ivc-r9-r11-scoped-staged-pass', ivcR9R11SecondPass ? 'IVC-R9..R11 staged repair now carries Pluto PASS-with-amendments plus Angel second independent PASS; final certification still awaits batch landing, collector-byte review, and exact-pack execution' : 'Pluto independently gives PASS-with-amendments to the staged IVC-R9..R11 machinery patch; final certification still awaits second review, batch landing, collector-byte review, and exact-pack execution', {
    review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
    secondReview: ivcR9R11SecondPass ? 'lane-evidence/angel/ivc-r9-r11-second-review-2026-12-17.md' : null,
    patchSha256Prefix: '8f1c06d05f5511c3',
    cleanupSurfacingRuling: ivcR9R11SecondPass ? 'Angel rules cleanup-failure surfacing NONBLOCKING; verified amendment may ride as hardening' : null
  });
  if (ivcR9R11Open) upsertFinding({
    id: 'AW-VALIDATION-IVC-R9-R11-OPEN',
    class: 'validation-evidence', severity: ivcR9R11SecondPass ? 'medium' : 'high', status: ivcR9R11SecondPass ? 'tracked-batch-candidate' : 'tracked-active-repair',
    title: ivcR9R11SecondPass
      ? 'IVC-R9..R11 staged repair has two independent PASS reviews; final collector/certification closure remains pending batch execution'
      : ivcR9R11ScopedPass
        ? 'IVC-R9..R11 staged repair has scoped Pluto PASS-with-amendments, but final collector/certification closure remains pending batch execution'
        : 'integrated-validation collector still has Pluto IVC-R9..R11 amendments after the R5..R8 repair',
    owner: 'Release Tester implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
      residualClasses: ['duplicate artifact identity not rejected before write', 'staging cleanup not exception-safe across all pre-commit failure paths', 'quarantine identity remains PID-predictable'],
      stagedRepair: ivcR9R11ScopedPass ? 'patch sha256 prefix 8f1c06d05f5511c3 independently PASS-with-amendments; not final closure' : null,
      secondIndependentPass: ivcR9R11SecondPass ? 'Angel reproduced 73/73 suites plus own R9 collision construction and ruled cleanup surfacing NONBLOCKING' : null,
      proceduralStatus: 'CTO propagation-window ruling adjudicates 71f74693 as not a violation because it landed inside the bounded 15-minute propagation window; subsequent unreviewed landings are zero-tolerance'
    },
    recommendedAction: ivcR9R11SecondPass ? 'Include the exact reviewed patch in the governed batch without refreshing collector allowances prematurely; final closure requires batch landing, final collector-byte review, and exact-pack execution at the landed commit.' : 'Do not treat IVC as certification-closed until R9..R11 are repaired and independently passed. Any new repair landing after the enforcement clock must have pre-landing independent PASS.'
  });

  const integratedCollector = readFileAt(ref, 'lib/integrated-validation-collector.ts') || '';
  const integratedCli = readFileAt(ref, 'scripts/integrated-validation-collect.ts') || '';
  const hasFailClosedDoctrine = /no skip-if-missing/i.test(integratedCollector) && /no skip-if-missing/i.test(integratedCli);
  if (hasFailClosedDoctrine) positive('validation-collector-failclosed-doctrine-present', 'integrated-validation collector/CLI retain explicit no-skip-if-missing fail-closed doctrine comments');
  else upsertFinding({
    id: 'AW-VALIDATION-COLLECTOR-DOCTRINE-MISSING', class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'integrated-validation collector/CLI no longer carries the expected fail-closed doctrine marker',
    owner: 'Release Tester / CTO', refs: { integration: ref }, evidence: { collectorBytes: integratedCollector.length, cliBytes: integratedCli.length },
    recommendedAction: 'Inspect implementation behavior, not just comments; doctrine-marker loss is a drift tripwire requiring exact review.'
  });

  const witness = readFileAt(ref, 'scripts/validation-witness.mjs');
  if (witness) {
    const hostPathLine = firstLineEvidence(witness, 'C:/Users/');
    const credentialFallbackLine = firstLineEvidence(witness, "PGPASSWORD: process.env.PGPASSWORD || 'lpos'");
    const fullEnvironmentLine = firstLineEvidence(witness, 'env: { ...process.env') || firstLineEvidence(witness, 'env: process.env');
    const directOutputWriteLine = firstLineEvidence(witness, "writeFileSync(args.get('out'");
    const executableProvenancePresent = witness.includes('psql_sha256') || witness.includes('executableProvenance');
    const narrowRepairPass = viktorRepairVerification.includes('6a0de204') && /validation-witness PGPASSWORD removal — verdict: PASS/.test(viktorRepairVerification);
    if (narrowRepairPass) positive('validation-witness-narrow-host-credential-pass', 'Viktor assigned verification records PASS for the narrow host-path/credential-fallback repair arc; broader artifact-legitimacy residuals are tracked separately', {
      review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md'
    });
    if (hostPathLine || credentialFallbackLine || fullEnvironmentLine || directOutputWriteLine || !executableProvenancePresent) upsertFinding({
      id: 'AW-VALIDATION-WITNESS-HOST-CREDENTIAL-DRIFT',
      class: 'validation-evidence', severity: 'high', status: 'active',
      title: hostPathLine
        ? 'validation-witness machinery contains host-specific executable fallback, credential fallback, and/or full-environment propagation'
        : narrowRepairPass
          ? 'validation-witness narrow host/credential repair is PASS, but the landed artifact still lacks certification-grade containment and executable provenance'
          : 'validation-witness machinery still contains credential fallback and/or full-environment propagation after host-path repair',
      owner: 'Metric / Viktor / CTO; Pluto independent artifact-legitimacy review', refs: { integration: ref },
      evidence: {
        file: 'scripts/validation-witness.mjs',
        hostPathLine,
        credentialFallbackLine,
        fullEnvironmentLine,
        directOutputWriteLine,
        executableProvenancePresent,
        narrowRepairPass,
        viktorReview: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-9 narrow PASS verdict',
        plutoReview: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md scanner v7/v8 review witness legitimacy residuals',
        operationalEffect: hostPathLine
          ? 'current integration fails host-path scan and the artifact is not legitimate certification machinery'
          : 'host-path defect appears repaired, but one or more legitimacy tripwires remain: credential fallback, whole-process-environment propagation, direct uncontained output write, or missing executable provenance'
      },
      recommendedAction: 'Complete the CTO-ordered repair before pin selection: no credential fallback, minimal explicit environment, executable identity witness, contained/atomic output; obtain independent verification through the required pre-landing process for any further validation-machinery landing.'
    });
    else positive('validation-witness-host-credential-boundary', 'validation-witness machinery has no mechanical host-path/credential-fallback/full-environment tripwire');
  }
  const g14Materiality = readFileAt(ref, 'lane-evidence/noe/rt-g24v-01-applicability-materiality-2026-12-17.md') || '';
  const rtG24Ruling = readFileAt(ref, 'lane-evidence/cto/rt-g24v-01-disposition-ruling-2026-12-17.md') || '';
  const rtG24RepairRuled = rtG24Ruling.includes('REPAIR REQUIRED') && rtG24Ruling.includes('waiver rejected');
  const rtG24RepairNotice = readFileAt(ref, 'lane-evidence/release-tester/rt-g24v-01-repair-closure-2026-12-17.md') || '';
  const rtG24RepairPatch = readFileAt(ref, 'lane-evidence/release-tester/rt-g24v-01-repair-staged.patch');
  const rtG24RepairStaged = Boolean(rtG24RepairPatch && rtG24RepairNotice.includes('repair staged off-branch') && rtG24RepairNotice.includes('54/54'));
  const rtG24RepairSha256 = rtG24RepairPatch ? crypto.createHash('sha256').update(Buffer.from(rtG24RepairPatch, 'utf8')).digest('hex') : null;
  const rtG24RepairHashMention = rtG24RepairSha256 ? rtG24RepairSha256.slice(0, 20) : null;
  const rtG24HashReferences = rtG24RepairHashMention
    ? [...new Set(lines(git(['grep', '-l', rtG24RepairHashMention, ref, '--', 'lane-evidence'], { allowFailure: true }).stdout).map((line) => line.slice(line.indexOf(':') + 1)))]
    : [];
  const rtG24ReviewCandidates = rtG24HashReferences
    .filter((file) => !/^lane-evidence\/(release-tester|anomaly-watcher|cto|noe)\//.test(file))
    .map((file) => ({ file, lane: file.split('/')[1] || null, text: readFileAt(ref, file) || '' }));
  const rtG24QualifiedReviewers = new Set(['pluto', 'angel', 'alva', 'viktor']);
  const rtG24IndependentPasses = rtG24ReviewCandidates.filter((review) => rtG24QualifiedReviewers.has(review.lane) && /rt-?g24v?-?01|g14_cross_reference/i.test(review.text) && /verdict[\s\S]{0,160}\bPASS\b/i.test(review.text));
  const rtG24IndependentPassLanes = [...new Set(rtG24IndependentPasses.map((review) => review.lane))];
  const rtG24PlutoPrimaryPassed = rtG24IndependentPassLanes.includes('pluto');
  const rtG24QualifiedSecondPassed = rtG24IndependentPassLanes.some((lane) => ['angel', 'alva', 'viktor'].includes(lane));
  const rtG24IndependentReviewComplete = rtG24PlutoPrimaryPassed && rtG24QualifiedSecondPassed;
  const rtG24ReviewClaims = rtG24ReviewCandidates.filter((review) => /\bclaim(?:ed|s)?\b|claim-before-execute/i.test(review.text)).map((review) => ({ file: review.file, lane: review.lane }));
  if (rtG24RepairStaged) positive('validation-rt-g24v01-repair-artifact-staged', 'RT-G24V-01 repair now exists as a freeze-compliant off-branch patch artifact with implementer composition verification and live positive-control evidence', {
    notice: 'lane-evidence/release-tester/rt-g24v-01-repair-closure-2026-12-17.md',
    patch: 'lane-evidence/release-tester/rt-g24v-01-repair-staged.patch',
    sha256: rtG24RepairSha256,
    implementerVerification: '54/54 tests green; tsc clean; git apply composition clean; byte-exact rederivation control fired against real CRLF mutation before LF renormalization',
    canonShape: '20/37 applicable EG effect-class canon with explicit fail-safe over-inclusion rationales'
  });
  if (g14Materiality.includes('zero-applicability waiver is impossible') && g14Materiality.includes('production CLI')) upsertFinding({
    id: 'AW-VALIDATION-RT-G24V-01-LIVE-CONTROL-DEAD',
    class: 'validation-evidence', severity: rtG24IndependentReviewComplete ? 'medium' : 'high', status: rtG24RepairRuled ? 'tracked-batch-candidate' : 'active',
    title: rtG24RepairStaged
      ? rtG24IndependentReviewComplete
        ? 'RT-G24V-01 repair artifact is staged and carries dual independent PASS coverage; governed batch landing and exact-SHA execution remain open'
        : 'RT-G24V-01 repair artifact is staged off-branch with implementer verification, but independent exact-bytes review is still incomplete'
      : rtG24RepairRuled ? 'RT-G24V-01 waiver is rejected and repair is CTO-required before binding RC; production rollup CLI still lacks the required g14 applicability injection' : 'RT-G24V-01 is materially applicable but the production rollup CLI lacks required g14 applicability injection; a live consequential-mutation control is dead outside tests',
    owner: 'CTO / Release Tester / batch implementation owner', refs: { integration: ref },
    evidence: {
      materialityFact: 'lane-evidence/noe/rt-g24v-01-applicability-materiality-2026-12-17.md',
      minimumCertainApplicableScripts: ['EG-01', 'EG-02', 'EG-04', 'EG-15', 'EG-16', 'EG-33'],
      consequence: 'zero-applicability waiver is impossible; binding RC validation cannot rely on the current production-path g14_cross_reference control until the repair is reviewed, landed, and executed at exact SHA',
      requiredRepairShape: ['canon/hash-bound applicability derivation', 'production CLI injection of g14ApplicableScriptIds', 'positive control fails when required cross-reference is absent', 'positive control passes only when correct cross-reference exists'],
      batchManifestState: 'Noe batch-manifest candidate classifies RT-G24V-01 repair/waiver decision as required before manifest freeze',
      ctoDisposition: rtG24RepairRuled ? 'lane-evidence/cto/rt-g24v-01-disposition-ruling-2026-12-17.md rejects waiver and requires hash-bound applicability derivation plus production-path positive controls before binding RC' : null,
      repairArtifact: rtG24RepairStaged ? {
        patch: 'lane-evidence/release-tester/rt-g24v-01-repair-staged.patch',
        sha256: rtG24RepairSha256,
        hashMatchesImplementerNotice: rtG24RepairNotice.includes(rtG24RepairHashMention),
        implementerVerification: '54/54 tests green on patched renormalized tree; patch applies cleanly; live CRLF mutation caused the byte-exact rederivation control to refuse validation, proving non-vacuity',
        semanticReviewSurface: '20/37 applicability mapping rationales are explicitly reviewer-attention surface under the CTO assignment'
      } : null,
      independentReview: {
        requiredShape: 'Pluto primary plus one of Angel/Alva/Viktor under claim-before-execute; exact patch bytes, clean-tree application, positive controls, derivation adversarial probes, and semantic canon mapping',
        passLanes: rtG24IndependentPassLanes,
        plutoPrimaryPassed: rtG24PlutoPrimaryPassed,
        qualifiedSecondPassed: rtG24QualifiedSecondPassed,
        passFiles: rtG24IndependentPasses.map((review) => review.file),
        claims: rtG24ReviewClaims,
        complete: rtG24IndependentReviewComplete
      }
    },
    recommendedAction: rtG24RepairStaged
      ? 'Complete Pluto primary plus one independent Angel/Alva/Viktor exact-bytes review before inclusion. Then land only through the governed batch, execute the real CLI at the exact final SHA, and produce the machine-readable repaired disposition artifact before binding RC validation.'
      : 'Treat RT-G24V-01 as certification-blocking. Do not waive as vacuous. Implement the applicability-input repair off-branch, independently review exact bytes, and include it in the governed batch or an explicitly sequenced follow-up before binding RC validation.'
  });

  const fmReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md') || '';
  const fmClosureEvidence = readFileAt(ref, 'lane-evidence/atlas/fm-r1-r8-closure-evidence-2026-12-17.md') || '';
  const fmReReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md') || '';
  const angelFmReproduction = readFileAt(ref, 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md') || '';
  const fmHardeningNotice = readFileAt(ref, 'lane-evidence/atlas/fm-v3-v4-obs1-hardening-notice-2026-12-17.md') || '';
  const fmV3Review = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md') || '';
  const fmCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md') || '';
  const fmCiRepairNotice = readFileAt(ref, 'lane-evidence/atlas/ci-fm-hardening-closure-notice-2026-12-17.md') || '';
  const fmCiClosureReview = readFileAt(ref, 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md') || '';
  const fmViktorCiAddendum = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md') || '';
  const canonicalNameReview = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-canonical-name-review-2026-12-17.md') || '';
  const fmRepairClaimsClosure = fmClosureEvidence.includes('repairs complete and control-verified') && fmClosureEvidence.includes('11/11 pass');
  const fmV1Open = fmReview.includes('VERDICT: FAIL') && fmReview.includes('FM-V1') && fmReview.includes('operator self-certification channel');
  const fmReReviewPass = fmReReview.includes('VERDICT: PASS') && fmReReview.includes('15/15 PASS');
  const fmSecondIndependentPass = angelFmReproduction.includes('15/15 PASS reproduced') && angelFmReproduction.includes('FM-C15');
  const fmPostReviewHardening = fmHardeningNotice.includes('58ebc3d9') && fmHardeningNotice.includes('19/19');
  const fmMachineryLastChange = lastCommitTimeSeconds(ref, 'lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs');
  const fmViktorReviewTime = commitTimeSeconds('b5a33287');
  const fmAngelReviewTime = commitTimeSeconds('bad1dbc4');
  const fmReviewsStale = Boolean(fmPostReviewHardening && fmMachineryLastChange && fmViktorReviewTime && fmAngelReviewTime && fmMachineryLastChange > fmViktorReviewTime && fmMachineryLastChange > fmAngelReviewTime);
  const fmCurrentViktorPass = fmV3Review.includes('VERDICT: PASS') && fmV3Review.includes('19/19 PASS') && fmV3Review.includes('FM-C16..C19');
  const fmCurrentCiDoctorPass = fmCiDoctorReview.includes('second independent PASS') && fmCiDoctorReview.includes('PASS — 19/19') && fmCiDoctorReview.includes('CI-FM-1');
  const fmCurrentHardeningResidualsOpen = fmCiDoctorReview.includes('CI-FM-1') && fmCiDoctorReview.includes('CI-FM-2') && fmCiDoctorReview.includes('CI-FM-3');
  const fmCiRepairPublished = fmCiRepairNotice.includes('29f73b09') && fmCiRepairNotice.includes('22/22') && fmCiRepairNotice.includes('CI-FM-1/2/3');
  const fmFinalCiDoctorPass = fmCiClosureReview.includes('PASS') && fmCiClosureReview.includes('22/22');
  const fmFinalViktorPass = fmViktorCiAddendum.includes('VERDICT: PASS on final landed bytes') && fmViktorCiAddendum.includes('22/22');
  const fmFinalDualPass = fmFinalCiDoctorPass && fmFinalViktorPass;
  const fmPass = /VERDICT:\s*PASS/i.test(fmReview) || fmReReviewPass || (fmClosureEvidence.includes('Independent') && fmClosureEvidence.includes('VERDICT: PASS'));
  if (fmV1Open && !fmPass) upsertFinding({
    id: 'AW-VALIDATION-FM-V1-SELF-CERT-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: fmRepairClaimsClosure ? 'freeze-member journal/producer FM repair claims closure but still lacks independent pre-landing PASS for binding use' : 'freeze-member journal/producer still leaves scans.* as an operator self-certification channel',
    owner: 'Atlas implementation; Viktor independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md',
      reproducedChain: ['operator scans.* facts accepted outside CERTIFICATION_KEYS', 'harnessProvenance copies journal.scans verbatim', 'rollup carries verbatim values', 'validator gates on scalar values without parsing harnessScanRef content'],
      observationalResiduals: ['prototype-pollution dotted-key segment guard missing', 'checkout-clean witness does not bind pin', 'mark timestamps operator-asserted'],
      positiveControlStatus: 'Viktor reproduces 11/11 controls PASS but verdict remains FAIL for FM-V1',
      atlasRepair: fmRepairClaimsClosure ? 'lane-evidence/atlas/fm-r1-r8-closure-evidence-2026-12-17.md claims FM-R1..R8 closure with 11/11 producer controls plus live smoke; independent review still required' : null,
      repairCommit: fmRepairClaimsClosure ? '2562e80e/c91c5e47 lane-evidence machinery+evidence; lane-evidence landing is freeze-allowed but not certification proof' : null
    },
    recommendedAction: fmRepairClaimsClosure ? 'Independent reviewer must reproduce the 11/11 journal/producer controls and binding-path behavior against the exact post-repair bytes before any certification reliance; keep FM output non-binding until that PASS and batch inclusion.' : 'Do not treat freeze-member producer output as binding-usable until scans.* is witness/machine-derived or validator parses and verifies harnessScanRef content; repair through the off-branch batch path with independent PASS.'
  });
  else if (fmPass) positive('validation-freeze-member-producer-independent-pass', fmReReviewPass ? (fmReviewsStale ? 'Viktor re-review PASSed the pre-hardening FM-V1/V2 repair bytes with 15/15 controls; that PASS is stale for current post-58ebc3d9 machinery' : 'Viktor re-review PASSes the FM-V1/V2 forgery-channel repair at exact landed bytes with 15/15 controls and original PoC refusals') : 'Viktor independent review records PASS for freeze-member producer/journal machinery', {
    review: fmReReviewPass ? 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md' : 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md'
  });
  if (fmSecondIndependentPass && !fmReviewsStale) positive('validation-freeze-member-producer-second-independent-pass', 'Angel independently reproduced the FM-V1/V2 closure controls 15/15 on landed bytes, completing the second non-implementer verification layer', {
    review: 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md'
  });
  if (fmCurrentViktorPass) positive('validation-freeze-member-producer-current-bytes-independent-pass', fmCiRepairPublished ? 'Viktor independently PASSed the pre-repair 19/19 post-hardening bytes; that PASS is stale for the current 22/22 CI-FM repair bytes' : 'Viktor independently PASSes the current post-hardening freeze-member producer bytes with 19/19 controls, closing FM-V3/FM-V4/OBS-1 standing observations', {
    review: 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md',
    scope: 'first independent PASS on current 19/19 machinery bytes; second independent PASS still required for batch/binding reliance',
    residual: 'journal authenticity remains procedural rather than cryptographic; witness headSha presence requirement is a cosmetic hardening observation'
  });
  if (fmReviewsStale && !fmCurrentViktorPass) upsertFinding({
    id: 'AW-VALIDATION-FM-CURRENT-BYTES-UNREVIEWED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'freeze-member producer machinery changed after both independent PASSes; current FM bytes have no independent pre-reliance review',
    owner: 'Atlas / assigned independent reviewer / CTO certification gate', refs: { integration: ref },
    evidence: {
      postReviewHardeningCommit: '58ebc3d9',
      hardeningNotice: 'lane-evidence/atlas/fm-v3-v4-obs1-hardening-notice-2026-12-17.md',
      stalePasses: ['Viktor b5a33287 reviewed pre-hardening 15/15 bytes', 'Angel bad1dbc4 reproduced pre-hardening 15/15 bytes'],
      machineryLastChangeEpoch: fmMachineryLastChange,
      viktorReviewEpoch: fmViktorReviewTime,
      angelReviewEpoch: fmAngelReviewTime,
      canonInconsistency: 'Atlas notice calls Viktor the first PASS on final bytes even though the hardening commit postdates that review; current 19/19-control bytes are not the reviewed 15/15 bytes',
      claimedNewControls: 'FM-C16..C19 cover pin-bound checkout witness, timestamp fabrication bounds, and scalar/artifact agreement'
    },
    recommendedAction: 'Treat all pre-hardening FM PASS evidence as historical. Require independent review of the exact current 19/19 machinery bytes before any certification reliance, and correct the canon claim that Viktor reviewed final bytes.'
  });
  if (fmCurrentCiDoctorPass) positive('validation-freeze-member-producer-current-bytes-second-pass', fmCiRepairPublished ? 'CI Doctor independently reproduced the pre-repair 19/19 machinery as a second PASS-with-residuals; that PASS is stale for the current 22/22 CI-FM repair bytes' : 'CI Doctor independently reproduces 19/19 journal/producer controls plus emission/containment/end-to-end suites and counts as a second non-implementer machinery PASS, while explicitly narrowing hardening closure', {
    review: 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md',
    caveat: 'PASS covers machinery logic/controls, not real-DB smoke; CI-FM-1..CI-FM-3 cheap hardening residuals remain open'
  });
  const canonicalNameBindingFailed = canonicalNameReview.includes('FAIL closure') && canonicalNameReview.includes('CI-CN-1') && canonicalNameReview.includes('CI-CN-2');
  const ciCnEndToEndReview = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-cicn-repair-verification-2026-12-17.md') || '';
  const ciCnArmanSecondVerification = readFileAt(ref, 'lane-evidence/arman/cicn-repair-second-lane-verification-2026-12-17.md') || '';
  const ciCnArmanSecondFail = ciCnArmanSecondVerification.includes('FAIL for binding reliance') && ciCnArmanSecondVerification.includes('ARMAN-CI-CN-1');
  const ciCnEndToEndFailed = ciCnEndToEndReview.includes('Verdict:** **FAIL') && ciCnEndToEndReview.includes('CI-ATLAS-CN-1') && ciCnEndToEndReview.includes('binding execution is still not viable end-to-end');
  const ciCnClosureEvidence = readFileAt(ref, 'lane-evidence/atlas/ci-cn-closure-evidence-2026-12-17.md') || '';
  const ciCnRepairPublished = ciCnClosureEvidence.includes('65caa372') && ciCnClosureEvidence.includes('CI-CN-1') && ciCnClosureEvidence.includes('CI-CN-2') && ciCnClosureEvidence.includes('CLOSED');
  const ciCnReferencePaths = ciCnRepairPublished ? Array.from(new Set(gitGrepAt(ref, '65caa372', ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnIndependentPassFiles = ciCnReferencePaths.filter((file) => {
    if (file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return text.includes('CI-CN-1') && text.includes('CI-CN-2') && /verdict[^\n]{0,120}\bPASS\b/i.test(text);
  });
  const ciCnArmanClosureEvidence = readFileAt(ref, 'lane-evidence/atlas/arman-cicn-closure-evidence-2026-12-17.md') || '';
  const ciCnEndRepairPublished = ciCnArmanClosureEvidence.includes('Repair commit `055734cc`') && ciCnArmanClosureEvidence.includes('ARMAN-CI-CN-1') && ciCnArmanClosureEvidence.includes('CLOSED');
  const ciCnEndRepairReferencePaths = ciCnEndRepairPublished ? Array.from(new Set(gitGrepAt(ref, '055734cc', ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnEndRepairReviewFiles = ciCnEndRepairReferencePaths.filter((file) => !file.startsWith('lane-evidence/atlas/') && !file.startsWith('lane-evidence/anomaly-watcher/') && !/heartbeats\.md$/.test(file));
  const ciCnEndRepairIndependentPassFiles = ciCnEndRepairReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /ARMAN-CI-CN|CI-ATLAS-CN|canonical.*db|compositional preflight/i.test(text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(text);
  });
  const ciCnEndRepairIndependentFailFilesRaw = ciCnEndRepairReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /ARMAN-CI-CN|CI-ATLAS-CN|canonical.*db|compositional preflight/i.test(text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(text);
  });
  const viktorArmanReReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md') || '';
  const ciCnEndRepairVerifiedWithConsumerResidual = viktorArmanReReview.includes('repairs are correct and verified') && viktorArmanReReview.includes('ARMAN-CN-4') && viktorArmanReReview.includes('lib/rc-g24-uat-rollup.ts');
  const ciCnEndRepairIndependentFailFiles = ciCnEndRepairIndependentFailFilesRaw.filter((file) => file !== 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md');
  const ciCnEndToEndOpen = ciCnEndToEndFailed && (!ciCnEndRepairPublished || ciCnEndRepairIndependentFailFiles.length > 0 || (!ciCnEndRepairVerifiedWithConsumerResidual && ciCnEndRepairIndependentPassFiles.length === 0));
  const ciCnEndToEndSatisfied = !ciCnEndToEndFailed || (ciCnEndRepairIndependentFailFiles.length === 0 && (ciCnEndRepairVerifiedWithConsumerResidual || (ciCnEndRepairPublished && ciCnEndRepairIndependentPassFiles.length > 0)));
  if (ciCnRepairPublished) positive('validation-canonical-name-ci-cn-repair-published', 'Atlas published CI-CN-1/2 closure bytes: shell quoting/injection controls, newline refusal, outside-repo enforcement, and single execution identity threaded through journal/producer/emission', {
    repairCommit: '65caa372',
    evidence: 'lane-evidence/atlas/ci-cn-closure-evidence-2026-12-17.md',
    implementerControls: '8/8 env-generation, 26/26 journal-producer, 12/12 emission controls; host-path and secret scans green',
    independentReview: ciCnIndependentPassFiles.length ? ciCnIndependentPassFiles : 'pending exact-bytes re-review'
  });
  if (ciCnEndRepairPublished) positive('validation-canonical-name-endrepair-implementer-closure-published', 'Atlas published implementer closure evidence for ARMAN-CI-CN-1/2/3 at 055734cc: compositional rc db validation, spelling-independent containment, canonical absolute output roots, and 11/11 rc-dbname controls', {
    repairCommit: '055734cc',
    evidence: 'lane-evidence/atlas/arman-cicn-closure-evidence-2026-12-17.md',
    implementerControls: '11/11 env-generation, 11/11 rc-dbname, 26/26 journal-producer, 13/13 emission, 8/8 containment, 5/5 fixture proof',
    decisiveRepair: 'legacy preflight arbitrary-hex weakness also closed; compositional names now require exact pin prefix and runtag derivation',
    independentReview: ciCnEndRepairIndependentFailFiles.length ? { failFiles: ciCnEndRepairIndependentFailFiles, note: 'later independent FAIL controls closure despite earlier scoped verification' } : ciCnEndRepairVerifiedWithConsumerResidual ? 'Viktor independently verified the ARMAN-CI-CN-1/2/3 repairs closed, while FAILing binding reliance only for downstream ARMAN-CN-4 rollup consumer residual' : ciCnEndRepairIndependentPassFiles.length ? { passFiles: ciCnEndRepairIndependentPassFiles } : 'pending exact-bytes independent re-verification'
  });
  if (ciCnEndRepairVerifiedWithConsumerResidual) positive('validation-canonical-name-endrepair-independent-repairs-verified', ciCnEndRepairIndependentFailFiles.length ? 'Viktor independently verified the original compositional-preflight and ordinary-spelling containment repairs, but later CI Doctor exact-bytes re-verification found a residual Windows extended-length inside-repo spelling bypass; the positive verification is therefore scoped to repaired vectors only' : 'Viktor independently verified the compositional preflight and spelling-independent containment repairs: all control suites reproduced, expanded adversarial probes refuse correctly, and the preflight/runtag identity chain is consistent', {
    review: 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md',
    residualBoundary: ciCnEndRepairIndependentFailFiles.length ? 'binding reliance remains open because containment is not spelling-independent across Windows extended-length path forms; downstream ARMAN-CN-4 is separately dual-PASS patch-level' : 'binding reliance remains blocked downstream by ARMAN-CN-4 rollup compositional-name validation, tracked separately; harness post-hard-freeze mutation governance also remains separately open',
    laterFailFiles: ciCnEndRepairIndependentFailFiles
  });

  const ciCnExtendedClosure = readFileAt(ref, 'lane-evidence/atlas/cicn-extended-length-closure-2026-12-18.md') || '';
  const ciCnExtendedRepairCommit = (ciCnExtendedClosure.match(/Repair commit `([0-9a-f]{8,40})`/) || [])[1] || null;
  const ciCnExtendedRepairPublished = Boolean(ciCnExtendedRepairCommit && ciCnExtendedClosure.includes('15/15') && ciCnExtendedClosure.includes('invariant-based fail-closed'));
  const ciCnExtendedReferencePaths = ciCnExtendedRepairCommit ? Array.from(new Set(gitGrepAt(ref, ciCnExtendedRepairCommit, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnExtendedReviewFiles = ciCnExtendedReferencePaths.filter((file) => !file.startsWith('lane-evidence/atlas/') && !file.startsWith('lane-evidence/anomaly-watcher/') && !/heartbeats\.md$/.test(file));
  const ciCnExtendedPassFiles = ciCnExtendedReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /extended-length|containment|CI-CN/i.test(text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(text);
  });
  const ciCnExtendedFailFiles = ciCnExtendedReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /extended-length|containment|CI-CN/i.test(text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(text);
  });
  if (ciCnExtendedRepairPublished) positive('validation-canonical-name-extended-containment-repair-published', 'Atlas published a class-wide CI-CN extended-length containment repair: exotic Windows extended/UNC/backslash spellings fail closed, containment compares canonical identity rather than enumerated spellings, and implementer env-generation controls expanded to 15/15', {
    repairCommit: ciCnExtendedRepairCommit,
    evidence: 'lane-evidence/atlas/cicn-extended-length-closure-2026-12-18.md',
    implementerControls: '15/15 including CN-E12 exact //?/C:/ inside-repo reproduction, CN-E13 UNC refusal, CN-E14 backslash extended-length refusal, CN-E15 legitimate-spelling regression guard',
    independentReview: ciCnExtendedPassFiles.length ? { passFiles: ciCnExtendedPassFiles } : 'pending exact-bytes independent re-verification'
  });
  if (ciCnExtendedRepairPublished && !ciCnExtendedPassFiles.length) upsertFinding({
    id: 'AW-VALIDATION-CI-CN-EXTENDED-REPAIR-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'CI-CN extended-length containment repair is implementer-published during the assembly window but lacks independent exact-bytes re-verification',
    owner: 'Viktor or CI Doctor or assigned non-implementer reviewer / Atlas / CTO certification gate', refs: { integration: ref },
    evidence: {
      repairCommit: ciCnExtendedRepairCommit,
      closureEvidence: 'lane-evidence/atlas/cicn-extended-length-closure-2026-12-18.md',
      priorFail: 'lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.md plus Viktor cycle-34 independent reproduction',
      reviewFiles: ciCnExtendedReviewFiles,
      failFiles: ciCnExtendedFailFiles,
      proceduralContext: 'repair e1ac13c3 directly mutated executable lane-evidence harness bytes after the assembly lock/window opened; batch content is separate, but binding machinery execution would use these harness bytes',
      requiredProbeScope: ['exact //?/C:/ inside-repo spelling refuses or canonicalizes then refuses', 'backslash extended-length spelling refuses', 'UNC spelling refuses', 'ordinary POSIX/drive-letter/relative legitimate forms still behave correctly', 'emitted consumer paths remain consistent for bash-to-native-Node execution']
    },
    recommendedAction: 'Do not treat binding containment as closed until a non-implementer reproduces the exact e1ac13c3 bytes across the expanded spelling domain and CTO separately adjudicates the post-hard-freeze/assembly-window harness mutation channel.'
  });
  if (ciCnExtendedRepairPublished && ciCnExtendedPassFiles.length && !ciCnExtendedFailFiles.length) positive('validation-canonical-name-extended-containment-independent-pass', 'CI-CN extended-length containment repair has independent exact-bytes PASS coverage', {
    repairCommit: ciCnExtendedRepairCommit,
    passFiles: ciCnExtendedPassFiles,
    residualGate: 'harness mutation governance and end-to-end binding/pin gates remain separate'
  });
  const armanCn4Ruling = readFileAt(ref, 'lane-evidence/cto/arman-cn4-batch-inclusion-ruling-2026-12-17.md') || '';
  const armanCn4Proposal = readFileAt(ref, 'lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-proposal-2026-12-17.md') || '';
  const armanCn4Sha = ((armanCn4Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const armanCn4Staged = Boolean(armanCn4Sha && armanCn4Proposal.includes('Evidence-only batch candidate') && armanCn4Proposal.includes('compositional-only'));
  const armanCn4ReferencePaths = armanCn4Sha ? Array.from(new Set(gitGrepAt(ref, armanCn4Sha, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const armanCn4ReviewFiles = armanCn4ReferencePaths.filter((file) => !/^lane-evidence\/(noe|anomaly-watcher|cto|swarm-bot)\//.test(file) && !/heartbeats\.md$/.test(file));
  const armanCn4ReviewFocused = (file, text) => /arman-cn4|rollup-dbname|compositional-dbname/i.test(file) || ((text.match(/ARMAN-CN-4/g) || []).length >= 3 && /rollup|database-name/i.test(text));
  const armanCn4PassFiles = armanCn4ReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return armanCn4ReviewFocused(file, text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(text);
  });
  const armanCn4FailFiles = armanCn4ReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return armanCn4ReviewFocused(file, text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(text);
  });
  if (armanCn4Staged) positive('validation-arman-cn4-compositional-rollup-repair-staged', 'Noe published the CTO-required ARMAN-CN-4 compositional-only rollup database-name repair v2: exact pin8/runtag12 equality, legacy forms fail closed, implementer 50/50 focused suite/typecheck/eslint green', {
    patch: 'lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch',
    patchSha256: armanCn4Sha,
    ctoRuling: 'lane-evidence/cto/arman-cn4-batch-inclusion-ruling-2026-12-17.md',
    firstIndependentPass: armanCn4PassFiles.length ? armanCn4PassFiles[0] : null,
    secondIndependentReview: armanCn4PassFiles.length > 1 ? armanCn4PassFiles.slice(1) : 'required'
  });
  if (armanCn4Staged && armanCn4PassFiles.length >= 2) positive('validation-arman-cn4-compositional-rollup-repair-dual-pass', 'ARMAN-CN-4 compositional-only rollup repair has Pluto first PASS plus Security second independent exact-bytes/live-fired PASS; patch-level gate is green while composed exact-tree review and final first-use validation remain open', {
    patchSha256: armanCn4Sha,
    passFiles: armanCn4PassFiles.slice(0, 2),
    securityCoverage: '50/50 focused suite plus 10/10 independent shape probes; exact compositional shape accepted, legacy/malformed forms fail closed'
  });
  if (ciCnEndRepairVerifiedWithConsumerResidual && armanCn4Staged && armanCn4PassFiles.length < 2 && !armanCn4FailFiles.length) upsertFinding({
    id: 'AW-BATCH-ARMAN-CN4-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'high', status: 'tracked-batch-candidate',
    title: 'ARMAN-CN-4 rollup compositional-name repair is binding-path-critical and has first independent PASS, but second exact-bytes PASS remains open',
    owner: 'assigned second independent reviewer / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      ctoRuling: 'lane-evidence/cto/arman-cn4-batch-inclusion-ruling-2026-12-17.md rules batch-include/binding-path-critical',
      residualReview: 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md shows unpatched rollup rejects compositional binding database names',
      patch: 'lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch',
      patchSha256: armanCn4Sha,
      firstPassFiles: armanCn4PassFiles,
      firstPassScope: 'Pluto patch-level PASS includes 50/50 baseline plus adversarial wrong-pin/wrong-runtag/legacy/malformed probes; not composed-tree or landing approval',
      assignmentState: 'second independent exact-bytes reviewer assigned; duplicate review prohibited while claim is active'
    },
    recommendedAction: 'Complete only the assigned second independent exact-bytes review. Do not land or rely on the repair until second PASS, composed exact-tree dual PASS, exact heavy validation, and final batch-byte review are complete.'
  });
  if (canonicalNameBindingFailed && (!ciCnIndependentPassFiles.length || ciCnEndToEndOpen)) upsertFinding({
    id: 'AW-VALIDATION-CANONICAL-NAME-BINDING-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: ciCnEndRepairIndependentFailFiles.length
      ? 'Atlas CI-CN end-to-end repair failed independent re-verification; canonical binding remains open'
      : ciCnEndRepairPublished && !ciCnEndRepairIndependentPassFiles.length
        ? 'Atlas CI-CN end-to-end repair claims closure after direct lane-harness mutation, but exact-bytes independent re-verification remains required before binding reliance'
        : ciCnEndToEndFailed ? 'Atlas CI-CN repair positive controls reproduce, but CI Doctor FAILed end-to-end binding viability: driver preflight rejects canonical db identity and host-independent path containment remains defective' : ciCnRepairPublished ? 'Atlas CI-CN-1/2 repair claims injection and execution-identity closure, but independent exact-bytes re-review is still required before binding reliance' : 'Atlas canonical-name/binding machinery failed independent review: generated shell injection/quoting defect plus missing end-to-end runtag identity binding',
    owner: 'Atlas / CI Doctor or independent re-reviewer / CTO certification gate', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/atlas-canonical-name-review-2026-12-17.md',
      positiveVerification: '24/24 journal/producer controls, 10/10 emission controls, 8/8 containment controls PASS on pre-repair bytes; host literals removed',
      blockingResiduals: ['CI-CN-1 generated env shell emits unescaped operator/machine paths; spaces corrupt exports and command-substitution metacharacters execute when sourced', 'CI-CN-2 UAT_RUN_ID/runtag is not bound end-to-end to freeze-journal or driver execution identity; driver step remints identity and member production cannot compare it'],
      nonblockingObservation: 'host output/storage roots were presence-checked but not validated as outside the repository on the FAILed bytes',
      repairPublication: ciCnRepairPublished ? {
        commit: '65caa372',
        evidence: 'lane-evidence/atlas/ci-cn-closure-evidence-2026-12-17.md',
        implementerClaims: ['printf %q shell quoting with byte-exact path round-trip', 'newline/CR/tab refusal using non-vacuous bash-native checks', 'inside-repository output root refusal', 'single UAT_RUN_ID threaded through journal/producer/emission with mismatch refusals', '8/8 env-generation, 26/26 journal-producer, 12/12 emission controls'],
        controlDevelopmentHonesty: 'Atlas caught and repaired a line-oriented grep newline-check vacuity through its own positive control before publication'
      } : null,
      independentReview: {
        passFiles: ciCnIndependentPassFiles,
        requiredAcceptanceShape: 'source generated env output under adversarial substitution/space/quote metacharacters with zero execution/corruption; mechanically trace one minted identity through journal, driver, producer, and db-name equality',
        complete: false
      },
      latestEndToEndVerification: ciCnEndToEndFailed ? {
        review: 'lane-evidence/ci-doctor/atlas-cicn-repair-verification-2026-12-17.md',
        verdict: 'FAIL — binding execution is still not viable end-to-end',
        positiveControlsReproduced: '8/8 env-generation, 13/13 emission, 26/26 journal/producer, 5/5 fixture proof, mandatory-journal and mismatch gates',
        blockingFindings: ['CI-ATLAS-CN-1 harness2 mutating preflight still uses old db-name regex and rejects canonical lease_purchase_os_rc_<pin8>_<runtag12> names', 'CI-ATLAS-CN-2 Windows drive-letter spelling bypasses inside-repo output-root containment', 'CI-ATLAS-CN-3 relative output roots are accepted and emitted unresolved, making evidence location cwd-dependent'],
        independentAmendment: 'lane-evidence/viktor/fm-r1-r8-review/CI-CN-END-TO-END-AMENDMENT.md amends Viktor PASS to FAIL and reproduces all three end-to-end findings live',
        secondLaneVerification: ciCnArmanSecondFail ? 'lane-evidence/arman/cicn-repair-second-lane-verification-2026-12-17.md independently reproduces the same end-to-end blocking class from a second lane: canonical lease_purchase_os_rc_<pin8>_<runtag12> db identity is rejected by mutating preflight, plus Windows/relative output-root containment remains defective' : null,
        canonOverclaim: 'earlier Angel heartbeat/PAT convergence language saying CI-CN is fully closed is stale against this exact end-to-end FAIL; PAT delta26 corrects the layering'
      } : null,
      endToEndRepair: ciCnEndRepairPublished ? {
        commit: '055734cc',
        evidence: 'lane-evidence/atlas/arman-cicn-closure-evidence-2026-12-17.md',
        implementerClaims: ['compositional validateRcDbName binds pin8 and runtag12 rather than regex shape alone', 'legacy arbitrary-hex preflight weakness closed', 'drive-letter and relative output roots canonicalize/refuse spelling-independently', '11/11 rc-dbname controls plus existing env/journal/producer/emission suites green'],
        independentPassFiles: ciCnEndRepairIndependentPassFiles,
        independentFailFiles: ciCnEndRepairIndependentFailFiles,
        latestIndependentReReview: ciCnEndRepairIndependentFailFiles.includes('lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.md') ? 'CI Doctor FAIL: Windows extended-length inside-repo spelling //?/C:/... is accepted/emitted; platform-aware canonical identity comparison or fail-closed extended/UNC handling required' : null,
        proceduralBoundary: 'repair was landed directly in lane-evidence harness and only then offered for re-verification; see AW-VALIDATION-LANE-HARNESS-POST-HARD-FREEZE-MUTATION'
      } : null,
      bindingImpact: 'canonical database/output names must not be relied on for binding until the repaired bytes are independently reprobed and the driver/preflight/host-containment chain passes end to end; even after review, binding use remains gated by batch/pin/exact-SHA heavy validation'
    },
    recommendedAction: ciCnEndRepairIndependentFailFiles.length
      ? 'Do not rely on the 055734cc end-to-end repair. Repair forward off-branch or through the governed harness/batch channel, then rerun compositional db identity, adversarial sourcing, Windows/relative containment, and real driver preflight end to end under exact-bytes independent review.'
      : ciCnEndRepairPublished && !ciCnEndRepairIndependentPassFiles.length
        ? 'Do not treat 055734cc as binding-usable yet. Independent reviewers must replay the exact bytes, including the 8/8 Arman probe set, compositional pin/runtag equality, legacy-prefix negative control, spelling-independent containment, adversarial sourcing, and real driver preflight end to end; CTO must separately close the lane-evidence executable-harness batch-boundary loophole.'
        : ciCnEndToEndFailed ? 'Repair the exact end-to-end chain before any binding reliance: update harness2/preflight to the canonical pin8+runtag12 db grammar and validate it against UAT_RC_SHA/UAT_RUN_ID, canonicalize or reject Windows drive-letter/relative machine roots, then rerun adversarial sourcing plus real driver preflight end to end. Do not treat earlier injection/mandatory-journal PASSes or heartbeat closure claims as end-to-end closure.' : ciCnRepairPublished ? 'Independent reviewer must replay exact 65caa372 lane-evidence bytes against Angel TRIGGER-6 acceptance tests: adversarial shell sourcing, metacharacter/path round-trips, newline refusal, inside-repo refusal, single-mint identity equality, and mismatch refusals. Do not treat Atlas self-verification as closure.' : 'Repair in lane-evidence machinery: shell-quote every emitted assignment or strict-validate safe characters, bind one execution identity end-to-end through journal/driver/db/output names, and add mismatch/refusal positive controls. Obtain independent exact-bytes re-review before binding reliance.'
  });
  else if (canonicalNameBindingFailed && ciCnIndependentPassFiles.length && ciCnEndToEndSatisfied) positive('validation-canonical-name-ci-cn-independent-rereview-pass', 'CI-CN repaired canonical-name/binding machinery has independent exact-bytes PASS coverage for both the original injection/binding repair and the end-to-end preflight/containment chain', {
    passFiles: ciCnIndependentPassFiles,
    endToEndPassFiles: ciCnEndRepairIndependentPassFiles,
    passScope: 'exact reviewed bytes only; later mandatory-journal/emission/harness bytes require separate exact-current-byte review',
    residualGate: 'binding use still requires governed batch landing, exact-SHA heavy validation, pin selection, and execution discipline'
  });

  const ciCnObsClosureNote = readFileAt(ref, 'lane-evidence/atlas/ci-cn-obs-closure-note-2026-12-17.md') || '';
  const ciCnObsRepairCommit = (ciCnObsClosureNote.match(/Commit `([0-9a-f]{8,40})`/) || [])[1] || null;
  const ciCnObsRepairPublished = Boolean(ciCnObsRepairCommit && ciCnObsClosureNote.includes('--journal mandatory') && ciCnObsClosureNote.includes('13/13'));
  const ciCnObsReferencePaths = ciCnObsRepairCommit ? Array.from(new Set(gitGrepAt(ref, ciCnObsRepairCommit, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnObsIndependentPassFiles = ciCnObsReferencePaths.filter((file) => {
    if (file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return /verdict[^\n]{0,120}\bPASS\b/i.test(text) && (/CI-CN|journal mandatory|--journal/i.test(text));
  });
  const ciCnObsIndependentPassLanes = [...new Set(ciCnObsIndependentPassFiles.map((file) => file.split('/')[1]).filter(Boolean))];
  const ciCnObsReviewComplete = ciCnObsIndependentPassLanes.length >= 2;
  if (ciCnObsRepairPublished) positive('validation-emission-journal-mandatory-obs-repair-published', 'Atlas closed Viktor’s CI-CN non-blocking observation by making emission --journal mandatory and proving omission refusal with zero bytes emitted', {
    repairCommit: ciCnObsRepairCommit,
    evidence: 'lane-evidence/atlas/ci-cn-obs-closure-note-2026-12-17.md',
    implementerControls: 'emission 13/13 including SE-C13 omission refusal; end-to-end fixture proof 5/5; journal-producer 26/26; env-gen 8/8',
    independentReview: ciCnObsIndependentPassFiles.length ? ciCnObsIndependentPassFiles : 'pending exact-current-byte re-verification'
  });
  if (ciCnObsRepairPublished && !ciCnObsReviewComplete && !ciCnEndToEndFailed) upsertFinding({
    id: 'AW-VALIDATION-EMISSION-JOURNAL-MANDATORY-BYTES-UNREVIEWED',
    class: 'validation-evidence', severity: ciCnObsIndependentPassLanes.length ? 'medium' : 'high', status: 'tracked-active-repair',
    title: ciCnObsIndependentPassLanes.length ? 'emission mandatory-journal repair has first independent PASS but still lacks second-lane exact-current-byte verification required by machinery doctrine' : 'emission orchestrator advanced after Viktor’s CI-CN PASS to make --journal mandatory; current binding-machinery bytes still lack independent exact-byte review',
    owner: 'Atlas / Viktor or second non-implementer reviewer / CTO certification gate', refs: { integration: ref },
    evidence: {
      repairCommit: ciCnObsRepairCommit,
      priorPassScope: 'the original Viktor CI-CN re-review PASS covers 65caa372 bytes and explicitly carries the optional---journal observation; later current-byte PASS evidence is tracked separately below',
      repairEvidence: 'lane-evidence/atlas/ci-cn-obs-closure-note-2026-12-17.md',
      implementerVerification: '13/13 emission controls incl. SE-C13 omission refusal/zero bytes emitted; 5/5 end-to-end fixture proof; 26/26 journal-producer; 8/8 env-gen',
      independentPassFiles: ciCnObsIndependentPassFiles,
      independentPassLanes: ciCnObsIndependentPassLanes,
      secondLaneRequired: 'Viktor’s own current-byte PASS states second-lane re-verification of 25576e2d emission bytes remains open per manifest doctrine; Angel’s injection verification is decisive for CI-CN-1 but does not cover the emission-orchestrator delta',
      whyItMatters: 'the change is additive hardening, but it mutates the exact emission orchestrator and fixture-proof bytes that binding evidence will execute; review must bind to current bytes rather than merely the earlier 65caa372 PASS'
    },
    recommendedAction: ciCnObsIndependentPassLanes.length ? 'Complete one additional non-implementer exact-current-byte verification of the mandatory-journal emission path: omission refuses with zero output, mismatched journal/run identity refuses, matching identity passes, and end-to-end fixture proof uses the mandatory-journal path.' : 'Run non-implementer exact-current-byte re-verification of emission/journal machinery: omission refuses with zero output, mismatched journal/run identity refuses, matching identity passes, and end-to-end fixture proof uses the mandatory-journal path. Do not treat the 65caa372 PASS as covering 25576e2d or later bytes.'
  });

  if (fmFinalDualPass) positive('validation-freeze-machinery-final-bytes-dual-pass', 'CI Doctor and Viktor independently PASS the final 22/22 freeze journal/producer bytes; CI-FM-1..3 are closed and only the documented procedural journal-authenticity limit remains', {
    ciDoctorReview: 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md',
    viktorAddendum: 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md',
    scope: 'lane-evidence freeze journal/producer final bytes only; this does not close the separately FAILed canonical-name/binding machinery, and binding use still requires governed batch/pin/heavy-validation path'
  });
  if (fmCurrentHardeningResidualsOpen && !fmFinalDualPass) upsertFinding({
    id: 'AW-VALIDATION-FM-HARDENING-RESIDUALS-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
    title: fmCiRepairPublished ? 'CI-FM hardening residuals have a 22/22 repair publication, but the new machinery bytes still lack independent verification' : 'FM-V3/FM-V4/OBS-1 hardening is only partial: missing headSha, mutable/missing createdAt, and unresolved-artifact paths bypass cheap fail-closed controls',
    owner: 'Atlas / batch machinery reviewer', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md',
      reproducedBypasses: ['missing observed.headSha reaches scan corroboration without pin-binding refusal', 'missing or mutated top-level createdAt skips lifetime/future fabrication bounds', 'missing locally resolvable harness scan artifact degrades scalar/artifact agreement to warning-only deferral'],
      reviewerPosture: 'second independent PASS for machinery with residuals; explicitly not closure approval for FM-V3/FM-V4/OBS-1 hardening claims',
      overclaimCorrected: 'Atlas notice/closure language must not record the three standing OBS items as fully closed until these repairs land and are independently reprobed',
      inherentLimitContext: 'attacks generally require malformed/fabricated journals, but these are cheap input-validation/tamper-evidence controls rather than cryptographic authenticity requirements',
      repairPublication: fmCiRepairPublished ? 'Atlas 29f73b09/f8d7c01a repair notice claims FM-C20..C22, header-bound chain genesis, mandatory createdAt/headSha, mandatory artifact corroboration, 22/22 controls, and live smoke; honestly marked as new bytes awaiting verification' : null
    },
    recommendedAction: fmCiRepairPublished ? 'Treat 29f73b09 as unreviewed repair bytes. An independent reviewer must replay 22/22 journal controls plus emission/containment/end-to-end suites and specifically probe missing headSha, missing/mutated createdAt, and missing artifact refusal before any certification reliance or closure claim.' : 'Repair in lane-evidence machinery or the governed batch as applicable: require exact observed.headSha presence/match, require and tamper-bind createdAt, and fail closed or validator-verify scalar/artifact agreement when the artifact is unavailable. Obtain independent reprobe before marking FM-V3/FM-V4/OBS-1 closed.'
  });
  if (fmCurrentViktorPass && !fmCurrentCiDoctorPass) upsertFinding({
    id: 'AW-VALIDATION-FM-CURRENT-BYTES-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'current 19/19 freeze-member producer bytes have first independent PASS but still require second independent PASS before batch/binding reliance',
    owner: 'assigned non-implementer reviewer / Atlas / batch coordinators', refs: { integration: ref },
    evidence: {
      firstCurrentBytesPass: 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md',
      currentControlCount: '19/19 including FM-C16..C19',
      preHardeningPasses: 'Viktor b5a33287 and Angel bad1dbc4 remain valid for the earlier FM-V1/V2 15/15 scope but do not count as second review of the newer hardened bytes',
      batchManifestState: 'Noe batch-manifest candidate explicitly requires second independent PASS if the newer hardened bytes are used for binding evidence',
      inherentResidual: 'journal authenticity remains procedural, not cryptographic; this is adjudicator-visible rather than cheaply eliminable'
    },
    recommendedAction: 'Claim and execute a non-implementer second PASS against the exact current 19/19 bytes under reviewer-claim canon. Treat FM output as non-binding until that review plus the governed batch/pin path completes.'
  });
  if (fmReReviewPass && !fmSecondIndependentPass) upsertFinding({
    id: 'AW-VALIDATION-FM-BATCH-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'freeze-member journal/producer has first independent PASS but batch doctrine still requires second review plus exact batch provenance',
    owner: 'assigned independent batch reviewer / Atlas / batch coordinators', refs: { integration: ref },
    evidence: {
      firstPass: 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md',
      closureScope: 'FM-V1/V2 forgery channel closed at journal, machine-witness, and producer layers; SE-R3 emission machinery separately double-PASSed',
      nonBlockingResiduals: ['journal authenticity remains procedural rather than cryptographic', 'producer does not yet cross-check artifact scalar content against journal scalars', 'FM-V3/V4/V5 checkout-pin/timestamp/server-env witness limitations remain appendix-tracked'],
      bindingUseGate: 'batch landing, heavy green, pin, and actual binding artifact emission remain required'
    },
    recommendedAction: 'Assign a non-implementer second reviewer for the exact post-repair bytes and carry Viktor non-blocking residuals in the batch appendix. Do not use FM output as binding evidence before the governed batch/pin path completes.'
  });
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
prepareTipReuse(tips);
const branchTips = scanBranchIntegrity(tips);
const migration = {
  integration: scanMigrationSurface(tips.integration, 'integration'),
  main: scanMigrationSurface(tips.main, 'main')
};
const migrationDivergence = scanMigrationDivergence(tips.integration, tips.main);
const freeze = scanFreezeWindow(tips.integration);
const financial = scanFinancialInvariants(tips.integration);
scanForbiddenPatterns(tips.integration);
scanSecurityAdjudicationState(tips.integration);
scanMergeShape(tips);
scanValidationState(tips.integration);
scanGrandfatheredArtifacts(tips.integration);
scanLaneEvidenceHarnessIntegrity(tips.integration);
scanBatchCandidateState(tips.integration);
scanBindingRcState(tips.integration);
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
fs.writeFileSync(registerPath, `${JSON.stringify(register, null, 2)}\n`);
writeMarkdownReport(register, path.join(outputDir, 'heartbeat-latest.md'));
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
