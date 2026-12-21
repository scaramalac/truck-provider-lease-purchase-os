import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const lsTree = (tree, extensions) => execSync(`git ls-files ${tree}`, { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean).filter((file) => fs.existsSync(file) && extensions.some((extension) => file.endsWith(extension)));

const productFiles = [
  ...lsTree('app', ['.ts', '.tsx', '.js', '.mts', '.json']),
  ...lsTree('lib', ['.ts', '.tsx', '.js', '.mts', '.json']),
  ...lsTree('db', ['.sql', '.json']),
  ...lsTree('scripts', ['.ts', '.mts', '.js', '.mjs', '.json']),
  ...lsTree('tests', ['.ts', '.tsx', '.js', '.mts', '.json'])
];
const legalPackageFiles = lsTree('legal-package', ['.html', '.md', '.txt', '.json', '.diff']);
const implementationFiles = [...new Set([...productFiles, ...legalPackageFiles])];
const docFiles = lsTree('docs', ['.md', '.csv', '.txt']);

const acceptanceNeedles = [
  'shared finance and outcome ledger',
  'outcome/value ledger',
  'estimate, verified action, observed outcome, and causal attribution',
  'estimate versus verified action',
  'actual contribution recovered',
  'actual cost avoided',
  'cash timing value',
  'capacity value',
  'realized cash savings',
  'customer net value',
  'total customer value',
  'subscription cost',
  'incremental execution cost',
  'implementation cost',
  'partner cost',
  'adverse effects',
  'shared benefit id',
  'stable benefit/opportunity IDs',
  'overlapping recipes',
  'overlap keys must include stable benefit/opportunity IDs',
  'annualize only',
  'persistence assumption',
  'AR collection is not new revenue',
  'cash collection is not new revenue',
  'shadow settlement',
  'baseline and actual period',
  'comparable volume/mix',
  'comparable volume',
  'mix/structure change',
  'modeled, observed, attributable, and realized values remain distinct',
  'independent financial evidence',
  'independently reproduced',
  'golden outcome',
  'no double counting overlapping recipes',
  'migration and rollback evidence'
];

const adjacentControlNeedles = [
  'estimatePerformanceBenefit',
  'totalBenefit',
  'forecast model, not realized profit or a performance guarantee',
  'synthetic associations only',
  'not causal proof',
  'no automated adverse action',
  'missing actual or projected data is never treated as zero',
  'separately reported to avoid double counting',
  'principal is capital recovery, not profit',
  'Scheduled but unpaid principal is never recovered capital',
  'accounts_receivable_cents',
  'equipment financing receivable',
  'Financing installment cash receipt',
  'Equipment financing income',
  'integration idempotency key conflict',
  'retryable failures are no longer memoized',
  'runV5GoldenFixtureCases',
  'V5-F06',
  'V5-F07',
  'V5-F08',
  'unknown data is unknown, not zero',
  'Missing data is unknown, not zero'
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

const productScan = scanNeedles(implementationFiles, acceptanceNeedles);
const docsScan = scanNeedles(docFiles, acceptanceNeedles);
const productAdjacentScan = scanNeedles(implementationFiles, adjacentControlNeedles);
const docsAdjacentScan = scanNeedles(docFiles, adjacentControlNeedles);

const cooccurrenceImplementationFiles = implementationFiles.filter((file) => file !== 'legal-package/documents-data.json');
const productCooccurrence = regexCooccurrence(cooccurrenceImplementationFiles, {
  canonicalOutcomeLedgerSurface: [/outcome|value/i, /ledger/i, /estimate|verified action|observed outcome|causal attribution/i],
  outcomeValueTypeSeparationSurface: [/cash/i, /profit/i, /cost avoid/i, /capacity/i],
  customerNetValueSurface: [/customer net|net economic benefit|customer value/i, /subscription/i, /implementation|partner|incremental/i],
  causalAttributionSurface: [/causal/i, /attribution|outcome|benefit/i],
  baselineComparabilitySurface: [/baseline/i, /actual/i, /comparable volume|volume\/mix|mix\/structure/i],
  benefitOverlapDedupSurface: [/benefit/i, /overlap|duplicate|dedup/i, /recipe|opportunity|#17|#94/i],
  persistenceControlledAnnualizationSurface: [/annual/i, /persist/i, /assumption|labeled|separate/i],
  arCollectionNotNewRevenueSurface: [/receivable|cash collection|AR collection/i, /new revenue/i],
  shadowSettlementSurface: [/shadow settlement/i],
  independentFinancialEvidenceSurface: [/independent/i, /financial evidence|oracle|reproduced/i],
  migrationRollbackOutcomeEvidenceSurface: [/migration/i, /rollback/i, /outcome|benefit|customer value|financial/i],
  forecastBenefitAdjacentSurface: [/estimatePerformanceBenefit/, /totalBenefit/],
  nonCausalEvidenceReportingAdjacentSurface: [/not causal proof|no automated adverse action/i, /synthetic association/i],
  missingDataActualForecastAdjacentSurface: [/missing actual or projected data is never treated as zero/i],
  cashPrincipalReceivableSeparationAdjacentSurface: [/cash collections/i, /principal recovery/i, /receivable/i, /separately reported/i],
  equipmentReceivableAdjacentSurface: [/accounts_?receivable|endingReceivables/i, /cash/i, /financing income|principal/i],
  executionDedupAdjacentSurface: [/executeIdempotentIntegrationOperation|integration idempotency key conflict/i, /replay|idempotency/i],
  v5OutcomeFixtureHarnessSurface: [/V5-F06/i, /V5-F08/i, /runV5GoldenFixtureCases/]
});

const docsCooccurrence = regexCooccurrence(docFiles, {
  docsOutcomeValueLedgerDesign: [/Outcome\/Value Ledger/i, /Modeled, observed, attributable, and realized/i],
  docsBenefitOverlapDesign: [/stable benefit\/opportunity IDs/i, /same dollar/i, /multiple arrangements/i],
  docsArCollectionAcceptanceDesign: [/AR collection is not new revenue/i],
  docsDesignOnlyBoundary: [/design-only/i, /authorizes no schema migration|authorizes no implementation/i],
  docsFinancialTruthOutcomeInterface: [/financial truth/i, /AR collection is not new revenue|outcome value/i]
});

const expectedSurfaces = {
  canonicalDesignOnlySurfaces: [
    { file: 'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', needles: ['Binding posture:** design-only', 'Outcome/Value Ledger', 'Baseline and outcome comparisons', 'Modeled, observed, attributable, and realized values remain distinct', 'stable benefit/opportunity IDs', 'same dollar can be visible through multiple arrangements', 'duplicate income, cost, or outcome value'] },
    { file: 'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', needles: ['this plan authorizes no implementation by itself', 'AR collection is not new revenue', 'host-local V5 fixture harness or independent oracle', 'cross-surface definitions agree', 'independent verification must land first'] }
  ],
  adjacentPerformanceAndAnalyticsSurfaces: [
    { file: 'lib/performance/analytics.ts', needles: ['estimatePerformanceBenefit', 'totalBenefit', 'pearsonCorrelation', 'correlationLabel', 'insufficient comparable data'] },
    { file: 'app/(authenticated)/performance/analytics/page.tsx', needles: ['forecast model, not realized profit or a performance guarantee', 'synthetic associations only', 'not causal proof', 'unknown implementation costs'] },
    { file: 'lib/performance/reports.ts', needles: ['synthetic association only; no automated adverse action', 'causal proof'] },
    { file: 'tests/unit/performance-analytics.test.ts', needles: ['keeps forecast benefit components separate from actual profit', 'totalBenefit'] }
  ],
  adjacentFinancialTruthSurfaces: [
    { file: 'lib/finance/engine.ts', needles: ['actualVsProjected', 'missing actual or projected data is never treated as zero', 'fleet count must be a nonnegative integer within supported range'] },
    { file: 'lib/finance/equipment-group.ts', needles: ['separately reported to avoid double counting', 'cash collections', 'principal recovery', 'accountsReceivable', 'endingReceivables', 'Scheduled but unpaid principal is never recovered capital'] },
    { file: 'lib/finance/equipment-group-accounting.ts', needles: ['Financing installment cash receipt', 'Equipment financing income', 'principal is capital recovery, not profit'] },
    { file: 'db/migrations/0092_equipment_group_financing_portfolio.sql', needles: ['accounts_receivable_cents', 'Equipment financing receivable'] }
  ],
  adjacentExecutionDedupAndFixtureHarnessSurfaces: [
    { file: 'lib/integrations/idempotency.ts', needles: ['integration idempotency key conflict', 'retryable_failure', 'runExclusive'] },
    { file: 'lib/integrations/retry-executor.ts', needles: ['executeIntegrationOperationWithRetry', 'retryAfterMs'] },
    { file: 'tests/helpers/v5-golden-fixtures.ts', needles: ['V5-F06', 'V5-F07', 'V5-F08', 'runV5GoldenFixtureCases', 'missing-handler'] },
    { file: 'tests/unit/v5-golden-fixture-harness.test.ts', needles: ['fails closed on a wrong domain result', 'treats missing handlers and handler errors as failures'] },
    { file: 'scripts/validate-v5-reference-fixtures.ts', needles: ['loadV5ReferenceFixtures', 'V5_REFERENCE_CASE_IDS'] }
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
const implementationAdjacentTotal = Object.values(productAdjacentScan.counts).reduce((sum, count) => sum + count, 0);
const docsAdjacentTotal = Object.values(docsAdjacentScan.counts).reduce((sum, count) => sum + count, 0);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal/regex scan only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser/provider behavior not executed; incidental performance, equipment, or integration hits are adjacent primitives and are not canonical CO19 outcome-ledger evidence',
  scanned: {
    implementationFileCount: implementationFiles.length,
    implementationCooccurrenceFileCount: cooccurrenceImplementationFiles.length,
    legalPackageAggregateExcludedFromCooccurrence: implementationFiles.includes('legal-package/documents-data.json'),
    codeFileCount: productFiles.length,
    legalPackageTextAssetCount: legalPackageFiles.length,
    docsFileCount: docFiles.length
  },
  co19AcceptanceNeedleHitCounts: { implementation: productScan.counts, docs: docsScan.counts },
  co19AcceptanceNeedleHitFiles: { implementation: productScan.hitFiles, docs: docsScan.hitFiles },
  adjacentControlNeedleHitCounts: { implementation: productAdjacentScan.counts, docs: docsAdjacentScan.counts },
  adjacentControlNeedleHitFiles: { implementation: productAdjacentScan.hitFiles, docs: docsAdjacentScan.hitFiles },
  cooccurrenceFiles: { implementation: productCooccurrence, docs: docsCooccurrence },
  expectedSurfaces: surfaceResults,
  summary: {
    implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal,
    docsAcceptanceLiteralTotalHits: docsAcceptanceTotal,
    implementationAdjacentLiteralTotalHits: implementationAdjacentTotal,
    docsAdjacentLiteralTotalHits: docsAdjacentTotal,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    implementationCanonicalOutcomeLedgerSurfaceCount: productCooccurrence.canonicalOutcomeLedgerSurface.length,
    implementationOutcomeValueTypeSeparationSurfaceCount: productCooccurrence.outcomeValueTypeSeparationSurface.length,
    implementationCustomerNetValueSurfaceCount: productCooccurrence.customerNetValueSurface.length,
    implementationCausalAttributionSurfaceCount: productCooccurrence.causalAttributionSurface.length,
    implementationBaselineComparabilitySurfaceCount: productCooccurrence.baselineComparabilitySurface.length,
    implementationBenefitOverlapDedupSurfaceCount: productCooccurrence.benefitOverlapDedupSurface.length,
    implementationPersistenceControlledAnnualizationSurfaceCount: productCooccurrence.persistenceControlledAnnualizationSurface.length,
    implementationArCollectionNotNewRevenueSurfaceCount: productCooccurrence.arCollectionNotNewRevenueSurface.length,
    implementationShadowSettlementSurfaceCount: productCooccurrence.shadowSettlementSurface.length,
    implementationIndependentFinancialEvidenceSurfaceCount: productCooccurrence.independentFinancialEvidenceSurface.length,
    implementationMigrationRollbackOutcomeEvidenceSurfaceCount: productCooccurrence.migrationRollbackOutcomeEvidenceSurface.length,
    implementationForecastBenefitAdjacentSurfaceCount: productCooccurrence.forecastBenefitAdjacentSurface.length,
    implementationNonCausalEvidenceReportingAdjacentSurfaceCount: productCooccurrence.nonCausalEvidenceReportingAdjacentSurface.length,
    implementationMissingDataActualForecastAdjacentSurfaceCount: productCooccurrence.missingDataActualForecastAdjacentSurface.length,
    implementationCashPrincipalReceivableSeparationAdjacentSurfaceCount: productCooccurrence.cashPrincipalReceivableSeparationAdjacentSurface.length,
    implementationExecutionDedupAdjacentSurfaceCount: productCooccurrence.executionDedupAdjacentSurface.length,
    implementationV5OutcomeFixtureHarnessSurfaceCount: productCooccurrence.v5OutcomeFixtureHarnessSurface.length,
    docsOutcomeValueLedgerDesignCount: docsCooccurrence.docsOutcomeValueLedgerDesign.length,
    docsBenefitOverlapDesignCount: docsCooccurrence.docsBenefitOverlapDesign.length,
    docsArCollectionAcceptanceDesignCount: docsCooccurrence.docsArCollectionAcceptanceDesign.length,
    docsDesignOnlyBoundaryCount: docsCooccurrence.docsDesignOnlyBoundary.length,
    docsFinancialTruthOutcomeInterfaceCount: docsCooccurrence.docsFinancialTruthOutcomeInterface.length
  }
};
result.pass = missingExpectedSurfaceNeedleCount === 0;

fs.mkdirSync('lane-evidence/dana/probe-output', { recursive: true });
fs.writeFileSync('lane-evidence/dana/probe-output/co19-outcome-financial-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co19-outcome-financial-static.json', pass: result.pass, implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal, implementationFiles: implementationFiles.length, docsFiles: docFiles.length }));
