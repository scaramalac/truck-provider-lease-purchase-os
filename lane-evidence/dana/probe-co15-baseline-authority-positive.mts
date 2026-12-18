import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { PROGRAMS, calculateAllPrograms, calculateProgram, fleetMix, inclusiveOptionContractorComparison, type FinancialInputs } from '../../lib/finance/engine';
import { populateTemplateSections } from '../../lib/contracts/rendering';
import { resolveLegalChecklist } from '../../lib/legal-workflow/rules-engine';
import { controlTotals, integrationIdentityKey, parseCsv, payloadHash, validateDatatruckCsvRows } from '../../lib/integrations/csv';
import { evaluateIntegratedValidationPack, isBundleContainedArtifactPath } from '../../lib/integrated-validation-gate';

const PIN = '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810';
const sha256 = (buffer: Buffer | string) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const keyList = (value: object) => Object.keys(value).sort();
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });
const git = (args: string) => execSync(`git ${args}`, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).trim();

function canonicalizeMigrationSql(value: string) {
  const loneCr = /\r(?!\n)/.test(value);
  const hasCrLf = value.includes('\r\n');
  const hasBareLf = value.replace(/\r\n/g, '').includes('\n');
  if (loneCr || (hasCrLf && hasBareLf)) throw new Error('noncanonical migration line endings');
  return value.replace(/\r\n/g, '\n');
}

const migrationFiles = git('ls-files db/migrations').split(/\r?\n/).filter(Boolean);
const migrationText = migrationFiles.map((file) => lower(file)).join('\n');
const libFiles = git('ls-files lib').split(/\r?\n/).filter((file) => /\.(ts|tsx|mts|js)$/.test(file));
const testFiles = git('ls-files tests').split(/\r?\n/).filter((file) => /\.(ts|tsx|mts|js)$/.test(file));
const implementationCorpus = [...libFiles, ...migrationFiles].map((file) => lower(file)).join('\n');
const testCorpus = testFiles.map((file) => lower(file)).join('\n');

const migrationEvidence = JSON.parse(text('lane-evidence/atlas/binding-rc-run-2b470085/migration-db-rows.json'));
const provisioning = JSON.parse(text('lane-evidence/atlas/binding-rc-run-2b470085/provisioning-transcript.json'));
const rollupValidation = JSON.parse(text('lane-evidence/atlas/binding-rc-run-2b470085/rollup-validation.json'));
const migrationApplyingLines = provisioning.migrationTranscript.verbatimBounded.split(/\r?\n/).filter((line: string) => /^applying \d{4,}z?_/.test(line));
const migrationRows = migrationEvidence.rows as Array<{ filename: string; sha256: string }>;
const mismatchedCurrentMigrationRows = migrationRows.filter((row) => {
  const path = `db/migrations/${row.filename}`;
  if (!fs.existsSync(path)) return true;
  return sha256(canonicalizeMigrationSql(text(path))) !== row.sha256;
});
const implementationDiffSincePin = git(`diff --name-only ${PIN}..HEAD -- app lib db tests scripts`).split(/\r?\n/).filter(Boolean);
const docsDiffSincePin = git(`diff --name-only ${PIN}..HEAD -- docs`).split(/\r?\n/).filter(Boolean);
const migrationTranscriptHash = sha256(provisioning.migrationTranscript.verbatimBounded);
const seedTranscriptHash = sha256(provisioning.seedTranscript.verbatimBounded);
const baselineMigrationEvidenceAdjacency = finish({
  exactPinArtifactCommit: migrationEvidence.manifest.commitSha === PIN,
  manifestEntryCount244: migrationEvidence.manifest.entryCount === 244 && migrationRows.length === 244,
  manifestHead0248: migrationEvidence.manifest.headFilename === '0248_posting_batches_source_unique_constraint_rename.sql',
  artifactComparisonEmpty: migrationEvidence.comparison.missingAppliedMigrations.length === 0 && migrationEvidence.comparison.unexpectedAppliedMigrations.length === 0 && migrationEvidence.comparison.mismatchedMigrationHashes.length === 0,
  transcriptHashRecomputesExactly: migrationTranscriptHash === provisioning.migrationTranscript.sha256 && Buffer.byteLength(provisioning.migrationTranscript.verbatimBounded) === provisioning.migrationTranscript.byteLength,
  migrationTranscriptApplies244InOrder: migrationApplyingLines.length === 244 && migrationApplyingLines[0] === 'applying 0001_foundation.sql' && migrationApplyingLines.at(-1) === 'applying 0248_posting_batches_source_unique_constraint_rename.sql',
  migrationTranscriptCompletionPresent: provisioning.migrationTranscript.verbatimBounded.includes('runtime privileges aligned for 4 actor roles') && provisioning.migrationTranscript.verbatimBounded.includes('migrations complete'),
  seedTranscriptHashRecomputesExactly: seedTranscriptHash === provisioning.seedTranscript.sha256 && provisioning.seedTranscript.verbatimBounded.includes('synthetic seed complete'),
  allRowsHashMatchCurrentCanonicalFiles: migrationRows.length === 244 && mismatchedCurrentMigrationRows.length === 0,
  implementationSurfacesUnchangedSincePin: implementationDiffSincePin.length === 0,
  docsDriftSincePinTransparentlySmall: docsDiffSincePin.join('|') === 'docs/ARCHITECTURE-CURRENT-STATE.md|docs/PHASE11_REQUIREMENTS_TRACEABILITY.md|docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',
  rollupOverallHonestlyFailed: rollupValidation.verdict === 'fail' && Array.isArray(rollupValidation.findings) && rollupValidation.findings.length > 0,
  currentMigrationFileCount244: migrationFiles.filter((file) => file.endsWith('.sql')).length === 244
});

const legacySupplementalOff: Partial<FinancialInputs> = {
  ifta_participation_rate_percent: 0,
  tractor_physical_damage_participation_rate_percent: 0,
  trailer_physical_damage_participation_rate_percent: 0,
  equipment_group_enabled: 0
};
const allPrograms = calculateAllPrograms(legacySupplementalOff);
const fleet = fleetMix({ contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }, legacySupplementalOff);
const inclusiveComparison = inclusiveOptionContractorComparison();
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
const legacyLpRegressionAdjacency = finish({
  programKeysExactlyFour: keyList(PROGRAMS).join('|') === 'all_inclusive|contractor_owned|newer_rental|standard_rental',
  programSharesExact: PROGRAMS.contractor_owned.contractorPercent === 77 && PROGRAMS.standard_rental.contractorPercent === 77 && PROGRAMS.newer_rental.contractorPercent === 77 && PROGRAMS.all_inclusive.contractorPercent === 70,
  carrierSharesComplement100: Object.values(PROGRAMS).every((program) => program.contractorPercent + program.economicSharePercent === 100),
  rentalBaselinesExact: PROGRAMS.contractor_owned.rentalWeekly === 0 && PROGRAMS.standard_rental.rentalWeekly === 350 && PROGRAMS.newer_rental.rentalWeekly === 400 && PROGRAMS.all_inclusive.rentalWeekly === 0,
  canonicalPerProgramProfitBaselinesExact: allPrograms.contractor_owned.profitBeforeSeparatelyModeledCostsAnnual === 66483.85 && allPrograms.standard_rental.profitBeforeSeparatelyModeledCostsAnnual === 74283.85 && allPrograms.newer_rental.profitBeforeSeparatelyModeledCostsAnnual === 76883.85 && allPrograms.all_inclusive.profitBeforeSeparatelyModeledCostsAnnual === 89083.85,
  fleetSeparationBaselinesExact: fleet.annualFreightRevenue === 7500000 && fleet.annualCombinedEconomicContributionBeforeEntityAllocation === 1201257.75 && fleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario === 997257.75 && fleet.annualEquipmentLessorNetIndependentScenario === 204000,
  inclusiveComparisonExact: inclusiveComparison.sevenPointImpliedCompensationDifference === 35000 && inclusiveComparison.standardRentAnnual === 18200 && inclusiveComparison.newerRentAnnual === 20800,
  foundationProgramVocabularyConstrained: migrationText.includes("code in ('a_owner','b_standard','c_newer','d_inclusive')") && migrationText.includes('check (contractor_percent + gross_pool_percent = 100)'),
  legalPackageProgramTextPresent: text('legal-package/documents/driver-facing-total-cost-disclosure.html').includes('A contractor-owned, no rent / B standard rental $350/week / C newer-model rental $400/week / D all-inclusive trailer program at 70% contractor share'),
  legalRulesResolveFourPrograms: programResolutions.every(({ resolution }) => resolution.documents.length > 0),
  legalRulesDeterministic: resolveLegalChecklist(manifest, completeFacts).resolutionHash === resolveLegalChecklist(manifest, completeFacts).resolutionHash,
  legalExecutionStillBlocked: programResolutions.every(({ resolution }) => resolution.activationBlocked === true && resolution.documents.some((document: any) => document.executionBlocked === true))
});

const renderPayload = {
  transactionType: 'accelerated_lease_purchase', effectiveDate: '2026-04-01', commencementDate: '2026-04-01', endDate: '2028-03-31',
  contractorLegalName: 'Synthetic Contractor', contractorEmail: 'c@example.invalid', contractorPhone: '555', contractorStatus: 'active',
  carrierLegalName: 'Truck Provider LLC', carrierAddress: 'Address', carrierEmail: 'synthetic.owner@example.invalid', carrierUsdot: 'USDOT', carrierMc: 'MC',
  lessorLegalName: 'Independent Lessor LLC', lessorAddress: 'Lessor Address', lessorEmail: 'lessor@example.invalid', lessorIndependenceConfirmed: true,
  financingProviderType: 'independent_financing_provider', relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.', financingChargeCents: 2260100, nominalAnnualFinancingRatePercent: 43.5789, paymentContinuationIndependentOfCarrier: true,
  tractorUnitId: 'tractor-id', tractorUnitNumber: 'T-1', tractorVin: 'TRACTORVIN1', tractorYearMakeModel: '2021 Tractor', tractorOdometerMiles: 100000,
  trailerUnitId: 'trailer-id', trailerUnitNumber: 'TR-1', trailerVin: 'TRAILERVIN1', trailerYearMakeModel: '2020 Trailer',
  purchasePriceCents: 4500000, downPaymentCents: 0, weeklyPaymentCents: 65000, paymentTermMonths: 24, paymentTermWeeks: 104, startupDeferralWeeks: 2,
  purchaseOptionType: 'purchase option', residualAmountCents: 100,
  businessConfigurationSnapshot: { configVersionId: 'config-id', configVersion: 'v1', configHash: '0'.repeat(64), programCode: 'B_STANDARD', programLabel: 'Standard', contractorPercent: 77, grossPoolPercent: 23, weeklyTrailerRentCents: 35000, ordinaryTrailerTiresIncluded: true, tractorTiresIncluded: false },
  compensationProgramCode: 'B_STANDARD', contractorPercent: 77, carrierPercent: 23, weeklyTrailerRentCents: 35000, trailerRentalElection: true,
  insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
  escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
  operationalElections: { fuelCardTollAdvances: false }, ancillaryServiceElections: [], applicableFees: [], noAdditionalFeesAttested: true,
  governingLaw: 'Illinois', jurisdiction: 'Illinois', contractualDeadlines: [{ key: 'payment_due', date: '2026-04-15', description: 'payment' }],
  equipmentPurchaseCharacterization: 'counsel_unresolved'
} as any;
const renderedSections = populateTemplateSections([{ heading: 'Test', body: '[77% under Option A/B/C / 70% under Option D / other approved written rate ____]\n[A contractor-owned trailer / B standard trailer rental / C newer-model trailer rental / D all-inclusive trailer program]\nGoverning law: Illinois law.' }], renderPayload, 'test-document');
const renderedBody = renderedSections.map((section) => section.body).join('\n');
const inventory = JSON.parse(text('legal-package/document-inventory.json'));
const illinoisAddendum = inventory.find((document: any) => document.slug === 'illinois-compliance-structural-addendum');
const researchRegister = lower('docs/PHASE11_LEGAL_RESEARCH_REGISTER.md');
const relocation = calculateProgram('standard_rental', {
  ...legacySupplementalOff,
  indiana_relocation_scenario_enabled: 1,
  indiana_liability_insurance_savings_percent: 20,
  indiana_other_operating_savings_monthly: 100,
  indiana_contractor_premium_savings_annual: 1000,
  indiana_registration_licensing_expense_annual: 500,
  indiana_recurring_operating_cost_increase_annual: 300,
  indiana_authorized_insurance_compensation_change_annual: 100,
  indiana_relocation_one_time_cost: 10000
}).indianaRelocationComparison;
const illinoisLegalRegisterAdjacency = finish({
  renderingPreservesSelected77Program: renderedBody.includes('77% under selected program B_STANDARD'),
  renderingPreservesProgramOptionLabel: renderedBody.includes('B_STANDARD — Standard'),
  governingLawRendersMandatoryLimits: renderedBody.includes('Mandatory federal leasing rules, safety law, worker-classification law, tax law, equipment-finance law, and non-waivable state protections control') && renderedBody.includes('final choice-of-law validity remains counsel-reviewed'),
  illinoisStructuralAddendumInInventory: Boolean(illinoisAddendum),
  illinoisAddendumCounselReviewRequired: String(illinoisAddendum?.counsel_review_status ?? '').includes('COUNSEL REVIEW REQUIRED'),
  illinoisAddendumNotForSignature: String(illinoisAddendum?.status ?? '').includes('NOT FOR SIGNATURE'),
  legalResearchRegisterIllinoisSpecific: researchRegister.includes('illinois secretary of state elt program') && researchRegister.includes('820 ilcs 405/212.1'),
  legalResearchRegisterUnresolvedQuestions: researchRegister.includes('worker classification under illinois and indiana law') && researchRegister.includes('confirm'),
  relocationNotUsedZeroesEconomics: relocation.carrierRetainedInsuranceSavingsAnnual === 0 && relocation.carrierRecurringProfitImpactAnnual === 0 && relocation.relocationBreakEvenMonths === null,
  relocationStatusExplicit: relocation.status.includes('NOT USED') && relocation.historicalAgreementTreatment.includes('Illinois historical agreements'),
  supplementalActionBlocksRelocationReactivation: lower('lib/actions/supplemental.ts').includes('relocation-not-used-illinois-permanent'),
  launchGateBlocksIndianaActivation: lower('lib/actions/launch-gates.ts').includes('indiana-relocation-not-used-illinois-permanent')
});

const integrationContracts = lower('lib/integrations/contracts.ts');
const integrationCsv = lower('lib/integrations/csv.ts');
const mockProviders = lower('lib/integrations/mock-providers.ts');
const architecture = lower('docs/ARCHITECTURE-CURRENT-STATE.md');
parseCsv('entity_type,external_record_id,legal_name\ncontractor,dt-contractor-1,Synthetic Contractor LLC\n');
const payrollValidation = validateDatatruckCsvRows([{ entity_type: 'payroll_register', external_record_id: 'pay-1' }]);
const totals = controlTotals(parseCsv('entity_type,external_record_id,gross_amount_cents\nfreight_transaction,f1,1000\nfreight_transaction,f2,2500\n'));
const apiRoutes = git('ls-files app/api').split(/\r?\n/).filter(Boolean);
const noDuplicateExternalSystemAdjacency = finish({
  architectureDeclaresSingleModularMonolith: architecture.includes('synthetic-data next.js/postgresql modular monolith') && architecture.includes('not a collection of independent microservices'),
  architectureDeclaresNoLiveWriteback: architecture.includes('no live datatruck api connection, write-back, production accounting integration, bank feed, or real e-signature provider connection'),
  integrationEnvelopeHasSourceRevisionHash: integrationContracts.includes('externalrecordid') && integrationContracts.includes('revisionidentifier') && integrationContracts.includes('payloadhash'),
  csvIdentityRevisionSensitive: integrationIdentityKey('contractor', 'x') !== integrationIdentityKey('contractor', 'x', 'rev-2'),
  payloadHashInsertionOrderInvariant: payloadHash({ a: '1', b: '2' }) === payloadHash({ b: '2', a: '1' }),
  controlTotalsExact: totals.row_count === 2 && totals.gross_amount_cents === '3500' && totals.entity_counts.freight_transaction === 2,
  payrollEntityRejectedByCsvValidator: payrollValidation[0]!.errors.some((error) => error.includes('entity_type')),
  csvValidatorFailsClosedLanguage: integrationCsv.includes('failing closed'),
  mockOnlyProviderBoundary: mockProviders.includes('mockonly: true') && mockProviders.includes('productionactivated: false') && mockProviders.includes('productionwritebackenabled: false'),
  apiNoDispatchPayrollEldWritebackRoutes: !apiRoutes.some((route) => /dispatch|payroll|repair-shop|lending|eld/i.test(route)),
  integrationContractsNoCanonicalPayrollWorkerArrangementEntities: !integrationContracts.includes('payroll_register') && !integrationContracts.includes('worker_engagement') && !integrationContracts.includes('operating_arrangement') && !integrationContracts.includes('asset_arrangement')
});

const gateScript = lower('scripts/daily-report.mjs');
const syncScript = lower('scripts/sync-migration-list.mjs');
const dbFoundationTest = lower('tests/unit/database-foundation.test.ts');
const ivGate = lower('lib/integrated-validation-gate.ts');
const emptyEvaluation = evaluateIntegratedValidationPack({
  packRaw: {},
  artifactHashProbe: () => null,
  expectedCandidateSha: 'a'.repeat(40),
  expectedCandidateTreeHash: 'b'.repeat(40),
  validatedAt: '2026-12-18T00:00:00.000Z'
});
const baselineValidationMachineryAdjacency = finish({
  dailyReportG0InventoryDeliverablePresent: gateScript.includes('inventory submissions/prs/migrations') && gateScript.includes('dependency graph, migration replay, independent ci, blocker register'),
  migrationListScriptDynamicDoctrine: syncScript.includes('never canonize a replacement handwritten static array') && syncScript.includes('runtime-dynamic exact reconciliation'),
  migrationListScriptValidatesOrderingAndDuplicates: syncScript.includes('duplicate numeric ids') && syncScript.includes('documented legacy z-pair exceptions'),
  databaseFoundationUsesDynamicMigrationList: dbFoundationTest.includes("readdirsync('db/migrations')") && dbFoundationTest.includes(".filter((file) => file.endswith('.sql')).sort()"),
  integratedValidationRequiresExactCandidateSha: ivGate.includes('pack candidatesha differs from externally supplied expected candidate sha'),
  integratedValidationRequiresExactTreeHash: ivGate.includes('pack candidatetreehash differs from externally supplied expected candidate tree hash'),
  integratedValidationRecomputesAuthorityArtifactHash: ivGate.includes('authority designation artifact hash mismatch') && ivGate.includes('independent recomputation'),
  emptyPackFailsClosed: emptyEvaluation.verdict === 'fail' && emptyEvaluation.findings.length > 0,
  artifactPathContainmentPositive: isBundleContainedArtifactPath('artifacts/probe/output.json') === true,
  artifactPathContainmentRejectsTraversal: isBundleContainedArtifactPath('artifacts/../secret') === false && isBundleContainedArtifactPath('outside/probe.json') === false,
  architectureMigrationInventoryMatchesCurrent: architecture.includes('244 sql migration files') && migrationFiles.filter((file) => file.endsWith('.sql')).length === 244
});

const canonicalTables = ['domain_parties','domain_party_entity_links','operating_arrangements','worker_engagements','classification_reviews','asset_arrangements','program_enrollments','dimension_snapshot_projections'];
const canonicalModules = ['lib/domain/hybrid-operating-model.ts','lib/domain/dimension-snapshots.ts','lib/hybrid-operating-model.ts','lib/dimension-snapshots.ts','lib/domain/source-authority.ts'];
const hybridDomain = lower('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md');
const hybridPlan = lower('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md');
const canonicalAcceptanceAbsenceScannerControl = finish({
  noCanonicalHybridTables: !canonicalTables.some((table) => migrationText.includes(`create table ${table}`) || migrationText.includes(`create table if not exists ${table}`)),
  noCanonicalHybridModules: !canonicalModules.some((file) => fs.existsSync(file)),
  noCanonicalResolverVocabularyInImplementation: !implementationCorpus.includes('dimensionsnapshotresolver') && !implementationCorpus.includes('sourceauthorityregistry'),
  noIndependentThreeModelWorkerFixtureVocabularyInTests: !testCorpus.includes('managed_owner_operator') && !testCorpus.includes('company_fleet') && !testCorpus.includes('observed_1099'),
  noManagedOwnerOperatorImplementationVocabulary: !implementationCorpus.includes('managed_owner_operator'),
  no85to90ManagedOoTermsInImplementation: !implementationCorpus.includes('85-90') && !implementationCorpus.includes('85% managed') && !implementationCorpus.includes('90% managed'),
  noBaselineConsolidationImplementationVocabulary: !implementationCorpus.includes('baseline consolidation') && !implementationCorpus.includes('hybrid authority') && !implementationCorpus.includes('canonical authority model'),
  noSixEngineRuntimeModules: !implementationCorpus.includes('connect/data fabric') && !implementationCorpus.includes('outcome/value ledger') && !implementationCorpus.includes('decision/ai'),
  designContractExplicitlyDesignOnly: hybridDomain.includes('binding posture:** design-only') && hybridDomain.includes('authorizes no schema migration'),
  implementationPlanExplicitlyNoImplementation: hybridPlan.includes('this plan authorizes no implementation by itself') && hybridPlan.includes('g1 exit cannot be claimed'),
  validationMatrixRequiresHybridNegativeEvidence: hybridPlan.includes('w-2 pay routed into contractor settlement') && hybridPlan.includes('two-tenant identical-external-id test') && hybridPlan.includes('effective-dated split') && hybridPlan.includes('legacy lp regression')
});

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: git('rev-parse HEAD'),
  scope: 'pure/static Windows-development CO15 baseline-consolidation and hybrid-authority verification evidence; non-certifying for binding reliance under CTO Linux pivot; no DB migration execution, browser runtime, payroll/employment decision, production activation, legal approval, external writeback, or CO15 implementation authorization certified',
  artifactProvenance: {
    migrationDbRowsSha256: sha256(fs.readFileSync('lane-evidence/atlas/binding-rc-run-2b470085/migration-db-rows.json')),
    provisioningTranscriptSha256: sha256(fs.readFileSync('lane-evidence/atlas/binding-rc-run-2b470085/provisioning-transcript.json')),
    rollupValidationSha256: sha256(fs.readFileSync('lane-evidence/atlas/binding-rc-run-2b470085/rollup-validation.json')),
    exactPin: PIN,
    implementationDiffSincePin,
    docsDiffSincePin,
    mismatchedCurrentMigrationRows: mismatchedCurrentMigrationRows.map((row) => row.filename)
  },
  positiveControls: {
    baselineMigrationEvidenceAdjacency,
    legacyLpRegressionAdjacency,
    illinoisLegalRegisterAdjacency,
    noDuplicateExternalSystemAdjacency,
    baselineValidationMachineryAdjacency,
    canonicalAcceptanceAbsenceScannerControl
  },
  observations: {
    interpretationBoundary: 'These controls verify exact migration-evidence artifact consistency, unchanged implementation surfaces since the ratified pin, legacy LP regressions, Illinois/relocation adjacency, modular-monolith/mock-only boundaries, validation machinery, and canonical CO15 implementation absence. They do not implement or certify CO15 baseline consolidation, independent three-model/worker fixtures, hybrid authority resolution, or full prior-test regression.',
    exactCo15ObjectsNotCertifiedHere: [
      'inventory and approval of actual prior submissions and dependency chains as a CO15 execution artifact',
      'coordinator-approved CO15 execution candidate and exact baseline/candidate SHA pair',
      'canonical extension of effective-dated independent hybrid dimensions',
      'independent LP/managed-OO/company-fleet and W-2/observed-1099/unknown fixture matrix',
      'full prior-test clean replay on the CO15 candidate',
      'production/legal/classification authorization',
      'proof of no duplicate systems beyond static/modular-monolith adjacency'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.mkdirSync('lane-evidence/dana/probe-output', { recursive: true });
fs.writeFileSync('lane-evidence/dana/probe-output/co15-baseline-authority-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co15-baseline-authority-positive.json', pass: result.pass, groups: Object.keys(result.positiveControls).length }));
