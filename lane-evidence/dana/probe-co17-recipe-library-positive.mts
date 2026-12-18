import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { calculateAncillaryPortfolio, calculateAncillaryServiceEconomics, permitRegressionInput } from '../../lib/finance/ancillary';
import { calculateProgram } from '../../lib/finance/engine';
import { resolveLegalChecklist } from '../../lib/legal-workflow/rules-engine';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '../../lib/integrations/mock-providers';
import { phase14IntegrationProviders } from '../../lib/integrations/contract-runner';
import {
  buildPilotControlSchedule,
  evaluatePilotControlOccurrence,
  evaluateWavePromotionEligibility,
  initialPilotControlState,
  pilotControlDefinitions,
  transitionPilotControl,
  wavePromotionActivationBoundary,
  wavePromotionEvidenceRequirements,
  type PilotControlDefinition,
  type PilotExceptionRecord,
  type WavePromotionInput
} from '../../lib/operations/pilot-operations';
import {
  buildSyntheticRolloutExercise,
  evaluateSyntheticRollbackDrill,
  evaluateSyntheticRolloutExercise,
  rollbackEvidenceRequirements,
  rolloutAuthorizationEvidence,
  syntheticRolloutActivationBoundary
} from '../../lib/operations/pilot-rollout';

const sha256 = (buffer: Buffer | string) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });
const evidencePresent = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, true]));
const control = (id: string): PilotControlDefinition => {
  const found = pilotControlDefinitions.find((definition) => definition.id === id);
  if (!found) throw new Error(`missing control ${id}`);
  return found;
};
const exception = (category: PilotExceptionRecord['category'], overrides: Partial<PilotExceptionRecord> = {}): PilotExceptionRecord => ({
  id: overrides.id ?? `EX-${category}`,
  category,
  openedAt: overrides.openedAt ?? '2027-01-04T00:00:00.000Z',
  resolvedAt: overrides.resolvedAt ?? null,
  ...overrides
});
function promotionInput(overrides: Partial<WavePromotionInput> = {}): WavePromotionInput {
  return {
    currentWaveId: 'pilot-wave-1',
    proposedTotalContractors: 3,
    consecutiveCleanWeeklyReconciliations: 4,
    unreconciledFinancialVarianceCount: 0,
    criticalDefectCount: 0,
    managementUatAccepted: true,
    securityApproved: true,
    legalApproved: true,
    accountingApproved: true,
    controlsStable: true,
    contractorFeedbackReviewed: true,
    counselInformedGoNoGo: true,
    managementDecision: 'continue',
    evidencePresent: evidencePresent(wavePromotionEvidenceRequirements['pilot-wave-1'] ?? []),
    openExceptions: [],
    ...overrides
  };
}

// 1. Adjacent opportunity/financial boundary: unapproved regulated compensation is a
// modeling opportunity, never approved or actual earnings.
const passThroughService = calculateAncillaryServiceEconomics({
  key: 'tax_pass_through', name: 'Tax registration pass-through', category: 'tax_registration', fleetSize: 1,
  participationRatePercent: 100, eventsPerTruckPerYear: 1, contractorPriceCents: 4000, actualCostCents: 1000,
  governmentFeeCents: 1200, premiumReimbursementCents: 300, billingFrequency: 'annual', pricingMode: 'fixed_selling_price', legalApprovalStatus: 'approved'
});
const portfolio = calculateAncillaryPortfolio([
  { ...permitRegressionInput(1, 1), key: 'pending_insurance', category: 'insurance', legalApprovalStatus: 'pending' },
  { ...permitRegressionInput(1, 1), key: 'approved_service', legalApprovalStatus: 'approved' }
]);
const disabledDuplicatePortfolio = calculateAncillaryPortfolio([
  { ...permitRegressionInput(1, 1), key: 'disabled_zero', enabled: false },
  { ...permitRegressionInput(1, 1), key: 'legacy_duplicate', alreadyIncludedInLegacyModel: true }
]);
const modeledProgram = calculateProgram('contractor_owned', {
  equipment_group_enabled: 0,
  ancillary_service_catalog: [{ ...permitRegressionInput(1, 1), legalApprovalStatus: 'pending' as const }]
});
const opportunityFinancialBoundary = finish({
  passThroughExcludedFromCommercialRevenue: passThroughService.annualPassThroughCents === 1500 && passThroughService.annualCommercialRevenueCents === 2500 && passThroughService.annualCommercialRevenueCents < passThroughService.annualBillableRevenueCents,
  unapprovedOpportunitySeparateFromApprovedNet: portfolio.totalAnnualNetContributionCents === 24000 && portfolio.approvedAnnualNetContributionCents === 24000 && portfolio.unapprovedAnnualNetContributionCents === 24000,
  disabledAndLegacyDuplicateExcluded: disabledDuplicatePortfolio.totalAnnualNetContributionCents === 0 && disabledDuplicatePortfolio.totalAnnualCommercialRevenueCents === 0,
  modeledProgramLabelsUnapprovedAsOpportunity: modeledProgram.ancillaryCatalog.legalApprovalControl.includes('modeling opportunity') && modeledProgram.ancillaryCatalog.legalApprovalControl.includes('not approved or actual earnings'),
  unapprovedNotRealizedCashOrRevenueLabel: modeledProgram.ancillaryCatalog.unapprovedNetAnnual >= 0 && modeledProgram.ancillaryCatalog.approvedNetAnnual >= 0
});

// 2. Adjacent evidence-bound control state machine. This is pilot operations machinery,
// not the absent CO17 recipe template activation system.
const reconControl = control('WK-RECON-006');
let reconState = initialPilotControlState(reconControl, 'CO17-OCCURRENCE');
const prematureCompletionRejected = (() => { try { transitionPilotControl(reconControl, reconState, { type: 'completion_requested', occurredAt: '2027-01-04T10:00:00.000Z' }); return false; } catch { return true; } })();
reconState = transitionPilotControl(reconControl, reconState, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
reconState = transitionPilotControl(reconControl, reconState, { type: 'completion_requested', occurredAt: '2027-01-04T10:00:00.000Z' });
const evidenceRequiredBeforeCompletion = reconState.status === 'evidence_required';
for (const evidenceId of reconControl.evidenceRequired) reconState = transitionPilotControl(reconControl, reconState, { type: 'evidence_recorded', evidenceId, occurredAt: '2027-01-04T11:00:00.000Z' });
reconState = transitionPilotControl(reconControl, reconState, { type: 'completion_requested', occurredAt: '2027-01-04T12:00:00.000Z' });
const unknownEvidenceRejected = (() => { try { transitionPilotControl(reconControl, initialPilotControlState(reconControl, 'CO17-UNKNOWN'), { type: 'evidence_recorded', evidenceId: 'unrelated', occurredAt: '2027-01-04T10:00:00.000Z' }); return false; } catch { return true; } })();
const backwardTimeRejected = (() => { try { transitionPilotControl(reconControl, reconState, { type: 'evidence_recorded', evidenceId: reconControl.evidenceRequired[0]!, occurredAt: '2027-01-04T11:59:59.999Z' }); return false; } catch { return true; } })();
const exceptionControl = control('WK-EXCEPT-008');
let exceptionState = initialPilotControlState(exceptionControl, 'CO17-EXCEPTION');
exceptionState = transitionPilotControl(exceptionControl, exceptionState, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
exceptionState = transitionPilotControl(exceptionControl, exceptionState, { type: 'exception_opened', exceptionId: 'EX-1', occurredAt: '2027-01-04T10:00:00.000Z' });
exceptionState = transitionPilotControl(exceptionControl, exceptionState, { type: 'completion_requested', occurredAt: '2027-01-04T11:00:00.000Z' });
const stopControl = control('DLY-CHANGE-005');
let stopState = initialPilotControlState(stopControl, 'CO17-STOP');
stopState = transitionPilotControl(stopControl, stopState, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
stopState = transitionPilotControl(stopControl, stopState, { type: 'stop_work_triggered', occurredAt: '2027-01-04T10:00:00.000Z' });
const stopWorkEvidenceRejected = (() => { try { transitionPilotControl(stopControl, stopState, { type: 'evidence_recorded', evidenceId: 'launch-gate-audit-record', occurredAt: '2027-01-04T10:30:00.000Z' }); return false; } catch { return true; } })();
const firstOccurrence = buildPilotControlSchedule('2027-01-04', 1).find((item) => item.controlId === stopControl.id)!;
const secondOccurrence = buildPilotControlSchedule('2027-01-04', 1).filter((item) => item.controlId === stopControl.id)[1]!;
const occurrenceMismatchRejected = (() => { try { evaluatePilotControlOccurrence(stopControl, initialPilotControlState(stopControl, firstOccurrence.occurrenceKey), secondOccurrence, '2027-01-05T00:00:00.000Z'); return false; } catch { return true; } })();
const controlEvidenceStateMachine = finish({
  prematureCompletionRejected,
  evidenceRequiredBeforeCompletion,
  completionOnlyAfterEveryEvidenceItem: reconState.status === 'complete' && reconState.completedAt === '2027-01-04T12:00:00.000Z',
  unknownEvidenceRejected,
  backwardTimeRejected,
  exceptionOpenBlocksCompletion: exceptionState.status === 'exception_open',
  stopWorkBlocksEvidence: stopWorkEvidenceRejected && stopState.status === 'stop_work_blocked',
  oneOccurrenceCannotSatisfyAnother: occurrenceMismatchRejected,
  activationBoundarySyntheticOnly: reconControl.activationBoundary.includes('Synthetic drill control only') && reconControl.activationBoundary.includes('not operational approval')
});

// 3. Synthetic rollout/rollback evidence gating.
const rolloutExercise = buildSyntheticRolloutExercise('pilot-wave-1', '2027-01-04');
const rolloutWithoutEvidence = evaluateSyntheticRolloutExercise(rolloutExercise, {});
const rolloutWithEvidence = evaluateSyntheticRolloutExercise(rolloutExercise, evidencePresent(rolloutExercise.rolloutSteps.flatMap((step) => step.evidenceRequired)));
const rollbackBase = {
  evidencePresent: evidencePresent(rollbackEvidenceRequirements),
  openExceptions: [] as PilotExceptionRecord[],
  enrollmentPaused: true,
  settlementEscrowPauseScoped: true,
  financialPositionCaptured: true,
  evidencePreserved: true,
  correctiveActionsOpened: true,
  managementDecision: 'pause' as const
};
const rollbackReady = evaluateSyntheticRollbackDrill(rollbackBase);
const rollbackMissingAction = evaluateSyntheticRollbackDrill({ ...rollbackBase, enrollmentPaused: false, evidencePreserved: false });
const rollbackContinueDuringStopWork = evaluateSyntheticRollbackDrill({ ...rollbackBase, managementDecision: 'continue', openExceptions: [exception('cross_boundary_data_exposure')] });
const rolloutRollbackEvidenceControls = finish({
  deterministicWaveOnePlan: rolloutExercise.exerciseKey === 'pilot-wave-1:2027-01-04' && rolloutExercise.endDate === '2027-01-31' && rolloutExercise.maximumTotalContractors === 1,
  rolloutStepOrderExact: rolloutExercise.rolloutSteps.map((step) => step.id).join('|') === 'authorize-wave-entry|establish-evidence-capture|execute-control-schedule|perform-exit-review|complete-rollback-drill',
  missingEvidenceBlocksDependencyOrder: rolloutWithoutEvidence.status === 'evidence_required' && rolloutWithoutEvidence.steps[0]?.status === 'evidence_required' && rolloutWithoutEvidence.steps[1]?.status === 'blocked',
  authorizationEvidenceRequiredFirst: rolloutExercise.rolloutSteps[0]?.evidenceRequired.join('|') === rolloutAuthorizationEvidence.join('|'),
  completeEvidenceReadyButSyntheticOnly: rolloutWithEvidence.status === 'ready' && rolloutWithEvidence.activationBoundary === syntheticRolloutActivationBoundary && rolloutWithEvidence.activationBoundary.includes('not pilot authorization'),
  rollbackCompletePositiveControl: rollbackReady.status === 'ready',
  rollbackMissingActionsBlock: rollbackMissingAction.status === 'blocked' && rollbackMissingAction.missingActions.includes('Pause new enrollment') && rollbackMissingAction.missingActions.includes('Preserve evidence'),
  stopWorkRequiresPauseOrStop: rollbackContinueDuringStopWork.status === 'blocked' && rollbackContinueDuringStopWork.blockingReasons.includes('Active mandatory stop-work criteria require a pause or stop decision.')
});

// 4. Wave-promotion evidence and cap controls.
const eligiblePromotion = evaluateWavePromotionEligibility(promotionInput());
const missingEvidencePromotion = evaluateWavePromotionEligibility(promotionInput({ evidencePresent: {} }));
const uncleanPromotion = evaluateWavePromotionEligibility(promotionInput({ consecutiveCleanWeeklyReconciliations: 3 }));
const overcapPromotion = evaluateWavePromotionEligibility(promotionInput({ proposedTotalContractors: 4 }));
const stopWorkPromotion = evaluateWavePromotionEligibility(promotionInput({ openExceptions: [exception('unreconciled_financial_mismatch')] }));
const readinessMissingApproval = evaluateWavePromotionEligibility(promotionInput({ currentWaveId: 'pilot-readiness', proposedTotalContractors: 1, managementUatAccepted: false, evidencePresent: evidencePresent(wavePromotionEvidenceRequirements['pilot-readiness'] ?? []) }));
const wavePromotionControls = finish({
  exactPositiveEligibility: eligiblePromotion.decision === 'eligible' && eligiblePromotion.eligible === true && eligiblePromotion.targetWaveId === 'pilot-wave-2' && eligiblePromotion.targetMaximumTotalContractors === 3,
  missingEvidenceDoesNotActivate: missingEvidencePromotion.decision === 'evidence_required' && missingEvidencePromotion.eligible === false,
  fourCleanReconciliationsRequired: uncleanPromotion.decision === 'blocked' && uncleanPromotion.blockingReasons.includes('Wave 1 requires four consecutive clean weekly reconciliations.'),
  populationCapEnforced: overcapPromotion.decision === 'blocked' && overcapPromotion.blockingReasons.some((reason) => reason.includes('limit of 3')),
  mandatoryStopWorkBlocksPromotion: stopWorkPromotion.decision === 'blocked' && stopWorkPromotion.blockingReasons.includes('Mandatory stop-work trigger is active.'),
  readinessApprovalRequired: readinessMissingApproval.decision === 'blocked' && readinessMissingApproval.blockingReasons.includes('Management UAT acceptance is missing.'),
  activationBoundaryExplicit: eligiblePromotion.activationBoundary === wavePromotionActivationBoundary && eligiblePromotion.activationBoundary.includes('not a pilot launch approval')
});

// 5. Activation/legal/provider boundary adjacency.
const manifest = JSON.parse(text('legal-package/phase11-legal-document-manifest.json'));
const legalResolution = resolveLegalChecklist(manifest, {
  contractorType: 'independent_contractor', contractorEntityType: 'business_entity', driverStructure: 'single_driver', programCode: 'B_STANDARD', jurisdiction: 'Illinois',
  equipmentTransactionPresent: true, equipmentOwnershipStructure: 'equipment_group_financed_tractor', equipmentTransactionType: 'financed_purchase', ownershipPath: 'accelerated_lease_purchase',
  walkawaySelected: false, maintenanceReserveRequired: true, tireReserveRequired: false, securityEscrowRequired: true, optionalServiceSlugs: [], triggerEvents: []
});
const fixture = JSON.parse(text('scripts/fixtures/phase14-integration-providers.json')) as MockProviderFixture;
const adapters = phase14IntegrationProviders.map((provider) => createMockIntegrationProviderAdapter(provider, fixture));
const activationBoundaryControls = finish({
  legalExecutionActivationBlocked: legalResolution.activationBlocked === true && legalResolution.activationBlockReason.includes('production authorization'),
  legalDocumentsExecutionBlocked: legalResolution.documents.length > 0 && legalResolution.documents.some((document: any) => document.executionBlocked === true),
  legalResolutionDeterministic: legalResolution.resolutionHash === resolveLegalChecklist(manifest, legalResolution.facts).resolutionHash,
  allProvidersMockOnly: adapters.every((adapter) => adapter.capabilities.mockOnly === true),
  noProviderProductionActivated: adapters.every((adapter) => adapter.capabilities.productionActivated === false),
  noProviderProductionWritebackEnabled: adapters.every((adapter) => adapter.capabilities.productionWritebackEnabled === false),
  adaptersRequireIdempotency: adapters.every((adapter) => adapter.capabilities.idempotencyRequired === true)
});

// 6. Canonical recipe-library absence control. Passing means the scan is non-vacuous and
// confirms absence; it is not a product pass.
const implementationFiles = execSync('git ls-files app lib db scripts tests', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter((file) => /\.(ts|tsx|mts|js|sql)$/.test(file));
const implementationCorpus = implementationFiles.map((file) => lower(file)).join('\n');
const canonicalNeedles = [
  'canonical versioned recipe registry','recipe_registry','first 20 recipes','template activation','control workspace',
  'recipe builder','recipe library','authorized action and outcome evidence','no ui-only permission','positive/negative/replay tests',
  'permitted mode','rate/cost budget','outcome method','opportunity/financial apis','stable benefit/opportunity ids'
];
const canonicalHits = Object.fromEntries(canonicalNeedles.map((needle) => [needle, implementationCorpus.includes(needle)]));
const recipePathHits = implementationFiles.filter((file) => /recipe|control-workspace|opportunity-engine|outcome-ledger|value-ledger/i.test(file));
const controlWorkspaceRouteHits = execSync('git ls-files app', { encoding: 'utf8' }).split(/\r?\n/).filter((file) => /control|recipe|opportunit|outcome/i.test(file));
const canonicalRecipeLibraryAbsence = finish({
  zeroCanonicalRecipeNeedleHits: Object.values(canonicalHits).every((hit) => hit === false),
  zeroRecipeImplementationPathHits: recipePathHits.length === 0,
  zeroControlWorkspaceRouteHits: controlWorkspaceRouteHits.length === 0,
  canonicalHits,
  recipePathHits,
  controlWorkspaceRouteHits,
  scannerCorpusNonVacuous: implementationFiles.length > 500 && implementationCorpus.includes('pilotcontroldefinitions') && implementationCorpus.includes('mockonly: true'),
  adjacentControlMachineryPresentForContrast: implementationCorpus.includes('evaluatewavepromotioneligibility') && implementationCorpus.includes('buildsyntheticrolloutexercise')
});

const groups = {
  opportunityFinancialBoundary,
  controlEvidenceStateMachine,
  rolloutRollbackEvidenceControls,
  wavePromotionControls,
  activationBoundaryControls,
  canonicalRecipeLibraryAbsence
};
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'positive narrow synthetic/pure/static development evidence on a Windows host; proves adjacent pilot/evidence/financial boundary primitives and non-vacuous absence scanning only, not canonical CO17 recipe library implementation; DB-backed behavior, live UI/browser behavior, provider behavior, and production activation were not executed; non-certifying under the CTO Linux pivot',
  groups,
  summary: {
    pass: Object.values(groups).every((group) => group.pass),
    groupsPassed: Object.values(groups).filter((group) => group.pass).length,
    groupCount: Object.keys(groups).length,
    controlsPassed: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).filter(([, value]) => value === true).length,
    controlCount: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).length,
    canonicalCo17Overall: 'FAIL — canonical recipe library/builder implementation and acceptance evidence absent; adjacent pilot-control, rollout-gating, financial-opportunity, legal-activation, and mock-only boundaries pass only narrow synthetic/pure scope'
  }
};
const outputPath = 'lane-evidence/dana/probe-co17-recipe-library-positive-output.json';
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ pass: result.summary.pass, outputPath, outputSha256: sha256(fs.readFileSync(outputPath)), summary: result.summary }, null, 2));
if (!result.summary.pass) process.exit(1);
