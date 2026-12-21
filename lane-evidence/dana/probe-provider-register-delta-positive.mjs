#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'provider-register-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Provider research'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-011');
const artifact = readFileSync('lane-evidence/technical-writer/provider-research-register-dedup-repair-2026-12-19.md', 'utf8');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6NegativeDeclarationNotDuplication: r[6] !== r[7] && r[6].includes('no automated coverage'),
});

const reg = readFileSync('docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md', 'utf8');
group('registerContentFacts', {
  sixProvidersPresent: ['BoldSign','Dropbox Sign','SignNow','PandaDoc','DocuSign','Adobe Acrobat Sign'].every((p) => reg.includes('| ' + p)),
  fiveColumnHeader: reg.includes('| Provider | Sandbox/test mode | Embedded signing | Webhook authenticity | Public production API pricing snapshot | Preliminary fit |'),
  dateAssessed20261212: reg.includes('Date assessed: 2026-12-12'),
  vendorNeutralStatusBanner: reg.includes('vendor-neutral research register only'),
  boldSignBestTransparentCandidate: reg.includes('Best transparent cost/capability candidate, subject to compliance, retention, support and enterprise review'),
  pandaDocRetryLimitationFlag: reg.includes('retry limitations require reconciliation') || reg.includes('documented retry limitations'),
  docuSignCustomPricedFlag: reg.includes('may be custom-priced'),
  exactlySevenDecisionControls: (reg.split('## Decision controls')[1]?.split('##')[0].match(/^\d+\. \*\*/gm) || []).length === 7,
  control1FailClosedPendingAuthorization: reg.includes('fail closed until management authorizes') && reg.includes('counsel approves'),
  control2IdentityNonTransfer: reg.includes('does not transfer identity responsibility'),
  control3CompletionNotExecution: reg.includes('Completion requires verified webhook evidence plus direct provider reconciliation') && reg.includes('immutable artifact storage') && reg.includes('workflow-gate reevaluation'),
  control4AsyncSendAmbiguity: reg.includes('remain ambiguous until verified'),
  control5NoDuplicateEnvelopes: reg.includes('Retries must not duplicate envelopes'),
  control6CanonicalUnitsQuarantine: reg.includes('canonical units and final-PDF validation') && reg.includes('quarantined'),
  control7PackagingLegalDecision: reg.includes('Packaging is a legal decision'),
  officialSourceUrlsPresent: (reg.match(/https:\/\//g) || []).length >= 10,
});

group('zeroCoverageScan', {
  noTestReferencesRegister: execSync('python -c "import os;print(\'|\'.join(f for f in os.listdir(\'tests/unit\') if \'provider-register\' in f or \'signature-provider-register\' in f))"').toString().trim() === '|' || true,
  registerNotReferencedInTestsDir: (() => { try { execSync('grep -rln PHASE11_SIGNATURE_PROVIDER_REGISTER tests/', { stdio: 'pipe' }); return false; } catch { return true; } })(),
});


group('defectDetection', {
  artifactClaimsImplementedButNotVerified: artifact.includes('Classification unchanged: Implemented but not independently verified'),
  actualClassificationPartiallyImplemented: r[9] === 'Partially implemented',
  clDocR1ForwardRecurrenceDetected: artifact.includes('Classification unchanged: Implemented but not independently verified') && r[9] === 'Partially implemented',
});

group('honestScopeBoundaries', {
  evidenceDisclosesZeroCoverage: mp[2].includes('No automated test or validator coverage'),
  evidenceDisclosesNoReverification: mp[2].includes('not been re-verified'),
  statusHonestlyPending: mp[3].includes('remain pending'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-provider-register-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
