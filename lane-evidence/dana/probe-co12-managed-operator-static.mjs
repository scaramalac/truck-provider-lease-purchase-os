import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js|json)$/.test(file));
const legalPackageFiles = execSync('git ls-files legal-package', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(html|md|txt|json|diff)$/.test(file));
const implementationFiles = [...productFiles, ...legalPackageFiles];
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const acceptanceNeedles = [
  'managed owner-operator',
  'managed owner operator',
  'managed_owner_operator',
  '85–90',
  '85-90',
  '10–15',
  '10-15',
  'owner-operator pay',
  'owner operator pay',
  'carrier retention',
  'retention rate base',
  'rate base',
  'rate bases',
  'itemized services',
  'included versus optional',
  'included vs optional',
  'separate trailer rental',
  'separate shop contract',
  'shop contract',
  'owner cost visibility',
  'm3-01',
  'm3-02',
  'm3-03',
  'm3-04',
  'm3-05',
  'optional refusal',
  'duplicate deduction',
  'duplicate deductions',
  'no-load week',
  'no load week',
  'counsel and cpa approve',
  'cpa approval',
  'cpa approve',
  'managed owner-operator settlement',
  'owner-operator settlement',
  'managed services agreement',
  'owner cost'
];

const adjacentControlNeedles = [
  'accessorial_pass_through',
  'ancillary_service_charge',
  'affirmative election',
  'contractor_service_elections_one_active_service',
  'contractor_service_elections_one_active_inclusion',
  'ancillary_charge_source_reference_unique',
  'covered_by_agreement',
  'gross_margin_percent',
  'contractorModeledAncillaryServiceCostAnnual',
  'exact immutable reversal correction evidence',
  'service invalidation financial hold',
  'disputed charge-backs remain frozen',
  'requires documented contractual or legal basis',
  'active ancillary elections require typed consent evidence for exact disclosed terms',
  'ancillary election terms hash does not match exact disclosure content',
  'ancillary regulated compensation requires approved legal evidence',
  'ancillary charge authorization requires an active approved service',
  'ancillary charge identity, linkage, service, amount, and source facts are immutable',
  'No real banking, ACH, escrow custody, or production money movement exists'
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

const productCooccurrence = regexCooccurrence(implementationFiles, {
  managedOOCompensationModel: [/managed[ -]?owner[ -]?operator/i, /retention/i, /\b(85|86|87|88|89|90)\b/],
  managedOORateBaseModel: [/managed[ -]?owner[ -]?operator/i, /rate[ -]?base/i],
  managedOOSettlementAcceptance: [/managed[ -]?owner[ -]?operator/i, /settlement/i, /\b(85|90)\b/],
  m3FixtureMatrix: [/M3-01/i, /M3-02/i, /M3-03/i, /M3-04/i, /M3-05/i],
  managedOOOptionalRefusal: [/managed[ -]?owner[ -]?operator/i, /optional/i, /refus/i],
  managedOODuplicateDeduction: [/managed[ -]?owner[ -]?operator/i, /duplicate/i, /deduction/i],
  managedOOSeparateTrailerShopContracts: [/managed[ -]?owner[ -]?operator/i, /trailer/i, /shop|maintenance/i, /separate/i],
  ancillaryElectionChargeControlSurface: [/ancillary/i, /election/i, /charge/i, /source_reference|sourceReference/],
  ancillaryPricingPassThroughEntitySurface: [/pricingMode/, /pass.?through/i, /responsibleEntity/],
  maintenanceShopEconomicsSurface: [/maintenance_service_orders/, /gross_margin_percent/, /covered_by_agreement/],
  correctionExactnessSurface: [/reversal/i, /exact/i, /immutable/i, /journal/i],
  serviceInvalidationHoldSurface: [/service invalidation/i, /financial hold/i, /disputed/i],
  accessorialPassThroughSettlementSurface: [/accessorialPassThroughCents/, /contractorCompensation/, /100%/]
});

const docsCooccurrence = regexCooccurrence(docFiles, {
  managedOODesignBoundaryPlan: [/managed[ -]?owner[ -]?operator/i, /configurable/i, /design|analytical/i],
  managedOOFinancialTruthPlan: [/managed[ -]?owner[ -]?operator/i, /retention/i, /service cost/i],
  m3FixtureMatrixPlan: [/M3-01/i, /M3-02/i, /M3-03/i, /M3-04/i, /M3-05/i],
  noPaymentExecutionBoundaryDocs: [/money movement|payment rails|ACH/i, /disabled|does not authorize|no real/i]
});

const expectedSurfaces = {
  settlementCompensationAccessorialAndNoLoadAdjacent: [
    { file: 'lib/settlements.ts', needles: ['accessorial_pass_through', '100%', 'revenueProducingWorkAcceptedCompleted', 'disputed charge-backs remain frozen', 'duplicate identities', 'requires documented contractual or legal basis', 'waterfallProof'] },
    { file: 'tests/unit/settlement-protected-floor-waterfall.test.ts', needles: ['does not recoup deferrals in a week without accepted revenue-producing work', 'freezes disputed chargebacks', 'requires explicit protection classification'] },
    { file: 'tests/unit/financial-assurance-golden.test.ts', needles: ['independent reference, stored golden vector, and engine reconcile exactly'] }
  ],
  ancillaryPricingCostVisibilityAdjacent: [
    { file: 'lib/finance/ancillary.ts', needles: ['pass_through_only', 'contractor charge cannot be below government and premium pass-through amounts', 'responsibleEntityKey', 'unapprovedAnnualNetContributionCents', 'alreadyIncludedInLegacyModel'] },
    { file: 'lib/finance/engine.ts', needles: ['contractorModeledAncillaryServiceCostAnnual', 'alreadyIncludedInLegacyModel', 'COUNSEL/ACCOUNTING ALLOCATION UNRESOLVED', 'entityNetCents'] },
    { file: 'tests/unit/financial-engine.test.ts', needles: ['integrates enabled catalog services without double-counting legacy services and separates entity economics', 'contractorModeledAncillaryServiceCostAnnual', 'equipmentLessorNetIndependentScenarioAnnual'] }
  ],
  disclosureConsentAdjacent: [
    { file: 'lib/ancillary/terms.ts', needles: ['ancillaryTermsPayload', 'ancillaryTermsCanonicalJson', 'ancillaryTermsDisclosureHash'] },
    { file: 'db/migrations/0053_ancillary_revenue_optional_services.sql', needles: ['contractor_service_elections_one_active_service', 'contractor_service_elections_one_active_inclusion', 'ancillary_charge_source_reference_unique', 'covered_by_agreement = false or selling_price_cents = 0'] },
    { file: 'db/migrations/0054_ancillary_activation_approval_controls.sql', needles: ['ancillary_service_activation_requires_approval', 'legal_evidence_document_id is not null', 'management_approved_by is not null'] },
    { file: 'db/migrations/0087_ancillary_regulated_compensation_gate.sql', needles: ['ancillary regulated compensation requires approved legal evidence', 'commission_revenue_cents', 'referral_revenue_cents'] },
    { file: 'db/migrations/0059_ancillary_charge_authorization_activation.sql', needles: ['ancillary charge authorization requires an active approved service'] },
    { file: 'db/migrations/0159_ancillary_election_consent_evidence.sql', needles: ['require typed consent evidence bound to the exact disclosed terms', 'terms_disclosure_hash', 'contractor_service_elections_consent_evidence_unique'] },
    { file: 'db/migrations/0166_ancillary_exact_disclosure_hash_binding.sql', needles: ['active ancillary elections require affirmative election', 'active ancillary elections require typed consent evidence for exact disclosed terms', 'ancillary election terms hash does not match exact disclosure content'] }
  ],
  correctionImmutabilityAdjacent: [
    { file: 'db/migrations/0192_closed_election_financial_corrections.sql', needles: ['Closed elections must not strand already-invoiced settlement, refund, or reversal workflows', 'Already-invoiced financial facts must remain correctable'] },
    { file: 'db/migrations/0196_immutable_financial_correction_evidence.sql', needles: ['immutable typed artifacts', 'refund status requires immutable refund correction evidence covering the refunded amount'] },
    { file: 'db/migrations/0198_exact_financial_reversal_journals.sql', needles: ['reversal status requires exact immutable reversal correction evidence', 'settlement reopening reversal journal must exactly inverse the original journal lines'] },
    { file: 'db/migrations/0201_service_invalidation_charge_holds.sql', needles: ['Service invalidation financial hold', 'suspended elections must not silently accept new charges'] },
    { file: 'db/migrations/0208_ancillary_charge_fact_immutability.sql', needles: ['ancillary charge identity, linkage, service, amount, and source facts are immutable', 'ancillary charge financial facts cannot be deleted'] }
  ],
  maintenanceShopEconomicsAdjacent: [
    { file: 'db/migrations/0053_ancillary_revenue_optional_services.sql', needles: ['create table maintenance_service_orders', 'gross_margin_percent numeric(8,4) generated always', 'maintenance_order_source_reference_unique'] },
    { file: 'lib/actions/ancillary.ts', needles: ['upsertMaintenanceServiceOrderAction', 'maintenance_service_orders', 'covered_by_agreement'] },
    { file: 'app/portal/page.tsx', needles: ['contractor_maintenance_service_disclosures', 'selling_price_cents', 'covered_by_agreement'] }
  ],
  adjacentContractTemplatesAndCostDisclosure: [
    { file: 'legal-package/documents/ancillary-tax-permit-maintenance-rental-terms.html', needles: ['no charge is valid without that signed affirmative election row', 'must not be charged again', 'Contractor may use any qualified repair or inspection vendor', 'Each rental requires inventory identification', 'not approved for signature, enrollment, settlement deduction, filing authority, fee activation, or compensation activation'] },
    { file: 'legal-package/documents/trailer-interchange-lease-addendum.html', needles: ['Trailer Interchange or Trailer Rental Addendum', 'operative legal agreement', 'NOT FOR SIGNATURE'] },
    { file: 'legal-package/documents/driver-facing-total-cost-disclosure.html', needles: ['Weekly fixed-cost disclosure', 'Total fixed weekly cost before fuel and variable expenses', 'Illustrative scenarios', 'not promises'] },
    { file: 'docs/counsel-decision-matrix-rr026.md', needles: ['TP-LP-045 `gfs-service-documentation` | internal policy or checklist', 'coverage gap'] }
  ],
  managedOODesignBoundaryAndNoPaymentRails: [
    { file: 'docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md', needles: ['Binding posture:** design-only', 'Managed owner-operator commercial terms remain configurable proposals', 'Managed owner-operator economics use versioned approved terms', 'L4 automation never overrides these gates'] },
    { file: 'docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md', needles: ['this plan authorizes no implementation by itself', 'queued design implementation sequence', 'PR G1-DOM-06', 'managed owner-operator modeled economics use explicitly approved versioned terms only'] },
    { file: 'docs/SETTLEMENT_ESCROW.md', needles: ['No real banking, ACH, escrow custody, or production money movement exists'] },
    { file: 'docs/LIFECYCLE_MODULES.md', needles: ['real payment rails', 'remain disabled'] }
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
  limitation: 'static literal/regex scan only; zero-hit canonical vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser/legal-CPA behavior not executed',
  scanned: { implementationFileCount: implementationFiles.length, codeFileCount: productFiles.length, legalPackageTextAssetCount: legalPackageFiles.length, docsFileCount: docFiles.length },
  co12AcceptanceNeedleHitCounts: { implementation: productScan.counts, docs: docsScan.counts },
  co12AcceptanceNeedleHitFiles: { implementation: productScan.hitFiles, docs: docsScan.hitFiles },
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
    implementationManagedOOCompensationModelCount: productCooccurrence.managedOOCompensationModel.length,
    implementationManagedOORateBaseModelCount: productCooccurrence.managedOORateBaseModel.length,
    implementationManagedOOSettlementAcceptanceCount: productCooccurrence.managedOOSettlementAcceptance.length,
    implementationM3FixtureMatrixCount: productCooccurrence.m3FixtureMatrix.length,
    implementationManagedOOOptionalRefusalCount: productCooccurrence.managedOOOptionalRefusal.length,
    implementationManagedOODuplicateDeductionCount: productCooccurrence.managedOODuplicateDeduction.length,
    implementationManagedOOSeparateTrailerShopContractsCount: productCooccurrence.managedOOSeparateTrailerShopContracts.length,
    implementationAncillaryElectionChargeControlSurfaceCount: productCooccurrence.ancillaryElectionChargeControlSurface.length,
    implementationMaintenanceShopEconomicsSurfaceCount: productCooccurrence.maintenanceShopEconomicsSurface.length,
    implementationCorrectionExactnessSurfaceCount: productCooccurrence.correctionExactnessSurface.length,
    implementationAccessorialPassThroughSettlementSurfaceCount: productCooccurrence.accessorialPassThroughSettlementSurface.length,
    docsManagedOODesignBoundaryPlanCount: docsCooccurrence.managedOODesignBoundaryPlan.length,
    docsManagedOOFinancialTruthPlanCount: docsCooccurrence.managedOOFinancialTruthPlan.length,
    docsM3FixtureMatrixPlanCount: docsCooccurrence.m3FixtureMatrixPlan.length,
    docsNoPaymentExecutionBoundaryDocsCount: docsCooccurrence.noPaymentExecutionBoundaryDocs.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co12-managed-operator-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co12-managed-operator-static.json', implementationFileCount: implementationFiles.length, codeFileCount: productFiles.length, legalPackageTextAssetCount: legalPackageFiles.length, docsFileCount: docFiles.length, implementationAcceptanceLiteralTotalHits: implementationAcceptanceTotal, docsAcceptanceLiteralTotalHits: docsAcceptanceTotal, implementationAdjacentLiteralTotalHits: implementationAdjacentTotal, missingExpectedSurfaceNeedleCount, cooccurrence: { managedOOCompensationModel: productCooccurrence.managedOOCompensationModel.length, m3FixtureMatrix: productCooccurrence.m3FixtureMatrix.length, duplicateDeduction: productCooccurrence.managedOODuplicateDeduction.length, separateTrailerShop: productCooccurrence.managedOOSeparateTrailerShopContracts.length, ancillarySurface: productCooccurrence.ancillaryElectionChargeControlSurface.length, correctionExactness: productCooccurrence.correctionExactnessSurface.length } }));
