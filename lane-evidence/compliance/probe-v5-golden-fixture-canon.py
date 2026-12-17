from pathlib import Path
from decimal import Decimal
import hashlib
import json
import re
import sys
from datetime import datetime, timezone

REFERENCE_PATH = Path('C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json')
GOLDEN_SPEC_PATH = Path('C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md')
QA_REFERENCE_SHA256 = '706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c'
QA_GOLDEN_SHA256 = '535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3'
EXPECTED_IDS = [f'V5-F{index:02d}' for index in range(1, 13)]

results = []

def D(value) -> Decimal:
    return Decimal(str(value))

def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()

def check(case_id: str, label: str, ok: bool) -> None:
    results.append({'caseId': case_id, 'check': label, 'status': 'pass' if ok else 'fail'})

def expectation(case):
    merged = dict(case.get('expected') or {})
    for key, value in case.items():
        if key.startswith('expected_'):
            merged[key[len('expected_'):]] = value
    return merged

def numlist(expr: str):
    return [Decimal(part.replace(',', '')) for part in re.findall(r'\d+(?:,\d{3})*(?:\.\d+)?', expr)]

def main() -> int:
    raw_reference = REFERENCE_PATH.read_text(encoding='utf-8')
    raw_golden = GOLDEN_SPEC_PATH.read_text(encoding='utf-8')
    reference_hash = hashlib.sha256(raw_reference.encode('utf-8')).hexdigest()
    golden_hash = hashlib.sha256(raw_golden.encode('utf-8')).hexdigest()
    document = json.loads(raw_reference)
    cases = {case['id']: case for case in document['cases']}

    check('SOURCE', 'reference fixture hash matches QA-recorded approved source identity', reference_hash == QA_REFERENCE_SHA256)
    check('SOURCE', 'golden doctrine hash matches QA-recorded approved source identity', golden_hash == QA_GOLDEN_SHA256)
    check('SOURCE', 'exact V5-F01..F12 case coverage', sorted(cases) == EXPECTED_IDS)
    check('SOURCE', 'reference fixture is explicitly synthetic', 'synthetic' in document.get('status', '').lower())
    check('SOURCE', 'golden doctrine is explicitly synthetic', 'synthetic' in raw_golden.splitlines()[0].lower())

    case = cases['V5-F01']
    expected = expectation(case)
    slash = re.search(r'^([\d/]+) standard', case['description'])
    increments = [Decimal(part) for part in slash.group(1).split('/')] if slash else []
    cumulative = [D(value) for value in expected.get('cumulative', [])]
    running = []
    total = Decimal('0')
    for increment in increments:
        total += increment
        running.append(total)
    check('V5-F01', 'cumulative recipe counts equal ordered increment prefixes', cumulative == running)
    check('V5-F01', 'marketplace increment is separately counted', bool(increments) and D(expected.get('marketplace')) == increments[-1])

    case = cases['V5-F02']
    expected = expectation(case)
    inputs = [D(value) for value in case.get('inputs', [])]
    monthly = D(expected.get('monthly_usd'))
    check('V5-F02', 'monthly total equals exact sum of plan and add-on inputs', monthly == sum(inputs, Decimal('0')))
    check('V5-F02', 'annual total equals monthly times twelve', D(expected.get('annual_usd')) == monthly * Decimal('12'))

    case = cases['V5-F03']
    expected = expectation(case)
    core_mrr = D(expected.get('core_mrr'))
    addon_mrr = D(expected.get('addon_mrr'))
    check('V5-F03', 'core ARR equals core MRR times twelve', D(expected.get('core_arr')) == core_mrr * Decimal('12'))
    check('V5-F03', 'combined annualized total equals core plus add-on MRR times twelve', D(expected.get('combined_annualized')) == (core_mrr + addon_mrr) * Decimal('12'))
    check('V5-F03', 'blended monthly value uses the stated customer mix denominator', D(expected.get('blended_monthly')) == (core_mrr + addon_mrr) / Decimal('1000'))

    case = cases['V5-F04']
    expected = expectation(case)
    share_match = re.search(r'(\d+(?:\.\d+)?)% platform share', case['description'])
    share_rate = Decimal(share_match.group(1)) / Decimal('100') if share_match else Decimal('-1')
    check('V5-F04', 'platform share equals described rate times GMV before adjustments', D(expected.get('share_before_adjustments')) == D(expected.get('gmv')) * share_rate)

    case = cases['V5-F05']
    expected = expectation(case)
    check('V5-F05', 'verified single business effect is the only billable external action', D(expected.get('billable_external_actions')) == Decimal('1'))

    case = cases['V5-F06']
    expected = expectation(case)
    econ = re.search(r'Benefit ([\d+]+); cost ([\d+]+)', case['description'])
    benefit_parts = numlist(econ.group(1)) if econ else []
    cost_parts = numlist(econ.group(2)) if econ else []
    gross = sum(benefit_parts, Decimal('0'))
    cost = sum(cost_parts, Decimal('0'))
    net = gross - cost
    check('V5-F06', 'gross economic benefit equals itemized benefit sum', D(expected.get('gross_economic_benefit')) == gross)
    check('V5-F06', 'net economic benefit equals gross minus itemized cost', D(expected.get('net_economic_benefit')) == net)
    check('V5-F06', 'annualized value equals sustained monthly net times twelve', D(expected.get('annualized_if_sustained')) == net * Decimal('12'))
    check('V5-F06', 'capacity value remains separately labeled and is not additional cash benefit', bool(benefit_parts) and D(expected.get('capacity_value_not_necessarily_cash')) == benefit_parts[-1])

    case = cases['V5-F07']
    expected = expectation(case)
    duplicate = re.search(r'contribution \$([\d,]+) and \$([\d,]+) incremental costs', case['description'])
    if duplicate:
        recovered, incremental = (Decimal(part.replace(',', '')) for part in duplicate.groups())
    else:
        recovered = incremental = Decimal('-1')
    check('V5-F07', 'duplicated discovery keeps one unique benefit identifier', D(expected.get('unique_benefit_ids')) == Decimal('1'))
    check('V5-F07', 'net contribution deducts incremental cost once', D(expected.get('net_contribution')) == recovered - incremental)

    case = cases['V5-F08']
    expected = expectation(case)
    check('V5-F08', 'collecting an existing receivable creates cash but no new revenue', D(expected.get('cash_collection')) > 0 and D(expected.get('new_revenue')) == 0)

    case = cases['V5-F09']
    expected = expectation(case)
    wage = re.search(r'revenue \$([\d.]+)k x([\d.]+)% plus ([\d.]+)% employer burden, fuel (\d+) other (\d+)', case['description'])
    if wage:
        base = Decimal(wage.group(1)) * Decimal('1000')
        wage_rate = Decimal(wage.group(2)) / Decimal('100')
        burden_rate = Decimal(wage.group(3)) / Decimal('100')
        fuel = Decimal(wage.group(4))
        other = Decimal(wage.group(5))
        gross_wages = base * wage_rate
        labor = gross_wages * (Decimal('1') + burden_rate)
        profit = base - labor - fuel - other
    else:
        gross_wages = labor = profit = Decimal('-999999')
    check('V5-F09', 'W-2 gross wages equal eligible revenue times wage rate', D(expected.get('gross_wages')) == gross_wages)
    check('V5-F09', 'W-2 loaded labor cost equals wages plus employer burden', D(expected.get('labor_cost')) == labor)
    check('V5-F09', 'W-2 modeled profit deducts loaded labor and direct operating costs', D(expected.get('modeled_profit')) == profit)

    case = cases['V5-F10']
    expected = expectation(case)
    check('V5-F10', 'unknown external result blocks blind retry and billable action', expected.get('blind_retry') is False and D(expected.get('billable_actions_until_verified')) == 0 and expected.get('status') == 'unknown/reconcile')

    case = cases['V5-F11']
    expected = expectation(case)
    oo = re.search(r'Managed OO ([\d.]+)k eligible gross,([\d.]+)% share, carrier cost(\d+),rental(\d+) actual(\d+)', case['description'])
    if oo:
        base = Decimal(oo.group(1)) * Decimal('1000')
        share = Decimal(oo.group(2)) / Decimal('100')
        carrier_cost = Decimal(oo.group(3))
        rental = Decimal(oo.group(4))
        actual_rental_cost = Decimal(oo.group(5))
        owner_gross = base * share
        retention = base - owner_gross
        contribution = retention - carrier_cost + (rental - actual_rental_cost)
    else:
        owner_gross = retention = contribution = Decimal('-999999')
    check('V5-F11', 'managed OO gross compensation equals eligible gross times approved share', D(expected.get('owner_gross')) == owner_gross)
    check('V5-F11', 'managed OO carrier retention is the complement of owner gross', D(expected.get('carrier_retention')) == retention)
    check('V5-F11', 'managed OO carrier contribution deducts service cost and adds only actual rental margin', D(expected.get('carrier_contribution')) == contribution)

    case = cases['V5-F12']
    expected = expectation(case)
    check('V5-F12', 'changed approval payload or revoked credentials blocks execution and billing', expected.get('execution_permitted') is False and D(expected.get('billable_actions')) == 0)

    numbered = re.findall(r'^\d+\.\s+', raw_golden, flags=re.M)
    check('V4-GOLDEN', 'golden doctrine parses as exactly twelve ordered items', len(numbered) == 12)
    lowered = raw_golden.lower()
    keyword_controls = {
        'legacy LP rates are not replaced by managed-OO rates': 'never substitute' in lowered,
        'contractor deductions are prohibited in W-2 route': 'no contractor deductions' in lowered,
        'observed 1099 classification remains unresolved': 'classification status unresolved' in lowered,
        'backdated edits are prohibited': 'no backdated edits' in lowered,
        'employee earned pay is not withheld through LP reserve rules': 'employee earned pay never withheld' in lowered,
        'actual/modeled/observed/attributable epistemic labels are distinguished': 'actual vs modeled vs observed vs attributable' in lowered,
    }
    for label, ok in keyword_controls.items():
        check('V4-GOLDEN', label, ok)

    failed = [result for result in results if result['status'] != 'pass']
    output = {
        'generated_utc': datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z'),
        'probe': 'compliance-independent-v5-golden-fixture-canon-review',
        'confidential_oracle_values_copied': False,
        'reference_fixture': {
            'path_present': REFERENCE_PATH.exists(),
            'sha256': reference_hash,
            'byte_length': len(raw_reference.encode('utf-8')),
            'case_count': len(cases),
        },
        'golden_fixture_spec': {
            'path_present': GOLDEN_SPEC_PATH.exists(),
            'sha256': golden_hash,
            'byte_length': len(raw_golden.encode('utf-8')),
            'numbered_item_count': len(numbered),
        },
        'checks': results,
        'summary': {
            'total': len(results),
            'passed': len(results) - len(failed),
            'failed': len(failed),
        },
    }
    print(json.dumps(output, indent=2))
    return 1 if failed else 0

if __name__ == '__main__':
    sys.exit(main())
