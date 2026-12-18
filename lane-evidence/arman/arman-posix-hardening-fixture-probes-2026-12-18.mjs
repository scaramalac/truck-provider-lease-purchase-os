#!/usr/bin/env node
// Fixture probes executing the exact shipped posix parsing/derivation function bytes
// extracted from the current emitter. These are parser-level accident reproductions,
// not live Linux host evidence.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const emitter = path.resolve(here, '../atlas/uat-execution/harness/emit-environment-attestation.mjs');
const srcText = fs.readFileSync(emitter, 'utf8');
function extract(startMarker, endMarker) {
  const start = srcText.indexOf(startMarker);
  const end = srcText.indexOf(endMarker, start);
  if (start === -1 || end === -1 || end <= start) throw new Error(`extraction failed for ${startMarker}`);
  return srcText.slice(start, end);
}
const socketFnSrc = extract('function posixSocketOwnerPid(', 'function posixProcessCreationMs(');
const timeFnSrc = extract('function posixProcessCreationMs(', '\nconst socketOwnerPid');
function makeSocketFn(fixtureStdout) {
  const spawnSync = () => ({ status: 0, stdout: fixtureStdout });
  const args = { ss: '/usr/sbin/ss' };
  return new Function('spawnSync', 'args', `${socketFnSrc}; return posixSocketOwnerPid;`)(spawnSync, args);
}
function makeTimeFn(files) {
  const mockFs = { readFileSync: (p) => { if (files[p] !== undefined) return files[p]; throw new Error('ENOENT'); } };
  return new Function('fs', `${timeFnSrc}; return posixProcessCreationMs;`)(mockFs);
}
const hdr = 'State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\n';
const exact4 = 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n';
const probes = [];
function probe(name, expected, actualFn) {
  let actual; let error = null;
  try { actual = actualFn(); } catch (e) { error = e.message; }
  const pass = error === null && expected(actual);
  probes.push({ name, pass, actual, error });
}
probe('baseline exact ipv4 tuple returns sole owner', (a) => a === 1234,
  () => makeSocketFn(hdr + exact4)(3110, '127.0.0.1'));
probe('same-row multiple distinct pids must refuse as ambiguous rather than select first', (a) => a === null,
  () => makeSocketFn(hdr + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20),("node",pid=1235,fd=20))\n')(3110, '127.0.0.1'));
probe('multiple exact rows with distinct pids must refuse as ambiguous rather than select first row', (a) => a === null,
  () => makeSocketFn(hdr
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n'
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1235,fd=20))\n')(3110, '127.0.0.1'));
probe('exact row with visible pid plus exact row with invisible pid must refuse as ambiguous', (a) => a === null,
  () => makeSocketFn(hdr
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n'
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:*\n')(3110, '127.0.0.1'));
probe('exact row with invisible pid plus exact row with visible pid must refuse as ambiguous', (a) => a === null,
  () => makeSocketFn(hdr
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:*\n'
    + 'LISTEN 0 511 127.0.0.1:3110 0.0.0.0:* users:(("node",pid=1234,fd=20))\n')(3110, '127.0.0.1'));
probe('unbracketed ipv6 loopback row parses exact host', (a) => a === 4321,
  () => makeSocketFn(hdr + 'LISTEN 0 511 ::1:3110 :::* users:(("node",pid=4321,fd=20))\n')(3110, '[::1]'));
const anchorStart = srcText.indexOf('const caseSensitive');
const anchorEnd = srcText.indexOf('if (!anchored)', anchorStart);
const anchorSrc = srcText.slice(anchorStart, anchorEnd);
const evalAnchor = new Function('process', 'REPO', 'liveCmdline', `${anchorSrc}; return anchored;`);
const linuxProcess = { platform: 'linux' };
const win32Process = { platform: 'win32' };
probe('posix checkout anchoring must be case-sensitive — differently-cased same-text checkout is not this checkout', (a) => a === false,
  () => evalAnchor(linuxProcess, '/home/build/rc-pin', 'node /HOME/BUILD/RC-PIN/node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3110'));
probe('posix checkout anchoring accepts the exact-case checkout path', (a) => a === true,
  () => evalAnchor(linuxProcess, '/home/build/rc-pin', 'node /home/build/rc-pin/node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3110'));
probe('win32 checkout anchoring retains platform filesystem case folding', (a) => a === true,
  () => evalAnchor(win32Process, 'C:/build/rc-pin', 'node C:/BUILD/RC-PIN/node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3110'));

const statFields = Array(18).fill('0'); statFields.push('100');
const procPidStat = `1234 (node server) S ${statFields.join(' ')}\n`;
const procStat = 'cpu 1 2 3\nbtime 1700000000\nprocs 1\n';
probe('/proc derivation baseline USER_HZ=100 math', (a) => a === 1700000000 * 1000 + 1000,
  () => makeTimeFn({ '/proc/1234/stat': procPidStat, '/proc/stat': procStat })(1234, 100));
probe('/proc derivation survives spaces and parens in comm', (a) => a === 1700000000 * 1000 + 1000,
  () => makeTimeFn({ '/proc/1234/stat': `1234 (weird ) name) S ${statFields.join(' ')}\n`, '/proc/stat': procStat })(1234, 100));
probe('/proc derivation honors measured divisor rather than hardcoded units', (a) => a === 1700000000 * 1000 + 2000,
  () => makeTimeFn({ '/proc/1234/stat': procPidStat, '/proc/stat': procStat })(1234, 50));
probe('/proc derivation refuses missing pid', (a) => a === null,
  () => makeTimeFn({ '/proc/stat': procStat })(9999, 100));

const result = {
  artifactType: 'arman-posix-hardening-fixture-probe-result',
  generatedAt: new Date().toISOString(),
  emitterPath: 'lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs',
  total: probes.length,
  passed: probes.filter((p) => p.pass).length,
  failed: probes.filter((p) => !p.pass).length,
  probes
};
console.log(JSON.stringify(result, null, 1));
if (result.failed !== 0) process.exit(1);
