#!/usr/bin/env python3
# Gino independent verification harness — v5 golden fixture scaffold (12 cases).
# Independent derivation: doctrine rules re-implemented from tests/fixtures/v5/07_Golden_Fixtures.md
# specification text ONLY. No product code read, no oracle content. Integer-cent arithmetic throughout.
# Verification question: are the scaffold's declared expected values exactly derivable from declared inputs
# under the doctrine rules? (Internal-consistency verification of the scaffold itself, pre-adapter.)
import json, sys

def pct(linehaul_cents, bp):
    # exact integer arithmetic: numerator must divide exactly; scaffold cases chosen so.
    num = linehaul_cents * bp
    assert num % 10000 == 0, f"non-exact bp product {num} — rounding doctrine unspecified"
    return num // 10000

results = []
def check(cid, field, got, want):
    ok = got == want
    results.append((cid, field, got, want, ok))
    return ok

d = json.load(open('tests/fixtures/v5/08_Reference_Test_Fixtures.json', encoding='utf-8-sig'))
for c in d['cases']:
    i, e, cid = c['inputs'], c['expected'], c['id']
    dom = c['domain']
    if dom == 'lp-regression':
        gp = pct(i['linehaulCents'], i['percentageBasisPoints'])
        check(cid, 'grossPercentageCents', gp, e['grossPercentageCents'])
        gross = gp + i['fuelSurchargeCents'] + i['accessorialCents']
        check(cid, 'grossCompensationCents', gross, e['grossCompensationCents'])
        td = sum(x['amountCents'] for x in i['deductions'])
        check(cid, 'totalDeductionsCents', td, e['totalDeductionsCents'])
        check(cid, 'netSettlementCents', max(0, gross - td), e['netSettlementCents'])  # doctrine 2: floor at zero
    elif dom == 'managed-oo-math':
        miles = i['loadedMiles'] + i['deadheadMiles'] if i['cpmMileageBasis'] == 'dispatched_total' else i['loadedMiles']
        cpmc = miles * i['baseCpmCents']
        check(cid, 'cpmComponentCents', cpmc, e['cpmComponentCents'])
        pc = pct(i['linehaulCents'], i['percentageBasisPoints'])
        check(cid, 'percentageComponentCents', pc, e['percentageComponentCents'])
        check(cid, 'grossCompensationCents', cpmc + pc, e['grossCompensationCents'])
    elif dom == 'w2-percentage':
        w = pct(i['linehaulCents'], i['percentageBasisPoints'])
        check(cid, 'grossWagesCents', w, e['grossWagesCents'])
        check(cid, 'deductionsCents', 0, e['deductionsCents'])
        check(cid, 'netWagesCents', w, e['netWagesCents'])
    elif dom == 'w2-cpm':
        pm = i['loadedMiles'] if i['cpmMileageBasis'] == 'loaded_only' else i['loadedMiles'] + i['deadheadMiles']
        check(cid, 'paidMiles', pm, e['paidMiles'])
        w = pm * i['cpmCents']
        check(cid, 'grossWagesCents', w, e['grossWagesCents'])
        check(cid, 'netWagesCents', w, e['netWagesCents'])
    elif dom == 'observed-1099':
        g = pct(i['linehaulCents'], i['percentageBasisPoints'])
        check(cid, 'grossCompensationCents', g, e['grossCompensationCents'])
        check(cid, 'withholdingCents', 0, e['withholdingCents'])
        check(cid, 'netSettlementCents', g, e['netSettlementCents'])
    elif dom == 'entity-consolidation-elimination':
        ext = sum(x['externalRevenueCents'] for x in i['entities'])
        ic = sum(x['intercompanyRevenueCents'] for x in i['entities'])
        check(cid, 'consolidatedExternalRevenueCents', ext, e['consolidatedExternalRevenueCents'])
        check(cid, 'eliminatedIntercompanyCents', ic, e['eliminatedIntercompanyCents'])
        check(cid, 'consolidatedReportedRevenueCents', ext, e['consolidatedReportedRevenueCents'])
    elif dom == 'revenue-truth':
        lh = sum(x['amountCents'] for x in i['components'] if x['kind'] == 'linehaul')
        nonpct = sum(x['amountCents'] for x in i['components'] if x['kind'] != 'linehaul')
        check(cid, 'percentageBearingBaseCents', lh, e['percentageBearingBaseCents'])
        check(cid, 'nonPercentageBearingCents', nonpct, e['nonPercentageBearingCents'])
        check(cid, 'componentSumEqualsInvoice', sum(x['amountCents'] for x in i['components']) == i['invoiceTotalCents'], e['componentSumEqualsInvoice'])
    elif dom == 'deadhead':
        if 'loadedCpmCents' in i:
            lc = i['loadedMiles'] * i['loadedCpmCents']; dc = i['deadheadMiles'] * i['deadheadCpmCents']
            check(cid, 'loadedComponentCents', lc, e['loadedComponentCents'])
            check(cid, 'deadheadComponentCents', dc, e['deadheadComponentCents'])
            check(cid, 'grossWagesCents', lc + dc, e['grossWagesCents'])
        else:
            check(cid, 'paidMiles', i['loadedMiles'], e['paidMiles'])
            check(cid, 'unpaidDeadheadMiles', i['deadheadMiles'], e['unpaidDeadheadMiles'])
            check(cid, 'grossWagesCents', i['loadedMiles'] * i['cpmCents'], e['grossWagesCents'])
    elif dom == 'effective-dated-splits':
        if 'rateSchedule' in i:
            tot = 0
            for si, seg in enumerate(i['mileageSegments']):
                rate = max((r for r in i['rateSchedule'] if r['effectiveFrom'] <= seg['segmentDate']), key=lambda r: r['effectiveFrom'])
                cents = seg['loadedMiles'] * rate['cpmCents']
                tot += cents
                check(cid, f'segment{chr(65+si)}Cents', cents, e[f'segment{chr(65+si)}Cents'])
            check(cid, 'grossWagesCents', tot, e['grossWagesCents'])
            check(cid, 'blendedRateUsed', False, e['blendedRateUsed'])
        else:
            tot = 0
            for si, seg in enumerate(i['segments']):
                m = max((r for r in i['modelSchedule'] if r['effectiveFrom'] <= seg['segmentDate']), key=lambda r: r['effectiveFrom'])
                if m['model'] == 'w2_percentage':
                    cents = pct(seg['linehaulCents'], m['percentageBasisPoints'])
                else:
                    cents = seg['loadedMiles'] * m['cpmCents']
                tot += cents
                check(cid, f'segment{chr(65+si)}Cents', cents, e[f'segment{chr(65+si)}Cents'])
            check(cid, 'grossWagesCents', tot, e['grossWagesCents'])
            check(cid, 'crossModelBlendingUsed', False, e['crossModelBlendingUsed'])

npass = sum(1 for r in results if r[4]); ntot = len(results)
print(f"RESULT: {npass}/{ntot} field-level recomputations EXACT")
fails = [r for r in results if not r[4]]
for cid, f, got, want, _ in fails:
    print(f"  FAIL {cid}.{f}: derived {got} != declared {want}")
casecov = sorted(set(r[0] for r in results))
print(f"per-class coverage: {len(casecov)}/12 cases exercised — {', '.join(casecov)}")
sys.exit(0 if not fails and len(casecov) == 12 else 1)
