import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { validateRcG24Rollup } from './lib/rc-g24-uat-rollup';

const HARNESS = 'lane-evidence/atlas/uat-execution/harness';
const scratch = path.resolve('scratch/pairtest-work');
fs.rmSync(scratch, { recursive: true, force: true });
fs.mkdirSync(scratch, { recursive: true });

function buildEgOutput() {
  return {
    runId: '11111111-1111-4111-8111-111111111111', driver: 'exec-eg-all-v2', commitSha: 'x'.repeat(40),
    environment: {}, started: '2026-12-20T00:00:00Z', finished: '2026-12-20T00:01:00Z',
    workflowId: 'w', orgId: 'o',
    artifactInventory: [
      { artifactPath: 'run/eg-probe_lease-agreements.png', sha256: 'a'.repeat(64) },
      { artifactPath: 'run/eg-probe_contractors.png', sha256: 'b'.repeat(64) },
      { artifactPath: 'run/eg-probe_equipment.png', sha256: 'c'.repeat(64) }
    ],
    scripts: {
      'EG-01': {
        docs: [{ doc: 'TP-LP-001', visibleInWorkflow: true }],
        executionBlockedDisclosure: { dangerTonePillCount: 1, captureClass: 'static-disclosure-presence-invariant-to-state', inert: true },
        dbRows: ['TP-LP-001|required|t|t|1'],
        probes: [
          { surface: '/lease-agreements', httpStatus: 200, render: { renderComplete: true }, operationalControlCount: 24, formCount: 0, dataRowCount: 12, errorRenderStructured: false, appShellPresent: true },
          { surface: '/contractors', httpStatus: 200, render: { renderComplete: true }, operationalControlCount: 31, formCount: 1, dataRowCount: 8, errorRenderStructured: false, appShellPresent: true },
          { surface: '/equipment', httpStatus: 200, render: { renderComplete: true }, operationalControlCount: 19, formCount: 0, dataRowCount: 15, errorRenderStructured: false, appShellPresent: true }
        ]
      }
    }
  };
}
function g14Both() {
  const mk = (id: string, obj: string) => ({ probeId: id, object: obj, rejected: true, exactErrorCaptured: true, absenceProofPass: true, absentGateControl: { accepted: true }, stderrFirstLine: 'ERROR:  blocked by execution gate' });
  return { probes: [mk('G14-P7-contract-execution', 'contract_instances'), mk('G14-P2-equipment-assignment-activation', 'equipment_assignments')] };
}
const joinOutput = { '/portal/agreements': { dataRowCount: 3 }, dbEnumerated: { nonInternalDocumentRows: 3 } };

function emitCase(name: string, g14: unknown) {
  const dir = path.join(scratch, name);
  fs.mkdirSync(dir, { recursive: true });
  const runFile = path.join(dir, 'run.json');
  fs.writeFileSync(runFile, JSON.stringify(buildEgOutput()));
  const g14File = path.join(dir, 'g14.json');
  fs.writeFileSync(g14File, JSON.stringify(g14));
  const joinFile = path.join(dir, 'join.json');
  fs.writeFileSync(joinFile, JSON.stringify(joinOutput));
  const outDir = path.join(dir, 'out');
  execFileSync('node', [path.join(HARNESS, 'emit-script-evidence.mjs'), runFile, '--out-dir', outDir, '--join', joinFile, '--g14-output', g14File], { stdio: 'pipe' });
  const files = fs.readdirSync(outDir).filter((f) => f.includes('eg-01'));
  const evidence = JSON.parse(fs.readFileSync(path.join(outDir, files[0]), 'utf8'));
  return evidence.scriptEvidence;
}

function rollupFor(rec: any) {
  const record = {
    ...rec,
    assertions: rec.assertions.map((a: any) => ({ key: a.key, comparator: a.comparator, expected: a.expected, observed: a.observed, pass: a.pass, evidenceRef: null })),
    rcCommitSha: 'x'.repeat(40),
    environmentRef: 'rollup.servingEnvironment',
    databaseRef: 'rollup.database',
    evidenceRefs: [{ path: 'se/eg01.json', sha256: 'd'.repeat(64) }],
    evidenceFiles: undefined,
    syntheticOnly: true,
    productionApprovalClaimsPresent: false
  };
  return {
    schemaVersion: 'rc-g24-uat-rollup/v1',
    scriptRecords: [record]
  };
}
const probe = { readArtifact: () => null };
const inj = {
  g14ApplicableScriptIds: new Set(['EG-01']),
  g14ExpectedClassesByScriptId: new Map([['EG-01', ['contract_execution', 'equipment_assignment_activation']]])
};

let failures: string[] = [];
function check(name: string, cond: boolean, extra?: unknown) { if (!cond) { failures.push(name); console.log('FAIL', name, extra ?? ''); } else console.log('pass', name); }

// POSITIVE: complete real emission, both classes covered
const pos = emitCase('positive', g14Both());
console.log('positive disposition:', pos.disposition, 'assertions:', pos.assertions.length);
const posRes = validateRcG24Rollup(rollupFor(pos), probe, inj);
const posAssertFindings = posRes.findings.filter((f) => f.family === 'R24-ASSERTIONS');
check('positive-zero-assertion-findings', posAssertFindings.length === 0, posAssertFindings.map((f) => f.detail));
const crossRefs = pos.assertions.filter((a: any) => a.key === 'g14_cross_reference');
check('positive-two-crossrefs', crossRefs.length === 2, crossRefs.length);
check('positive-both-crossrefs-pass', crossRefs.every((a: any) => a.pass === true));
check('positive-distinct-probes', new Set(crossRefs.map((a: any) => String(a.observed).split('|')[0])).size === 2);

// MUTATION A: adversarial duplicated coverage — both crossref slots carry P7 observed, PASS
// disposition retained. Count stays exact at 2; equipment fragment uncovered; contract fragment
// duplicated. Honest emission can never produce this shape (missing probe -> failed assertion ->
// FAIL disposition — the per-class layer correctly scrutinizes only PASS claims), so this is the
// emitter-defect/dishonesty shape the layer exists to catch.
const mutA = JSON.parse(JSON.stringify(pos));
const xrA = mutA.assertions.filter((a: any) => a.key === 'g14_cross_reference');
xrA[1].observed = xrA[0].observed;
const mutARes = validateRcG24Rollup(rollupFor(mutA), probe, inj);
const mutAFindings = mutARes.findings.filter((f) => f.family === 'R24-ASSERTIONS');
const fragFinding = mutAFindings.find((f) => f.detail.includes('equipment-assignment-activation') && f.detail.includes('per-class evidence incomplete'));
check('muta-perclass-incomplete-fires', !!fragFinding, mutAFindings.map((f) => f.detail));
const dupFinding = mutAFindings.find((f) => f.detail.includes('duplication is evidence-shaped inflation'));
check('muta-duplication-inflation-fires', !!dupFinding);
check('muta-no-spurious-count-finding', !mutAFindings.some((f) => f.detail.includes('does not equal applicable-class count')));

// MUTATION B: flip a pass flag — recomputation honesty must fire
const posFlip = JSON.parse(JSON.stringify(pos));
posFlip.assertions[0].pass = !posFlip.assertions[0].pass;
const mutBRes = validateRcG24Rollup(rollupFor(posFlip), probe, inj);
const honesty = mutBRes.findings.filter((f) => f.family === 'R24-ASSERTIONS' && f.detail.includes('validation is not self-attestation'));
check('mutb-recomputation-honesty-fires', honesty.length > 0);

// MUTATION C: remove one crossref assertion entirely — count exactness must fire
const posCut = JSON.parse(JSON.stringify(pos));
posCut.assertions = posCut.assertions.filter((a: any, i: number) => !(a.key === 'g14_cross_reference' && String(a.observed).includes('equipment-assignment')));
const mutCRes = validateRcG24Rollup(rollupFor(posCut), probe, inj);
const countFinding = mutCRes.findings.filter((f) => f.family === 'R24-ASSERTIONS' && f.detail.includes('does not equal applicable-class count'));
check('mutc-count-exactness-fires', countFinding.length > 0, mutCRes.findings.filter((f) => f.family === 'R24-ASSERTIONS').map((f) => f.detail));

console.log(failures.length ? `PAIRING FAILURES: ${failures.join(',')}` : 'PAIRING VERIFICATION: all controls pass');
process.exit(failures.length ? 1 : 0);
