import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js|json)$/.test(file));
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const acceptanceNeedles = [
  'autonomy contract',
  'recipe registry',
  'versioned recipe registry',
  'canonical recipe',
  'l0 observe only',
  'l4 execute',
  'autonomy matrix',
  'event envelope',
  'durable execution state machine',
  'detected evaluated approved queued executing verified reconciled',
  'outcome measured',
  'transactional outbox',
  'worker lease',
  'worker leases',
  'business effect id',
  'organization and recipe kill switch',
  'recipe kill switch',
  'stop queued work',
  'revoke credentials',
  'unknown external result',
  'manual reconciliation queue',
  'approved compensation plan',
  'irreversible actions are not eligible',
  'dry run does not mutate',
  'payload digest',
  'source snapshot',
  'policy version',
  'per-action allowlist',
  'entitlement grants recipe availability',
  'opportunity estimate is not earned revenue',
  'opportunity estimate ≠ earned revenue',
  'shared benefit ids',
  'customer net total value',
  'annualized benefit',
  'classification/financial/safety/legal gates',
  'dual approval',
  'segregation of duties'
];

function scanNeedles(files, needles) {
  const counts = Object.fromEntries(needles.map((needle) => [needle, 0]));
  const hitFiles = Object.fromEntries(needles.map((needle) => [needle, []]));
  for (const file of files) {
    const lower = fs.readFileSync(file, 'utf8').toLowerCase();
    for (const needle of needles) {
      if (lower.includes(needle.toLowerCase())) {
        counts[needle] += 1;
        hitFiles[needle].push(file);
      }
    }
  }
  return { counts, hitFiles };
}

function cooccurrence(files, needleSets) {
  const result = {};
  for (const [name, needles] of Object.entries(needleSets)) {
    result[name] = [];
    for (const file of files) {
      const lower = fs.readFileSync(file, 'utf8').toLowerCase();
      if (needles.every((needle) => lower.includes(needle.toLowerCase()))) result[name].push(file);
    }
  }
  return result;
}

function regexCooccurrence(files, needleSets) {
  const result = {};
  for (const [name, patterns] of Object.entries(needleSets)) {
    result[name] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      if (patterns.every((pattern) => pattern.test(text))) result[name].push(file);
    }
  }
  return result;
}

const productScan = scanNeedles(productFiles, acceptanceNeedles);
const docsScan = scanNeedles(docFiles, acceptanceNeedles);
const productCooccurrence = cooccurrence(productFiles, {
  recipeRegistryImplementation: ['recipe', 'registry', 'version', 'risk'],
  autonomyLevelImplementation: ['autonomy', 'l0', 'l4', 'approval'],
  eventEnvelopeImplementation: ['event', 'envelope', 'dedup', 'payload'],
  durableExecutionStateMachineImplementation: ['detected', 'evaluated', 'queued', 'executing', 'verified', 'reconciled'],
  transactionalOutboxImplementation: ['outbox', 'lease', 'retry', 'idempotency'],
  killSwitchImplementation: ['kill', 'switch', 'queued', 'credential'],
  unknownExternalResultRecoveryImplementation: ['unknown external result', 'manual reconciliation', 'compensation'],
  approvalDigestBindingImplementation: ['approval', 'payload', 'digest', 'policy'],
  outcomeValueLedgerImplementation: ['opportunity', 'earned', 'revenue', 'benefit'],
  recipeEntitlementImplementation: ['entitlement', 'recipe', 'capability']
});
Object.assign(productCooccurrence, regexCooccurrence(productFiles, {
  autonomyLevelImplementationRegex: [/autonomy/i, /\bL0\b/, /\bL4\b/, /approval/i],
  durableExecutionStateMachineRegex: [/detected/i, /evaluated/i, /queued/i, /executing/i, /verified/i, /reconciled/i],
  killSwitchRegex: [/kill.?switch/i, /queued/i, /credential/i],
  exactApprovalDigestPolicyBindingRegex: [/approval/i, /payload[ _-]?(digest|hash)/i, /policy[ _-]?version/i, /recipe|autonom|external action/i]
}));
const docsCooccurrence = cooccurrence(docFiles, {
  recipeRegistryPlan: ['recipe', 'registry', 'version', 'risk'],
  autonomyLevelPlan: ['autonomy', 'l0', 'l4', 'approval'],
  executionRuntimePlan: ['outbox', 'worker', 'lease', 'idempotency'],
  valueLedgerPlan: ['opportunity', 'earned', 'revenue', 'benefit']
});
Object.assign(docsCooccurrence, regexCooccurrence(docFiles, {
  autonomyLevelPlanRegex: [/autonomy/i, /\bL0\b/, /\bL4\b/, /approval/i],
  killSwitchPlanRegex: [/kill.?switch/i, /queued/i, /credential/i]
}));

const expectedSurfaces = {
  externalAcceptanceGateAdjacent: [
    { file: 'lib/operations/business-systems.ts', needles: ['ACC-LGL-001', 'ACC-SEC-001', 'ACC-MGT-001', 'activationBoundary', 'evaluateOperationalReadiness', 'pilotStopWorkCriteria'] },
    { file: 'tests/unit/operations-business-systems.test.ts', needles: ['uses unique evidence-bound external approval items', 'keeps pilot authorization blocked when only UAT signoff is missing', 'preserves controlled population and duration limits'] },
    { file: 'docs/PRODUCTION_READINESS.md', needles: ['security approval for infrastructure', 'access provisioning', 'restore drill'] },
    { file: 'docs/CONTROLLED_PILOT_PLAN.md', needles: ['counsel', 'pilot'] }
  ],
  syntheticExternalWriteBoundary: [
    { file: 'lib/integrations/mock-providers.ts', needles: ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false', 'synthetic mock provider is disabled outside development'] },
    { file: 'lib/integrations/contracts.ts', needles: ['productionWritebackEnabled', 'mockOnly', 'idempotencyRequired'] },
    { file: 'tests/unit/integration-provider-contracts.test.ts', needles: ['productionWritebackEnabled', 'mockOnly', 'productionActivated'] }
  ],
  digestIdempotencyAdjacent: [
    { file: 'lib/canonical-json.ts', needles: ['canonicalJson', 'sha256Canonical'] },
    { file: 'lib/integrations/idempotency.ts', needles: ['integrationRequestFingerprint', 'integration idempotency key conflict', 'runExclusive', 'Real adapter stores must make'] },
    { file: 'tests/unit/integration-provider-contracts.test.ts', needles: ['executeIdempotentIntegrationOperation', 'rejects.toThrow(/conflict/)'] }
  ],
  approvalLifecycleAdjacent: [
    { file: 'lib/evidence/approval-primitives.ts', needles: ['recordApprovalEvent', 'event_payload_hash', 'approval.event_idempotency_conflict', 'sha256Canonical'] },
    { file: 'db/migrations/0158z_approval_keying_lineage_bounds.sql', needles: ['review requires an actor distinct from the preparer', 'approval decision requires an actor distinct from the reviewer', 'high-impact approval requires typed evidence'] },
    { file: 'tests/unit/evidence-approval-primitives.test.ts', needles: ['enforces approval lifecycle ordering, actor independence, high-impact evidence, correction lineage, and idempotent retry', 'same key reused across a lifecycle stage'] }
  ],
  documentSecurityAdjacent: [
    { file: 'lib/storage.ts', needles: ['scanDocumentBytesLocally', 'Executable binary signature detected', 'production malware scanning remains unconfigured'] },
    { file: 'tests/unit/document-security.test.ts', needles: ['quarantine-classifies executable signatures and active PDF content', 'private,no-store', 'constrains redline slugs'] }
  ],
  hybridDesignBoundary: [
    { file: 'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', needles: ['Binding posture:** design-only', 'L4 automation never overrides these gates', 'No automated classification or employment decision', 'never creates duplicate economic effects'] }
  ]
};

const surfaceResults = {};
let missingExpectedSurfaceNeedleCount = 0;
const missingExpectedSurfaceNeedles = [];
for (const [group, rows] of Object.entries(expectedSurfaces)) {
  surfaceResults[group] = rows.map(({ file, needles }) => {
    if (!fs.existsSync(file)) {
      missingExpectedSurfaceNeedleCount += needles.length;
      missingExpectedSurfaceNeedles.push(...needles.map((needle) => ({ group, file, needle })));
      return { file, exists: false, missingNeedles: needles };
    }
    const buffer = fs.readFileSync(file);
    const text = buffer.toString('utf8');
    const lower = text.toLowerCase();
    const lines = text.split(/\r?\n/);
    const missingNeedles = needles.filter((needle) => !lower.includes(needle.toLowerCase()));
    const hits = {};
    for (const needle of needles.filter((needle) => !missingNeedles.includes(needle))) {
      hits[needle] = lines.flatMap((line, index) => line.toLowerCase().includes(needle.toLowerCase()) ? [index + 1] : []).slice(0, 8);
    }
    missingExpectedSurfaceNeedleCount += missingNeedles.length;
    missingExpectedSurfaceNeedles.push(...missingNeedles.map((needle) => ({ group, file, needle })));
    return { file, exists: true, sha256: sha256(buffer), bytes: buffer.length, hits, missingNeedles };
  });
}

const implementationAcceptanceTotal = Object.values(productScan.counts).reduce((sum, count) => sum + count, 0);
const docsAcceptanceTotal = Object.values(docsScan.counts).reduce((sum, count) => sum + count, 0);
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal/co-occurrence scan only; zero-hit vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser/professional-review behavior not executed',
  scanned: { implementationFileCount: productFiles.length, docsFileCount: docFiles.length },
  co20AcceptanceNeedleHitCounts: { implementation: productScan.counts, docs: docsScan.counts },
  co20AcceptanceNeedleHitFiles: { implementation: productScan.hitFiles, docs: docsScan.hitFiles },
  cooccurrenceFiles: { implementation: productCooccurrence, docs: docsCooccurrence },
  expectedSurfaces: surfaceResults,
  summary: {
    implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal,
    docsAcceptanceLiteralTotalHits: docsAcceptanceTotal,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    implementationRecipeRegistryCooccurrenceCount: productCooccurrence.recipeRegistryImplementation.length,
    implementationAutonomyLevelRegexCount: productCooccurrence.autonomyLevelImplementationRegex.length,
    implementationEventEnvelopeCooccurrenceCount: productCooccurrence.eventEnvelopeImplementation.length,
    implementationDurableExecutionStateMachineRegexCount: productCooccurrence.durableExecutionStateMachineRegex.length,
    implementationTransactionalOutboxCooccurrenceCount: productCooccurrence.transactionalOutboxImplementation.length,
    implementationKillSwitchRegexCount: productCooccurrence.killSwitchRegex.length,
    implementationUnknownExternalResultRecoveryCount: productCooccurrence.unknownExternalResultRecoveryImplementation.length,
    implementationApprovalDigestBindingCount: productCooccurrence.approvalDigestBindingImplementation.length,
    implementationExactApprovalDigestPolicyBindingRegexCount: productCooccurrence.exactApprovalDigestPolicyBindingRegex.length,
    implementationOutcomeValueLedgerCount: productCooccurrence.outcomeValueLedgerImplementation.length,
    docsRecipeRegistryPlanCount: docsCooccurrence.recipeRegistryPlan.length,
    docsAutonomyLevelPlanRegexCount: docsCooccurrence.autonomyLevelPlanRegex.length,
    docsExecutionRuntimePlanCount: docsCooccurrence.executionRuntimePlan.length,
    docsValueLedgerPlanCount: docsCooccurrence.valueLedgerPlan.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co20-assurance-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co20-assurance-static.json', implementationFileCount: productFiles.length, docsFileCount: docFiles.length, implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal, docsAcceptanceLiteralTotalHits: docsAcceptanceTotal, missingExpectedSurfaceNeedleCount, cooccurrence: { recipeRegistry: productCooccurrence.recipeRegistryImplementation.length, autonomyRegex: productCooccurrence.autonomyLevelImplementationRegex.length, stateMachineRegex: productCooccurrence.durableExecutionStateMachineRegex.length, outbox: productCooccurrence.transactionalOutboxImplementation.length, killSwitchRegex: productCooccurrence.killSwitchRegex.length, approvalDigest: productCooccurrence.approvalDigestBindingImplementation.length, valueLedger: productCooccurrence.outcomeValueLedgerImplementation.length } }));
