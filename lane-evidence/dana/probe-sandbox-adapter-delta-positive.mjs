#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'sandbox-adapter-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Real sandbox'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-012');
const artifact = readFileSync('lane-evidence/technical-writer/real-sandbox-adapter-dedup-repair-2026-12-19.md', 'utf8');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
});

const provider = readFileSync('lib/legal-workflow/signature-provider.ts', 'utf8');
const svc = readFileSync('lib/legal-workflow/signature-service.ts', 'utf8');
const mig = readFileSync('db/migrations/0111_signature_operations_foundation.sql', 'utf8');
const test = readFileSync('tests/unit/signature-provider.test.ts', 'utf8');

group('failClosedBoundaryFacts', {
  factoryConstructsOnlySynthetic: provider.includes("if (provider === 'synthetic') return new SyntheticSignatureProviderAdapter();"),
  throwVerbatimFailClosed: provider.includes('is not activated. Sandbox adapters fail closed until management authorizes a provider, supplies scoped sandbox credentials, and counsel/vendor review is recorded.'),
  testPinsProviderA: test.includes("createSignatureProviderAdapter('esign_provider_a')"),
  testPinsProviderF: test.includes("createSignatureProviderAdapter('esign_provider_f')"),
  testAssertsNotActivated: (test.match(/toThrow\(\/not activated\//g) || []).length >= 2,
});

group('rsaDocR1SubstanceVerification', {
  webhookSecretEnvAllowlistExists: svc.includes('allowedWebhookSecretEnvironmentVariables') && svc.includes('esign_provider_a') && svc.includes('esign_provider_f'),
  secretEnvIndirectionImplemented: svc.includes("secretRef?.startsWith('secret:env:')"),
  rotationPreviousSupport: svc.includes('_PREVIOUS'),
  migration0111EnvironmentColumn: mig.includes("environment in ('synthetic','sandbox')"),
  migration0111WebhookSecretRefStorage: mig.includes('webhook_secret_ref text'),
  implementationCellClaimsNoWiringAnywhere: mp[1].includes('no provider credential storage, secret-management wiring, or sandbox environment configuration exists anywhere in the repository'),
  rsaDocR1OverbreadthDetected: svc.includes('allowedWebhookSecretEnvironmentVariables') && mp[1].includes('no provider credential storage, secret-management wiring, or sandbox environment configuration exists anywhere in the repository'),
});

group('classificationFacts', {
  col9BlockedByExternalDependency: r[9] === 'Blocked by an external dependency',
  artifactClaimsBlocked: artifact.includes('Blocked by an external dependency'),
  classificationLabelAccurate: r[9] === 'Blocked by an external dependency' && artifact.includes('Blocked by an external dependency'),
});

group('honestEvidenceBoundaries', {
  evidenceCreditsRealCoverage: mp[2].includes('pins the fail-closed boundary'),
  evidenceDisclosesNoSandboxEvidence: mp[2].includes('no sandbox create/send/sign/complete/webhook/certificate evidence exists'),
  evidenceRejectsMockSubstitution: mp[2].includes('cannot substitute'),
  statusCreditsTestPinnedBoundary: mp[3].includes('fail-closed boundary is implemented and test-pinned'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-sandbox-adapter-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
