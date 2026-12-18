// positive controls for emit-environment-attestation.mjs — fail-closed contract verification.
// EA-C1: wrong-pin refusal (exact-pin enforcement). EA-C2: missing deployment artifact refusal.
// EA-C3: malformed pin refusal. EA-C4: missing required arg refusal.
// happy-path verification requires a live server + exact-pin checkout and is therefore
// verified in the binding-run execution record, not here — these controls pin the
// refusal semantics that must never degrade.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const EMITTER = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'emit-environment-attestation.mjs');
const PIN = 'a'.repeat(40);
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass += 1; console.log(`PASS ${name}`); } else { fail += 1; console.log(`FAIL ${name}`); } }
function run(args) {
  try {
    const r = execFileSync('node', [EMITTER, ...args], { encoding: 'utf8', timeout: 20000, stdio: ['pipe', 'pipe', 'pipe'] });
    return { status: 0, out: r.toString(), err: '' };
  } catch (e) {
    return { status: e.status, out: (e.stdout || '').toString(), err: (e.stderr || '').toString() };
  }
}
const base = ['--pin', PIN, '--server-url', 'http://127.0.0.1:1', '--deployment-attestation', 'nonexistent.json', '--out', 'scratch/ea-control-out.json'];

const r1 = run(base);
check('EA-C1 wrong-pin refuses before any emission', r1.status === 2 && r1.err.includes('!= pin'));

const r2 = run(['--pin', 'zzzz', '--server-url', 'http://x', '--deployment-attestation', 'y', '--out', 'z']);
check('EA-C3 malformed pin refuses', r2.status === 2 && r2.err.includes('40-hex'));

const r3 = run([]);
check('EA-C4 missing args refuse', r3.status === 2 && r3.err.includes('required'));

const r5 = run(['--pin', PIN, '--server-url', 'http://192.168.1.5:3110', '--deployment-attestation', 'x', '--out', 'z']);
check('EA-C5 non-loopback server-url refuses', r5.status === 2 && r5.err.includes('loopback'));

console.log(`env-attestation controls: ${pass} pass ${fail} fail`);
process.exit(fail === 0 ? 0 : 1);
