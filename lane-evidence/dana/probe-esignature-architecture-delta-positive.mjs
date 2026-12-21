#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'esignature-architecture-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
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
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Provider-neutral e-signature'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-010');
const artifact = readFileSync('lane-evidence/technical-writer/esignature-architecture-dedup-repair-2026-12-19.md', 'utf8');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  col6ExactlyFiveFiles: r[6] === 'tests/unit/signature-provider.test.ts; tests/unit/signature-service.test.ts; tests/unit/signature-webhook-control-plane.test.ts; tests/unit/signature-webhook-hardening.test.ts; tests/unit/legal-lifecycle-operations.test.ts',
  allFiveFilesExist: ['signature-provider','signature-service','signature-webhook-control-plane','signature-webhook-hardening','legal-lifecycle-operations'].every((f) => readdirSync('tests/unit').includes(f + '.test.ts')),
});

const provider = readFileSync('lib/legal-workflow/signature-provider.ts', 'utf8');
const service = readFileSync('lib/legal-workflow/signature-service.ts', 'utf8');
group('providerBoundaryFacts', {
  sevenNameUnionExact: provider.includes("'synthetic' | 'esign_provider_a' | 'esign_provider_b' | 'esign_provider_c' | 'esign_provider_d' | 'esign_provider_e' | 'esign_provider_f'"),
  webhookAuthenticationUnionType: provider.includes("webhookAuthentication: 'hmac_sha256' | 'synthetic_hmac_sha256' | 'unavailable'"),
  syntheticDeclaresSyntheticHmac: provider.includes("webhookAuthentication: 'synthetic_hmac_sha256' as const"),
  onlySyntheticAdapterOperational: provider.includes("if (provider === 'synthetic') return new SyntheticSignatureProviderAdapter()") && provider.includes('is not activated'),
  deterministicEnvelopeIdFromIdempotencyKey: provider.includes('synthetic-${sha256Hex(input.idempotencyKey).slice(0, 24)}'),
  processLocalMapStorage: provider.includes('new Map<string, ProviderEnvelope>()'),
  nonSyntheticProvidersHaveNoCapabilityDeclarations: !/esign_provider_a[\s\S]{0,200}webhookAuthentication/.test(provider),
});

group('serviceSurfaceFacts', {
  envelopePreparation: service.includes('createNonproductionSignatureEnvelope'),
  embeddedSessions: service.includes('createEmbeddedSigningSession'),
  webhookIntake: service.includes('ingestSignatureWebhook'),
  tamperQuarantine: service.includes('purgeExpiredSignatureWebhookQuarantine') || service.includes('quarantine'),
  reconciliationRunEvidence: service.includes('reconcileSignatureEnvelope'),
  requiresDirectProviderReconciliationPayloads: service.includes('requiresDirectProviderReconciliation: true'),
  perProviderSecretMapping: service.includes("esign_provider_a: 'ESIGN_PROVIDER_A_WEBHOOK_MASTER_SECRET'") && service.includes("esign_provider_f: 'ESIGN_PROVIDER_F_WEBHOOK_MASTER_SECRET'"),
  webhookRouteExists: (() => { try { readFileSync('app/api/webhooks/signature/[provider]/[organizationId]/route.ts', 'utf8'); return true; } catch { return false; } })(),
});

const migNames = readdirSync('db/migrations').join('\n');
group('migrationSchemaFacts', {
  m0111to0113Present: ['0111_signature_operations_foundation','0112_signature_webhook_processing','0113_signature_webhook_claimed_envelope'].every((m) => migNames.includes(m)),
  m0117to0126Present: ['0117_signature_contractor_read_policies','0118_signature_webhook_intake_hardening','0119_signature_provider_configuration_trigger','0120_signature_webhook_org_secret_derivation','0121_manual_execution_independent_review','0122_signature_webhook_quarantine_retention','0123_signature_webhook_retention_cascade_correction','0124_manual_actor_and_invitation_status_hardening','0125_embedded_signing_terminal_lockout','0126_embedded_terminal_lockout_update_correction'].every((m) => migNames.includes(m)),
  m0135and0137and0155Present: ['0135_single_active_signature_document_envelope','0137_signature_envelope_document_parent_lock','0155_signature_envelope_document_immutability'].every((m) => migNames.includes(m)),
});

const lifecycleTest = readFileSync('tests/unit/legal-lifecycle-operations.test.ts', 'utf8');
const serviceTest = readFileSync('tests/unit/signature-service.test.ts', 'utf8');
group('testEvidenceClaims', {
  terminalRegressionPreventionTest: lifecycleTest.includes('does not allow direct provider reconciliation to regress a terminal envelope'),
  reconciliationErrorPayloadAssertion: serviceTest.includes('requiresDirectProviderReconciliation'),
  noRestartDurabilityCoverage: !/restart|multi-instance/.test(serviceTest + lifecycleTest),
});

group('defectDetection', {
  artifactClaimsPartiallyImplemented: artifact.includes('Classification unchanged: Partially implemented'),
  actualClassificationImplementedButNotVerified: r[9] === 'Implemented but not independently verified',
  clDocR1ReverseRecurrenceDetected: artifact.includes('Classification unchanged: Partially implemented') && r[9] === 'Implemented but not independently verified',
});

group('honestScopeBoundaries', {
  statusDisclosesVolatileState: mp[3].includes('volatile'),
  statusDisclosesNoRealIntegration: mp[3].includes('no real provider integration exists'),
  evidenceDisclosesNoRealContractTest: mp[2].includes('no real-provider contract test exists because no real adapter exists'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-esignature-architecture-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
