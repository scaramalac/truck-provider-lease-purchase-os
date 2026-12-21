import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js)$/.test(file));
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const deferredCanonNeedles = [
  'business opportunity engine',
  'opportunity engine',
  'portfolio optimization',
  'revenue leakage detector',
  'revenue leakage',
  'digital twin',
  'transportation decision intelligence',
  'decision intelligence',
  'opportunity scoring',
  'opportunity ledger',
  'leakage detector',
  'portfolio optimizer'
];

function scanFiles(files) {
  const counts = Object.fromEntries(deferredCanonNeedles.map((needle) => [needle, 0]));
  const hitFiles = Object.fromEntries(deferredCanonNeedles.map((needle) => [needle, []]));
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lower = text.toLowerCase();
    for (const needle of deferredCanonNeedles) {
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
  opportunityEngineImplementation: ['opportunity', 'leakage', 'portfolio', 'optimization'],
  digitalTwinImplementation: ['digital', 'twin', 'scenario', 'capital'],
  prerequisiteFinanceEngineSurface: ['calculateallprograms', 'fleetmix', 'entityallocationstatus', 'actualvsprojected'],
  prerequisiteScenarioRegistrySurface: ['financialscenariohash', 'savefinancialscenariorecord', 'scenario_hash', 'financial_scenario_events'],
  prerequisiteEvidenceExportSurface: ['calculateallprograms', 'enforcecontrolledexportguard', 'recordexportevidence', 'artifacthash']
});
const docsCooccurrence = cooccurrence(docFiles, {
  opportunityEnginePlan: ['opportunity', 'leakage', 'portfolio', 'optimization'],
  digitalTwinPlan: ['digital', 'twin', 'scenario', 'capital'],
  prerequisiteFinanceEngineDescription: ['calculateallprograms', 'fleetmix', 'entityallocationstatus', 'actualvsprojected'],
  prerequisiteScenarioRegistryDescription: ['financialscenariohash', 'savefinancialscenariorecord', 'scenario_hash', 'financial_scenario_events'],
  prerequisiteEvidenceExportDescription: ['calculateallprograms', 'enforcecontrolledexportguard', 'recordexportevidence', 'artifacthash']
});

const expectedAdjacentSurfaces = {
  sharedFinanceEngine: [
    { file: 'lib/finance/engine.ts', needles: ['calculateAllPrograms', 'fleetMix', 'actualVsProjected', 'entityAllocationStatus', 'consolidatedModeledRevenue', 'workingCapitalRequirement', 'ancillaryCatalog'] },
    { file: 'tests/unit/financial-engine.test.ts', needles: ['preserves canonical per-program profitability baselines', 'preserves 5/5/5 fleet separation baselines', 'integrates enabled catalog services without double-counting legacy services and separates entity economics', 'charts sensitivity from the shared engine'] },
    { file: 'tests/unit/financial-reconciliation.test.ts', needles: ['reconciles every program profit bridge exactly', 'reconciles fleet totals to the same per-program engine', 'equipment-owner earnings'] },
    { file: 'tests/unit/financial-assurance-golden.test.ts', needles: ['golden financial assurance vectors', 'equipmentFinancingModel', 'referenceSettlement'] }
  ],
  scenarioRegistryAndValidation: [
    { file: 'lib/finance/scenario-validation.ts', needles: ['validateFinancialScenarioPayload', 'unsupported financial input', 'Indiana relocation is not used because Illinois is permanent', 'invalid legal entity allocation'] },
    { file: 'lib/finance/scenario-store.ts', needles: ['financialScenarioHash', 'saveFinancialScenarioRecord', 'pg_advisory_xact_lock', 'financial_scenario_events', 'superseded', 'finance.scenario.update permission required'] },
    { file: 'lib/actions/financial-scenarios.ts', needles: ['saveFinancialScenarioAction', 'finance.scenario.create', 'finance.scenario_saved', 'expectedRowVersion'] },
    { file: 'db/migrations/0032_financial_scenarios.sql', needles: ['create table financial_scenarios', 'scenario_hash', 'based_on_scenario_id', 'create table financial_scenario_events'] },
    { file: 'tests/unit/financial-scenario-lifecycle.test.ts', needles: ['saves the exact normalized scenario payload, hash, event, and audit evidence', 'enforces save permission, authentication, and validation ordering before mutation', 'approves an active scenario exactly once'] }
  ],
  profitabilityScenarioUse: [
    { file: 'app/(authenticated)/profitability/page.tsx', needles: ['Synthetic modeling — not actual operating results', 'ProfitabilityDashboard', 'financial_scenarios'] },
    { file: 'components/finance/profitability-dashboard.tsx', needles: ['saveFinancialScenarioAction', 'Scenario hash/version history is audit logged', 'No comparison scenario', 'Integrated ancillary service scenario catalog'] },
    { file: 'app/api/finance/profitability-pdf/route.ts', needles: ['calculateAllPrograms', 'fleetMix', 'validateFinancialScenarioPayload', 'recordExportEvidence', 'artifactHash'] }
  ],
  evidenceAndControlledExport: [
    { file: 'lib/export-governance.ts', needles: ['controlledExportRateLimits', 'controlledExportScopeCaps', 'fingerprintExportContent', 'evaluateControlledExportGuard', 'grain_forbidden', 'rate_limited'] },
    { file: 'lib/export-evidence.ts', needles: ['recordExportEvidence', 'artifactHash', 'contentFingerprinted', 'controlled_export'] },
    { file: 'tests/unit/export-governance.test.ts', needles: ['content fingerprints are sha256 of the exact exported bytes', 'contractors are forbidden organization-grain exports', 'rate limit'] }
  ],
  capitalAssetEconomicsSubstrate: [
    { file: 'lib/finance/equipment-group.ts', needles: ['equipmentAcquisitionModel', 'equipmentFinancingModel', 'projectEquipmentGroupPortfolio', 'netPresentValue', 'internalRateOfReturnPercent', 'capitalRecoveryPeriodMonths', 'Principal repayment is never profit'] },
    { file: 'components/finance/equipment-capital-simulator.tsx', needles: ['Synthetic capital deployment simulator', 'Liquidity alerts', 'Five-year portfolio deployment projection'] },
    { file: 'tests/unit/equipment-group.test.ts', needles: ['acquisition', 'financing', 'portfolio'] }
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
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal/co-occurrence scan only; zero-hit vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser behavior not executed',
  scanned: { productFileCount: productFiles.length, docsFileCount: docFiles.length },
  deferredCanonNeedleHitCounts: { product: productScan.counts, docs: docsScan.counts },
  deferredCanonNeedleHitFiles: { product: productScan.hitFiles, docs: docsScan.hitFiles },
  cooccurrenceFiles: { product: productCooccurrence, docs: docsCooccurrence },
  expectedAdjacentSurfaces: surfaceResults,
  summary: {
    productDeferredCanonLiteralTotalHits: productLiteralTotal,
    docsDeferredCanonLiteralTotalHits: docsLiteralTotal,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    productOpportunityEngineCooccurrenceCount: productCooccurrence.opportunityEngineImplementation.length,
    productDigitalTwinCooccurrenceCount: productCooccurrence.digitalTwinImplementation.length,
    productPrerequisiteFinanceEngineCooccurrenceCount: productCooccurrence.prerequisiteFinanceEngineSurface.length,
    productPrerequisiteScenarioRegistryCooccurrenceCount: productCooccurrence.prerequisiteScenarioRegistrySurface.length,
    productPrerequisiteEvidenceExportCooccurrenceCount: productCooccurrence.prerequisiteEvidenceExportSurface.length,
    docsOpportunityEngineCooccurrenceCount: docsCooccurrence.opportunityEnginePlan.length,
    docsDigitalTwinCooccurrenceCount: docsCooccurrence.digitalTwinPlan.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co05-prerequisite-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co05-prerequisite-static.json', productFileCount: productFiles.length, docsFileCount: docFiles.length, productDeferredCanonLiteralTotalHits: productLiteralTotal, docsDeferredCanonLiteralTotalHits: docsLiteralTotal, missingExpectedSurfaceNeedleCount, prerequisiteCooccurrence: { finance: productCooccurrence.prerequisiteFinanceEngineSurface.length, scenarioRegistry: productCooccurrence.prerequisiteScenarioRegistrySurface.length, exportEvidence: productCooccurrence.prerequisiteEvidenceExportSurface.length } }));
