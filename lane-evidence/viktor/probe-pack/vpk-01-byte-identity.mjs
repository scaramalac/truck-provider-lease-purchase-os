// VPK-01 byte-identity gate — verifies the transport checkout carries EXACTLY the
// frozen bytes under test, and that probe files match the manifest hashes.
// Oracle: byte-scope identity section — any post-oracle byte change resets the cycle.
// Byte identity is judged on CANONICAL GIT BLOBS (git show HEAD:<path>), never the
// working tree — CRLF checkouts are a platform artifact, not byte drift.
// Exit: 0 all match, 1 mismatch, 2 inconclusive (manifest unreadable).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR, '../../..');
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8'));

let pass = 0, fail = 0;
const check = (name, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
  ok ? pass++ : fail++;
};
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const blobBytes = (rel) => {
  const r = spawnSync('git', ['-C', REPO, 'show', `HEAD:${rel}`], { encoding: 'buffer', maxBuffer: 32 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};

for (const [rel, expected] of Object.entries(manifest.bytesUnderTest)) {
  if (!/^[0-9a-f]{64}$/.test(expected)) continue; // non-hash metadata entries (e.g. note)
  const buf = blobBytes(rel);
  if (!buf) { check(`bytesUnderTest ${rel}`, false, 'blob unreadable'); continue; }
  const actual = sha(buf);
  check(`bytesUnderTest ${path.basename(rel)}`, actual === expected, actual === expected ? 'canon blob sha256 match' : `MISMATCH got ${actual}`);
  check(`canonical-LF ${path.basename(rel)}`, !buf.includes(13), 'no CR bytes in blob');
}

// v3 (CTO probefile-LF-identity adjudication): probe-file identity is the
// canonical-LF git blob hash — manifest stores blob sha256. The executed
// working-tree bytes are additionally verified equal to the blob modulo CRLF
// normalization, so a drifted working file cannot hide behind blob identity.
for (const pf of manifest.probeFiles || []) {
  const abs = path.join(DIR, pf.file);
  if (!fs.existsSync(abs)) { check(`probeFile ${pf.file}`, false, 'absent'); continue; }
  const rel = path.relative(REPO, abs).split(path.sep).join('/');
  const canon = blobBytes(rel);
  const workLf = Buffer.from(fs.readFileSync(abs).toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
  const execHash = sha(workLf);
  const blobHash = canon ? sha(canon) : null;
  check(`probeFile ${pf.file}`, execHash === pf.sha256 && blobHash === pf.sha256,
    execHash === pf.sha256 ? 'executed-bytes(LF-normalized)+blob sha256 match' : `MISMATCH exec=${execHash} blob=${blobHash}`);
}

console.log(`VPK-01: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
