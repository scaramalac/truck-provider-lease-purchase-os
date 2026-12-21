import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js)$/.test(file));
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const literalNeedles = [
  'business health index',
  'business_health_index',
  'health index',
  '71.95',
  'approximately 72',
  'internal repair transfer',
  'intercompany elimination',
  'eliminate the revenue',
  'eliminated revenue',
  'eliminated expense',
  'revenue stage',
  'recognized revenue',
  'recognized versus cash',
  'cash receipts',
  'fuel cost missing',
  'labor cost missing',
  'incomplete net margin',
  'stale state',
  'source lag',
  'data lag',
  'evidence drawer',
  'export equality',
  'drill-through export equality',
  'ingestion freshness',
  'analytics queue',
  'repeat-safe reprocessing',
  'financial calculation version provenance',
  'tenant-scoped AI quotas',
  'tabletop exercise',
  'ransomware',
  'legal injunction',
  'eligibility failure',
  'adverse action',
  'duplicate payment',
  'ELD outage',
  'FMCSA API outage',
  'billing outage',
  'audit evidence gap'
];
const regexNeedles = {
  canonicalBusinessHealthWeightTuple: /financial[^\n]{0,80}25[\s\S]{0,300}fleet[^\n]{0,80}15[\s\S]{0,300}safety[^\n]{0,80}20[\s\S]{0,300}contractor[^\n]{0,80}10[\s\S]{0,300}equipment[^\n]{0,80}10[\s\S]{0,300}freight[^\n]{0,80}10[\s\S]{0,300}data[^\n]{0,80}5[\s\S]{0,300}growth[^\n]{0,80}5/i,
  intercompanyThousandFixture: /(1,000|1000)[\s\S]{0,180}(internal|intercompany)[\s\S]{0,180}(repair|transfer)|(internal|intercompany)[\s\S]{0,180}(repair|transfer)[\s\S]{0,180}(1,000|1000)/i,
  revenueCashBridge: /(recognized|earned|invoiced)[\s\S]{0,160}(cash|collected)[\s\S]{0,160}(bridge|reconcil|variance)|(cash|collected)[\s\S]{0,160}(recognized|earned|invoiced)[\s\S]{0,160}(bridge|reconcil|variance)/i,
  exportUiApiEquality: /(ui|screen|page|dashboard)[\s\S]{0,160}(api|export)[\s\S]{0,160}(equal|same|parity|reconcil)|(api|export)[\s\S]{0,160}(ui|screen|page|dashboard)[\s\S]{0,160}(equal|same|parity|reconcil)/i
};

function scanFiles(files) {
  const counts = Object.fromEntries(literalNeedles.map((needle) => [needle, 0]));
  const hitFiles = Object.fromEntries(literalNeedles.map((needle) => [needle, []]));
  const regexHits = Object.fromEntries(Object.keys(regexNeedles).map((key) => [key, []]));
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lower = text.toLowerCase();
    for (const needle of literalNeedles) {
      if (lower.includes(needle.toLowerCase())) {
        counts[needle] += 1;
        hitFiles[needle].push(file);
      }
    }
    for (const [key, regex] of Object.entries(regexNeedles)) {
      if (regex.test(text)) regexHits[key].push(file);
    }
  }
  return { counts, hitFiles, regexHits };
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
  executiveConsolidationElimination: ['executive', 'intercompany', 'elimination'],
  executiveKpiRevenueCashBridge: ['executive', 'revenue', 'cash', 'reconcil'],
  healthIndexImplementation: ['health', 'financial', 'safety', 'growth'],
  analyticsResilienceImplementation: ['freshness', 'queue', 'reprocessing', 'provenance', 'quota'],
  evidenceUxImplementation: ['methodology', 'source', 'insufficient', 'export'],
  tabletopExecutionEvidence: ['tabletop', 'ransomware', 'duplicate payment', 'audit evidence gap']
});
const docsCooccurrence = cooccurrence(docFiles, {
  executiveConsolidationEliminationPlan: ['executive', 'intercompany', 'elimination'],
  executiveKpiRevenueCashBridgePlan: ['executive', 'revenue', 'cash', 'reconcil'],
  healthIndexDesign: ['health', 'financial', 'safety', 'growth'],
  analyticsResiliencePlan: ['freshness', 'queue', 'reprocessing', 'provenance', 'quota'],
  evidenceUxPlan: ['methodology', 'source', 'insufficient', 'export'],
  tabletopPlan: ['tabletop', 'ransomware', 'duplicate payment', 'audit evidence gap']
});

const expectedAdjacentSurfaces = {
  kpiMethodologyAndMissingData: [
    { file: 'lib/kpi.ts', needles: ['computeOperatingKpis', 'insufficient_data', 'dataQualityStatus', 'sourceSummary', 'median_weekly_contractor_net'] },
    { file: 'app/(authenticated)/operating-kpis/page.tsx', needles: ['Missing data is shown as insufficient rather than zero', 'KPI methodology and source drill-down', 'insufficient data', 'synthetic measurement'] },
    { file: 'tests/unit/kpi-governance.test.ts', needles: ['computes genuine missing-data states without substituting zero', 'insufficient_data', 'requires evidence before governance verification'] },
    { file: 'tests/unit/kpi-operating-calculations.test.ts', needles: ['calculates ownership, earnings, decline, deadhead, reserve, refund, and retention metrics', 'expense_record_complete'] }
  ],
  performanceEvidenceUx: [
    { file: 'app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx', needles: ['Metric-level calculation evidence', 'Exact numerator/denominator exposure', 'Calculation hash', 'missing/provisional; not treated as zero', 'Safety ceiling cannot be offset'] },
    { file: 'app/(authenticated)/performance/analytics/page.tsx', needles: ['Unavailable actual financial datasets', 'This is a forecast model, not realized profit', 'Association is not causation', 'human review required'] },
    { file: 'lib/performance/reports.ts', needles: ['performanceRowsToCsv', 'performanceRowsToXlsx', 'performanceRowsToPdf', 'Additional rows omitted from PDF summary'] },
    { file: 'app/api/reports/performance.csv/route.ts', needles: ['getPerformanceProfitabilityRows', 'recordExportEvidence', 'artifactHash'] },
    { file: 'app/api/reports/performance.xlsx/route.ts', needles: ['getPerformanceProfitabilityRows', 'recordExportEvidence', 'artifactHash'] },
    { file: 'app/api/reports/performance.pdf/route.ts', needles: ['getPerformanceProfitabilityRows', 'recordExportEvidence', 'artifactHash'] }
  ],
  accessibilityAndResponsiveUx: [
    { file: 'tests/e2e/accessibility-management.spec.ts', needles: ['accessibility', 'management'] },
    { file: 'tests/e2e/mobile-accessibility.spec.ts', needles: ['mobile', 'accessibility'] },
    { file: 'tests/e2e/responsive-matrix.spec.ts', needles: ['responsive'] },
    { file: 'app/(authenticated)/performance/page.tsx', needles: ['color', 'aria', 'text'] }
  ],
  ancillaryIntercompanyAdjacency: [
    { file: 'db/migrations/0053_ancillary_revenue_optional_services.sql', needles: ['Intercompany ancillary receivable', 'Ancillary collections and intercompany clearing'] },
    { file: 'docs/fee-deduction-taxonomy.md', needles: ['intercompany', 'equipment-financing ledger cycle', 'not per-settlement deduction types'] },
    { file: 'scripts/seed.ts', needles: ['Intercompany service-provider receivable'] }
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

const productLiteralTotal = Object.values(productScan.counts).reduce((sum, count) => sum + count, 0);
const docsLiteralTotal = Object.values(docsScan.counts).reduce((sum, count) => sum + count, 0);
const productRegexHitCount = Object.values(productScan.regexHits).reduce((sum, hits) => sum + hits.length, 0);
const docsRegexHitCount = Object.values(docsScan.regexHits).reduce((sum, hits) => sum + hits.length, 0);
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal/regex/co-occurrence scan only; zero-hit vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser/API behavior not executed',
  scanned: { productFileCount: productFiles.length, docsFileCount: docFiles.length },
  canonicalNeedleHitCounts: { product: productScan.counts, docs: docsScan.counts },
  canonicalNeedleHitFiles: { product: productScan.hitFiles, docs: docsScan.hitFiles },
  canonicalRegexHitFiles: { product: productScan.regexHits, docs: docsScan.regexHits },
  cooccurrenceFiles: { product: productCooccurrence, docs: docsCooccurrence },
  expectedAdjacentSurfaces: surfaceResults,
  summary: {
    productCanonicalLiteralTotalHits: productLiteralTotal,
    docsCanonicalLiteralTotalHits: docsLiteralTotal,
    productCanonicalRegexHitCount: productRegexHitCount,
    docsCanonicalRegexHitCount: docsRegexHitCount,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    productExecutiveEliminationCooccurrenceCount: productCooccurrence.executiveConsolidationElimination.length,
    productExecutiveRevenueCashBridgeCooccurrenceCount: productCooccurrence.executiveKpiRevenueCashBridge.length,
    productHealthIndexCooccurrenceCount: productCooccurrence.healthIndexImplementation.length,
    productAnalyticsResilienceCooccurrenceCount: productCooccurrence.analyticsResilienceImplementation.length,
    productEvidenceUxCooccurrenceCount: productCooccurrence.evidenceUxImplementation.length,
    productTabletopCooccurrenceCount: productCooccurrence.tabletopExecutionEvidence.length,
    docsExecutiveEliminationCooccurrenceCount: docsCooccurrence.executiveConsolidationEliminationPlan.length,
    docsHealthIndexCooccurrenceCount: docsCooccurrence.healthIndexDesign.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co06-health-evidence-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co06-health-evidence-static.json', productFileCount: productFiles.length, docsFileCount: docFiles.length, productCanonicalLiteralTotalHits: productLiteralTotal, docsCanonicalLiteralTotalHits: docsLiteralTotal, productCanonicalRegexHitCount: productRegexHitCount, docsCanonicalRegexHitCount: docsRegexHitCount, missingExpectedSurfaceNeedleCount }));
