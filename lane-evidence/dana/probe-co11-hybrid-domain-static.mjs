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
  'canonical dated program assignment',
  'canonical dated program assignments',
  'domain_parties',
  'domain_party_entity_links',
  'operating_arrangements',
  'worker_engagements',
  'classification_reviews',
  'asset_arrangements',
  'program_enrollments',
  'dimension_snapshot_projections',
  'DimensionSnapshotResolver',
  'OperatingArrangementRegistry',
  'WorkerEngagementRegister',
  'AssetArrangementRegistry',
  'canonical domain service catalog',
  'mixed fleet',
  'two tenants with identical external IDs',
  'effective-dated arrangement change',
  'ambiguous worker/VIN/party mapping stays unresolved',
  'blanket 1099 backfill',
  'W-2 percentage pay is wages',
  'contractor settlement facts',
  'legacy LP fixtures',
  'migration/rollback',
  'rollback evidence',
  'synthetic-first migration',
  'mixed-fleet positive',
  'two-tenant negative',
  'company-truck observed-1099',
  'observed worker relationship remains `unknown`'
];

const adjacentControlNeedles = [
  'A_OWNER',
  'B_STANDARD',
  'C_NEWER',
  'D_INCLUSIVE',
  'contractor_owned',
  'standard_rental',
  'newer_rental',
  'all_inclusive',
  'business configuration terms are immutable',
  'overlapping approved/active business configuration period',
  'no_overlapping_approved_config_periods',
  'no_overlapping_equipment_assignments',
  'corrected_statement_id',
  'production contract execution blocked',
  'performance_driver_contractor_assignments',
  'driver_type',
  'ancillary_service_price_versions',
  'version_hash',
  'effective_from date not null',
  'externalRecordId',
  'revisionIdentifier',
  'payloadHash',
  'mockOnly: true',
  'productionActivated: false',
  'productionWritebackEnabled: false',
  'runV5GoldenFixtureCases',
  'V5-F09',
  'V5-F11'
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
  canonicalHybridSchemaImplementation: [/operating_arrangements|OperatingArrangement/i, /worker_engagements|WorkerEngagement/i, /asset_arrangements|AssetArrangement/i],
  dimensionSnapshotImplementation: [/dimension snapshot/i, /resolver|snapshot/i, /materially_incomplete|conflicted|blocked/i],
  classificationReviewImplementation: [/classification_reviews|classification review/i, /artifact|scope|expiry/i],
  programEnrollmentImplementation: [/program_enrollments|ProgramEnrollment/i, /effective/i, /version/i],
  mixedFleetFixtureImplementation: [/mixed[-_ ]fleet/i, /lease_purchase|managed_owner_operator|company_fleet/i, /fixture|test|synthetic/i],
  twoTenantHybridNegativeImplementation: [/two tenants|cross-tenant/i, /identical external|same external/i, /canonical|dimension|operating arrangement/i],
  migrationRollbackHybridEvidence: [/migration/i, /rollback/i, /hybrid|dimension|operating arrangement/i],
  effectiveDatedArrangementSplitImplementation: [/effective-dated/i, /arrangement|snapshot|program/i, /old|prior|historical/i, /new|version/i],
  legacyLpProgramVocabularySurface: [/A_OWNER/, /B_STANDARD/, /C_NEWER/, /D_INCLUSIVE/],
  legacyFinanceProgramVocabularySurface: [/contractor_owned/, /standard_rental/, /newer_rental/, /all_inclusive/],
  immutableConfigVersionSurface: [/business configuration terms are immutable/i, /overlapping approved\/active business configuration period/i],
  equipmentAssignmentOverlapSurface: [/no_overlapping_equipment_assignments|conflicting active equipment assignment/i],
  settlementCorrectionLineageSurface: [/corrected_statement_id/, /reversal|correction|corrected/i],
  ancillaryEffectiveVersionSurface: [/ancillary_service_price_versions/, /effective_from/, /version_hash/],
  performanceDatedAssignmentSurface: [/performance_driver_contractor_assignments/, /effective_from/, /driver_type/],
  integrationSourceEnvelopeSurface: [/externalRecordId/, /revisionIdentifier/, /payloadHash/],
  integrationMockOnlyBoundarySurface: [/mockOnly:\s*true/, /productionActivated:\s*false/, /productionWritebackEnabled:\s*false/],
  v5HybridFixtureHarnessSurface: [/V5-F09/i, /V5-F11/i, /runV5GoldenFixtureCases/]
});

const docsCooccurrence = regexCooccurrence(docFiles, {
  docsHybridDimensionDesign: [/lease_purchase/i, /managed_owner_operator/i, /company_fleet/i, /dimensions are independent/i],
  docsCanonicalServiceCatalogDesign: [/PartyDirectory/i, /DimensionSnapshotResolver/i, /SourceAuthorityRegistry/i],
  docsImplementationPlanGates: [/decision gate before code/i, /authorizes no implementation/i],
  docsHybridValidationMatrix: [/two tenants with identical external IDs/i, /Duplicate source replay/i, /Effective-dated split/i],
  docsNoBlanketBackfill: [/No global 1099 default/i, /blanket/i],
  docsMigrationStewardGate: [/migration steward/i, /freeze/i]
});

const expectedSurfaces = {
  canonicalDesignOnlySurfaces: [
    { file: 'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', needles: ['Binding posture:** design-only', 'Dimensions are independent', 'lease_purchase', 'managed_owner_operator', 'company_fleet', 'DimensionSnapshot', 'OperatingArrangementRegistry', 'WorkerEngagementRegister', 'AssetArrangementRegistry', 'No global 1099 default', 'W-2 percentage pay is wages', 'Two tenants with identical external IDs produce independent canonical records', 'migration numbering/order'] },
    { file: 'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', needles: ['this plan authorizes no implementation by itself', 'Decision gate before code', 'PR G1-DOM-01', 'PR G1-DOM-02', 'PR G1-DOM-03', 'PR G1-DOM-04', 'no blanket classification or relationship backfill', 'Two-tenant identical-external-ID test', 'Effective-dated split', 'G1 exit cannot be claimed'] }
  ],
  legacyLpFoundationSurfaces: [
    { file: 'db/migrations/0001_foundation.sql', needles: ['create table contractors', 'create table program_options', "code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE')", 'business configuration terms are immutable', 'overlapping approved/active business configuration period', 'production contract execution blocked without counsel approval', 'create table settlement_statements', 'corrected_statement_id', 'conflicting active equipment assignment'] },
    { file: 'db/migrations/0003_concurrency_exclusion_constraints.sql', needles: ['no_overlapping_equipment_assignments', 'no_overlapping_approved_config_periods'] },
    { file: 'db/migrations/0098_performance_intelligence_foundation.sql', needles: ['performance_drivers', 'driver_type', 'performance_driver_contractor_assignments', 'effective_from date not null'] },
    { file: 'db/migrations/0053_ancillary_revenue_optional_services.sql', needles: ['ancillary_service_catalog', 'ancillary_service_price_versions', 'effective_from date not null', 'version_hash text not null'] }
  ],
  adjacentLegalAndLifecycleSurfaces: [
    { file: 'lib/legal-workflow/rules-engine.ts', needles: ['independent_contractor', 'awaiting_information', 'contradictory authoritative facts', 'equipmentOwnershipStructure', 'programCode'] },
    { file: 'tests/unit/legal-workflow-rules.test.ts', needles: ['resolves the four approved compensation structures', 'requires authoritative missing facts instead of silently skipping conditional documents', 'blocks contradictory equipment facts', 'is deterministic for identical facts'] },
    { file: 'lib/lifecycle.ts', needles: ['newerModelEligibility', 'not retroactively downgraded', 'not vested ownership equity'] },
    { file: 'tests/unit/lifecycle.test.ts', needles: ['locks newer-trailer eligibility to the contract effective year and condition', 'allocates level installments exactly'] }
  ],
  adjacentFinanceRegressionSurfaces: [
    { file: 'lib/finance/engine.ts', needles: ['contractor_owned', 'standard_rental', 'newer_rental', 'all_inclusive', 'economicSharePercent'] },
    { file: 'tests/unit/financial-engine.test.ts', needles: ['preserves canonical per-program profitability baselines', 'preserves 5/5/5 fleet separation baselines'] },
    { file: 'tests/unit/financial-assurance-golden.test.ts', needles: ['independent reference, stored golden vector, and engine reconcile exactly'] }
  ],
  adjacentSourceAndNonActivationSurfaces: [
    { file: 'lib/integrations/contracts.ts', needles: ['IntegrationRecordEnvelope', 'externalRecordId', 'revisionIdentifier', 'payloadHash', 'mockOnly'] },
    { file: 'lib/integrations/csv.ts', needles: ['integrationIdentityKey', 'payloadHash', 'controlTotals', 'failing closed'] },
    { file: 'lib/integrations/mock-providers.ts', needles: ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false'] },
    { file: 'tests/helpers/v5-golden-fixtures.ts', needles: ['V5-F09', 'V5-F11', 'runV5GoldenFixtureCases', 'missing-handler'] },
    { file: 'tests/unit/v5-golden-fixture-harness.test.ts', needles: ['fails closed on a wrong domain result', 'treats missing handlers and handler errors as failures'] }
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
    const fileText = buffer.toString('utf8');
    const lowerText = fileText.toLowerCase();
    const lines = fileText.split(/\r?\n/);
    const missingNeedles = needles.filter((needle) => !lowerText.includes(needle.toLowerCase()));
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
  limitation: 'static literal/regex scan on a Windows development host only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser/provider behavior not executed; broad regex co-occurrences may be incidental and are not certifying evidence under the CTO Linux pivot',
  scanned: {
    implementationFileCount: implementationFiles.length,
    implementationCooccurrenceFileCount: cooccurrenceImplementationFiles.length,
    legalPackageAggregateExcludedFromCooccurrence: implementationFiles.includes('legal-package/documents-data.json'),
    codeFileCount: productFiles.length,
    legalPackageTextAssetCount: legalPackageFiles.length,
    docsFileCount: docFiles.length
  },
  co11AcceptanceNeedleHitCounts: { implementation: productScan.counts, docs: docsScan.counts },
  co11AcceptanceNeedleHitFiles: { implementation: productScan.hitFiles, docs: docsScan.hitFiles },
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
    implementationCanonicalHybridSchemaImplementationCount: productCooccurrence.canonicalHybridSchemaImplementation.length,
    implementationDimensionSnapshotImplementationCount: productCooccurrence.dimensionSnapshotImplementation.length,
    implementationClassificationReviewImplementationCount: productCooccurrence.classificationReviewImplementation.length,
    implementationProgramEnrollmentImplementationCount: productCooccurrence.programEnrollmentImplementation.length,
    implementationMixedFleetFixtureImplementationCount: productCooccurrence.mixedFleetFixtureImplementation.length,
    implementationTwoTenantHybridNegativeImplementationCount: productCooccurrence.twoTenantHybridNegativeImplementation.length,
    implementationMigrationRollbackHybridEvidenceCount: productCooccurrence.migrationRollbackHybridEvidence.length,
    implementationEffectiveDatedArrangementSplitImplementationCount: productCooccurrence.effectiveDatedArrangementSplitImplementation.length,
    implementationLegacyLpProgramVocabularySurfaceCount: productCooccurrence.legacyLpProgramVocabularySurface.length,
    implementationLegacyFinanceProgramVocabularySurfaceCount: productCooccurrence.legacyFinanceProgramVocabularySurface.length,
    implementationImmutableConfigVersionSurfaceCount: productCooccurrence.immutableConfigVersionSurface.length,
    implementationEquipmentAssignmentOverlapSurfaceCount: productCooccurrence.equipmentAssignmentOverlapSurface.length,
    implementationSettlementCorrectionLineageSurfaceCount: productCooccurrence.settlementCorrectionLineageSurface.length,
    implementationAncillaryEffectiveVersionSurfaceCount: productCooccurrence.ancillaryEffectiveVersionSurface.length,
    implementationPerformanceDatedAssignmentSurfaceCount: productCooccurrence.performanceDatedAssignmentSurface.length,
    implementationIntegrationSourceEnvelopeSurfaceCount: productCooccurrence.integrationSourceEnvelopeSurface.length,
    implementationIntegrationMockOnlyBoundarySurfaceCount: productCooccurrence.integrationMockOnlyBoundarySurface.length,
    implementationV5HybridFixtureHarnessSurfaceCount: productCooccurrence.v5HybridFixtureHarnessSurface.length,
    docsHybridDimensionDesignCount: docsCooccurrence.docsHybridDimensionDesign.length,
    docsCanonicalServiceCatalogDesignCount: docsCooccurrence.docsCanonicalServiceCatalogDesign.length,
    docsImplementationPlanGatesCount: docsCooccurrence.docsImplementationPlanGates.length,
    docsHybridValidationMatrixCount: docsCooccurrence.docsHybridValidationMatrix.length,
    docsNoBlanketBackfillCount: docsCooccurrence.docsNoBlanketBackfill.length,
    docsMigrationStewardGateCount: docsCooccurrence.docsMigrationStewardGate.length
  }
};
result.pass = missingExpectedSurfaceNeedleCount === 0;

fs.mkdirSync('lane-evidence/dana/probe-output', { recursive: true });
fs.writeFileSync('lane-evidence/dana/probe-output/co11-hybrid-domain-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co11-hybrid-domain-static.json', pass: result.pass, implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal, implementationFiles: implementationFiles.length, docsFiles: docFiles.length }));
