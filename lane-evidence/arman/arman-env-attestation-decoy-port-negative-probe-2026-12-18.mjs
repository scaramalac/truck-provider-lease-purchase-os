#!/usr/bin/env node
// Adversarial decoy-port negative probe for the repaired environment-attestation emitter.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const laneDir = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
const emitter = path.join(laneDir, 'emit-environment-attestation-final.mjs');
const repo = 'C:/Users/scara/lane-work/rc-binding-repo';
const out = path.join(laneDir, 'arman-candidate-env-attestation-decoy-port-negative-2026-12-18.json');
const resultPath = path.join(laneDir, 'arman-env-attestation-decoy-port-negative-result-2026-12-18.json');
const nextPath = 'C:/Users/scara/lane-work/rc-binding-repo/node_modules/next/dist/bin/next';

fs.rmSync(out, { force: true });
const decoy = spawn(process.execPath, [
  '-e',
  'setInterval(()=>{},1000)',
  nextPath,
  'start',
  '-p',
  '3110',
  '-H',
  '127.0.0.1'
], { stdio: 'ignore' });
await new Promise((resolve) => setTimeout(resolve, 750));
try {
  const run = spawnSync(process.execPath, [
    emitter,
    '--repo', repo,
    '--pin', '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810',
    '--server-pid', String(decoy.pid),
    '--base-url', 'http://127.0.0.1:3110',
    '--git', 'C:/Program Files/Git/cmd/git.exe',
    '--powershell', 'C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',
    '--out', out
  ], { encoding: 'utf8', timeout: 30000 });
  const result = {
    artifactType: 'arman-env-attestation-decoy-port-negative-probe',
    generatedAt: new Date().toISOString(),
    decoyPid: decoy.pid,
    decoyCommandShape: '"node" -e setInterval(...) <pinned-repo>/node_modules/next/dist/bin/next start -p 3110 -H 127.0.0.1',
    emitterExit: run.status,
    stderr: run.stderr.trim(),
    outputExists: fs.existsSync(out),
    ownershipRefusalObserved: run.status !== 0 && run.stderr.includes('does not own a loopback listener') && !fs.existsSync(out)
  };
  fs.writeFileSync(resultPath, `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify({ resultPath, ownershipRefusalObserved: result.ownershipRefusalObserved, emitterExit: run.status }, null, 2));
  process.exitCode = result.ownershipRefusalObserved ? 0 : 1;
} finally {
  try { decoy.kill('SIGTERM'); } catch {}
}
