import { describe, expect, it } from 'vitest';
import { sustainableContractorLimitLabel } from '@/components/operations/commercial-capacity-simulator';
import {
  acceptanceFrameworkItems,
  buildSyntheticPilotSchedule,
  evaluateOperationalReadiness,
  operationalReadinessWorkflow,
  pilotStopWorkCriteria,
  simulateCommercialCapacity,
  syntheticPilotWaves,
  type CommercialCapacityInput
} from '@/lib/operations/business-systems';

function capacityInput(overrides: Partial<CommercialCapacityInput>): CommercialCapacityInput {
  return {
    months: 3,
    startingContractors: 0,
    targetContractors: 10,
    initialEquipmentInventory: 0,
    equipmentPlacementsPerMonth: 2,
    onboardingCapacityPerMonth: 10,
    settlementMinutesPerContractorPerMonth: 0,
    settlementCapacityMinutesPerMonth: 1000,
    complianceMinutesPerContractorPerMonth: 0,
    complianceCapacityMinutesPerMonth: 1000,
    supportTicketsPerContractorPerMonth: 0,
    supportMinutesPerTicket: 30,
    supportCapacityMinutesPerMonth: 1000,
    ...overrides
  };
}

describe('management acceptance framework', () => {
  it('uses unique evidence-bound external approval items without representing approval as complete', () => {
    const ids = acceptanceFrameworkItems.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('ACC-LGL-001');
    expect(ids).toContain('ACC-MGT-001');
    for (const item of acceptanceFrameworkItems) {
      expect(item.evidenceChecklist.length).toBeGreaterThan(0);
      expect(item.activationBoundary).toMatch(/No |Even after/);
      expect(item.approvalRequired).not.toMatch(/approved|complete/i);
    }
  });
});

describe('operational readiness workflow', () => {
  it('keeps professional and pilot stages evidence-bound when no evidence is present', () => {
    const evaluated = evaluateOperationalReadiness();
    expect(evaluated.find((stage) => stage.id === 'OPS-01')?.status).toBe('ready');
    expect(evaluated.find((stage) => stage.id === 'OPS-02')?.status).toBe('evidence_required');
    expect(evaluated.find((stage) => stage.id === 'OPS-04')?.status).toBe('blocked');
    expect(evaluated.find((stage) => stage.id === 'OPS-05')?.status).toBe('blocked');
    expect(evaluated.find((stage) => stage.id === 'OPS-02')?.missingEvidence).toEqual(['ACC-LGL-001', 'ACC-CLS-001', 'ACC-EG-001', 'ACC-ACC-001']);
  });

  it('marks every stage ready only when every required evidence item is hypothetically present', () => {
    const evidence = Object.fromEntries(acceptanceFrameworkItems.map((item) => [item.id, true]));
    const evaluated = evaluateOperationalReadiness(evidence);
    expect(evaluated.map((stage) => stage.status)).toEqual(operationalReadinessWorkflow.map(() => 'ready'));
  });

  it('keeps pilot authorization blocked when only UAT signoff is missing', () => {
    const evidence = Object.fromEntries(acceptanceFrameworkItems.map((item) => [item.id, item.id !== 'ACC-UAT-001']));
    const evaluated = evaluateOperationalReadiness(evidence);
    expect(evaluated.find((stage) => stage.id === 'OPS-04')?.status).toBe('evidence_required');
    expect(evaluated.find((stage) => stage.id === 'OPS-04')?.missingEvidence).toEqual(['ACC-UAT-001']);
    expect(evaluated.find((stage) => stage.id === 'OPS-05')?.status).toBe('blocked');
  });
});

describe('synthetic pilot workflow', () => {
  it('preserves controlled population and duration limits', () => {
    expect(Math.max(...syntheticPilotWaves.map((wave) => wave.maximumTotalContractors))).toBe(5);
    expect(syntheticPilotWaves.filter((wave) => wave.durationWeeks > 0).map((wave) => wave.durationWeeks)).toEqual([4, 4, 8]);
    expect(pilotStopWorkCriteria.join(' ')).toMatch(/cross-contractor/);
  });

  it('builds sequential weekly synthetic pilot checkpoints without activating enrollment', () => {
    const schedule = buildSyntheticPilotSchedule('2027-01-01');
    const wave1 = schedule.waves.find((wave) => wave.id === 'pilot-wave-1');
    const wave2 = schedule.waves.find((wave) => wave.id === 'pilot-wave-2');
    const wave3 = schedule.waves.find((wave) => wave.id === 'pilot-wave-3');
    expect(wave1?.startDate).toBe('2027-01-01');
    expect(wave1?.endDate).toBe('2027-01-28');
    expect(wave2?.startDate).toBe('2027-01-29');
    expect(wave3?.weeklyCheckpoints).toHaveLength(8);
    expect(wave1?.weeklyCheckpoints[0]?.controls.join(' ')).toMatch(/separate preparer, approver, and poster/);
    expect(schedule.stopWorkCriteria.length).toBeGreaterThanOrEqual(10);
  });

  it('rejects invalid pilot schedule dates', () => {
    expect(() => buildSyntheticPilotSchedule('01/01/2027')).toThrow(/YYYY-MM-DD/);
    expect(() => buildSyntheticPilotSchedule('2027-02-30')).toThrow(/valid UTC calendar date/);
  });
});

describe('commercial scaling capacity simulation', () => {
  it('limits fleet expansion by monthly equipment availability even when onboarding capacity is higher', () => {
    const result = simulateCommercialCapacity(capacityInput({}));
    expect(result.months.map((month) => month.addedContractors)).toEqual([2, 2, 2]);
    expect(result.endingContractors).toBe(6);
    expect(result.months[0]?.bottleneck).toBe('equipment availability');
    expect(result.targetGap).toBe(4);
  });

  it('never exceeds the sustainable staffing capacity limit', () => {
    const result = simulateCommercialCapacity(capacityInput({
      months: 4,
      initialEquipmentInventory: 10,
      equipmentPlacementsPerMonth: 10,
      settlementMinutesPerContractorPerMonth: 250,
      settlementCapacityMinutesPerMonth: 1000
    }));
    expect(result.sustainableContractorLimit).toBe(4);
    expect(result.endingContractors).toBe(4);
    expect(result.months.every((month) => month.endingContractors <= 4)).toBe(true);
    expect(result.months[1]?.bottleneck).toBe('staffing capacity');
  });

  it('reports raw staffing capacity separately from a lower fleet target', () => {
    const result = simulateCommercialCapacity(capacityInput({
      months: 1,
      targetContractors: 25,
      initialEquipmentInventory: 25,
      equipmentPlacementsPerMonth: 0,
      onboardingCapacityPerMonth: 25,
      settlementMinutesPerContractorPerMonth: 180,
      settlementCapacityMinutesPerMonth: 9600,
      complianceMinutesPerContractorPerMonth: 120,
      complianceCapacityMinutesPerMonth: 4800,
      supportTicketsPerContractorPerMonth: 1.2,
      supportMinutesPerTicket: 45,
      supportCapacityMinutesPerMonth: 7200
    }));
    expect(result.sustainableContractorLimit).toBe(40);
    expect(result.endingContractors).toBe(25);
  });

  it('reports when target scale is reached and tracks unused equipment inventory', () => {
    const result = simulateCommercialCapacity(capacityInput({
      targetContractors: 3,
      initialEquipmentInventory: 3,
      equipmentPlacementsPerMonth: 1,
      onboardingCapacityPerMonth: 2,
      months: 3
    }));
    expect(result.firstMonthTargetReached).toBe(2);
    expect(result.months[1]?.endingContractors).toBe(3);
    expect(result.months[2]?.bottleneck).toBe('demand satisfied');
    expect(result.months[2]?.endingEquipmentInventory).toBeGreaterThan(0);
  });

  it('reports an already satisfied target as month zero rather than month one', () => {
    const result = simulateCommercialCapacity(capacityInput({
      months: 1,
      startingContractors: 2,
      targetContractors: 2,
      initialEquipmentInventory: 0,
      equipmentPlacementsPerMonth: 0,
      onboardingCapacityPerMonth: 0
    }));
    expect(result.firstMonthTargetReached).toBe(0);
    expect(result.targetGap).toBe(0);
  });

  it('surfaces every tied capacity bottleneck rather than hiding tied constraints', () => {
    const result = simulateCommercialCapacity(capacityInput({
      months: 1,
      targetContractors: 5,
      initialEquipmentInventory: 2,
      equipmentPlacementsPerMonth: 0,
      onboardingCapacityPerMonth: 2,
      settlementMinutesPerContractorPerMonth: 250,
      settlementCapacityMinutesPerMonth: 500
    }));
    expect(result.months[0]?.bottlenecks).toEqual(['onboarding capacity', 'equipment availability', 'staffing capacity']);
    expect(result.months[0]?.bottleneck).toBe('onboarding capacity');
  });

  it('exposes unstaffed existing workload instead of reporting exact-fit utilization', () => {
    const result = simulateCommercialCapacity(capacityInput({
      months: 1,
      startingContractors: 2,
      targetContractors: 2,
      initialEquipmentInventory: 0,
      equipmentPlacementsPerMonth: 0,
      onboardingCapacityPerMonth: 0,
      settlementMinutesPerContractorPerMonth: 250,
      settlementCapacityMinutesPerMonth: 0
    }));
    expect(result.sustainableContractorLimit).toBe(0);
    expect(result.months[0]?.settlementUtilizationPercent).toBeNull();
    expect(result.months[0]?.bottleneck).toBe('staffing capacity');
  });

  it('labels mathematically uncapped staffing capacity without rendering raw Infinity', () => {
    const result = simulateCommercialCapacity(capacityInput({ months: 1 }));
    expect(result.sustainableContractorLimit).toBe(Number.POSITIVE_INFINITY);
    expect(sustainableContractorLimitLabel(result.sustainableContractorLimit)).toBe('uncapped');
    expect(sustainableContractorLimitLabel(40)).toBe('40');
  });

  it('validates unsupported scaling assumptions instead of silently modeling them', () => {
    expect(() => simulateCommercialCapacity(capacityInput({ months: 0 }))).toThrow(/months/);
    expect(() => simulateCommercialCapacity(capacityInput({ targetContractors: -1 }))).toThrow(/non-negative integer/);
    expect(() => simulateCommercialCapacity(capacityInput({ startingContractors: 5, targetContractors: 4 }))).toThrow(/greater than or equal/);
    expect(() => simulateCommercialCapacity(capacityInput({ settlementMinutesPerContractorPerMonth: -1 }))).toThrow(/non-negative/);
  });
});
