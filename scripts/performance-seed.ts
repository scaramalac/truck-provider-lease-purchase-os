import type { PoolClient } from 'pg';
import crypto from 'node:crypto';
import { defaultPerformanceMetricDefinitions, stableStringify } from '@/lib/performance/scoring';
import { calculatePerformanceSnapshots } from '@/lib/performance/calculation-service';
import { calculateSettlement, percentOfCents } from '@/lib/settlements';

const metricCodes = defaultPerformanceMetricDefinitions.map((definition) => definition.code);

export type PerformanceFixtureScale = {
  contractorCount: number;
  monthCount: number;
};

function integerInRange(value: string | undefined, fallback: number, label: string, minimum: number, maximum: number) {
  if (value === undefined || value === '') return fallback;
  if (!/^\d+$/.test(value)) throw new Error(`${label} must be an integer`);
  const parsed = Number(value);
  if (parsed < minimum || parsed > maximum) throw new Error(`${label} must be from ${minimum} through ${maximum}`);
  return parsed;
}

export function performanceFixtureScale(env: Record<string, string | undefined> = process.env): PerformanceFixtureScale {
  return {
    contractorCount: integerInRange(env.PERFORMANCE_FIXTURE_CONTRACTORS, 30, 'PERFORMANCE_FIXTURE_CONTRACTORS', 30, 250),
    monthCount: integerInRange(env.PERFORMANCE_FIXTURE_MONTHS, 12, 'PERFORMANCE_FIXTURE_MONTHS', 12, 48)
  };
}

type ScenarioProfile = {
  roadsideRate: number;
  accidentRate: number;
  speedingRate: number;
  hosRate: number;
  telematicsRate: number;
  inspectionRate: number;
  cargoRate: number;
  logsRate: number;
  qualificationRate: number;
  onTimeRate: number;
  fulfillmentRate: number;
  complaintsRate: number;
  trailerDamageRate: number;
  tractorDamageRate: number;
  defectReportRate: number;
  revenueAttainment: number;
  rpmAttainment: number;
  deadheadRate: number;
  paymentTimeliness: number;
  overdueRate: number;
  telematicsOutage?: boolean;
  insufficient?: boolean;
  companyDriver?: boolean;
};

const baseline: ScenarioProfile = {
  roadsideRate: 0.5,
  accidentRate: 0,
  speedingRate: 0.4,
  hosRate: 0.1,
  telematicsRate: 0.8,
  inspectionRate: 97,
  cargoRate: 98,
  logsRate: 98,
  qualificationRate: 100,
  onTimeRate: 96,
  fulfillmentRate: 98,
  complaintsRate: 0.4,
  trailerDamageRate: 0.05,
  tractorDamageRate: 0.03,
  defectReportRate: 98,
  revenueAttainment: 96,
  rpmAttainment: 96,
  deadheadRate: 11,
  paymentTimeliness: 98,
  overdueRate: 0,
};

function sha256(value: unknown) {
  return crypto.createHash('sha256').update(typeof value === 'string' ? value : stableStringify(value)).digest('hex');
}

function deterministicUnitInterval(key: string) {
  return parseInt(sha256(key).slice(0, 12), 16) / 0x1000000000000;
}

function deterministicInt(minimum: number, maximum: number, key: string) {
  return minimum + Math.floor(deterministicUnitInterval(key) * (maximum - minimum + 1));
}

function deterministicPick<T>(values: readonly T[], key: string) {
  return values[Math.floor(deterministicUnitInterval(key) * values.length)]!;
}

function clamp(minimum: number, maximum: number, value: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function addDaysIso(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function monthPeriod(monthIndex: number) {
  const start = new Date(Date.UTC(2025, 11 + monthIndex, 1));
  const end = new Date(Date.UTC(2025, 12 + monthIndex, 0));
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10), label: start.toISOString().slice(0, 7) };
}

function scenarioProfile(index: number, monthIndex: number, totalMonths: number): ScenarioProfile {
  const profile = { ...baseline };
  const progressionDenominator = Math.max(1, totalMonths - 1);
  const improvement = monthIndex / progressionDenominator;
  const deterioration = monthIndex / progressionDenominator;
  switch (index) {
    case 1:
      Object.assign(profile, { roadsideRate: 0.2, speedingRate: 0.1, hosRate: 0, telematicsRate: 0.2, inspectionRate: 100, cargoRate: 100, onTimeRate: 99, revenueAttainment: 108, rpmAttainment: 105, deadheadRate: 8, paymentTimeliness: 100 });
      break;
    case 2:
      Object.assign(profile, { roadsideRate: 7.5, accidentRate: 0.25, speedingRate: 4.5, hosRate: 1.2, telematicsRate: 5.5, inspectionRate: 86, cargoRate: 88, onTimeRate: 97, revenueAttainment: 112, rpmAttainment: 108, deadheadRate: 9 });
      break;
    case 3:
      Object.assign(profile, { revenueAttainment: 56, rpmAttainment: 62, deadheadRate: 19, inspectionRate: 100, cargoRate: 100, roadsideRate: 0.1, speedingRate: 0.1, telematicsRate: 0.2 });
      break;
    case 4:
      Object.assign(profile, { insufficient: true });
      break;
    case 5:
      Object.assign(profile, { revenueAttainment: 94, rpmAttainment: 94, onTimeRate: 97 });
      break;
    case 8:
      Object.assign(profile, { revenueAttainment: 93, rpmAttainment: 94 });
      break;
    case 9:
      Object.assign(profile, { roadsideRate: 0.4, inspectionRate: 94 });
      break;
    case 10:
      Object.assign(profile, { trailerDamageRate: 1.8, defectReportRate: 82 });
      break;
    case 12:
      Object.assign(profile, { paymentTimeliness: 96 });
      break;
    case 13:
      Object.assign(profile, { paymentTimeliness: 55, overdueRate: 35 });
      break;
    case 15: {
      const adverse = 4.8 - improvement * 4.1;
      Object.assign(profile, {
        roadsideRate: adverse,
        speedingRate: adverse * 0.7,
        telematicsRate: adverse,
        inspectionRate: 78 + improvement * 20,
        onTimeRate: 80 + improvement * 17,
        revenueAttainment: 72 + improvement * 28,
        paymentTimeliness: 78 + improvement * 20
      });
      break;
    }
    case 16: {
      const adverse = 0.5 + deterioration * 5;
      Object.assign(profile, {
        roadsideRate: adverse,
        speedingRate: adverse * 0.8,
        telematicsRate: adverse,
        inspectionRate: 99 - deterioration * 20,
        onTimeRate: 98 - deterioration * 22,
        revenueAttainment: 102 - deterioration * 24,
        paymentTimeliness: 100 - deterioration * 35,
        overdueRate: deterioration * 20
      });
      break;
    }
    case 17:
      Object.assign(profile, { telematicsOutage: monthIndex >= 8 && monthIndex <= 9, telematicsRate: 0.8 });
      break;
    case 18:
      Object.assign(profile, { roadsideRate: 1.2, speedingRate: 1, telematicsRate: 1.7, revenueAttainment: 98, onTimeRate: 94 });
      break;
    case 19:
      Object.assign(profile, { companyDriver: true, revenueAttainment: 0, rpmAttainment: 0, paymentTimeliness: 0, overdueRate: 0 });
      break;
    case 20:
      Object.assign(profile, { revenueAttainment: 101, rpmAttainment: 99, paymentTimeliness: 96, roadsideRate: 0.7 });
      break;
    case 21:
      Object.assign(profile, { revenueAttainment: 91, paymentTimeliness: 93 });
      break;
    case 22:
      Object.assign(profile, { revenueAttainment: 89, paymentTimeliness: 94 });
      break;
    default: {
      const variation = (index % 5) * 0.15;
      Object.assign(profile, {
        roadsideRate: baseline.roadsideRate + variation,
        speedingRate: baseline.speedingRate + variation,
        telematicsRate: baseline.telematicsRate + variation,
        revenueAttainment: 88 + (index % 4) * 4,
        rpmAttainment: 88 + (index % 4) * 3,
        onTimeRate: 91 + (index % 4) * 2,
        deadheadRate: 10 + (index % 4),
        paymentTimeliness: 92 + (index % 4) * 2
      });
    }
  }
  return profile;
}

async function batchInsert(db: PoolClient, table: string, columns: string[], rows: unknown[][], batchSize = 250) {
  for (let offset = 0; offset < rows.length; offset += batchSize) {
    const batch = rows.slice(offset, offset + batchSize);
    if (batch.length === 0) continue;
    const values: unknown[] = [];
    const tuples = batch.map((row) => `(${row.map((value) => {
      values.push(value);
      return `$${values.length}`;
    }).join(',')})`);
    await db.query(`insert into ${table}(${columns.join(',')}) values ${tuples.join(',')} on conflict do nothing`, values);
  }
}

const performanceSettlementSyntheticActorAssignmentReason = 'Synthetic performance fixture selected surrogate actors solely to test separation-of-duties accounting arithmetic; this is not human preparation, approval, posting authorization, accounting approval or production authorization';

type PerformanceSettlementFreightFixture = {
  externalRecordId: string;
  freightDate: string;
  linehaulCents: number;
  accessorialCents: number;
  loadedMiles: number | null;
  emptyMiles: number | null;
  deliveryDocumentsSubmittedAt: string;
};

type PerformanceSettlementLineFixture = {
  lineType: string;
  description: string;
  amountCents: number;
  contractualBasis?: string | undefined;
  deductionCategory?: string | undefined;
  sourceReference: string;
  freightExternalRecordId?: string | undefined;
  waterfallTier?: string | undefined;
};

export type PerformanceSettlementFixtureRefresh = {
  contractorId: string;
  periodStart: string;
  periodEnd: string;
  grossLinehaulCents: number;
  accessorialPassThroughCents: number;
  contractorCompensationCents: number;
  totalDeductionsCents: number;
  netSettlementCents: number;
  protectedFloorApplies: boolean;
  protectedFloorCents: number;
  cashBeforeRecoupmentCents: number;
  protectedFloorRecoupmentCapCents: number;
  protectedFloorWaterfallProof: unknown[];
  sourceReference: string;
  freightRows?: PerformanceSettlementFreightFixture[];
  settlementLines?: PerformanceSettlementLineFixture[];
};

type PerformanceSettlementFixtureDetail = PerformanceSettlementFixtureRefresh & {
  freightRows: PerformanceSettlementFreightFixture[];
  settlementLines: PerformanceSettlementLineFixture[];
  sourceLinehaulControlCents: number;
  sourceAccessorialControlCents: number;
};

function fallbackPerformanceSettlementFixtureDetail(row: PerformanceSettlementFixtureRefresh): PerformanceSettlementFixtureDetail {
  const externalRecordId = `${row.sourceReference}-FREIGHT-1`;
  const freightRows = [{
    externalRecordId,
    freightDate: row.periodEnd,
    linehaulCents: row.grossLinehaulCents,
    accessorialCents: row.accessorialPassThroughCents,
    loadedMiles: 1000,
    emptyMiles: 100,
    deliveryDocumentsSubmittedAt: row.periodEnd
  }];
  const settlementLines: PerformanceSettlementLineFixture[] = [
    { lineType: 'linehaul_revenue', description: 'Synthetic performance fixture linehaul revenue detail', amountCents: row.grossLinehaulCents, sourceReference: `${row.sourceReference}:linehaul`, freightExternalRecordId: externalRecordId },
    { lineType: 'accessorial_pass_through', description: 'Synthetic performance fixture accessorial pass-through detail', amountCents: row.accessorialPassThroughCents, sourceReference: `${row.sourceReference}:accessorial`, freightExternalRecordId: externalRecordId },
    { lineType: 'contractor_compensation', description: 'Synthetic performance fixture contractor compensation detail', amountCents: row.contractorCompensationCents, contractualBasis: 'Synthetic performance fixture compensation program', sourceReference: `${row.sourceReference}:compensation`, freightExternalRecordId: externalRecordId }
  ];
  if (row.totalDeductionsCents > 0) {
    settlementLines.push({
      lineType: 'authorized_deduction',
      description: 'Synthetic performance fixture authorized deduction detail',
      amountCents: -row.totalDeductionsCents,
      contractualBasis: 'Synthetic performance fixture deduction authorization',
      deductionCategory: 'authorized_deduction',
      sourceReference: `${row.sourceReference}:authorized-deduction`,
      waterfallTier: 'chargebacks_and_other_debits'
    });
  }
  return {
    ...row,
    freightRows,
    settlementLines,
    sourceLinehaulControlCents: row.grossLinehaulCents,
    sourceAccessorialControlCents: row.accessorialPassThroughCents
  };
}

function performanceSettlementFixtureDetail(row: PerformanceSettlementFixtureRefresh): PerformanceSettlementFixtureDetail {
  if (row.freightRows?.length && row.settlementLines?.length) {
    return {
      ...row,
      freightRows: row.freightRows,
      settlementLines: row.settlementLines,
      sourceLinehaulControlCents: row.freightRows.reduce((sum, freight) => sum + freight.linehaulCents, 0),
      sourceAccessorialControlCents: row.freightRows.reduce((sum, freight) => sum + freight.accessorialCents, 0)
    };
  }
  return fallbackPerformanceSettlementFixtureDetail(row);
}

type PerformanceLoadFixture = PerformanceSettlementFreightFixture & {
  loadSequence: number;
  externalLoadReference: string;
  offeredAt: string;
  responseAt: string;
  offerExpiresAt: string;
  commodity: string;
  pickupWindowStart: string;
  pickupWindowEnd: string;
  deliveryWindowStart: string;
  deliveryWindowEnd: string;
  equipmentRequirements: string;
  tarpingRequired: boolean;
  permitsRequired: boolean;
};

const flatbedCommodityProfiles = [
  { commodity: 'steel coils', equipmentRequirements: 'chains, binders and edge protectors', tarpingRequired: false, permitsRequired: false },
  { commodity: 'lumber', equipmentRequirements: 'tarps, straps and edge protectors', tarpingRequired: true, permitsRequired: false },
  { commodity: 'aluminum sheets', equipmentRequirements: 'tarps, straps and edge protectors', tarpingRequired: true, permitsRequired: false },
  { commodity: 'machinery', equipmentRequirements: 'chains, binders and blocking', tarpingRequired: false, permitsRequired: false },
  { commodity: 'steel pipe', equipmentRequirements: 'pipe stakes, chains and binders', tarpingRequired: false, permitsRequired: false },
  { commodity: 'construction materials', equipmentRequirements: 'tarps, straps and edge protectors', tarpingRequired: true, permitsRequired: false },
  { commodity: 'agricultural equipment', equipmentRequirements: 'chains, binders and oversized-load securement', tarpingRequired: false, permitsRequired: true }
] as const;

function timestampOnDate(dateIso: string, hour: number, minute: number) {
  return `${dateIso}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`;
}

function buildPerformanceLoadFixtures(contractorIndexNumber: number, period: { start: string; end: string; label: string }, profile: ScenarioProfile, completedLoads: number, firstLoadSequence = 1): PerformanceLoadFixture[] {
  const daysInMonth = Number(period.end.slice(8, 10));
  const loads: PerformanceLoadFixture[] = [];
  for (let loadSequence = firstLoadSequence; loadSequence < firstLoadSequence + completedLoads; loadSequence += 1) {
    const key = `performance-load|${contractorIndexNumber}|${period.label}|${loadSequence}`;
    const volumeFactor = clamp(0.82, 1.15, 0.55 + profile.revenueAttainment / 200);
    const loadedMiles = Math.max(240, Math.round(deterministicInt(360, 840, `${key}|miles`) * volumeFactor));
    const rpmAttainment = profile.rpmAttainment > 0 ? profile.rpmAttainment : 96;
    const loadedRpm = clamp(1.65, 4.35, 3 * rpmAttainment / 96 + (deterministicUnitInterval(`${key}|rpm`) - 0.5) * 0.55);
    const linehaulCents = Math.round(loadedMiles * loadedRpm * 100);
    const accessorialCents = deterministicUnitInterval(`${key}|accessorial-present`) < 0.28 ? deterministicInt(7_500, 32_500, `${key}|accessorial-amount`) : 0;
    const deadheadRatio = clamp(0.05, 0.22, profile.deadheadRate / 100 + (deterministicUnitInterval(`${key}|deadhead`) - 0.5) * 0.04);
    const emptyMiles = Math.max(20, Math.round(loadedMiles * deadheadRatio));
    const freightDay = deterministicInt(3, daysInMonth, `${key}|freight-day`);
    const freightDate = `${period.start.slice(0, 8)}${String(freightDay).padStart(2, '0')}`;
    const offeredDate = addDaysIso(freightDate, -3);
    const responseDate = addDaysIso(freightDate, -2);
    const pickupDate = addDaysIso(freightDate, -1);
    const commodityProfile = deterministicPick(flatbedCommodityProfiles, `${key}|commodity`);
    const permitsRequired = commodityProfile.permitsRequired || deterministicUnitInterval(`${key}|permits`) < 0.04;
    const externalLoadReference = `SYN-P10-LOAD-${contractorIndexNumber}-${period.label}-${loadSequence}`;
    loads.push({
      loadSequence,
      externalRecordId: externalLoadReference,
      externalLoadReference,
      freightDate,
      linehaulCents,
      accessorialCents,
      loadedMiles,
      emptyMiles,
      deliveryDocumentsSubmittedAt: freightDate,
      offeredAt: timestampOnDate(offeredDate, deterministicInt(6, 10, `${key}|offer-hour`), deterministicInt(0, 59, `${key}|offer-minute`)),
      responseAt: timestampOnDate(responseDate, deterministicInt(7, 15, `${key}|response-hour`), deterministicInt(0, 59, `${key}|response-minute`)),
      offerExpiresAt: timestampOnDate(responseDate, 18, 0),
      commodity: commodityProfile.commodity,
      pickupWindowStart: timestampOnDate(pickupDate, 7, 0),
      pickupWindowEnd: timestampOnDate(pickupDate, 11, 0),
      deliveryWindowStart: timestampOnDate(freightDate, 8, 0),
      deliveryWindowEnd: timestampOnDate(freightDate, 17, 0),
      equipmentRequirements: commodityProfile.equipmentRequirements,
      tarpingRequired: commodityProfile.tarpingRequired,
      permitsRequired
    });
  }
  return loads;
}

function allocatePercentageCents(amountsCents: number[], percent: number, targetCents: number) {
  const basisPoints = Math.round(percent * 100);
  const denominator = 10_000;
  const shares = amountsCents.map((amountCents, index) => {
    const exactNumerator = amountCents * basisPoints;
    return {
      index,
      floorCents: Math.floor(exactNumerator / denominator),
      remainderNumerator: exactNumerator % denominator
    };
  });
  const allocations = shares.map((share) => share.floorCents);
  let remainderCents = targetCents - allocations.reduce((sum, allocation) => sum + allocation, 0);
  if (remainderCents < 0 || remainderCents > shares.length) throw new Error('percentage allocation target is incompatible with exact per-load shares');
  const remainderOrder = [...shares].sort((left, right) => right.remainderNumerator - left.remainderNumerator || left.index - right.index);
  for (const share of remainderOrder) {
    if (remainderCents <= 0) break;
    allocations[share.index]! += 1;
    remainderCents -= 1;
  }
  if (allocations.reduce((sum, allocation) => sum + allocation, 0) !== targetCents) throw new Error('percentage allocation did not reconcile to target cents');
  return allocations;
}

function buildPerformanceSettlementFixture(contractorId: string, period: { start: string; end: string; label: string }, contractorIndexNumber: number, loads: PerformanceLoadFixture[]): PerformanceSettlementFixtureRefresh {
  const sourceReference = `SYN-P10-SETTLEMENT-${contractorIndexNumber}-${period.label}`;
  const grossLinehaulCents = loads.reduce((sum, load) => sum + load.linehaulCents, 0);
  const accessorialPassThroughCents = loads.reduce((sum, load) => sum + load.accessorialCents, 0);
  const trailerRentalCents = contractorIndexNumber % 7 === 0 ? 0 : deterministicInt(52_000, 96_000, `${sourceReference}|trailer-rental`);
  const irpChargeCents = deterministicInt(9_000, 24_000, `${sourceReference}|irp`);
  const eldChargeCents = deterministicInt(6_500, 14_000, `${sourceReference}|eld`);
  const insuranceChargeCents = deterministicInt(28_000, 62_000, `${sourceReference}|insurance`);
  const iftaAdministrationChargeCents = deterministicInt(4_000, 12_000, `${sourceReference}|ifta`);
  const authorizedDeductionCents = deterministicInt(0, 99, `${sourceReference}|authorized-election`) < 45 ? deterministicInt(15_000, 85_000, `${sourceReference}|authorized-amount`) : 0;
  const calculation = calculateSettlement({
    grossLinehaulCents,
    accessorialPassThroughCents,
    contractorPercent: 80,
    revenueProducingWorkAcceptedCompleted: true,
    tractorPaymentCents: 0,
    trailerRentalCents,
    irpChargeCents,
    eldChargeCents,
    fuelAdministrationChargeCents: 0,
    insuranceChargeCents,
    iftaAdministrationChargeCents,
    supplementalInsuranceChargeCents: 0,
    authorizedDeductionCents,
    authorizedDeductionBasis: 'Synthetic performance fixture documented deduction authorization',
    authorizedDeductionProtectionClass: 'carrier_controlled_market_driven',
    insuranceBasis: 'Synthetic performance fixture contractor-elected insurance authorization',
    iftaAdministrationBasis: 'Synthetic performance fixture IFTA administration authorization',
    maintenanceReserveContributionCents: 0,
    tireReserveContributionCents: 0,
    adjustmentCreditCents: 0,
    adjustmentDebitCents: 0
  }, sourceReference);
  const expectedDeductionsCents = trailerRentalCents + irpChargeCents + eldChargeCents + insuranceChargeCents + iftaAdministrationChargeCents + authorizedDeductionCents;
  if (calculation.totalDeductionsCents !== expectedDeductionsCents) throw new Error(`synthetic performance settlement deduction allocation mismatch: ${sourceReference}`);
  const targetLinehaulCompensationCents = calculation.contractorCompensationCents - accessorialPassThroughCents;
  if (targetLinehaulCompensationCents !== percentOfCents(grossLinehaulCents, 80)) throw new Error(`synthetic performance settlement compensation control mismatch: ${sourceReference}`);
  const loadLinehaulCompensationCents = allocatePercentageCents(loads.map((load) => load.linehaulCents), 80, targetLinehaulCompensationCents);
  const settlementLines: PerformanceSettlementLineFixture[] = [];
  for (const line of calculation.lines) {
    if (line.lineType === 'linehaul_revenue') {
      for (const load of loads) {
        settlementLines.push({ lineType: line.lineType, description: `Synthetic flatbed linehaul for ${load.externalLoadReference}`, amountCents: load.linehaulCents, sourceReference: `${line.sourceReference}-L${load.loadSequence}`, freightExternalRecordId: load.externalRecordId });
      }
    } else if (line.lineType === 'accessorial_pass_through') {
      for (const load of loads.filter((candidate) => candidate.accessorialCents > 0)) {
        settlementLines.push({ lineType: line.lineType, description: `Synthetic documented accessorial pass-through for ${load.externalLoadReference}`, amountCents: load.accessorialCents, sourceReference: `${line.sourceReference}-L${load.loadSequence}`, freightExternalRecordId: load.externalRecordId });
      }
    } else if (line.lineType === 'contractor_compensation') {
      for (const [loadIndex, load] of loads.entries()) {
        settlementLines.push({
          lineType: line.lineType,
          description: `Synthetic per-load contractor compensation for ${load.externalLoadReference}`,
          amountCents: loadLinehaulCompensationCents[loadIndex]! + load.accessorialCents,
          contractualBasis: line.contractualBasis,
          sourceReference: `${line.sourceReference}-L${load.loadSequence}`,
          freightExternalRecordId: load.externalRecordId
        });
      }
    } else {
      settlementLines.push({
        lineType: line.lineType,
        description: line.description,
        amountCents: line.amountCents,
        contractualBasis: line.contractualBasis,
        deductionCategory: line.deductionCategory,
        sourceReference: line.sourceReference ?? `${sourceReference}:${line.lineType}`,
        waterfallTier: line.waterfallTier
      });
    }
  }
  return {
    contractorId,
    periodStart: period.start,
    periodEnd: period.end,
    grossLinehaulCents: calculation.grossLinehaulCents,
    accessorialPassThroughCents: calculation.accessorialPassThroughCents,
    contractorCompensationCents: calculation.contractorCompensationCents,
    totalDeductionsCents: calculation.totalDeductionsCents,
    netSettlementCents: calculation.netSettlementCents,
    protectedFloorApplies: calculation.protectedFloorApplies,
    protectedFloorCents: calculation.protectedFloorCents,
    cashBeforeRecoupmentCents: calculation.cashBeforeRecoupmentCents,
    protectedFloorRecoupmentCapCents: calculation.recoupmentCapCents,
    protectedFloorWaterfallProof: calculation.waterfallProof,
    sourceReference,
    freightRows: loads.map((load) => ({
      externalRecordId: load.externalRecordId,
      freightDate: load.freightDate,
      linehaulCents: load.linehaulCents,
      accessorialCents: load.accessorialCents,
      loadedMiles: load.loadedMiles,
      emptyMiles: load.emptyMiles,
      deliveryDocumentsSubmittedAt: load.deliveryDocumentsSubmittedAt
    })),
    settlementLines
  };
}

export async function assertNoPostedPerformanceFixtureStatementsWithReversedJournals(db: PoolClient, organizationId: string) {
  const corrupted = await db.query<{ id: string; source_reference: string }>(
    `select ss.id,ss.source_reference
       from settlement_statements ss
       join journal_entries je on je.organization_id=ss.organization_id and je.id=ss.journal_entry_id
      where ss.organization_id=$1
        and ss.synthetic=true
        and ss.source_type='synthetic_performance_fixture'
        and ss.status='posted'
        and je.status='reversed'
      order by ss.source_reference
      limit 1`,
    [organizationId]
  );
  if (corrupted.rows[0]) {
    throw new Error(`refusing to reseed posted performance fixture settlement linked to reversed journal: ${corrupted.rows[0].source_reference}`);
  }
}

export async function assertPerformanceFixtureJournalLinkageIntegrity(db: PoolClient, organizationId: string) {
  const statements = await db.query<{
    id: string; source_reference: string; status: string; journal_entry_id: string; journal_status: string | null; reversal_of_id: string | null; batch_source_type: string | null; batch_source_reference: string | null; batch_journal_count: string | null;
  }>(
    `select ss.id,ss.source_reference,ss.status,ss.journal_entry_id,je.status journal_status,je.reversal_of_id,pb.source_type batch_source_type,pb.source_reference batch_source_reference,
            (select count(*)::text from journal_entries batch_entries where batch_entries.organization_id=ss.organization_id and batch_entries.posting_batch_id=je.posting_batch_id) batch_journal_count
       from settlement_statements ss
       left join journal_entries je on je.organization_id=ss.organization_id and je.id=ss.journal_entry_id
       left join posting_batches pb on pb.organization_id=ss.organization_id and pb.id=je.posting_batch_id
      where ss.organization_id=$1
        and ss.synthetic=true
        and ss.source_type='synthetic_performance_fixture'
        and ss.status in ('posted','corrected')
        and ss.journal_entry_id is not null`,
    [organizationId]
  );
  for (const row of statements.rows) {
    const expectedBatchReference = `performance-settlement-${row.id}`;
    const batchLineageValid = row.batch_source_type === 'settlement' && row.batch_source_reference === expectedBatchReference && row.batch_journal_count === '1' && !row.reversal_of_id;
    const validPosted = row.status === 'posted' && row.journal_status === 'posted' && batchLineageValid;
    const validCorrected = row.status === 'corrected' && row.journal_status === 'reversed' && batchLineageValid;
    if (!validPosted && !validCorrected) {
      throw new Error(`refusing to reseed performance fixture settlement with inconsistent journal linkage: ${row.source_reference}`);
    }
  }
}

export async function assertCorrectedPerformanceFixtureReversalsExact(db: PoolClient, organizationId: string) {
  const corrected = await db.query<{ source_reference: string; journal_entry_id: string | null; journal_status: string | null; legal_entity_id: string | null; accounting_period_id: string | null }>(
    `select ss.source_reference,ss.journal_entry_id,je.status journal_status,je.legal_entity_id,je.accounting_period_id
       from settlement_statements ss
       left join journal_entries je on je.organization_id=ss.organization_id and je.id=ss.journal_entry_id
      where ss.organization_id=$1
        and ss.synthetic=true
        and ss.source_type='synthetic_performance_fixture'
        and ss.status='corrected'`,
    [organizationId]
  );
  for (const row of corrected.rows) {
    if (!row.journal_entry_id || row.journal_status !== 'reversed' || !row.legal_entity_id || !row.accounting_period_id) {
      throw new Error(`refusing to reseed corrected performance fixture settlement without exact posted reversal lineage: ${row.source_reference}`);
    }
    const validation = await db.query<{
      reversal_count: string; compared_lines: string; exact_inverse_lines: string; valid_batch: boolean; same_entity: boolean; same_period: boolean;
    }>(
      `with reversals as (
         select je.id,je.legal_entity_id,je.accounting_period_id,pb.status batch_status,pb.prepared_by,pb.approved_by
           from journal_entries je join posting_batches pb on pb.organization_id=je.organization_id and pb.id=je.posting_batch_id
          where je.organization_id=$1 and je.reversal_of_id=$2 and je.status='posted'
       ), original_lines as (
         select ledger_account_id,contractor_id,sum(debit_cents) debits,sum(credit_cents) credits
           from journal_lines where organization_id=$1 and journal_entry_id=$2 group by ledger_account_id,contractor_id
       ), reversal_lines as (
         select jl.ledger_account_id,jl.contractor_id,sum(jl.debit_cents) debits,sum(jl.credit_cents) credits
           from journal_lines jl join reversals r on r.id=jl.journal_entry_id
          where jl.organization_id=$1 group by jl.ledger_account_id,jl.contractor_id
       ), compared as (
         select original_lines.debits original_debits,original_lines.credits original_credits,reversal_lines.debits reversal_debits,reversal_lines.credits reversal_credits
           from original_lines
           full join reversal_lines
             on reversal_lines.ledger_account_id=original_lines.ledger_account_id
            and reversal_lines.contractor_id is not distinct from original_lines.contractor_id
       )
       select (select count(*)::text from reversals) reversal_count,
              (select count(*)::text from compared) compared_lines,
              (select count(*) filter (where original_debits=reversal_credits and original_credits=reversal_debits)::text from compared) exact_inverse_lines,
              (select count(*)=1 and bool_and(batch_status='posted' and prepared_by is not null and approved_by is not null and prepared_by<>approved_by) from reversals) valid_batch,
              (select count(*)=1 and bool_and(legal_entity_id=$3::uuid) from reversals) same_entity,
              (select count(*)=1 and bool_and(accounting_period_id=$4::uuid) from reversals) same_period`,
      [organizationId, row.journal_entry_id, row.legal_entity_id, row.accounting_period_id]
    );
    const check = validation.rows[0];
    if (!check || check.reversal_count !== '1' || check.compared_lines === '0' || check.compared_lines !== check.exact_inverse_lines || !check.valid_batch || !check.same_entity || !check.same_period) {
      throw new Error(`refusing to reseed corrected performance fixture settlement without exact posted reversal lineage: ${row.source_reference}`);
    }
  }
}

export async function refreshPerformanceSettlementFixtureStatement(db: PoolClient, organizationId: string, row: PerformanceSettlementFixtureDetail) {
  await db.query(
    `update settlement_statements ss
       set status='posted',gross_linehaul_cents=$4,accessorial_pass_through_cents=$5,contractor_compensation_cents=$6,total_deductions_cents=$7,net_settlement_cents=$8,source_linehaul_control_cents=$10,source_accessorial_control_cents=$11,delivery_documents_submitted_at=$12::date,
           protected_floor_applied=$13,protected_floor_cents=$14,cash_before_recoupment_cents=$15,protected_floor_recoupment_cap_cents=$16,protected_floor_waterfall_proof=$17::jsonb
       where ss.organization_id=$1 and ss.contractor_id=$2 and ss.period_start=$3::date and ss.source_type='synthetic_performance_fixture' and ss.source_reference=$9 and ss.synthetic=true
         and ss.status <> 'corrected'
         and not exists (
           select 1 from journal_entries je
            where je.organization_id=ss.organization_id
              and je.id=ss.journal_entry_id
              and je.status='reversed'
         )`,
    [organizationId, row.contractorId, row.periodStart, row.grossLinehaulCents, row.accessorialPassThroughCents, row.contractorCompensationCents, row.totalDeductionsCents, row.netSettlementCents, row.sourceReference, row.sourceLinehaulControlCents, row.sourceAccessorialControlCents, row.periodEnd, row.protectedFloorApplies, row.protectedFloorCents, row.cashBeforeRecoupmentCents, row.protectedFloorRecoupmentCapCents, JSON.stringify(row.protectedFloorWaterfallProof)]
  );
}

async function upsertPerformanceSettlementFixtureDetail(db: PoolClient, organizationId: string, rows: PerformanceSettlementFixtureDetail[]) {
  const sourceReferences = [...new Set(rows.map((row) => row.sourceReference))];
  if (!sourceReferences.length) return;
  const statements = await db.query<{
    id: string;
    contractor_id: string;
    source_reference: string;
    status: string;
  }>(
    `select id,contractor_id,source_reference,status
       from settlement_statements
      where organization_id=$1
        and source_type='synthetic_performance_fixture'
        and source_reference=any($2::text[])`,
    [organizationId, sourceReferences]
  );
  const statementByReference = new Map(statements.rows.map((statement) => [statement.source_reference, statement]));
  const freightInsertRows: unknown[][] = [];
  const freightUpdateRows: Array<Record<string, unknown>> = [];
  const detailRows: Array<{ detail: PerformanceSettlementFixtureDetail; statementId: string }> = [];

  for (const detail of rows) {
    const statement = statementByReference.get(detail.sourceReference);
    if (!statement) throw new Error(`performance fixture statement missing after insert: ${detail.sourceReference}`);
    if (statement.status === 'corrected' || statement.status === 'void') continue;
    detailRows.push({ detail, statementId: statement.id });
    for (const freight of detail.freightRows) {
      freightInsertRows.push([
        organizationId,
        detail.contractorId,
        null,
        statement.id,
        'synthetic_performance_fixture',
        freight.externalRecordId,
        'original',
        freight.freightDate,
        freight.linehaulCents,
        freight.accessorialCents,
        freight.loadedMiles,
        freight.emptyMiles,
        freight.deliveryDocumentsSubmittedAt,
        'settled',
        true
      ]);
      freightUpdateRows.push({
        external_record_id: freight.externalRecordId,
        settlement_statement_id: statement.id,
        freight_date: freight.freightDate,
        linehaul_cents: freight.linehaulCents,
        accessorial_cents: freight.accessorialCents,
        loaded_miles: freight.loadedMiles,
        empty_miles: freight.emptyMiles,
        delivery_documents_submitted_at: freight.deliveryDocumentsSubmittedAt
      });
    }
  }

  if (freightInsertRows.length) {
    await batchInsert(db, 'freight_transactions', ['organization_id','contractor_id','contract_instance_id','settlement_statement_id','provider','external_record_id','revision_identifier','freight_date','linehaul_cents','accessorial_cents','loaded_miles','empty_miles','delivery_documents_submitted_at','status','synthetic'], freightInsertRows, 200);
    await db.query(
      `update freight_transactions f
          set settlement_statement_id=v.settlement_statement_id,
              freight_date=v.freight_date,
              linehaul_cents=v.linehaul_cents,
              accessorial_cents=v.accessorial_cents,
              loaded_miles=v.loaded_miles,
              empty_miles=v.empty_miles,
              delivery_documents_submitted_at=v.delivery_documents_submitted_at,
              status='settled'
         from jsonb_to_recordset($1::jsonb) as v(
           external_record_id text,
           settlement_statement_id uuid,
           freight_date date,
           linehaul_cents bigint,
           accessorial_cents bigint,
           loaded_miles numeric,
           empty_miles numeric,
           delivery_documents_submitted_at date
         )
        where f.organization_id=$2
          and f.external_record_id=v.external_record_id`,
      [JSON.stringify(freightUpdateRows), organizationId]
    );
  }

  const freightReferences = [...new Set(rows.flatMap((row) => row.freightRows.map((freight) => freight.externalRecordId)))];
  const freightIdByReference = new Map<string, string>();
  if (freightReferences.length) {
    const freightIds = await db.query<{ id: string; external_record_id: string }>(
      `select id,external_record_id
         from freight_transactions
        where organization_id=$1
          and external_record_id=any($2::text[])`,
      [organizationId, freightReferences]
    );
    for (const freight of freightIds.rows) freightIdByReference.set(freight.external_record_id, freight.id);
  }

  const lineInsertRows: unknown[][] = [];
  const lineUpdateRows: Array<Record<string, unknown>> = [];
  for (const { detail, statementId } of detailRows) {
    for (const line of detail.settlementLines) {
      const freightTransactionId = line.freightExternalRecordId ? freightIdByReference.get(line.freightExternalRecordId) : null;
      if (line.freightExternalRecordId && !freightTransactionId) throw new Error(`performance fixture freight row missing for settlement line ${line.sourceReference}`);
      lineInsertRows.push([
        organizationId,
        statementId,
        line.lineType,
        line.description,
        line.amountCents,
        line.sourceReference,
        line.contractualBasis ?? null,
        line.deductionCategory ?? null,
        freightTransactionId,
        line.waterfallTier ?? null
      ]);
      lineUpdateRows.push({
        line_type: line.lineType,
        source_reference: line.sourceReference,
        description: line.description,
        amount_cents: line.amountCents,
        contractual_basis: line.contractualBasis ?? null,
        deduction_category: line.deductionCategory ?? null,
        freight_transaction_id: freightTransactionId,
        waterfall_tier: line.waterfallTier ?? null
      });
    }
  }

  if (lineInsertRows.length) {
    await batchInsert(db, 'settlement_lines', ['organization_id','settlement_statement_id','line_type','description','amount_cents','source_reference','contractual_basis','deduction_category','freight_transaction_id','waterfall_tier'], lineInsertRows, 200);
    await db.query(
      `update settlement_lines sl
          set description=v.description,
              amount_cents=v.amount_cents,
              contractual_basis=v.contractual_basis,
              deduction_category=v.deduction_category,
              freight_transaction_id=v.freight_transaction_id,
              waterfall_tier=v.waterfall_tier
         from jsonb_to_recordset($1::jsonb) as v(
           line_type text,
           source_reference text,
           description text,
           amount_cents bigint,
           contractual_basis text,
           deduction_category text,
           freight_transaction_id uuid,
           waterfall_tier text
         )
        where sl.organization_id=$2
          and sl.line_type=v.line_type
          and sl.source_reference=v.source_reference`,
      [JSON.stringify(lineUpdateRows), organizationId]
    );
  }
}

export async function reseedPerformanceSettlementFixtures(db: PoolClient, organizationId: string, ownerId: string, rows: PerformanceSettlementFixtureRefresh[]) {
  await assertNoPostedPerformanceFixtureStatementsWithReversedJournals(db, organizationId);
  await assertPerformanceFixtureJournalLinkageIntegrity(db, organizationId);
  await assertCorrectedPerformanceFixtureReversalsExact(db, organizationId);
  await db.query(
    `update settlement_statements set status='void'
     where organization_id=$1 and synthetic=true and source_type='synthetic_performance_fixture' and source_reference like 'SYN-P10-SETTLEMENT-CORRECTED-%' and status='posted'`
  , [organizationId]);
  const detailRows = rows.map(performanceSettlementFixtureDetail);
  await batchInsert(db, 'settlement_statements', ['organization_id','contractor_id','contract_instance_id','period_start','period_end','status','gross_linehaul_cents','accessorial_pass_through_cents','contractor_compensation_cents','total_deductions_cents','net_settlement_cents','source_type','source_reference','source_linehaul_control_cents','source_accessorial_control_cents','delivery_documents_submitted_at','protected_floor_applied','protected_floor_cents','cash_before_recoupment_cents','protected_floor_recoupment_cap_cents','protected_floor_waterfall_proof','synthetic'],
    detailRows.map((row) => [organizationId,row.contractorId,null,row.periodStart,row.periodEnd, 'posted',row.grossLinehaulCents,row.accessorialPassThroughCents,row.contractorCompensationCents,row.totalDeductionsCents,row.netSettlementCents,'synthetic_performance_fixture',row.sourceReference,row.sourceLinehaulControlCents,row.sourceAccessorialControlCents,row.periodEnd,row.protectedFloorApplies,row.protectedFloorCents,row.cashBeforeRecoupmentCents,row.protectedFloorRecoupmentCapCents,JSON.stringify(row.protectedFloorWaterfallProof),true]), 200);
  for (const row of detailRows) {
    await refreshPerformanceSettlementFixtureStatement(db, organizationId, row);
  }
  await upsertPerformanceSettlementFixtureDetail(db, organizationId, detailRows);
  return postPerformanceSettlementJournals(db, organizationId, ownerId);
}

async function postPerformanceSettlementJournals(db: PoolClient, organizationId: string, ownerId: string) {
  const legalEntity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
  if (!legalEntity.rows[0]) return 0;
  const legalEntityId = legalEntity.rows[0].id;
  await db.query(
    `update posting_batches
        set synthetic_actor_assignment=true,
            synthetic_actor_assignment_reason=coalesce(synthetic_actor_assignment_reason,$3)
      where organization_id=$1
        and legal_entity_id=$2
        and source_type='settlement'
        and source_reference like 'performance-settlement-%'
        and synthetic=true`,
    [organizationId, legalEntityId, performanceSettlementSyntheticActorAssignmentReason]
  );
  await db.query(
    `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status)
     values($1,$2,date '2025-12-01',date '2025-12-31','open') on conflict do nothing`,
    [organizationId, legalEntityId]
  );
  const actors = await db.query<{ email: string; id: string }>(
    `select email,id from users where email in ('synthetic.controller@example.invalid','synthetic.accounting@example.invalid','synthetic.accounting.preparer@example.invalid')`,
    []
  );
  // Enumeration-coherent actors per AP-W2 D2 (CTO evidence-note-pr199-seed-actor-incoherence):
  // preparer = accounting persona distinct from poster (ledger.prepare AC), approver =
  // financial_controller (ledger.approve FC), poster = accounting (ledger.post AC).
  const controllerId = actors.rows.find((row) => row.email === 'synthetic.controller@example.invalid')?.id;
  const posterId = actors.rows.find((row) => row.email === 'synthetic.accounting@example.invalid')?.id;
  const preparerId = actors.rows.find((row) => row.email === 'synthetic.accounting.preparer@example.invalid')?.id;
  if (!controllerId || !posterId || !preparerId) throw new Error('synthetic performance settlement journal actors missing');
  if (new Set([preparerId, posterId, controllerId]).size !== 3) throw new Error('synthetic performance settlement journal actors must be distinct');

  const accountIds = new Map<string, string>();
  for (const code of ['1100', '2000', '2200', '5000']) {
    const account = await db.query<{ id: string }>(
      `select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id
        where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`,
      [organizationId, legalEntityId, code]
    );
    if (!account.rows[0]) throw new Error(`synthetic performance settlement ledger account ${code} missing`);
    accountIds.set(code, account.rows[0].id);
  }

  const statements = await db.query<{
    id: string;
    contractor_id: string;
    period_end: string;
    contractor_compensation_cents: string;
    total_deductions_cents: string;
    net_settlement_cents: string;
    source_reference: string;
  }>(
    `select id,contractor_id,period_end::text,contractor_compensation_cents::text,total_deductions_cents::text,net_settlement_cents::text,source_reference
       from settlement_statements
      where organization_id=$1 and source_type='synthetic_performance_fixture' and status='posted' and journal_entry_id is null
      order by period_end,source_reference`,
    [organizationId]
  );

  for (const periodEnd of [...new Set(statements.rows.map((statement) => statement.period_end.slice(0, 10)))]) {
    const [year, month] = periodEnd.split('-').map(Number);
    if (!year || !month) throw new Error(`invalid synthetic performance fixture settlement period end ${periodEnd}`);
    const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
    const monthEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
    await db.query(
      `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status)
       values($1,$2,$3::date,$4::date,'open') on conflict do nothing`,
      [organizationId, legalEntityId, monthStart, monthEnd]
    );
  }

  let linked = 0;
  for (const statement of statements.rows) {
    const batchSourceReference = `performance-settlement-${statement.id}`;
    const existingBatch = await db.query<{ batch_id: string; batch_status: string; journal_entry_id: string | null; journal_status: string | null; reversal_of_id: string | null }>(
      `select pb.id batch_id,pb.status batch_status,je.id journal_entry_id,je.status journal_status,je.reversal_of_id
         from posting_batches pb
         left join journal_entries je on je.organization_id=pb.organization_id and je.posting_batch_id=pb.id
        where pb.organization_id=$1 and pb.legal_entity_id=$2 and pb.source_type='settlement' and pb.source_reference=$3
        order by je.created_at,je.id`,
      [organizationId, legalEntityId, batchSourceReference]
    );
    const batchRows = existingBatch.rows;
    const existingJournals = batchRows.filter((row) => row.journal_entry_id);
    let journalEntryId: string | null = null;
    if (existingJournals.length > 0) {
      const originalPostedJournals = existingJournals.filter((row) => row.journal_status === 'posted' && !row.reversal_of_id);
      const hasReversalLineage = existingJournals.some((row) => row.journal_status === 'reversed' || row.reversal_of_id);
      if (hasReversalLineage || existingJournals.length !== 1 || originalPostedJournals.length !== 1 || batchRows[0]?.batch_status !== 'posted') {
        throw new Error(`refusing to repost or reuse reversal-linked performance settlement batch ${batchSourceReference}`);
      }
      journalEntryId = originalPostedJournals[0]!.journal_entry_id;
    }
    if (!journalEntryId) {
      if (batchRows[0] && !['prepared', 'approved'].includes(batchRows[0].batch_status)) {
        throw new Error(`refusing to reuse inconsistent performance settlement batch ${batchSourceReference} with status ${batchRows[0].batch_status}`);
      }
      const batchId = batchRows[0]?.batch_id ?? (await db.query<{ id: string }>(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic,synthetic_actor_assignment,synthetic_actor_assignment_reason)
         values($1,$2,'settlement',$3,'approved',$4,$5,true,true,$6) returning id`,
        [organizationId, legalEntityId, batchSourceReference, preparerId, controllerId, performanceSettlementSyntheticActorAssignmentReason]
      )).rows[0]!.id;
      const period = await db.query<{ id: string }>(
        `select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3::date and period_end>=$3::date and status='open' limit 1`,
        [organizationId, legalEntityId, statement.period_end]
      );
      if (!period.rows[0]) throw new Error(`missing open accounting period for synthetic performance settlement ${statement.source_reference}`);
      const compensationCents = Number(statement.contractor_compensation_cents);
      const deductionsCents = Number(statement.total_deductions_cents);
      const netSettlementCents = Number(statement.net_settlement_cents);
      const lineSpecs = [
        { accountCode: '5000', debitCents: compensationCents, creditCents: 0, memo: 'Synthetic performance fixture contractor compensation expense' },
        { accountCode: '2000', debitCents: 0, creditCents: Math.max(0, netSettlementCents), memo: 'Synthetic performance fixture net settlement payable' },
        { accountCode: '1100', debitCents: Math.max(0, -netSettlementCents), creditCents: 0, memo: 'Synthetic performance fixture negative settlement receivable' },
        { accountCode: '2200', debitCents: 0, creditCents: deductionsCents, memo: 'Synthetic performance fixture deductions clearing' }
      ].filter((line) => line.debitCents > 0 || line.creditCents > 0);
      const journalLines = lineSpecs.map((line) => ({
        ledger_account_id: accountIds.get(line.accountCode),
        contractor_id: statement.contractor_id,
        debit_cents: line.debitCents,
        credit_cents: line.creditCents,
        memo: line.memo
      }));
      journalEntryId = (await db.query<{ post_journal_entry: string }>(
        `select post_journal_entry($1,$2,$3,$4,$5::date,$6,$7::jsonb,$8,null) as post_journal_entry`,
        [organizationId, legalEntityId, batchId, period.rows[0].id, statement.period_end, `Synthetic performance fixture settlement ${statement.source_reference}`, JSON.stringify(journalLines), posterId]
      )).rows[0]!.post_journal_entry;
    }
    const linkedStatement = await db.query<{ id: string }>(
      `update settlement_statements
          set journal_entry_id=$3,posted_by=coalesce(posted_by,$4),posted_at=coalesce(posted_at,now())
        where organization_id=$1
          and id=$2
          and status='posted'
          and source_type='synthetic_performance_fixture'
          and journal_entry_id is null
        returning id`,
      [organizationId, statement.id, journalEntryId, posterId]
    );
    if (!linkedStatement.rows[0]) throw new Error(`refusing to overwrite journal linkage for performance settlement ${statement.source_reference}`);
    linked += 1;
  }
  return linked;
}

export async function seedPerformanceFleet(db: PoolClient, organizationId: string, ownerId: string) {
  const scale = performanceFixtureScale();
  const policy = await db.query<{ id: string }>(
    `insert into performance_scorecard_policies(organization_id,code,name,population_type,status)
     values($1,'SYNTHETIC_CONTRACTOR_PERFORMANCE','Synthetic contractor performance scorecard','independent_contractor','approved_for_synthetic_modeling')
     on conflict(organization_id,code) do update set name=excluded.name,status='approved_for_synthetic_modeling' returning id`,
    [organizationId]
  );
  const policyId = policy.rows[0]!.id;
  const config = {
    categoryWeights: { safety: 35, compliance: 15, reliability: 15, equipment: 10, productivity: 15, financial: 5, conduct: 5 },
    metrics: defaultPerformanceMetricDefinitions
  };
  let version = await db.query<{ id: string }>(`select id from performance_scorecard_policy_versions where organization_id=$1 and policy_id=$2 and version_number=1`, [organizationId, policyId]);
  if (!version.rows[0]) {
    version = await db.query<{ id: string }>(
      `insert into performance_scorecard_policy_versions(
         organization_id,policy_id,version_number,status,effective_from,category_weights,safety_ceilings,exposure_requirements,recency_weights,data_quality_rules,prohibited_use_rules,config_hash,management_approved_by,management_approved_at,immutable,created_by
       ) values($1,$2,1,'approved_for_synthetic_modeling',date '2025-12-01',$3::jsonb,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9,$10,now(),true,$10) returning id`,
      [
        organizationId,
        policyId,
        JSON.stringify(config.categoryWeights),
        JSON.stringify({ none: 100, serious: 79, major: 59, critical: 39 }),
        JSON.stringify({ minimumElapsedDays: 21, standardCoveragePercent: 85, provisionalCoveragePercent: 70, applicableSubjectTypes: ['driver','contractor'], applicableDriverTypes: ['company_driver','owner_operator','lease_purchase_contractor','contractor_owned_tractor','additional_contractor_driver','team_driver'] }),
        JSON.stringify({ lookbackDays: 90, days0To30: 1, days31To60: 0.75, days61To90: 0.5, days91Plus: 0.25 }),
        JSON.stringify({ missingData: 'provisional_or_insufficient', noPerfectScoreForOutages: true, outageExposureHandling: 'exclude_unverified_numerator_and_denominator', duplicateEventHandling: 'merge_canonical_before_scoring', protectedEventHandling: 'exclude_from_score' }),
        JSON.stringify({ pspOngoingScoring: 'prohibited', automaticAdverseAction: 'prohibited', revenueCannotOffsetSafety: true }),
        sha256(config),
        ownerId
      ]
    );
  }
  const policyVersionId = version.rows[0]!.id;
  await db.query(`update performance_scorecard_policies set current_version_id=$1 where id=$2`, [policyVersionId, policyId]);
  await batchInsert(db, 'performance_metric_definitions',
    ['organization_id','policy_version_id','category_code','metric_code','display_name','max_points','direction','exposure_type','standard_exposure_unit','target_rate','zero_threshold','minimum_exposure','severity_weight_map','enabled','display_order'],
    defaultPerformanceMetricDefinitions.map((definition, index) => [
      organizationId, policyVersionId, definition.category, definition.code, definition.displayName, definition.maxPoints, definition.direction, definition.exposureType,
      definition.standardExposureUnit, definition.targetRate, definition.zeroThreshold, definition.minimumExposure,
      JSON.stringify({ minor: 1, moderate: 3, serious: 6, critical: 10 }), true, index + 1
    ])
  );

  const contractorIds: string[] = [];
  for (let index = 1; index <= scale.contractorCount; index += 1) {
    const tenureStart = index % 3 === 0 ? '2023-06-01T12:00:00Z' : index % 3 === 1 ? '2025-06-01T12:00:00Z' : '2026-06-01T12:00:00Z';
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,status,activated_at,synthetic)
       values($1,$2,$3,'active',$4,true)
       on conflict(organization_id,legal_name) do update set email=excluded.email,status='active',activated_at=excluded.activated_at returning id`,
      [organizationId, `Synthetic Performance Contractor ${String(index).padStart(2, '0')} LLC`, `synthetic.performance.contractor${index}@example.invalid`, tenureStart]
    );
    contractorIds.push(contractor.rows[0]!.id);
    for (const unitType of ['tractor', 'trailer'] as const) {
      const prefix = unitType === 'tractor' ? 'TR-P10' : 'TL-P10';
      const unit = await db.query<{ id: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,$2,$3,$4,2022,'Synthetic Performance','Flatbed Fleet','assigned',true)
         on conflict(organization_id,unit_number) do update set status='assigned' returning id`,
        [organizationId, unitType, `${prefix}-${String(index).padStart(2, '0')}`, `SYNP10${unitType === 'tractor' ? 'TR' : 'TL'}${String(index).padStart(8, '0')}`]
      );
      await db.query(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assigned_at,assignment_reason)
         select $1,$2,$3,'active',timestamptz '2025-12-01 00:00:00+00','synthetic performance fleet assignment'
         where not exists(select 1 from equipment_assignments where organization_id=$1 and equipment_unit_id=$2 and contractor_id=$3 and status='active')`,
        [organizationId, unit.rows[0]!.id, contractor.rows[0]!.id]
      );
    }
  }

  const driverRows: Array<{ contractorIndex: number; driverId: string; sequence: number; driverType: string }> = [];
  for (let index = 1; index <= scale.contractorCount; index += 1) {
    const driverCount = index === 18 || index === 30 ? 3 : 1;
    for (let sequence = 1; sequence <= driverCount; sequence += 1) {
      const driverType = index === 19 ? 'company_driver' : driverCount > 1 ? (sequence === 1 ? 'owner_operator' : 'additional_contractor_driver') : index === 20 ? 'lease_purchase_contractor' : index % 2 === 0 ? 'owner_operator' : 'lease_purchase_contractor';
      const driver = await db.query<{ id: string }>(
        `insert into performance_drivers(organization_id,contractor_id,driver_type,display_name,status,synthetic)
         values($1,$2,$3,$4,'active',true)
         on conflict(organization_id,contractor_id,display_name) do update set driver_type=excluded.driver_type,status='active' returning id`,
        [organizationId, contractorIds[index - 1], driverType, `Synthetic Performance Driver ${String(index).padStart(2, '0')}-${sequence}`]
      );
      const driverId = driver.rows[0]!.id;
      driverRows.push({ contractorIndex: index, driverId, sequence, driverType });
      await db.query(
        `insert into performance_driver_contractor_assignments(organization_id,driver_id,contractor_id,assignment_role,effective_from)
         values($1,$2,$3,$4,date '2025-12-01') on conflict do nothing`,
        [organizationId, driverId, contractorIds[index - 1], sequence === 1 ? 'owner_driver' : 'additional_driver']
      );
    }
  }

  const observationRows: unknown[][] = [];
  const exposureRows: unknown[][] = [];
  const inspectionRows: unknown[][] = [];
  const violationRows: unknown[][] = [];
  const obligationRows: unknown[][] = [];
  const loadRows: unknown[][] = [];
  const canonicalRows: unknown[][] = [];
  const telematicsRows: unknown[][] = [];
  const availabilityRows: unknown[][] = [];
  const complianceRecordRows: unknown[][] = [];
  const complaintRows: unknown[][] = [];
  const settlementRows: PerformanceSettlementFixtureRefresh[] = [];

  const pushObservation = (
    subjectType: 'driver' | 'contractor',
    contractorId: string,
    driverId: string | null,
    metricCode: string,
    period: { start: string; end: string },
    numerator: number | null,
    denominator: number | null,
    confidence = 'complete',
    applicable = true,
    derivationMethod: string,
    exclusionReason: string | null = null,
    sourceReferences: unknown[] | null = null
  ) => {
    const derivationHash = sha256({ subjectType, contractorId, driverId, metricCode, period, numerator, denominator, confidence, applicable, derivationMethod });
    observationRows.push([
      organizationId, contractorId, driverId, subjectType, metricCode, 'calendar_month', period.start, period.end,
      numerator, denominator, confidence, applicable, exclusionReason,
      JSON.stringify(sourceReferences ?? [{ source: 'synthetic_performance_fixture', method: derivationMethod }]), derivationMethod, derivationHash, true
    ]);
  };

  for (const contractorIndexNumber of Array.from({ length: scale.contractorCount }, (_, idx) => idx + 1)) {
    const contractorId = contractorIds[contractorIndexNumber - 1]!;
    const drivers = driverRows.filter((row) => row.contractorIndex === contractorIndexNumber);
    for (let monthIndex = 0; monthIndex < scale.monthCount; monthIndex += 1) {
      const period = monthPeriod(monthIndex);
      const profile = scenarioProfile(contractorIndexNumber, monthIndex, scale.monthCount);
      const inactiveNew = profile.insufficient && monthIndex < 10;
      const monitoredMiles = inactiveNew ? 0 : profile.insufficient ? 300 : 8200 + (contractorIndexNumber % 5) * 350 + (monthIndex % 3) * 120;
      const drivingHours = inactiveNew ? 0 : Math.round(monitoredMiles / 38);
      const activeWeeks = inactiveNew ? 0 : contractorIndexNumber === 5 && monthIndex === 7 ? 2.2 : 4.2;
      const completedLoads = inactiveNew ? 0 : profile.insufficient ? 3 : Math.max(5, Math.round((10 + (contractorIndexNumber % 4)) * activeWeeks / 4.2));
      const equipmentDays = inactiveNew ? 0 : 28 + (monthIndex % 3);
      const paymentObligations = inactiveNew ? 0 : 4;
      const missingTelematics = Boolean(profile.telematicsOutage);
      const verifiedMaterialBreachCount = contractorIndexNumber === 21 && [2,7].includes(monthIndex) ? 1 : 0;
      const verifiedDishonestyCount = contractorIndexNumber === 22 && [3,8].includes(monthIndex) ? 1 : 0;

      const valuesFor = (subjectType: 'driver' | 'contractor', driverId: string | null, driverSequence = 1) => {
        const driverVariation = driverSequence === 1 ? 0 : driverSequence === 2 ? 0.4 : -0.2;
        const suffix = `${subjectType}-${driverId ?? contractorId}`;
        const applicableBusinessMetrics = !(subjectType === 'driver' && profile.companyDriver);
        const variedPercentageRate = (baseRate: number, metricCode: string, amplitude: number) => {
          const noise = (deterministicUnitInterval(`metric-rate|${contractorIndexNumber}|${period.label}|${subjectType}|${driverSequence}|${metricCode}`) - 0.5) * 2 * amplitude;
          return clamp(0, 100, baseRate + noise);
        };
        const metricValues: Record<string, { numerator: number | null; denominator: number | null; confidence?: string; applicable?: boolean; exclusion?: string | null }> = {
          roadside_violations_weighted: { numerator: (profile.roadsideRate + driverVariation) * monitoredMiles / 1000, denominator: monitoredMiles },
          preventable_accidents_weighted: { numerator: profile.accidentRate * monitoredMiles / 1000, denominator: monitoredMiles },
          speeding_events_weighted: { numerator: Math.max(0, profile.speedingRate + driverVariation) * monitoredMiles / 1000, denominator: monitoredMiles },
          hos_unsafe_operation_weighted: { numerator: profile.hosRate * drivingHours / 100, denominator: drivingHours },
          telematics_behavior_weighted: { numerator: Math.max(0, profile.telematicsRate + driverVariation) * monitoredMiles / 1000, denominator: monitoredMiles, confidence: missingTelematics ? 'missing_source_data' : 'complete', exclusion: missingTelematics ? 'synthetic GPS provider outage; no penalty inferred' : null },
          inspection_compliance_rate: { numerator: profile.inspectionRate * 8 / 100, denominator: inactiveNew ? 0 : 8 },
          cargo_securement_compliance_rate: { numerator: variedPercentageRate(profile.cargoRate, 'cargo_securement_compliance_rate', 2.5) * 16 / 100, denominator: inactiveNew ? 0 : 16 },
          logs_document_completion_rate: { numerator: variedPercentageRate(profile.logsRate, 'logs_document_completion_rate', 2.5) * 40 / 100, denominator: inactiveNew ? 0 : 40 },
          qualification_training_completion_rate: { numerator: variedPercentageRate(profile.qualificationRate, 'qualification_training_completion_rate', 4) * 2 / 100, denominator: inactiveNew ? 0 : 2 },
          on_time_pickup_delivery_rate: { numerator: profile.onTimeRate * completedLoads / 100, denominator: completedLoads },
          accepted_commitment_fulfillment_rate: { numerator: variedPercentageRate(profile.fulfillmentRate, 'accepted_commitment_fulfillment_rate', 2.5) * completedLoads / 100, denominator: completedLoads },
          substantiated_complaints_weighted: { numerator: profile.complaintsRate * completedLoads / 100, denominator: completedLoads },
          trailer_damage_weighted: { numerator: profile.trailerDamageRate * equipmentDays / 1000, denominator: equipmentDays },
          tractor_damage_weighted: { numerator: profile.tractorDamageRate * equipmentDays / 1000, denominator: equipmentDays },
          maintenance_defect_reporting_rate: { numerator: variedPercentageRate(profile.defectReportRate, 'maintenance_defect_reporting_rate', 6) * 2 / 100, denominator: inactiveNew ? 0 : 2 },
          weekly_gross_revenue_attainment: { numerator: profile.revenueAttainment * activeWeeks / 100, denominator: activeWeeks, applicable: applicableBusinessMetrics },
          loaded_rpm_attainment: { numerator: profile.rpmAttainment * activeWeeks / 100, denominator: activeWeeks, applicable: applicableBusinessMetrics },
          controllable_deadhead_rate: { numerator: profile.deadheadRate * monitoredMiles / 100, denominator: monitoredMiles, applicable: applicableBusinessMetrics },
          payment_timeliness_rate: { numerator: profile.paymentTimeliness * paymentObligations / 100, denominator: paymentObligations, applicable: applicableBusinessMetrics },
          material_overdue_balance_rate: { numerator: profile.overdueRate * paymentObligations / 100, denominator: paymentObligations, applicable: applicableBusinessMetrics },
          material_contract_breach_weighted: { numerator: subjectType === 'contractor' ? verifiedMaterialBreachCount : 0, denominator: completedLoads },
          dishonesty_unauthorized_conduct_weighted: { numerator: subjectType === 'contractor' ? verifiedDishonestyCount : 0, denominator: completedLoads }
        };
        for (const code of metricCodes) {
          const value = metricValues[code];
          if (!value) continue;
          const notApplicable = value.applicable === false || inactiveNew;
          const objectiveConductKey = code === 'material_contract_breach_weighted' && subjectType === 'contractor' && verifiedMaterialBreachCount > 0
            ? `SYN-P10-CONDUCT-BREACH-${contractorIndexNumber}-${period.label}`
            : code === 'dishonesty_unauthorized_conduct_weighted' && subjectType === 'contractor' && verifiedDishonestyCount > 0
              ? `SYN-P10-CONDUCT-DISHONESTY-${contractorIndexNumber}-${period.label}`
              : null;
          const sourceReferences = objectiveConductKey ? [{ source: 'performance_canonical_events', canonicalKey: objectiveConductKey, method: 'verified_objective_incident_count' }] : null;
          pushObservation(subjectType, contractorId, driverId, code, period, value.numerator, value.denominator, notApplicable ? 'not_applicable' : value.confidence ?? 'complete', !notApplicable, `synthetic_fixture_${suffix}`, notApplicable ? 'not active/applicable in this synthetic period' : value.exclusion ?? null, sourceReferences);
        }
      };

      valuesFor('contractor', null);
      for (const driver of drivers) valuesFor('driver', driver.driverId, driver.sequence);

      for (const exposureType of ['monitored_miles','driving_hours','completed_loads','payment_obligations'] as const) {
        const value = exposureType === 'monitored_miles' ? monitoredMiles : exposureType === 'driving_hours' ? drivingHours : exposureType === 'completed_loads' ? completedLoads : paymentObligations;
        exposureRows.push([organizationId, contractorId, null, period.start, period.end, exposureType, value, value, 'synthetic_performance_fixture', inactiveNew ? 'not_applicable' : missingTelematics && exposureType === 'monitored_miles' ? 'missing_source_data' : 'complete', missingTelematics && exposureType === 'monitored_miles' ? 'synthetic telematics outage' : null, true]);
      }

      if (!inactiveNew) {
        const inspectionNumber = `SYN-P10-INSP-${String(contractorIndexNumber).padStart(2, '0')}-${period.label}`;
        inspectionRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, null, null, inspectionNumber, period.end, 'Level II', 'IL', 'synthetic jurisdiction', false, false, contractorIndexNumber !== 2 && contractorIndexNumber !== 16, null, `Synthetic monthly inspection evidence ${period.label}`, true]);
        if (contractorIndexNumber === 2 || contractorIndexNumber === 16 || monthIndex % 4 === 0) {
          violationRows.push([organizationId, contractorId, inspectionNumber, `SYN-VIO-${inspectionNumber}`, '392.2SYN', '49 CFR synthetic speeding violation', 'synthetic moving violation', 'unsafe_driving', null, null, contractorIndexNumber === 2 || contractorIndexNumber === 16 ? 'serious' : 'minor', contractorIndexNumber === 2 || contractorIndexNumber === 16 ? 6 : 1, contractorIndexNumber === 9 ? 'filed' : 'not_filed', null, null, true]);
        }
      }

      for (let obligation = 1; obligation <= 4; obligation += 1) {
        const dueDay = obligation * 7;
        const status = inactiveNew ? 'not_contractually_due' : contractorIndexNumber === 12 && obligation === 4 ? 'deferred_approved' : contractorIndexNumber === 13 && obligation >= 3 ? 'overdue' : contractorIndexNumber === 14 && obligation === 2 ? 'carrier_error' : 'paid_on_time';
        obligationRows.push([organizationId, contractorId, null, null, 'equipment_installment', `${period.start.slice(0, 8)}${String(dueDay).padStart(2, '0')}`, 65000, status === 'paid_on_time' ? 65000 : 0, status === 'paid_on_time' ? `${period.start}T12:00:00Z` : null, 0, status, status === 'deferred_approved' ? 'approved synthetic deferral excluded' : status === 'carrier_error' ? 'incorrect settlement deduction excluded' : null, status !== 'carrier_error', status !== 'deferred_approved' && status !== 'carrier_error' && status !== 'not_contractually_due', true]);
      }

      const loadFixtures = inactiveNew ? [] : buildPerformanceLoadFixtures(contractorIndexNumber, period, profile, completedLoads);
      if (!inactiveNew && !profile.companyDriver && loadFixtures.length) {
        settlementRows.push(buildPerformanceSettlementFixture(contractorId, period, contractorIndexNumber, loadFixtures));
      }

      const pushLoadOffer = (load: PerformanceLoadFixture, externalLoadReference: string, responseStatus: string, outcomeStatus: string, responsibilityType: string, protectedReason: string | null = null) => {
        loadRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, null, externalLoadReference, load.offeredAt, load.responseAt, load.offerExpiresAt, load.linehaulCents, load.loadedMiles, load.emptyMiles, load.commodity, load.pickupWindowStart, load.pickupWindowEnd, load.deliveryWindowStart, load.deliveryWindowEnd, load.equipmentRequirements, load.tarpingRequired, load.permitsRequired, responseStatus, outcomeStatus, responsibilityType, null, protectedReason, true]);
      };
      for (const load of loadFixtures) {
        pushLoadOffer(load, load.externalLoadReference, 'accepted', 'completed', 'contractor');
      }
      if (!inactiveNew && contractorIndexNumber === 6) {
        const declinedLoad = buildPerformanceLoadFixtures(contractorIndexNumber, period, profile, 1, completedLoads + 1)[0];
        if (declinedLoad) pushLoadOffer(declinedLoad, declinedLoad.externalLoadReference, 'declined', 'pending', 'not_applicable');
      }
      if (!inactiveNew && contractorIndexNumber === 7) {
        const safetyRefusalLoad = buildPerformanceLoadFixtures(contractorIndexNumber, period, profile, 1, completedLoads + 1)[0];
        if (safetyRefusalLoad) pushLoadOffer(safetyRefusalLoad, safetyRefusalLoad.externalLoadReference, 'safety_refusal', 'excluded', 'not_applicable', 'accepting would violate synthetic HOS/cargo securement constraint');
      }

      if (contractorIndexNumber === 5 && monthIndex === 7) {
        for (let day = 1; day <= 14; day += 1) {
          availabilityRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, `${period.start.slice(0, 8)}${String(day).padStart(2, '0')}`, 'planned_home_time', null, 'excluded_protected', 'two weeks voluntarily declared planned home time; no accepted commitment breach', true]);
        }
      }
      if (contractorIndexNumber === 8 && monthIndex === 5) {
        for (let day = 3; day <= 8; day += 1) {
          availabilityRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, `${period.start.slice(0, 8)}${String(day).padStart(2, '0')}`, 'carrier_delay', null, 'excluded_not_attributable', 'carrier-caused downtime; exposure adjusted', true]);
        }
      }

      if (contractorIndexNumber === 2 && monthIndex >= 8) {
        canonicalRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, null, `SYN-P10-MAJOR-${contractorIndexNumber}-${period.label}`, 'preventable_accident', 'safety', `${period.start}T14:00:00Z`, null, null, 'critical', 10, 'verified_attributable', 100, 'driver', 'preventable', 'major', true, 'PERF_MAJOR_PREVENTABLE', 'Synthetic major preventable safety incident activating score ceiling', JSON.stringify({ regressionScenario: 'high_revenue_safety_ceiling' }), true]);
      }
      if (contractorIndexNumber === 7 && monthIndex === 4) {
        canonicalRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, null, `SYN-P10-PROTECTED-${contractorIndexNumber}-${period.label}`, 'unsafe_load_refusal', 'protected', `${period.start}T09:00:00Z`, null, null, 'minor', 1, 'protected_or_excluded', 0, 'not_applicable', 'not_applicable', 'none', false, 'PROTECTED_SAFETY_REFUSAL', 'Synthetic protected unsafe-load refusal; no adverse scoring', '{}', true]);
      }
      if (contractorIndexNumber === 21 && [2,7].includes(monthIndex)) {
        canonicalRows.push([organizationId, contractorId, null, null, `SYN-P10-CONDUCT-BREACH-${contractorIndexNumber}-${period.label}`, 'material_contract_breach', 'conduct', `${period.start}T13:00:00Z`, null, null, 'serious', 6, 'verified_attributable', 100, 'contractor', 'preventable', 'none', true, 'PERF_MATERIAL_CONTRACT_BREACH', 'Synthetic verified material contract breach supported by documented review evidence', JSON.stringify({ objectiveEvidenceRequired: true, evidenceType: 'documented_contract_review' }), true]);
      }
      if (contractorIndexNumber === 22 && [3,8].includes(monthIndex)) {
        canonicalRows.push([organizationId, contractorId, null, null, `SYN-P10-CONDUCT-DISHONESTY-${contractorIndexNumber}-${period.label}`, 'dishonesty_unauthorized_conduct', 'conduct', `${period.start}T13:30:00Z`, null, null, 'critical', 10, 'verified_attributable', 100, 'contractor', 'preventable', 'none', true, 'PERF_VERIFIED_DISHONESTY_UNAUTHORIZED_CONDUCT', 'Synthetic verified dishonesty or unauthorized conduct supported by documented investigation evidence', JSON.stringify({ objectiveEvidenceRequired: true, evidenceType: 'documented_investigation' }), true]);
      }
      if (!inactiveNew) {
        if ((contractorIndexNumber + monthIndex) % 3 === 0) {
          telematicsRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, null, null, 'synthetic-telematics', `SYN-TEL-HB-${contractorIndexNumber}-${period.label}`, `${period.start}T11:20:00Z`, 'harsh_braking', profile.telematicsRate > 4 ? 'serious' : 'minor', profile.telematicsRate, 4, null, null, 'unverified', 18, 'driving', 'synthetic highway segment', missingTelematics ? 'outage' : 'complete', JSON.stringify({ providerThreshold: 'synthetic fixture threshold; not a provider-certified threshold' }), true]);
        }
        if (profile.speedingRate > 1 || (contractorIndexNumber === 1 && monthIndex === 10)) {
          telematicsRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, null, null, 'synthetic-telematics', `SYN-TEL-SP-${contractorIndexNumber}-${period.label}`, `${period.start}T15:30:00Z`, 'speeding', profile.speedingRate > 4 ? 'serious' : 'moderate', Math.min(16, Math.max(5, profile.speedingRate + 5)), 180, 65, 65 + Math.min(16, Math.max(5, profile.speedingRate + 5)), 'verified', 12, 'driving', 'synthetic highway segment', missingTelematics ? 'outage' : 'complete', '{}', true]);
        }
        for (const requirement of [
          ['REQ-DAILY-TRACTOR', 8],
          ['REQ-DAILY-TRAILER', 8],
          ['REQ-CARGO-SECUREMENT', 16],
          ['REQ-LOAD-DOCUMENTS', 40]
        ] as const) {
          const miss = contractorIndexNumber === 2 || contractorIndexNumber === 16 ? (monthIndex + requirement[0].length) % 7 === 0 : false;
          const late = !miss && (contractorIndexNumber + monthIndex + requirement[0].length) % 11 === 0;
          const outage = missingTelematics && requirement[0] === 'REQ-DAILY-TRACTOR';
          complianceRecordRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, requirement[0], `${period.end}T18:00:00Z`, outage || miss ? null : `${period.end}T16:00:00Z`, outage ? 'system_outage' : miss ? 'missed' : late ? 'completed_late' : 'completed_on_time', outage ? 'synthetic mobile/provider outage; excluded' : null, outage ? 'outage' : 'available', outage ? 'unverified' : 'verified', miss || late, true]);
        }
        if ([2,9,15,16].includes(contractorIndexNumber) && monthIndex % 3 === 0) {
          const byContractor = contractorIndexNumber === 9;
          complaintRows.push([organizationId, contractorId, drivers[0]?.driverId ?? null, null, byContractor ? 'by_contractor' : 'against_contractor', byContractor ? 'contractor' : 'synthetic broker', `SYN-SHIP-${contractorIndexNumber}-${period.label}`, period.end, byContractor ? 'protected_payment_dispute' : 'communication', byContractor ? 'synthetic contractor complaint about settlement deduction evidence' : 'synthetic service communication allegation requiring investigation', 'synthetic allegation details; not automatic proof', null, byContractor ? 'not_applicable' : 'unresolved', byContractor ? 'open' : contractorIndexNumber === 2 ? 'substantiated' : 'disputed', contractorIndexNumber === 2 ? 'moderate' : 'minor', null, null, 'none', !byContractor && contractorIndexNumber === 2, true]);
        }
      }
    }
  }

  await batchInsert(db, 'performance_compliance_requirements', ['organization_id','requirement_code','title','category','applicable_population','policy_reference','effective_from','required'], [
    [organizationId,'REQ-DAILY-TRACTOR','Daily tractor inspection','tractor_inspection','all','synthetic flatbed compliance policy','2025-12-01',true],
    [organizationId,'REQ-DAILY-TRAILER','Daily trailer inspection','trailer_inspection','all','synthetic flatbed compliance policy','2025-12-01',true],
    [organizationId,'REQ-CARGO-SECUREMENT','Cargo securement verification','cargo_securement','all','49 CFR 392.9 / Part 393 informed synthetic policy','2025-12-01',true],
    [organizationId,'REQ-LOAD-DOCUMENTS','Required load documentation','shipment_documentation','all','synthetic documentation policy','2025-12-01',true]
  ], 10);
  const requirementRows = await db.query<{ id: string; requirement_code: string }>(`select id,requirement_code from performance_compliance_requirements where organization_id=$1`, [organizationId]);
  const requirementIdByCode = new Map(requirementRows.rows.map((row) => [row.requirement_code, row.id]));
  const complianceInsertRows = complianceRecordRows.map((row) => {
    const [org, contractor, driver, requirementCode, dueAt, completedAt, status, exemption, systemAvailability, verification, scoringIncluded, synthetic] = row;
    return [org, contractor, driver, requirementIdByCode.get(String(requirementCode)), null, dueAt, completedAt, status, exemption ? `synthetic evidence for ${requirementCode}` : 'synthetic verified evidence', exemption, systemAvailability, verification, scoringIncluded, synthetic];
  }).filter((row) => row[3]);

  await batchInsert(db, 'performance_alert_rules', ['organization_id','code','name','rule_type','threshold','comparison','severity','enabled','population_type','configuration','synthetic'], [
    [organizationId,'P10-SAFETY-GATE','Verified safety gate review','safety_gate',1,'gte','critical',true,'independent_contractor',JSON.stringify({ syntheticOnly: true, noAutomaticAdverseAction: true }),true],
    [organizationId,'P10-LOW-COVERAGE','Reduced score data coverage','data_quality',85,'lte','warning',true,'independent_contractor',JSON.stringify({ syntheticOnly: true }),true],
    [organizationId,'P10-OVERDUE-OBLIGATION','Material overdue obligation evidence','overdue_obligation',1,'gte','warning',true,'independent_contractor',JSON.stringify({ syntheticOnly: true, manualReviewRequired: true }),true],
    [organizationId,'P10-REPEAT-EQUIPMENT','Repeat attributable equipment incidents','equipment_repeat',2,'gte','warning',true,'independent_contractor',JSON.stringify({ syntheticOnly: true }),true]
  ], 10);

  await batchInsert(db, 'performance_metric_observations', ['organization_id','contractor_id','driver_id','subject_type','metric_code','period_type','period_start','period_end','numerator','denominator','confidence_status','applicable','exclusion_reason','source_references','derivation_method','derivation_hash','synthetic'], observationRows, 200);
  await batchInsert(db, 'performance_exposure_records', ['organization_id','contractor_id','driver_id','period_start','period_end','exposure_type','exposure_value','eligible_exposure_value','source_type','confidence_status','outage_or_exclusion_reason','synthetic'], exposureRows, 250);
  await batchInsert(db, 'performance_availability_records', ['organization_id','contractor_id','driver_id','availability_date','status','accepted_commitment_reference','scoring_treatment','notes','synthetic'], availabilityRows, 200);
  const settlementJournalsLinked = await reseedPerformanceSettlementFixtures(db, organizationId, ownerId, settlementRows);
  await batchInsert(db, 'performance_financial_obligations', ['organization_id','contractor_id','purchase_schedule_installment_id','settlement_statement_id','obligation_type','due_date','amount_due_cents','amount_paid_cents','paid_at','grace_period_days','status','exclusion_reason','attributable_to_contractor','scoring_included','synthetic'], obligationRows, 250);
  await batchInsert(db, 'performance_load_offers', ['organization_id','contractor_id','driver_id','canonical_event_id','external_load_reference','offered_at','response_at','offer_expires_at','freight_rate_cents','loaded_miles','estimated_deadhead_miles','commodity','pickup_window_start','pickup_window_end','delivery_window_start','delivery_window_end','equipment_requirements','tarping_required','permits_required','response_status','outcome_status','responsibility_type','noncompletion_reason','protected_reason','synthetic'], loadRows, 200);
  await batchInsert(db, 'performance_canonical_events', ['organization_id','contractor_id','driver_id','equipment_unit_id','canonical_key','event_type','event_category','occurred_at','generalized_location','shipment_reference','severity','severity_weight','attribution_status','attribution_percent','responsible_party_type','preventability_status','safety_gate_level','scoring_included','primary_reason_code','description','metadata','synthetic'], canonicalRows, 100);
  const conductEvents = await db.query<{ id: string; contractor_id: string; canonical_key: string; occurred_at: string }>(`select id,contractor_id,canonical_key,occurred_at::text from performance_canonical_events where organization_id=$1 and canonical_key like 'SYN-P10-CONDUCT-%'`, [organizationId]);
  await batchInsert(db, 'performance_event_source_records', ['organization_id','contractor_id','canonical_event_id','source_type','source_identifier','occurred_at','provider','payload_hash','data_quality_status','permissible_use_status','payload_summary','synthetic'],
    conductEvents.rows.map((event) => [organizationId,event.contractor_id,event.id,'manual_review',`${event.canonical_key}-REVIEW`,event.occurred_at,'synthetic-compliance-review',sha256(`${event.canonical_key}-objective-evidence`),'complete','approved_operational_synthetic',JSON.stringify({ objectiveEvidence: 'documented synthetic investigation; unverified allegations excluded' }),true]), 20);
  await batchInsert(db, 'performance_telematics_events', ['organization_id','contractor_id','driver_id','equipment_unit_id','canonical_event_id','provider','source_identifier','occurred_at','event_type','severity','magnitude','duration_seconds','posted_speed_mph','observed_speed_mph','speed_limit_confidence','gps_accuracy_meters','operational_status','generalized_location','data_quality_status','metadata','synthetic'], telematicsRows, 100);
  await batchInsert(db, 'performance_compliance_records', ['organization_id','contractor_id','driver_id','requirement_id','canonical_event_id','due_at','completed_at','status','evidence_summary','exemption_reason','system_availability_status','verification_status','scoring_included','synthetic'], complianceInsertRows, 200);
  await batchInsert(db, 'performance_complaints', ['organization_id','contractor_id','driver_id','canonical_event_id','complaint_direction','complaint_source','shipment_reference','complaint_date','category','allegation','supporting_evidence','contractor_response','responsible_party_type','investigation_status','severity','resolution','corrective_action','appeal_status','scoring_included','synthetic'], complaintRows, 100);

  // Regression Example E fixture: one physical speeding episode is represented by
  // telematics, roadside-inspection and citation source records but one canonical incident.
  const duplicateContractor = contractorIds[0]!;
  const duplicateDriver = driverRows.find((row) => row.contractorIndex === 1)?.driverId ?? null;
  const duplicateEvent = await db.query<{ id: string }>(
    `insert into performance_canonical_events(organization_id,contractor_id,driver_id,canonical_key,event_type,event_category,occurred_at,generalized_location,severity,severity_weight,attribution_status,attribution_percent,responsible_party_type,preventability_status,scoring_included,primary_reason_code,description,metadata,synthetic)
     values($1,$2,$3,'SYN-P10-DUP-SPEED-01','speeding','safety',timestamptz '2026-10-01 15:30:00+00','synthetic highway segment','moderate',3,'verified_attributable',100,'driver','preventable',true,'PERF_DEDUPLICATED_SPEEDING','One synthetic speeding episode supported by three source types','{"deduplicationExample":true}',true)
     on conflict(organization_id,canonical_key) do update set description=excluded.description returning id`,
    [organizationId, duplicateContractor, duplicateDriver]
  );
  const duplicateEventId = duplicateEvent.rows[0]!.id;
  await batchInsert(db, 'performance_event_source_records', ['organization_id','contractor_id','canonical_event_id','source_type','source_identifier','occurred_at','provider','payload_hash','data_quality_status','permissible_use_status','payload_summary','synthetic'], [
    [organizationId, duplicateContractor, duplicateEventId, 'telematics', 'SYN-TEL-SPEED-1-SOURCE', '2026-10-01T15:30:00Z', 'synthetic-telematics', sha256('telematics duplicate speed source'), 'complete', 'approved_operational_synthetic', JSON.stringify({ speedMph: 73, postedSpeedMph: 65 }), true],
    [organizationId, duplicateContractor, duplicateEventId, 'roadside_inspection', 'SYN-ROAD-SPEED-1-SOURCE', '2026-10-01T15:34:00Z', 'synthetic-roadside', sha256('roadside duplicate speed source'), 'complete', 'approved_operational_synthetic', JSON.stringify({ inspectionReference: 'synthetic same episode' }), true],
    [organizationId, duplicateContractor, duplicateEventId, 'traffic_citation', 'SYN-CITE-SPEED-1-SOURCE', '2026-10-01T15:40:00Z', 'synthetic-citation', sha256('citation duplicate speed source'), 'complete', 'approved_operational_synthetic', JSON.stringify({ citationDisposition: 'synthetic pending adjudication evidence only' }), true]
  ], 10);
  await db.query(`update performance_telematics_events set canonical_event_id=$1 where organization_id=$2 and source_identifier='SYN-TEL-SPEED-1'`, [duplicateEventId, organizationId]);

  // Inspection rows are inserted first, then violations are resolved to their parent inspection IDs.
  await batchInsert(db, 'performance_roadside_inspections', ['organization_id','contractor_id','driver_id','tractor_equipment_unit_id','trailer_equipment_unit_id','inspection_number','inspection_date','inspection_level','state_code','jurisdiction','driver_oos','vehicle_oos','clean_inspection','canonical_event_id','evidence_summary','synthetic'], inspectionRows, 200);
  const inspections = await db.query<{ id: string; inspection_number: string }>(`select id,inspection_number from performance_roadside_inspections where organization_id=$1 and inspection_number like 'SYN-P10-INSP-%'`, [organizationId]);
  const inspectionIdByNumber = new Map(inspections.rows.map((row) => [row.inspection_number, row.id]));
  const violationInsertRows = violationRows.map((row) => {
    const [org, contractor, inspectionNumber, violationKey, violationCode, citation, description, category, officialSeverity, officialVersion, internalSeverity, internalWeight, dataqs, finalDisposition, corrective, synthetic] = row;
    return [org, contractor, inspectionIdByNumber.get(String(inspectionNumber)), null, violationCode, citation, `${description} ${violationKey}`, category, officialSeverity, officialVersion, internalSeverity, internalWeight, 'roadside_violation', 'driver', dataqs, finalDisposition, corrective, synthetic];
  }).filter((row) => row[2]);
  await batchInsert(db, 'performance_violations', ['organization_id','contractor_id','inspection_id','canonical_event_id','violation_code','regulatory_citation','description','violation_category','official_severity_weight','official_methodology_version','internal_severity','internal_severity_weight','record_disposition','responsible_party_type','dataqs_status','final_disposition','corrective_action','synthetic'], violationInsertRows, 200);

  // Canonical safety gates, coaching and protected equipment scenarios.
  const majorEvents = await db.query<{ id: string; contractor_id: string; driver_id: string }>(`select id,contractor_id,driver_id from performance_canonical_events where organization_id=$1 and canonical_key like 'SYN-P10-MAJOR-%'`, [organizationId]);
  await batchInsert(db, 'performance_safety_gates', ['organization_id','contractor_id','driver_id','canonical_event_id','gate_level','ceiling_score','activation_criteria','evidence_summary','status','activated_at','synthetic'],
    majorEvents.rows.map((event) => [organizationId, event.contractor_id, event.driver_id, event.id, 'major', 59, 'verified major preventable synthetic incident', 'synthetic verified evidence; production activation blocked', 'active', '2026-08-15T00:00:00Z', true]), 100);

  await batchInsert(db, 'performance_qualification_statuses', ['organization_id','driver_id','status','effective_from','reason','license_expiration','medical_qualification_status','clearinghouse_status','restricted_screening_reference','access_purpose','synthetic'],
    driverRows.filter((row) => [1,2,17,19].includes(row.contractorIndex) && row.sequence === 1).map((row) => {
      const status = row.contractorIndex === 2 ? 'qualification_review_required' : row.contractorIndex === 17 ? 'qualified' : row.contractorIndex === 19 ? 'qualified' : 'qualified';
      return [organizationId,row.driverId,status,'2025-12-01',row.contractorIndex === 2 ? 'synthetic safety-gate qualification review; not a legal eligibility determination' : 'synthetic qualification status current','2027-06-30','current',row.contractorIndex === 19 ? 'not_applicable' : 'clear',null,'synthetic qualification status review only; no raw MVR/PSP stored',true];
    }), 20);

  const contractor10 = contractorIds[9]!;
  const contractor11 = contractorIds[10]!;
  const contractor15 = contractorIds[14]!;
  const driver10 = driverRows.find((row) => row.contractorIndex === 10)?.driverId ?? null;
  const driver15 = driverRows.find((row) => row.contractorIndex === 15)?.driverId ?? null;
  const trailer10 = await db.query<{ id: string }>(`select id from equipment_units where organization_id=$1 and unit_number='TL-P10-10'`, [organizationId]);
  const trailer11 = await db.query<{ id: string }>(`select id from equipment_units where organization_id=$1 and unit_number='TL-P10-11'`, [organizationId]);
  if (trailer10.rows[0]) {
    await db.query(
      `insert into performance_equipment_incidents(organization_id,contractor_id,driver_id,equipment_unit_id,incident_date,equipment_area,damage_category,condition_before_assignment,condition_at_return,evidence_summary,repair_estimate_cents,internal_severity,internal_severity_weight,responsible_party_type,preventability_status,investigation_status,scoring_excluded,synthetic)
       values($1,$2,$3,$4,date '2026-06-15','side rail','preventable impact damage','documented good condition','new bent rail damage','synthetic photo and repair estimate evidence',180000,'moderate',3,'contractor','preventable','verified_attributable',false,true) on conflict do nothing`,
      [organizationId, contractor10, driver10, trailer10.rows[0].id]
    );
  }
  if (trailer11.rows[0]) {
    await db.query(
      `insert into performance_equipment_incidents(organization_id,contractor_id,driver_id,equipment_unit_id,incident_date,equipment_area,damage_category,condition_before_assignment,condition_at_return,evidence_summary,repair_estimate_cents,internal_severity,internal_severity_weight,normal_wear,investigation_status,scoring_excluded,synthetic)
       values($1,$2,$3,$4,date '2026-06-20','tires/brakes','normal wear','documented wear baseline','expected wear progression','synthetic inspection comparison',45000,'minor',1,true,'closed',true,true) on conflict do nothing`,
      [organizationId, contractor11, driverRows.find((row) => row.contractorIndex === 11)?.driverId ?? null, trailer11.rows[0].id]
    );
  }
  if (driver15) {
    await db.query(
      `insert into performance_coaching_plans(organization_id,contractor_id,driver_id,coaching_type,plan_classification,identified_issue,evidence_summary,applicable_standard,agreed_corrective_action,responsible_reviewer_user_id,target_completion_date,completion_evidence,follow_up_review,measured_improvement,status)
       values($1,$2,$3,'safety','voluntary_business_development','synthetic early-period speeding and inspection deficiency trend','synthetic telematics/inspection trend evidence','internal synthetic coaching standard, not legal determination','complete defensive-driving refresher and verify next 90 days',$4,date '2026-07-31','synthetic completion record','90-day follow-up shows improved trend','synthetic adverse-rate reduction demonstrated in fixture data','verified_improvement') on conflict do nothing`,
      [organizationId, contractor15, driver15, ownerId]
    );
  }

  const calculatedPeriodTypes = ['calendar_month', 'rolling_30', 'rolling_90', 'rolling_180', 'rolling_365', 'calendar_quarter', 'year_to_date', 'lifetime'];
  const periodCalculations = [];
  for (const periodType of calculatedPeriodTypes) {
    periodCalculations.push(await calculatePerformanceSnapshots(db, organizationId, { periodType }));
  }
  const calculation = {
    policyVersionId: periodCalculations[0]!.policyVersionId,
    periodType: calculatedPeriodTypes.join('+'),
    snapshotsInserted: periodCalculations.reduce((sum, result) => sum + result.snapshotsInserted, 0),
    metricResultsInserted: periodCalculations.reduce((sum, result) => sum + result.metricResultsInserted, 0),
    snapshotsAlreadyExisting: periodCalculations.reduce((sum, result) => sum + result.snapshotsAlreadyExisting, 0)
  };
  const safetyRule = await db.query<{ id: string }>(`select id from performance_alert_rules where organization_id=$1 and code='P10-SAFETY-GATE'`, [organizationId]);
  const coverageRule = await db.query<{ id: string }>(`select id from performance_alert_rules where organization_id=$1 and code='P10-LOW-COVERAGE'`, [organizationId]);
  const overdueRule = await db.query<{ id: string }>(`select id from performance_alert_rules where organization_id=$1 and code='P10-OVERDUE-OBLIGATION'`, [organizationId]);
  const equipmentRule = await db.query<{ id: string }>(`select id from performance_alert_rules where organization_id=$1 and code='P10-REPEAT-EQUIPMENT'`, [organizationId]);
  const latestPeriod = await db.query<{ period_end: string }>(`select max(period_end)::text period_end from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type='rolling_90'`, [organizationId]);
  if (safetyRule.rows[0] && coverageRule.rows[0] && overdueRule.rows[0] && equipmentRule.rows[0] && latestPeriod.rows[0]?.period_end) {
    await db.query(
      `insert into performance_alert_events(organization_id,alert_rule_id,contractor_id,driver_id,dedupe_key,severity,title,detail,status,synthetic)
       select ss.organization_id,$2,ss.contractor_id,null,'safety-' || ss.id::text,'critical','Verified safety gate review required','Synthetic immutable snapshot is capped by verified safety evidence. Human investigation and protected-process review are mandatory; no automatic adverse action is authorized.','open',true
       from performance_score_snapshots ss where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end=$3::date and ss.rating_status='safety_review_required'
       on conflict do nothing`,
      [organizationId, safetyRule.rows[0].id, latestPeriod.rows[0].period_end]
    );
    await db.query(
      `insert into performance_alert_events(organization_id,alert_rule_id,contractor_id,driver_id,dedupe_key,severity,title,detail,status,synthetic)
       select ss.organization_id,$2,ss.contractor_id,null,'coverage-' || ss.id::text,'warning','Reduced performance-data confidence','Synthetic metric-level coverage is below the configured 85 percent warning threshold; missing evidence must not be treated as clean performance or violation-free performance.','open',true
       from performance_score_snapshots ss where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end=$3::date and ss.coverage_percent < 85
       on conflict do nothing`,
      [organizationId, coverageRule.rows[0].id, latestPeriod.rows[0].period_end]
    );
    await db.query(
      `insert into performance_alert_events(organization_id,alert_rule_id,contractor_id,driver_id,dedupe_key,severity,title,detail,status,synthetic)
       select organization_id,$2,contractor_id,null,'overdue-' || contractor_id::text || '-' || max(due_date)::text,'warning','Material overdue obligation evidence','Synthetic overdue obligation evidence requires reconciliation, dispute/deferral review and independent human evaluation. Negative settlement or overdue status is not an automatic adverse action.','open',true
       from performance_financial_obligations where organization_id=$1 and status='overdue' and attributable_to_contractor=true and scoring_included=true group by organization_id,contractor_id
       on conflict do nothing`,
      [organizationId, overdueRule.rows[0].id]
    );
    await db.query(
      `insert into performance_alert_events(organization_id,alert_rule_id,contractor_id,driver_id,dedupe_key,severity,title,detail,status,synthetic)
       select organization_id,$2,contractor_id,null,'equipment-repeat-' || contractor_id::text,'warning','Repeat attributable equipment incident pattern','Two or more verified attributable synthetic equipment incidents exist. Review preventability, maintenance responsibility and evidence before any business decision.','open',true
       from performance_equipment_incidents where organization_id=$1 and scoring_excluded=false and investigation_status in ('verified_attributable','verified_partially_attributable') group by organization_id,contractor_id having count(*) >= 2
       on conflict do nothing`,
      [organizationId, equipmentRule.rows[0].id]
    );
  }
  const ingestionHash = sha256({ fixture: 'synthetic-performance-fleet-v1', observations: observationRows.length, exposures: exposureRows.length, loads: loadRows.length });
  const existingRun = await db.query(`select id from performance_ingestion_runs where organization_id=$1 and provider='synthetic-performance-fixture' and source_hash=$2 limit 1`, [organizationId, ingestionHash]);
  if (!existingRun.rows[0]) {
    await db.query(
      `insert into performance_ingestion_runs(organization_id,provider,ingestion_mode,status,completed_at,rows_read,rows_inserted,rows_duplicate,rows_rejected,source_hash,permissible_use_statement,dry_run,synthetic)
       values($1,'synthetic-performance-fixture','synthetic_fixture','completed',now(),$2,$3,0,0,$4,'Synthetic development fixture only; no real driver, contractor, PSP, MVR or production performance data',true,true)`,
      [organizationId, observationRows.length + exposureRows.length + loadRows.length, observationRows.length, ingestionHash]
    );
  }
  return { contractors: contractorIds.length, drivers: driverRows.length, months: scale.monthCount, observations: observationRows.length, settlementJournalsLinked, calculation };
}
