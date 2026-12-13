import { syntheticPilotWaves } from './business-systems';
import {
  buildPilotControlSchedule,
  evaluateMandatoryStopWork,
  wavePromotionEvidenceRequirements,
  type PilotControlOccurrence,
  type PilotExceptionRecord
} from './pilot-operations';

export const syntheticRolloutActivationBoundary = 'Synthetic rollout/rollback drill only; completion is not pilot authorization, production evidence, contractor enrollment permission, professional signoff, or permission to activate financial or legal operations.';

export const rolloutAuthorizationEvidence = [
  'written-pilot-authorization',
  'wave-population-attestation',
  'disclosure-packet-version-record'
] as const;

export const evidenceCaptureRequirements = [
  'evidence-retention-register',
  'evidence-owner-assignment-record',
  'audit-export-preservation-record'
] as const;

export const controlExecutionEvidence = [
  'control-occurrence-completion-register',
  'exception-register-current'
] as const;

export const rollbackEvidenceRequirements = [
  'rollback-enrollment-pause-record',
  'rollback-settlement-escrow-scope-assessment',
  'rollback-contractor-impact-register',
  'rollback-financial-position-reconciliation-snapshot',
  'rollback-evidence-preservation-export',
  'rollback-corrective-action-plan',
  'rollback-management-decision-record'
] as const;

export type RolloutExerciseStep = {
  id: string;
  title: string;
  ownerRole: string;
  dueAt: string;
  evidenceRequired: readonly string[];
  source: string;
  activationBoundary: string;
};

export type RollbackDrillStep = {
  id: string;
  title: string;
  ownerRole: string;
  offsetHours: number;
  evidenceRequired: readonly string[];
  source: string;
};

export type SyntheticRolloutExercise = {
  exerciseKey: string;
  waveId: string;
  startDate: string;
  endDate: string;
  maximumTotalContractors: number;
  controlOccurrences: PilotControlOccurrence[];
  rolloutSteps: RolloutExerciseStep[];
  rollbackSteps: readonly RollbackDrillStep[];
  activationBoundary: string;
};

function assertIsoDate(value: string, label: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${label} must use YYYY-MM-DD`);
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) throw new Error(`${label} must be a real UTC date`);
}

function addUtcDays(date: string, days: number) {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

function timestampOnDate(date: string, hourUtc: number) {
  return `${date}T${String(hourUtc).padStart(2, '0')}:00:00.000Z`;
}

export const rollbackDrillStepDefinitions: readonly RollbackDrillStep[] = [
  {
    id: 'pause-enrollment',
    title: 'Pause new enrollment and record the affected population scope',
    ownerRole: 'operations manager',
    offsetHours: 1,
    evidenceRequired: ['rollback-enrollment-pause-record'],
    source: 'docs/CONTROLLED_PILOT_PLAN.md stop-work criteria'
  },
  {
    id: 'scope-financial-pause',
    title: 'Assess whether settlement, escrow, reserve, or payment activity must pause',
    ownerRole: 'financial controls owner',
    offsetHours: 2,
    evidenceRequired: ['rollback-settlement-escrow-scope-assessment'],
    source: 'docs/CONTROLLED_PILOT_PLAN.md stop-work criteria'
  },
  {
    id: 'register-contractor-impact',
    title: 'Register contractor impact and required communication review without sending communications',
    ownerRole: 'contractor operations owner',
    offsetHours: 4,
    evidenceRequired: ['rollback-contractor-impact-register'],
    source: 'docs/CONTROLLED_PILOT_PLAN.md contractor-facing controls'
  },
  {
    id: 'capture-financial-position',
    title: 'Capture the synthetic settlement, reserve, escrow, ownership, and reconciliation position',
    ownerRole: 'reconciliation owner',
    offsetHours: 6,
    evidenceRequired: ['rollback-financial-position-reconciliation-snapshot'],
    source: 'docs/CONTROLLED_PILOT_PLAN.md pilot exit review'
  },
  {
    id: 'preserve-evidence',
    title: 'Preserve drill evidence, audit export references, access review records, and incident records',
    ownerRole: 'compliance operations owner',
    offsetHours: 8,
    evidenceRequired: ['rollback-evidence-preservation-export'],
    source: 'docs/CONTROLLED_PILOT_PLAN.md evidence retention'
  },
  {
    id: 'open-corrective-actions',
    title: 'Open corrective actions and assign owners before any resume decision',
    ownerRole: 'operations manager',
    offsetHours: 12,
    evidenceRequired: ['rollback-corrective-action-plan'],
    source: 'docs/CONTROLLED_PILOT_PLAN.md weekly operating rhythm'
  },
  {
    id: 'record-management-decision',
    title: 'Record an explicit continue, modify, pause, or stop decision for the synthetic exercise',
    ownerRole: 'executive sponsor',
    offsetHours: 24,
    evidenceRequired: ['rollback-management-decision-record'],
    source: 'docs/CONTROLLED_PILOT_PLAN.md pilot exit review'
  }
];

export function buildSyntheticRolloutExercise(waveId: string, startDate: string): SyntheticRolloutExercise {
  assertIsoDate(startDate, 'Synthetic rollout start date');
  const wave = syntheticPilotWaves.find((candidate) => candidate.id === waveId);
  if (!wave) throw new Error(`Unknown pilot wave ${waveId}`);
  if (wave.durationWeeks === 0) throw new Error('Pilot readiness cannot be used as a rollout wave exercise');

  const endDate = addUtcDays(startDate, wave.durationWeeks * 7 - 1);
  const controlOccurrences = buildPilotControlSchedule(startDate, wave.durationWeeks);
  const step = (input: Omit<RolloutExerciseStep, 'activationBoundary'>): RolloutExerciseStep => ({ ...input, activationBoundary: syntheticRolloutActivationBoundary });

  return {
    exerciseKey: `${waveId}:${startDate}`,
    waveId,
    startDate,
    endDate,
    maximumTotalContractors: wave.maximumTotalContractors,
    controlOccurrences,
    rolloutSteps: [
      step({
        id: 'authorize-wave-entry',
        title: 'Verify written authorization, population ceiling, and exact disclosure packet version',
        ownerRole: 'executive sponsor',
        dueAt: timestampOnDate(startDate, 9),
        evidenceRequired: rolloutAuthorizationEvidence,
        source: 'docs/CONTROLLED_PILOT_PLAN.md non-negotiable entry criteria'
      }),
      step({
        id: 'establish-evidence-capture',
        title: 'Establish evidence retention ownership and immutable audit export capture before execution',
        ownerRole: 'compliance operations owner',
        dueAt: timestampOnDate(startDate, 10),
        evidenceRequired: evidenceCaptureRequirements,
        source: 'docs/CONTROLLED_PILOT_PLAN.md evidence retention'
      }),
      step({
        id: 'execute-control-schedule',
        title: 'Execute every scheduled daily and weekly synthetic control occurrence with current exception registration',
        ownerRole: 'operations manager',
        dueAt: timestampOnDate(endDate, 13),
        evidenceRequired: controlExecutionEvidence,
        source: 'docs/CONTROLLED_PILOT_PLAN.md daily controls and weekly operating rhythm'
      }),
      step({
        id: 'perform-exit-review',
        title: 'Complete the wave-specific reconciliation, defect, feedback, and management exit evidence review',
        ownerRole: 'operations manager',
        dueAt: timestampOnDate(endDate, 15),
        evidenceRequired: wavePromotionEvidenceRequirements[waveId] ?? [],
        source: 'docs/CONTROLLED_PILOT_PLAN.md pilot exit review'
      }),
      step({
        id: 'complete-rollback-drill',
        title: 'Complete the controlled rollback drill and preserve decision evidence before treating the exercise as complete',
        ownerRole: 'executive sponsor',
        dueAt: timestampOnDate(endDate, 16),
        evidenceRequired: rollbackEvidenceRequirements,
        source: 'docs/CONTROLLED_PILOT_PLAN.md stop-work criteria and evidence retention'
      })
    ],
    rollbackSteps: rollbackDrillStepDefinitions,
    activationBoundary: syntheticRolloutActivationBoundary
  };
}

export type RolloutStepStatus = 'ready' | 'evidence_required' | 'blocked';

export type EvaluatedRolloutStep = RolloutExerciseStep & {
  status: RolloutStepStatus;
  missingEvidence: string[];
};

export type SyntheticRolloutEvaluation = {
  exerciseKey: string;
  status: 'ready' | 'evidence_required';
  steps: EvaluatedRolloutStep[];
  missingEvidence: string[];
  controlOccurrenceCount: number;
  activationBoundary: string;
};

export function evaluateSyntheticRolloutExercise(exercise: SyntheticRolloutExercise, evidencePresent: Record<string, boolean> = {}): SyntheticRolloutEvaluation {
  let dependencyMissing = false;
  const steps = exercise.rolloutSteps.map((rolloutStep): EvaluatedRolloutStep => {
    const missingEvidence = rolloutStep.evidenceRequired.filter((evidenceId) => evidencePresent[evidenceId] !== true);
    const status: RolloutStepStatus = dependencyMissing ? 'blocked' : missingEvidence.length > 0 ? 'evidence_required' : 'ready';
    if (status !== 'ready') dependencyMissing = true;
    return { ...rolloutStep, status, missingEvidence };
  });
  const missingEvidence = [...new Set(steps.flatMap((rolloutStep) => rolloutStep.missingEvidence))];
  return {
    exerciseKey: exercise.exerciseKey,
    status: missingEvidence.length === 0 ? 'ready' : 'evidence_required',
    steps,
    missingEvidence,
    controlOccurrenceCount: exercise.controlOccurrences.length,
    activationBoundary: syntheticRolloutActivationBoundary
  };
}

export type RollbackManagementDecision = 'continue' | 'modify' | 'pause' | 'stop' | null;

export type SyntheticRollbackDrillInput = {
  evidencePresent: Record<string, boolean>;
  openExceptions: readonly PilotExceptionRecord[];
  enrollmentPaused: boolean;
  settlementEscrowPauseScoped: boolean;
  financialPositionCaptured: boolean;
  evidencePreserved: boolean;
  correctiveActionsOpened: boolean;
  managementDecision: RollbackManagementDecision;
};

export type SyntheticRollbackDrillEvaluation = {
  status: 'ready' | 'evidence_required' | 'blocked';
  missingEvidence: string[];
  missingActions: string[];
  blockingReasons: string[];
  activeStopWorkCriteria: string[];
  activationBoundary: string;
};

export function evaluateSyntheticRollbackDrill(input: SyntheticRollbackDrillInput): SyntheticRollbackDrillEvaluation {
  const missingEvidence = rollbackEvidenceRequirements.filter((evidenceId) => input.evidencePresent[evidenceId] !== true);
  const missingActions = [
    ['Pause new enrollment', input.enrollmentPaused],
    ['Scope settlement/escrow pause', input.settlementEscrowPauseScoped],
    ['Capture financial position', input.financialPositionCaptured],
    ['Preserve evidence', input.evidencePreserved],
    ['Open corrective actions', input.correctiveActionsOpened]
  ].filter(([, complete]) => complete !== true).map(([label]) => String(label));
  const stopWork = evaluateMandatoryStopWork(input.openExceptions);
  const blockingReasons = missingActions.map((action) => `${action} is required before rollback drill completion.`);

  if (input.managementDecision === null) {
    blockingReasons.push('Management must record an explicit continue, modify, pause, or stop decision.');
  } else if (stopWork.stopWorkRequired && input.managementDecision !== 'pause' && input.managementDecision !== 'stop') {
    blockingReasons.push('Active mandatory stop-work criteria require a pause or stop decision.');
  }

  return {
    status: blockingReasons.length > 0 ? 'blocked' : missingEvidence.length > 0 ? 'evidence_required' : 'ready',
    missingEvidence,
    missingActions,
    blockingReasons,
    activeStopWorkCriteria: stopWork.criteria,
    activationBoundary: syntheticRolloutActivationBoundary
  };
}
