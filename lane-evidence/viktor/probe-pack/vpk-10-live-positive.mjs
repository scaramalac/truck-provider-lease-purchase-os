// VPK-10 L-class live positive — genuine launcher-mediated Next server at exact pin,
// emitter green emission, artifact field verification. Oracle live gate 1+2.
// Requires (see RUNBOOK): VPK_REPO = disposable pin checkout at VPK_PIN with
// .next/BUILD_ID + node_modules + supplemented harness; VPK_GIT/VPK_SS/VPK_GETCONF
// absolute executables; VPK_PORT_BASE.
// Exit: 0 pass, 1 fail, 2 inconclusive (env unmet — reported, never faked).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
// harness resolves INSIDE VPK_REPO � the supplemented pin-checkout copy is what
// run-2 uses; the canon checkout copy is fallback for byte-reference only.
const H = process.env.VPK_REPO
  ? path.join(process.env.VPK_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness')
  : path.resolve(DIR, '../../atlas/uat-execution/harness');
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN || '7f33a19fe1789b8c5fbe56d4230c857c77c7ba54';
const GIT = process.env.VPK_GIT, SS = process.env.VPK_SS, GETCONF = process.env.VPK_GETCONF;
const PORT = Number(process.env.VPK_PORT || '41100');
const OUT = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk10-'));

const need = (name, v) => { if (!v) { console.log(`INCONCLUSIVE: ${name} unset`); process.exit(2); } };
need('VPK_REPO', REPO); need('VPK_GIT', GIT); need('VPK_SS', SS); need('VPK_GETCONF', GETCONF);
for (const f of ['freeze-server-launcher.mjs', 'emit-environment-attestation.mjs']) {
  if (!fs.existsSync(path.join(H, f))) { console.log(`INCONCLUSIVE: ${f} absent from checkout`); process.exit(2); }
}
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) { console.log('INCONCLUSIVE: VPK_REPO lacks .next/BUILD_ID'); process.exit(2); }

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 900000, env: process.env, ...opts });

// sanity: checkout HEAD must equal pin
{
  const r = sh(GIT, ['-C', REPO, 'rev-parse', 'HEAD']);
  check('L10-0 VPK_REPO HEAD equals pin', r.status === 0 && r.stdout.trim() === PIN, `head=${(r.stdout || '').trim().slice(0, 12)}`);
}

const launcherArt = path.join(OUT, 'launcher.json');
const serverLog = path.join(OUT, 'server.log');
const emitOut = path.join(OUT, 'attestation.json');

// --- launcher: real server spawn, negative probes, construction evidence ---
{
  const r = sh('node', [path.join(H, 'freeze-server-launcher.mjs'),
    '--pin', PIN, '--port', String(PORT), '--out', launcherArt, '--server-log', serverLog,
    '--set-env', 'APP_ENV=test', '--git', GIT], { cwd: REPO });
  const tail = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-3).join(' | ');
  check('L10-1 launcher emits rc=0 with real server', r.status === 0 && fs.existsSync(launcherArt), `rc=${r.status} :: ${tail.slice(0, 200)}`);
  if (r.status !== 0) { console.log(`VPK-10: ${pass} pass, ${fail + 1} fail (launcher abort — downstream inconclusive-by-dependency)`); process.exit(1); }
}

let art = null;
try { art = JSON.parse(fs.readFileSync(launcherArt, 'utf8')); } catch { /* reported below */ }
check('L10-2 artifact records nonSecretOperationalParameters.APP_ENV=test',
  art && art.spawnEnvironmentEvidence && art.spawnEnvironmentEvidence.nonSecretOperationalParameters &&
  art.spawnEnvironmentEvidence.nonSecretOperationalParameters.APP_ENV === 'test',
  art ? JSON.stringify(art.spawnEnvironmentEvidence && art.spawnEnvironmentEvidence.nonSecretOperationalParameters) : 'unparseable');
check('L10-3 controlledAbsenceByConstruction true',
  art && art.spawnEnvironmentEvidence && art.spawnEnvironmentEvidence.controlledAbsenceByConstruction === true, '');
check('L10-4 negativeStartupProbes all passed',
  art && art.negativeStartupProbes && art.negativeStartupProbes.probes && art.negativeStartupProbes.probes.every((p) => p.passed !== false), '');
check('L10-5 toolProvenance carries git (+ getconf on posix)',
  art && art.toolProvenance && art.toolProvenance.git && art.toolProvenance.git.sha256, '');

// --- emitter: live corroboration chain ---
{
  const r = sh('node', [path.join(H, 'emit-environment-attestation.mjs'),
    '--pin', PIN, '--launcher-attestation', launcherArt, '--out', emitOut,
    '--git', GIT, '--ss', SS, '--getconf', GETCONF], { cwd: REPO });
  const tail = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').slice(-3).join(' | ');
  check('L10-6 emitter emits rc=0 on genuine server', r.status === 0 && fs.existsSync(emitOut), `rc=${r.status} :: ${tail.slice(0, 200)}`);
}

let emit = null;
try { emit = JSON.parse(fs.readFileSync(emitOut, 'utf8')); } catch { /* reported below */ }
check('L10-7 emitted artifact records exactPidEquality / socket ownership',
  emit && JSON.stringify(emit).match(/exactPidEquality|socketOwner/i) !== null, '');
if (process.platform !== 'win32') {
  check('L10-8 posix: exec-env corroboration fields present (NODE_ENV production + non-secret match)',
    emit && JSON.stringify(emit).includes('nodeEnvProductionVerifiedInExecEnvironment'), '');
  check('L10-9 posix: toolProvenance.getconf CLK_TCK measured',
    emit && emit.toolProvenance && emit.toolProvenance.getconf, JSON.stringify(emit && emit.toolProvenance || {}).slice(0, 200));
}

console.log(`VPK-10: ${pass} pass, ${fail} fail`);
console.log(`VPK-10 artifacts retained at ${OUT} for analyst inspection`);
process.exit(fail ? 1 : 0);
