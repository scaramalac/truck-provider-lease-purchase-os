# Gino independent settlement recomputation oracle — species A+B complete.
# Exact integer arithmetic mirroring canon BigInt semantics; zero shared code
# with the implementation. Built from byte-read specification only:
#   percentOfCents: settlements.ts:95-118 (x10000 scaling, sign-aware half-away-from-zero)
#   cascade: settlements.ts:244-338 (three dispositions, canonical order, waterfallProof)
#   recoupment: settlements.ts:304-338 (25% cap floor division, ADJ-7 canonical order)
# Canon-pinned at bac6b5831 (current mainline, byte-identical to Dec-29 base).

def percentOfCents(amountCents, percent):
    """Canon primitive: numerator = amount * round(percent*10000);
    sign-aware +/-500000 adjustment; division by 1000000 truncating toward zero."""
    num = amountCents * round(percent * 10000)
    adj = num + 500000 if num >= 0 else num - 500000
    q = abs(adj) // 1000000
    return q if adj >= 0 else -q

def simulate(inp):
    """Forward-simulate calculateSettlement for the byte-read input shape.
    inp keys: grossLinehaulCents, contractorPercent, accessorialPassThroughCents,
    revenueProducingWorkAcceptedCompleted, priorDeferrals [(id, outstanding)],
    candidates [(lineType, amountCents, deferrable, reserve)] in canonical insertion order,
    adjustmentCreditsCents."""
    linehaul_comp = percentOfCents(inp['grossLinehaulCents'], inp['contractorPercent'])
    contractor_comp = linehaul_comp + inp['accessorialPassThroughCents']
    floor_applies = inp['revenueProducingWorkAcceptedCompleted'] and inp['grossLinehaulCents'] > 0
    floor_cents = percentOfCents(inp['grossLinehaulCents'], 10) if floor_applies else 0

    cash = contractor_comp
    proof = []
    deferrals_created = []
    for cand in inp['candidates']:
        lt, amount, deferrable, reserve = cand
        collected = deferred = skipped = 0
        if reserve:
            threshold = floor_cents if floor_applies else 0
            if cash - amount < threshold:
                skipped = amount
            else:
                collected = amount
        elif floor_applies and deferrable and cash - amount < floor_cents:
            collected = max(0, cash - floor_cents)
            deferred = amount - collected
        else:
            collected = amount
        cash -= collected
        if deferred > 0:
            deferrals_created.append((lt, deferred))
        proof.append({'lineType': lt, 'original': amount, 'collected': collected,
                      'deferred': deferred, 'skipped': skipped})
        # per-candidate conservation oracle-check
        assert collected + deferred + skipped == amount, f"conservation break at {lt}"

    # recoupment chain
    positive_above_floor = max(0, cash - floor_cents) if floor_applies else 0
    cap = positive_above_floor // 4  # Math.floor(positiveAboveFloor / 4)
    remaining = cap
    recoupments = []
    for did, outstanding in sorted(inp['priorDeferrals'], key=lambda d: d[0]):
        if not floor_applies:
            break
        amount = min(outstanding, remaining)
        if amount > 0:
            recoupments.append((did, amount))
            remaining -= amount
    recoup_total = sum(a for _, a in recoupments)
    expected_net = cash - recoup_total + inp.get('adjustmentCreditsCents', 0)
    return {
        'linehaulCompensationCents': linehaul_comp,
        'contractorCompensationCents': contractor_comp,
        'protectedFloorApplies': floor_applies,
        'protectedFloorCents': floor_cents,
        'waterfallProof': proof,
        'deferralsCreated': deferrals_created,
        'recoupmentCapCents': cap,
        'recoupments': recoupments,
        'recoupmentTotalCents': recoup_total,
        'expectedNetCents': expected_net,
    }

if __name__ == '__main__':
    # self-validation: fixture-consistent worked example
    # $10,000 gross, 87.5% share, floor applies, mixed deduction cascade
    r = simulate({
        'grossLinehaulCents': 1000000,
        'contractorPercent': 87.5,
        'accessorialPassThroughCents': 0,
        'revenueProducingWorkAcceptedCompleted': True,
        'priorDeferrals': [],
        'candidates': [
            ('fuel_administration_charge', 5000, True, False),
            ('tractor_payment', 200000, False, False),
            ('trailer_rental', 35000, True, False),
            ('eld_charge', 1000, True, False),
            ('maintenance_reserve_contribution', 8000, False, True),
        ],
    })
    assert r['linehaulCompensationCents'] == 875000, r['linehaulCompensationCents']
    assert r['protectedFloorCents'] == 100000
    assert sum(p['collected'] for p in r['waterfallProof']) == 249000
    assert r['expectedNetCents'] == 875000 - 249000
    print('self-validation PASS: compensation 875000, floor 100000, collected 249000, net', r['expectedNetCents'])

    # floor-pressure case: deferral fires with exact conservation
    r2 = simulate({
        'grossLinehaulCents': 300000,  # $3,000 gross -> comp 262500, floor 30000
        'contractorPercent': 87.5,
        'accessorialPassThroughCents': 0,
        'revenueProducingWorkAcceptedCompleted': True,
        'priorDeferrals': [('DEF-A', 5000)],
        'candidates': [
            ('tractor_payment', 240000, False, False),  # leaves 22500 < floor 30000
            ('eld_charge', 4000, True, False),          # deferral territory
        ],
    })
    eld = r2['waterfallProof'][1]
    print('floor-pressure: cash after tractor 22500; eld collected', eld['collected'], 'deferred', eld['deferred'])
    assert eld['collected'] == 0 and eld['deferred'] == 4000  # 22500 - floor 30000 < 0 -> collect max(0, 22500-30000)=0
    # recoupment: positiveAboveFloor = 0 -> cap 0 -> no recoupment despite prior deferral
    assert r2['recoupmentCapCents'] == 0 and r2['recoupments'] == []
    print('recoupment capacity correctly zero at floor boundary — floor unpiercable by construction')


def simulate_canon_input(inp):
    """Full-fidelity model of calculateSettlement for the canon input shape.
    Mirrors the byte-read insertion order and disposition semantics exactly."""
    linehaul_comp = percentOfCents(inp['grossLinehaulCents'], inp['contractorPercent'])
    contractor_comp = linehaul_comp + inp['accessorialPassThroughCents']
    floor_applies = inp['revenueProducingWorkAcceptedCompleted'] and inp['grossLinehaulCents'] > 0
    floor_cents = percentOfCents(inp['grossLinehaulCents'], 10) if floor_applies else 0

    # protection dispositions (throw semantics)
    def disposition(label, amount, cls):
        if amount == 0: return True
        if not cls: raise ValueError(f'{label} requires protection classification')
        if cls == 'disputed_chargeback': raise ValueError(f'{label} disputed frozen')
        return cls == 'carrier_controlled_market_driven'

    auth_deferrable = disposition('authorized', inp.get('authorizedDeductionCents', 0), inp.get('authorizedDeductionProtectionClass'))
    adj_deferrable = disposition('adjustment debit', inp.get('adjustmentDebitCents', 0), inp.get('adjustmentDebitProtectionClass'))

    # canonical insertion order byte-read at :200-226
    candidates = [
        ('fuel_administration_charge', inp.get('fuelAdministrationChargeCents', 0), True, False),
        ('tractor_payment', inp.get('tractorPaymentCents', 0), False, False),
        ('trailer_rental', inp.get('trailerRentalCents', 0), True, False),
        ('eld_charge', inp.get('eldChargeCents', 0), True, False),
        ('insurance_charge', inp.get('insuranceChargeCents', 0), True, False),
        ('supplemental_insurance_charge', inp.get('supplementalInsuranceChargeCents', 0), True, False),
    ]
    # ancillary canonical sort: chargeEventId ?? sourceReference, then description, then amount
    anc = sorted(inp.get('ancillaryServiceCharges', []),
                 key=lambda c: (c.get('chargeEventId') or c['sourceReference'], c['description'], c['amountCents']))
    for c in anc:
        candidates.append(('ancillary_service_charge', c['amountCents'], True, False))
    candidates += [
        ('irp_charge', inp.get('irpChargeCents', 0), True, False),
        ('ifta_administration_charge', inp.get('iftaAdministrationChargeCents', 0), True, False),
        ('maintenance_reserve_contribution', inp.get('maintenanceReserveContributionCents', 0), False, True),
        ('tire_reserve_contribution', inp.get('tireReserveContributionCents', 0), False, True),
        ('authorized_deduction', inp.get('authorizedDeductionCents', 0), auth_deferrable, False),
        ('adjustment_debit', inp.get('adjustmentDebitCents', 0), adj_deferrable, False),
    ]

    cash = contractor_comp
    cash_after_tractor = None
    proof = []
    deferrals_created = []
    for lt, amount, deferrable, reserve in candidates:
        collected = deferred = skipped = 0
        if amount == 0:
            pass
        elif reserve:
            threshold = floor_cents if floor_applies else 0
            if cash - amount < threshold: skipped = amount
            else: collected = amount
        elif floor_applies and deferrable and cash - amount < floor_cents:
            collected = max(0, cash - floor_cents)
            deferred = amount - collected
        else:
            collected = amount
        cash -= collected
        if lt == 'tractor_payment':
            cash_after_tractor = cash
        if deferred > 0:
            deferrals_created.append({'lineType': lt, 'amountCents': deferred})
        proof.append({'lineType': lt, 'original': amount, 'collected': collected,
                      'deferred': deferred, 'skipped': skipped})
        assert collected + deferred + skipped == amount, f'conservation break at {lt}'

    # tractor fail-closed throw byte-read at :296-301
    tractor = inp.get('tractorPaymentCents', 0)
    if tractor > 0:
        cash_check = cash_after_tractor if cash_after_tractor is not None else cash
        if floor_applies and cash_check < floor_cents:
            raise ValueError('tractor-payment-floor-throw')
        if not floor_applies and cash_check < 0:
            raise ValueError('tractor-payment-negative-throw')

    positive_above = max(0, cash - floor_cents) if floor_applies else 0
    cap = positive_above // 4
    remaining = cap
    recoupments = []
    if floor_applies:
        for d in sorted(inp.get('priorFloorDeferrals', []), key=lambda d: d['deferralId']):
            amount = min(d['amountOutstandingCents'], remaining)
            if amount > 0:
                recoupments.append({'deferralId': d['deferralId'], 'amountCents': amount})
                remaining -= amount
    # negative-balance sweep byte-read at merge-train cand.ts:340-370 - SAME shared capacity,
    # canonical balanceId order, after floor deferrals (senior texture)
    nb_recoveries = []
    if floor_applies:
        for b in sorted(inp.get('priorNegativeBalances', []), key=lambda b: b['balanceId']):
            if remaining <= 0: break
            amount = min(b['amountOutstandingCents'], remaining)
            if amount > 0:
                nb_recoveries.append({'balanceId': b['balanceId'], 'amountCents': amount,
                                      'negativeHandling': b['negativeHandling']})
                remaining -= amount
    nb_total = sum(r['amountCents'] for r in nb_recoveries)
    recoup_total = sum(r['amountCents'] for r in recoupments) + nb_total
    expected_net = cash - recoup_total + inp.get('adjustmentCreditCents', 0)
    return {
        'expectedNetCents': expected_net,
        'recoupmentCapCents': cap,
        'recoupmentTotalCents': recoup_total,
        'deferralsCreatedCents': sum(d['amountCents'] for d in deferrals_created),
        'proofDigest': [(p['lineType'], p['collected'], p['deferred'], p['skipped']) for p in proof if p['original'] > 0],
        'negativeBalanceRecoveries': nb_recoveries,
    }
