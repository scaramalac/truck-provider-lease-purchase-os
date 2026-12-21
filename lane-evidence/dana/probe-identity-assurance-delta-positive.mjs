#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'identity-assurance-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Identity assurance'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-015');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const mig0106 = readFileSync('db/migrations/0106_legal_workflow_foundation.sql', 'utf8');
const mig0111 = readFileSync('db/migrations/0111_signature_operations_foundation.sql', 'utf8');
const svc = readFileSync('lib/legal-workflow/signature-service.ts', 'utf8');

group('dependencyAttributionCorrection', {
  authenticationLevelCheckIn0106: mig0106.includes("authentication_level in ('standard','enhanced','high')") && mig0106.includes("default 'standard'"),
  authenticationLevelAbsentFrom0111: !mig0111.includes('authentication_level'),
  rowCorrectlyAttributes0106: mp[1].includes('migration `0106`'),
  authenticationMethodFreeTextIn0111: /authentication_method text not null,\n/.test(mig0111) && !mig0111.includes('authentication_method text not null check'),
});

group('mechanicsFacts', {
  labelsCopiedVerbatimIntoRecipients: svc.includes('recipient.authenticationLevel'),
  labelsInIdempotencyHash: /hashJson\(\{[\s\S]*authenticationLevel: recipient\.authenticationLevel/.test(svc),
  envelopeRecipientInsertPresent: svc.includes('insert into signature_envelope_recipients'),
});

group('negativeSpaceScans', {
  noIdentityProofingBehavior: (() => { try { execSync('grep -rln "identity.proofing\|credential.analysis\|kyc_verify\|idv_" lib/legal-workflow/ 2>/dev/null', { stdio: 'pipe' }).toString().trim(); const hits = execSync('grep -rlE "identity[- ]proofing|credential[- ]analysis" lib/legal-workflow/ 2>/dev/null', { stdio: 'pipe' }).toString().trim(); return hits === ''; } catch { return true; } })(),
  noDirectPersistedValueAssertions: (() => {
    for (const f of ['tests/unit/signature-service.test.ts', 'tests/unit/signature-lifecycle.test.ts']) {
      const t = readFileSync(f, 'utf8');
      if (/expect[^;]*authentication_level/i.test(t) || /expect[^;]*authenticationMethod[^;]*toBe/i.test(t)) return false;
    }
    return true;
  })(),
  evidenceHonestlyIndirect: mp[2].includes('no test directly asserts persisted'),
  statusHonestlyUnenforcedLabels: mp[3].includes('unenforced labels without identity-proofing behavior'),
});

const svcTest = readFileSync('tests/unit/signature-service.test.ts', 'utf8');
const lifeTest = readFileSync('tests/unit/signature-lifecycle.test.ts', 'utf8');

group('fixtureCoverageFacts', {
  serviceTestSuppliesEnhancedLabel: svcTest.includes("authenticationLevel: 'enhanced'"),
  serviceTestSuppliesStandardLabel: svcTest.includes("authenticationLevel: 'standard'"),
  lifecycleTestSuppliesLabels: lifeTest.includes('authenticationLevel'),
  lifecycleTestSuppliesAuthMethodStrings: lifeTest.includes('contractor_portal_authenticated_session') || lifeTest.includes('management_authenticated_session'),
  bothInventoryFilesExist: svcTest.length > 0 && lifeTest.length > 0,
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-identity-assurance-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
