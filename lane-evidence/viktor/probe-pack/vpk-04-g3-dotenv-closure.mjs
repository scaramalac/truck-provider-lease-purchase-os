// VPK-04 G3 negatives — framework dotenv/NODE_ENV closure (WIT-R5/FB-F1).
// Executes SHIPPED freeze-server-launcher.mjs bytes. Arg-validation refusals are
// host-independent; live .env.test gate refusal is L-class (vpk-11).
// Oracle G3: operator NODE_ENV cannot make mode-specific dotenv residue escape;
// production constructed deterministically; union enumeration covers all modes.
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(DIR, '../../atlas/uat-execution/harness/freeze-server-launcher.mjs');
if (!fs.existsSync(SRC)) { console.log('INCONCLUSIVE: harness source not in checkout'); process.exit(2); }
const TMP = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'vpk04-'));
let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
// FIXTURE-ONLY pin-shaped constant (padded-invalid, never a real commit): exercises --pin plumbing on refusal paths that never reach pin verification — NOT a measurement target (CTO T1/T3).
const PIN = '7f33a19f' + '0'.repeat(32);

const runLauncher = (extraArgs = [], env = {}) =>
  sh('node', [SRC, '--pin', PIN, '--port', '45991', '--out', path.join(TMP, `out-${Math.random().toString(36).slice(2)}.json`),
    '--server-log', path.join(TMP, 'srv.log'), '--git', 'git', ...extraArgs], { env: { ...process.env, ...env } });

// --- NODE_ENV override is construction-impossible for EVERY value ---
for (const mode of ['test', 'development', 'production']) {
  const r = runLauncher(['--set-env', `NODE_ENV=${mode}`]);
  check(`G3-${mode} --set-env NODE_ENV=${mode} refused at validation`, r.status === 2 && /NODE_ENV refused/.test(r.stderr || ''), `rc=${r.status}`);
}

// --- lowercase/mixed-case variants cannot smuggle the key (exact-key validation) ---
for (const key of ['node_env', 'Node_Env']) {
  const r = runLauncher(['--set-env', `${key}=test`]);
  // key regex allows it; CONTROLLED_KEYS doesn't include it; NODE_ENV check is exact 'NODE_ENV'
  // — record outcome honestly: on posix env keys are case-sensitive so node_env is a DIFFERENT
  // key and legitimately settable; the dotenv gate is what must still hold (union set, L-class).
  console.log(`INFO ${key} --set-env accepted rc=${r.status} (case-variant is a distinct key on posix; union dotenv gate is the compensating control — see vpk-11)`);
}

// --- static: union dotenv enumeration covers every mode's loadable set ---
{
  const src = fs.readFileSync(SRC, 'utf8');
  const m = src.match(/DOTENV_LOADABLE\s*=\s*\[([^\]]+)\]/);
  const set = m ? m[1] : '';
  for (const f of ['.env', '.env.local', '.env.production', '.env.production.local', '.env.development', '.env.development.local', '.env.test', '.env.test.local']) {
    check(`G3-union set contains ${f}`, set.includes(`'${f}'`), '');
  }
  check('G3-.env.example NOT in loadable set (non-loadable example must not false-positive)', !set.includes('.env.example'), '');
}

// --- static: production NODE_ENV constructed explicitly in spawnEnv ---
{
  const src = fs.readFileSync(SRC, 'utf8');
  check('G3-NODE_ENV=production constructed in spawnEnv', /spawnEnv\.NODE_ENV\s*=\s*'production'/.test(src), '');
}

// --- static: dual enumeration (early precondition AND immediate pre-spawn) ---
{
  const src = fs.readFileSync(SRC, 'utf8');
  const count = (src.match(/enumerateDotenvResidue\(\)/g) || []).length;
  check('G3-dotenv enumerated at least twice (early + pre-spawn)', count >= 3, `occurrences=${count}`);
}

console.log(`VPK-04: ${pass} pass, ${fail} fail`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
