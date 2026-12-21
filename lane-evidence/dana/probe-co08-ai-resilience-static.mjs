import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js|json)$/.test(file));
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const acceptanceNeedles = [
  'observable ingestion freshness',
  'ingestion freshness',
  'failed reconciliation jobs',
  'queue lag',
  'repeat-safe reprocessing',
  'financial calculation version provenance',
  'cost budgets',
  'tenant-scoped ai quotas',
  'tenant-scoped ai',
  'ai quota exceeded',
  'unbounded spend',
  'calculation snapshot recovery',
  'audit continuity',
  'ai executive advisory',
  'executive advisory department',
  'vector retrieval',
  'ai retrieval cannot cross',
  'two tenants with same load number',
  'feature flag off denies transaction route',
  'tenant deletion and provider revoke',
  'commercial intelligence-only customer',
  'commercial capability/entitlement matrix',
  'cross-company ip register'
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

const productScan = scanNeedles(productFiles, acceptanceNeedles);
const docsScan = scanNeedles(docFiles, acceptanceNeedles);
const productCooccurrence = cooccurrence(productFiles, {
  analyticsFreshnessQueueImplementation: ['ingestion', 'freshness', 'queue', 'lag'],
  failedReconciliationJobObservabilityImplementation: ['failed', 'reconciliation', 'job', 'alert'],
  aiCostBudgetImplementation: ['ai', 'cost', 'budget'],
  aiTenantQuotaImplementation: ['ai', 'quota', 'tenant'],
  llmVectorRetrievalImplementation: ['llm', 'vector', 'retrieval'],
  calculationSnapshotRecoveryImplementation: ['calculation', 'snapshot', 'recovery'],
  integrationRepeatSafeImplementation: ['idempotency', 'retry', 'replayed'],
  calculationProvenanceImplementation: ['stablecalculationhash', 'calculation_hash', 'policy_version'],
  restoreImplementation: ['backup', 'restore', 'sha256', 'temporary']
});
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

const aiRegexCooccurrence = regexCooccurrence(productFiles, {
  aiCostBudgetImplementation: [/ai/i, /cost/i, /budget/i],
  aiTenantQuotaImplementation: [/ai/i, /quota/i, /tenant/i],
  llmVectorRetrievalImplementation: [/llm/i, /vector/i, /retrieval/i]
});
productCooccurrence.aiCostBudgetImplementation = aiRegexCooccurrence.aiCostBudgetImplementation;
productCooccurrence.aiTenantQuotaImplementation = aiRegexCooccurrence.aiTenantQuotaImplementation;
productCooccurrence.llmVectorRetrievalImplementation = aiRegexCooccurrence.llmVectorRetrievalImplementation;

const docsCooccurrence = cooccurrence(docFiles, {
  analyticsFreshnessQueuePlan: ['ingestion', 'freshness', 'queue', 'lag'],
  failedReconciliationJobObservabilityPlan: ['failed', 'reconciliation', 'job', 'alert'],
  restoreRpoRtoPlan: ['restore', 'rpo', 'rto'],
  loggingScrubPlan: ['scrub secrets', 'mfa', 'bank', 'document contents']
});
const docsAiRegexCooccurrence = regexCooccurrence(docFiles, {
  aiCostBudgetPlan: [/ai/i, /cost/i, /budget/i],
  aiTenantQuotaPlan: [/ai/i, /quota/i, /tenant/i],
  llmVectorRetrievalPlan: [/llm/i, /vector/i, /retrieval/i]
});
Object.assign(docsCooccurrence, docsAiRegexCooccurrence);

const expectedSurfaces = {
  repeatSafeIntegrationAdjacent: [
    { file: 'lib/integrations/idempotency.ts', needles: ['executeIdempotentIntegrationOperation', 'runExclusive', 'integration idempotency key conflict', 'replayed'] },
    { file: 'lib/integrations/retry-executor.ts', needles: ['executeIntegrationOperationWithRetry', 'retryAfterMs', 'maxDelayMs', 'shouldRetryIntegrationResult'] },
    { file: 'lib/integrations/retry.ts', needles: ['syntheticIntegrationRetryPolicy', 'integrationRetryDelayMs', 'shouldRetryIntegrationResult'] },
    { file: 'tests/unit/integration-contract-runner.test.ts', needles: ['executeIntegrationOperationWithRetry', 'retries retryable operation results with capped application-owned delays', 'does not retry permanent operation failures'] }
  ],
  calculationProvenanceAndAnalyticsAdjacent: [
    { file: 'lib/performance/scoring.ts', needles: ['stableCalculationHash', 'missing data is never treated as zero', 'validateDefaultPolicy', 'calculateComposite'] },
    { file: 'lib/performance/calculation-service.ts', needles: ['calculationHash', 'policyVersionId', 'snapshotsAlreadyExisting'] },
    { file: 'lib/performance/analytics.ts', needles: ['pearsonCorrelation', 'insufficient comparable data', 'estimatePerformanceBenefit'] },
    { file: 'tests/unit/performance-scoring.test.ts', needles: ['produces deterministic calculation hashes independent of object key order', 'marks substantial missing data provisional or insufficient', 'withholds missing, disputed, under-investigation and insufficient-exposure metrics'] },
    { file: 'tests/unit/performance-analytics.test.ts', needles: ['calculates deterministic Pearson correlations and insufficient-data states', 'keeps forecast benefit components separate from actual profit'] },
    { file: 'db/migrations/0098_performance_intelligence_foundation.sql', needles: ['calculation_hash text not null', 'policy_version_id'] }
  ],
  boundedExportAdjacent: [
    { file: 'lib/export-governance.ts', needles: ['controlledExportRateLimits', 'controlledExportScopeCaps', 'rate_limited', 'scope_exceeded', 'grain_forbidden'] },
    { file: 'tests/unit/export-governance.test.ts', needles: ['rate limits bind at the role threshold with exact boundaries', 'row scope caps bind per role and grain with exact boundaries', 'non-integer or negative row counts fail closed'] }
  ],
  restoreResilienceAdjacent: [
    { file: 'scripts/backup-restore-test.ts', needles: ['backup restore test refuses a non-local database host', 'backup restore test refuses production mode', 'database table fingerprints differ after temporary-database restoration', 'cross-referential coherence verified last'] },
    { file: 'docs/BACKUP_RESTORE.md', needles: ['Database verification first', 'Cross-referential coherence last', 'not a substitute for production point-in-time recovery'] },
    { file: 'docs/phase13-production-infrastructure-spec.md', needles: ['sensitive-data scrubbing', 'monthly estimate versus approved ceiling', 'RTO/RPO are demonstrated only by restore drills, not by vendor feature claims', 'no row payloads, credentials, document contents, bank details, MFA material'] }
  ],
  tenantSecurityOverlapAdjacent: [
    { file: 'docs/phase18-bi-saas-architecture-spec.md', needles: ['single-carrier in operation', 'no cross-tenant aggregate table may exist in the single-carrier phase', 'tenant-isolation adversarial suite'] },
    { file: 'docs/phase19-extreme-qa-plan.md', needles: ['Cross-organization reads', 'Cross-organization writes', 'RLS bypass probing', 'synthetic-data-only environments'] },
    { file: 'lib/auth/session.ts', needles: ['auth_select_session_organization($1,$2)', 'auth_session_access_context($1,$2)'] },
    { file: 'db/migrations/0230_auth_control_plane_forced_rls.sql', needles: ['force row level security', 'migration_owner_control_plane'] }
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

const productAcceptanceTotal = Object.values(productScan.counts).reduce((sum, count) => sum + count, 0);
const docsAcceptanceTotal = Object.values(docsScan.counts).reduce((sum, count) => sum + count, 0);
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal/co-occurrence scan only; zero-hit vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser behavior not executed',
  scanned: { implementationFileCount: productFiles.length, docsFileCount: docFiles.length },
  co08AcceptanceNeedleHitCounts: { implementation: productScan.counts, docs: docsScan.counts },
  co08AcceptanceNeedleHitFiles: { implementation: productScan.hitFiles, docs: docsScan.hitFiles },
  cooccurrenceFiles: { implementation: productCooccurrence, docs: docsCooccurrence },
  expectedSurfaces: surfaceResults,
  summary: {
    implementationAcceptanceLiteralTotalHits: productAcceptanceTotal,
    docsAcceptanceLiteralTotalHits: docsAcceptanceTotal,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    implementationAnalyticsFreshnessQueueCooccurrenceCount: productCooccurrence.analyticsFreshnessQueueImplementation.length,
    implementationFailedReconciliationJobObservabilityCooccurrenceCount: productCooccurrence.failedReconciliationJobObservabilityImplementation.length,
    implementationAiCostBudgetCooccurrenceCount: productCooccurrence.aiCostBudgetImplementation.length,
    implementationAiTenantQuotaCooccurrenceCount: productCooccurrence.aiTenantQuotaImplementation.length,
    implementationLlmVectorRetrievalCooccurrenceCount: productCooccurrence.llmVectorRetrievalImplementation.length,
    implementationIntegrationRepeatSafeCooccurrenceCount: productCooccurrence.integrationRepeatSafeImplementation.length,
    implementationCalculationProvenanceCooccurrenceCount: productCooccurrence.calculationProvenanceImplementation.length,
    implementationRestoreCooccurrenceCount: productCooccurrence.restoreImplementation.length,
    docsRestoreRpoRtoPlanCount: docsCooccurrence.restoreRpoRtoPlan.length,
    docsLoggingScrubPlanCount: docsCooccurrence.loggingScrubPlan.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co08-ai-resilience-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co08-ai-resilience-static.json', implementationFileCount: productFiles.length, docsFileCount: docFiles.length, implementationAcceptanceLiteralTotalHits: productAcceptanceTotal, docsAcceptanceLiteralTotalHits: docsAcceptanceTotal, missingExpectedSurfaceNeedleCount, cooccurrence: { analyticsFreshnessQueue: productCooccurrence.analyticsFreshnessQueueImplementation.length, aiCostBudget: productCooccurrence.aiCostBudgetImplementation.length, aiTenantQuota: productCooccurrence.aiTenantQuotaImplementation.length, integrationRepeatSafe: productCooccurrence.integrationRepeatSafeImplementation.length, calculationProvenance: productCooccurrence.calculationProvenanceImplementation.length, restore: productCooccurrence.restoreImplementation.length } }));
