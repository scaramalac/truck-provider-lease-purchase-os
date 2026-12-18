#!/usr/bin/env node
// ARMAN positive controls for emit-environment-attestation.mjs.
// Pure contract/negative-path controls only; no binding server interaction.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CONTROLLED_KEYS,
  matchingLoopbackListeners,
  parseArgs,
  validateLoopbackBaseUrl,
  validateServerCommandLine,
  validateNegativeProbeOutput,
  validateRequestAttestation
} from './emit-environment-attestation.mjs';

const EMITTER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'emit-environment-attestation.mjs');

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function assertThrows(fn, fragment, message) {
  let text = '';
  try {
    fn();
  } catch (error) {
    text = error.message;
  }
  assert(text.includes(fragment), `${message}; expected error containing '${fragment}', got '${text}'`);
}

function windowsNextCommand({ port = '3110', host = '127.0.0.1' } = {}) {
  const nextPath = ['C:', 'Users', 'scara', 'lane-work', 'rc-binding-repo', 'node_modules', '.bin', '..', 'next', 'dist', 'bin', 'next'].join('\\');
  return `"node"   "${nextPath}" start -p ${port} -H ${host}`;
}

function validNegativeOutput() {
  const probes = [];
  for (const key of CONTROLLED_KEYS) {
    for (const valueKind of ['nonempty', 'empty']) {
      probes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false, exitedBeforeProbeStop: true });
    }
  }
  return JSON.stringify({ ok: true, probes }, null, 2);
}

function validRequestAttestation() {
  const presence = Object.fromEntries(CONTROLLED_KEYS.map((key) => [key, false]));
  return {
    artifactType: 'request-server-environment-attestation',
    schemaVersion: 1,
    generatedAt: '2026-12-18T09:00:00.000Z',
    commitSha: '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810',
    buildId: 'build-fixture',
    server: {
      pid: 29848,
      baseUrl: 'http://127.0.0.1:62177',
      readiness: { path: '/login', observed: true, status: 200 }
    },
    controlledCredentialEvidence: {
      parentEnvironmentPresence: { ...presence },
      spawnEnvironmentPresence: { ...presence },
      procEnvironmentPresence: { DATABASE_URL_SYSTEM: null, MIGRATION_DATABASE_URL: null },
      procEnvironmentReadbackAvailable: false,
      absenceProofPath: 'spawn-env-construction-plus-readiness-guard',
      nonemptyControlledValueLeakInOutput: false,
      failClosedEvidenceInOutput: false,
      nextDotenvFileEvidence: {
        '.env': {
          exists: true,
          controlledKeyPresence: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false }
        }
      }
    },
    sourceEvidenceSha256: {
      instrumentation: 'a'.repeat(64),
      requestServerEnvironmentGuard: 'b'.repeat(64),
      negativeProbeScript: 'c'.repeat(64),
      attestationScript: 'd'.repeat(64)
    }
  };
}

function validContext() {
  return {
    headSha: '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810',
    buildId: 'build-fixture',
    sourceEvidenceSha256: {
      instrumentation: 'a'.repeat(64),
      requestServerEnvironmentGuard: 'b'.repeat(64),
      negativeProbeScript: 'c'.repeat(64),
      attestationScript: 'd'.repeat(64)
    }
  };
}

check('parseArgs captures required values', () => {
  const args = parseArgs(['--pin', 'a'.repeat(40), '--out', 'scratch/environment-attestation.json', '--server-pid', '20764']);
  assert(args.pin === 'a'.repeat(40), 'pin mismatch');
  assert(args.out.endsWith('environment-attestation.json'), 'out mismatch');
  assert(args['server-pid'] === '20764', 'server pid mismatch');
});

check('parseArgs rejects positional input', () => {
  assertThrows(() => parseArgs(['positional']), 'unexpected positional', 'positional input accepted');
});

check('loopback base URL accepts 127.0.0.1 with port', () => {
  const url = validateLoopbackBaseUrl('http://127.0.0.1:3110');
  assert(url.hostname === '127.0.0.1', 'hostname mismatch');
  assert(url.port === '3110', 'port mismatch');
});

check('loopback base URL refuses external host', () => {
  assertThrows(() => validateLoopbackBaseUrl('http://example.invalid:3110'), 'loopback', 'external host accepted');
});

check('windows next-start command shape accepted', () => {
  const errors = validateServerCommandLine(windowsNextCommand(), 'http://127.0.0.1:3110');
  assert(errors.length === 0, `unexpected errors: ${errors.join('; ')}`);
});

check('wrong port rejected', () => {
  const errors = validateServerCommandLine(windowsNextCommand({ port: '3111' }), 'http://127.0.0.1:3110');
  assert(errors.some((error) => error.includes('expected port 3110')), 'wrong port not rejected');
});

check('missing explicit loopback host rejected', () => {
  const command = windowsNextCommand().replace(' -H 127.0.0.1', '');
  const errors = validateServerCommandLine(command, 'http://127.0.0.1:3110');
  assert(errors.some((error) => error.includes('loopback host')), 'missing host binding not rejected');
});

check('non-next command rejected', () => {
  const errors = validateServerCommandLine('"node" server.js -p 3110 -H 127.0.0.1', 'http://127.0.0.1:3110');
  assert(errors.length > 0, 'non-next command accepted');
});

check('pinned repository path accepted when matching', () => {
  const root = ['C:', 'Users', 'scara', 'lane-work', 'rc-binding-repo'].join('\\');
  const errors = validateServerCommandLine(windowsNextCommand(), 'http://127.0.0.1:3110', root);
  assert(errors.length === 0, `unexpected errors: ${errors.join('; ')}`);
});

check('wrong pinned repository path rejected', () => {
  const root = ['C:', 'Users', 'scara', 'lane-work', 'other-repo'].join('\\');
  const errors = validateServerCommandLine(windowsNextCommand(), 'http://127.0.0.1:3110', root);
  assert(errors.some((error) => error.includes('pinned repository path')), 'wrong repository path accepted');
});

check('lowercase -h is not accepted as hostname evidence', () => {
  const command = windowsNextCommand().replace(' -H 127.0.0.1', ' -h 127.0.0.1');
  const errors = validateServerCommandLine(command, 'http://127.0.0.1:3110');
  assert(errors.some((error) => error.includes('loopback host')), 'lowercase -h accepted as hostname evidence');
});

check('valid negative probe output accepted non-vacuously', () => {
  const probes = validateNegativeProbeOutput(validNegativeOutput());
  assert(probes.length === 4, `expected 4 probes, got ${probes.length}`);
});

check('negative probe output missing empty variant refused', () => {
  const parsed = JSON.parse(validNegativeOutput());
  parsed.probes = parsed.probes.filter((probe) => !(probe.key === 'DATABASE_URL_SYSTEM' && probe.valueKind === 'empty'));
  assertThrows(() => validateNegativeProbeOutput(JSON.stringify(parsed)), 'missing negative probe', 'missing empty probe accepted');
});

check('negative probe readiness refused', () => {
  const parsed = JSON.parse(validNegativeOutput());
  parsed.probes[0].sawReadiness = true;
  assertThrows(() => validateNegativeProbeOutput(JSON.stringify(parsed)), 'became ready', 'ready negative probe accepted');
});

check('negative probe leaked secret refused', () => {
  const parsed = JSON.parse(validNegativeOutput());
  parsed.probes[1].leakedSecret = true;
  assertThrows(() => validateNegativeProbeOutput(JSON.stringify(parsed)), 'leaked probe secret', 'leaking negative probe accepted');
});

check('valid request-server attestation accepted', () => {
  const errors = validateRequestAttestation(validRequestAttestation(), validContext());
  assert(errors.length === 0, `unexpected errors: ${errors.join('; ')}`);
});

check('request attestation wrong readiness refused', () => {
  const artifact = validRequestAttestation();
  artifact.server.readiness.status = 307;
  const errors = validateRequestAttestation(artifact, validContext());
  assert(errors.some((error) => error.includes('readiness')), 'wrong readiness accepted');
});

check('request attestation controlled presence true refused', () => {
  const artifact = validRequestAttestation();
  artifact.controlledCredentialEvidence.spawnEnvironmentPresence.DATABASE_URL_SYSTEM = true;
  const errors = validateRequestAttestation(artifact, validContext());
  assert(errors.some((error) => error.includes('spawnEnvironmentPresence.DATABASE_URL_SYSTEM')), 'controlled presence accepted');
});

check('request attestation dotenv controlled presence refused', () => {
  const artifact = validRequestAttestation();
  artifact.controlledCredentialEvidence.nextDotenvFileEvidence['.env'].controlledKeyPresence.MIGRATION_DATABASE_URL = true;
  const errors = validateRequestAttestation(artifact, validContext());
  assert(errors.some((error) => error.includes('MIGRATION_DATABASE_URL present in .env')), 'dotenv controlled presence accepted');
});

check('request attestation source hash mismatch refused', () => {
  const artifact = validRequestAttestation();
  artifact.sourceEvidenceSha256.instrumentation = '0'.repeat(64);
  const errors = validateRequestAttestation(artifact, validContext());
  assert(errors.some((error) => error.includes('instrumentation')), 'source hash mismatch accepted');
});

check('loopback listener row matching accepts exact pid/port/address', () => {
  const rows = [{ LocalAddress: '127.0.0.1', LocalPort: 3110, OwningProcess: 20764 }];
  assert(matchingLoopbackListeners(rows, 20764, 3110, '127.0.0.1').length === 1, 'exact listener row not accepted');
});

check('loopback listener row matching rejects wrong pid', () => {
  const rows = [{ LocalAddress: '127.0.0.1', LocalPort: 3110, OwningProcess: 20764 }];
  assert(matchingLoopbackListeners(rows, 9999, 3110, '127.0.0.1').length === 0, 'wrong pid accepted');
});

check('loopback listener row matching rejects wrong port', () => {
  const rows = [{ LocalAddress: '127.0.0.1', LocalPort: 3110, OwningProcess: 20764 }];
  assert(matchingLoopbackListeners(rows, 20764, 3111, '127.0.0.1').length === 0, 'wrong port accepted');
});

check('wildcard listener is not loopback identity evidence', () => {
  const rows = [{ LocalAddress: '0.0.0.0', LocalPort: 3110, OwningProcess: 20764 }];
  assert(matchingLoopbackListeners(rows, 20764, 3110, '127.0.0.1').length === 0, 'wildcard listener accepted');
});

check('request attestation null proc presence requires explicit alternate proof path', () => {
  const artifact = validRequestAttestation();
  artifact.controlledCredentialEvidence.absenceProofPath = 'operator-attestation';
  const errors = validateRequestAttestation(artifact, validContext());
  assert(errors.some((error) => error.includes('procEnvironmentPresence.DATABASE_URL_SYSTEM')), 'null proc presence accepted without proof path');
});

check('request attestation proc controlled presence true refused', () => {
  const artifact = validRequestAttestation();
  artifact.controlledCredentialEvidence.procEnvironmentPresence.DATABASE_URL_SYSTEM = true;
  const errors = validateRequestAttestation(artifact, validContext());
  assert(errors.some((error) => error.includes('procEnvironmentPresence.DATABASE_URL_SYSTEM')), 'proc controlled presence accepted');
});

check('forged minimal request attestation refused', () => {
  const context = validContext();
  const forged = {
    artifactType: 'request-server-environment-attestation',
    schemaVersion: 1,
    commitSha: context.headSha,
    buildId: context.buildId,
    server: { readiness: { observed: true, status: 200 } },
    controlledCredentialEvidence: {
      parentEnvironmentPresence: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      spawnEnvironmentPresence: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      procEnvironmentPresence: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      nonemptyControlledValueLeakInOutput: false,
      failClosedEvidenceInOutput: false
    }
  };
  const errors = validateRequestAttestation(forged, context);
  assert(errors.length >= 4, `forged minimal artifact produced too few errors: ${errors.join('; ')}`);
});

check('preexisting output refused before evidence collection and left byte-identical', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-ea-control-'));
  const outFile = path.join(tempDir, 'environment-attestation.json');
  const original = Buffer.from('do not overwrite\n', 'utf8');
  fs.writeFileSync(outFile, original);
  const result = spawnSync(process.execPath, [
    EMITTER,
    '--repo', tempDir,
    '--pin', 'a'.repeat(40),
    '--server-pid', '1',
    '--base-url', 'http://127.0.0.1:1',
    '--git', process.execPath,
    '--out', outFile
  ], { encoding: 'utf8', timeout: 20000 });
  assert(result.status !== 0, `preexisting output unexpectedly exited ${result.status}`);
  assert(String(result.stderr).includes('output already exists'), `missing refusal text: ${result.stderr}`);
  assert(fs.readFileSync(outFile).equals(original), 'preexisting output bytes changed');
});

console.log(`environment-attestation positive controls: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
