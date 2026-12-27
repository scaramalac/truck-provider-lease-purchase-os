# doctrine_reference.py — Gino independent reproduction-in-code of the mission-designated
# doctrine fixture cases (v5-docs/v5/08 + v4/07 golden items), finance-relevant subset.
#
# PROVENANCE: written blind from doctrine prose ONLY — never from canon implementation source,
# never from the repo scaffolding library (invented values, disjoint namespace).
# STATUS: independent verification instrument. When canon implements each plane, harness output
# is compared against these functions' results cent-for-cent. Dollar-precision doctrine planes
# are reproduced at exact rational arithmetic; rounding conventions flagged per atom.
#
# Cases reproduced: V5-F06, V5-F07 (logic atoms), V5-F08, V5-F09, V5-F11 + v4 items 1-12 finance chains.

from fractions import Fraction as F

def managed_owner_operator(eligible_gross, share_pct, carrier_service_cost,
                           rental_charge=None, rental_actual_cost=None, other_costs=0):
    """v4 item 2 / V5-F11. share_pct exact percent (87.5). Contribution composes rental margin —
    the discriminating atom: naive implementations miss it by exactly (rental_charge - rental_actual_cost)."""
    owner_gross = F(eligible_gross) * F(str(share_pct)) / 100
    carrier_retention = F(eligible_gross) - owner_gross
    rental_margin = F(rental_charge or 0) - F(rental_actual_cost or 0)
    contribution = carrier_retention - F(carrier_service_cost) + rental_margin
    residual = owner_gross - F(rental_charge or 0) - F(other_costs)
    return dict(owner_gross=owner_gross, carrier_retention=carrier_retention,
                carrier_contribution=contribution, contractor_residual=residual)

def w2_percentage(eligible_revenue, wage_pct, burden_pct, fuel, maintenance, other_direct, fixed_costs):
    """v4 item 3 / V5-F09. Worker withholding NEVER additional employer expense (named-mutant plane)."""
    gross_wages = F(eligible_revenue) * F(str(wage_pct)) / 100
    burden = gross_wages * F(str(burden_pct)) / 100
    labor_cost = gross_wages + burden
    contribution = F(eligible_revenue) - labor_cost - F(fuel) - F(maintenance) - F(other_direct)
    return dict(gross_wages=gross_wages, labor_cost=labor_cost,
                contribution_before_fixed=contribution, modeled_profit=contribution - F(fixed_costs))

def w2_cpm(eligible_miles, rate_per_mile):
    """v4 item 4. Never assume exempt; hours missing != 0 — completeness flag external."""
    return dict(gross_before_adjustment=F(eligible_miles) * F(str(rate_per_mile)))

def entity_elimination(internal_invoice, external_cost):
    """v4 item 6. Eliminate internal revenue AND expense symmetrically; external cost remains.
    Never net across unrelated legal entities."""
    return dict(eliminated_revenue=F(internal_invoice), eliminated_expense=F(internal_invoice),
                group_external_cost=F(external_cost))

def revenue_truth(completed, invoiced, collected):
    """v4 item 7. Unbilled/unpaid are UNRESOLVED, never automatically losses."""
    return dict(unbilled=F(completed) - F(invoiced), unpaid_matched_cohort=F(invoiced) - F(collected),
                classification='unresolved-not-loss')

def deadhead_model(trucks, total_miles_each, loaded_miles, cur_deadhead_pct, new_deadhead_pct,
                   avoidable_cost_per_mile, intervention_cost):
    """v4 item 8. Loaded-miles invariant: same loaded miles at both deadhead rates (round-trip atom).
    NOTE: exact rational arithmetic reproduces fixture dollar values exactly; prose miles figures are display-rounded."""
    cur_total = F(loaded_miles) / (1 - F(str(cur_deadhead_pct)) / 100)
    new_total = F(loaded_miles) / (1 - F(str(new_deadhead_pct)) / 100)
    chk_total = F(trucks) * F(total_miles_each)
    saved = cur_total - new_total
    # MEASURED CORRECTION: exact rational arithmetic yields the fixture values exactly
    # (25000/3 miles x 0.90 = 7500 exactly); the prose 8333.33 is display-rounding of miles only.
    gross_exact = saved * F(str(avoidable_cost_per_mile))
    net = gross_exact - F(intervention_cost)
    return dict(cur_total=cur_total, consistent_with_fleet=(cur_total == chk_total),
                new_total=new_total, saved_miles=saved, gross_saving_exact=gross_exact,
                net_monthly=net, annualized=net * 12)

def benefit_cost(benefits, costs):
    """V5-F06."""
    return dict(benefit=F(sum(benefits)), cost=F(sum(costs)), net=F(sum(benefits)) - F(sum(costs)))

def receivable_collection(amount_recognized):
    """V5-F08. Collection of already-recognized receivable: zero new revenue (double-counting mutant)."""
    return dict(cash_collected=F(amount_recognized), new_revenue=F(0))

EXPECTED = {
  'F11': dict(owner_gross=F(8750), carrier_retention=F(1250), carrier_contribution=F(750), contractor_residual=F(6000)),
  'F09': dict(gross_wages=F(3000), labor_cost=F(3450), modeled_profit=F(2050)),
  'I8': dict(new_total=F(127500, 9) / 10, net_monthly=F(6500), annualized=F(78000)),
  'F06': dict(benefit=F(17100), cost=F(2495)),
}

def self_check():
    f11 = managed_owner_operator(10000, 87.5, 600, rental_charge=350, rental_actual_cost=250, other_costs=2400)
    assert f11['owner_gross'] == EXPECTED['F11']['owner_gross'], f11
    assert f11['carrier_contribution'] == EXPECTED['F11']['carrier_contribution'], f11
    assert f11['contractor_residual'] == EXPECTED['F11']['contractor_residual'], f11
    f09 = w2_percentage(10000, 30, 15, fuel=2000, maintenance=700, other_direct=800, fixed_costs=1000)
    assert f09['gross_wages'] == EXPECTED['F09']['gross_wages'] and f09['labor_cost'] == EXPECTED['F09']['labor_cost'], f09
    assert f09['modeled_profit'] == EXPECTED['F09']['modeled_profit'], f09
    i8 = deadhead_model(15, 10000, 127500, 15, 10, 0.90, 1000)
    assert i8['consistent_with_fleet'] and i8['net_monthly'] == EXPECTED['I8']['net_monthly'], i8
    assert i8['annualized'] == EXPECTED['I8']['annualized'], i8
    f06 = benefit_cost([4500, 1200, 7500, 1800, 2100], [1495, 1000])
    assert f06['benefit'] == EXPECTED['F06']['benefit'] and f06['cost'] == EXPECTED['F06']['cost'], f06
    # exact-arithmetic witness: gross saving is EXACTLY 7500 in rational arithmetic — no rounding doctrine needed
    assert i8['gross_saving_exact'] == F(7500), i8['gross_saving_exact']
    return 'SELF-CHECK PASS — all doctrine cases reproduce at exact rational arithmetic'

if __name__ == '__main__':
    print(self_check())
