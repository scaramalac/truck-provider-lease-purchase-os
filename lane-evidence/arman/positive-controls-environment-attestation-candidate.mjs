#!/usr/bin/env node
// ARMAN positive controls for emit-environment-attestation-candidate.mjs.
// Pure contract/negative-path controls only; no binding server interaction.

import {
  CONTROLLED_KEYS,
  parseArgs,
  validateLoopbackBaseUrl,
  validateServerCommandLine,
  validateNegativeProbeOutput,
  validateRequestAttestation
} from './emit-environment-attestation-candidate.mjs';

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
      readiness: { observed: true, status: 200 }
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

console.log(`environment-attestation candidate positive controls: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
