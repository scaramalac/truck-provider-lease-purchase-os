// VPK-06 G5 static semantics — posix process-identity evidence honesty (PC-R1..R4)
// plus factual reporting of residual uncontrolled-env invocations (FB-F3 class).
// Static source assertions against SHIPPED emitter bytes; live corroboration is L-class.
// Exit: 0 all pass, 1 any fail, 2 inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const H = path.resolve(DIR, '../../atlas/uat-execution/harness');
const EMITTER = path.join(H, 'emit-environment-attestation.mjs');
const LAUNCHER = path.join(H, 'freeze-server-launcher.mjs');
const JOURNAL = path.join(H, 'freeze-journal.mjs');
for (const f of [EMITTER, LAUNCHER, JOURNAL]) if (!fs.existsSync(f)) { console.log(`INCONCLUSIVE: ${f} absent`); process.exit(2); }

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };
const info = (name, detail) => console.log(`INFO ${name} — ${detail}`);

const emitter = fs.readFileSync(EMITTER, 'utf8');
const launcher = fs.readFileSync(LAUNCHER, 'utf8');
const journal = fs.readFileSync(JOURNAL, 'utf8');

// --- PC-R1: exec-time semantics honestly labeled, never live-runtime ---
check('G5-1 emitter labels /proc/environ as exec-time INITIAL environment',
  /INITIAL exec-time environment|exec-time environment/.test(emitter) && /never claims otherwise|post-exec mutation is not reflected/.test(emitter), '');
check('G5-2 no liveRuntime overclaim strings in emitter',
  !/controlledKeysAbsentInLiveProcess|liveRuntimeEnvironment|live-process environ/i.test(emitter), '');

// --- PC-R3: canonicalized path comparisons ---
check('G5-3 exe comparison canonicalizes both sides (realpathSync)',
  /realpathSync\(exeTarget\)/.test(emitter) && /realpathSync\(expectedNode\)/.test(emitter), '');
check('G5-4 cwd comparison canonicalized', /realpathSync/.test(emitter) && /cwd/i.test(emitter), '');
check('G5-5 deleted-exe refused', /\(deleted\)/.test(emitter), '');

// --- PC-R4: cwd mutability honestly disclosed ---
check('G5-6 cwd mutability disclosed in artifact', /cwdIsMutableCurrentState|mutable/i.test(emitter), '');

// --- WIT-R5 emitter-side: exec-time NODE_ENV=production verified + non-secret exact match ---
check('G5-7 emitter verifies exec-time NODE_ENV=production', /envPairs\.NODE_ENV !== 'production'/.test(emitter), '');
check('G5-8 emitter exact-matches non-secret operational values', /nonSecretValueMismatches/.test(emitter), '');

// --- measurement environments constructed, not inherited (PC-R2/WIT-R1) ---
for (const [name, src] of [['emitter', emitter], ['launcher', launcher], ['journal', journal]]) {
  check(`G5-9 ${name} constructs whitelist measurement env`, /GIT_CONFIG_NOSYSTEM/.test(src) && /LC_ALL/.test(src), '');
}

// --- uncontrolled-environment invocation census (FB-F3 class, factual) ---
// count spawnSync/execFileSync calls lacking an env: option in each harness file.
// this is REPORTED, not judged — platform scope is an analyst/CTO decision.
for (const [name, file] of [['emitter', EMITTER], ['launcher', LAUNCHER], ['journal', JOURNAL]]) {
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split('\n');
  const bare = [];
  lines.forEach((l, i) => {
    if (!/spawnSync\(|execFileSync\(|execSync\(/.test(l) || /^\s*\/\//.test(l)) return;
    // env may appear on following lines inside the options object — scan ahead 8 lines
    const window = lines.slice(i, i + 9).join('\n');
    if (!/env:/.test(window)) bare.push(i + 1);
  });
  info(`${name} spawn sites without inline env`, bare.length ? `lines ${bare.join(',')} (multi-line calls may carry env on following lines — analyst verifies)` : 'none on single-line scan');
}

console.log(`VPK-06: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
