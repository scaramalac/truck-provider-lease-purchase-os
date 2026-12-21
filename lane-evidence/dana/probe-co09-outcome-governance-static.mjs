import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js)$/.test(file));
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const canonicalNeedles = [
  'duplicated load/payment',
  'duplicate load/payment',
  'late adjustment',
  'reserve variance',
  'cross-tenant cache',
  'cross-tenant queue',
  'missing cost',
  'unauthorized action',
  'requirements→fixtures→command→SHA→result→reviewer',
  'ingestion freshness',
  'failed reconciliation jobs',
  'queue lag',
  'repeat-safe reprocessing',
  'financial calculation version provenance',
  'tenant-scoped AI quotas',
  'AI quota exceeded',
  'immutable balances',
  'evidence hashes',
  'RPO/RTO',
  'bounded error',
  'unbilled detention',
  'disputed contractor deduction',
  'unresolved reserve variance',
  'unsafe load recommendation',
  'affiliated partner proposal',
  'unsupported provider',
  'truth exceptions',
  'validating load contribution',
  'assigning actions',
  'recording outcomes',
  'baseline windows',
  'eligible loads',
  'data coverage',
  'shadow calculations',
  'independent accounting',
  'carrier contribution',
  'contractor net before tax',
  'comparison populations',
  'affiliated reference evidence',
  'external validation',
  'negative contractor outcome',
  'stop/rollback trigger',
  'identical loaded miles',
  'threat model',
  'cross-tenant APIs',
  'cross-tenant jobs',
  'vector retrieval',
  'privilege escalation',
  'audit tamper',
  'duplicate posting',
  'malicious source content',
  'approval bypass',
  'secret leakage',
  'missing data results unavailable',
  'outcome ledger',
  'customer value ledger',
  'shadow settlement',
  'subscription cost',
  'causal attribution',
  'overlap prevention'
];

function scanFiles(files) {
  const counts = Object.fromEntries(canonicalNeedles.map((needle) => [needle, 0]));
  const hitFiles = Object.fromEntries(canonicalNeedles.map((needle) => [needle, []]));
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lower = text.toLowerCase();
    for (const needle of canonicalNeedles) {
      if (lower.includes(needle.toLowerCase())) {
        counts[needle] += 1;
        hitFiles[needle].push(file);
      }
    }
  }
  return { counts, hitFiles };
}

const productScan = scanFiles(productFiles);
const docsScan = scanFiles(docFiles);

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

const productCooccurrence = cooccurrence(productFiles, {
  outcomeLedgerImplementation: ['outcome', 'subscription', 'attribution', 'overlap'],
  pilotOutcomeEvidence: ['baseline', 'shadow', 'independent', 'comparison'],
  analyticsResilienceImplementation: ['freshness', 'queue', 'reprocessing', 'provenance', 'quota'],
  sopTabletopEvidence: ['unbilled detention', 'disputed contractor deduction', 'unresolved reserve variance', 'unsafe load recommendation'],
  unifiedAuditFixtureMatrix: ['duplicated load', 'late adjustment', 'reserve variance', 'missing cost', 'unauthorized action']
});
const docsCooccurrence = cooccurrence(docFiles, {
  outcomeLedgerDesign: ['outcome', 'subscription', 'attribution', 'overlap'],
  pilotOutcomePlan: ['baseline', 'shadow', 'independent', 'comparison'],
  analyticsResiliencePlan: ['freshness', 'queue', 'reprocessing', 'provenance', 'quota'],
  sopTabletopPlan: ['unbilled detention', 'disputed contractor deduction', 'unresolved reserve variance', 'unsafe load recommendation'],
  unifiedAuditFixtureMatrixPlan: ['duplicated load', 'late adjustment', 'reserve variance', 'missing cost', 'unauthorized action']
});

const expectedAdjacentSurfaces = {
  pilotOperationsAndRollback: [
    { file: 'lib/operations/business-systems.ts', needles: ['acceptanceFrameworkItems', 'evaluateOperationalReadiness', 'syntheticPilotWaves', 'pilotStopWorkCriteria', 'No pilot activation'] },
    { file: 'lib/operations/pilot-operations.ts', needles: ['dailyPilotControlDefinitions', 'weeklyPilotControlDefinitions', 'transitionPilotControl', 'pilotExceptionTaxonomy', 'evaluateMandatoryStopWork', 'evaluateWavePromotionEligibility'] },
    { file: 'lib/operations/pilot-rollout.ts', needles: ['rollbackEvidenceRequirements', 'evaluateSyntheticRollbackDrill', 'rollback-financial-position-reconciliation-snapshot', 'not pilot authorization'] },
    { file: 'tests/unit/operations-business-systems.test.ts', needles: ['management acceptance framework', 'operational readiness workflow', 'synthetic pilot workflow'] },
    { file: 'tests/unit/operations-pilot-operations.test.ts', needles: ['blocks execution during stop-work', 'wave promotion eligibility', 'mandatory stop-work'] },
    { file: 'tests/unit/operations-pilot-rollout.test.ts', needles: ['synthetic rollback drill evaluation', 'requires every rollback action before completion', 'active mandatory stop-work criteria require a pause or stop decision'] }
  ],
  pilotAndSopDocs: [
    { file: 'docs/CONTROLLED_PILOT_PLAN.md', needles: ['Non-negotiable entry criteria', 'Pilot population and phasing', 'Weekly operating rhythm', 'Stop-work criteria', 'Pilot exit review', 'Evidence retention'] },
    { file: 'docs/phase16-pilot-operations-plan.md', needles: ['Cohort diversity requirements', 'Rollback triggers and procedures', 'Weekly operations review cadence', 'Success and halt metrics', 'Evidence preservation for first live settlements'] },
    { file: 'docs/settlement-processing-sop.md', needles: ['Settlement Processing SOP', 'Boundary: this SOP documents the implemented synthetic system'] },
    { file: 'docs/runbooks/dispute-handling.md', needles: ['dispute', 'resolution_proposed'] },
    { file: 'docs/runbooks/settlement-operations.md', needles: ['settlement', 'reconciliation'] }
  ],
  releaseAuditAndValidation: [
    { file: 'docs/PHASE12_RELEASE_AUDIT.md', needles: ['tamper-evident GitHub Actions artifact', 'exact run, attempt and checkout SHA', 'independent integrated evidence on the exact final release-candidate commit'] },
    { file: 'lib/integrated-validation-collector.ts', needles: ['exactCandidateOnly', 'hostTimeoutRule', 'executor-not-implemented', 'never pass, never fail', 'artifact-path uniqueness'] },
    { file: 'lib/integrated-validation-gate.ts', needles: ['evaluateIntegratedValidationPack', 'IV-NONVACUITY', 'transaction isolation/rollback semantics'] },
    { file: 'tests/unit/integrated-validation-collector.test.ts', needles: ['probes without executors emit explicit inconclusive', 'never fabricated pass', 'hash-bound witness artifacts'] },
    { file: 'tests/unit/integrated-validation-gate.test.ts', needles: ['positive control: fully valid pack evaluates pass', 'wrong candidate SHA fails closed', 'artifact hash mismatch fails closed'] }
  ],
  resilienceMonitoringAndRestore: [
    { file: 'docs/PHASE13_SECRETS_MONITORING_COST.md', needles: ['monitoring design', 'Cost model', 'monthly spend versus approved ceiling', 'no row contents or personal data'] },
    { file: 'docs/phase13-production-infrastructure-spec.md', needles: ['backup', 'restore', 'monitoring', 'settlement integrity'] },
    { file: 'scripts/backup-restore-test.ts', needles: ['refuses a non-local database host', 'refuses production mode', 'pg_restore', 'restored'] },
    { file: 'docs/BACKUP_RESTORE.md', needles: ['restore', 'verification'] }
  ],
  securityQuality: [
    { file: 'docs/phase19-extreme-qa-plan.md', needles: ['Tenant-isolation adversarial testing', 'Financial-invariant adversarial testing', 'Penetration-test scope', 'Chaos and failure-injection scenarios', 'Audit-chain tamper-evidence verification drills', 'Entry criteria'] },
    { file: 'docs/SECURITY_ASSESSMENT.md', needles: ['Implemented and verified controls', 'Important limits', 'Production security requirements before pilot', 'not a production security certification'] },
    { file: 'docs/INTEGRATION_SECURITY_INFRASTRUCTURE.md', needles: ['Raw credential values are rejected', 'production_writeback_enabled = false', 'Audit tamper evidence', 'not independent immutable storage'] }
  ]
};

const surfaceResults = {};
let missingExpectedSurfaceNeedleCount = 0;
const missingExpectedSurfaceNeedles = [];
for (const [group, rows] of Object.entries(expectedAdjacentSurfaces)) {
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

const productTotal = Object.values(productScan.counts).reduce((sum, count) => sum + count, 0);
const docsTotal = Object.values(docsScan.counts).reduce((sum, count) => sum + count, 0);
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static exact/co-occurrence scan only; exact zero-hit vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/restore/pilot behavior not executed',
  scanned: { productFileCount: productFiles.length, docsFileCount: docFiles.length },
  canonicalNeedleHitCounts: { product: productScan.counts, docs: docsScan.counts },
  canonicalNeedleHitFiles: { product: productScan.hitFiles, docs: docsScan.hitFiles },
  cooccurrenceFiles: { product: productCooccurrence, docs: docsCooccurrence },
  expectedAdjacentSurfaces: surfaceResults,
  summary: {
    productCanonicalNeedleTotalHits: productTotal,
    docsCanonicalNeedleTotalHits: docsTotal,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    productOutcomeCooccurrenceCount: productCooccurrence.outcomeLedgerImplementation.length,
    productPilotOutcomeCooccurrenceCount: productCooccurrence.pilotOutcomeEvidence.length,
    productAnalyticsResilienceCooccurrenceCount: productCooccurrence.analyticsResilienceImplementation.length,
    docsOutcomeCooccurrenceCount: docsCooccurrence.outcomeLedgerDesign.length,
    docsPilotOutcomeCooccurrenceCount: docsCooccurrence.pilotOutcomePlan.length,
    docsAnalyticsResilienceCooccurrenceCount: docsCooccurrence.analyticsResiliencePlan.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co09-outcome-governance-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co09-outcome-governance-static.json', productFileCount: productFiles.length, docsFileCount: docFiles.length, productCanonicalNeedleTotalHits: productTotal, docsCanonicalNeedleTotalHits: docsTotal, missingExpectedSurfaceNeedleCount }));
