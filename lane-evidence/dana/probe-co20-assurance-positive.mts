import fs from 'node:fs';
import { execSync } from 'node:child_process';
import {
  acceptanceFrameworkItems,
  evaluateOperationalReadiness,
  operationalReadinessWorkflow,
  pilotStopWorkCriteria
} from '../../lib/operations/business-systems';
import { createMockIntegrationProviderAdapter } from '../../lib/integrations/mock-providers';
import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore, integrationRequestFingerprint } from '../../lib/integrations/idempotency';
import { sha256Canonical } from '../../lib/canonical-json';
import { scanDocumentBytesLocally } from '../../lib/storage';

const passObject = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);
const throwsMatching = async (fn: () => unknown | Promise<unknown>, pattern: RegExp) => {
  try {
    await fn();
    return false;
  } catch (error) {
    return pattern.test(error instanceof Error ? error.message : String(error));
  }
};

const requiredAcceptanceIds = ['ACC-LGL-001','ACC-CLS-001','ACC-EG-001','ACC-ACC-001','ACC-SEC-001','ACC-INF-001','ACC-RST-001','ACC-INT-001','ACC-COM-001','ACC-INS-001','ACC-UAT-001','ACC-MGT-001'];
const ids = acceptanceFrameworkItems.map((item) => item.id);
const unevaluated = evaluateOperationalReadiness();
const allEvidence = Object.fromEntries(ids.map((id) => [id, true]));
const evaluatedComplete = evaluateOperationalReadiness(allEvidence);
const missingUat = evaluateOperationalReadiness({ ...allEvidence, 'ACC-UAT-001': false });
const externalApprovalEvidenceBoundary = {
  uniqueAcceptanceIds: new Set(ids).size === ids.length,
  requiredExternalGateIdsPresent: requiredAcceptanceIds.every((id) => ids.includes(id)),
  everyItemHasEvidence: acceptanceFrameworkItems.every((item) => item.evidenceChecklist.length > 0),
  approvalNeverSelfCertifiedComplete: acceptanceFrameworkItems.every((item) => !/approved|complete/i.test(item.approvalRequired)),
  activationBoundaryExplicit: acceptanceFrameworkItems.every((item) => /^(No |Even after)/.test(item.activationBoundary)),
  professionalAndPilotStagesBlockedWithoutEvidence: unevaluated.find((stage) => stage.id === 'OPS-02')?.status === 'evidence_required' && unevaluated.find((stage) => stage.id === 'OPS-04')?.status === 'blocked' && unevaluated.find((stage) => stage.id === 'OPS-05')?.status === 'blocked',
  hypotheticalCompleteEvidenceReadiesAllStages: evaluatedComplete.length === operationalReadinessWorkflow.length && evaluatedComplete.every((stage) => stage.status === 'ready'),
  missingUatBlocksPilotAuthorization: missingUat.find((stage) => stage.id === 'OPS-04')?.missingEvidence.includes('ACC-UAT-001') === true && missingUat.find((stage) => stage.id === 'OPS-05')?.status === 'blocked',
  stopWorkCoversCriticalBypasses: ['cross-organization data exposure','launch-gate bypass','security incident affecting credentials'].every((needle) => pilotStopWorkCriteria.join(' ').includes(needle))
};
externalApprovalEvidenceBoundary.pass = passObject(externalApprovalEvidenceBoundary);

const fixture = { syntheticOnly: true as const, providers: {} };
const providerKeys = ['datatruck','eld_provider','gps_provider','accounting_system','electronic_signature','fuel_card','tms_provider'] as const;
const adapters = providerKeys.map((key) => createMockIntegrationProviderAdapter(key, fixture));
const stagingHealth = await Promise.all(adapters.map((adapter) => adapter.health('staging')));
const productionHealth = await Promise.all(adapters.map((adapter) => adapter.health('production')));
const syntheticExternalWriteBoundary = {
  allAdaptersMockOnly: adapters.every((adapter) => adapter.capabilities.mockOnly === true),
  noProductionActivation: adapters.every((adapter) => adapter.capabilities.productionActivated === false),
  noProductionWriteback: adapters.every((adapter) => adapter.capabilities.productionWritebackEnabled === false),
  stagingDisabledWithoutConnectivity: stagingHealth.every((health) => health.status === 'disabled' && health.productionConnectivity === 'not_configured'),
  productionDisabledWithoutConnectivity: productionHealth.every((health) => health.status === 'disabled' && health.productionConnectivity === 'not_configured'),
  everyProviderRequiresIdempotency: adapters.every((adapter) => adapter.capabilities.idempotencyRequired === true)
};
syntheticExternalWriteBoundary.pass = passObject(syntheticExternalWriteBoundary);

const approvalPayload = { subject: 'sensitive-action', amountCents: 12500, policyVersion: 'synthetic-policy-v1', sourceSnapshot: 'snapshot-001' };
const digestA = sha256Canonical({ payload: approvalPayload, approvalScope: 'operational', nonce: 'co20' });
const digestB = sha256Canonical({ nonce: 'co20', approvalScope: 'operational', payload: { sourceSnapshot: 'snapshot-001', policyVersion: 'synthetic-policy-v1', amountCents: 12500, subject: 'sensitive-action' } });
const digestChanged = sha256Canonical({ payload: { ...approvalPayload, amountCents: 12501 }, approvalScope: 'operational', nonce: 'co20' });
const store = new InMemoryIntegrationIdempotencyStore();
let externalEffectWrites = 0;
const idempotentInput = {
  store,
  scope: 'co20-external-effect',
  idempotencyKey: 'co20-external-effect-001',
  request: approvalPayload,
  operation: async () => {
    externalEffectWrites += 1;
    return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: { effectId: 'synthetic-effect-001' } };
  }
};
const first = await executeIdempotentIntegrationOperation(idempotentInput);
const retry = await executeIdempotentIntegrationOperation(idempotentInput);
const mutationRejected = await throwsMatching(() => executeIdempotentIntegrationOperation({ ...idempotentInput, request: { ...approvalPayload, amountCents: 12501 } }), /idempotency key conflict/);
const payloadDigestAndEffectBoundaryPrimitive = {
  digestOrderIndependent: digestA === digestB,
  digestChangesWithMaterialPayload: digestA !== digestChanged,
  requestFingerprintUsesCanonicalDigest: integrationRequestFingerprint(approvalPayload) === sha256Canonical(approvalPayload),
  firstEffectExecuted: first.replayed === false,
  retryReplayedWithoutDuplicateEffect: retry.replayed === true && externalEffectWrites === 1,
  sameKeyMutationRejected: mutationRejected,
  developmentStoreBoundaryDeclared: store.developmentOnly === true
};
payloadDigestAndEffectBoundaryPrimitive.pass = passObject(payloadDigestAndEffectBoundaryPrimitive);

const privateDocumentSecurityBoundary = {
  ordinaryPdfClean: scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\nplain synthetic pdf\n%%EOF')).status === 'clean',
  executablePrefixInfected: scanDocumentBytesLocally('text/plain', Buffer.from('MZ executable prefix')).status === 'infected',
  elfPrefixInfected: scanDocumentBytesLocally('application/octet-stream', Buffer.from([0x7f,0x45,0x4c,0x46,0x00])).status === 'infected',
  activePdfSuspicious: scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\n/JavaScript /OpenAction\n%%EOF')).status === 'suspicious',
  cleanResultHonestlyNotesProductionScanningUnconfigured: scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\nplain\n%%EOF')).detail.includes('production malware scanning remains unconfigured')
};
privateDocumentSecurityBoundary.pass = passObject(privateDocumentSecurityBoundary);

const hybrid = fs.readFileSync('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', 'utf8');
const productionReadiness = fs.readFileSync('docs/PRODUCTION_READINESS.md', 'utf8');
const controlledPilot = fs.existsSync('docs/CONTROLLED_PILOT_PLAN.md') ? fs.readFileSync('docs/CONTROLLED_PILOT_PLAN.md', 'utf8') : '';
const designOnlyAndProductionGateBoundary = {
  hybridContractExplicitlyDesignOnly: hybrid.includes('Binding posture:** design-only') && hybrid.includes('authorizes no schema migration'),
  l4NeverOverridesGatesDocumented: hybrid.includes('L4 automation never overrides these gates'),
  autonomousClassificationProhibitedDocumented: hybrid.includes('No automated classification or employment decision'),
  duplicateReplayNonDuplicationDocumented: hybrid.includes('Replay of the same key updates/reconciles the same canonical object; it never creates duplicate economic effects'),
  productionSecurityEvidenceRequired: productionReadiness.includes('security approval for infrastructure') && productionReadiness.includes('access provisioning'),
  controlledPilotPlanPresent: controlledPilot.length > 1000,
  externalGateSourcesCorroborated: acceptanceFrameworkItems.every((item) => item.source.startsWith('docs/'))
};
designOnlyAndProductionGateBoundary.pass = passObject(designOnlyAndProductionGateBoundary);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure/static adjacent CO20 assurance controls; no autonomous recipe runtime, durable execution state machine, production kill switch, credential revocation runtime, database, browser, or external professional approval certified',
  positiveControls: {
    externalApprovalEvidenceBoundary,
    syntheticExternalWriteBoundary,
    payloadDigestAndEffectBoundaryPrimitive,
    privateDocumentSecurityBoundary,
    designOnlyAndProductionGateBoundary
  },
  observations: {
    interpretationBoundary: 'These controls verify external-gate framing, mock-only integration boundaries, canonical digest/idempotency primitives, local document scanning heuristics, and explicit design-only documentation. They do not implement or certify the CO20 autonomy contract, canonical recipe registry, event envelope, durable execution state machine, transactional outbox, worker leases, organization/recipe kill switch, credential revocation runtime, or outcome/value ledger.',
    exactCo20AcceptanceObjectsNotCertifiedHere: [
      'L0-L4 recipe classes and autonomy matrix',
      'versioned recipe registry bound to capability/risk/rollback',
      'canonical event envelope and deduplication across the full execution lifecycle',
      'durable detected-through-outcome-measured execution state machine',
      'transactional outbox, worker leases, and business effect IDs',
      'organization/recipe kill switch stopping queued work and revoking credentials',
      'unknown external result recovery and approved compensation plans',
      'approval digest binding with expiry and policy version reapproval',
      'opportunity versus earned revenue value ledger and shared benefit IDs',
      'CPA/counsel/security/infrastructure execution evidence'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);
fs.writeFileSync('lane-evidence/dana/probe-output/co20-assurance-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co20-assurance-positive.json', pass: result.pass }));
