#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'security-rbac-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Security/RLS/RBAC'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-032');
const p11 = rows.filter((x) => x[0] && x[0].startsWith('P11-'));

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

group('milestoneVerification', {
  thirtySevenP11Rows: p11.length === 37,
  zeroCol6Col7DuplicatesRemain: p11.filter((x) => x[6] === x[7]).length === 0,
  dedupQueueGenuinelyExhausted: p11.length === 37 && p11.filter((x) => x[6] === x[7]).length === 0,
});

const db = readFileSync('lib/db.ts', 'utf8');

group('implementationFacts', {
  failClosedSystemCredential: db.includes('DATABASE_URL_SYSTEM is required for controlled system-lane database access'),
  laneMismatchRejection: db.includes('does not match requested') && db.includes('lane'),
  migration0224Exists: readFileSync('db/migrations/0224_contractor_signature_write_isolation.sql', 'utf8').length > 0,
  noSchedulerInvokesExpiry: (() => { try { const hits = execSync("grep -rln expireEmbeddedSigningSessions app/ lib/actions/ 2>/dev/null", { stdio: 'pipe' }).toString().trim(); return hits === ''; } catch { return true; } })(),
});

group('testInventoryComplete', {
  allThirteenFilesExist: ['runtime-actor-identity', 'auth-control-plane-foundation', 'cut-core-auth-conformance', 'admin-users-cut-conformance', 'auth-security', 'contractor-signing-isolation', 'legal-workflow-rls', 'legal-management-rls', 'document-access-boundary', 'document-security', 'document-upload-idempotency', 'signature-webhook-control-plane', 'request-system-credential-inventory'].every((f) => { try { return readFileSync(`tests/unit/${f}.test.ts`, 'utf8').length > 0; } catch { return false; } }),
  inventoryCountMatchesCol6: (r[6].match(/tests\/unit\//g) || []).length === 13,
});

group('honestNegativeSpace', {
  implDisclosesSyntheticControls: mp[1].includes('synthetic controls') || mp[1].includes('These are synthetic controls'),
  implDisclosesClientSettableScoping: mp[1].includes('client-settable'),
  statusDisclosesLeastPrivilegeIncomplete: mp[3].includes('least-privilege business-table classification'),
  statusDisclosesProductionValidationMissing: mp[3].includes('independent production security validation remain incomplete'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-security-rbac-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
