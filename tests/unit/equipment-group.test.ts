import { describe, expect, it } from 'vitest';
import { DEFAULT_FINANCIAL_INPUTS, fleetMix } from '@/lib/finance/engine';
import { equipmentAcquisitionModel, equipmentFinancingModel, FIXED_PROGRAM_MARKUP_RATE, projectEquipmentGroupPortfolio, validateEquipmentGroupAssumptions } from '@/lib/finance/equipment-group';
import { validateFinancialScenarioPayload } from '@/lib/finance/scenario-validation';

const fleetCounts = { contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 };


const cleanPortfolioInputs = {
  ...DEFAULT_FINANCIAL_INPUTS,
  equipment_placement_delay_months: 0,
  equipment_reinvest_collections_enabled: 0,
  equipment_financing_default_rate_percent: 0,
  equipment_financing_credit_loss_percent: 0,
  equipment_financing_cost_of_capital_percent: 0,
  equipment_financing_repossession_recovery_cost_per_default: 0,
  equipment_monthly_holding_cost_per_truck: 0,
  equipment_minimum_liquidity_reserve: 0,
  equipment_external_funding_available: 0,
  equipment_financing_interest_rate_percent: 0,
  equipment_financing_early_payoff_month: 0
};

describe('Equipment Group auction acquisition, resale and in-house financing economics', () => {
  it('preserves the required 15-truck acquisition regression case exactly', () => {
    const result = equipmentAcquisitionModel(DEFAULT_FINANCIAL_INPUTS);
    expect(result.fairMarketValue).toBe(60000);
    expect(result.auctionPurchasePrice).toBe(42000);
    expect(result.totalLandedAcquisitionCostPerTruck).toBe(45000);
    expect(result.documentedVehiclePurchaseCost).toBe(42000);
    expect(result.documentedPreSaleReconditioningCost).toBe(1000);
    expect(result.documentedAcquisitionCostBasis).toBe(43000);
    expect(result.fixedProgramMarkupRate).toBe(0.25);
    expect(result.fixedProgramMarkupAmount).toBe(10750);
    expect(result.contractorSellingPrice).toBe(53750);
    expect(result.grossEquipmentSaleProfitPerTruck).toBe(8750);
    expect(result.grossMarginPercent).toBe(16.28);
    expect(result.totalSellingValue).toBe(806250);
    expect(result.capitalDeployedForPurchases).toBe(675000);
    expect(result.grossEquipmentSaleContributionBeforeExpenses).toBe(131250);
    expect(result.valuationControl).toContain('comparable equipment');
    expect(result.profitRecognitionControl).toContain('not recurring annual revenue');
    expect(result.fixedMarkupControl).toContain('fixed program markup of exactly 25 percent');
  });


  it('derives cash price only from documented purchase plus documented pre-sale reconditioning cost', () => {
    const result = equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_auction_purchase_price: 40000, equipment_reconditioning_repairs_cost: 2000, equipment_auction_buyer_fees: 3000, equipment_transportation_cost: 1500 });
    expect(FIXED_PROGRAM_MARKUP_RATE).toBe(0.25);
    expect(result.documentedVehiclePurchaseCost).toBe(40000);
    expect(result.documentedPreSaleReconditioningCost).toBe(2000);
    expect(result.documentedAcquisitionCostBasis).toBe(42000);
    expect(result.fixedProgramMarkupAmount).toBe(10500);
    expect(result.contractorSellingPrice).toBe(52500);
    expect(result.totalLandedAcquisitionCostPerTruck).toBe(47000);
  });

  it('fails closed rather than rounding when exactly 25 percent is not cent-exact', () => {
    expect(() => equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_auction_purchase_price: 40000.01, equipment_reconditioning_repairs_cost: 2000 })).toThrow(/cent-exact fixed markup/);
    expect(() => validateFinancialScenarioPayload({ name: 'non-cent-exact', scenarioType: 'custom', inputs: { equipment_auction_purchase_price: 40000.01, equipment_reconditioning_repairs_cost: 2000 }, fleetCounts })).toThrow(/cent-exact fixed markup/);
  });

  it('keeps financed principal repayment separate from profit in the zero-interest baseline', () => {
    const financing = equipmentFinancingModel(DEFAULT_FINANCIAL_INPUTS);
    expect(financing.financedBalance).toBe(53750);
    expect(financing.totalScheduledPaymentsExcludingDownPayment).toBe(53750);
    expect(financing.totalFinancingCharges).toBe(0);
    expect(financing.effectiveAnnualRateEquivalentPercent).toBe(0);
    expect(financing.finalOutstandingBalance).toBe(0);
    expect(financing.schedule.reduce((sum, row) => sum + row.principalCents, 0)).toBe(5375000);
    expect(financing.allocationMethod).toContain('Principal repayment is never profit');
    expect(financing.legalControl).toContain('UNAPPROVED MODELING INPUT');
  });

  it('allocates configurable financing charges without treating them as approved production terms', () => {
    const financing = equipmentFinancingModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_financing_weekly_installment: 650, equipment_financing_residual_payment: 0 });
    expect(financing.totalScheduledPaymentsExcludingDownPayment).toBeGreaterThan(53750);
    expect(financing.totalFinancingCharges).toBeGreaterThan(0);
    expect(financing.effectiveAnnualRateEquivalentPercent).toBeGreaterThan(0);
    expect(financing.schedule.reduce((sum, row) => sum + row.principalCents, 0)).toBeLessThanOrEqual(5375000);
  });

  it('recomputes lower auction-discount and higher-reconditioning inputs through the fixed-markup documented-cost basis', () => {
    const base = equipmentAcquisitionModel(DEFAULT_FINANCIAL_INPUTS);
    const stressed = equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_auction_discount_percent: 20, equipment_reconditioning_repairs_cost: 5000 });
    expect(stressed.totalLandedAcquisitionCostPerTruck).toBe(55000);
    expect(stressed.documentedAcquisitionCostBasis).toBe(53000);
    expect(stressed.fixedProgramMarkupAmount).toBe(13250);
    expect(stressed.contractorSellingPrice).toBe(66250);
    expect(stressed.grossEquipmentSaleProfitPerTruck).toBe(11250);
    expect(stressed.grossEquipmentSaleProfitPerTruck).toBeGreaterThan(base.grossEquipmentSaleProfitPerTruck);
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

  it('recomputes delayed-placement, liquidity, reduced-value and early-exit stress cases independently', () => {
    const base = projectEquipmentGroupPortfolio(DEFAULT_FINANCIAL_INPUTS);
    const delayed = projectEquipmentGroupPortfolio({ ...DEFAULT_FINANCIAL_INPUTS, equipment_placement_delay_months: 6 });
    const liquidityShortage = projectEquipmentGroupPortfolio({ ...DEFAULT_FINANCIAL_INPUTS, equipment_reinvest_collections_enabled: 0, equipment_minimum_liquidity_reserve: 300000 });
    const baseWithoutReinvestment = projectEquipmentGroupPortfolio({ ...DEFAULT_FINANCIAL_INPUTS, equipment_reinvest_collections_enabled: 0 });
    const reducedValue = projectEquipmentGroupPortfolio({ ...DEFAULT_FINANCIAL_INPUTS, equipment_reinvest_collections_enabled: 0, equipment_fair_market_value: 54000, equipment_auction_purchase_price: 0 });
    const earlyExit = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_financing_term_months: 12, equipment_financing_weekly_installment: 1033.65, equipment_financing_residual_payment: 0.2 });
    const elevatedDefaults = projectEquipmentGroupPortfolio({ ...DEFAULT_FINANCIAL_INPUTS, equipment_financing_default_rate_percent: 15, equipment_financing_credit_loss_percent: 7 });
    for (const projection of [base, delayed, liquidityShortage, baseWithoutReinvestment, reducedValue, earlyExit, elevatedDefaults]) if (!projection.enabled) throw new Error('expected enabled portfolio');
    if (!base.enabled || !delayed.enabled || !liquidityShortage.enabled || !baseWithoutReinvestment.enabled || !reducedValue.enabled || !earlyExit.enabled || !elevatedDefaults.enabled) return;
    expect(Number(delayed.monthly[0]!.activeFinancedTrucks)).toBe(0);
    expect(Number((base.enabled ? base : null)?.monthly[1]?.activeFinancedTrucks ?? 0)).toBeGreaterThan(0);
    expect(liquidityShortage.fleetGrowthFundedThroughReinvestedCollectionsUnits).toBe(0);
    expect(base.fleetGrowthFundedThroughReinvestedCollectionsUnits).toBeGreaterThan(0);
    expect(Number(reducedValue.equipmentSaleProfitRecognized)).toBeLessThan(Number(baseWithoutReinvestment.equipmentSaleProfitRecognized));
    expect(Number(earlyExit.monthly[12]!.activeFinancedTrucks)).toBe(0);
    expect(Number(elevatedDefaults.expectedCreditLosses)).toBeGreaterThan(Number(base.expectedCreditLosses));
  });

  it('requires documented valuation evidence and approved term boundaries', () => {
    expect(() => equipmentAcquisitionModel({ ...DEFAULT_FINANCIAL_INPUTS, equipment_group_valuation_evidence: undefined as never })).toThrow(/documented market valuation evidence/);
    expect(() => validateEquipmentGroupAssumptions({ ...DEFAULT_FINANCIAL_INPUTS, equipment_financing_term_months: 15 })).toThrow(/12, 18, 24, 30, or 36/);
    expect(() => validateFinancialScenarioPayload({ name: 'bad', scenarioType: 'custom', inputs: { equipment_group_enabled: 1, equipment_group_valuation_evidence: undefined as never }, fleetCounts })).toThrow(/valuation evidence/);
  });

  it('exactly reconciles the required 15-truck zero-interest full-maturity regression', () => {
    const portfolio = projectEquipmentGroupPortfolio(cleanPortfolioInputs, 24);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(portfolio.capitalDeployed).toBe(675000);
    expect(portfolio.totalContractualSellingValue).toBe(806250);
    expect(portfolio.grossEquipmentSaleContribution).toBe(131250);
    expect(portfolio.equipmentSaleProfitRecognized).toBe(131250);
    expect(portfolio.principalRecovered).toBe(806250);
    expect(portfolio.actualCashCollections).toBe(806250);
    expect(portfolio.totalInstallmentCollections).toBe(806250);
    expect(portfolio.finalPrincipalBalance).toBe(0);
    expect(portfolio.endingReceivables).toBe(0);
    expect(portfolio.financingIncomeCollected).toBe(0);
    expect(portfolio.financingIncomeAccrued).toBe(0);
    expect(portfolio.cashFlow).toBe(806250);
    expect(portfolio.netOperatingProfit).toBe(131250);
    expect(portfolio.grossReturnOnAcquisitionCostPercent).toBe(19.44);
    expect(portfolio.netPresentValue).toBe(131250);
    expect(portfolio.internalRateOfReturnPercent).not.toBeNull();
    expect(portfolio.cohortReconciliations!.every((row) => Math.abs(Number(row.reconciliationDifference)) < 0.01)).toBe(true);
  });

  it('keeps unsold partial-batch trucks in inventory without installment collections', () => {
    const portfolio = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_trucks_sold_count: 10 }, 24);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(Number(portfolio.monthly[0]!.newlyPlacedTrucks)).toBe(15);
    expect(Number(portfolio.monthly[0]!.newlySoldTrucks)).toBe(10);
    expect(Number(portfolio.monthly[0]!.activeFinancedTrucks)).toBe(10);
    expect(portfolio.equipmentInventoryUnits).toBe(5);
    expect(portfolio.totalInstallmentCollections).toBe(537500);
    expect(portfolio.equipmentSaleProfitRecognized).toBe(87500);
    expect(portfolio.remainingInventoryValue).toBe(225000);
  });

  it('delays placements and moves startup-deferred installments to the end of the contractual term', () => {
    const delayed = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_placement_delay_months: 2 }, 24);
    const deferred = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_financing_startup_deferral_weeks: 8 }, 24);
    if (!delayed.enabled || !deferred.enabled) throw new Error('expected enabled portfolios');
    expect(Number(delayed.monthly[0]!.activeFinancedTrucks)).toBe(0);
    expect(Number(delayed.monthly[1]!.activeFinancedTrucks)).toBe(0);
    expect(Number(delayed.monthly[2]!.activeFinancedTrucks)).toBe(15);
    expect(Number(deferred.monthly[0]!.scheduledPayments)).toBe(0);
    expect(Number(deferred.monthly[1]!.scheduledPayments)).toBe(0);
    expect(Number(deferred.monthly[2]!.scheduledPayments)).toBeGreaterThan(0);
    expect(deferred.totalInstallmentCollections).toBe(806250);
    expect(deferred.finalPrincipalBalance).toBe(0);
  });

  it('collects balloon payments and final rounding adjustments through the actual schedule', () => {
    const portfolio = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_financing_weekly_installment: 400, equipment_financing_residual_payment: 23000 }, 24);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(Number(portfolio.monthly[23]!.scheduledPayments)).toBeGreaterThan(300000);
    expect(portfolio.finalPrincipalBalance).toBe(0);
    expect(portfolio.endingReceivables).toBe(0);
    expect(portfolio.principalRecovered).toBe(806250);
    expect(Number(portfolio.financingIncomeCollected)).toBeCloseTo(Number(portfolio.financingIncomeAccrued), 2);
  });

  it('models financing-disabled sales as cash sales without financing receivables', () => {
    const portfolio = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_financing_enabled: 0 }, 24);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(portfolio.cashSaleCollections).toBe(806250);
    expect(portfolio.totalInstallmentCollections).toBe(0);
    expect(portfolio.outstandingPrincipal).toBe(0);
    expect(portfolio.endingReceivables).toBe(0);
    expect(Number(portfolio.monthly[0]!.activeFinancedTrucks)).toBe(0);
    expect(portfolio.cashFlow).toBe(806250);
  });

  it('separates expected defaults, delayed recoveries, write-offs and unpaid principal', () => {
    const portfolio = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_financing_default_rate_percent: 10, equipment_financing_credit_loss_percent: 50 }, 25);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(portfolio.delinquencyModeledAmount).toBeCloseTo(80625, 2);
    expect(portfolio.expectedCreditLosses).toBeCloseTo(40312.54, 2);
    expect(portfolio.recoveryProceeds).toBeCloseTo(40312.46, 2);
    expect(portfolio.principalRecovered).toBeCloseTo(765937.46, 2);
    expect(portfolio.finalPrincipalBalance).toBe(0);
    expect(portfolio.endingReceivables).toBe(0);
    expect(portfolio.cashFlow).toBeCloseTo(765937.46, 2);
    expect(portfolio.cohortReconciliations!.every((row) => Math.abs(Number(row.reconciliationDifference)) < 0.01)).toBe(true);
  });

  it('enforces capital limits, liquidity reserves, external funding and reinvestment independently', () => {
    const insufficient = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_initial_acquisition_capital: 500000 }, 24);
    const externallyFunded = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_initial_acquisition_capital: 500000, equipment_external_funding_available: 200000 }, 24);
    const reserveLimited = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_minimum_liquidity_reserve: 100000 }, 24);
    const reinvested = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_reinvest_collections_enabled: 1 }, 24);
    for (const portfolio of [insufficient, externallyFunded, reserveLimited, reinvested]) if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    if (!insufficient.enabled || !externallyFunded.enabled || !reserveLimited.enabled || !reinvested.enabled) return;
    expect(insufficient.capitalDeployed).toBe(495000);
    expect(insufficient.capitalShortfallAlerts!.length).toBeGreaterThan(0);
    expect(externallyFunded.capitalDeployed).toBe(675000);
    expect(externallyFunded.externalFundingUsed).toBe(175000);
    expect(reserveLimited.capitalDeployed).toBe(540000);
    expect(reserveLimited.capitalShortfallAlerts!.length).toBeGreaterThan(0);
    expect(reinvested.fleetGrowthFundedThroughReinvestedCollectionsUnits).toBeGreaterThan(0);
    expect(reinvested.capitalDeployed).toBeGreaterThan(675000);
  });

  it('collects configured early payoff without treating it as financing income or profit', () => {
    const portfolio = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_financing_early_payoff_month: 6 }, 24);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(Number(portfolio.monthly[5]!.earlyPayoffCollections)).toBeGreaterThan(0);
    expect(Number(portfolio.monthly[6]!.installmentCollections)).toBe(0);
    expect(portfolio.principalRecovered).toBe(806250);
    expect(portfolio.financingIncomeCollected).toBe(0);
    expect(portfolio.netOperatingProfit).toBe(131250);
  });

  it('returns null rather than an arbitrary IRR when cash flows have no valid sign-changing solution', () => {
    const portfolio = projectEquipmentGroupPortfolio({ ...cleanPortfolioInputs, equipment_trucks_purchased_count: 0, equipment_trucks_sold_count: 0, equipment_initial_acquisition_capital: 0 }, 24);
    if (!portfolio.enabled) throw new Error('expected enabled portfolio');
    expect(portfolio.internalRateOfReturnPercent).toBeNull();
  });

});
