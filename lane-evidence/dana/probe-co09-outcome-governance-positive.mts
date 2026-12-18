import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { executeProbeInventory, sha256Hex } from '../../lib/integrated-validation-collector';
import { INTEGRATED_PROBES } from '../../lib/integrated-validation-manifest';
import { acceptanceFrameworkItems, evaluateOperationalReadiness, operationalReadinessWorkflow, syntheticPilotWaves } from '../../lib/operations/business-systems';
import {
  evaluateMandatoryStopWork,
  evaluateWavePromotionEligibility,
  initialPilotControlState,
  transitionPilotControl,
  wavePromotionEvidenceRequirements,
  weeklyPilotControlDefinitions,
  type PilotExceptionRecord
} from '../../lib/operations/pilot-operations';
import {
  buildSyntheticRolloutExercise,
  evaluateSyntheticRollbackDrill,
  evaluateSyntheticRolloutExercise,
  rollbackEvidenceRequirements,
  syntheticRolloutActivationBoundary
} from '../../lib/operations/pilot-rollout';

const passObject = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);
const evidence = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, true]));

const readinessEmpty = evaluateOperationalReadiness();
const readinessAll = evaluateOperationalReadiness(evidence(acceptanceFrameworkItems.map((item) => item.id)));
const operationalApprovalEvidenceGate = {
  preparationOnlyStageReadyWithoutExternalEvidence: readinessEmpty.find((stage) => stage.id === 'OPS-01')?.status === 'ready',
  professionalApprovalsEvidenceRequired: readinessEmpty.find((stage) => stage.id === 'OPS-02')?.status === 'evidence_required',
  pilotAuthorizationBlockedThroughDependencyChain: readinessEmpty.find((stage) => stage.id === 'OPS-05')?.status === 'blocked',
  allStagesReadyOnlyWhenEveryEvidenceItemPresent: readinessAll.length === operationalReadinessWorkflow.length && readinessAll.every((stage) => stage.status === 'ready'),
  finalApprovalBoundaryExplicit: acceptanceFrameworkItems.find((item) => item.id === 'ACC-MGT-001')?.activationBoundary.includes('No pilot activation') === true
};
operationalApprovalEvidenceGate.pass = passObject(operationalApprovalEvidenceGate);

const control = weeklyPilotControlDefinitions.find((candidate) => candidate.id === 'WK-RECON-006');
if (!control) throw new Error('WK-RECON-006 missing');
const occurrenceKey = 'WK-RECON-006:week-1';
let controlState = initialPilotControlState(control, occurrenceKey);
controlState = transitionPilotControl(control, controlState, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
controlState = transitionPilotControl(control, controlState, { type: 'completion_requested', occurredAt: '2027-01-04T10:00:00.000Z' });
const evidenceRequiredStatus = controlState.status;
for (const [index, evidenceId] of control.evidenceRequired.entries()) {
  controlState = transitionPilotControl(control, controlState, { type: 'evidence_recorded', evidenceId, occurredAt: `2027-01-04T10:${String(index + 1).padStart(2, '0')}:00.000Z` });
}
controlState = transitionPilotControl(control, controlState, { type: 'completion_requested', occurredAt: '2027-01-04T11:00:00.000Z' });
const completeAfterEvidence = controlState.status;

let exceptionState = initialPilotControlState(control, 'WK-RECON-006:week-2');
exceptionState = transitionPilotControl(control, exceptionState, { type: 'start', occurredAt: '2027-01-11T09:00:00.000Z' });
for (const [index, evidenceId] of control.evidenceRequired.entries()) {
  exceptionState = transitionPilotControl(control, exceptionState, { type: 'evidence_recorded', evidenceId, occurredAt: `2027-01-11T09:${String(index + 1).padStart(2, '0')}:00.000Z` });
}
exceptionState = transitionPilotControl(control, exceptionState, { type: 'exception_opened', exceptionId: 'EX-RECON-1', occurredAt: '2027-01-11T10:00:00.000Z' });
exceptionState = transitionPilotControl(control, exceptionState, { type: 'completion_requested', occurredAt: '2027-01-11T11:00:00.000Z' });
const exceptionOpenStatus = exceptionState.status;
exceptionState = transitionPilotControl(control, exceptionState, { type: 'exception_resolved', exceptionId: 'EX-RECON-1', occurredAt: '2027-01-11T12:00:00.000Z' });
exceptionState = transitionPilotControl(control, exceptionState, { type: 'completion_requested', occurredAt: '2027-01-11T12:30:00.000Z' });

let stopWorkState = initialPilotControlState(control, 'WK-RECON-006:week-3');
stopWorkState = transitionPilotControl(control, stopWorkState, { type: 'stop_work_triggered', occurredAt: '2027-01-18T09:00:00.000Z' });
let startDuringStopWorkRejected = false;
try {
  transitionPilotControl(control, stopWorkState, { type: 'start', occurredAt: '2027-01-18T09:30:00.000Z' });
} catch (error) {
  startDuringStopWorkRejected = error instanceof Error && error.message.includes('stop-work');
}

const pilotControlEvidenceAndStopWork = {
  completionWithoutEvidenceRequiresEvidence: evidenceRequiredStatus === 'evidence_required',
  completionAfterAllEvidence: completeAfterEvidence === 'complete',
  openExceptionBlocksCompletion: exceptionOpenStatus === 'exception_open' && exceptionState.status === 'complete',
  stopWorkBlocksStart: startDuringStopWorkRejected,
  activationBoundaryPresent: control.activationBoundary.includes('Synthetic drill control only')
};
pilotControlEvidenceAndStopWork.pass = passObject(pilotControlEvidenceAndStopWork);

const rollbackReady = evaluateSyntheticRollbackDrill({
  evidencePresent: evidence(rollbackEvidenceRequirements),
  openExceptions: [],
  enrollmentPaused: true,
  settlementEscrowPauseScoped: true,
  financialPositionCaptured: true,
  evidencePreserved: true,
  correctiveActionsOpened: true,
  managementDecision: 'pause'
});
const rollbackMissingActions = evaluateSyntheticRollbackDrill({
  evidencePresent: evidence(rollbackEvidenceRequirements),
  openExceptions: [],
  enrollmentPaused: false,
  settlementEscrowPauseScoped: true,
  financialPositionCaptured: false,
  evidencePreserved: true,
  correctiveActionsOpened: true,
  managementDecision: 'pause'
});
const activeExposure: PilotExceptionRecord = { id: 'EX-EXPOSURE', category: 'cross_boundary_data_exposure', openedAt: '2027-01-04T00:00:00.000Z', resolvedAt: null };
const rollbackWrongDecision = evaluateSyntheticRollbackDrill({
  evidencePresent: evidence(rollbackEvidenceRequirements),
  openExceptions: [activeExposure],
  enrollmentPaused: true,
  settlementEscrowPauseScoped: true,
  financialPositionCaptured: true,
  evidencePreserved: true,
  correctiveActionsOpened: true,
  managementDecision: 'continue'
});
const stopWork = evaluateMandatoryStopWork([activeExposure]);
const rollbackAndStopWorkControls = {
  completeRollbackDrillReady: rollbackReady.status === 'ready',
  missingRollbackActionsBlock: rollbackMissingActions.status === 'blocked' && rollbackMissingActions.missingActions.includes('Pause new enrollment') && rollbackMissingActions.missingActions.includes('Capture financial position'),
  mandatoryExposureStopWork: stopWork.stopWorkRequired === true && stopWork.activeTriggerExceptionIds.includes('EX-EXPOSURE'),
  activeStopWorkRequiresPauseOrStop: rollbackWrongDecision.status === 'blocked' && rollbackWrongDecision.blockingReasons.some((reason) => reason.includes('pause or stop')),
  drillNotPilotAuthorization: rollbackReady.activationBoundary === syntheticRolloutActivationBoundary && rollbackReady.activationBoundary.includes('not pilot authorization')
};
rollbackAndStopWorkControls.pass = passObject(rollbackAndStopWorkControls);

const promotionEvidence = evidence(wavePromotionEvidenceRequirements['pilot-wave-1']);
const promotionInput = {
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
  managementDecision: 'continue' as const,
  evidencePresent: promotionEvidence,
  openExceptions: []
};
const promotionEligible = evaluateWavePromotionEligibility(promotionInput);
const promotionShortReconciliation = evaluateWavePromotionEligibility({ ...promotionInput, consecutiveCleanWeeklyReconciliations: 3 });
const promotionStopWork = evaluateWavePromotionEligibility({ ...promotionInput, openExceptions: [{ id: 'EX-FIN', category: 'unreconciled_financial_mismatch', openedAt: '2027-01-04T00:00:00.000Z', resolvedAt: null }] });
const promotionOverPopulation = evaluateWavePromotionEligibility({ ...promotionInput, proposedTotalContractors: 4 });
const wavePromotionControls = {
  eligibleWithFourCleanReconciliationsAndEvidence: promotionEligible.decision === 'eligible' && promotionEligible.targetWaveId === 'pilot-wave-2',
  threeCleanReconciliationsBlocked: promotionShortReconciliation.decision === 'blocked' && promotionShortReconciliation.blockingReasons.includes('Wave 1 requires four consecutive clean weekly reconciliations.'),
  mandatoryFinancialMismatchBlocks: promotionStopWork.decision === 'blocked' && promotionStopWork.blockingReasons.includes('Mandatory stop-work trigger is active.'),
  populationCapEnforced: promotionOverPopulation.decision === 'blocked' && promotionOverPopulation.blockingReasons.some((reason) => reason.includes('limit of 3')),
  eligibilityNotEnrollmentAuthorization: promotionEligible.activationBoundary.includes('not a pilot launch approval')
};
wavePromotionControls.pass = passObject(wavePromotionControls);

const exercise = buildSyntheticRolloutExercise('pilot-wave-1', '2027-01-04');
const rolloutEmpty = evaluateSyntheticRolloutExercise(exercise, {});
const rolloutAll = evaluateSyntheticRolloutExercise(exercise, evidence(exercise.rolloutSteps.flatMap((step) => step.evidenceRequired)));
const syntheticRolloutControls = {
  deterministicWaveOneShape: exercise.endDate === '2027-01-31' && exercise.maximumTotalContractors === 1 && exercise.controlOccurrences.length === 228,
  evidenceDependencyOrderEnforced: rolloutEmpty.status === 'evidence_required' && rolloutEmpty.steps[0]?.status === 'evidence_required' && rolloutEmpty.steps[1]?.status === 'blocked',
  readyOnlyWithAllEvidence: rolloutAll.status === 'ready' && rolloutAll.steps.every((step) => step.status === 'ready'),
  waveCapsRemainControlled: Math.max(...syntheticPilotWaves.map((wave) => wave.maximumTotalContractors)) === 5,
  rolloutNotActivationAuthorization: exercise.activationBoundary.includes('not pilot authorization')
};
syntheticRolloutControls.pass = passObject(syntheticRolloutControls);

const integratedContext = {
  candidateSha: 'a'.repeat(40),
  candidateTreeHash: 'b'.repeat(40),
  executionSurface: 'host' as const,
  startedAt: new Date().toISOString()
};
const inventory = await executeProbeInventory({ context: integratedContext, executors: {} });
const artifactBytes = new Map(inventory.artifactFiles.map((artifact) => [artifact.path, artifact.bytes]));
const allArtifactHashesMatch = inventory.results.every((result) => result.artifactRefs.every((ref) => {
  const bytes = artifactBytes.get(ref.path);
  return bytes !== undefined && sha256Hex(bytes) === ref.sha256 && bytes.byteLength === ref.byteLength;
}));
const integratedValidationHonestyControls = {
  inventoryCountExact: inventory.results.length === INTEGRATED_PROBES.length,
  missingExecutorsNeverFabricatePass: inventory.results.every((result) => result.status === 'inconclusive'),
  inconclusiveReasonExplicit: inventory.results.every((result) => result.detail.includes('executor-not-implemented')),
  witnessArtifactsHashBound: allArtifactHashesMatch && inventory.results.every((result) => result.artifactRefs.length > 0)
};
integratedValidationHonestyControls.pass = passObject(integratedValidationHonestyControls);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure synthetic CO09-adjacent operational readiness, pilot-control, rollback, wave-promotion, and integrated-validation honesty primitives; no DB, live pilot, restore drill, AI quota, or outcome-ledger behavior certified',
  positiveControls: {
    operationalApprovalEvidenceGate,
    pilotControlEvidenceAndStopWork,
    rollbackAndStopWorkControls,
    wavePromotionControls,
    syntheticRolloutControls,
    integratedValidationHonestyControls
  },
  observations: {
    boundary: 'These controls verify planning/gating machinery and honest non-evidence behavior. They do not prove that tabletop SOPs were performed, a real pilot baseline exists, shadow settlements reconcile independently, outcome value is measured, AI/analytics quotas are enforced, or chaos/penetration drills have run.',
    absentCanonObjects: ['outcome/customer value ledger', 'pilot baseline outcome records', 'shadow settlement reconciliation', 'subscription/cost deduction', 'causal attribution separation', 'tenant-scoped AI quota enforcement', 'analytics queue-lag/freshness runtime telemetry', 'executed restore with RPO/RTO measurement', 'executed chaos/penetration drill evidence']
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co09-outcome-governance-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co09-outcome-governance-positive.json', pass: result.pass }));
