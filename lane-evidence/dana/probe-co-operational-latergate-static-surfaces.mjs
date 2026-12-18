import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const files = execSync('git ls-files app lib db tests scripts docs', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((file) => !file.startsWith('docs/evidence/'));
const productFiles = files.filter((file) => ['app/', 'lib/', 'db/', 'tests/', 'scripts/'].some((root) => file === root || file.startsWith(root)));
const productCache = new Map();
for (const file of productFiles) {
  const text = fs.readFileSync(file, 'utf8');
  productCache.set(file, { lower: text.toLowerCase(), lines: text.split(/\r?\n/) });
}

const groups = {
  co05BusinessOpportunityPortfolio: [
    'business opportunity',
    'opportunity engine',
    'portfolio optimization',
    'revenue leakage detector',
    'digital twin',
    'transportation decision intelligence'
  ],
  co06BusinessControlHealthEvidenceUx: [
    'business control',
    'health index',
    'evidence ux',
    'evidence drawer',
    'exception queue',
    'control tower',
    'missing denominator',
    'ui/api value equality',
    'accessible keyboard navigation',
    'health weights'
  ],
  co10GrowthPartnerSharedIpGovernance: [
    'growth partner',
    'shared strata',
    'partner governance',
    'ip governance',
    'data-use authorization',
    'partner referral',
    'commercial intelligence',
    'tenant deletion',
    'movestrata',
    'cross-company ip register'
  ],
  co15BaselineHybridAuthority: [
    'baseline consolidation',
    'hybrid authority',
    'canonical authority',
    'three-model worker fixture',
    'independent 3-model',
    'clean baseline migration'
  ],
  co16AutonomousRuntimeScopedAdapters: [
    'autonomous runtime',
    'scoped adapter',
    'runtime adapter',
    'capability registry',
    'transactional outbox',
    'kill switch',
    'unknown receipt',
    'crash-after-send',
    'approval pending',
    'l4 preauthorized'
  ],
  co17RecipeLibraryBuilder: [
    'recipe registry',
    'recipe library',
    'recipe builder',
    'first 20 recipes',
    'template activation',
    'control workspace',
    'dry run does not mutate'
  ],
  co18CommercialEntitlementsMarketplace: [
    'commercial entitlement',
    'entitlement matrix',
    'marketplace',
    'usage policy',
    'premium add-on',
    'plan unit cap',
    'gmv',
    'upgrade/downgrade',
    'duplicate-success',
    'customer budget and consent'
  ]
};

function scanNeedles(needles) {
  const rows = [];
  for (const needle of needles) {
    const hits = [];
    const wanted = needle.toLowerCase();
    for (const [file, cached] of productCache) {
      if (!cached.lower.includes(wanted)) continue;
      hits.push({
        file,
        lines: cached.lines.flatMap((line, index) => line.toLowerCase().includes(wanted) ? [index + 1] : []).slice(0, 8),
        occurrences: cached.lower.split(wanted).length - 1
      });
    }
    rows.push({ needle, hitFiles: hits.length, hits: hits.slice(0, 20) });
  }
  return rows;
}

const expectedSurfaces = {
  'lib/kpi.ts': [
    'computeOperatingKpis',
    'validateKpiReportingPeriod',
    'insufficient_data',
    'futureEventsExcluded',
    'nonRetaliationSafeguard',
    'never automatic punishment'
  ],
  'app/(authenticated)/operating-kpis/page.tsx': [
    'Synthetic data quality separated from actual results',
    'Missing data is shown as insufficient rather than zero',
    'must never trigger automatic punishment',
    'KPI methodology and source drill-down',
    'operations.kpi.read'
  ],
  'lib/performance/scoring.ts': [
    'activeSafetyCeiling',
    'safety_review_required',
    'insufficient_data',
    'missing data is never treated as zero violations or perfect performance',
    'must not be the sole basis for termination'
  ],
  'tests/unit/kpi-operating-calculations.test.ts': [
    'keeps genuinely missing source records insufficient rather than zero',
    'applies selected-period boundaries, cumulative modes, and future-event exclusion',
    'missingOutsideExpenseRecordsExcluded'
  ],
  'tests/unit/performance-scoring.test.ts': [
    'calculates regression example B raw 77.75 and applies a major safety ceiling of 59',
    'does not let reduced coverage mask an active safety ceiling',
    'withholds missing, disputed, under-investigation and insufficient-exposure metrics'
  ],
  'scripts/daily-report.mjs': [
    'Commercial readiness',
    'Entitlements, usage, onboarding, remaining standard recipes, curated marketplace'
  ]
};
const surfaces = {};
const missingSurfaceNeedles = [];
for (const [file, needles] of Object.entries(expectedSurfaces)) {
  if (!fs.existsSync(file)) {
    surfaces[file] = { exists: false, missingNeedles: needles };
    missingSurfaceNeedles.push(...needles.map((needle) => `${file}:${needle}`));
    continue;
  }
  const buffer = fs.readFileSync(file);
  const text = buffer.toString('utf8');
  const lines = text.split(/\r?\n/);
  const hits = {};
  const missing = [];
  for (const needle of needles) {
    const wanted = needle.toLowerCase();
    if (!text.toLowerCase().includes(wanted)) {
      missing.push(needle);
      missingSurfaceNeedles.push(`${file}:${needle}`);
      continue;
    }
    hits[needle] = lines.flatMap((line, index) => line.toLowerCase().includes(wanted) ? [index + 1] : []).slice(0, 8);
  }
  surfaces[file] = { exists: true, sha256: sha256(buffer), bytes: buffer.length, hits, missingNeedles: missing };
}

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'case-insensitive exact-needle triage scan; zero hits are evidence gaps, not proof no adjacent capability exists; hits are not implementation proof',
  scannedFileCount: files.length,
  productScannedFileCount: productFiles.length,
  productSurfaceScan: {},
  expectedAdjacentSurfaces: surfaces
};
for (const [group, needles] of Object.entries(groups)) result.productSurfaceScan[group] = scanNeedles(needles);
result.summary = {
  exactNeedleHitCounts: Object.fromEntries(Object.entries(result.productSurfaceScan).map(([group, rows]) => [group, Object.fromEntries(rows.map((row) => [row.needle, row.hitFiles]))])),
  exactNeedleTotalHits: Object.values(result.productSurfaceScan).flat().reduce((sum, row) => sum + row.hitFiles, 0),
  missingExpectedSurfaceNeedleCount: missingSurfaceNeedles.length,
  missingExpectedSurfaceNeedles: missingSurfaceNeedles
};
fs.writeFileSync('lane-evidence/dana/probe-output/co-operational-latergate-static-surfaces.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-operational-latergate-static-surfaces.json', scannedFileCount: files.length, productScannedFileCount: productFiles.length, exactNeedleTotalHits: result.summary.exactNeedleTotalHits, missingExpectedSurfaceNeedleCount: missingSurfaceNeedles.length }));
