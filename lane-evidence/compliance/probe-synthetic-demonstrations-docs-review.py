#!/usr/bin/env python3
"""Compact Compliance canon probe for the synthetic-demonstrations documentation precision repair."""
from pathlib import Path
import csv, hashlib, io, json, re, subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'synthetic-demonstrations-docs-canon-probe.txt'
COMMIT = '9cb36d7440e9cb0937c4105e2aaf7853ac942976'
PARENT = '1a4944f24c8073f6897758096c5f29aa8bf5a2ba'
ARTIFACT = 'lane-evidence/technical-writer/synthetic-demonstrations-precision-repair-2026-12-18.md'
checks = []

def git(args, check=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def blob(rev, path): return git(['show', f'{rev}:{path}']).stdout
def canon(data): return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')
def text(rev, path): return canon(blob(rev, path)).decode('utf-8')
def work_text(path): return (ROOT / path).read_text(encoding='utf-8')
def check(name, ok): checks.append((name, bool(ok)))
def contains(name, haystack, needles): check(name, all(n in haystack for n in needles))

def csv_rows(rev):
    raw = text(rev, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv')
    return list(csv.DictReader(io.StringIO(raw)))
def row_at(rev): return next(r for r in csv_rows(rev) if r['requirement_id'] == 'P11-034')
def counts(rev):
    rows = csv_rows(rev)
    return (len(rows), sum(r['phase12_classification'] == 'Implemented but not independently verified' for r in rows), sum(r['phase12_classification'] == 'Partially implemented' for r in rows), sum(r['phase12_classification'] == 'Missing' for r in rows))

ident = git(['show', '-s', '--format=%H%n%P%n%s', COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact', ident == [COMMIT, PARENT, 'docs(technical-writer): correct synthetic demonstration precision semantics'])
changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set', changed == ['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', ARTIFACT])
controlled = ('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/')
check('commit touched no controlled product/legal implementation surface', not any(p.startswith(controlled) for p in changed))
check('reviewed commit is ancestor of integration head', git(['merge-base', '--is-ancestor', COMMIT, 'HEAD'], check=False).returncode == 0)
expected_hashes = {
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('67a11d726682a5a5b44c3b1e15af8b369c056f9f1c9c87db4b9e8754b36a1652', 58197, 66),
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('b90de52ab018a494934dc39dcbafe4e21faf0e9b6318104033d6b6f4a917b313', 180127, 176),
    ARTIFACT: ('80b0ed0af5b39e91b64163ec26227aeafeb86969235801048ac7aa90723a74d1', 6393, 47),
}
for path, (sha, size, lines) in expected_hashes.items():
    data = canon(blob(COMMIT, path))
    check(f'exact canonical identity {Path(path).name}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)
md_raw = blob(COMMIT, 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
csv_raw = blob(COMMIT, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv')
art_raw = blob(COMMIT, ARTIFACT)
check('committed Phase 11 blob LF-only', b'\r' not in md_raw)
check('committed artifact blob LF-only', b'\r' not in art_raw)
check('committed Phase 12 CSV remains uniform CRLF', csv_raw.count(b'\r\n') == 176 and csv_raw.count(b'\r') == 176)
for label, raw in [('phase11', md_raw), ('phase12', csv_raw), ('artifact', art_raw)]:
    check(f'{label} valid UTF-8 without cp1252 or replacement corruption', raw.count(b'\x97') == 0 and '\ufffd'.encode('utf-8') not in raw and len(raw.decode('utf-8')) > 0)
check('documentation files preserve UTF-8 em dashes', canon(md_raw).count('—'.encode('utf-8')) == 5 and canon(csv_raw).count('—'.encode('utf-8')) == 5)
check('aggregate counts unchanged exact', counts(PARENT) == counts(COMMIT) == (175, 84, 54, 5))
check('P11-034 row unchanged at reviewed head', row_at(COMMIT) == row_at('HEAD'))
check('no controlled implementation drift since reviewed commit', git(['diff', '--name-only', COMMIT + '..HEAD', '--', 'app', 'lib', 'db', 'tests', 'scripts', 'legal-package', 'docs/evidence']).stdout == b'')
numstat = git(['diff', '--numstat', PARENT, COMMIT, '--', 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv']).stdout.decode().splitlines()
check('diff confined to one row in each matrix', numstat == ['1\t1\tdocs/PHASE11_REQUIREMENTS_TRACEABILITY.md', '1\t1\tdocs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'])
row = row_at(COMMIT)
check('row remains partially implemented and release blocking', row['phase12_classification'] == 'Partially implemented' and row['release_candidate_blocker'] == 'yes')
contains('row implementation truthfully describes seed checklist demonstrations', row['implementation_location'], [
    'creates up to eight contractor checklist workflows spanning all four program codes',
    'selected trigger-event facts (cargo/property-damage claim, voluntary/walk-away exit, equipment return, equipment delivery, payoff/title transfer, final settlement)',
    'those rows carry `contractInstanceId: null`',
    'exercise deterministic checklist applicability resolution',
    'produce no generated documents, envelopes, or executed event scenarios',
])
contains('row contains single-document signing and adjacent demonstration claims under review', row['implementation_location'], [
    'one B_STANDARD accelerated lease-purchase package', 'marks only TP-LP-001 ready for signature',
    'single-document envelope through contractor embedded signing and carrier countersignature to completion',
    'contractor decline, management cancellation, embedded-session expiry, terminal-concurrency serialization',
    'independent manual wet-signature verification with delivered-copy evidence',
    'separate financial/operational fixtures decoupled from legal workflow execution',
])
contains('row evidence names real test coverage and missing end-to-end scenarios', row['verification_evidence'], [
    'tests/unit/legal-fact-derivation.test.ts', 'tests/e2e/legal-signing.spec.ts', 'tests/unit/signature-lifecycle.test.ts', 'tests/unit/legal-lifecycle-operations.test.ts',
    'No committed test executes end-to-end legal lifecycle demonstrations',
    'full lease-purchase completion through payoff/title transfer',
    'walk-away return execution through closeout',
    'optional-services execution tied to legal workflows',
    'equipment-financing completion tied to legal execution',
    'dispute/correction legal workflows',
    'restricted/notarization-pending documents',
    'termination closeout with final-settlement legal evidence',
])
contains('row status and defects preserve partial implementation boundary', row['current_status'] + '\n' + row['remaining_defects'], [
    'Initial synthetic demonstrations implemented', 'deterministic trigger-driven checklist applicability', 'single-package multi-party signing completion',
    'decline/cancel/expire handling', 'wet-signature fallback', 'required end-to-end lifecycle scenario demonstrations remain unimplemented or decoupled',
    'independent verification remains pending',
])
contains('row test inventory repaired rather than duplicated narrative', row['associated_tests'], [
    'tests/unit/legal-fact-derivation.test.ts', 'tests/unit/contract-generation.test.ts', 'tests/unit/contract-rendering.test.ts', 'tests/e2e/legal-signing.spec.ts',
    'tests/unit/signature-lifecycle.test.ts', 'tests/unit/legal-lifecycle-operations.test.ts', 'tests/e2e/settlement-escrow.spec.ts', 'tests/e2e/lifecycle.spec.ts',
    'tests/e2e/ancillary-services.spec.ts', 'tests/unit/lifecycle.test.ts', 'tests/unit/rob-management-lifecycle-gates.test.ts',
])
check('row associated_tests is not verification narrative duplicate', row['associated_tests'] != row['verification_evidence'] and 'No committed test executes' not in row['associated_tests'])
contains('row database dependencies exact enough for boundary', row['database_dependencies'], ['0072/0140 generation schema/immutability', '0106-0155 legal/signature schema', '0224 contractor signing isolation', '0001/0033 settlement/escrow/ownership lifecycle foundation', '0053 ancillary elections'])

seed = work_text('scripts/seed.ts')
contains('seed legal-demo population and rotation exact', seed, [
    "legal_name like 'Synthetic Performance Contractor %' order by legal_name limit 8",
    "(['A_OWNER', 'B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'] as const)[index % 4]",
    "contractInstanceId: null",
])
for snippet in ["index === 4 ? ['cargo_or_property_damage_claim']", "index === 5 ? ['voluntary_or_walkaway_exit', 'equipment_return']", "index === 6 ? ['equipment_delivery']", "index === 7 ? ['payoff_or_title_transfer', 'final_settlement']"]:
    check('seed trigger index exact: ' + snippet.split('?')[0].strip(), snippet in seed)
seed_loop = seed[seed.index('const legalDemoContractors'):seed.index('console.log(`synthetic legal workflow foundation complete')]
check('seed demo loop syncs checklist rather than envelope/document execution', 'await syncLegalWorkflowChecklist(db,' in seed_loop and 'createNonproductionSignatureEnvelope' not in seed_loop)
persistence = work_text('lib/legal-workflow/persistence.ts')
contains('checklist persistence creates deterministic required rows not generated artifacts', persistence, [
    'export async function syncLegalWorkflowChecklist', 'resolveLegalChecklist(manifest, input.facts)', 'insert into legal_required_document_instances', "event_type='checklist_resolved'", 'resolutionHash',
])
check('checklist persistence has no envelope preparation path', 'createNonproductionSignatureEnvelope' not in persistence and 'signature_envelopes' not in persistence)
fact = work_text('lib/legal-workflow/fact-derivation.ts')
contains('fact derivation canonical trigger vocabulary has no _event suffix', fact, [
    "'equipment_delivery','cargo_or_property_damage_claim','voluntary_or_walkaway_exit','equipment_return','final_settlement','payoff_or_title_transfer','settlement_dispute','launch_review'",
    "if (['delivery_completed','equipment_delivered'].includes(normalized)) return 'equipment_delivery'",
    "if (['walkaway_exit','voluntary_exit'].includes(normalized)) return 'voluntary_or_walkaway_exit'",
    "if (['equipment_returned','return_completed'].includes(normalized)) return 'equipment_return'",
    "if (['settlement_finalized','final_accounting_completed'].includes(normalized)) return 'final_settlement'",
    "if (normalized === 'settlement_dispute_submitted') return 'settlement_dispute'",
])
manifest = json.loads((ROOT / 'legal-package/phase11-legal-document-manifest.json').read_text(encoding='utf-8'))
docs = {d['documentId']: d for d in manifest['documents']}
check('manifest inventory exactly 49 documents', len(docs) == 49)
expected_triggers = {
    'TP-LP-017': 'voluntary_or_walkaway_exit',
    'TP-LP-018': 'equipment_return',
    'TP-LP-019': 'final_settlement',
    'TP-LP-023': 'settlement_dispute',
    'TP-LP-046': 'equipment_delivery',
}
for doc_id, trig in expected_triggers.items():
    check(f'manifest {doc_id} exact canonical trigger', docs[doc_id]['applicabilityRule'].get('triggerEvent') == trig)
artifact_text = text(COMMIT, ARTIFACT)
check('repair note uses incorrect _event-suffixed trigger labels', all(s in artifact_text for s in ['voluntary_or_walkaway_exit_event', 'equipment_return_event', 'final_settlement_event', 'settlement_dispute_event']))
check('matrix row does not propagate incorrect _event suffix', '_event' not in row['implementation_location'] and '_event' not in row['verification_evidence'])
fixture = work_text('tests/unit/legal-signature-fixture.ts')
contains('signature fixture exact B_STANDARD TP-LP-001 ready-document shape', fixture, [
    "programCode: 'B_STANDARD'", "transactionType: 'accelerated_lease_purchase'", "'TP-LP-001'", 'ready_for_signature',
])
check('signature fixture readiness restricted to TP-LP-001', 'TP-LP-002' not in fixture and 'TP-LP-003' not in fixture)
e2e = work_text('tests/e2e/legal-signing.spec.ts')
contains('signing e2e exact completion evidence shape', e2e, [
    "'2/2 signers'", "'completed'", "document_state: 'executed_copy_delivered'", "envelope_status: 'completed'", "executed: '1'", "delivered: '2'", 'TP-LP-001', 'not production execution',
])
check('browser e2e uses Prepare synthetic signing package action', 'Prepare synthetic signing package' in e2e)
check('browser final evidence query is filtered to fixture TP-LP-001 row', 'where rdi.id=$1' in e2e and '[fixture.required_document_instance_id]' in e2e)
actions = work_text('lib/actions/legal-workflow.ts')
prep_start = actions.index('export async function prepareSyntheticSigningPackageAction')
prep_end = actions.index('export async function beginSyntheticSigningAction', prep_start)
prep = actions[prep_start:prep_end]
contains('browser preparation action selects broad eligible generated documents', prep, [
    'rdi.generated_document_id is not null',
    "rdi.requirement_status in ('required','conditionally_required','optional')",
    "me.signature_requirement in ('required','conditional')",
    "me.electronic_signature_eligibility like 'provisional_eligible%'",
    "rdi.state in ('awaiting_internal_approval','approved_for_presentation','ready_for_signature')",
    'documentInstanceIds: documentIds',
])
check('browser preparation action has no TP-LP-001 restriction', 'TP-LP-001' not in prep)
generation = work_text('lib/contracts/generation.ts')
contains('generation links generated package documents as awaiting internal approval', generation, [
    'syncLegalWorkflowChecklistFromAuthoritativeFacts', "state='awaiting_internal_approval'", 'generated_document_linked_to_legal_checklist',
])
check('fixture readiness update is narrowly scoped to TP-LP-001 row', "update legal_required_document_instances set generated_document_id=$1,state='ready_for_signature' where organization_id=$2 and id=$3" in fixture)
unit_envelopes = work_text('tests/unit/signature-lifecycle.test.ts') + '\n' + work_text('tests/unit/legal-lifecycle-operations.test.ts') + '\n' + fixture
check('direct unit envelopes use explicit single-document input', 'documentInstanceIds: [fixture.required_document_instance_id]' in unit_envelopes)
selection_path = ROOT / 'lane-evidence/compliance/synthetic-demonstrations-docs-envelope-selection-run.txt'
check('envelope-selection static analysis output exists', selection_path.exists())
if selection_path.exists():
    selection = json.loads(selection_path.read_text(encoding='utf-8'))
    check('envelope-selection static analysis refutes single-document browser path', selection['selectedGeneratedDocumentCount'] == 29 and selection['prepareCandidateCount'] == 24 and selection['conclusion'].startswith('The browser preparation action is not accurately described as a single-document envelope path'))
ops = work_text('tests/unit/legal-lifecycle-operations.test.ts')
contains('lifecycle operations cover decline cancellation expiry serialization wet verification', ops, [
    'records contractor decline as an explicit terminal lifecycle outcome',
    'cancels an incomplete synthetic package without touching completed evidence',
    'expires active embedded sessions and expires the envelope only when no active recipients remain',
    'serializes concurrent decline and completion so terminal state cannot be resurrected',
    'verifies wet/manual execution separately from electronic completion and creates delivered nonbinding evidence',
    "executionMethod: 'wet_signature'", "state: 'executed_copy_delivered'", "validated: 'validated'", "delivered: '2'",
])
contractgen = work_text('tests/unit/contract-generation.test.ts')
contains('contract generation representative package coverage exact', contractgen, [
    'generates representative rendered packages for all four programs and the walk-away financing structure',
    "toEqual(['A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'])", "transactionType: 'walkaway_lease'", "walk-away-lease-option-addendum",
])
settlement = work_text('tests/e2e/settlement-escrow.spec.ts')
lifecycle_e2e = work_text('tests/e2e/lifecycle.spec.ts')
ancillary = work_text('tests/e2e/ancillary-services.spec.ts')
lifecycle_unit = work_text('tests/unit/lifecycle.test.ts') + '\n' + work_text('tests/unit/rob-management-lifecycle-gates.test.ts')
contains('adjacent settlement escrow demonstration exists', settlement, ['reversal', 'escrow', 'termination'])
contains('adjacent lifecycle payment/dispute demonstration exists', lifecycle_e2e, ['/ownership-progress', 'Record payment', 'purchase_payment_events', 'Payment progress is not characterized as vested ownership equity'])
contains('adjacent ancillary election demonstration exists', ancillary, ['ancillary'])
contains('adjacent lifecycle transition gates exist', lifecycle_unit, ['voluntary', 'title'])
arch_lines = work_text('docs/PHASE11_ARCHITECTURE.md').splitlines()
check('architecture line 135 exact required demonstration scenario inventory', arch_lines[134] == 'Synthetic demonstrations will cover successful lease-purchase completion, walk-away return, optional services, equipment financing, disputes/corrections, multi-party countersignature, wet-signature fallback, notarization-pending documents and termination closeout. Synthetic signatures are visibly nonbinding test artifacts and are never represented as genuine human execution.')
check('repair note claims both matrix files uniform CRLF', 'both files uniform CRLF' in artifact_text)
check('repair note records static validation and one-row diff', all(s in artifact_text for s in ['31/31 passed', '49 documents, 185 decision rows', '244 migrations', 'totals unchanged (84/54/5)', 'Diff confined to one row in each document']))
check('repair note preserves missing end-to-end scenario list', all(s in artifact_text for s in [
    'full lease-purchase completion through payoff/title transfer',
    'walk-away return execution through closeout',
    'optional-services execution tied to legal workflows',
    'equipment-financing completion tied to legal execution',
    'dispute/correction legal workflows',
    'restricted/notarization-pending documents',
    'termination closeout with final-settlement legal evidence',
]))
static_path = ROOT / 'lane-evidence/compliance/synthetic-demonstrations-docs-static-validation.txt'
if static_path.exists():
    static = static_path.read_text(encoding='utf-8', errors='replace')
    check('independent static validation captured', all(s in static for s in [
        'Tests  31 passed (31)', 'vitest_exit=0',
        'phase 12 traceability validation passed: 175 requirements', 'phase12_exit=0',
        'sync-migration-list: dynamic reconciliation conformant (244 migrations)', 'migration_list_exit=0',
    ]))

passed = sum(ok for _, ok in checks)
lines = ['synthetic-demonstrations documentation canon compact probe', f'checks_passed={passed}/{len(checks)}']
failed = [(n, i + 1) for i, (n, ok) in enumerate(checks) if not ok]
if failed:
    lines.append('failures:')
    lines += [f'{i}. {n}' for n, i in failed]
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
