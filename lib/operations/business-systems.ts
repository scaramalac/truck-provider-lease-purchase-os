export type AcceptanceDomain = 'management' | 'legal' | 'accounting' | 'insurance' | 'security' | 'infrastructure' | 'operations' | 'integrations' | 'finance';

export type AcceptanceFrameworkItem = {
  id: string;
  domain: AcceptanceDomain;
  approvalRequired: string;
  evidenceChecklist: string[];
  activationBoundary: string;
  source: string;
};

export const acceptanceFrameworkItems: AcceptanceFrameworkItem[] = [
  {
    id: 'ACC-LGL-001',
    domain: 'legal',
    approvalRequired: 'Counsel approval of exact transaction characterization and exact legal document versions',
    evidenceChecklist: ['signed counsel approval', 'exact document version/hash list', 'transaction characterization memorandum'],
    activationBoundary: 'No binding contract execution or contractor-facing legal representation before this evidence exists.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criterion 1'
  },
  {
    id: 'ACC-CLS-001',
    domain: 'legal',
    approvalRequired: 'Counsel/accountant contractor-classification analysis',
    evidenceChecklist: ['classification memorandum', 'control-facts worksheet', 'tax/insurance consequence review'],
    activationBoundary: 'No real contractor enrollment while classification remains unresolved.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criterion 2'
  },
  {
    id: 'ACC-EG-001',
    domain: 'legal',
    approvalRequired: 'Equipment Group / Truck Provider separation, financing, insurance, title/lien, and arm’s-length terms',
    evidenceChecklist: ['beneficial-ownership/control facts', 'independence analysis', 'title/lien and UCC treatment', 'insurance review', 'contractor-alternative evidence'],
    activationBoundary: 'No equipment purchase, financing activation, title workflow, or related-party representation.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criterion 3'
  },
  {
    id: 'ACC-ACC-001',
    domain: 'accounting',
    approvalRequired: 'Escrow/reserve accounting, interest methodology, refund deadline, chart mapping, and bank controls',
    evidenceChecklist: ['accounting approval', 'reserve/escrow methodology', 'interest calculation approval', 'refund deadline procedure', 'bank control matrix'],
    activationBoundary: 'No real escrow/reserve contribution, disbursement, interest representation, or settlement posting.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criterion 4'
  },
  {
    id: 'ACC-SEC-001',
    domain: 'security',
    approvalRequired: 'Production security review covering infrastructure, authentication, storage, monitoring, access, and incident response',
    evidenceChecklist: ['security approval', 'access-provisioning review', 'malware-scanning validation', 'monitoring/alerting evidence', 'incident-response owner'],
    activationBoundary: 'No production data, credentials, documents, or contractor enrollment.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criterion 5'
  },
  {
    id: 'ACC-INF-001',
    domain: 'infrastructure',
    approvalRequired: 'Production infrastructure validation including backups, monitoring, email delivery, immutable audit retention, and environment isolation',
    evidenceChecklist: ['environment isolation evidence', 'backup configuration', 'monitoring evidence', 'email authentication evidence', 'immutable/off-platform audit-retention evidence'],
    activationBoundary: 'No production activation or migration approval.',
    source: 'docs/PRODUCTION_READINESS.md readiness matrix'
  },
  {
    id: 'ACC-RST-001',
    domain: 'infrastructure',
    approvalRequired: 'Production-like backup restore drill with documented restore ownership',
    evidenceChecklist: ['restore-test artifact', 'restored-data verification', 'restore owner/evidence retention', 'failure/discrepancy disposition'],
    activationBoundary: 'No pilot start until recovery evidence exists.',
    source: 'docs/PRODUCTION_READINESS.md minimum pre-pilot evidence package'
  },
  {
    id: 'ACC-INT-001',
    domain: 'integrations',
    approvalRequired: 'Datatruck, accounting, and bank reconciliation non-production test evidence with assigned reconciliation ownership',
    evidenceChecklist: ['non-production integration test evidence', 'field/control-total mapping', 'duplicate/rejection handling evidence', 'named reconciliation owner'],
    activationBoundary: 'No live vendor write-back, production bank feed, or reliance on imported production records.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criterion 6'
  },
  {
    id: 'ACC-COM-001',
    domain: 'operations',
    approvalRequired: 'Pilot disclosures, contractor communications, adverse-action/appeal handling, and complaint/dispute procedures',
    evidenceChecklist: ['counsel-approved disclosure packet', 'contractor communication script', 'appeal/dispute procedure', 'training/acknowledgment template'],
    activationBoundary: 'No contractor outreach, onboarding, election, or adverse operational action using unapproved materials.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criterion 7'
  },
  {
    id: 'ACC-INS-001',
    domain: 'insurance',
    approvalRequired: 'Insurance/broker/legal analysis for optional insurance or referral compensation',
    evidenceChecklist: ['broker/licensing analysis', 'compensation disclosure review', 'insurance coverage/requirements evidence'],
    activationBoundary: 'No optional insurance charge, referral compensation, markup, or coverage representation.',
    source: 'docs/PRODUCTION_READINESS.md minimum pre-pilot evidence package'
  },
  {
    id: 'ACC-UAT-001',
    domain: 'operations',
    approvalRequired: 'Management UAT execution and acceptance using externally provisioned credentials in a production-like synthetic environment',
    evidenceChecklist: ['completed management UAT walkthrough', 'desktop/mobile regression evidence', 'externally provisioned credential confirmation', 'explicit management UAT acceptance decision'],
    activationBoundary: 'No pilot wave or real contractor enrollment while UAT signoff is missing.',
    source: 'docs/PRODUCTION_READINESS.md pilot enrollment readiness and docs/REQUIREMENTS_TRACEABILITY.md REQ-070'
  },
  {
    id: 'ACC-MGT-001',
    domain: 'management',
    approvalRequired: 'Final written management go/no-go decision with named approvers and timestamps',
    evidenceChecklist: ['written management authorization', 'named approver list', 'launch-gate evidence references', 'pilot scope/limits decision'],
    activationBoundary: 'No pilot activation or first real contractor onboarding without this final approval.',
    source: 'docs/CONTROLLED_PILOT_PLAN.md entry criteria 8–9'
  }
];

export type ReadinessStatus = 'ready' | 'evidence_required' | 'blocked';

export type OperationalReadinessStage = {
  id: string;
  title: string;
  objective: string;
  requiredEvidence: string[];
  dependsOn: string[];
  activationBoundary: string;
};

export const operationalReadinessWorkflow: OperationalReadinessStage[] = [
  {
    id: 'OPS-01',
    title: 'Acceptance framework preparation',
    objective: 'Maintain a complete evidence register and remove ambiguity about what must be approved before activation.',
    requiredEvidence: [],
    dependsOn: [],
    activationBoundary: 'Preparation only; this stage never constitutes professional approval.'
  },
  {
    id: 'OPS-02',
    title: 'Professional approval package',
    objective: 'Collect legal, classification, equipment-structure, and accounting approvals with exact artifacts.',
    requiredEvidence: ['ACC-LGL-001', 'ACC-CLS-001', 'ACC-EG-001', 'ACC-ACC-001'],
    dependsOn: ['OPS-01'],
    activationBoundary: 'No binding legal or financial operations.'
  },
  {
    id: 'OPS-03',
    title: 'Production control validation',
    objective: 'Validate security, infrastructure, monitoring, backup restoration, audit retention, and access controls outside synthetic development.',
    requiredEvidence: ['ACC-SEC-001', 'ACC-INF-001', 'ACC-RST-001'],
    dependsOn: ['OPS-01'],
    activationBoundary: 'No production data, credentials, documents, or migration approval.'
  },
  {
    id: 'OPS-04',
    title: 'Pilot operating procedure validation',
    objective: 'Validate contractor communications, reconciliation ownership, integration test evidence, and insurance analysis.',
    requiredEvidence: ['ACC-INT-001', 'ACC-COM-001', 'ACC-INS-001', 'ACC-UAT-001'],
    dependsOn: ['OPS-02', 'OPS-03'],
    activationBoundary: 'No real contractor outreach, vendor write-back, insurance charge, or reliance on live integrations.'
  },
  {
    id: 'OPS-05',
    title: 'Controlled pilot authorization',
    objective: 'Obtain final written management go/no-go approval after all evidence-backed prerequisites are complete.',
    requiredEvidence: ['ACC-MGT-001'],
    dependsOn: ['OPS-04'],
    activationBoundary: 'Even after approval, pilot population and stop-work limits remain mandatory.'
  }
];

export type EvaluatedReadinessStage = OperationalReadinessStage & {
  status: ReadinessStatus;
  missingEvidence: string[];
  missingDependencies: string[];
};

export function evaluateOperationalReadiness(evidencePresent: Record<string, boolean> = {}): EvaluatedReadinessStage[] {
  const readyStages = new Set<string>();
  return operationalReadinessWorkflow.map((stage) => {
    const missingEvidence = stage.requiredEvidence.filter((evidenceId) => evidencePresent[evidenceId] !== true);
    const missingDependencies = stage.dependsOn.filter((stageId) => !readyStages.has(stageId));
    const status: ReadinessStatus = missingDependencies.length ? 'blocked' : missingEvidence.length ? 'evidence_required' : 'ready';
    if (status === 'ready') readyStages.add(stage.id);
    return { ...stage, status, missingEvidence, missingDependencies };
  });
}

export const weeklyPilotOperatingRhythm = [
  'Validate freight/control totals before settlement preparation',
  'Prepare settlement from exact contract/version/equipment election',
  'Review deductions, pass-throughs, ancillary elections, negative settlement treatment, and contractor-owned reserves',
  'Require separate preparer, approver, and poster controls',
  'Reconcile settlement lines, ledger entries, reserve transactions, purchase payments, and bank clearing records',
  'Review disputes, maintenance, escrow interest, ancillary charges, compliance deadlines, and escalations',
  'Record exceptions and corrective actions before the next settlement cycle'
] as const;

export const pilotStopWorkCriteria = [
  'cross-contractor or cross-organization data exposure',
  'missing or misapplied contractor-owned funds',
  'unauthorized or duplicate contractor charge',
  'unexplained settlement, ledger, or reconciliation mismatch',
  'launch-gate bypass or direct database manipulation',
  'executed document version/hash mismatch',
  'legal hold or counsel stop instruction',
  'security incident affecting credentials, documents, financial data, or audit evidence',
  'incorrect insurance, permit, IFTA, or relocation assumption',
  'actual contract performance materially contradicting approved disclosures'
] as const;

export type SyntheticPilotWave = {
  id: string;
  title: string;
  maximumTotalContractors: number;
  durationWeeks: number;
  purpose: string;
  exitRequirement: string;
};

export const syntheticPilotWaves: SyntheticPilotWave[] = [
  {
    id: 'pilot-readiness',
    title: 'Pilot readiness',
    maximumTotalContractors: 0,
    durationWeeks: 0,
    purpose: 'Production-like UAT with synthetic data until gates pass.',
    exitRequirement: 'management, security, legal, and accounting signoff'
  },
  {
    id: 'pilot-wave-1',
    title: 'Pilot wave 1',
    maximumTotalContractors: 1,
    durationWeeks: 4,
    purpose: 'Validate onboarding, settlement, reserve, document, dispute, portal, and reconciliation workflows.',
    exitRequirement: 'four consecutive clean weekly reconciliations'
  },
  {
    id: 'pilot-wave-2',
    title: 'Pilot wave 2',
    maximumTotalContractors: 3,
    durationWeeks: 4,
    purpose: 'Validate moderate variation in equipment and program structures.',
    exitRequirement: 'no unreconciled financial variance and no critical defect'
  },
  {
    id: 'pilot-wave-3',
    title: 'Pilot wave 3',
    maximumTotalContractors: 5,
    durationWeeks: 8,
    purpose: 'Validate operations at initial controlled scale.',
    exitRequirement: 'stable controls, contractor feedback review, and counsel-informed go/no-go'
  }
];

function parseUtcDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Pilot schedule date must use YYYY-MM-DD');
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error('Pilot schedule date must be a valid UTC calendar date');
  return date;
}

function addUtcDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export type PilotScheduleWave = SyntheticPilotWave & {
  startDate: string | null;
  endDate: string | null;
  weeklyCheckpoints: { week: number; startDate: string; controls: string[] }[];
};

export function buildSyntheticPilotSchedule(startDateInput: string): { waves: PilotScheduleWave[]; weeklyOperatingRhythm: readonly string[]; stopWorkCriteria: readonly string[] } {
  const start = parseUtcDate(startDateInput);
  let cursor = start;
  const waves = syntheticPilotWaves.map((wave) => {
    if (wave.durationWeeks === 0) {
      return { ...wave, startDate: null, endDate: null, weeklyCheckpoints: [] };
    }
    const waveStart = cursor;
    const weeklyCheckpoints = Array.from({ length: wave.durationWeeks }, (_, index) => ({
      week: index + 1,
      startDate: isoDate(addUtcDays(waveStart, index * 7)),
      controls: [...weeklyPilotOperatingRhythm]
    }));
    const waveEnd = addUtcDays(waveStart, wave.durationWeeks * 7 - 1);
    cursor = addUtcDays(waveEnd, 1);
    return { ...wave, startDate: isoDate(waveStart), endDate: isoDate(waveEnd), weeklyCheckpoints };
  });
  return { waves, weeklyOperatingRhythm: weeklyPilotOperatingRhythm, stopWorkCriteria: pilotStopWorkCriteria };
}

export type CommercialCapacityInput = {
  months: number;
  startingContractors: number;
  targetContractors: number;
  initialEquipmentInventory: number;
  equipmentPlacementsPerMonth: number;
  onboardingCapacityPerMonth: number;
  settlementMinutesPerContractorPerMonth: number;
  settlementCapacityMinutesPerMonth: number;
  complianceMinutesPerContractorPerMonth: number;
  complianceCapacityMinutesPerMonth: number;
  supportTicketsPerContractorPerMonth: number;
  supportMinutesPerTicket: number;
  supportCapacityMinutesPerMonth: number;
};

export type CommercialCapacityBottleneck = 'demand satisfied' | 'onboarding capacity' | 'equipment availability' | 'staffing capacity';

export type CommercialCapacityMonth = {
  month: number;
  startingContractors: number;
  addedContractors: number;
  endingContractors: number;
  endingEquipmentInventory: number;
  bottleneck: CommercialCapacityBottleneck;
  bottlenecks: CommercialCapacityBottleneck[];
  settlementUtilizationPercent: number | null;
  complianceUtilizationPercent: number | null;
  supportUtilizationPercent: number | null;
};

export type CommercialCapacityResult = {
  sustainableContractorLimit: number;
  endingContractors: number;
  targetGap: number;
  firstMonthTargetReached: number | null;
  peakEquipmentInventory: number;
  months: CommercialCapacityMonth[];
};

function assertFiniteNumber(value: number, label: string) {
  if (!Number.isFinite(value)) throw new Error(`${label} must be finite`);
}

function assertNonNegative(value: number, label: string) {
  assertFiniteNumber(value, label);
  if (value < 0) throw new Error(`${label} must be non-negative`);
}

function capacityLimit(minutesPerContractor: number, capacityMinutes: number) {
  if (minutesPerContractor === 0) return Number.POSITIVE_INFINITY;
  return Math.floor(capacityMinutes / minutesPerContractor);
}

function percent(numerator: number, denominator: number) {
  if (denominator === 0) return numerator === 0 ? 0 : null;
  return Math.round((numerator / denominator) * 1000) / 10;
}

export function simulateCommercialCapacity(input: CommercialCapacityInput): CommercialCapacityResult {
  if (!Number.isInteger(input.months) || input.months < 1 || input.months > 60) throw new Error('months must be an integer from 1 through 60');
  for (const key of ['startingContractors', 'targetContractors', 'initialEquipmentInventory', 'equipmentPlacementsPerMonth', 'onboardingCapacityPerMonth'] as const) {
    if (!Number.isInteger(input[key]) || input[key] < 0) throw new Error(`${key} must be a non-negative integer`);
  }
  for (const key of ['settlementMinutesPerContractorPerMonth', 'settlementCapacityMinutesPerMonth', 'complianceMinutesPerContractorPerMonth', 'complianceCapacityMinutesPerMonth', 'supportTicketsPerContractorPerMonth', 'supportMinutesPerTicket', 'supportCapacityMinutesPerMonth'] as const) {
    assertNonNegative(input[key], key);
  }
  if (input.targetContractors < input.startingContractors) throw new Error('targetContractors must be greater than or equal to startingContractors');

  const supportMinutesPerContractor = input.supportTicketsPerContractorPerMonth * input.supportMinutesPerTicket;
  const staffingCapacities = [
    capacityLimit(input.settlementMinutesPerContractorPerMonth, input.settlementCapacityMinutesPerMonth),
    capacityLimit(input.complianceMinutesPerContractorPerMonth, input.complianceCapacityMinutesPerMonth),
    capacityLimit(supportMinutesPerContractor, input.supportCapacityMinutesPerMonth)
  ];
  const sustainableContractorLimit = Math.max(0, Math.min(...staffingCapacities));

  let contractors = input.startingContractors;
  let equipmentInventory = input.initialEquipmentInventory;
  let firstMonthTargetReached: number | null = contractors >= input.targetContractors ? 0 : null;
  let peakEquipmentInventory = equipmentInventory;
  const months: CommercialCapacityMonth[] = [];

  for (let month = 1; month <= input.months; month += 1) {
    const startingContractors = contractors;
    equipmentInventory += input.equipmentPlacementsPerMonth;
    const demandHeadroom = Math.max(0, input.targetContractors - contractors);
    const staffingHeadroom = Math.max(0, sustainableContractorLimit - contractors);
    const capacityBeforeAdditions = Math.min(demandHeadroom, staffingHeadroom, input.onboardingCapacityPerMonth, equipmentInventory);
    contractors += capacityBeforeAdditions;
    equipmentInventory -= capacityBeforeAdditions;
    peakEquipmentInventory = Math.max(peakEquipmentInventory, equipmentInventory);

    let bottlenecks: CommercialCapacityBottleneck[] = contractors > sustainableContractorLimit ? ['staffing capacity'] : ['demand satisfied'];
    if (demandHeadroom > capacityBeforeAdditions) {
      const limitingValues: [CommercialCapacityBottleneck, number][] = [
        ['onboarding capacity', input.onboardingCapacityPerMonth],
        ['equipment availability', equipmentInventory + capacityBeforeAdditions],
        ['staffing capacity', staffingHeadroom]
      ];
      const limitingValue = Math.min(...limitingValues.map(([, value]) => value));
      bottlenecks = limitingValues.filter(([, value]) => value === limitingValue).map(([bottleneck]) => bottleneck);
    }
    const bottleneck = bottlenecks[0] ?? 'staffing capacity';

    months.push({
      month,
      startingContractors,
      addedContractors: capacityBeforeAdditions,
      endingContractors: contractors,
      endingEquipmentInventory: equipmentInventory,
      bottleneck,
      bottlenecks,
      settlementUtilizationPercent: percent(contractors * input.settlementMinutesPerContractorPerMonth, input.settlementCapacityMinutesPerMonth),
      complianceUtilizationPercent: percent(contractors * input.complianceMinutesPerContractorPerMonth, input.complianceCapacityMinutesPerMonth),
      supportUtilizationPercent: percent(contractors * supportMinutesPerContractor, input.supportCapacityMinutesPerMonth)
    });

    if (firstMonthTargetReached === null && contractors >= input.targetContractors) firstMonthTargetReached = month;
  }

  return {
    sustainableContractorLimit,
    endingContractors: contractors,
    targetGap: Math.max(0, input.targetContractors - contractors),
    firstMonthTargetReached,
    peakEquipmentInventory,
    months
  };
}
