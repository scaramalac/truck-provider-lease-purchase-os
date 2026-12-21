import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { PROGRAMS } from '../../lib/finance/engine';
import { allocateLevelPayment, newerModelEligibility, purchaseScheduleSummary } from '../../lib/lifecycle';
import { resolveLegalChecklist } from '../../lib/legal-workflow/rules-engine';
import { controlTotals, integrationIdentityKey, payloadHash, parseCsv, validateDatatruckCsvRows } from '../../lib/integrations/csv';
import { parseV4GoldenFixtureSpec, parseV5ReferenceFixtureDocument, canonicalV5Expectation, V5_REFERENCE_CASE_IDS } from '../../tests/helpers/v5-golden-fixtures';

const sha256 = (buffer: Buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });
const keyList = (value: object) => Object.keys(value).sort();

const migrationFiles = execSync('git ls-files db/migrations', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
const migrationText = migrationFiles.map((file) => lower(file)).join('\n');
const hybridDomain = lower('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md');
const hybridPlan = lower('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md');
const integrationContracts = lower('lib/integrations/contracts.ts');
const integrationCsv = lower('lib/integrations/csv.ts');
const lifecycleMigration = lower('db/migrations/0001_foundation.sql');
const concurrencyMigration = lower('db/migrations/0003_concurrency_exclusion_constraints.sql');
const performanceMigration = lower('db/migrations/0098_performance_intelligence_foundation.sql');
const ancillaryMigration = lower('db/migrations/0053_ancillary_revenue_optional_services.sql');
const mockProviders = lower('lib/integrations/mock-providers.ts');
const settlementActions = lower('lib/actions/settlements.ts');

const canonicalTables = [
  'domain_parties', 'domain_party_entity_links', 'operating_arrangements', 'worker_engagements',
  'classification_reviews', 'asset_arrangements', 'program_enrollments', 'dimension_snapshot_projections'
];
const canonicalModules = [
  'lib/domain/hybrid-operating-model.ts', 'lib/domain/dimension-snapshots.ts', 'lib/hybrid-operating-model.ts', 'lib/dimension-snapshots.ts'
];
const canonicalSurfaceAbsence = finish({
  noCanonicalHybridTables: !canonicalTables.some((table) => migrationText.includes(`create table ${table}`) || migrationText.includes(`create table if not exists ${table}`)),
  noCanonicalHybridModules: !canonicalModules.some((file) => fs.existsSync(file)),
  noLibDomainDirectory: !fs.existsSync('lib/domain'),
  noHybridDomainRoute: !fs.existsSync('app/(authenticated)/hybrid-domain') && !fs.existsSync('app/(authenticated)/operating-arrangements'),
  integrationContractsNoPayrollWorkerArrangementEntities: !integrationContracts.includes('payroll_register') && !integrationContracts.includes('worker_engagement') && !integrationContracts.includes('operating_arrangement') && !integrationContracts.includes('asset_arrangement'),
  csvEntityEnumNoPayrollWorkerArrangementEntities: !integrationCsv.includes("'payroll_register'") && !integrationCsv.includes("'worker_engagement'") && !integrationCsv.includes("'operating_arrangement'") && !integrationCsv.includes("'asset_arrangement'"),
  domainContractDesignOnly: hybridDomain.includes('binding posture:** design-only') && hybridDomain.includes('authorizes no schema migration'),
  implementationPlanAuthorizesNoImplementation: hybridPlan.includes('this plan authorizes no implementation by itself'),
  implementationPlanRequiresDecisionGate: hybridPlan.includes('decision gate before code') && hybridPlan.includes('cto/architect disposition'),
  noG1DomImplementationEvidenceInPlan: hybridPlan.includes('g1 exit cannot be claimed') && hybridPlan.includes('independent review')
});

const designContractCompleteness = finish({
  operatingModelFamiliesSeparated: hybridDomain.includes('`lease_purchase`') && hybridDomain.includes('`managed_owner_operator`') && hybridDomain.includes('`company_fleet`'),
  observedRelationshipNotClassification: hybridDomain.includes('observed worker-relationship evidence states') && hybridDomain.includes('not legal classification conclusions'),
  independentDimensionsDeclared: ['operating model', 'worker relationship evidence', 'classification review', 'compensation method', 'compensation/pay channel', 'asset ownership/control', 'operating authority', 'payer/employing or contracting entity', 'jurisdiction', 'time'].every((needle) => hybridDomain.includes(needle)),
  noDimensionInference: hybridDomain.includes('no dimension may be inferred solely from another'),
  lpPreservationCanon: hybridDomain.includes('preserve lp exactly') && hybridDomain.includes('historical fixture behavior are not rewritten'),
  noGlobal1099Backfill: hybridDomain.includes('no global 1099 default') && hybridDomain.includes('blanket-backfilled'),
  w2NeverContractorSettlement: hybridDomain.includes('w-2 percentage pay is wages') && hybridDomain.includes('never be calculated, posted, labeled, or deducted through contractor settlement machinery'),
  observed1099ActivationBlocked: hybridDomain.includes('observed 1099 is not authorization') && hybridDomain.includes('new activation is blocked'),
  dimensionSnapshotShape: hybridDomain.includes('interface dimensionsnapshot') && hybridDomain.includes('completeness') && hybridDomain.includes('unresolveddimensions') && hybridDomain.includes('conflictreasons'),
  validObservationSourceTimesSeparated: hybridDomain.includes('valid time') && hybridDomain.includes('observation/ingestion time') && hybridDomain.includes('source event time'),
  ambiguousMappingsRemainUnresolved: hybridDomain.includes('ambiguous vin, driver, worker, contractor, payer, or legal-entity mappings remain unresolved'),
  serviceCatalogDefined: ['partydirectory', 'operatingarrangementregistry', 'workerengagementregister', 'assetarrangementregistry', 'programtermscatalog', 'classificationreviewregister', 'dimensionsnapshotresolver', 'sourceauthorityregistry'].every((needle) => hybridDomain.replace(/[^a-z]/g, '').includes(needle)),
  validationContractPresent: hybridDomain.includes('two tenants with identical external ids produce independent canonical records') && hybridDomain.includes('duplicate source replay does not duplicate canonical facts or financial outcomes'),
  nonGoalsPresent: hybridDomain.includes('no payroll execution') && hybridDomain.includes('no settlement/escrow posting changes') && hybridDomain.includes('no worker classification decision engine') && hybridDomain.includes('no live external write-back'),
  openDecisionsRequireDisposition: hybridDomain.includes('open architecture decisions requiring explicit disposition') && hybridDomain.includes('migration numbering/order')
});

const manifest = JSON.parse(text('legal-package/phase11-legal-document-manifest.json'));
const completeFacts = {
  contractorType: 'independent_contractor',
  contractorEntityType: 'business_entity',
  driverStructure: 'single_driver',
  programCode: 'B_STANDARD',
  jurisdiction: 'Illinois',
  equipmentTransactionPresent: true,
  equipmentOwnershipStructure: 'equipment_group_financed_tractor',
  equipmentTransactionType: 'financed_purchase',
  ownershipPath: 'accelerated_lease_purchase',
  walkawaySelected: false,
  maintenanceReserveRequired: true,
  tireReserveRequired: false,
  securityEscrowRequired: true,
  optionalServiceSlugs: [],
  triggerEvents: []
};
const programResolutions = ['A_OWNER', 'B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'].map((programCode) => ({ programCode, resolution: resolveLegalChecklist(manifest, { ...completeFacts, programCode }) }));
const missingFactsResolution = resolveLegalChecklist(manifest, { contractorType: 'independent_contractor', triggerEvents: [] });
const contradictoryResolution = resolveLegalChecklist(manifest, { ...completeFacts, programCode: 'A_OWNER', equipmentTransactionPresent: false, equipmentOwnershipStructure: 'contractor_owned_tractor', equipmentTransactionType: 'purchase', ownershipPath: 'none' });
const contradictoryTp38 = contradictoryResolution.documents.find((document: any) => document.documentId === 'TP-LP-038');
const legacyLpCompatibilityAdjacent = finish({
  legacyFinanceProgramKeysExactlyFour: keyList(PROGRAMS).join('|') === 'all_inclusive|contractor_owned|newer_rental|standard_rental',
  legacyFinanceSharesSum100: Object.values(PROGRAMS).every((program) => Math.abs((program.contractorPercent + program.economicSharePercent) - 100) < 0.000001),
  migrationLpProgramCodesExactlyFour: migrationText.includes("code in ('a_owner','b_standard','c_newer','d_inclusive')"),
  legalRulesResolveAllFourPrograms: programResolutions.length === 4 && programResolutions.every(({ resolution }) => resolution.documents.length > 0),
  legalRulesDeterministic: resolveLegalChecklist(manifest, completeFacts).resolutionHash === resolveLegalChecklist(manifest, completeFacts).resolutionHash,
  legalRulesChangeWithAuthoritativeFacts: resolveLegalChecklist(manifest, { ...completeFacts, programCode: 'D_INCLUSIVE' }).resolutionHash !== resolveLegalChecklist(manifest, completeFacts).resolutionHash,
  missingFactsAwaitingInformationNotGuessed: missingFactsResolution.documents.some((document: any) => document.requiredStatus === 'awaiting_information') && missingFactsResolution.activationBlocked === true,
  contradictoryEquipmentFactsAwaitingInformation: contradictoryTp38?.requiredStatus === 'awaiting_information' && String(contradictoryTp38?.applicabilityReason).includes('contradictory authoritative facts'),
  executionBlockedPendingCounsel: programResolutions.every(({ resolution }) => resolution.activationBlocked === true && resolution.documents.some((document: any) => document.executionBlocked === true)),
  foundationHasLpProgramConfig: migrationText.includes("code in ('a_owner','b_standard','c_newer','d_inclusive')"),
  settlementIsContractorArtifact: migrationText.includes('create table settlement_statements') && migrationText.includes('contractor_id uuid not null'),
  contractProductionExecutionGatePresent: migrationText.includes('production contract execution blocked without counsel approval')
});

const eligible2026 = newerModelEligibility({ modelYear: 2024, contractEffectiveDate: '2026-06-01T00:00:00Z', conditionStatus: 'serviceable', inspectionPassed: true });
const ineligible2026 = newerModelEligibility({ modelYear: 2023, contractEffectiveDate: '2026-06-01T00:00:00Z', conditionStatus: 'serviceable', inspectionPassed: true });
const schedule = { agreedEquipmentValueCents: 5000000, initialPaymentCents: 0, weeklyPaymentCents: 100000, termWeeks: 52, deferredPaymentWeeks: 0, financingChargeCents: 200000, purchaseOptionCents: 100000, residualObligationCents: 0 };
const allocation = allocateLevelPayment(schedule);
const purchaseSummary = purchaseScheduleSummary(schedule, [
  { amountCents: 100000, principalCents: 96154, interestCents: 3846, feeCents: 0 },
  { amountCents: 100000, principalCents: 96153, interestCents: 3847, feeCents: 0 }
]);
const effectiveDatingAndVersionAdjacency = finish({
  newerTrailerLocksToContractYear: eligible2026.eligible === true && eligible2026.oldestEligibleModelYear === 2024 && eligible2026.lockedReferenceYear === 2026,
  olderTrailerIneligibleAtSameContractDate: ineligible2026.eligible === false,
  newerTrailerRuleNotRetroactivelyDowngraded: eligible2026.rule.includes('not retroactively downgraded'),
  allocationExactPrincipal: allocation.reduce((sum, row) => sum + row.principalCents, 0) === 5000000,
  allocationExactFinancing: allocation.reduce((sum, row) => sum + row.financingChargeCents, 0) === 200000,
  purchaseSummaryExactAndNotVestedEquity: purchaseSummary.principalPaid === 192307 && purchaseSummary.remainingPrincipal === 4807693 && purchaseSummary.ownershipControl.includes('not vested ownership equity'),
  configVersionsImmutable: migrationText.includes('business configuration terms are immutable; create a superseding version'),
  configOverlapTriggerPresent: migrationText.includes('overlapping approved/active business configuration period'),
  configOverlapExclusionConstraint: concurrencyMigration.includes('no_overlapping_approved_config_periods'),
  equipmentOverlapExclusionConstraint: concurrencyMigration.includes('no_overlapping_equipment_assignments'),
  ancillaryVersionsEffectiveDatedHashed: ancillaryMigration.includes('ancillary_service_price_versions') && ancillaryMigration.includes('effective_from date not null') && ancillaryMigration.includes('version_hash text not null'),
  performanceAssignmentsEffectiveDated: performanceMigration.includes('performance_driver_contractor_assignments') && performanceMigration.includes('effective_from date not null')
});

const historicalSettlementAndTenantAdjacency = finish({
  settlementCorrectionLineageFieldPresent: migrationText.includes('corrected_statement_id uuid'),
  settlementReversalNarrativePreservesHistory: settlementActions.includes('settlement correction reversal restores') || settlementActions.includes('original history preserved'),
  journalLinesImmutable: migrationText.includes('prevent_posted_journal_line_mutation'),
  contractorsTenantScoped: migrationText.includes('create table contractors') && migrationText.includes('unique (organization_id, legal_name)'),
  equipmentTenantScopedCompositeFk: migrationText.includes('foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id)'),
  settlementTenantScopedCompositeFk: migrationText.includes('foreign key (corrected_statement_id, organization_id) references settlement_statements(id, organization_id)'),
  performanceDriverTypeNotCanonicalClassification: performanceMigration.includes("driver_type text not null check") && hybridDomain.includes('not a classification field'),
  settlementNotPayrollDesignBoundary: hybridDomain.includes('must not become w-2 payroll records'),
  rlsMigrationsPresentForCoreTables: migrationFiles.some((file) => file.includes('contractor_rls')) && migrationFiles.some((file) => file.includes('equipment_group_internal_rls'))
});

const validContractorCsv = 'entity_type,external_record_id,legal_name\ncontractor,dt-contractor-1,Synthetic Contractor LLC\n';
const parsedRows = parseCsv(validContractorCsv);
const validValidation = validateDatatruckCsvRows(parsedRows);
const malformedPayrollValidation = validateDatatruckCsvRows([{ entity_type: 'payroll_register', external_record_id: 'pay-1' }]);
const malformedEquipmentValidation = validateDatatruckCsvRows([{ entity_type: 'equipment_assignment', external_record_id: 'assign-1' }]);
const csvTotals = controlTotals(parseCsv('entity_type,external_record_id,gross_amount_cents\nfreight_transaction,f1,1000\nfreight_transaction,f2,2500\n'));
const sourceIdentityAndReplayAdjacency = finish({
  csvParserValidRowAccepted: parsedRows.length === 1 && validValidation.length === 1 && validValidation[0]!.errors.length === 0,
  payrollEntityRejectedClosed: malformedPayrollValidation[0]!.errors.some((error) => error.includes('entity_type')),
  incompleteEquipmentAssignmentRejected: malformedEquipmentValidation[0]!.errors.some((error) => error.includes('truck_external_record_id')) && malformedEquipmentValidation[0]!.errors.some((error) => error.includes('contractor_external_record_id')),
  identityKeyRevisionSensitive: integrationIdentityKey('contractor', 'x') !== integrationIdentityKey('contractor', 'x', 'rev-2'),
  identityKeyEntitySensitive: integrationIdentityKey('contractor', 'x') !== integrationIdentityKey('truck', 'x'),
  payloadHashDeterministicAcrossInsertionOrder: payloadHash({ a: '1', b: '2' }) === payloadHash({ b: '2', a: '1' }),
  controlTotalsExact: csvTotals.row_count === 2 && csvTotals.gross_amount_cents === '3500' && csvTotals.entity_counts.freight_transaction === 2,
  envelopeContractHasRevisionPayloadHash: integrationContracts.includes('revisionidentifier') && integrationContracts.includes('payloadhash'),
  mockOnlyBoundaryPresent: mockProviders.includes('mockonly: true') && mockProviders.includes('productionactivated: false') && mockProviders.includes('productionwritebackenabled: false')
});

const goldenPath = 'C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md';
const referencePath = 'C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json';
const goldenBuffer = fs.existsSync(goldenPath) ? fs.readFileSync(goldenPath) : null;
const referenceBuffer = fs.existsSync(referencePath) ? fs.readFileSync(referencePath) : null;
let referenceFixture: ReturnType<typeof parseV5ReferenceFixtureDocument> | null = null;
let v4Spec: ReturnType<typeof parseV4GoldenFixtureSpec> | null = null;
try { if (referenceBuffer) referenceFixture = parseV5ReferenceFixtureDocument(JSON.parse(referenceBuffer.toString('utf8')), 'host v5 reference fixtures'); } catch {}
try { if (goldenBuffer) v4Spec = parseV4GoldenFixtureSpec(goldenBuffer.toString('utf8'), 'host v4 golden fixture specification'); } catch {}
const fixtureCase = (id: string) => referenceFixture?.cases.find((row) => row.id === id);
const v5ExecutionReferences = execSync('git grep -l -E "executeV5GoldenFixtures|runV5GoldenFixtureCases" -- app lib db scripts tests', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
const implementationV5ExecutionReferences = v5ExecutionReferences.filter((file) => /^(app|lib|db)\//.test(file));
const nonHarnessV5ExecutionReferences = v5ExecutionReferences.filter((file) => !['tests/helpers/v5-golden-fixtures.ts', 'tests/unit/v5-golden-fixture-harness.test.ts'].includes(file));
const hostFixtureHarnessBoundary = finish({
  hostGoldenFixturePresent: goldenBuffer !== null,
  hostReferenceFixturePresent: referenceBuffer !== null,
  v4SpecParsesExact12: v4Spec?.items.length === 12,
  v5FixtureParsesExact12: referenceFixture?.cases.length === 12,
  v5CoverageExactIds: referenceFixture ? referenceFixture.cases.map((row) => row.id).join('|') === V5_REFERENCE_CASE_IDS.join('|') : false,
  v5DomainRelevantCasesPresent: ['V5-F09', 'V5-F11'].every((id) => fixtureCase(id)),
  v5CaseKeysInternallyProjected: fixtureCase('V5-F09') ? keyList(canonicalV5Expectation(fixtureCase('V5-F09')!)).length > 0 : false,
  v4EffectiveDatedSplitItemPresent: v4Spec?.items.some((item) => item.id === 'V4-G10') === true,
  noV5DomainExecutionAdapterFound: implementationV5ExecutionReferences.length === 0 && nonHarnessV5ExecutionReferences.length === 0,
  noConfidentialFixtureValuesInRepoDocs: !text('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md').includes('$10,000') && !text('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md').includes('$10,000')
});

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure/static Windows-development CO11 hybrid-domain verification evidence; non-certifying for binding reliance under CTO Linux pivot; no canonical hybrid schema, resolver, migration/rollback, DB behavior, worker classification, contract execution, payroll execution, settlement posting, money movement, or production activation certified',
  fixtureProvenance: {
    hostGoldenFixtureSha256: goldenBuffer ? sha256(goldenBuffer) : null,
    hostGoldenFixtureBytes: goldenBuffer?.length ?? null,
    hostReferenceFixtureSha256: referenceBuffer ? sha256(referenceBuffer) : null,
    hostReferenceFixtureBytes: referenceBuffer?.length ?? null,
    domainRelevantReferenceCaseIdsObserved: ['V5-F09', 'V5-F11'].filter((id) => fixtureCase(id)),
    v5ExecutionReferencesObserved: v5ExecutionReferences
  },
  positiveControls: {
    canonicalSurfaceAbsence,
    designContractCompleteness,
    legacyLpCompatibilityAdjacent,
    effectiveDatingAndVersionAdjacency,
    historicalSettlementAndTenantAdjacency,
    sourceIdentityAndReplayAdjacency,
    hostFixtureHarnessBoundary
  },
  observations: {
    interpretationBoundary: 'These controls verify design-contract presence, canonical implementation absence, legacy LP/effective-date/version/history/source-envelope adjacency, and fixture-harness boundary. They do not implement or certify CO11 canonical dated program assignments, hybrid schema migration, service catalog implementation, synthetic mixed-fleet fixtures, ambiguous-record handling, two-tenant canonical negatives, rollback, classification migration evidence, or independently derived hybrid expected-versus-actual execution.',
    exactCo11ObjectsNotCertifiedHere: [
      'canonical dated program assignments separating authority, worker, equipment owner, and compensation',
      'backward-compatible additive hybrid schema and canonical domain service catalog',
      'synthetic-first migration of mixed fleet fixtures',
      'ambiguous hybrid records remaining unresolved',
      'mixed-fleet positive and two-tenant negative tests',
      'migration/rollback execution evidence',
      'effective-date and classification migration evidence at canonical domain scope',
      'independent review of a landed implementation'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.mkdirSync('lane-evidence/dana/probe-output', { recursive: true });
fs.writeFileSync('lane-evidence/dana/probe-output/co11-hybrid-domain-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co11-hybrid-domain-positive.json', pass: result.pass, groups: Object.keys(result.positiveControls).length }));
