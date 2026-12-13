import { pilotStopWorkCriteria, syntheticPilotWaves } from './business-systems';

export type PilotControlCadence = 'daily' | 'weekly';

export type PilotControlDefinition = {
  id: string;
  cadence: PilotControlCadence;
  title: string;
  ownerRole: string;
  evidenceRequired: readonly string[];
  activationBoundary: string;
};

const syntheticOnlyBoundary = 'Synthetic drill control only; completion is not operational approval, production evidence, or permission to activate real pilot operations.';

export const dailyPilotControlDefinitions: readonly PilotControlDefinition[] = [
  {
    id: 'DLY-AUTH-001',
    cadence: 'daily',
    title: 'Review failed login, MFA, and permission-denied events',
    ownerRole: 'security operations owner',
    evidenceRequired: ['auth-event-review-record', 'permission-denied-review-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'DLY-IDENTITY-002',
    cadence: 'daily',
    title: 'Review new users, role assignments, organization selections, and session revocations',
    ownerRole: 'security operations owner',
    evidenceRequired: ['identity-change-review-record', 'session-revocation-review-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'DLY-DOCS-003',
    cadence: 'daily',
    title: 'Review uploaded and quarantined documents',
    ownerRole: 'document operations owner',
    evidenceRequired: ['document-upload-review-record', 'quarantine-disposition-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'DLY-INTEGRITY-004',
    cadence: 'daily',
    title: 'Review integration duplicates, rejections, and corrections',
    ownerRole: 'integration operations owner',
    evidenceRequired: ['integration-exception-review-record', 'integration-correction-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'DLY-CHANGE-005',
    cadence: 'daily',
    title: 'Verify no launch-gate bypass or manual database mutation',
    ownerRole: 'engineering operations owner',
    evidenceRequired: ['launch-gate-audit-record', 'database-change-control-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'DLY-WORKFLOW-006',
    cadence: 'daily',
    title: 'Verify notification and workflow deadlines',
    ownerRole: 'compliance operations owner',
    evidenceRequired: ['workflow-deadline-review-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'DLY-BACKUP-007',
    cadence: 'daily',
    title: 'Review backup job success',
    ownerRole: 'infrastructure operations owner',
    evidenceRequired: ['backup-job-review-record'],
    activationBoundary: syntheticOnlyBoundary
  }
];

export const weeklyPilotControlDefinitions: readonly PilotControlDefinition[] = [
  {
    id: 'WK-FREIGHT-001',
    cadence: 'weekly',
    title: 'Import or enter freight and validate control totals before settlement preparation',
    ownerRole: 'settlement preparer',
    evidenceRequired: ['freight-control-total-record', 'settlement-input-validation-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'WK-SETTLE-002',
    cadence: 'weekly',
    title: 'Prepare settlement from the exact contract, version, and equipment election',
    ownerRole: 'settlement preparer',
    evidenceRequired: ['settlement-preparation-record', 'contract-version-election-crosscheck'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'WK-DEDUCT-003',
    cadence: 'weekly',
    title: 'Review deductions, pass-throughs, ancillary elections, negative settlement treatment, and contractor-owned reserves',
    ownerRole: 'settlement reviewer',
    evidenceRequired: ['deduction-review-record', 'ancillary-election-crosscheck', 'reserve-contribution-crosscheck'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'WK-APPROVE-004',
    cadence: 'weekly',
    title: 'Approve settlement with a second person',
    ownerRole: 'settlement approver',
    evidenceRequired: ['second-person-approval-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'WK-POST-005',
    cadence: 'weekly',
    title: 'Post settlement with a third person where required',
    ownerRole: 'settlement poster',
    evidenceRequired: ['third-person-posting-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'WK-RECON-006',
    cadence: 'weekly',
    title: 'Reconcile settlement lines, ledger entries, reserve transactions, purchase payments, and bank clearing records',
    ownerRole: 'reconciliation owner',
    evidenceRequired: ['settlement-reconciliation-record', 'ledger-reconciliation-record', 'reserve-reconciliation-record', 'bank-clearing-reconciliation-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'WK-REVIEW-007',
    cadence: 'weekly',
    title: 'Review disputes, maintenance, escrow interest, ancillary charges, compliance deadlines, and escalations',
    ownerRole: 'operations manager',
    evidenceRequired: ['dispute-maintenance-review-record', 'escrow-interest-review-record', 'compliance-deadline-review-record'],
    activationBoundary: syntheticOnlyBoundary
  },
  {
    id: 'WK-EXCEPT-008',
    cadence: 'weekly',
    title: 'Record exceptions and corrective actions before the next settlement cycle',
    ownerRole: 'operations manager',
    evidenceRequired: ['exception-register-record', 'corrective-action-record'],
    activationBoundary: syntheticOnlyBoundary
  }
];

export const pilotControlDefinitions: readonly PilotControlDefinition[] = [
  ...dailyPilotControlDefinitions,
  ...weeklyPilotControlDefinitions
];

export type PilotControlOccurrence = {
  occurrenceKey: string;
  controlId: string;
  cadence: PilotControlCadence;
  sequence: number;
  dueAt: string;
};

function assertIsoDate(value: string, label: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${label} must use YYYY-MM-DD`);
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) throw new Error(`${label} must be a real UTC date`);
}

function assertIsoDateTime(value: string, label: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) throw new Error(`${label} must be a millisecond UTC ISO timestamp`);
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString() !== value) throw new Error(`${label} must be a real UTC timestamp`);
}

function addUtcDays(date: string, days: number) {
  assertIsoDate(date, 'date');
  const parsed = new Date(`${date}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

function timestampOnDate(date: string, hourUtc: number) {
  return `${date}T${String(hourUtc).padStart(2, '0')}:00:00.000Z`;
}

export function buildPilotControlSchedule(startDate: string, weeks = 4): PilotControlOccurrence[] {
  assertIsoDate(startDate, 'Pilot drill start date');
  if (!Number.isInteger(weeks) || weeks < 1 || weeks > 8) throw new Error('Pilot drill weeks must be an integer from 1 through 8');

  const occurrences: PilotControlOccurrence[] = [];
  const dailyDays = Math.min(weeks * 7, 28);
  for (let day = 0; day < dailyDays; day += 1) {
    const occurrenceDate = addUtcDays(startDate, day);
    for (const control of dailyPilotControlDefinitions) {
      occurrences.push({
        occurrenceKey: `${control.id}:day-${day + 1}`,
        controlId: control.id,
        cadence: 'daily',
        sequence: day + 1,
        dueAt: timestampOnDate(occurrenceDate, 23)
      });
    }
  }

  for (let week = 0; week < weeks; week += 1) {
    const dueDate = addUtcDays(startDate, week * 7 + 6);
    for (const control of weeklyPilotControlDefinitions) {
      occurrences.push({
        occurrenceKey: `${control.id}:week-${week + 1}`,
        controlId: control.id,
        cadence: 'weekly',
        sequence: week + 1,
        dueAt: timestampOnDate(dueDate, 17)
      });
    }
  }

  return occurrences.sort((left, right) => left.dueAt.localeCompare(right.dueAt) || left.controlId.localeCompare(right.controlId));
}

export type PilotControlStatus = 'not_started' | 'in_progress' | 'evidence_required' | 'complete' | 'exception_open' | 'stop_work_blocked' | 'overdue';

export type PilotControlState = {
  occurrenceKey: string;
  status: Exclude<PilotControlStatus, 'overdue'>;
  startedAt: string | null;
  completedAt: string | null;
  completionRequestedAt: string | null;
  evidencePresent: Record<string, boolean>;
  openExceptionIds: string[];
  stopWorkActive: boolean;
  lastEventAt: string | null;
};

export type PilotControlEvent =
  | { type: 'start'; occurredAt: string }
  | { type: 'evidence_recorded'; evidenceId: string; occurredAt: string }
  | { type: 'completion_requested'; occurredAt: string }
  | { type: 'exception_opened'; exceptionId: string; occurredAt: string }
  | { type: 'exception_resolved'; exceptionId: string; occurredAt: string }
  | { type: 'stop_work_triggered'; occurredAt: string }
  | { type: 'stop_work_cleared'; occurredAt: string };

export function initialPilotControlState(control: PilotControlDefinition, occurrenceKey: string): PilotControlState {
  if (!occurrenceKey.trim()) throw new Error('Pilot control state requires an occurrence key');
  return {
    occurrenceKey,
    status: 'not_started',
    startedAt: null,
    completedAt: null,
    completionRequestedAt: null,
    evidencePresent: Object.fromEntries(control.evidenceRequired.map((evidenceId) => [evidenceId, false])),
    openExceptionIds: [],
    stopWorkActive: false,
    lastEventAt: null
  };
}

function missingEvidence(control: PilotControlDefinition, state: PilotControlState) {
  return control.evidenceRequired.filter((evidenceId) => state.evidencePresent[evidenceId] !== true);
}

function deriveUnblockedStatus(control: PilotControlDefinition, state: PilotControlState): PilotControlState['status'] {
  if (state.openExceptionIds.length > 0) return 'exception_open';
  if (state.completedAt) return 'complete';
  if (state.completionRequestedAt && missingEvidence(control, state).length > 0) return 'evidence_required';
  if (state.startedAt) return 'in_progress';
  return 'not_started';
}

export function transitionPilotControl(control: PilotControlDefinition, state: PilotControlState, event: PilotControlEvent): PilotControlState {
  assertIsoDateTime(event.occurredAt, 'Pilot control event timestamp');
  if (state.lastEventAt && new Date(event.occurredAt).getTime() < new Date(state.lastEventAt).getTime()) {
    throw new Error('Pilot control events cannot move backward in time');
  }
  const next: PilotControlState = {
    ...state,
    evidencePresent: { ...state.evidencePresent },
    openExceptionIds: [...state.openExceptionIds]
  };

  switch (event.type) {
    case 'start': {
      if (next.stopWorkActive) throw new Error('Cannot start a control while stop-work is active');
      if (next.status !== 'not_started' && next.status !== 'evidence_required') throw new Error(`Cannot start control from ${next.status}`);
      next.startedAt ??= event.occurredAt;
      next.status = 'in_progress';
      break;
    }
    case 'evidence_recorded': {
      if (!control.evidenceRequired.includes(event.evidenceId)) throw new Error(`Evidence ${event.evidenceId} is not required for ${control.id}`);
      if (!next.startedAt) throw new Error('Cannot record evidence before starting the control');
      if (next.stopWorkActive || next.status === 'stop_work_blocked') throw new Error('Cannot record control completion evidence while stop-work is active');
      next.evidencePresent[event.evidenceId] = true;
      next.status = deriveUnblockedStatus(control, next);
      break;
    }
    case 'completion_requested': {
      if (!next.startedAt) throw new Error('Cannot request completion before starting the control');
      if (next.stopWorkActive) throw new Error('Cannot complete a control while stop-work is active');
      if (next.openExceptionIds.length > 0) {
        next.status = 'exception_open';
      } else if (missingEvidence(control, next).length > 0) {
        next.completionRequestedAt = event.occurredAt;
        next.status = 'evidence_required';
      } else {
        next.completedAt = event.occurredAt;
        next.status = 'complete';
      }
      break;
    }
    case 'exception_opened': {
      if (next.openExceptionIds.includes(event.exceptionId)) throw new Error(`Exception ${event.exceptionId} is already open`);
      next.openExceptionIds.push(event.exceptionId);
      if (!next.stopWorkActive) next.status = 'exception_open';
      break;
    }
    case 'exception_resolved': {
      const index = next.openExceptionIds.indexOf(event.exceptionId);
      if (index === -1) throw new Error(`Exception ${event.exceptionId} is not open`);
      next.openExceptionIds.splice(index, 1);
      if (!next.stopWorkActive) next.status = deriveUnblockedStatus(control, next);
      break;
    }
    case 'stop_work_triggered': {
      next.stopWorkActive = true;
      next.status = 'stop_work_blocked';
      break;
    }
    case 'stop_work_cleared': {
      next.stopWorkActive = false;
      next.status = deriveUnblockedStatus(control, next);
      break;
    }
  }

  next.lastEventAt = event.occurredAt;
  return next;
}

export type PilotControlEvaluation = {
  occurrenceKey: string;
  controlId: string;
  effectiveStatus: PilotControlStatus;
  overdue: boolean;
  missingEvidence: string[];
  activationBoundary: string;
};

export function evaluatePilotControlOccurrence(control: PilotControlDefinition, state: PilotControlState, occurrence: PilotControlOccurrence, now: string): PilotControlEvaluation {
  assertIsoDateTime(now, 'Evaluation timestamp');
  if (occurrence.controlId !== control.id) throw new Error('Control occurrence does not match control definition');
  if (state.occurrenceKey !== occurrence.occurrenceKey) throw new Error('Control state does not match the evaluated occurrence');
  const overdue = state.status !== 'complete' && new Date(now).getTime() > new Date(occurrence.dueAt).getTime();
  return {
    occurrenceKey: occurrence.occurrenceKey,
    controlId: control.id,
    effectiveStatus: overdue && state.status !== 'stop_work_blocked' ? 'overdue' : state.status,
    overdue,
    missingEvidence: missingEvidence(control, state),
    activationBoundary: control.activationBoundary
  };
}

export const pilotExceptionTaxonomy = {
  cross_boundary_data_exposure: { severity: 'critical', ownerRole: 'security incident commander', escalationHours: 1, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[0] },
  missing_or_misapplied_contractor_funds: { severity: 'critical', ownerRole: 'financial controls owner', escalationHours: 1, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[1] },
  unauthorized_or_duplicate_contractor_charge: { severity: 'critical', ownerRole: 'financial controls owner', escalationHours: 1, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[2] },
  unreconciled_financial_mismatch: { severity: 'high', ownerRole: 'reconciliation owner', escalationHours: 8, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[3] },
  launch_gate_or_database_control_bypass: { severity: 'critical', ownerRole: 'engineering operations owner', escalationHours: 1, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[4] },
  executed_document_integrity_mismatch: { severity: 'high', ownerRole: 'legal operations owner', escalationHours: 8, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[5] },
  legal_or_counsel_stop_instruction: { severity: 'critical', ownerRole: 'executive sponsor', escalationHours: 1, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[6] },
  security_incident_affecting_protected_records: { severity: 'critical', ownerRole: 'security incident commander', escalationHours: 1, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[7] },
  operating_assumption_invalidated: { severity: 'high', ownerRole: 'compliance operations owner', escalationHours: 12, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[8] },
  disclosure_performance_contradiction: { severity: 'high', ownerRole: 'executive sponsor', escalationHours: 12, mandatoryStopWork: true, stopWorkCriterion: pilotStopWorkCriteria[9] },
  integration_exception: { severity: 'medium', ownerRole: 'integration operations owner', escalationHours: 48, mandatoryStopWork: false, stopWorkCriterion: null },
  contractor_communication_repeat: { severity: 'medium', ownerRole: 'contractor operations owner', escalationHours: 48, mandatoryStopWork: false, stopWorkCriterion: null },
  launch_critical_compliance_overdue: { severity: 'high', ownerRole: 'compliance operations owner', escalationHours: 24, mandatoryStopWork: false, stopWorkCriterion: null },
  profitability_material_variance: { severity: 'medium', ownerRole: 'finance operations owner', escalationHours: 72, mandatoryStopWork: false, stopWorkCriterion: null },
  operational_control_failure: { severity: 'high', ownerRole: 'operations manager', escalationHours: 24, mandatoryStopWork: false, stopWorkCriterion: null }
} as const;

export type PilotExceptionCategory = keyof typeof pilotExceptionTaxonomy;
export type PilotExceptionSeverity = 'critical' | 'high' | 'medium' | 'low';

export type PilotExceptionRecord = {
  id: string;
  category: PilotExceptionCategory;
  openedAt: string;
  resolvedAt: string | null;
  relatedControlId?: string;
};

function assertPilotException(exception: PilotExceptionRecord) {
  assertIsoDateTime(exception.openedAt, `Exception ${exception.id} openedAt`);
  if (!pilotExceptionTaxonomy[exception.category]) throw new Error(`Unknown pilot exception category ${exception.category}`);
  if (exception.resolvedAt !== null) {
    assertIsoDateTime(exception.resolvedAt, `Exception ${exception.id} resolvedAt`);
    if (new Date(exception.resolvedAt).getTime() < new Date(exception.openedAt).getTime()) throw new Error(`Exception ${exception.id} cannot resolve before it opens`);
  }
}

function addHours(timestamp: string, hours: number) {
  const result = new Date(new Date(timestamp).getTime() + hours * 60 * 60 * 1000);
  return result.toISOString();
}

export function escalationDueAt(exception: PilotExceptionRecord): string {
  assertPilotException(exception);
  return addHours(exception.openedAt, pilotExceptionTaxonomy[exception.category].escalationHours);
}

export type PilotExceptionEscalation = {
  exceptionId: string;
  category: PilotExceptionCategory;
  severity: PilotExceptionSeverity;
  ownerRole: string;
  dueAt: string;
  overdue: boolean;
  unresolved: boolean;
  mandatoryStopWork: boolean;
};

export function evaluateExceptionEscalation(exception: PilotExceptionRecord, now: string): PilotExceptionEscalation {
  assertIsoDateTime(now, 'Escalation evaluation timestamp');
  assertPilotException(exception);
  const taxonomy = pilotExceptionTaxonomy[exception.category];
  const dueAt = escalationDueAt(exception);
  return {
    exceptionId: exception.id,
    category: exception.category,
    severity: taxonomy.severity,
    ownerRole: taxonomy.ownerRole,
    dueAt,
    overdue: exception.resolvedAt === null && new Date(now).getTime() > new Date(dueAt).getTime(),
    unresolved: exception.resolvedAt === null,
    mandatoryStopWork: taxonomy.mandatoryStopWork
  };
}

export type StopWorkEvaluation = {
  stopWorkRequired: boolean;
  activeTriggerExceptionIds: string[];
  criteria: string[];
};

export function evaluateMandatoryStopWork(exceptions: readonly PilotExceptionRecord[]): StopWorkEvaluation {
  const active = exceptions.filter((exception) => {
    assertPilotException(exception);
    return exception.resolvedAt === null && pilotExceptionTaxonomy[exception.category].mandatoryStopWork;
  });
  return {
    stopWorkRequired: active.length > 0,
    activeTriggerExceptionIds: active.map((exception) => exception.id),
    criteria: [...new Set(active.flatMap((exception) => {
      const criterion = pilotExceptionTaxonomy[exception.category].stopWorkCriterion;
      return criterion === null ? [] : [criterion];
    }))]
  };
}

export const wavePromotionEvidenceRequirements: Record<string, readonly string[]> = {
  'pilot-readiness': ['management-uat-acceptance', 'security-validation-evidence', 'legal-signoff-evidence', 'accounting-signoff-evidence', 'written-pilot-authorization'],
  'pilot-wave-1': ['wave-1-weekly-reconciliation-pack', 'wave-1-exit-reconciliation-summary', 'wave-1-defect-corrective-action-closure-evidence', 'wave-1-management-exit-decision'],
  'pilot-wave-2': ['wave-2-financial-reconciliation-pack', 'wave-2-defect-register-closure', 'wave-2-contractor-feedback-record', 'wave-2-management-exit-decision'],
  'pilot-wave-3': ['wave-3-stable-controls-evidence', 'wave-3-contractor-feedback-review', 'wave-3-counsel-informed-go-no-go', 'wave-3-management-exit-decision']
};

export const wavePromotionActivationBoundary = 'Synthetic eligibility evaluation only; it is not a pilot launch approval, contractor enrollment authorization, professional signoff, or permission to exceed controlled population limits.';

export type WavePromotionInput = {
  currentWaveId: string;
  proposedTotalContractors: number;
  consecutiveCleanWeeklyReconciliations: number;
  unreconciledFinancialVarianceCount: number;
  criticalDefectCount: number;
  managementUatAccepted: boolean;
  securityApproved: boolean;
  legalApproved: boolean;
  accountingApproved: boolean;
  controlsStable: boolean;
  contractorFeedbackReviewed: boolean;
  counselInformedGoNoGo: boolean;
  managementDecision: 'continue' | 'modify' | 'pause' | 'stop' | null;
  evidencePresent: Record<string, boolean>;
  openExceptions: readonly PilotExceptionRecord[];
};

export type WavePromotionEvaluation = {
  currentWaveId: string;
  targetWaveId: string | null;
  decision: 'eligible' | 'evidence_required' | 'blocked' | 'terminal';
  eligible: boolean;
  missingEvidence: string[];
  blockingReasons: string[];
  activeStopWorkCriteria: string[];
  targetMaximumTotalContractors: number | null;
  activationBoundary: string;
};

function requireNonNegativeInteger(value: number, label: string) {
  if (!Number.isInteger(value) || value < 0) throw new Error(`${label} must be a non-negative integer`);
}

export function evaluateWavePromotionEligibility(input: WavePromotionInput): WavePromotionEvaluation {
  requireNonNegativeInteger(input.proposedTotalContractors, 'proposedTotalContractors');
  requireNonNegativeInteger(input.consecutiveCleanWeeklyReconciliations, 'consecutiveCleanWeeklyReconciliations');
  requireNonNegativeInteger(input.unreconciledFinancialVarianceCount, 'unreconciledFinancialVarianceCount');
  requireNonNegativeInteger(input.criticalDefectCount, 'criticalDefectCount');

  const currentIndex = syntheticPilotWaves.findIndex((wave) => wave.id === input.currentWaveId);
  if (currentIndex === -1) throw new Error(`Unknown pilot wave ${input.currentWaveId}`);
  const currentWave = syntheticPilotWaves[currentIndex]!;
  const targetWave = syntheticPilotWaves[currentIndex + 1] ?? null;
  const missingEvidence = (wavePromotionEvidenceRequirements[currentWave.id] ?? []).filter((evidenceId) => input.evidencePresent[evidenceId] !== true);
  const stopWork = evaluateMandatoryStopWork(input.openExceptions);
  const blockingReasons: string[] = [];

  if (!targetWave) {
    return {
      currentWaveId: input.currentWaveId,
      targetWaveId: null,
      decision: 'terminal',
      eligible: false,
      missingEvidence,
      blockingReasons: ['No later controlled pilot wave exists; promotion beyond wave 3 requires a separate formal retrospective and management approval.'],
      activeStopWorkCriteria: stopWork.criteria,
      targetMaximumTotalContractors: null,
      activationBoundary: wavePromotionActivationBoundary
    };
  }

  if (stopWork.stopWorkRequired) blockingReasons.push('Mandatory stop-work trigger is active.');
  if (input.proposedTotalContractors > targetWave.maximumTotalContractors) blockingReasons.push(`Proposed population exceeds ${targetWave.id} limit of ${targetWave.maximumTotalContractors}.`);

  const blockingSeverities: readonly string[] = ['critical', 'high'];
  const unresolvedHighSeverity = input.openExceptions.filter((exception) => {
    const taxonomy = pilotExceptionTaxonomy[exception.category];
    return exception.resolvedAt === null && !taxonomy.mandatoryStopWork && blockingSeverities.includes(taxonomy.severity);
  });
  if (unresolvedHighSeverity.length > 0) blockingReasons.push('Unresolved critical or high-severity exception remains open.');
  if (input.managementDecision !== 'continue' && input.managementDecision !== 'modify') blockingReasons.push('Management exit decision must explicitly continue or modify before promotion.');

  if (currentWave.id === 'pilot-readiness') {
    if (!input.managementUatAccepted) blockingReasons.push('Management UAT acceptance is missing.');
    if (!input.securityApproved) blockingReasons.push('Security approval is missing.');
    if (!input.legalApproved) blockingReasons.push('Legal approval is missing.');
    if (!input.accountingApproved) blockingReasons.push('Accounting approval is missing.');
  }
  if (currentWave.id === 'pilot-wave-1' && input.consecutiveCleanWeeklyReconciliations < 4) blockingReasons.push('Wave 1 requires four consecutive clean weekly reconciliations.');
  if (currentWave.id === 'pilot-wave-2') {
    if (input.unreconciledFinancialVarianceCount > 0) blockingReasons.push('Wave 2 requires zero unreconciled financial variance.');
    if (input.criticalDefectCount > 0) blockingReasons.push('Wave 2 requires zero critical defects.');
  }
  if (currentWave.id === 'pilot-wave-3') {
    if (!input.controlsStable) blockingReasons.push('Wave 3 requires stable controls.');
    if (!input.contractorFeedbackReviewed) blockingReasons.push('Wave 3 requires contractor feedback review.');
    if (!input.counselInformedGoNoGo) blockingReasons.push('Wave 3 requires counsel-informed go/no-go evidence.');
  }

  const decision = blockingReasons.length > 0 ? 'blocked' : missingEvidence.length > 0 ? 'evidence_required' : 'eligible';

  return {
    currentWaveId: input.currentWaveId,
    targetWaveId: targetWave.id,
    decision,
    eligible: decision === 'eligible',
    missingEvidence,
    blockingReasons,
    activeStopWorkCriteria: stopWork.criteria,
    targetMaximumTotalContractors: targetWave.maximumTotalContractors,
    activationBoundary: wavePromotionActivationBoundary
  };
}
