import { describe, expect, it } from 'vitest';
import { DEFAULT_FINANCIAL_INPUTS, type FinancialInputs } from '@/lib/finance/engine';
import type { EquipmentGroupInputShape } from '@/lib/finance/equipment-group';

// Compile-time proof that the composed FinancialInputs still carries every
// EquipmentGroupInputShape field at an identical type: if the intersection
// dropped, renamed, or retyped any of the 32 equipment_* fields, this
// assignment fails typechecking (validated by tsc --noEmit, which includes
// the tests/ tree).
const financialInputsRemainAssignableToEquipmentShape: EquipmentGroupInputShape = null as unknown as FinancialInputs;
void financialInputsRemainAssignableToEquipmentShape;

const EQUIPMENT_GROUP_SHAPE_KEYS = [
  'equipment_group_enabled',
  'equipment_trucks_purchased_count',
  'equipment_trucks_sold_count',
  'equipment_initial_acquisition_capital',
  'equipment_fair_market_value',
  'equipment_auction_discount_percent',
  'equipment_auction_purchase_price',
  'equipment_auction_buyer_fees',
  'equipment_transportation_cost',
  'equipment_inspection_certification_cost',
  'equipment_reconditioning_repairs_cost',
  'equipment_taxes_title_cost',
  'equipment_inventory_holding_cost',
  'equipment_depreciation_before_placement',
  'equipment_placement_delay_months',
  'equipment_monthly_holding_cost_per_truck',
  'equipment_financing_enabled',
  'equipment_financing_down_payment',
  'equipment_financing_term_months',
  'equipment_financing_weekly_installment',
  'equipment_financing_startup_deferral_weeks',
  'equipment_financing_interest_rate_percent',
  'equipment_financing_residual_payment',
  'equipment_financing_early_payoff_month',
  'equipment_financing_default_rate_percent',
  'equipment_financing_credit_loss_percent',
  'equipment_financing_cost_of_capital_percent',
  'equipment_financing_repossession_recovery_cost_per_default',
  'equipment_reinvest_collections_enabled',
  'equipment_minimum_liquidity_reserve',
  'equipment_external_funding_available'
] as const;

describe('FinancialInputs composition with EquipmentGroupInputShape', () => {
  it('default inputs carry all 31 required equipment-group shape keys with numeric values', () => {
    for (const key of EQUIPMENT_GROUP_SHAPE_KEYS) {
      expect(typeof (DEFAULT_FINANCIAL_INPUTS as Record<string, unknown>)[key], key).toBe('number');
    }
  });

  it('default inputs still carry the non-shape equipment P&L cost field', () => {
    expect(typeof DEFAULT_FINANCIAL_INPUTS.equipment_recovery_remarketing_cost_annual).toBe('number');
  });
});
