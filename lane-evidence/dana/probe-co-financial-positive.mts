import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { calculateSettlement, percentOfCents, type SettlementComponentInput } from '../../lib/settlements';
import { purchaseScheduleSummary } from '../../lib/lifecycle';
import { equipmentAcquisitionModel } from '../../lib/finance/equipment-group';
import { DEFAULT_FINANCIAL_INPUTS } from '../../lib/finance/engine';

function sha256File(path: string) {
  return crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex');
}
function needleLines(path: string, needles: string[]) {
  const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);
  return Object.fromEntries(needles.map((needle) => {
    const index = lines.findIndex((line) => line.includes(needle));
    return [needle, { found: index >= 0, line: index >= 0 ? index + 1 : null }];
  }));
}
function surface(id: string, path: string, needles: string[]) {
  return { id, path, sha256: sha256File(path), needles: needleLines(path, needles) };
}
function baseSettlement(overrides: Partial<SettlementComponentInput>): SettlementComponentInput {
  return {
    grossLinehaulCents: 0,
    accessorialPassThroughCents: 0,
    contractorPercent: 77,
    revenueProducingWorkAcceptedCompleted: true,
    tractorPaymentCents: 0,
    trailerRentalCents: 0,
    irpChargeCents: 0,
    eldChargeCents: 0,
    fuelAdministrationChargeCents: 0,
    insuranceChargeCents: 0,
    iftaAdministrationChargeCents: 0,
    supplementalInsuranceChargeCents: 0,
    authorizedDeductionCents: 0,
    maintenanceReserveContributionCents: 0,
    tireReserveContributionCents: 0,
    adjustmentCreditCents: 0,
    adjustmentDebitCents: 0,
    ...overrides
  };
}
function throwsWith(fn: () => unknown) {
  try { fn(); return { threw: false, message: null }; } catch (error) { return { threw: true, message: error instanceof Error ? error.message : String(error) }; }
}

const percent77 = percentOfCents(1_000_000, 77);
const percent70 = percentOfCents(1_000_000, 70);
const settlement77 = calculateSettlement(baseSettlement({ grossLinehaulCents: 1_000_000, accessorialPassThroughCents: 20_000, contractorPercent: 77 }), 'dana-co02-positive-77');
const settlement70 = calculateSettlement(baseSettlement({ grossLinehaulCents: 1_000_000, accessorialPassThroughCents: 20_000, contractorPercent: 70 }), 'dana-co02-positive-70');
const missingBasis = throwsWith(() => calculateSettlement(baseSettlement({ grossLinehaulCents: 1_000_000, fuelAdministrationChargeCents: 1 }), 'dana-co02-negative-missing-basis'));
const arbitraryPercent = calculateSettlement(baseSettlement({ grossLinehaulCents: 1_000_000, contractorPercent: 77.7 }), 'dana-co02-arbitrary-percent-probe');

const ownershipBase = { agreedEquipmentValueCents: 8_000_000, initialPaymentCents: 0, weeklyPaymentCents: 80_000, termWeeks: 100, deferredPaymentWeeks: 0, financingChargeCents: 0, purchaseOptionCents: 0, residualObligationCents: 0 };
const ownership48k = purchaseScheduleSummary(ownershipBase, [{ amountCents: 4_800_000, principalCents: 4_800_000, interestCents: 0, feeCents: 0 }]);
const ownershipSplit = purchaseScheduleSummary(ownershipBase, [{ amountCents: 100_000, principalCents: 80_000, interestCents: 20_000, feeCents: 0 }]);

const cashFlows = [-100000, 30000, 30000, 30000, 30000, 40000];
const independentNpv = cashFlows.reduce((sum, flow, index) => sum + flow / Math.pow(1.10, index), 0);
const independentPaybackYears = 3 + (100000 - 90000) / 30000;

const acquisitionFixture = equipmentAcquisitionModel({
  ...DEFAULT_FINANCIAL_INPUTS,
  equipment_fair_market_value: 80_000,
  equipment_auction_discount_percent: 0,
  equipment_auction_purchase_price: 56_000,
  equipment_auction_buyer_fees: 1_000,
  equipment_transportation_cost: 2_000,
  equipment_inspection_certification_cost: 0,
  equipment_reconditioning_repairs_cost: 5_000,
  equipment_taxes_title_cost: 0,
  equipment_inventory_holding_cost: 0,
  equipment_depreciation_before_placement: 0,
  equipment_group_valuation_evidence: {
    comparableEquipmentDescription: 'synthetic CO07 verification comparator',
    mileage: 450000,
    condition: 'synthetic used equipment condition',
    specifications: 'synthetic specifications',
    valuationDate: '2026-01-01',
    source: 'synthetic independent verification input; not an appraisal'
  }
});
const acquisitionPotentialSpread = acquisitionFixture.fairMarketValue - acquisitionFixture.totalLandedAcquisitionCostPerTruck;

const scanWholeFiles = ['db/migrations/0001_foundation.sql','lib/actions/settlements.ts','lib/settlements.ts','lib/lifecycle.ts','lib/finance/equipment-group.ts','lib/actions/escrow.ts','lib/performance/financial-correlation.ts','lib/kpi.ts'];
const corpus = scanWholeFiles.map((path) => [path, fs.readFileSync(path, 'utf8')] as const);
const countNeedle = (needle: string) => corpus.reduce((count, [, text]) => count + (text.includes(needle) ? 1 : 0), 0);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  positiveControls: {
    co02Phase02GoldenSplit: {
      percent77,
      percent70,
      pass: percent77 === 770000 && percent70 === 700000
    },
    co02AccessorialPassThroughSeparateFromBase: {
      settlement77: { derivedLinehaulCompensationCents: percentOfCents(1_000_000, 77), contractorCompensationCents: settlement77.contractorCompensationCents, accessorialPassThroughCents: settlement77.accessorialPassThroughCents },
      settlement70: { derivedLinehaulCompensationCents: percentOfCents(1_000_000, 70), contractorCompensationCents: settlement70.contractorCompensationCents, accessorialPassThroughCents: settlement70.accessorialPassThroughCents },
      pass: percentOfCents(1_000_000, 77) === 770000 && settlement77.contractorCompensationCents === 790000 && percentOfCents(1_000_000, 70) === 700000 && settlement70.contractorCompensationCents === 720000
    },
    documentedBasisNegativeControl: {
      ...missingBasis,
      pass: missingBasis.threw && missingBasis.message?.includes('requires documented contractual or legal basis') === true
    },
    lowLevelCallerSuppliedPercentProbe: {
      arbitraryPercentUsed: 77.7,
      linehaulCompensationCents: arbitraryPercent.linehaulCompensationCents,
      note: 'This is a boundary probe, not a product defect by itself: lib/settlements.ts is a pure calculator; production draft creation binds percent from contract program_options. It demonstrates that policy authority must be enforced by callers/schema rather than the calculator.'
    },
    ownershipProgressAcceptanceSubset: {
      remainingPrincipalAfter48kRepaidCents: ownership48k.remainingPrincipal,
      independentlyDerivedWeeksAt800PerWeek: 40,
      paymentSplitPrincipalReductionCents: 8_000_000 - ownershipSplit.remainingPrincipal,
      financingPaidCents: ownershipSplit.financingPaid,
      ownershipControlTextPresent: ownership48k.ownershipControl.includes('not vested ownership equity'),
      pass: ownership48k.remainingPrincipal === 3_200_000 && (8_000_000 - ownershipSplit.remainingPrincipal) === 80_000 && ownershipSplit.financingPaid === 20_000 && ownership48k.ownershipControl.includes('not vested ownership equity')
    },
    co07AcquisitionCostBasisPositive: {
      auctionPurchasePrice: acquisitionFixture.acquisitionCostComponents.auctionPurchasePrice,
      auctionBuyerFees: acquisitionFixture.acquisitionCostComponents.auctionBuyerFees,
      transportation: acquisitionFixture.acquisitionCostComponents.transportation,
      reconditioningRepairs: acquisitionFixture.acquisitionCostComponents.reconditioningRepairs,
      totalLandedAcquisitionCostPerTruck: acquisitionFixture.totalLandedAcquisitionCostPerTruck,
      fairMarketValue: acquisitionFixture.fairMarketValue,
      independentlyDerivedPotentialSpreadBeforeSellingCosts: acquisitionPotentialSpread,
      nonRealizationControlTextPresent: acquisitionFixture.profitRecognitionControl.includes('not recurring annual revenue') && acquisitionFixture.profitRecognitionControl.includes('principal collection is capital recovery, not profit'),
      pass: acquisitionFixture.totalLandedAcquisitionCostPerTruck === 64000 && acquisitionFixture.fairMarketValue === 80000 && acquisitionPotentialSpread === 16000
    },
    co07IndependentNpvReferenceOnly: {
      cashFlows,
      independentlyComputedNpvAt10Percent: Number(independentNpv.toFixed(5)),
      independentlyComputedEvenYear4PaybackYears: Number(independentPaybackYears.toFixed(5)),
      note: 'Independent reference calculation only. No exported generic NPV/IRR acceptance surface taking these annual flows was located; equipment-group portfolio NPV/IRR is a specialized monthly projection.'
    }
  },
  surfaceScan: [
    surface('business-config-policy-schema', 'db/migrations/0001_foundation.sql', ['create table business_config_versions', 'effective_from date not null', 'management_approved_by', 'legal_approval_reference', 'overlapping approved/active business configuration period', 'business configuration terms are immutable', 'create table program_options', "code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE')"]),
    surface('settlement-production-program-binding', 'lib/actions/settlements.ts', ['join program_options', 'contractorPercent: Number(program.contractor_percent)', 'insert into reconciliation_records', "status='approved_for_settlement'"]),
    surface('settlement-pure-calculator', 'lib/settlements.ts', ['export function calculateSettlement', 'export function percentOfCents', 'requires documented contractual or legal basis', 'security escrow is prohibited']),
    surface('ownership-progress-summary', 'lib/lifecycle.ts', ['export function purchaseScheduleSummary', 'remainingPrincipal', 'not vested ownership equity']),
    surface('equipment-group-return-model', 'lib/finance/equipment-group.ts', ['export function projectEquipmentGroupPortfolio', 'netPresentValue', 'internalRateOfReturnPercent', 'IRR is null when no mathematically supported sign-changing solution exists']),
    surface('escrow-reconciliation-surface', 'lib/actions/escrow.ts', ['insert into reconciliation_records', 'escrow_account_principal_control', "maintenance_reserve' ? '2120'"]),
    surface('load-profitability-performance-surface', 'lib/performance/financial-correlation.ts', ['loadedRpm', 'grossLinehaulCents', 'netSettlementCents']),
    surface('kpi-deadhead-surface', 'lib/kpi.ts', ['average_deadhead_percent', 'insufficient validated mileage data'])
  ],
  absenceProbesWithinScannedFinancialSurfaces: {
    restrictedCashNeedleFiles: countNeedle('restricted cash') + countNeedle('restricted_cash'),
    bankTransactionNeedleFiles: countNeedle('bank transaction') + countNeedle('bank_transactions'),
    genericNpvAcceptanceInputNeedleFiles: countNeedle('[-100000,30000,30000,30000,30000,40000]'),
    midweekRateChangeNeedleFiles: countNeedle('midweek') + countNeedle('mid-week')
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-financial-positive-controls.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-financial-positive-controls.json', passCount: Object.values(result.positiveControls).filter((control) => typeof control === 'object' && control !== null && 'pass' in control && control.pass).length }));
