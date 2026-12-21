#!/usr/bin/env python3
"""Compact Compliance canon probe for the completeness-audits documentation-semantics repair."""
from pathlib import Path
import csv, hashlib, io, json, re, subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'completeness-audits-docs-canon-probe.txt'
COMMIT = '86347f28735678463eaa8d30bc63048f24a5b2ed'
PARENT = 'f444cb6e879455219d96fc407a503be134e00aab'
ARTIFACT = 'lane-evidence/technical-writer/completeness-audits-semantics-repair-2026-12-18.md'
checks = []

def git(args, check=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def blob(rev, path): return git(['show', f'{rev}:{path}']).stdout
def canon(data): return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')
def work_text(path): return (ROOT / path).read_text(encoding='utf-8')
def check(name, ok): checks.append((name, bool(ok)))
def contains(name, haystack, needles): check(name, all(n in haystack for n in needles))

def csv_rows(rev):
    raw = blob(rev, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').decode('utf-8').replace('\r\n', '\n')
    return list(csv.DictReader(io.StringIO(raw)))
def row_at(rev): return next(r for r in csv_rows(rev) if r['requirement_id'] == 'P11-033')
def counts(rev):
    rows = csv_rows(rev)
    return (len(rows), sum(r['phase12_classification'] == 'Implemented but not independently verified' for r in rows), sum(r['phase12_classification'] == 'Partially implemented' for r in rows), sum(r['phase12_classification'] == 'Missing' for r in rows))

ident = git(['show', '-s', '--format=%H%n%P%n%s', COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact', ident == [COMMIT, PARENT, 'docs(technical-writer): correct completeness-audit semantics'])
changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set', changed == ['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', ARTIFACT])
controlled = ('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/')
check('commit touched no controlled product/legal implementation surface', not any(p.startswith(controlled) for p in changed))
check('reviewed commit is ancestor of integration head', git(['merge-base', '--is-ancestor', COMMIT, 'HEAD'], check=False).returncode == 0)
expected_hashes = {
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('6c92b0e896b5f3880cd0f9ec513490d056f4964f5e8597ea3761152ba7f5b9d7', 56335, 66),
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('11320676fda6f3b757e3cb3c065bc995b50f3d6eca621db755e1019d05bc89fc', 178088, 176),
    ARTIFACT: ('ef36df417c40b3e63546f29b9b78b0169d95771dd57500635dff9d6722eed13f', 11913, 102),
}
for path, (sha, size, lines) in expected_hashes.items():
    data = canon(blob(COMMIT, path))
    check(f'exact canonical identity {Path(path).name}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)
check('committed Phase 11 blob LF-only and artifact LF-only', b'\r' not in blob(COMMIT, 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md') and b'\r' not in blob(COMMIT, ARTIFACT))
csv_raw = blob(COMMIT, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv')
check('committed Phase 12 CSV remains uniform CRLF', csv_raw.count(b'\r\n') == 176 and csv_raw.count(b'\r') == 176)
check('aggregate counts unchanged exact', counts(PARENT) == counts(COMMIT) == (175, 84, 54, 5))
check('P11-033 row unchanged at reviewed head', row_at(COMMIT) == row_at('HEAD'))
check('no controlled implementation drift since reviewed commit', git(['diff', '--name-only', COMMIT + '..HEAD', '--', 'app', 'lib', 'db', 'tests', 'scripts', 'legal-package', 'docs/evidence']).stdout == b'')
row = row_at(COMMIT)
check('row remains missing and release blocking', row['phase12_classification'] == 'Missing' and row['release_candidate_blocker'] == 'yes')
contains('row implementation truthfully separates missing audit from adjacent controls', row['implementation_location'], [
    'No continuous per-contractor or fleet-wide legal completeness audit job, scheduler, worker, or `legal_document_exceptions` writer exists',
    'exact-source search finds no application, seed, migration-DML, or test insert/update path',
    'command-center open-exception count cannot represent audit output',
    'all 49 inventory documents are assigned exactly once',
    'five missing application-intake, privacy, electronic-communication, electronic-signature, and screening-authorization document types explicit and blocking',
    'current requirement/state/manifest-blocking rows on demand',
    'generation rejects unresolved material transaction inputs and inconsistent controlled transaction terms',
])
contains('row validation distinguishes adjacent coverage from absent audit proof', row['associated_tests'] + chr(10) + row['verification_evidence'], [
    'tests/unit/phase11-legal-manifest.test.ts', 'tests/unit/legal-reports.test.ts', 'tests/unit/contract-rendering.test.ts', 'tests/unit/legal-execution-gates.test.ts', 'tests/unit/settlement-escrow.test.ts', 'tests/unit/phase12-traceability.test.ts',
    'exact 49/49 inventory coverage', 'readiness rows expose blocked/not-yet-applicable states', 'controlled-term inconsistency detection', 'transactional denial', 'statically pins the release-audit negative-deduction query shape',
    'No committed test creates or runs a continuous audit job', 'writes or resolves `legal_document_exceptions`',
])
contains('row residual defects enumerate missing audit classes', row['remaining_defects'], [
    'Continuous per-contractor/fleet audit jobs', 'scheduler/worker execution', 'exception writer and finding lifecycle', 'version-in-use comparison', 'field-level signature/initial/acknowledgment detection', 'signatory-authority audit', 'delivery-evidence audit', 'post-generation financial consistency audit', 'semantic deduction-authority comparison', 'insurance/equipment evidence audit', 'agreement-expiration and missing-notice audit', 'title-transfer/final-settlement/escrow/refund evidence audit', 'post-generation unassigned-library detection',
])
artifact = canon(blob(COMMIT, ARTIFACT)).decode('utf-8')
contains('technical-writer artifact carries correct repair posture', artifact, [
    'continuous completeness-audit system is missing', 'too crude to be documentation truth', 'RLS-covered `legal_document_exceptions` table', 'Static manifest coverage is real adjacent evidence', 'preventive mutation controls, not continuous completeness audits', 'This is a documentation-truth repair only', 'does not implement continuous completeness audits',
])

m106 = work_text('db/migrations/0106_legal_workflow_foundation.sql')
contains('0106 legal_document_exceptions schema shape exact', m106, [
    'create table legal_document_exceptions (', 'workflow_instance_id uuid', 'required_document_instance_id uuid', "severity text not null default 'blocking' check (severity in ('info','warning','blocking','critical'))", "status text not null default 'open' check (status in ('open','acknowledged','resolved','superseded'))", 'resolution_text text', 'blocking boolean not null default true', 'resolved_by uuid references users(id)', "check ((status = 'resolved' and resolved_at is not null) or status <> 'resolved')",
])
contains('0106 forces RLS across legal exception/checklist tables', m106, [
    "'legal_document_exceptions','legal_signatories','electronic_consent_records'", "execute format('alter table %I enable row level security', table_name)", "execute format('alter table %I force row level security', table_name)",
])
occurrences, write_occurrences = [], []
for base in ['app', 'lib', 'db', 'tests', 'scripts', 'legal-package']:
    root = ROOT / base
    if not root.exists(): continue
    for p in root.rglob('*'):
        if p.is_file() and p.suffix in {'.ts', '.tsx', '.js', '.jsx', '.sql', '.json', '.mjs'}:
            txt = p.read_text(encoding='utf-8', errors='ignore')
            rel = str(p.relative_to(ROOT)).replace('\\', '/')
            if 'legal_document_exceptions' in txt: occurrences.append(rel)
            low = txt.lower()
            if re.search(r'insert\s+into\s+(?:public\.)?legal_document_exceptions', low) or re.search(r'update\s+(?:public\.)?legal_document_exceptions', low): write_occurrences.append(rel)
check('legal_document_exceptions occurs only in schema gate and command-center count', sorted(set(occurrences)) == sorted(['db/migrations/0106_legal_workflow_foundation.sql', 'db/migrations/0114_legal_execution_operational_gates.sql', 'app/(authenticated)/legal-workflows/page.tsx']))
check('no application seed migration-DML or test writer for legal_document_exceptions', write_occurrences == [])
page = work_text('app/(authenticated)/legal-workflows/page.tsx')
contains('command center merely counts open exceptions and deadlines', page, [
    "(select count(*)::text from legal_document_exceptions where organization_id=$1 and status='open') \"openExceptions\"", 'open workflow exceptions', 'deadline engine foundation present',
])
check('command center has no exception queue route or writer affordance', '/legal-exceptions' not in page and 'resolve exception' not in page.lower())

manifest = json.loads(work_text('legal-package/phase11-legal-document-manifest.json'))
coverage = manifest['coverage']
check('manifest coverage exactly 49/49 zero unassigned and five missing types', coverage['inventoryDocumentCount'] == 49 and coverage['manifestDocumentCount'] == 49 and coverage['unassignedInventoryDocumentIds'] == [] and coverage['missingWorkflowDocumentTypeCount'] == 5 and len(manifest['documents']) == 49)
missing_types = [x['documentType'] for x in manifest['missingWorkflowDocumentTypes']]
check('manifest missing document type inventory exact', missing_types == ['contractor_application_and_business_entity_intake', 'privacy_and_information_collection_disclosure', 'electronic_communication_consent', 'electronic_signature_consent_and_esign_disclosure', 'screening_authorizations_fcra_psp_dppa_clearinghouse'])
check('all missing document types explicit missing and blocking', all(x['status'] == 'missing_from_current_inventory' and 'blocked_until_created_and_approved' in x['blockingEffect'] for x in manifest['missingWorkflowDocumentTypes']))
manifest_test = work_text('tests/unit/phase11-legal-manifest.test.ts')
contains('phase11 manifest test exact coverage evidence', manifest_test, [
    'covers every document in the authoritative 49-document inventory exactly once', 'expect(manifest.coverage.inventoryDocumentCount).toBe(49)', 'expect(manifest.coverage.unassignedInventoryDocumentIds).toEqual([])', 'keeps missing application, privacy, electronic-consent and screening authorizations explicit and blocking', "expect(gap.status).toBe('missing_from_current_inventory')",
])

persistence = work_text('lib/legal-workflow/persistence.ts')
contains('checklist persistence deterministic adjacent machinery', persistence, [
    'resolveLegalChecklist(manifest, input.facts)', 'legalResolutionHash({ item, factsHash, manifestVersion: manifest.manifestVersion })', "event_type='checklist_resolved'", 'upsertedDocuments',
])
reports = work_text('lib/legal-workflow/reports.ts')
contains('readiness report is current-state projection with explicit nonapproval boundary', reports, [
    'async function readinessRows', 'requirement_status,rdi.state,rdi.execution_blocked', 'synthetic nonproduction export; execution remains blocked unless separately approved by counsel/management/provider controls',
])
reports_test = work_text('tests/unit/legal-reports.test.ts')
contains('legal reports test exact adjacent evidence', reports_test, [
    'exports readiness and audit rows without silently omitting blocked states', 'expect(readiness.some((row) => row.execution_blocked === true)).toBe(true)', "expect(readiness.some((row) => row.requirement_status === 'not_yet_applicable')).toBe(true)", 'does not prove legal approval',
])

generation = work_text('lib/contracts/generation.ts')
rendering = work_text('lib/contracts/rendering.ts')
contains('contract generation input and snapshot controls exact', generation, [
    'contract template version snapshot set is incomplete', 'template artifact hash mismatch', 'material transaction fields remained unpopulated', "approval_status: 'pending independent attorney and business approval; synthetic; not for signature; non-executable'", 'unresolved_execution_blocker_count', 'controlled_terms_sha256',
])
contains('cross-document controlled-term consistency validation exact', rendering, [
    'missing transaction-specific controlled terms section', 'controlled transaction terms differ from the authoritative payload',
])
contract_render_test = work_text('tests/unit/contract-rendering.test.ts')
contains('contract rendering test covers missing input and controlled-term mutation', contract_render_test, [
    "classification).toBe('missing_transaction_input')", 'detects cross-document controlled-term inconsistency', 'controlled transaction terms differ',
])

m114 = work_text('db/migrations/0114_legal_execution_operational_gates.sql')
contains('legal execution verification exact current-version signed delivered shape', m114, [
    'create or replace function legal_stage_execution_complete', 'wd.current_version_id = wv.id', "rdi.state in ('fully_executed','executed_copy_delivered','active')", "eld.independent_validation_status = 'validated'", "delivery.status = 'delivered'", 'jsonb_array_length(si.blocking_reasons) > 0', "ex.status in ('open','acknowledged')",
])
contains('legal execution gates transactionally block consequential mutations', m114, [
    'contract execution blocked until applicable legal documents are verified executed and delivered', 'contractor activation blocked until the legal execution lifecycle is complete', 'equipment activation blocked until binding and delivery/possession legal documents are verified', 'settlement posting blocked until binding legal documents and deduction authority are verified', 'ancillary deduction blocked until binding and optional-service legal authorization is verified',
])
check('legal execution gate migration reads but does not write exceptions', 'join legal_document_exceptions ex' in m114 and not re.search(r'insert\s+into\s+(?:public\.)?legal_document_exceptions', m114.lower()) and not re.search(r'update\s+(?:public\.)?legal_document_exceptions', m114.lower()))
gate_test = work_text('tests/unit/legal-execution-gates.test.ts')
contains('legal execution gate test exact adjacent evidence', gate_test, ['blocks consequential mutations without verified legal execution and does not block nonwaivable credits', 'keeps synthetic fixtures unblocked unless synthetic legal-gate enforcement is explicitly enabled', 'app.enforce_synthetic_legal_gates'])

m242 = work_text('db/migrations/0242_protected_floor_waterfall.sql')
contains('settlement line canonical negative basis and waterfall controls exact', m242, [
    'deduction, reserve contribution, protected-floor recoupment, and purchase-credit forfeiture lines must be negative amounts', 'deduction, reserve contribution, protected-floor recoupment, and purchase-credit forfeiture lines require documented contractual or legal basis', 'waterfall-controlled deduction lines require exact waterfall tier lineage', 'settlement line waterfall tier does not match canonical P0-6 deduction ordering',
])
settlement_test = work_text('tests/unit/settlement-escrow.test.ts')
contains('settlement test rejects missing authorized-deduction basis', settlement_test, ["'authorized_deduction','missing basis',-100", 'written authorization'])
release = work_text('scripts/release-candidate-audit.ts')
contains('release audit negative-deduction scan fixed subset exact', release, [
    "line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','legacy_security_escrow_contribution','protected_floor_recoupment')", 'amount_cents < 0', "nullif(btrim(coalesce(contractual_basis,'')), '') is null", 'unsupported_negative_deduction_lines',
])
contains('release audit legal check is row presence not continuous completeness audit', release, [
    'select count(*)::text as count from legal_document_manifest_entries', 'select count(*)::text as count from legal_workflow_instances', 'select count(*)::text as count from signature_envelopes', 'Legal manifest, workflows and signature envelope evidence are present',
])
phase12_test = work_text('tests/unit/phase12-traceability.test.ts')
contains('phase12 test statically pins release audit deduction query', phase12_test, [
    'audits negative deduction rows and guards a missing settlement-lines table', "tableCounts.get('settlement_lines') === -1", 'amount_cents < 0', "nullif(btrim(coalesce(contractual_basis,'')), '') is null",
])

sig_service = work_text('lib/legal-workflow/signature-service.ts')
contains('signature fields are preparation metadata while completion records recipient/package evidence', sig_service, [
    'insert into signature_fields', 'field_type,page_number,x_position,y_position,width,height,required,validation_status', 'insert into executed_legal_documents', 'completion_certificate_sha256',
])
field_updates = []
for base in ['app', 'lib', 'tests']:
    for p in (ROOT / base).rglob('*'):
        if p.is_file() and p.suffix in {'.ts', '.tsx'}:
            low = p.read_text(encoding='utf-8', errors='ignore').lower()
            if 'update signature_fields' in low or 'field_value' in low or 'rendered initial' in low:
                field_updates.append(str(p.relative_to(ROOT)).replace('\\', '/'))
check('no field-level initial acknowledgment inspection or signature-field value writer exists', field_updates == [])
package = json.loads(work_text('package.json'))
script_names = sorted(package['scripts'])
check('package scripts contain release audit but no completeness scheduler or worker', 'audit:release-candidate' in script_names and not any('completeness' in x or 'scheduler' in x or 'worker' in x for x in script_names))
check('no committed test file references legal_document_exceptions', not any(p.startswith('tests/') for p in occurrences))

# Scheduler/worker/audit-job negative scan.
negative_hits = []
for base in ['app', 'lib', 'scripts', 'tests']:
    for p in (ROOT / base).rglob('*'):
        if p.is_file() and p.suffix in {'.ts', '.tsx', '.js', '.mjs'}:
            low = p.read_text(encoding='utf-8', errors='ignore').lower()
            if 'legal completeness' in low or 'completeness audit' in low or 'setinterval(' in low:
                negative_hits.append(str(p.relative_to(ROOT)).replace(chr(92), '/'))
check('no legal-completeness scheduler worker or interval scan implementation tokens', negative_hits == [])

passed = sum(1 for _, ok in checks if ok)
lines = ['completeness-audits documentation canon compact probe', f'checks_passed={passed}/{len(checks)}']
failed = [n for n, ok in checks if not ok]
if failed:
    lines.append('failures:')
    lines.extend('- ' + n for n in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
