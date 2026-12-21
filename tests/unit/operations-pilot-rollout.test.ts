import { describe, expect, it } from 'vitest';
import {
  buildSyntheticRolloutExercise,
  controlExecutionEvidence,
  evidenceCaptureRequirements,
  evaluateSyntheticRollbackDrill,
  evaluateSyntheticRolloutExercise,
  rollbackDrillStepDefinitions,
  rollbackEvidenceRequirements,
  rolloutAuthorizationEvidence,
  syntheticRolloutActivationBoundary,
  type SyntheticRollbackDrillInput
} from '../../lib/operations/pilot-rollout';
import type { PilotExceptionRecord } from '../../lib/operations/pilot-operations';

function evidence(ids: readonly string[]) {
  return Object.fromEntries(ids.map((id) => [id, true]));
}

function allRolloutEvidence(exercise: ReturnType<typeof buildSyntheticRolloutExercise>) {
  return evidence(exercise.rolloutSteps.flatMap((step) => step.evidenceRequired));
}

function rollbackInput(overrides: Partial<SyntheticRollbackDrillInput> = {}): SyntheticRollbackDrillInput {
  return {
    evidencePresent: evidence(rollbackEvidenceRequirements),
    openExceptions: [],
    enrollmentPaused: true,
    settlementEscrowPauseScoped: true,
    financialPositionCaptured: true,
    evidencePreserved: true,
    correctiveActionsOpened: true,
    managementDecision: 'pause',
    ...overrides
  };
}

function exception(category: PilotExceptionRecord['category'], overrides: Partial<PilotExceptionRecord> = {}): PilotExceptionRecord {
  return {
    id: overrides.id ?? `EX-${category}`,
    category,
    openedAt: overrides.openedAt ?? '2027-01-04T00:00:00.000Z',
    resolvedAt: overrides.resolvedAt ?? null,
    ...overrides
  };
}

describe('synthetic rollout exercise construction', () => {
  it('builds a deterministic wave 1 rollout and rollback drill plan', () => {
    const exercise = buildSyntheticRolloutExercise('pilot-wave-1', '2027-01-04');
    expect(exercise.exerciseKey).toBe('pilot-wave-1:2027-01-04');
    expect(exercise.endDate).toBe('2027-01-31');
    expect(exercise.maximumTotalContractors).toBe(1);
    expect(exercise.controlOccurrences).toHaveLength(7 * 28 + 8 * 4);
    expect(exercise.rolloutSteps.map((step) => step.id)).toEqual([
      'authorize-wave-entry',
      'establish-evidence-capture',
      'execute-control-schedule',
      'perform-exit-review',
      'complete-rollback-drill'
    ]);
    expect(exercise.rolloutSteps[0]?.dueAt).toBe('2027-01-04T09:00:00.000Z');
    expect(exercise.rolloutSteps.at(-1)?.dueAt).toBe('2027-01-31T16:00:00.000Z');
    expect(exercise.rolloutSteps[0]?.evidenceRequired).toEqual(rolloutAuthorizationEvidence);
    expect(exercise.rolloutSteps[1]?.evidenceRequired).toEqual(evidenceCaptureRequirements);
    expect(exercise.rolloutSteps[2]?.evidenceRequired).toEqual(controlExecutionEvidence);
    expect(exercise.rolloutSteps.at(-1)?.evidenceRequired).toEqual(rollbackEvidenceRequirements);
    expect(exercise.rollbackSteps).toEqual(rollbackDrillStepDefinitions);
    expect(exercise.activationBoundary).toContain('not pilot authorization');
  });

  it('uses wave-specific duration and exit evidence', () => {
    const wave2 = buildSyntheticRolloutExercise('pilot-wave-2', '2027-02-01');
    const wave3 = buildSyntheticRolloutExercise('pilot-wave-3', '2027-03-01');
    expect(wave2.controlOccurrences).toHaveLength(7 * 28 + 8 * 4);
    expect(wave3.controlOccurrences).toHaveLength(7 * 28 + 8 * 8);
    expect(wave2.rolloutSteps.find((step) => step.id === 'perform-exit-review')?.evidenceRequired).toContain('wave-2-financial-reconciliation-pack');
    expect(wave3.rolloutSteps.find((step) => step.id === 'perform-exit-review')?.evidenceRequired).toContain('wave-3-counsel-informed-go-no-go');
  });

  it('rejects readiness waves and invalid dates', () => {
    expect(() => buildSyntheticRolloutExercise('pilot-readiness', '2027-01-04')).toThrow(/cannot be used/);
    expect(() => buildSyntheticRolloutExercise('wave-9', '2027-01-04')).toThrow(/Unknown pilot wave/);
    expect(() => buildSyntheticRolloutExercise('pilot-wave-1', '2027-02-30')).toThrow(/real UTC date/);
  });
});

describe('synthetic rollout evidence evaluation', () => {
  it('requires evidence in dependency order', () => {
    const exercise = buildSyntheticRolloutExercise('pilot-wave-1', '2027-01-04');
    const evaluation = evaluateSyntheticRolloutExercise(exercise, {});
    expect(evaluation.status).toBe('evidence_required');
    expect(evaluation.steps[0]?.status).toBe('evidence_required');
    expect(evaluation.steps[1]?.status).toBe('blocked');
    expect(evaluation.missingEvidence).toEqual(expect.arrayContaining([...rolloutAuthorizationEvidence, ...rollbackEvidenceRequirements]));
  });

  it('is ready only when every rollout and rollback evidence artifact is present', () => {
    const exercise = buildSyntheticRolloutExercise('pilot-wave-1', '2027-01-04');
    const evaluation = evaluateSyntheticRolloutExercise(exercise, allRolloutEvidence(exercise));
    expect(evaluation.status).toBe('ready');
    expect(evaluation.steps.every((step) => step.status === 'ready')).toBe(true);
    expect(evaluation.controlOccurrenceCount).toBe(228);
    expect(evaluation.activationBoundary).toBe(syntheticRolloutActivationBoundary);
  });
});

describe('synthetic rollback drill evaluation', () => {
  it('requires every rollback action before completion', () => {
    const evaluation = evaluateSyntheticRollbackDrill(rollbackInput({ enrollmentPaused: false, evidencePreserved: false }));
    expect(evaluation.status).toBe('blocked');
    expect(evaluation.missingActions).toEqual(['Pause new enrollment', 'Preserve evidence']);
    expect(evaluation.blockingReasons.some((reason) => reason.includes('Pause new enrollment'))).toBe(true);
  });

  it('separates missing action blocking from missing evidence', () => {
    const evaluation = evaluateSyntheticRollbackDrill(rollbackInput({ evidencePresent: {} }));
    expect(evaluation.status).toBe('evidence_required');
    expect(evaluation.missingEvidence).toEqual(rollbackEvidenceRequirements);
    expect(evaluation.missingActions).toEqual([]);
  });

  it('requires a pause or stop decision when mandatory stop-work is active', () => {
    const evaluation = evaluateSyntheticRollbackDrill(rollbackInput({
      managementDecision: 'continue',
      openExceptions: [exception('cross_boundary_data_exposure')]
    }));
    expect(evaluation.status).toBe('blocked');
    expect(evaluation.blockingReasons).toContain('Active mandatory stop-work criteria require a pause or stop decision.');
    expect(evaluation.activeStopWorkCriteria.length).toBeGreaterThan(0);
  });

  it('is ready for a complete evidence-backed pause drill', () => {
    const evaluation = evaluateSyntheticRollbackDrill(rollbackInput());
    expect(evaluation.status).toBe('ready');
    expect(evaluation.missingEvidence).toEqual([]);
    expect(evaluation.missingActions).toEqual([]);
  });

  it('requires an explicit management decision', () => {
    const evaluation = evaluateSyntheticRollbackDrill(rollbackInput({ managementDecision: null }));
    expect(evaluation.status).toBe('blocked');
    expect(evaluation.blockingReasons).toContain('Management must record an explicit continue, modify, pause, or stop decision.');
  });
});
