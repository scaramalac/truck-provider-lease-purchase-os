import { describe, expect, it } from 'vitest';
import { pilotStopWorkCriteria } from '../../lib/operations/business-systems';
import {
  buildPilotControlSchedule,
  dailyPilotControlDefinitions,
  escalationDueAt,
  evaluateExceptionEscalation,
  evaluateMandatoryStopWork,
  evaluatePilotControlOccurrence,
  evaluateWavePromotionEligibility,
  initialPilotControlState,
  pilotControlDefinitions,
  pilotExceptionTaxonomy,
  transitionPilotControl,
  wavePromotionActivationBoundary,
  wavePromotionEvidenceRequirements,
  weeklyPilotControlDefinitions,
  type PilotControlDefinition,
  type PilotExceptionCategory,
  type PilotExceptionRecord,
  type WavePromotionInput
} from '../../lib/operations/pilot-operations';

function control(id: string): PilotControlDefinition {
  const found = pilotControlDefinitions.find((definition) => definition.id === id);
  if (!found) throw new Error(`missing test control ${id}`);
  return found;
}

function exception(category: PilotExceptionCategory, overrides: Partial<PilotExceptionRecord> = {}): PilotExceptionRecord {
  return {
    id: overrides.id ?? `EX-${category}`,
    category,
    openedAt: overrides.openedAt ?? '2027-01-04T00:00:00.000Z',
    resolvedAt: overrides.resolvedAt ?? null,
    ...overrides
  };
}

function evidencePresent(ids: readonly string[]) {
  return Object.fromEntries(ids.map((id) => [id, true]));
}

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

describe('pilot control definitions and deterministic schedule', () => {
  it('models daily first-month and weekly operating controls with evidence boundaries', () => {
    expect(dailyPilotControlDefinitions).toHaveLength(7);
    expect(weeklyPilotControlDefinitions).toHaveLength(8);
    expect(new Set(pilotControlDefinitions.map((definition) => definition.id)).size).toBe(pilotControlDefinitions.length);
    for (const definition of pilotControlDefinitions) {
      expect(definition.evidenceRequired.length).toBeGreaterThan(0);
      expect(definition.activationBoundary).toContain('Synthetic drill control only');
      expect(definition.activationBoundary).toContain('not operational approval');
    }
  });

  it('builds deterministic daily and weekly occurrence due dates', () => {
    const schedule = buildPilotControlSchedule('2027-01-04', 1);
    expect(schedule).toHaveLength(57);
    expect(schedule.filter((occurrence) => occurrence.cadence === 'daily')).toHaveLength(49);
    expect(schedule.filter((occurrence) => occurrence.cadence === 'weekly')).toHaveLength(8);
    expect(schedule.find((occurrence) => occurrence.occurrenceKey === 'DLY-AUTH-001:day-1')?.dueAt).toBe('2027-01-04T23:00:00.000Z');
    expect(schedule.find((occurrence) => occurrence.occurrenceKey === 'WK-RECON-006:week-1')?.dueAt).toBe('2027-01-10T17:00:00.000Z');
    expect(schedule.map((occurrence) => occurrence.occurrenceKey)).toEqual(buildPilotControlSchedule('2027-01-04', 1).map((occurrence) => occurrence.occurrenceKey));
  });

  it('caps daily controls at the first month while continuing weekly controls', () => {
    const schedule = buildPilotControlSchedule('2027-01-04', 5);
    expect(schedule.filter((occurrence) => occurrence.cadence === 'daily')).toHaveLength(7 * 28);
    expect(schedule.filter((occurrence) => occurrence.cadence === 'weekly')).toHaveLength(8 * 5);
  });

  it('rejects invalid deterministic schedule inputs', () => {
    expect(() => buildPilotControlSchedule('01/04/2027')).toThrow(/YYYY-MM-DD/);
    expect(() => buildPilotControlSchedule('2027-02-30')).toThrow(/real UTC date/);
    expect(() => buildPilotControlSchedule('2027-01-04', 0)).toThrow(/1 through 8/);
  });
});

describe('pilot control execution state machine', () => {
  it('requires every evidence item before completion', () => {
    const definition = control('WK-RECON-006');
    let state = initialPilotControlState(definition, 'TEST-OCCURRENCE');
    state = transitionPilotControl(definition, state, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
    state = transitionPilotControl(definition, state, { type: 'completion_requested', occurredAt: '2027-01-04T10:00:00.000Z' });
    expect(state.status).toBe('evidence_required');

    for (const evidenceId of definition.evidenceRequired) {
      state = transitionPilotControl(definition, state, { type: 'evidence_recorded', evidenceId, occurredAt: '2027-01-04T11:00:00.000Z' });
    }
    expect(state.status).toBe('in_progress');
    state = transitionPilotControl(definition, state, { type: 'completion_requested', occurredAt: '2027-01-04T12:00:00.000Z' });
    expect(state.status).toBe('complete');
    expect(state.completedAt).toBe('2027-01-04T12:00:00.000Z');
  });

  it('fails closed on unknown evidence and premature completion', () => {
    const definition = control('DLY-BACKUP-007');
    const state = initialPilotControlState(definition, 'TEST-OCCURRENCE');
    expect(() => transitionPilotControl(definition, state, { type: 'completion_requested', occurredAt: '2027-01-04T10:00:00.000Z' })).toThrow(/before starting/);
    expect(() => transitionPilotControl(definition, state, { type: 'evidence_recorded', evidenceId: 'unrelated', occurredAt: '2027-01-04T10:00:00.000Z' })).toThrow(/not required/);
  });

  it('rejects control events that move backward in time', () => {
    const definition = control('DLY-BACKUP-007');
    let state = initialPilotControlState(definition, 'TEST-OCCURRENCE');
    state = transitionPilotControl(definition, state, { type: 'start', occurredAt: '2027-01-04T10:00:00.000Z' });
    expect(state.lastEventAt).toBe('2027-01-04T10:00:00.000Z');
    expect(() => transitionPilotControl(definition, state, { type: 'evidence_recorded', evidenceId: 'backup-job-review-record', occurredAt: '2027-01-04T09:59:59.999Z' })).toThrow(/cannot move backward/);
    state = transitionPilotControl(definition, state, { type: 'evidence_recorded', evidenceId: 'backup-job-review-record', occurredAt: '2027-01-04T10:00:00.000Z' });
    expect(state.lastEventAt).toBe('2027-01-04T10:00:00.000Z');
  });

  it('keeps exception-open controls incomplete until exceptions resolve', () => {
    const definition = control('WK-EXCEPT-008');
    let state = initialPilotControlState(definition, 'TEST-OCCURRENCE');
    state = transitionPilotControl(definition, state, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
    state = transitionPilotControl(definition, state, { type: 'exception_opened', exceptionId: 'EX-1', occurredAt: '2027-01-04T10:00:00.000Z' });
    expect(state.status).toBe('exception_open');
    state = transitionPilotControl(definition, state, { type: 'completion_requested', occurredAt: '2027-01-04T11:00:00.000Z' });
    expect(state.status).toBe('exception_open');
    state = transitionPilotControl(definition, state, { type: 'exception_resolved', exceptionId: 'EX-1', occurredAt: '2027-01-04T12:00:00.000Z' });
    expect(state.status).toBe('in_progress');
  });

  it('blocks execution during stop-work and restores the prior state when cleared', () => {
    const definition = control('DLY-CHANGE-005');
    let state = initialPilotControlState(definition, 'TEST-OCCURRENCE');
    state = transitionPilotControl(definition, state, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
    state = transitionPilotControl(definition, state, { type: 'stop_work_triggered', occurredAt: '2027-01-04T10:00:00.000Z' });
    expect(state.status).toBe('stop_work_blocked');
    expect(() => transitionPilotControl(definition, state, { type: 'evidence_recorded', evidenceId: 'launch-gate-audit-record', occurredAt: '2027-01-04T10:30:00.000Z' })).toThrow(/stop-work/);
    state = transitionPilotControl(definition, state, { type: 'stop_work_cleared', occurredAt: '2027-01-04T11:00:00.000Z' });
    expect(state.status).toBe('in_progress');
  });

  it('does not let one occurrence completion satisfy another occurrence', () => {
    const definition = control('DLY-BACKUP-007');
    const schedule = buildPilotControlSchedule('2027-01-04', 1).filter((item) => item.controlId === definition.id);
    const first = schedule.find((item) => item.occurrenceKey.endsWith(':day-1'))!;
    const second = schedule.find((item) => item.occurrenceKey.endsWith(':day-2'))!;
    let state = initialPilotControlState(definition, first.occurrenceKey);
    state = transitionPilotControl(definition, state, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
    state = transitionPilotControl(definition, state, { type: 'evidence_recorded', evidenceId: 'backup-job-review-record', occurredAt: '2027-01-04T10:00:00.000Z' });
    state = transitionPilotControl(definition, state, { type: 'completion_requested', occurredAt: '2027-01-04T11:00:00.000Z' });
    expect(evaluatePilotControlOccurrence(definition, state, first, '2027-01-05T00:00:00.000Z').effectiveStatus).toBe('complete');
    expect(() => evaluatePilotControlOccurrence(definition, state, second, '2027-01-05T00:00:00.000Z')).toThrow(/does not match the evaluated occurrence/);
  });

  it('derives overdue status without treating completed work as overdue', () => {
    const definition = control('DLY-BACKUP-007');
    const occurrence = buildPilotControlSchedule('2027-01-04', 1).find((item) => item.controlId === definition.id)!;
    const initial = initialPilotControlState(definition, occurrence.occurrenceKey);
    const overdue = evaluatePilotControlOccurrence(definition, initial, occurrence, '2027-01-05T00:00:00.000Z');
    expect(overdue.effectiveStatus).toBe('overdue');
    expect(overdue.missingEvidence).toEqual([...definition.evidenceRequired]);

    let complete = transitionPilotControl(definition, initial, { type: 'start', occurredAt: '2027-01-04T09:00:00.000Z' });
    complete = transitionPilotControl(definition, complete, { type: 'evidence_recorded', evidenceId: 'backup-job-review-record', occurredAt: '2027-01-04T10:00:00.000Z' });
    complete = transitionPilotControl(definition, complete, { type: 'completion_requested', occurredAt: '2027-01-04T11:00:00.000Z' });
    expect(evaluatePilotControlOccurrence(definition, complete, occurrence, '2027-01-05T00:00:00.000Z').effectiveStatus).toBe('complete');
  });
});

describe('pilot exception taxonomy, escalation, and stop-work evaluation', () => {
  it('assigns deterministic escalation due dates by taxonomy', () => {
    const record = exception('security_incident_affecting_protected_records');
    expect(pilotExceptionTaxonomy.security_incident_affecting_protected_records.escalationHours).toBe(1);
    expect(escalationDueAt(record)).toBe('2027-01-04T01:00:00.000Z');
    const escalation = evaluateExceptionEscalation(record, '2027-01-04T02:00:00.000Z');
    expect(escalation.overdue).toBe(true);
    expect(escalation.ownerRole).toBe('security incident commander');
    expect(escalation.mandatoryStopWork).toBe(true);
  });

  it('does not mark resolved exceptions overdue', () => {
    const record = exception('integration_exception', { resolvedAt: '2027-01-04T12:00:00.000Z' });
    const escalation = evaluateExceptionEscalation(record, '2027-01-07T00:00:00.000Z');
    expect(escalation.unresolved).toBe(false);
    expect(escalation.overdue).toBe(false);
    expect(escalation.mandatoryStopWork).toBe(false);
  });

  it('evaluates mandatory stop-work only for unresolved mandatory categories', () => {
    const active = evaluateMandatoryStopWork([exception('cross_boundary_data_exposure')]);
    expect(active.stopWorkRequired).toBe(true);
    expect(active.activeTriggerExceptionIds).toEqual(['EX-cross_boundary_data_exposure']);
    expect(active.criteria).toEqual([pilotStopWorkCriteria[0]]);

    const resolved = evaluateMandatoryStopWork([exception('cross_boundary_data_exposure', { resolvedAt: '2027-01-04T01:00:00.000Z' })]);
    expect(resolved.stopWorkRequired).toBe(false);
    expect(evaluateMandatoryStopWork([exception('integration_exception')]).stopWorkRequired).toBe(false);
  });

  it('rejects invalid exception chronology', () => {
    expect(() => escalationDueAt(exception('integration_exception', {
      openedAt: '2027-01-04T12:00:00.000Z',
      resolvedAt: '2027-01-04T11:00:00.000Z'
    }))).toThrow(/cannot resolve before/);
  });
});

describe('wave promotion eligibility', () => {
  it('allows wave 1 to wave 2 promotion only with clean reconciliation evidence and explicit decision', () => {
    const result = evaluateWavePromotionEligibility(promotionInput());
    expect(result.decision).toBe('eligible');
    expect(result.eligible).toBe(true);
    expect(result.targetWaveId).toBe('pilot-wave-2');
    expect(result.targetMaximumTotalContractors).toBe(3);
    expect(result.activationBoundary).toBe(wavePromotionActivationBoundary);
  });

  it('returns evidence_required when procedural metrics pass but evidence is absent', () => {
    const result = evaluateWavePromotionEligibility(promotionInput({ evidencePresent: {} }));
    expect(result.decision).toBe('evidence_required');
    expect(result.eligible).toBe(false);
    expect(result.missingEvidence).toEqual(wavePromotionEvidenceRequirements['pilot-wave-1']);
  });

  it('blocks wave 1 promotion before four consecutive clean weekly reconciliations', () => {
    const result = evaluateWavePromotionEligibility(promotionInput({ consecutiveCleanWeeklyReconciliations: 3 }));
    expect(result.decision).toBe('blocked');
    expect(result.blockingReasons).toContain('Wave 1 requires four consecutive clean weekly reconciliations.');
  });

  it('blocks population expansion beyond the target wave cap', () => {
    const result = evaluateWavePromotionEligibility(promotionInput({ proposedTotalContractors: 4 }));
    expect(result.decision).toBe('blocked');
    expect(result.blockingReasons.some((reason) => reason.includes('limit of 3'))).toBe(true);
  });

  it('blocks promotion for mandatory stop-work triggers', () => {
    const result = evaluateWavePromotionEligibility(promotionInput({
      openExceptions: [exception('unreconciled_financial_mismatch')]
    }));
    expect(result.decision).toBe('blocked');
    expect(result.blockingReasons).toContain('Mandatory stop-work trigger is active.');
    expect(result.activeStopWorkCriteria).toEqual([pilotStopWorkCriteria[3]]);
  });

  it('requires readiness approvals before entering wave 1', () => {
    const result = evaluateWavePromotionEligibility(promotionInput({
      currentWaveId: 'pilot-readiness',
      proposedTotalContractors: 1,
      managementUatAccepted: false,
      evidencePresent: evidencePresent(wavePromotionEvidenceRequirements['pilot-readiness'] ?? [])
    }));
    expect(result.decision).toBe('blocked');
    expect(result.blockingReasons).toContain('Management UAT acceptance is missing.');
    expect(result.targetMaximumTotalContractors).toBe(1);
  });

  it('treats wave 3 as terminal for controlled pilot promotion', () => {
    const result = evaluateWavePromotionEligibility(promotionInput({
      currentWaveId: 'pilot-wave-3',
      proposedTotalContractors: 5,
      evidencePresent: evidencePresent(wavePromotionEvidenceRequirements['pilot-wave-3'] ?? [])
    }));
    expect(result.decision).toBe('terminal');
    expect(result.targetWaveId).toBeNull();
    expect(result.blockingReasons[0]).toContain('separate formal retrospective');
  });

  it('validates wave identifiers and metric shapes', () => {
    expect(() => evaluateWavePromotionEligibility(promotionInput({ currentWaveId: 'wave-9' }))).toThrow(/Unknown pilot wave/);
    expect(() => evaluateWavePromotionEligibility(promotionInput({ proposedTotalContractors: -1 }))).toThrow(/non-negative integer/);
  });
});
