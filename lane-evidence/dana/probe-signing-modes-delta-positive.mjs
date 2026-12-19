#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'signing-modes-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
function group(name, controls) {
  const entries = Object.entries(controls);
  const pass = entries.every(([, v]) => v === true);
  out.groups.push({ name, pass, controls: entries.length });
  for (const [k, v] of entries) {
    out.controlCounts.total++;
    if (v === true) out.controlCounts.passed++;
    else { out.controlCounts.failed++; out.failedControls.push(`${name}.${k}`); }
  }
}

const mdText = readFileSync('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', 'utf8');
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Embedded/remote/mobile'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-013');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const actions = readFileSync('lib/actions/legal-workflow.ts', 'utf8');
const page = readFileSync('app/portal/agreements/sign/[sessionId]/page.tsx', 'utf8');
const provider = readFileSync('lib/legal-workflow/signature-provider.ts', 'utf8');
const svc = readFileSync('lib/legal-workflow/signature-service.ts', 'utf8');

group('implementationFacts', {
  line136EmbeddedHardCode: actions.split('\n').some((l, i) => l.trim() === "signingMode: 'embedded',"),
  bannerPillSyntheticNonbinding: page.includes('synthetic nonbinding signing simulation'),
  bannerTripleDenial: page.includes('validates lifecycle evidence only') && page.includes('not production execution') && page.includes('not provider evidence') && page.includes('not legal approval'),
  pageLabelsMobileFirst: page.includes('mobile-first'),
  remoteInTypeUnion: provider.includes("signingMode: 'embedded' | 'remote'") && svc.includes("signingMode: 'embedded' | 'remote'"),
  noRemoteBehaviorBranch: (() => { try { execSync('grep -rn "=== \'remote\'" lib/ app/ 2>/dev/null', { stdio: 'pipe' }); return false; } catch { return true; } })(),
});

const e2e = readFileSync('tests/e2e/legal-signing.spec.ts', 'utf8');
const iso = readFileSync('tests/unit/contractor-signing-isolation.test.ts', 'utf8');
const assurance = readFileSync('tests/e2e/phase12-functional-assurance.spec.ts', 'utf8');

group('testCoverageFacts', {
  e2eFileExists: e2e.length > 0,
  e2ePrerequisiteFailures: e2e.includes('prerequisite failures'),
  e2eTypedNameMismatch: e2e.includes('typed-name-mismatch'),
  e2eCountersignatureTest: e2e.includes('carrier countersignature'),
  e2eDeclineTest: e2e.includes('contractor decline'),
  e2eCaptureHashing: e2e.includes('userAgentHash'),
  e2ePackageIntent: e2e.includes('packageIntent'),
  isolationImmutablePins: iso.includes('rejects.toThrow(/immutable/i)'),
  isolationCrossRejection: iso.includes('cross-contractor, cross-tenant, wrong-user, wrong-name, and noncontractor'),
  isolationConcurrencyWinner: iso.includes('one concurrent completion'),
  isolationOwningDecline: iso.includes('owning contractor session'),
  assuranceMalformedMgmtSession: assurance.includes('management signing session route rejects malformed or unknown session identifiers'),
  assuranceMalformedContractorSession: assurance.includes('contractor embedded signing session route rejects malformed or unknown session identifiers'),
  noViewportInSigningSpecs: !/setViewportSize/.test(e2e) && !/setViewportSize/.test(iso),
});

group('honestNegativeSpace', {
  evidenceDisclosesNoRemoteCoverage: mp[2].includes('no committed test exercises distinct remote behavior'),
  evidenceDisclosesNoMobileWidthCoverage: mp[2].includes('mobile-width signing ceremony') || mp[2].includes('mobile-width signing'),
  statusHonestlyModeLabel: mp[3].includes('recordable mode label with no operational flow'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-signing-modes-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
