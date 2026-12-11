import { describe, expect, it } from 'vitest';
import { DEFAULT_FINANCIAL_INPUTS, fleetMix } from '@/lib/finance/engine';
import { equipmentAcquisitionModel, equipmentFinancingModel, projectEquipmentGroupPortfolio, validateEquipmentGroupAssumptions } from '@/lib/finance/equipment-group';
import { validateFinancialScenarioPayload } from '@/lib/finance/scenario-validation';

const fleetCounts = { contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 };

describe('Equipment Group auction acquisition, resale and in-house financing economics', () => {
  it('preserves the required 15-truck acquisition regression case exactly', () => {
    const result = equipmentAcquisitionModel(DEFAULT_FINANCIAL_INPUTS);
    expect(result.fairMarketValue).toBe(60000);
    expect(result.auctionPurchasePrice).toBe(42000);
    expect(result.totalLandedAcquisitionCostPerTruck).toBe(45000);
    expect(result.contractorSellingPrice).toBe(60000);
    expect(result.grossEquipmentSaleProfitPerTruck).toBe(15000);
    expect(result.grossMarginPercent).toBe(25);
    expect(result.totalSellingValue).toBe(900000);
    expect(result.capitalDeployedForPurchases).toBe(675000);
    expect(result.grossEquipmentSaleContributionBeforeExpenses).toBe(225000);
    expect(result.valuationControl).toContain('comparable equipment');
    expect(result.profitRecognitionControl).toContain('not recurring annual revenue');
  });

  it('keeps financed principal repayment separate from profit in the zero-interest baseline', () => {
    const financing = equipmentFinancingModel(DEFAULT_FINANCIAL_INPUTS);
    expect(financing.financedBalance).toBe(60000);
    expect(financing.totalScheduledPaymentsExcludingDownPayment).toBe(60000);
    expect(financing.totalFinancingCharges).toBe(0);
    expect(financing.effectiveAnnualRateEquivalentPercent).toBe(0);
    expect(financing.finalOutstandingBalance).toBe(0);
    expect(financing.schedule.reduce((sum, row) => sum + row.principalCents, 0)).toBe(6000000);
    expect(financing.allocationMethod).toContain('Principal repayment is never profit');
    expect(financing.legalControl).toContain('UNAPPROVED MODELING INPUT');
  });

  it('allocates configurable financing charges without treating them as approved production terms', () => {
    const financing = equipmentFinancingModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_financing_weekly_installment: 650, equipment_financing_residual_payment: 0 });
    expect(financing.totalScheduledPaymentsExcludingDownPayment).toBeGreaterThan(60000);
    expect(financing.totalFinancingCharges).toBeGreaterThan(0);
    expect(financing.effectiveAnnualRateEquivalentPercent).toBeGreaterThan(0);
    expect(financing.schedule.reduce((sum, row) => sum + row.principalCents, 0)).toBeLessThanOrEqual(6000000);
  });

  it('supports lower auction-discount and higher-reconditioning stress scenarios independently', () => {
    const base = equipmentAcquisitionModel(DEFAULT_FINANCIAL_INPUTS);
    const stressed = equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_auction_discount_percent: 20, equipment_reconditioning_repairs_cost: 5000 });
    expect(stressed.totalLandedAcquisitionCostPerTruck).toBe(55000);
    expect(stressed.grossEquipmentSaleProfitPerTruck).toBe(5000);
    expect(stressed.grossEquipmentSaleProfitPerTruck).toBeLessThan(base.grossEquipmentSaleProfitPerTruck);
  });

  it('projects sixty months with separate capital recovery, credit losses, cost of capital and reinvestment controls', () => {
    const portfolio = projectEquipmentGroupPortfolio(DEFAULT_FINANCIAL_INPUTS);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(portfolio.monthly).toHaveLength(60);
    expect(portfolio.capitalDeployed).toBeGreaterThanOrEqual(675000);
    expect(portfolio.principalRecovered).toBeGreaterThan(0);
    expect(portfolio.expectedCreditLosses).toBeGreaterThan(0);
    expect(portfolio.costOfCapital).toBeGreaterThan(0);
    expect(portfolio.fleetGrowthFundedThroughReinvestedCollectionsUnits).toBeGreaterThan(0);
    expect(portfolio.projectionControl).toContain('Contractor escrow and refundable maintenance reserves are never available');
    expect(portfolio.stressControl).toContain('delay placements');
  });

  it('does not include Equipment Group economics in Truck Provider carrier-only margin', () => {
    const enabled = fleetMix(fleetCounts, DEFAULT_FINANCIAL_INPUTS);
    const disabled = fleetMix(fleetCounts, { ...DEFAULT_FINANCIAL_INPUTS, equipment_group_enabled: 0 });
    expect(enabled.annualCarrierOnlyModeledProfitIndependentEquipmentScenario).toBe(disabled.annualCarrierOnlyModeledProfitIndependentEquipmentScenario);
    expect(enabled.carrierOnlyFreightMarginPercent).toBe(disabled.carrierOnlyFreightMarginPercent);
    expect(enabled.annualCombinedEconomicContributionBeforeEntityAllocation).toBeGreaterThan(enabled.annualCombinedEconomicContributionExcludingEquipmentGroup);
    expect(disabled.annualCombinedEconomicContributionBeforeEntityAllocation).toBe(disabled.annualCombinedEconomicContributionExcludingEquipmentGroup);
  });

  it('requires documented valuation evidence and approved term boundaries', () => {
    expect(() => equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_group_valuation_evidence: undefined as never })).toThrow(/documented market valuation evidence/);
    expect(() => validateEquipmentGroupAssumptions({ ...DEFAULT_FINANCIAL_INPUTS, equipment_financing_term_months: 15 })).toThrow(/12, 18, 24, 30, or 36/);
    expect(() => validateFinancialScenarioPayload({ name: 'bad', scenarioType: 'custom', inputs: { equipment_group_enabled: 1, equipment_group_valuation_evidence: undefined as never }, fleetCounts })).toThrow(/valuation evidence/);
  });
});
