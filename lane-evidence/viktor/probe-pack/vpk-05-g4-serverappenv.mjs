// VPK-05 G4 negatives — serverAppEnv binding (SAE-1/FB-F2).
// Executes SHIPPED freeze-journal.mjs witness kind server-app-env against
// self-constructed launcher attestations and hostile shell environments.
// Oracle G4: certification serverAppEnv derives from launcher-constructed server
// env or measured server env; witness-shell APP_ENV never sufficient; no-server
// invocation cannot produce a certification machine witness.
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(DIR, '../../atlas/uat-execution/harness/freeze-journal.mjs');
if (!fs.existsSync(SRC)) { console.log('INCONCLUSIVE: harness source not in checkout'); process.exit(2); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vpk05-'));
let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
// FIXTURE-ONLY pin-shaped constant (padded-invalid, never a real commit): exercises --pin plumbing on refusal paths that never reach pin verification — NOT a measurement target (CTO T1/T3).
const PIN = '7f33a19f' + '0'.repeat(32);

const newJournal = (name, pin = PIN) => {
  const jp = path.join(TMP, `${name}.json`);
  const r = sh('node', [SRC, 'init', '--file', jp, '--pin', pin, '--db', 'vpk', '--run-id', '12345678-1234-1234-1234-123456789abc']);
  if (r.status !== 0) throw new Error('init failed: ' + r.stderr);
  return jp;
};
const witness = (jp, attPath, env = {}) =>
  sh('node', [SRC, 'witness', '--file', jp, '--kind', 'server-app-env', ...(attPath ? ['--launcher-attestation', attPath] : [])], { env: { ...process.env, ...env } });
const recorded = (jp) => {
  const j = JSON.parse(fs.readFileSync(jp, 'utf8'));
  const e = (j.entries || []).filter((x) => x.key === 'serverAppEnv').pop();
  return e ? e.value : undefined;
};
const writeArtifact = (name, obj) => { const p = path.join(TMP, name); fs.writeFileSync(p, JSON.stringify(obj)); return p; };
const goodArtifact = (appEnv = 'test', commitSha = PIN) => writeArtifact(`art-${Math.random().toString(36).slice(2)}.json`, {
  artifactType: 'server-launcher-attestation', commitSha,
  spawnEnvironmentEvidence: { nonSecretOperationalParameters: { APP_ENV: appEnv, allowlistRationale: 'probe' } }
});

// --- no attestation: refuses even with hostile shell APP_ENV set ---
{
  const jp = newJournal('noatt');
  const r = witness(jp, null, { APP_ENV: 'production' });
  check('G4-1 server-app-env refuses without --launcher-attestation', r.status === 2 && /requires --launcher-attestation/.test(r.stderr || ''), `rc=${r.status}`);
  check('G4-1b no machine fact recorded on refusal', recorded(jp) === undefined, `value=${recorded(jp)}`);
}

// --- wrong-class artifact refuses ---
{
  const jp = newJournal('wrongclass');
  const bad = writeArtifact('bad.json', { artifactType: 'not-a-launcher', commitSha: PIN });
  const r = witness(jp, bad, { APP_ENV: 'test' });
  check('G4-2 wrong-class artifact refuses', r.status === 2 && /wrong-class/.test(r.stderr || ''), `rc=${r.status}`);
}

// --- pin-mismatched artifact refuses ---
{
  const jp = newJournal('pinmis');
  const foreign = 'f'.repeat(40);
  const art = goodArtifact('test', foreign);
  const r = witness(jp, art);
  check('G4-3 pin-mismatched launcher artifact refuses', r.status === 2 && /!= journal pin/.test(r.stderr || ''), `rc=${r.status}`);
}

// --- artifact missing nsp.APP_ENV refuses (no shell fallback) ---
{
  const jp = newJournal('noapp');
  const art = writeArtifact('art-noapp.json', { artifactType: 'server-launcher-attestation', commitSha: PIN, spawnEnvironmentEvidence: { nonSecretOperationalParameters: { allowlistRationale: 'x' } } });
  const r = witness(jp, art, { APP_ENV: 'production' });
  check('G4-4 artifact without APP_ENV record refuses rather than shell fallback', r.status === 2 && /APP_ENV record|non-secret APP_ENV/.test(r.stderr || ''), `rc=${r.status} err=${(r.stderr || '').slice(0, 100)}`);
}

// --- hostile shell + valid artifact: witness records LAUNCHER value, not shell ---
{
  const jp = newJournal('hostile');
  const art = goodArtifact('test');
  const r = witness(jp, art, { APP_ENV: 'production' }); // arman's exact false-pass shape
  const v = recorded(jp);
  check('G4-5 hostile shell APP_ENV=production cannot override launcher-measured test', r.status === 0 && v === 'test', `value=${v} rc=${r.status}`);
}

// --- APP_ENV absent from spawn env records honest absent marker ---
{
  const jp = newJournal('absent');
  const art = goodArtifact(null);
  const r = witness(jp, art);
  const v = recorded(jp);
  check('G4-6 absent APP_ENV records absent-from-spawn-env honestly', r.status === 0 && v === 'absent-from-spawn-env', `value=${v}`);
}

console.log(`VPK-05: ${pass} pass, ${fail} fail`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
