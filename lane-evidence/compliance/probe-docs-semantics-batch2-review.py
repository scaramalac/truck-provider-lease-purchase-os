#!/usr/bin/env python3
"""Compact Compliance canon probe for five technical-writer documentation-semantics repairs."""
from pathlib import Path
import csv
import hashlib
import io
import subprocess
import sys
from collections import Counter

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = 'b773c632b36c06094c69d5efe104a605aafaee48'
OUT = Path(__file__).resolve().parent / 'docs-semantics-batch2-canon-probe.txt'
checks = []

COMMITS = {
    'wizard': {
        'commit': 'e8f014e911f61801e288b2bb0cc610eb8ac144de',
        'parent': 'cf5a3f321bab023394e4f159023f51da1684f2d6',
        'row': 'P11-018',
        'artifact': 'lane-evidence/technical-writer/contractor-signing-wizard-semantics-repair-2026-12-18.md',
        'counts': (85, 51, 7),
        'hashes': {
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('8ca65a06e40dc2f27d5b15c41364b2d9e19a70ad14eae58ddbe5d536118ab4ee', 31925, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('87503272514717ea7180120933c5651803c34b1d398b0666fda36ff201c1a948', 142735, 176),
            'lane-evidence/technical-writer/contractor-signing-wizard-semantics-repair-2026-12-18.md': ('ecb544d347e75def360dfc7f6c65fc3d7a7eeca336b8416e7cb8077de70e62be', 8679, 71),
        },
    },
    'field': {
        'commit': '091a00da19cdecde37145dd84f8d678048c2ae6a',
        'parent': '1511f2986ab609cf4f282875fb8cb8a76bdb7b99',
        'row': 'P11-017',
        'artifact': 'lane-evidence/technical-writer/signature-field-mapping-semantics-repair-2026-12-18.md',
        'counts': (85, 51, 7),
        'hashes': {
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('ed2bc2d6bd293d0fbdd737d942433d9b943b8c7e1ffd8d926b661f16779041c1', 35126, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('0bb2d1509cccf462d7fd06d520000685ddf3787ff391d18cec3261028d0a6f29', 147774, 176),
            'lane-evidence/technical-writer/signature-field-mapping-semantics-repair-2026-12-18.md': ('2d07f9c5448c92b2634feebaa2e6e5d58dc190dc0bc0431f6bfb28493909df8b', 6304, 62),
        },
    },
    'command': {
        'commit': '2eb598d6032ef95d2ba52c3f8918963613869d1e',
        'parent': '60d83badac30b79986f4cb67dd5a55cd90101bfe',
        'row': 'P11-019',
        'artifact': 'lane-evidence/technical-writer/legal-command-center-semantics-repair-2026-12-18.md',
        'counts': (85, 51, 7),
        'hashes': {
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('2872f4b7d75accf1724823e2677aae11eed2a55998e20be2b38bcb3af05e468f', 36377, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('d77fed1711e07f7fc7948b22eca17eef5dd0096cf7695be9421da511d52cd7e4', 149761, 176),
            'lane-evidence/technical-writer/legal-command-center-semantics-repair-2026-12-18.md': ('9a012ec7c3b91ab8c44d088463ccb5db8ddd85116253c056d786bfa4fab8f8cf', 6169, 61),
        },
    },
    'lifecycle': {
        'commit': 'a672118e789ad11fcd91c06d13d040f5821317d4',
        'parent': 'f8da7d3ba483accaaffa881de6a19438a5c1ade4',
        'row': 'P11-027',
        'artifact': 'lane-evidence/technical-writer/declined-incomplete-corrected-request-semantics-repair-2026-12-18.md',
        'counts': (85, 52, 6),
        'hashes': {
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('fb91f0091b8787329c6a1eb906c1197ead5d40ed0c52e0fe65a18102dad64a7b', 39575, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('0c73e662a1ff9ec5e99a184d0e4fda155690498371aa4d6255bc6b379f4ac2d6', 154159, 176),
            'lane-evidence/technical-writer/declined-incomplete-corrected-request-semantics-repair-2026-12-18.md': ('540ae04e80a7cdd37f79a862aa90101994c52812f466931b777f855b959d57f5', 8016, 63),
        },
    },
    'notify': {
        'commit': '7c1769e45cfb5efdc2541be6195b3458a2ea5e45',
        'parent': 'f98f1c6604565d7b8bb93c8a88994ac40446547f',
        'row': 'P11-028',
        'artifact': 'lane-evidence/technical-writer/notifications-reminders-semantics-repair-2026-12-18.md',
        'counts': (85, 52, 6),
        'hashes': {
            'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('45d1bc74660f92c867a272725e145ad569c0973e029100f8e88e26ffbd3ef33e', 40929, 66),
            'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('0ad4297cf1da2cb8126032dbb4b4dd239a1104626fcbcfef230a9b6e65a53d1a', 156005, 176),
            'lane-evidence/technical-writer/notifications-reminders-semantics-repair-2026-12-18.md': ('8d19cc755bd690fbd3095bfa51313263b0e6ef2d99ec085023ac89da57c422de', 7190, 61),
        },
    },
}

WIZARD_TIMING_COMMIT = 'bd05c967a778b96de0d73d6a6ede8e2badc2aad6'
WIZARD_CORRECTED_ARTIFACT_HASH = ('ad0f204f8278c3f388a61ff40ba7f2f55fc910e86330b0006f14b2db99d580a1', 9027, 71)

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
    check(f'{label} documentation diff exactly one line per docs file', len(doc_one_line) == 2)
    counts = Counter(r['phase12_classification'] for r in csv_rows(commit))
    impl, partial, missing = meta['counts']
    check(f'{label} commit-time classification totals exact', len(csv_rows(commit)) == 175 and counts['Implemented but not independently verified'] == impl and counts['Partially implemented'] == partial and counts['Missing'] == missing and counts['Awaiting legal or professional approval'] == 29)

wiz_corr_path = COMMITS['wizard']['artifact']
wiz_corr = canon(blob(WIZARD_TIMING_COMMIT, wiz_corr_path))
sha, size, lines = WIZARD_CORRECTED_ARTIFACT_HASH
check('wizard additive timing-correction artifact exact identity', hashlib.sha256(wiz_corr).hexdigest() == sha and len(wiz_corr) == size and wiz_corr.count(b'\n') == lines)
wiz_corr_changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', WIZARD_TIMING_COMMIT]).stdout.decode().splitlines()
check('wizard timing correction changed only its artifact', wiz_corr_changed == [wiz_corr_path])
wiz_corr_numstat = git(['show', '--format=', '--numstat', WIZARD_TIMING_COMMIT]).stdout.decode().strip()
check('wizard timing correction is a two-line artifact-only correction', wiz_corr_numstat.startswith('2\t2\t' + wiz_corr_path))
wiz_corr_text = text(WIZARD_TIMING_COMMIT, wiz_corr_path)
check('wizard timing correction does not alter implementation findings', 'binding-run1-findings-adjudication-2026-12-18.md' in wiz_corr_text and 'Repaired exactly one semantic row' in wiz_corr_text and 'P11-018' in wiz_corr_text)

wiz_old = row(COMMITS['wizard']['parent'], 'P11-018')
wiz_new = row(COMMITS['wizard']['commit'], 'P11-018')
wiz_head = row(REVIEWED_HEAD, 'P11-018')
check('wizard repair reclassifies implemented to partial and promotes blocker', wiz_old['phase12_classification'] == 'Implemented but not independently verified' and wiz_old['release_candidate_blocker'] == 'no' and wiz_new['phase12_classification'] == 'Partially implemented' and wiz_new['release_candidate_blocker'] == 'yes')
check('wizard repair adds migration 0224 dependency', '0224 contractor signing write isolation' in wiz_new['database_dependencies'])
check('wizard repair states exact package identity rather than document preview', 'identifiers/titles/hashes' in wiz_new['implementation_location'] and 'does not provide complete generated-document preview/download' in wiz_new['implementation_location'])
check('wizard repair states missing purpose and correction layers', 'dedicated plain-language purpose explanations' in wiz_new['implementation_location'] and 'non-declining correction/clarification requests' in wiz_new['implementation_location'])
check('wizard repair states narrow progress-preservation boundary', 'durable consent/status plus expiring signing sessions' in wiz_new['implementation_location'] and 'distinct save-and-resume wizard mechanism' in wiz_new['implementation_location'])
check('wizard verification evidence exactly separates positive and absent coverage', 'typed-name mismatch, signing completion, decline outcome' in wiz_new['verification_evidence'] and 'vehicle-operation non-pressure behavior, or mobile-width wizard rendering' in wiz_new['verification_evidence'])
check('wizard repaired semantics persist at reviewed head', wiz_head['implementation_location'] == wiz_new['implementation_location'] and wiz_head['verification_evidence'] == wiz_new['verification_evidence'] and wiz_head['phase12_classification'] == wiz_new['phase12_classification'])
arch = text(REVIEWED_HEAD, 'docs/PHASE11_ARCHITECTURE.md')
check('architecture baseline requires complete preview purposes correction progress and nonpressure', 'complete document preview/download' in arch and 'plain-language purpose explanations' in arch and 'correction/clarification requests' in arch and 'legitimate progress preservation' in arch and 'operating a vehicle' in arch)
sign_page = text(REVIEWED_HEAD, 'app/portal/agreements/sign/[sessionId]/page.tsx')
check('signing page lists document identifiers titles and hashes', 'document_identifier' in sign_page and 'document_hash' in sign_page and 'sha256' in sign_page)
check('signing page collects typed name intent identity or decline', 'typedLegalName' in sign_page and 'signatureIntent' in sign_page and 'identityAssertion' in sign_page and 'declineReason' in sign_page)
agreements = text(REVIEWED_HEAD, 'app/portal/agreements/page.tsx')
portal_docs = agreements + sign_page
check('portal signing surfaces contain no preview or download control', 'download' not in portal_docs.lower() and 'preview' not in portal_docs.lower())
check('portal signing surfaces contain no correction or clarification request flow', 'correction' not in portal_docs.lower() and 'clarification' not in portal_docs.lower())
check('agreements workspace exposes consent package stages reasons and blocking notices', 'electronicConsent' in agreements and 'packageIntent' in agreements and 'Agreement lifecycle progress' in agreements and 'applicability_reason' in agreements and 'Production signing remains blocked' in agreements)
check('agreements workspace filters internal-only rows', "me.required_status <> 'internal_only'" in agreements)
contractor_signing = text(REVIEWED_HEAD, 'lib/legal-workflow/contractor-signing.ts')
check('contractor signing uses controlled migration 0224 functions', 'legal_record_contractor_consent' in contractor_signing and 'legal_begin_contractor_embedded_signing' in contractor_signing and 'legal_complete_contractor_embedded_signing' in contractor_signing and 'legal_decline_contractor_embedded_signing' in contractor_signing)
legal_signing_test = text(REVIEWED_HEAD, 'tests/e2e/legal-signing.spec.ts')
check('browser signing coverage includes completion and decline', 'synthetic signing wizard completes contractor signature and carrier countersignature with execution evidence' in legal_signing_test and 'contractor decline creates an explicit terminal synthetic lifecycle outcome' in legal_signing_test)
check('browser signing coverage includes typed-name mismatch and package hash review', 'signing_error=typed-name-mismatch' in legal_signing_test and 'sha256Hex' in legal_signing_test)
check('no mobile-width or vehicle-operation coverage in signing browser corpus', 'setViewportSize' not in legal_signing_test and 'vehicle' not in legal_signing_test.lower())
isolation_test = text(REVIEWED_HEAD, 'tests/unit/contractor-signing-isolation.test.ts')
check('write isolation coverage includes identity concurrency decline and cross-tenant denial', 'rejects cross-contractor, cross-tenant, wrong-user, wrong-name, and noncontractor completion attempts' in isolation_test and 'allows exactly one concurrent completion to win the envelope lock' in isolation_test and 'declines only the owning contractor session and closes the synthetic package atomically' in isolation_test)

fld_old = row(COMMITS['field']['parent'], 'P11-017')
fld_new = row(COMMITS['field']['commit'], 'P11-017')
fld_head = row(REVIEWED_HEAD, 'P11-017')
check('field repair corrects schema dependency from 0111/0155 to 0106/0111', fld_old['database_dependencies'] == '0111 signature field schema plus 0155 envelope-document immutability' and fld_new['database_dependencies'] == '0106 signature field schema plus 0111 coordinate metadata columns')
check('field repair states unmeasured canonical metadata boundary', 'persists default/unmeasured coordinate metadata' in fld_new['implementation_location'] and 'validating it against rendered pages' in fld_new['implementation_location'])
check('field repair states same-envelope consistency is not database-enforced', 'does not enforce that a field' in fld_new['implementation_location'] and 'belong to the same envelope' in fld_new['implementation_location'])
check('field repair states missing final-PDF and overlap validation', 'No final-PDF page-bound, crop-box/rotation conversion, or operative-text overlap validation exists' in fld_new['implementation_location'])
check('field verification evidence exactly separates count coverage from exact-field gaps', 'count a persisted field row' in fld_new['verification_evidence'] and 'exact persisted field type, coordinates, dimensions, required flag' in fld_new['verification_evidence'])
check('field row remains partial and release-blocking', fld_new['phase12_classification'] == 'Partially implemented' and fld_new['release_candidate_blocker'] == 'yes')
check('field repaired semantics persist at reviewed head', fld_head['implementation_location'] == fld_new['implementation_location'] and fld_head['verification_evidence'] == fld_new['verification_evidence'])
mig0106 = text(REVIEWED_HEAD, 'db/migrations/0106_legal_workflow_foundation.sql')
check('migration 0106 creates signature field type coordinates dimensions and validation status', 'create table signature_fields' in mig0106 and 'field_type text not null' in mig0106 and 'x_position numeric(10,4)' in mig0106 and 'validation_status' in mig0106)
check('migration 0106 constrains positive page width and height', 'page_number integer not null check (page_number > 0)' in mig0106 and 'check (width > 0 and height > 0)' in mig0106)
check('migration 0106 foreign keys independently target document and recipient parents', 'references signature_envelope_documents(id, organization_id)' in mig0106 and 'references signature_envelope_recipients(id, organization_id)' in mig0106)
mig0111 = text(REVIEWED_HEAD, 'db/migrations/0111_signature_operations_foundation.sql')
check('migration 0111 adds canonical coordinate metadata columns', 'coordinate_unit' in mig0111 and 'coordinate_origin' in mig0111 and 'page_width' in mig0111 and 'page_rotation' in mig0111 and 'provider_conversion_version' in mig0111)
service = text(REVIEWED_HEAD, 'lib/legal-workflow/signature-service.ts')
check('service rejects unmatched field document or recipient keys', "throw new Error('signature field does not match envelope document/recipient keys')" in service)
check('service inserts fields as pending render validation without coordinate metadata values', "validation_status)\n       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending_render_validation')" in service)
provider = text(REVIEWED_HEAD, 'lib/legal-workflow/signature-provider.ts')
check('provider validates unknown field keys and positive dimensions', 'signature field references unknown recipient' in provider and 'signature field references unknown document' in provider and 'signature field dimensions must be positive' in provider)
register = text(REVIEWED_HEAD, 'docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md')
check('provider register requires final-render page and overlap validation', 'overlapping operative text' in register and 'crop boxes' in register and 'rotation' in register)
prov_test = text(REVIEWED_HEAD, 'tests/unit/signature-provider.test.ts')
check('adapter tests cover unknown recipient and document key rejection', 'unknown recipient' in prov_test and 'unknown document' in prov_test)
svc_test = text(REVIEWED_HEAD, 'tests/unit/signature-service.test.ts')
check('service test asserts persisted field count but not exact field tuple', "field_count: '1'" in svc_test and 'x_position' not in svc_test and 'field_type' not in svc_test)
check('write isolation corpus includes signature_fields privilege boundaries', "'signature_fields'" in isolation_test)
field_tests = prov_test + svc_test + isolation_test
check('field test corpus lacks malformed same-envelope coordinate and overlap coverage', 'nonfinite' not in field_tests and 'same-envelope' not in field_tests and 'operative-text' not in field_tests and 'coordinate_unit' not in field_tests)

cmd_old = row(COMMITS['command']['parent'], 'P11-019')
cmd_new = row(COMMITS['command']['commit'], 'P11-019')
cmd_head = row(REVIEWED_HEAD, 'P11-019')
check('command repair replaces summary-count-only implementation wording', 'summary count of open deadline rows' in cmd_old['implementation_location'] and 'Exception/deadline queues are absent; only counts are displayed' in cmd_new['implementation_location'])
check('command repair states portfolio metrics blockers exports and matrix', 'portfolio counts' in cmd_new['implementation_location'] and 'missing-document blockers' in cmd_new['implementation_location'] and 'controlled-export links' in cmd_new['implementation_location'] and 'requirement-status matrix' in cmd_new['implementation_location'])
check('command repair states bounded dependency and audit slices', 'up to 200 dependency rows' in cmd_new['implementation_location'] and 'latest 30 audit events' in cmd_new['implementation_location'])
check('command repair states permission-separated management actions', 'legal.workflow.manage' in cmd_new['implementation_location'] and 'legal.signature.manage' in cmd_new['implementation_location'])
check('command verification evidence discloses matrix permission truncation and queue gaps', 'exact matrix cell values/counts' in cmd_new['verification_evidence'] and 'dependency/audit truncation boundaries' in cmd_new['verification_evidence'] and 'permission-based action hiding or read/manage denial' in cmd_new['verification_evidence'] and 'deadline/exception queue behavior' in cmd_new['verification_evidence'])
check('command row remains partial and release-blocking', cmd_new['phase12_classification'] == 'Partially implemented' and cmd_new['release_candidate_blocker'] == 'yes')
check('command repaired semantics persist at reviewed head', cmd_head['implementation_location'] == cmd_new['implementation_location'] and cmd_head['verification_evidence'] == cmd_new['verification_evidence'])
dashboard = text(REVIEWED_HEAD, 'app/(authenticated)/legal-workflows/page.tsx')
check('dashboard permission-gated by legal workflow read', "requirePermission('legal.workflow.read')" in dashboard)
check('dashboard counts open exceptions and open deadlines only', 'count(*)::text from legal_document_exceptions' in dashboard and 'count(*)::text from legal_deadlines' in dashboard)
check('dashboard renders missing blockers controlled exports workflow counts and matrix', 'Mandatory missing workflow documents' in dashboard and 'Controlled legal exports' in dashboard and 'Contractor legal workflows' in dashboard and 'Contractor-by-document completion matrix' in dashboard)
check('matrix visible cells are requirement-status oriented labels', "if (status === 'required') return ['REQ'" in dashboard and "if (status === 'conditionally_required') return ['COND'" in dashboard and 'cell?.requirementStatus' in dashboard)
detail = text(REVIEWED_HEAD, 'app/(authenticated)/legal-workflows/[workflowId]/page.tsx')
check('detail permission-gated and separates manage permissions', "requirePermission('legal.workflow.read')" in detail and "context.permissions.has('legal.workflow.manage')" in detail and "context.permissions.has('legal.signature.manage')" in detail)
check('detail bounds dependencies to 200 and audit events to 30', 'limit 200' in detail and 'limit 30' in detail)
check('detail renders gate facts lifecycle packages manual evidence and document checklist', 'Workflow gate position' in detail and 'Lifecycle stages' in detail and 'Synthetic signature package' in detail and 'Manual, wet-signature and notarization fallback' in detail and 'Required document checklist' in detail)
workflows_e2e = text(REVIEWED_HEAD, 'tests/e2e/legal-workflows.spec.ts')
check('command browser coverage includes dashboard detail blockers matrix export and profile linkage', 'management legal command center and workflow detail render deterministic blocked checklists' in workflows_e2e and 'contractor profile exposes restricted legal lifecycle link for authorized management' in workflows_e2e)
assurance = text(REVIEWED_HEAD, 'tests/e2e/phase12-functional-assurance.spec.ts')
check('phase12 assurance covers malformed unknown detail and mobile width', 'legal workflow detail rejects malformed or unknown identifiers and remains accessible at mobile width' in assurance and 'setViewportSize({ width: 390' in assurance)
mgmt_rls = text(REVIEWED_HEAD, 'tests/unit/legal-management-rls.test.ts')
check('management RLS covers tenant cancellation countersignature and manual review', 'cross tenant cancellation attempt' in mgmt_rls and 'submits and independently verifies manual execution evidence' in mgmt_rls)
command_tests = workflows_e2e + assurance + mgmt_rls
check('command test corpus lacks exact matrix truncation permission-negative and queue coverage', 'matrix cell values' not in command_tests and 'truncation' not in command_tests and 'deadline queue' not in command_tests and 'exception queue' not in command_tests)

lex_old = row(COMMITS['lifecycle']['parent'], 'P11-027')
lex_new = row(COMMITS['lifecycle']['commit'], 'P11-027')
lex_head = row(REVIEWED_HEAD, 'P11-027')
check('lifecycle repair replaces overcompressed terminal implementation wording', 'terminal-state UI/database lockout' in lex_old['implementation_location'] and 'terminal envelope/recipient status rows are not themselves immutable' in lex_new['implementation_location'])
check('lifecycle repair distinguishes contractor decline and management cancellation', 'contractor decline function' in lex_new['implementation_location'] and 'management cancellation of an incomplete synthetic envelope voids envelope documents' in lex_new['implementation_location'])
check('lifecycle repair states expiration helper is unwired', 'expireEmbeddedSigningSessions' in lex_new['implementation_location'] and 'no application route, scheduler, or job invocation' in lex_new['implementation_location'])
check('lifecycle repair states sequential ordering is latent parallel-mode behavior', 'operational synthetic package preparation assigns contractor and carrier signing order 1' in lex_new['implementation_location'] and 'producing parallel mode' in lex_new['implementation_location'])
check('lifecycle verification evidence exactly separates positive coverage and uncovered behaviors', 'concurrent decline/completion serialization' in lex_new['verification_evidence'] and 'automatic expiration scheduling/invocation' in lex_new['verification_evidence'] and 'positive/negative sequential-order outcomes' in lex_new['verification_evidence'])
check('lifecycle row remains partial and release-blocking', lex_new['phase12_classification'] == 'Partially implemented' and lex_new['release_candidate_blocker'] == 'yes')
check('lifecycle repaired semantics persist at reviewed head', lex_head['implementation_location'] == lex_new['implementation_location'] and lex_head['verification_evidence'] == lex_new['verification_evidence'])
mig0224 = text(REVIEWED_HEAD, 'db/migrations/0224_contractor_signature_write_isolation.sql')
check('migration 0224 decline validates contractor ownership active user and terminal state', 'contractor can decline only their own package' in mig0224 and 'authenticated user is not active for this contractor' in mig0224 and 'signature envelope is already terminal' in mig0224)
check('migration 0224 decline updates recipient envelope request sessions documents and evidence', "set status = 'declined'" in mig0224 and 'signature_envelope_declined' in mig0224 and "set state = 'declined'" in mig0224)
check('migration 0224 completion contains sequential-order guard', "v_session.signing_order_mode = 'sequential'" in mig0224 and 'sequential signing order requires prior recipients to sign first' in mig0224)
lifecycle_ops = text(REVIEWED_HEAD, 'lib/legal-workflow/lifecycle-operations.ts')
check('management cancellation refuses completed and terminal envelopes and voids documents', 'completed envelope cannot be cancelled' in lifecycle_ops and 'signature envelope is already terminal' in lifecycle_ops and "documentState: 'voided'" in lifecycle_ops)
check('expiration helper expires sessions recipients and terminalizes only when no active recipients', 'expireEmbeddedSigningSessions' in lifecycle_ops and "set status='expired'" in lifecycle_ops and 'all active embedded signing sessions expired' in lifecycle_ops)
actions = text(REVIEWED_HEAD, 'lib/actions/legal-workflow.ts')
check('expiration helper is not invoked by application action or scheduler', 'expireEmbeddedSigningSessions' not in actions)
mig0125 = text(REVIEWED_HEAD, 'db/migrations/0125_embedded_signing_terminal_lockout.sql')
mig0126 = text(REVIEWED_HEAD, 'db/migrations/0126_embedded_terminal_lockout_update_correction.sql')
check('migrations 0125 and 0126 implement embedded terminal lockout trigger logic', 'embedded_signing_sessions_terminal_lockout' in mig0125 and 'terminal or signed recipient' in mig0125 and "NEW.status not in ('created','opened','completed')" in mig0126)
mig0155 = text(REVIEWED_HEAD, 'db/migrations/0155_signature_envelope_document_immutability.sql')
check('migration 0155 immutability applies to envelope document membership after preparation', 'signature envelope document evidence is immutable after envelope preparation' in mig0155 and "parent_status not in ('draft','created')" in mig0155)
check('service completion also carries sequential-order branch', "row.signing_order_mode === 'sequential'" in service and 'prior recipients to sign first' in service)
check('operational package preparation assigns both recipient signing orders to one', "role: 'contractor'" in actions and 'signingOrder: 1' in actions and "role: 'carrier'" in actions and actions.count('signingOrder: 1') >= 2)
check('package preparation derives parallel mode for equal signing orders', 'signingOrderMode: input.recipients.some' in service and "? 'sequential' : 'parallel'" in service)
check('signing page hides completion for expired inactive sessions but retains decline form', 'expired ||' in sign_page and 'Decline this package' in sign_page and 'completeSyntheticSigningAction' in sign_page)
lifecycle_test = text(REVIEWED_HEAD, 'tests/unit/legal-lifecycle-operations.test.ts')
check('lifecycle operations tests cover decline immutability cancellation expiration concurrency and reconciliation', 'records contractor decline as an explicit terminal lifecycle outcome' in lifecycle_test and 'locks envelope document membership and hashes after preparation and terminal outcomes' in lifecycle_test and 'cancels an incomplete synthetic package without touching completed evidence' in lifecycle_test and 'expires active embedded sessions and expires the envelope only when no active recipients remain' in lifecycle_test and 'serializes concurrent decline and completion so terminal state cannot be resurrected' in lifecycle_test)
check('contractor isolation test covers governed decline closure', 'declines only the owning contractor session and closes the synthetic package atomically' in isolation_test)
check('browser lifecycle exception coverage is decline-only', 'contractor decline creates an explicit terminal synthetic lifecycle outcome' in legal_signing_test and 'cancel' not in legal_signing_test.lower() and 'expir' not in legal_signing_test.lower())

ntf_old = row(COMMITS['notify']['parent'], 'P11-028')
ntf_new = row(COMMITS['notify']['commit'], 'P11-028')
ntf_head = row(REVIEWED_HEAD, 'P11-028')
check('notification repair replaces no-surface wording with adjacent primitive boundary', ntf_old['implementation_location'] == 'No configurable legal reminder engine exists at the integration tip' and 'generic `notifications` storage' in ntf_new['implementation_location'])
check('notification repair states operational workflow target is not legal workflow', 'references the separate operational `workflow_instances` table rather than `legal_workflow_instances`' in ntf_new['implementation_location'])
check('notification repair states sendReminder is uncalled and nonpersistent', 'uncalled synthetic provider primitive' in ntf_new['implementation_location'] and 'records no notification, schedule, delivery, or audit evidence' in ntf_new['implementation_location'])
check('notification repair states absent scheduler preferences optout external delivery and audit', 'No legal reminder scheduler' in ntf_new['implementation_location'] and 'quiet-hour/consent preference model' in ntf_new['implementation_location'] and 'external email/SMS/push delivery' in ntf_new['implementation_location'])
check('notification verification evidence separates adjacent generic tests from missing legal tests', 'generic compliance/KPI/ancillary in-app notification records' in ntf_new['verification_evidence'] and 'does not exercise `sendReminder`' in ntf_new['verification_evidence'] and 'No legal reminder trigger' in ntf_new['verification_evidence'])
check('notification row remains missing and release-blocking', ntf_new['phase12_classification'] == 'Missing' and ntf_new['release_candidate_blocker'] == 'yes')
check('notification repaired semantics persist at reviewed head', ntf_head['implementation_location'] == ntf_new['implementation_location'] and ntf_head['verification_evidence'] == ntf_new['verification_evidence'])
tree = git(['ls-tree', '--name-only', REVIEWED_HEAD + ':db/migrations']).stdout.decode().splitlines()
mig0050_files = [p for p in tree if p.startswith('0050')]
check('migration 0050 exists exactly once', len(mig0050_files) == 1, ','.join(mig0050_files))
mig0050 = text(REVIEWED_HEAD, 'db/migrations/' + mig0050_files[0]) if mig0050_files else ''
check('migration 0050 creates generic notifications and operational workflow foreign key', 'create table notifications' in mig0050 and 'workflow_instance_id uuid' in mig0050 and 'references workflow_instances(id, organization_id)' in mig0050)
check('notification schema has no legal workflow foreign key', 'legal_workflow_instances' not in mig0050)
governance = text(REVIEWED_HEAD, 'lib/actions/governance.ts')
kpi = text(REVIEWED_HEAD, 'lib/kpi.ts')
ancillary = text(REVIEWED_HEAD, 'lib/ancillary/tax-deadline-notifications.ts')
check('generic notifications are actively written by governance KPI and ancillary paths', 'insert into notifications' in governance and 'insert into notifications' in kpi and 'insert into notifications' in ancillary)
compliance_page = text(REVIEWED_HEAD, 'app/(authenticated)/compliance/page.tsx')
check('compliance page exposes management in-app notification center and mark-read action', 'In-app notification center' in compliance_page and 'markNotificationReadAction' in compliance_page and 'Email/SMS/push adapters are not configured' in compliance_page)
check('synthetic provider exposes nonpersistent sendReminder primitive', 'sendReminder(providerEnvelopeId: string, recipientKey?: string)' in provider and 'return { accepted: true, raw: { synthetic: true, recipientKey' in provider)
grep_reminder = git(['grep', '-l', 'sendReminder', REVIEWED_HEAD, '--', 'app', 'lib', 'tests'], check=False)
reminder_refs = sorted(set(line.split(':', 1)[1] for line in grep_reminder.stdout.decode().splitlines() if ':' in line))
check('sendReminder has no application or test caller outside provider definition', reminder_refs == ['lib/legal-workflow/signature-provider.ts'], ';'.join(reminder_refs))
grep_legal_notifications = git(['grep', '-l', 'insert into notifications', REVIEWED_HEAD, '--', 'app/(authenticated)/legal-workflows', 'lib/actions/legal-workflow.ts', 'lib/legal-workflow'], check=False)
check('legal workflow and signature implementation do not insert generic notifications', not grep_legal_notifications.stdout.decode().strip())
kpi_e2e = text(REVIEWED_HEAD, 'tests/e2e/kpi-governance.spec.ts')
check('generic notification validation corpus exists but signature provider test omits sendReminder', 'notification center' in kpi_e2e.lower() and 'sendReminder' not in prov_test)

for label, meta in COMMITS.items():
    artifact_rev = WIZARD_TIMING_COMMIT if label == 'wizard' else meta['commit']
    artifact = text(artifact_rev, meta['artifact'])
    check(f'{label} writer artifact disclaims certification and readiness claims', 'certification' in artifact and ('production readiness' in artifact or 'production-readiness' in artifact))
    check(f'{label} writer artifact requests interim manual documentation review', 'interim manual documentation review' in artifact)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines_out = [
    'technical-writer documentation semantics batch-2 compact canon probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines_out.append('failures:')
    lines_out.extend(f'- {n} {d}' for n, d in failed)
OUT.write_bytes(('\n'.join(lines_out) + '\n').encode('utf-8'))
print('\n'.join(lines_out))
sys.exit(1 if failed else 0)
