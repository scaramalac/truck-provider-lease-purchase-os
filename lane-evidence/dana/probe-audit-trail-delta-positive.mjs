#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'audit-trail-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Audit trail'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-023');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented',
});

const mig0106 = readFileSync('db/migrations/0106_legal_workflow_foundation.sql', 'utf8');
const mig0112 = readFileSync('db/migrations/0112_signature_webhook_processing.sql', 'utf8');
const mig0122 = readFileSync('db/migrations/0122_signature_webhook_quarantine_retention.sql', 'utf8');

group('appendOnlyEnforcementFacts', {
  workflowEventsAppendOnly: mig0106.includes('legal_workflow_events_append_only'),
  signatureEventsAppendOnly: mig0106.includes('signature_events_append_only'),
  consentRecordsAppendOnly: mig0106.includes('electronic_consent_records_append_only'),
  payloadImmutableTrigger: mig0112.includes('signature_webhook_payload_immutable') && mig0112.includes('raw evidence is immutable'),
  processingStateMutableByTriggerScope: mig0112.includes('raw_body is distinct from OLD.raw_body') && mig0112.includes('before update on signature_webhook_intake'),
  quarantinePurgePath0122: mig0122.includes('retention_expires_at < now()') && mig0122.includes('quarantined'),
  migration0123Exists: readFileSync('db/migrations/0123_signature_webhook_retention_cascade_correction.sql', 'utf8').length > 0,
});

const persist = readFileSync('tests/unit/legal-workflow-persistence.test.ts', 'utf8');
const hardening = readFileSync('tests/unit/signature-webhook-hardening.test.ts', 'utf8');

group('coverageEnumerationVerified', {
  persistenceAppendOnlyTest: persist.includes('keeps workflow audit events append-only'),
  persistenceMutationRejection: persist.includes("event_type='tampered'"),
  lifecycleEventCreationCoverage: readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8').length > 0,
  hardeningExpiredQuarantinePurgeTest: hardening.includes('purges expired quarantine metadata'),
  hardeningRedactionTest: hardening.includes('redacts quarantined payload bytes while preserving hash/size evidence'),
});

group('honestNegativeSpace', {
  evidenceDisclosesMutationNegativeGaps: mp[2].includes('no dedicated negative test mutates signature events'),
  evidenceDisclosesNoExternalRetention: mp[2].includes('no coverage exists for independent immutable external retention because none is implemented'),
  statusDisclosesIncompleteCoverage: mp[3].includes('mutation-negative coverage is incomplete'),
  statusDisclosesExternalRetentionMissing: mp[3].includes('external retention is missing'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-audit-trail-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
