#!/usr/bin/env python3
"""Compact Compliance canon probe for three technical-writer documentation-semantics repairs."""
from pathlib import Path
import csv
import hashlib
import io
import subprocess
import sys
from collections import Counter

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = 'bcb4b77a4f5076f12909036bc28e8b95c6b1357f'
OUT = Path(__file__).resolve().parent / 'docs-semantics-batch1-canon-probe.txt'
checks = []

COMMITS = {
    'signature': {
        'commit': '7bf7d086c3ea5a6ad6c6f5033fdf7691af05ac5a',
        'parent': '73076a6dcc6e51733a3368f2b9c1b19a4c4f6886',
        'row': 'P11-021',
        'artifact': 'lane-evidence/technical-writer/signature-status-synchronization-semantics-repair-2026-12-18.md',
        'hashes': {
            'docs/ARCHITECTURE-CURRENT-STATE.md': ('0a20032e859d110298faed1af06da47f4a539b091a1cfad3500a4a2a57facd62', 29091, 319),
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('2cd03a449a90ad6c0a3b34124d7bb6e0c96b087a797b70b1b30167fd06eefdf5', 27822, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('d69534b64e57d2d01c1c75bb56d2d49c4dfd1f5edd134eacb45ba456c84bd1df', 136287, 176),
            'lane-evidence/technical-writer/signature-status-synchronization-semantics-repair-2026-12-18.md': ('9a51457e1604443a234b4fd1734c932e99db8721429d213ad365986aba79eb33', 8564, 87),
        },
    },
    'contractor': {
        'commit': '54ca24addb55577fd7d0bbde625d8764f77ce9ed',
        'parent': 'dd6c4bd82ebcadb00041bdf7a76121f6731ffe11',
        'row': 'P11-020',
        'artifact': 'lane-evidence/technical-writer/contractor-legal-profile-semantics-repair-2026-12-18.md',
        'hashes': {
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('adfbaaa53a924b0d07aba14bc4601d92e253e1b48521e0a45d60d01b885a8418', 28610, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('a7346f65a90d804c7ce2a786a233ddc763544496cc1c350cc1a2b9acb9236f1e', 137384, 176),
            'lane-evidence/technical-writer/contractor-legal-profile-semantics-repair-2026-12-18.md': ('fc30a4b6cfc950c9d3b963790baa5fed2de46990b64feb51edb807265153caca', 7467, 66),
        },
    },
    'export': {
        'commit': 'fa670a093e8ba19ad6388ec2d4ef884f13721d0e',
        'parent': '4d97a9a5a8bc7e5657fcd1e1eafe617fd3967012',
        'row': 'P11-036',
        'artifact': 'lane-evidence/technical-writer/controlled-legal-export-semantics-repair-2026-12-18.md',
        'hashes': {
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('cd42bbd37c9813fdf841a4757282ca2210f5e72040cff8f1e6366e22c51747a1', 29704, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('39112e0497defd0ddd7ab3e689e1f2879b91e67ca76af464a164b178f0cdb9ed', 139128, 176),
            'lane-evidence/technical-writer/controlled-legal-export-semantics-repair-2026-12-18.md': ('6ed9198599ffb31928e8cb505b73b6cfc95a8908e60f02d9e0898ed898d59dff', 7308, 66),
        },
    },
}

def git(args, check=True):
    cp = subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)
    if check and cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp

def blob(rev, path):
    return git(['show', f'{rev}:{path}']).stdout

def canon(data):
    return data.replace(b'\r\n', b'\n').replace(b'\r', b'\n')

def text(rev, path):
    return blob(rev, path).decode('utf-8')

def csv_rows(rev):
    raw = blob(rev, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').decode('utf-8').replace('\r\n', '\n')
    return list(csv.DictReader(io.StringIO(raw)))

def row(rev, requirement_id):
    return next(r for r in csv_rows(rev) if r['requirement_id'] == requirement_id)

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

for label, meta in COMMITS.items():
    commit = meta['commit']
    for path, (sha, size, lines) in meta['hashes'].items():
        data = canon(blob(commit, path))
        check(f'{label} exact artifact identity {Path(path).name}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)
    changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', commit]).stdout.decode().splitlines()
    check(f'{label} commit changed exact documentation/evidence scope', sorted(changed) == sorted(meta['hashes']))
    forbidden = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/'))]
    check(f'{label} commit touched no frozen product/evidence surface', not forbidden, ';'.join(forbidden))
    numstat = git(['show', '--format=', '--numstat', commit]).stdout.decode().splitlines()
    doc_one_line = [x for x in numstat if x.startswith('1\t1\tdocs/')]
    check(f'{label} documentation diff exactly one line per docs file', len(doc_one_line) == len([p for p in meta['hashes'] if p.startswith('docs/')]))
    counts = Counter(r['phase12_classification'] for r in csv_rows(commit))
    check(f'{label} commit-time classification totals unchanged', len(csv_rows(commit)) == 175 and counts['Implemented but not independently verified'] == 86 and counts['Partially implemented'] == 50 and counts['Missing'] == 7)

# Signature-status row transition and persistence at reviewed head.
sig_old = row(COMMITS['signature']['parent'], 'P11-021')
sig_new = row(COMMITS['signature']['commit'], 'P11-021')
sig_head = row(REVIEWED_HEAD, 'P11-021')
check('signature repair removes unsupported no-execution-before-reconciliation claim', 'no execution before reconciliation' in sig_old['associated_tests'] and 'no execution before reconciliation' not in sig_new['associated_tests'])
check('signature repair states full-payload versus metadata-only boundary', 'parsed full payload JSON for verified matching-envelope events' in sig_new['implementation_location'] and 'metadata-only redacted quarantined intake evidence' in sig_new['implementation_location'])
check('signature repair states provisional direct-reconciliation boundary', 'requiring direct provider reconciliation' in sig_new['implementation_location'] and 'provisional pending direct provider reconciliation' in sig_new['current_status'])
check('signature repair adds migration 0227 dependency', '0227 governed webhook control plane' in sig_new['database_dependencies'])
check('signature row remains partial and release-blocking', sig_new['phase12_classification'] == 'Partially implemented' and sig_new['release_candidate_blocker'] == 'yes')
check('signature repaired semantics persist at reviewed head', sig_head['implementation_location'] == sig_new['implementation_location'] and sig_head['associated_tests'] == sig_new['associated_tests'])

route = text(REVIEWED_HEAD, 'app/api/webhooks/signature/[provider]/[organizationId]/route.ts')
check('webhook route enforces approved endpoint configuration', "configuration.status !== 'approved_for_sandbox'" in route and 'webhook endpoint is not configured' in route)
check('webhook route invokes governed database control plane', 'public.signature_webhook_ingest' in route)
check('webhook route exposes direct-reconciliation marker in response', 'requiresDirectProviderReconciliation' in route)
mig = text(REVIEWED_HEAD, 'db/migrations/0227_signature_webhook_control_plane.sql')
check('0227 full-payload condition is verified matching envelope', "v_persist_full_payload := v_verification_status = 'verified' and v_envelope_id is not null" in mig)
check('0227 quarantined persistence is metadata-only redacted', "'retentionClass', 'quarantined_metadata_only'" in mig and 'rawBodySha256' in mig)
check('0227 implements stale terminal nonprogressing watermark handling', 'ignored_existing_terminal' in mig and 'ignored_stale_event' in mig and 'ignored_nonprogressing_event' in mig)
check('0227 reconciliation evidence requires direct provider reconciliation', "'requiresDirectProviderReconciliation', true" in mig)
service = text(REVIEWED_HEAD, 'lib/legal-workflow/signature-service.ts')
check('typescript service has parallel full-or-redacted persistence shape', 'persistFullPayload' in service and 'quarantined_metadata_only' in service)
check('typescript service writes direct-reconciliation marker', 'requiresDirectProviderReconciliation: true' in service)
control_test = text(REVIEWED_HEAD, 'tests/unit/signature-webhook-control-plane.test.ts')
check('control-plane test verifies full payload and redacted headers', 'stored!.raw_body' in control_test and 'headers_redacted.authorization' in control_test)
check('control-plane test observes direct-reconciliation marker', 'requires_direct_provider_reconciliation: true' in control_test)
check('control-plane test covers cross-tenant and watermark behavior', 'prevents cross-tenant envelope use and preserves terminal/watermark status progression' in control_test)
hardening_test = text(REVIEWED_HEAD, 'tests/unit/signature-webhook-hardening.test.ts')
check('hardening test covers quarantined metadata-only redaction', 'redacts quarantined payload bytes while preserving hash/size evidence' in hardening_test)
check('hardening test covers governed-route accepted full-payload retention', 'accepts and deduplicates a verified synthetic webhook through the governed route lane' in hardening_test)

# Contractor legal profile row transition and source truth.
ctr_old = row(COMMITS['contractor']['parent'], 'P11-020')
ctr_new = row(COMMITS['contractor']['commit'], 'P11-020')
ctr_head = row(REVIEWED_HEAD, 'P11-020')
check('contractor repair replaces requirement-restating implementation text', ctr_old['implementation_location'] == 'Contractor profile legal-lifecycle visibility and portal quick actions expose appropriate stage/document state' and ctr_new['implementation_location'] != ctr_old['implementation_location'])
check('contractor repair states permission-gated ten-workflow management summary', 'permission-gated and summarizes up to ten legal workflows' in ctr_new['implementation_location'])
check('contractor repair states quick action is navigation-only', 'quick action is a navigation link rather than a state-bearing widget' in ctr_new['implementation_location'])
check('contractor repair states latest-workflow versus all-workflow package boundary', 'most recently updated workflow' in ctr_new['implementation_location'] and 'signing packages across all of that contractor' in ctr_new['implementation_location'])
check('contractor repair discloses multi-workflow coverage gap', 'no committed test covers multiple simultaneous workflows, workflow-selection semantics, or management denial of the legal tab' in ctr_new['associated_tests'])
check('contractor row remains implemented-not-independently-verified without blocker promotion', ctr_new['phase12_classification'] == 'Implemented but not independently verified' and ctr_new['release_candidate_blocker'] == 'no')
check('contractor repaired semantics persist at reviewed head', ctr_head['implementation_location'] == ctr_new['implementation_location'] and ctr_head['associated_tests'] == ctr_new['associated_tests'])
profile = text(REVIEWED_HEAD, 'app/(authenticated)/contractors/[id]/page.tsx')
check('management profile legal tab permission-gated', "context.permissions.has('legal.workflow.read')" in profile)
check('management profile query summarizes at most ten workflows', 'order by wi.updated_at desc limit 10' in profile and 'required_count' in profile and 'awaiting_count' in profile and 'blocked_count' in profile)
portal = text(REVIEWED_HEAD, 'app/portal/page.tsx')
check('portal contractor branch requires exactly one linked contractor identity', 'contractorIdentityCount === 1' in portal and 'contractorId = contractorIdentityCount === 1' in portal)
check('portal Agreements entry is a quick-action navigation link', "['/portal/agreements', 'Agreements', FileText]" in portal)
agreements = text(REVIEWED_HEAD, 'app/portal/agreements/page.tsx')
check('agreements page selects first workflow ordered by updated_at desc', 'order by updated_at desc' in agreements and 'workflowId = workflows.rows[0]?.id' in agreements)
check('agreements document query excludes internal-only rows', "me.required_status <> 'internal_only'" in agreements)
check('agreements package query is contractor-scoped not first-workflow-scoped', 'wi.contractor_id=$2' in agreements and 'workflow_instance_id=$2' not in agreements.split('const packages = await db.query',1)[1].split('return { workflows',1)[0])
e2e = text(REVIEWED_HEAD, 'tests/e2e/legal-workflows.spec.ts')
check('browser evidence covers internal-only hiding and portal agreements link', 'hides internal-only records' in e2e and "getByRole('link', { name: /Agreements/ })" in e2e)
check('browser evidence covers authorized management legal-profile link', 'contractor profile exposes restricted legal lifecycle link for authorized management' in e2e)
portal_e2e = text(REVIEWED_HEAD, 'tests/e2e/contractor-portal.spec.ts')
check('browser evidence covers progress-count optional-document boundary', 'counts executed optional documents in neither numerator nor percent overflow' in portal_e2e)
rls = text(REVIEWED_HEAD, 'tests/unit/legal-workflow-rls.test.ts')
check('RLS evidence covers isolation internal-only hiding and direct-write denial', 'hides internal-only manifest/checklist rows and other contractors workflow records' in rls and 'contractor_direct_database_write_attempt' in rls)

# Controlled legal export row transition and source truth.
exp_old = row(COMMITS['export']['parent'], 'P11-036')
exp_new = row(COMMITS['export']['commit'], 'P11-036')
exp_head = row(REVIEWED_HEAD, 'P11-036')
check('export repair replaces broad row-completeness validation claim', 'row completeness' in exp_old['associated_tests'] and 'row completeness' not in exp_new['associated_tests'])
check('export repair states dual permission gate', 'legal.evidence.read' in exp_new['implementation_location'] and 'reports.export_scoped' in exp_new['implementation_location'])
check('export repair states guard-before-generation and evidence tuple', 'governance runs before byte generation' in exp_new['implementation_location'] and 'purpose, row-count, byte-length, and content-hash evidence' in exp_new['implementation_location'])
check('export repair states bounded audit excerpt', 'newest 5000 rows, 1000-character payload excerpts' in exp_new['implementation_location'])
check('export repair states PDF truncation and CSV/XLSX row boundary', 'first 32 rows and first 7 fields' in exp_new['implementation_location'] and 'CSV/XLSX carry the query rows' in exp_new['implementation_location'])
check('export repair discloses missing negative and concurrency coverage', 'No committed test proves route-level unauthenticated/permission denial' in exp_new['associated_tests'] and 'simultaneous-request rate-count behavior' in exp_new['associated_tests'])
check('export row remains partial and release-blocking', exp_new['phase12_classification'] == 'Partially implemented' and exp_new['release_candidate_blocker'] == 'yes')
check('export repaired semantics persist at reviewed head', exp_head['implementation_location'] == exp_new['implementation_location'] and exp_head['associated_tests'] == exp_new['associated_tests'])
export_route = text(REVIEWED_HEAD, 'app/api/legal-workflows/[report]/[format]/route.ts')
check('export route exact report and format enums', "z.enum(['inventory','dependency_matrix','readiness','audit'])" in export_route and "z.enum(['csv','xlsx','pdf'])" in export_route)
check('export route requires both management permissions', "requireManagementContext('legal.evidence.read')" in export_route and "requireManagementContext('reports.export_scoped')" in export_route)
check('export route guard precedes byte generation and rejection returns', export_route.index('enforceControlledExportGuard({') < export_route.index('legalRowsToCsv(rows)') and export_route.index('!guard.allowed') < export_route.index('recordExportEvidence('))
check('export route records purpose row byte and fingerprint evidence', 'exportPurpose' in export_route and 'rowCount: rows.length' in export_route and 'byteLength: bytes.byteLength' in export_route and 'artifactHash: fingerprintExportContent(bytes)' in export_route)
reports = text(REVIEWED_HEAD, 'lib/legal-workflow/reports.ts')
check('audit report limited to legal workflow events newest 5000', 'from legal_workflow_events e' in reports and 'limit 5000' in reports)
check('audit report truncates payloads to 1000 characters', 'left(e.event_payload::text,1000)' in reports)
check('PDF renderer truncates rows and fields', 'rows.slice(0, 32)' in reports and 'keys.slice(0, 7)' in reports and 'use CSV/XLSX for the complete export' in reports)
gov = text(REVIEWED_HEAD, 'lib/export-governance.ts')
check('export governance documents simultaneous-request limitation', 'simultaneous requests can both pass the guard before' in gov)
check('export governance enforces role grain scope and rate boundaries', 'controlledExportScopeCaps' in gov and 'controlledExportRateLimits' in gov and 'grain_forbidden' in gov and 'rate_limited' in gov)
reports_test = text(REVIEWED_HEAD, 'tests/unit/legal-reports.test.ts')
check('legal report tests exact inventory count and minimum dependency count', 'expect(inventory).toHaveLength(inventoryDocumentCount)' in reports_test and 'expect(dependencies.length).toBeGreaterThan(40)' in reports_test)
check('legal report tests nonempty readiness audit states and artifact signatures', 'expect(readiness.length).toBeGreaterThan(0)' in reports_test and "toBe('PK')" in reports_test and "toBe('%PDF')" in reports_test)
wiring_test = text(REVIEWED_HEAD, 'tests/unit/export-governance-wiring.test.ts')
check('export wiring tests pin guard before evidence and generation', 'guard evaluation is ordered before evidence recording' in wiring_test and 'guard evaluation is ordered before artifact byte generation' in wiring_test)
gov_test = text(REVIEWED_HEAD, 'tests/unit/export-governance.test.ts')
check('export governance tests exact rate scope grain and fingerprint boundaries', 'content fingerprints are sha256' in gov_test and 'row scope caps bind per role and grain' in gov_test and 'rate limits bind at the role threshold' in gov_test)

for label, meta in COMMITS.items():
    artifact = text(meta['commit'], meta['artifact'])
    check(f'{label} writer artifact disclaims certification and readiness claims', 'certification' in artifact and ('readiness promotion' in artifact or 'production-readiness' in artifact))
    check(f'{label} writer artifact requests interim manual documentation review', 'interim manual documentation review' in artifact)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'technical-writer documentation semantics batch-1 compact canon probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_bytes(('\n'.join(lines) + '\n').encode('utf-8'))
print('\n'.join(lines))
sys.exit(1 if failed else 0)
