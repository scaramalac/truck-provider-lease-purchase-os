#!/usr/bin/env python3
"""Compact Compliance canon probe for the financial/accounting integration documentation-semantics repair."""
from pathlib import Path
import csv
import hashlib
import io
import json
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'financial-accounting-docs-canon-probe.txt'
COMMIT = 'c502b3e19a2d8649585e62248a5c1048e664766c'
PARENT = '43748814f632eefde1c5e3d013786aada9d25e92'
REVIEWED_HEAD = 'f6693447d6f52282eb8d8123d7532018a0400d7b'
ARTIFACT = 'lane-evidence/technical-writer/financial-accounting-integration-semantics-repair-2026-12-18.md'
UAT = 'lane-evidence/atlas/binding-rc-run-2b470085/runs/uat-g14/se-uat-g14-2b470085-0d41-4139-9447-32e9ccd79273.json'
checks = []

def git(args, check=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def blob(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

def canon(data):
    return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')

def text_at(rev, path):
    return blob(rev, path).decode('utf-8')

def work_text(path):
    return (ROOT / path).read_text(encoding='utf-8')

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def csv_rows(rev):
    raw = blob(rev, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').decode('utf-8').replace('\r\n', '\n')
    return list(csv.DictReader(io.StringIO(raw)))

def row_at(rev, requirement_id='P11-030'):
    return next(r for r in csv_rows(rev) if r['requirement_id'] == requirement_id)

def counts(rev):
    rows = csv_rows(rev)
    return (len(rows),
            sum(r['phase12_classification'] == 'Implemented but not independently verified' for r in rows),
            sum(r['phase12_classification'] == 'Partially implemented' for r in rows),
            sum(r['phase12_classification'] == 'Missing' for r in rows))

def contains(name, haystack, needles):
    check(name, all(n in haystack for n in needles))

# Commit identity, exact artifact identity, and controlled-surface scope.
ident = git(['show', '-s', '--format=%H%n%P%n%s', COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact', ident == [COMMIT, PARENT, 'docs(technical-writer): correct financial accounting integration semantics'])
changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set', changed == [
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',
    ARTIFACT,
])
controlled = ('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/')
check('commit touched no controlled product/legal implementation surface', not any(p.startswith(controlled) for p in changed))
expected_hashes = {
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('e85ca338cc11d583b0bd9a43249cccf2d0591aeb0c0b09cbd07ac26463f75271', 46722, 66),
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('0bc8d9249b40d7b98c24ab26b28d012fb26687ee78087aca7c033d19fcfef162', 163983, 176),
    ARTIFACT: ('ac8c693331a5167197d794adfb05e013714b861490084a7faa869fc5d28a6221', 11290, 90),
}
for path, (sha, size, lines) in expected_hashes.items():
    data = canon(blob(COMMIT, path))
    check(f'exact canonical identity {Path(path).name}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)
check('aggregate counts before repair exact', counts(PARENT) == (175, 85, 53, 5))
check('aggregate counts after repair exact', counts(COMMIT) == (175, 84, 54, 5))
check('P11-030 row unchanged at reviewed head', row_at(COMMIT) == row_at('HEAD'))
row = row_at(COMMIT)
check('repaired row reclassified blocker partial', row['phase12_classification'] == 'Partially implemented' and row['release_candidate_blocker'] == 'yes')
contains('repaired row carries central semantic facts', row['implementation_location'], [
    'nonsynthetic rows are always enforced',
    'app.enforce_synthetic_legal_gates=true',
    'fixed legacy line-type list',
    'adjustment_debit',
    'protected_floor_recoupment',
    'purchase_credit_forfeiture',
    'reversal_debit',
    'final_settlement_adjustment',
    'escrow_contribution',
    'synthetic rather than production dual-control approval',
])
contains('repaired row carries evidence absences', row['verification_evidence'], [
    'positive `linehaul_revenue` credit outside the deduction gate',
    'does not evidence a separate nonwaivable payment/refund bypass',
    'No committed test or UAT artifact covers those omitted debit-capable line types',
    'positive execution-complete settlement/ancillary accounting passage',
])

# Migration 0114/0115/0116 legal-gate facts.
m114 = work_text('db/migrations/0114_legal_execution_operational_gates.sql')
m115 = work_text('db/migrations/0115_synthetic_gate_execution_boundary.sql')
m116 = work_text('db/migrations/0116_ancillary_activation_control_restoration.sql')
contains('0114 enforcement function exact synthetic boundary', m114, [
    'select (not p_synthetic)',
    "current_setting('app.enforce_synthetic_legal_gates', true)",
    "= 'true'",
])
contains('0114 current-version workflow selection', m114, [
    'join legal_workflow_versions wv',
    'join legal_workflow_definitions wd',
    'wd.current_version_id = wv.id',
    'order by wi.created_at desc',
    'limit 1',
])
contains('0114 applicable document filters', m114, [
    "rdi.requirement_status in ('required','conditionally_required','optional')",
    "me.signature_requirement in ('required','conditional')",
    'legal_required_document_execution_verified(p_organization_id, applicable.id, p_allow_synthetic)',
])
contains('0114 blocking reasons and open acknowledged exceptions block passage', m114, [
    'jsonb_array_length(si.blocking_reasons) > 0',
    'ex.blocking = true',
    "ex.status in ('open','acknowledged')",
])
contains('0114 settlement posting stage array exact', m114, [
    "array['application_initial_disclosures','qualification_screening','precontract_disclosures_review','binding_agreement_execution']",
    "raise exception 'settlement posting blocked until binding legal documents and deduction authority are verified'",
])
legacy_list = "('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution')"
contains('0114 settlement-line gate fixed legacy list and negative-only trigger', m114, [legacy_list, 'and NEW.amount_cents < 0'])
gate_body = m114[m114.index('create or replace function enforce_settlement_line_legal_gate()'):m114.index('drop trigger if exists settlement_line_legal_execution_gate')]
for omitted in ['adjustment_debit', 'protected_floor_recoupment', 'purchase_credit_forfeiture', 'reversal_debit', 'final_settlement_adjustment']:
    check(f'0114 legal gate omits {omitted}', omitted not in gate_body)
contains('0115 relaxes blockers only through synthetic allowance', m115, [
    'and (p_allow_synthetic or rdi.execution_blocked = false)',
    'and (p_allow_synthetic or eld.nonbinding_synthetic = false)',
])
check('0115 retains certificate/delivery requirements', "completion_certificate_sha256 is not null" in m115 and "delivery.status = 'delivered'" in m115)
contains('0116 ancillary activation composes service legal eligibility and execution controls', m116, [
    'service_active is not true or (service_required_legal and service_legal_status <> \'approved\')',
    'ancillary regulated compensation requires approved legal evidence',
    "election_eligibility not in ('verified','not_applicable')",
    "array['binding_agreement_execution','optional_service_elections']",
])

# Later settlement-line inventory facts.
m242 = work_text('db/migrations/0242_protected_floor_waterfall.sql')
contains('0242 prohibits security escrow deduction typing', m242, [
    "set line_type='legacy_security_escrow_contribution'",
    "where line_type='escrow_contribution'",
    "if NEW.line_type in ('legacy_security_escrow_contribution','escrow_contribution') then",
    "raise exception 'security escrow deductions are prohibited by ratified program canon'",
])
contains('0242 live debit-capable inventory includes omitted types', m242, [
    "'protected_floor_recoupment'",
    "'adjustment_credit','adjustment_debit','reversal_credit','reversal_debit','final_settlement_adjustment'",
    "'purchase_credit_accrual','purchase_credit_forfeiture','purchase_credit_application'",
])
app_lib_text = ''
for base in ['app', 'lib']:
    for p in (ROOT / base).rglob('*'):
        if p.is_file() and p.suffix in {'.ts', '.tsx', '.js', '.jsx'}:
            app_lib_text += p.read_text(encoding='utf-8', errors='ignore') + '\n'
check('adjustment_debit is live application-capable', 'adjustment_debit' in app_lib_text)
check('protected_floor_recoupment is live application-capable', 'protected_floor_recoupment' in app_lib_text)
check('purchase_credit_forfeiture is live application-capable', 'purchase_credit_forfeiture' in app_lib_text)
check('reversal_debit unused in application/lib TypeScript', 'reversal_debit' not in app_lib_text)
check('final_settlement_adjustment unused in application/lib TypeScript', 'final_settlement_adjustment' not in app_lib_text)

# Migration 0139 evidence and purchase-payment implementation facts.
m139 = work_text('db/migrations/0139_purchase_payment_idempotency.sql')
contains('0139 append-only before-after evidence and synthetic approval reference', m139, [
    'create trigger financial_migration_evidence_append_only before update or delete',
    'before_hash',
    'after_hash',
    "'synthetic-automated-migration-not-production-approval'",
    'require manual duplicate reconciliation before migration 0139',
    'control characters requiring manual reconciliation before migration 0139',
])
contains('0139 canonical source and scoped uniqueness constraints', m139, [
    'purchase_payment_events_idempotency_key_format',
    'purchase_payment_events_idempotency_key_idx',
    'purchase_payment_events_source_reference_idx',
    'organization_id, purchase_schedule_id, idempotency_key',
])
pp = work_text('lib/lifecycle/purchase-payments.ts')
contains('purchase payment input validation exact', pp, [
    'isIsoDateString',
    'Number.isSafeInteger',
    'MAX_PURCHASE_PAYMENT_CENTS',
    'payment amount must be positive integer cents',
    'payment allocation must equal payment amount',
    '/^[A-Za-z0-9_-]{16,128}$/',
])
contains('purchase payment row locking idempotency and conflict evidence', pp, [
    'for update of ps',
    'purchase.payment_duplicate_retry',
    'purchase.payment_idempotency_conflict',
    "return { status: exact ? 'duplicate' : 'conflict'",
])
contains('purchase payment legacy principal allocation journal controls', pp, [
    'assertNoUnreconciledPurchasePaymentEvents',
    'principal payment exceeds outstanding financed principal',
    'allocateDirectPaymentToInstallments',
    'direct payment component allocation does not match exact installment decomposition',
    'postEquipmentFinancingPaymentJournal',
])
alloc = work_text('lib/lifecycle/purchase-payment-allocation.ts')
contains('direct allocation exact principal-first installment order', alloc, [
    'order by purchase_schedule_installments.installment_number',
    'const principalCents = Math.min(remainingComponentCents',
    'const financingChargeCents = Math.min(remainingComponentCents',
    'const feeCents = Math.min(remainingComponentCents',
    'direct payment exceeds remaining scheduled installment obligation',
])
contains('settlement consumption exact ordered whole installments', alloc, [
    'cannot consume the same installment twice',
    'must be consumed in due order',
    'must consume exact scheduled installment components',
    'PurchasePaymentAllocationConflictError',
])
contains('reversal lineage restores exact prior state', alloc, [
    'reversePurchasePaymentApplications',
    'prior_installment_status',
    "['scheduled','deferred'].includes(row.prior_installment_status)",
    'accrual_reversal',
])
settlements = work_text('lib/actions/settlements.ts')
contains('settlement pass-through election schedule and legal-status gates', settlements, [
    "latest_election.election_event_type='settlement_pass_through_elected'",
    'contractor_payment_continuation_permitted',
    'settlement pass-through requires an active purchase schedule',
    'purchase_option_lease_approved',
    'secured_financing_approved',
    'management_counsel_approved',
    'independent_counsel_approved',
    'settlement pass-through election is not continuously effective for the settlement period',
])
contains('settlement pass-through exact whole-week and machine allocation controls', settlements, [
    'whole 7-day settlement periods; partial-week deductions are not authorized',
    'insufficient settlement for exact whole-week tractor payment',
    'tractor settlement line requires exact purchase schedule allocation intent',
    'settlement_tractor_payment_allocation_intents',
    'tractor-payment allocation intent does not exactly equal the settlement deduction',
    'consumeExactScheduledInstallments',
])
contains('settlement pass-through conflict legacy and accounting controls', settlements, [
    'earliest unpaid installment has direct-payment activity requiring reconciliation before settlement pass-through',
    'assertNoUnreconciledPurchasePaymentEvents',
    'settlement_pass_through',
    'Settlement pass-through clearing receipt for equipment financing payment',
    'settlement pass-through payable ledger control does not match tractor-payment deduction evidence',
])

# Test/evidence corpus shape.
legal_test = work_text('tests/unit/legal-execution-gates.test.ts')
contains('legal execution gate tests are negative plus positive credit control', legal_test, [
    'blocks consequential mutations without verified legal execution and does not block nonwaivable credits',
    "select set_config('app.enforce_synthetic_legal_gates','true',true)",
    "rejects.toThrow(/legal execution lifecycle/)",
    "rejects.toThrow(/equipment activation blocked/)",
    "rejects.toThrow(/settlement deduction blocked/)",
    "'linehaul_revenue','nonwaivable revenue credit',1000",
    "rejects.toThrow(/settlement posting blocked/)",
    'keeps synthetic fixtures unblocked unless synthetic legal-gate enforcement is explicitly enabled',
])
all_test_text = ''
for p in (ROOT / 'tests').rglob('*'):
    if p.is_file() and p.suffix in {'.ts', '.tsx'}:
        all_test_text += p.read_text(encoding='utf-8', errors='ignore') + '\n'
check('synthetic legal-gate enforcement appears only in legal gate unit test corpus', all_test_text.count('app.enforce_synthetic_legal_gates') == legal_test.count('app.enforce_synthetic_legal_gates') == 5)
for path, needles in {
    'tests/unit/purchase-payment-allocation.test.ts': [
        'applies direct payments principal-first across installment boundaries',
        'rejects overpayment atomically',
        'fails closed when legacy unreconciled payment evidence exists',
        'consumes exact settlement pass-through installments in due order',
        'rejects non-exact, duplicate, foreign-schedule, and out-of-order settlement consumption',
        'funding-channel conflict',
        'reverses applications with signed netting',
    ],
    'tests/unit/purchase-payment-idempotency.test.ts': [
        'returns exact concurrent retries without duplicating financial or accounting effects',
        'rejects noncanonical dates and unsafe payment input before insert',
        'enforces canonical source references and preserves migration evidence',
    ],
    'tests/unit/settlement-tractor-payment-linkage.test.ts': [
        'links an exact whole-week deduction',
        'consumes exact multiweek deductions in installment due order',
        'reverses settlement-funded payment evidence and in-house financing journals exactly',
        'prevents direct-payment and settlement-pass-through channels',
        'serializes duplicate posting attempts',
        'records independent-provider payment evidence without an Equipment Group cash receipt',
        'fails closed when a schedule has legacy payment evidence',
        'enforces actor-scoped RLS, append-only runtime posture, and machine linkage validation',
    ],
}.items():
    contains(f'{Path(path).name} claimed coverage present', work_text(path), needles)

uat_bytes = (ROOT / UAT).read_bytes()
check('UAT-G14 raw artifact hash exact as technical-writer cited', hashlib.sha256(uat_bytes).hexdigest() == '8419bfaf3c9dc6ea37c91e3a0bcd0ef837026f961509f50daaf47a3e9111d483')
uat = json.loads(uat_bytes.decode('utf-8'))
check('UAT-G14 measured commit exact', uat.get('commitSha') == '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810')
script = uat.get('scriptEvidence', {})
check('UAT-G14 disposition PASS and seven negative probes', script.get('disposition') == 'PASS' and len(script.get('negativeResults', [])) == 7)
check('UAT-G14 settlement and ancillary negative probes present', any(r.get('probeId') == 'G14-P3-negative-settlement-deduction' and r.get('pass') is True for r in script.get('negativeResults', [])) and any(r.get('probeId') == 'G14-P5-ancillary-charge-authorization' and r.get('pass') is True for r in script.get('negativeResults', [])))
check('UAT-G14 positive credit and rollback controls pass', all(a.get('pass') is True for a in script.get('assertions', [])) and any(a.get('key') == 'positive_credit_probe_succeeds' for a in script.get('assertions', [])) and any(a.get('key') == 'no_probe_state_persists' for a in script.get('assertions', [])))
diff_paths = git(['diff', '--name-only', '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810', 'HEAD', '--', 'db/migrations', 'lib/lifecycle', 'lib/actions/settlements.ts', 'tests/unit/legal-execution-gates.test.ts', 'tests/unit/purchase-payment-allocation.test.ts', 'tests/unit/purchase-payment-idempotency.test.ts', 'tests/unit/settlement-tractor-payment-linkage.test.ts']).stdout.decode().splitlines()
check('relevant product/test files unchanged since UAT measured commit', diff_paths == [])

# Technical-writer artifact self-report and newline-provenance facts.
art = text_at(COMMIT, ARTIFACT)
contains('technical-writer artifact records principal semantic findings', art, [
    'fixed legacy line-type list',
    'preexisting `adjustment_debit`',
    '`protected_floor_recoupment` and `purchase_credit_forfeiture`',
    'currently unused debit-capable `reversal_debit`',
    'negative-capable `final_settlement_adjustment`',
    'synthetic-automated-migration-not-production-approval',
    'No committed test or UAT artifact demonstrates a positive execution-complete settlement or ancillary accounting passage',
    'Reclassified P11-030 from `Implemented but not independently verified` to `Partially implemented`',
])
contains('technical-writer artifact records validation claims', art, [
    'passed, 31/31 tests',
    'passed: 175 requirements',
    '84 implemented-not-independently-verified, 54 partially implemented, and 5 missing',
    'uniform CRLF',
])
md_blob = blob(COMMIT, 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
csv_blob = blob(COMMIT, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv')
check('committed markdown blob is LF-only despite artifact CRLF wording', md_blob.count(b'\r\n') == 0 and md_blob.count(b'\n') == 66)
check('committed CSV blob is uniform CRLF', csv_blob.count(b'\r\n') == 176 and csv_blob.count(b'\r') == 176)
check('newline validation claim lacks committed-blob/worktree distinction', 'working tree' not in art.lower() and 'committed blob' not in art.lower())

passed = sum(1 for _, ok, _ in checks if ok)
lines = [
    'financial/accounting integration documentation canon compact probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
failed = [(n, d) for n, ok, d in checks if not ok]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
