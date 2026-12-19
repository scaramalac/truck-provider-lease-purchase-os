// VPK-19 control-floor byte-bound execution — pack revision v4.1
// (CTO vpk-v4-scope-adjudication + V18-R1/D-C durability requirement).
// Supersedes vpk-18 for certification reliance; vpk-18/vpk-07 retained for
// continuity. v4.1 deltas vs vpk-18:
//  1. DURABILITY STRUCTURAL: REFUSE-inconclusive when VPK_ARTIFACT_DIR is unset —
//     decisive artifacts can never be ephemeral-only (D-C/R4 recurrence).
//  2. FULL control-chain artifact persistence: after suites complete, every
//     control scratch dir created during this execution (env-att-ctrl-*,
//     launcher-ctrl-*, fm-controls-*) is harvested into VPK_ARTIFACT_DIR —
//     launcher attestations, emitted attestations, server logs included.
// Defects closed vs vpk-07:
//  1. BYTE-BINDING: resolves the control harness INSIDE VPK_REPO — the copies
//     vpk-17 machine-binds — never the canon working tree. vpk-07's
//     `path.resolve(DIR, '../../atlas/...')` executed unbound canon bytes in a
//     dirty context (the contamination vector).
//  2. CONTAMINATED-POSITIVE GUARD: machine-records the execution-root
//     loadable-dotenv inventory BEFORE executing and refuses to report green
//     in a contaminated root — a positive control that can only pass in a
//     contaminated environment manufactures green.
//  3. SCRUBBED SPAWN ENV: control suites run under a minimal explicit env —
//     no uncontrolled ambient variables reach control/launcher/emitter
//     invocations (termination-test uncontrolled-environment class).
//  4. TARGET-CORRECTNESS: refuse-by-default VPK_PIN + machine-verified
//     VPK_REPO HEAD === pin before any suite executes.
// Exit: 0 all suites at/above floor in verified-clean root; 1 below floor or
// contaminated root; 2 inconclusive (env unmet — reported, never faked).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = process.env.VPK_REPO;
const PIN = process.env.VPK_PIN;
const GIT = process.env.VPK_GIT;

const refuse = (msg) => { console.log(`REFUSE: ${msg}`); process.exit(2); };
if (!PIN || !/^[0-9a-f]{40}$/.test(PIN)) refuse('VPK_PIN unset or not a 40-hex pin — v4 probes carry no pin default (CTO T3)');
if (!REPO) refuse('VPK_REPO unset — control floor must execute byte-bound copies inside the pin checkout');
if (!GIT) refuse('VPK_GIT unset — explicit git executable required for HEAD verification');
const ART = process.env.VPK_ARTIFACT_DIR;
if (!ART) refuse('VPK_ARTIFACT_DIR unset — v4.1 durability is structural, not opt-in (V18-R1/D-C)');
fs.mkdirSync(ART, { recursive: true });

const H = path.join(REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
const SUITES = [
  { file: 'positive-controls-journal-producer.mjs', floor: 46, name: 'journal/producer' },
  { file: 'positive-controls-server-launcher.mjs', floor: 8, name: 'launcher' },
  { file: 'positive-controls-env-attestation.mjs', floor: 32, name: 'emitter' },
];
for (const s of SUITES) {
  if (!fs.existsSync(path.join(H, s.file))) refuse(`${s.file} absent from VPK_REPO harness — supplementation incomplete`);
}
if (!fs.existsSync(path.join(REPO, '.next', 'BUILD_ID'))) refuse('VPK_REPO lacks .next/BUILD_ID');

// target-correctness atom: machine-verify checkout HEAD === VPK_PIN
{
  const r = spawnSync(GIT, ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
  const head = (r.stdout || '').trim();
  console.log(`VPK-19-0 VPK_REPO HEAD = ${head}`);
  if (r.status !== 0 || head !== PIN) { console.log(`FAIL VPK-19-0 HEAD ${head.slice(0, 12)} != VPK_PIN ${PIN.slice(0, 12)}`); process.exit(1); }
  console.log('PASS VPK-19-0 VPK_REPO HEAD equals VPK_PIN');
}

// ---- execution-root loadable-dotenv inventory (CONTAMINATED-POSITIVE guard) ----
// Same union set the launcher enumerates: every mode's loadable dotenv names.
const DOTENV_LOADABLE = ['.env', '.env.local', '.env.production', '.env.production.local',
  '.env.development', '.env.development.local', '.env.test', '.env.test.local'];
const inventory = {};
let contaminated = false;
for (const f of DOTENV_LOADABLE) {
  const p = path.join(REPO, f);
  if (fs.existsSync(p)) {
    const buf = fs.readFileSync(p);
    inventory[f] = { present: true, sizeBytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') };
    contaminated = true;
  } else {
    inventory[f] = { present: false };
  }
}
console.log('VPK-19-1 execution-root dotenv inventory: ' + JSON.stringify(inventory));
if (contaminated) {
  console.log('FAIL VPK-19-1 CONTAMINATED ROOT — loadable dotenv residue present; control floor cannot certify green in this environment (CONTAMINATED-POSITIVE class). Suites NOT executed.');
  process.exit(1);
}
console.log('PASS VPK-19-1 execution root verified clean — zero loadable dotenv residue');

// ---- scrubbed spawn env: minimal explicit base + declared transport vars only ----
const suiteEnv = {};
for (const key of ['PATH', 'HOME', 'TMPDIR', 'TEMP', 'TMP', 'LANG', 'LC_ALL', 'LC_CTYPE',
  'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'USERPROFILE', 'COMSPEC', 'SYSTEMDRIVE']) {
  if (process.env[key]) suiteEnv[key] = process.env[key];
}
if (process.env.VPK_ARTIFACT_DIR) suiteEnv.VPK_ARTIFACT_DIR = process.env.VPK_ARTIFACT_DIR;

// snapshot pre-existing control scratch dirs so only THIS execution's artifacts publish
const tmpRoot = os.tmpdir();
const PREFIXES = ['env-att-ctrl-', 'launcher-ctrl-', 'fm-controls-'];
const preExisting = new Set();
for (const p of PREFIXES) {
  try { for (const d of fs.readdirSync(tmpRoot)) if (d.startsWith(p)) preExisting.add(d); } catch { /* tmp unreadable */ }
}

let fail = 0;
for (const s of SUITES) {
  const abs = path.join(H, s.file);
  const fileHash = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
  console.log(`VPK-19 suite-byte ${s.name}: sha256=${fileHash.slice(0, 16)}…`);
  const r = spawnSync('node', [abs], { encoding: 'utf8', timeout: 600000, env: suiteEnv });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  const m = out.match(/(\d+)\/(\d+) controls pass/);
  const line = out.trim().split('\n').filter((l) => /controls pass|FAIL/.test(l)).slice(-3).join(' | ');
  if (r.status === 0 && m && Number(m[1]) >= s.floor) {
    console.log(`PASS ${s.name}: ${m[0]} (floor ${s.floor})`);
  } else {
    console.log(`FAIL ${s.name}: rc=${r.status} ${m ? m[0] : 'no summary'} floor=${s.floor} :: ${line.slice(0, 300)}`);
    fail++;
  }
}
// ---- harvest this execution's control-chain artifacts into ART ----
// V41-O3 repair: typed expectations, not a bare count — the durability
// requirement exists for server logs and attestation artifacts specifically.
let harvested = 0, harvestFailures = 0;
const harvestedNames = [];
const copyTree = (srcDir, destPrefix, depth) => {
  for (const f of fs.readdirSync(srcDir)) {
    const fp = path.join(srcDir, f);
    const st = fs.statSync(fp);
    if (st.isDirectory() && depth > 0) { copyTree(fp, destPrefix, depth - 1); continue; }
    if (!st.isFile()) continue;
    const dest = path.join(ART, `${destPrefix}-${f}`);
    try {
      fs.copyFileSync(fp, dest, fs.constants.COPYFILE_EXCL);
      harvested++; harvestedNames.push(f);
    } catch (e) { harvestFailures++; console.log(`WARN harvest ${fp}: ${e.message}`); }
  }
};
for (const p of PREFIXES) {
  let dirs = [];
  try { dirs = fs.readdirSync(tmpRoot).filter((d) => d.startsWith(p) && !preExisting.has(d)); } catch { /* ignore */ }
  for (const d of dirs) {
    try { copyTree(path.join(tmpRoot, d), `vpk19-${d}`, 3); }
    catch (e) { harvestFailures++; console.log(`WARN harvest ${d}: ${e.message}`); }
  }
}
console.log(`VPK-19 artifact harvest: ${harvested} files -> ${ART} (${harvestFailures} dir failures)`);
const nLogs = harvestedNames.filter((f) => /\.log$/i.test(f)).length;
const nLauncherAtt = harvestedNames.filter((f) => /launcher[^/\\]*\.json$/i.test(f)).length;
const nOtherJson = harvestedNames.filter((f) => /\.json$/i.test(f) && !/launcher[^/\\]*\.json$/i.test(f)).length;
console.log(`VPK-19 harvest classes: serverLogs=${nLogs} launcherAttestations=${nLauncherAtt} emittedJson=${nOtherJson}`);
const durOk = nLogs >= 1 && nLauncherAtt >= 1 && nOtherJson >= 1;
console.log(`${durOk ? 'PASS' : 'FAIL'} VPK-19-2 typed durability floor — server log + launcher attestation + emitted artifact harvested :: logs=${nLogs} launcherAtt=${nLauncherAtt} otherJson=${nOtherJson} harvested=${harvested}`);
if (!durOk) fail++;

console.log(`VPK-19: ${SUITES.length - fail}/${SUITES.length} suites green (byte-bound, clean-root-verified, durable)`);
process.exit(fail ? 1 : 0);
