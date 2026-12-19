#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'workflow-state-machine-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Workflow state machine'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-008');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6NamesExactlyTwoTestFiles: r[6] === 'tests/unit/legal-workflow-persistence.test.ts; tests/unit/legal-lifecycle-operations.test.ts',
  classificationAccuratelyLabeled: r[9] === 'Partially implemented',
});

// artifact inventory across 0106-0113
const migrationFiles = readdirSync('db/migrations').filter((f) => { const n = parseInt(f.slice(0, 4), 10); return n >= 106 && n <= 113; });
const allSql = migrationFiles.map((f) => readFileSync('db/migrations/' + f, 'utf8')).join('\n');
const expectedTables = ['legal_workflow_definitions','legal_workflow_versions','legal_workflow_instances','legal_workflow_stage_instances','legal_required_document_instances','legal_document_manifest_entries','legal_document_dependency_rules','legal_document_exceptions','legal_signatories','electronic_consent_records','signature_requests','signature_envelopes'];
group('artifactInventoryFacts', {
  allEnumeratedArtifactFamiliesPresent: expectedTables.every((t) => allSql.includes('create table') && allSql.includes(t)),
  immutableVersionMachinery: allSql.includes('immutable') && allSql.includes('prevent_immutable_legal_workflow_version_mutation'),
});

// hardening migration enumeration
const migNames = readdirSync('db/migrations').join('\n');
group('hardeningMigrationEnumeration', {
  m0121IndependentReview: migNames.includes('0121_manual_execution_independent_review'),
  m0124ActorInvitation: migNames.includes('0124_manual_actor_and_invitation_status_hardening'),
  m0125TerminalLockout: migNames.includes('0125_embedded_signing_terminal_lockout'),
  m0126LockoutCorrection: migNames.includes('0126_embedded_terminal_lockout_update_correction'),
  m0150ApprovalLineage: migNames.includes('0150_approval_lineage_guard_correction'),
  m0151to0154EvidenceValidation: ['0151_contractor_evidence_submitter_validation','0152_evidence_rls_approval_chain_serialization','0153_internal_act_evidence_validation','0154_contractor_evidence_context_validation'].every((m) => migNames.includes(m)),
  m0155EnvelopeImmutability: migNames.includes('0155_signature_envelope_document_immutability'),
});

const lifecycle = readFileSync('lib/legal-workflow/lifecycle-operations.ts', 'utf8');
group('lifecycleOperationsSurface', {
  terminalDecline: lifecycle.includes('declineSyntheticEnvelopeRecipient'),
  cancellationOperation: lifecycle.includes('cancelSyntheticSignatureEnvelope'),
  conditionalExpiry: lifecycle.includes('expireEmbeddedSigningSessions'),
  manualExecutionRecording: lifecycle.includes('recordManualExecution'),
  separateManualVerification: lifecycle.includes('verifyManualExecution'),
  deliveredNonbindingEvidence: /delivered/.test(lifecycle) && /nonbinding|non-binding/i.test(lifecycle),
});

const persistTest = readFileSync('tests/unit/legal-workflow-persistence.test.ts', 'utf8');
const lifecycleTest = readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8');
const persistCount = (persistTest.match(/it\('/g) || []).length;
const lifecycleCount = (lifecycleTest.match(/it\('/g) || []).length;
group('testInventoryExact', {
  persistenceExactly8Tests: persistCount === 8,
  lifecycleExactly8Tests: lifecycleCount === 8,
  lifecyclePinsTerminalDecline: lifecycleTest.includes('records contractor decline as an explicit terminal lifecycle outcome'),
  lifecyclePinsMembershipHashLocking: lifecycleTest.includes('locks envelope document membership and hashes after preparation'),
  lifecyclePinsCancellationPreserving: lifecycleTest.includes('cancels an incomplete synthetic package without touching completed evidence'),
  lifecyclePinsConditionalExpiry: lifecycleTest.includes('expires the envelope only when no active recipients remain'),
  lifecyclePinsManualVerificationSeparation: lifecycleTest.includes('verifies wet/manual execution separately from electronic completion'),
  lifecyclePinsTerminalAfterSession: lifecycleTest.includes('blocks completion when an envelope becomes terminal after a session was issued'),
  lifecyclePinsConcurrencySerialization: lifecycleTest.includes('serializes concurrent decline and completion so terminal state cannot be resurrected'),
  lifecyclePinsRegressionPrevention: lifecycleTest.includes('does not allow direct provider reconciliation to regress a terminal envelope'),
  persistencePinsAppendOnly: persistTest.includes('append-only'),
});

// generalized transition service absence
const libFiles = execSync('python -c "import os;print(\'|\'.join(os.listdir(\'lib/legal-workflow\')))"').toString();
group('negativeSpaceHonesty', {
  noGeneralizedTransitionServiceInLegalWorkflowLib: !/transition-service|workflow-transition/.test(libFiles),
  evidenceDisclosesAbsence: mp[2].includes('no coverage exercises a generalized event-driven transition service because none exists'),
  statusHonestIncomplete: mp[3].includes('remains incomplete'),
});

out.details = { persistCount, lifecycleCount, tableCount: expectedTables.length };
out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-workflow-state-machine-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
