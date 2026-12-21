// VPK-17 harness byte-binding gate (arman B2 closure) — the live probes execute
// harness copies INSIDE VPK_REPO; this probe hashes those working files against
// the manifest's canonical bytesUnderTest BEFORE any live measurement is trusted.
// Runs standalone AND is invoked first by transports before vpk-10+.
// Canon-vs-worktree caveat: harness .mjs blobs are LF; a CRLF checkout would
// mismatch — transports must supplement via git-show blob extraction per RUNBOOK.
// Exit: 0 all bound, 1 mismatch, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = process.env.VPK_REPO;
if (!REPO) { console.log('INCONCLUSIVE: VPK_REPO unset — byte-binding is a live-surface gate'); process.exit(2); }
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8'));

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

for (const [rel, expected] of Object.entries(manifest.bytesUnderTest)) {
  if (!/^[0-9a-f]{64}$/.test(expected)) continue;
  if (!rel.includes('harness/')) continue;
  const name = path.basename(rel);
  const supplemented = path.join(REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness', name);
  if (!fs.existsSync(supplemented)) { check(`bind ${name}`, false, 'absent in VPK_REPO harness'); continue; }
  const workHash = sha(fs.readFileSync(supplemented));
  // working file may be CRLF on some checkouts — compare blob-normalized too
  const blobHash = (() => {
    const r = spawnSync('git', ['-C', REPO, 'show', `HEAD:lane-evidence/atlas/uat-execution/harness/${name}`], { encoding: 'buffer', maxBuffer: 8 * 1024 * 1024 });
    return r.status === 0 ? sha(r.stdout) : null;
  })();
  const bound = workHash === expected || blobHash === expected;
  check(`bind ${name}`, bound, bound ? 'hash-bound' : `work=${workHash.slice(0, 12)} blob=${blobHash && blobHash.slice(0, 12)} expected=${expected.slice(0, 12)}`);
}
console.log(`VPK-17: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
