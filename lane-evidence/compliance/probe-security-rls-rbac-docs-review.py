#!/usr/bin/env python3
"""Compact Compliance canon probe for the security/RLS/RBAC documentation-semantics repair."""
from pathlib import Path
import csv
import hashlib
import io
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / 'security-rls-rbac-docs-canon-probe.txt'
COMMIT = '2b3d75b83d6f62e901f0ca878ee1f081a92db5e8'
PARENT = 'f6693447d6f52282eb8d8123d7532018a0400d7b'
REVIEWED_HEAD = '97fb1225d6d850b395f58ccc68ac993264756bb9'
ARTIFACT = 'lane-evidence/technical-writer/security-rls-rbac-semantics-repair-2026-12-18.md'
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

def work_text(path):
    return (ROOT / path).read_text(encoding='utf-8')

def check(name, ok):
    checks.append((name, bool(ok)))

def contains(name, haystack, needles):
    check(name, all(n in haystack for n in needles))

def csv_rows(rev):
    raw = blob(rev, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').decode('utf-8').replace('\r\n', '\n')
    return list(csv.DictReader(io.StringIO(raw)))

def row_at(rev):
    return next(r for r in csv_rows(rev) if r['requirement_id'] == 'P11-032')

def counts(rev):
    rows = csv_rows(rev)
    return (len(rows),
            sum(r['phase12_classification'] == 'Implemented but not independently verified' for r in rows),
            sum(r['phase12_classification'] == 'Partially implemented' for r in rows),
            sum(r['phase12_classification'] == 'Missing' for r in rows))

# Commit identity, scope, and exact artifact identities.
ident = git(['show', '-s', '--format=%H%n%P%n%s', COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact', ident == [COMMIT, PARENT, 'docs(technical-writer): correct security/RLS/RBAC semantics'])
changed = git(['diff-tree', '--no-commit-id', '--name-only', '-r', COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set', changed == ['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', ARTIFACT])
controlled = ('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/', 'docs/evidence/')
check('commit touched no controlled product/legal implementation surface', not any(p.startswith(controlled) for p in changed))
check('reviewed commit is ancestor of integration head', git(['merge-base', '--is-ancestor', COMMIT, 'HEAD'], check=False).returncode == 0)
expected_hashes = {
    'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md': ('a746d12cb6e0757250c6edf14965a9ffaa6d00d92d1467f1456f15c3a8fa6241', 52788, 66),
    'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv': ('5ec5c313a569e5de5c7a86b0a50c524755b79e532538f05a43ab056c345fce97', 173087, 176),
    ARTIFACT: ('5f2e978a69d71fe77227a5b00f5db12b35abfef2d3b2bcf62c2a59af20a8fb2c', 14029, 125),
}
for path, (sha, size, lines) in expected_hashes.items():
    data = canon(blob(COMMIT, path))
    check(f'exact canonical identity {Path(path).name}', hashlib.sha256(data).hexdigest() == sha and len(data) == size and data.count(b'\n') == lines)
check('committed Phase 11 blob LF-only and artifact LF-only', b'\r' not in blob(COMMIT, 'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md') and b'\r' not in blob(COMMIT, ARTIFACT))
csv_raw = blob(COMMIT, 'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv')
check('committed Phase 12 CSV remains uniform CRLF', csv_raw.count(b'\r\n') == 176 and csv_raw.count(b'\r') == 176)
check('aggregate counts unchanged exact', counts(PARENT) == counts(COMMIT) == (175, 84, 54, 5))
check('P11-032 row unchanged at reviewed head', row_at(COMMIT) == row_at('HEAD'))
check('no controlled implementation drift since reviewed commit', git(['diff', '--name-only', COMMIT + '..HEAD', '--', 'app', 'lib', 'db', 'tests', 'scripts', 'legal-package', 'docs/evidence']).stdout == b'')
row = row_at(COMMIT)
check('row remains partial and release blocking', row['phase12_classification'] == 'Partially implemented' and row['release_candidate_blocker'] == 'yes')
contains('row implementation truthfully narrows current security state', row['implementation_location'], [
    'Role-separated anonymous/management/contractor/system database pools',
    'derive actor class from registered roles and reject credential/lane mismatch',
    '`DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL`',
    'ratcheted to one controlled audit-fallback exception',
    'Governed security-definer auth functions',
    'password-reset claims that revoke sessions',
    'tenant-authorized admin session inventory/revocation',
    'application-tier TOTP verification is consumed monotonically',
    'forced RLS',
    'migration `0224` makes signing projections and reviewed evidence read-only',
    'private local filesystem storage',
    'local-heuristic suspicious/infected quarantine',
    'narrow database-backed fixed-window rate limiting',
])
contains('row validation distinguishes covered and unproven behaviors', (row['associated_tests'] + chr(10) + row['verification_evidence']), [
    'role-derived lanes',
    '`app.actor_type` spoof/credential-mismatch rejection',
    'forced-RLS/direct-auth-table denial',
    'governed login/MFA/session/admin revocation behavior',
    'webhook body/rate controls',
    'controlled-credential exclusion',
    'No committed test proves production object storage/versioning/retention/legal hold',
    'production malware scanning',
    'managed authentication or secret ownership/rotation',
    'general edge/WAF/DDoS behavior',
    'database-authenticated tenant binding',
    'least-privilege classification for every ordinary business table',
    'embedded-session expiry invocation',
    'real production credential isolation',
])
contains('row residual defects exact', row['remaining_defects'], [
    'broad transitional `legacy_mutable` privileges',
    'client-settable transaction-local input',
    'managed authentication/identity and secret ownership/rotation',
    'production private object storage/versioning/retention/legal hold',
    'production malware scanning',
    'general edge/WAF/DDoS rate limiting',
    'immutable environment identity',
    'migration-owner compensating controls',
    'embedded-session expiry invocation',
    'independent production security validation',
])
artifact = canon(blob(COMMIT, ARTIFACT)).decode('utf-8')
contains('technical-writer artifact carries correct repair posture', artifact, [
    'session-revocation hardening remains incomplete` was stale',
    'edge rate limiting remains incomplete` was overbroad',
    'credential compartmentalization remains incomplete` was imprecise',
    'forced-RLS auth control-plane boundary',
    'private local filesystem storage',
    'This is a documentation-truth repair only',
    'does not implement least-privilege business-table classification',
])

# Actor credential separation and controlled request credential boundary.
db = work_text('lib/db.ts')
contains('withDbContext separates actor credentials and verifies role-derived lane', db, [
    'DATABASE_URL_MANAGEMENT is required for management actor database access',
    'DATABASE_URL_CONTRACTOR is required for contractor actor database access',
    'DATABASE_URL_SYSTEM is required for controlled system-lane database access',
    'DATABASE_URL_ANONYMOUS ?? env.DATABASE_URL',
    "select set_config($1,$2,true)', ['app.organization_id'",
    "select set_config($1,$2,true)', ['app.contractor_id'",
    "select set_config($1,$2,true)', ['app.user_id'",
    'select public.app_actor_type() actor_type',
    'does not match requested ${context.actorType} lane',
])
reqenv = work_text('lib/request-server-environment.ts')
deploy = work_text('deploy/scripts/validate-environment.sh')
contains('request-serving controlled credentials fail closed', reqenv + '\n' + deploy, [
    "controlledRequestCredentialKeys = ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']",
    'controlled credential variable(s) must not be present in the request process',
    'DATABASE_URL_SYSTEM must not be present in a request-serving environment',
    'MIGRATION_DATABASE_URL must not be present in a request-serving environment',
])
fallback = work_text('lib/audit-fallback-exception.ts')
contains('systemDb audit fallback exception is exact and bounded', fallback, [
    "id: 'audit-log-system-fallback'",
    "file: 'lib/audit.ts'",
    "lane: 'controlled-system-nonrequest'",
    'sole permitted direct systemDb audit insertion exception',
    'system/anonymous no-client request-runtime call sites must remain zero',
])
audit = work_text('lib/audit.ts')
contains('management contractor no-client audit uses scoped governed insertion', audit, [
    'audit_insert_scoped',
    "input.actorType === 'contractor' && !input.contractorId",
    'never the system context',
])
m223 = work_text('db/migrations/0223_role_derived_actor_identity.sql')
contains('migration 0223 derives actor class from registered database role', m223, [
    'Enforcement transition semantics: actor class is derived only from the authenticated',
    'mutable app.actor_type GUC is no',
    'longer read by database authority checks',
    'mapping.role_name = current_user',
    "else mapping.actor_class",
    'runtime actor database roles must be distinct',
    'must not be members of one another',
])

# Auth/session/MFA control plane facts.
m225 = work_text('db/migrations/0225_auth_control_plane_foundation.sql')
contains('auth login functions are governed generic-failure throttled machinery', m225, [
    'create or replace function auth_begin_password_login',
    'create or replace function auth_complete_password_login',
    'if v_failure_count >= 5 then',
    'insert into auth_login_attempts(email,ip_address,success) values (lower(p_email),p_ip,false)',
    'insert into auth_login_challenges',
    'insert into auth_sessions',
])
contains('password reset claim revokes existing sessions', m225, [
    'create or replace function auth_claim_password_reset',
    'update auth_sessions set revoked_at=now() where auth_sessions.user_id=v_reset.user_id and revoked_at is null',
])
contains('admin session inventory and revocation are tenant authorized functions', m225, [
    'create or replace function admin_revoke_user_sessions',
    'create or replace function admin_session_inventory',
    "'user.sessions_revoked'",
    'management session inventory exposes no token hashes',
])
contains('application-tier MFA assertion is consumed monotonically and honestly bounded', m225, [
    'p_app_verified_mfa boolean',
    'p_app_verified_otp_step bigint',
    'and (last_otp_step is null or last_otp_step < p_app_verified_otp_step)',
    'database does not independently validate TOTP possession',
])
m230 = work_text('db/migrations/0230_auth_control_plane_forced_rls.sql')
contains('migration 0230 forces RLS on auth control-plane target tables', m230, [
    "'users'",
    "'auth_sessions'",
    "'auth_login_attempts'",
    "'mfa_enrollments'",
    "'password_reset_tokens'",
    'enable row level security',
    'force row level security',
    'migration_owner_control_plane',
])
m24 = work_text('db/migrations/0024_privileged_role_mfa_enforcement.sql')
m25 = work_text('db/migrations/0025_retroactive_mfa_enforcement.sql')
contains('noncontractor role assignment forces MFA and session reverification', m24 + '\n' + m25, [
    "if NEW.role_code <> 'contractor' and NEW.revoked_at is null then",
    'update users set mfa_required=true',
    'update auth_sessions set mfa_verified=false',
    'Backfill mandatory MFA for existing active non-contractor role holders',
])
check('auth function registration includes expected governed session admin functions', all(x in m225 for x in ['public.auth_revoke_session(text)', 'public.auth_claim_password_reset(text, text)', 'public.admin_revoke_user_sessions(text, uuid, uuid)', 'public.admin_session_inventory(text, uuid)']))

# Contractor signing write isolation and transitional privilege truth.
m224 = work_text('db/migrations/0224_contractor_signature_write_isolation.sql')
contains('migration 0224 controlled signing functions exact', m224, [
    'create or replace function legal_record_contractor_consent',
    'create or replace function legal_begin_contractor_embedded_signing',
    'create or replace function legal_complete_contractor_embedded_signing',
    'create or replace function legal_decline_contractor_embedded_signing',
    'request actors cannot write signing tables directly; use controlled signing functions',
    'contractor signing projection is read-only for request actors; ceremony writes use controlled functions',
])
contains('migration 0224 preserves only narrow contractor append-only evidence exceptions', m224, [
    'audit_events, evidence_references, and performance_access_logs as legitimate direct\n-- contractor insert paths',
    'All other trigger-protected evidence tables are read-only',
    'No legitimate direct anonymous insert path exists',
])
m225priv = m225
contains('ordinary business tables retain transitional legacy mutable classification', m225priv, [
    'Transitional legacy_mutable rows preserve the current broad direct mutable runtime reality for ordinary tenant-scoped business tables',
    'per-table least-privilege classification is deferred',
    'business_table_privilege_classification',
])
contains('tenant contractor user database scoping remains transaction-local input', db, [
    "['app.organization_id', context.organizationId ?? '']",
    "['app.contractor_id', context.contractorId ?? '']",
    "['app.user_id', context.userId ?? '']",
])

# Document storage/security facts.
storage = work_text('lib/storage.ts')
contains('document storage is private local filesystem with validation and no production backend', storage, [
    'maxDocumentBytes = 20 * 1024 * 1024',
    'Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, ZIP.',
    'File extension must match content type',
    'scanDocumentBytesLocally',
    "status: 'infected'",
    "status: 'suspicious'",
    'production malware scanning remains unconfigured',
    'class LocalPrivateObjectStorageBackend',
    'mode: 0o700',
    'mode: 0o600',
    "backend !== 'local_private_development'",
])
docactions = work_text('lib/actions/documents.ts')
contains('document upload records hash scan evidence and cleans uncommitted mismatches', docactions, [
    'scanDocumentBytesLocally',
    "crypto.createHash('sha256').update(bytes).digest('hex')",
    'malwareScanStatus: scan.status',
    'scanEvidenceReference: scan.evidenceReference',
    'deleteUncommittedDocumentObject',
])
docaccess = work_text('lib/documents/access.ts')
download = work_text('app/api/documents/[documentId]/download/route.ts')
contains('document access/download enforce tenant permission contractor scan hash export controls', docaccess + '\n' + download, [
    "documents.download",
    'contractor_visible',
    "['clean', 'not_required'].includes(document.malware_scan_status)",
    'hashDocumentObject(document.storage_key) !== document.sha256',
    'enforceControlledExportGuard',
    'recordExportEvidence',
    "'cache-control': 'private,no-store'",
    "'x-content-type-options': 'nosniff'",
])
proxy = work_text('proxy.ts')
html_route = work_text('app/api/legal-documents/version/[versionId]/html/route.ts')
contains('legal artifact and global security headers present', proxy + '\n' + html_route, [
    "x-frame-options",
    "x-content-type-options', 'nosniff'",
    'strict-origin-when-cross-origin',
    'permissions-policy',
    'cross-origin-opener-policy',
    "content-security-policy': \"default-src 'none'; frame-ancestors 'self'; base-uri 'none'\"",
])

# Webhook and embedded-expiry facts.
route = work_text('app/api/webhooks/signature/[provider]/[organizationId]/route.ts')
m227 = work_text('db/migrations/0227_signature_webhook_control_plane.sql')
contains('signature webhook route uses bounded body trusted key and governed database functions', route, [
    'readBoundedBody',
    'trustedForwardedFor',
    'signature_webhook_consume_rate_limit($1,$2)',
    'signature_webhook_resolve_configuration($1,$2,$3)',
    'signature_webhook_ingest($1,$2,$3,$4::jsonb,$5,$6::text[])',
    'webhook body too large',
])
contains('webhook database control plane recomputes HMAC bounds body redacts quarantine and fixed-window limits', m227, [
    'create or replace function signature_webhook_consume_rate_limit',
    "interval '60 seconds'",
    'v_raw_body_bytes > 65536',
    'encode(hmac(p_raw_body, v_secret, \'sha256\'), \'hex\')',
    'quarantined_metadata_only',
    'rawBodySha256',
])
check('webhook route has no systemDb use', 'systemDb' not in route)
lifecycle = work_text('lib/legal-workflow/lifecycle-operations.ts')
contains('embedded expiry helper exists and completion enforces expiration', lifecycle + '\n' + m224, [
    'export async function expireEmbeddedSigningSessions',
    "status in ('created','opened') and expires_at<=now()",
    'embedded signing session expired',
])
occ = []
for base in ['app', 'lib', 'scripts']:
    for p in (ROOT / base).rglob('*'):
        if p.is_file() and p.suffix in {'.ts', '.tsx', '.mjs', '.js'}:
            txt = p.read_text(encoding='utf-8', errors='ignore')
            if 'expireEmbeddedSigningSessions' in txt:
                occ.append(str(p.relative_to(ROOT)).replace('\\', '/'))
check('no application route scheduler or script invokes embedded expiry processing', occ == ['lib/legal-workflow/lifecycle-operations.ts'])

# Test evidence existence and exact coverage claims.
test_needles = {
    'tests/unit/runtime-actor-identity.test.ts': ['keeps tenant isolation enforced after a contractor attempts system actor GUC spoofing', 'rejects a mismatched pool/credential instead of silently trusting the requested actor lane', 'keeps mutable actor GUC reads out of active public functions and policies'],
    'tests/unit/auth-control-plane-foundation.test.ts': ['verifies bcrypt through governed login functions with generic failures and no returned password hashes', 'issues and claims password resets through narrow functions while revoking existing sessions', 'replaces and confirms opaque MFA packages monotonically without database-verified TOTP claims'],
    'tests/unit/cut-core-auth-conformance.test.ts': ['resolves no expired or revoked session and makes repeat revocation false', 'rejects wrong MFA, succeeds with a valid step, and rejects replay of the same step', 'proves permission provenance through the governed session access context'],
    'tests/unit/admin-users-cut-conformance.test.ts': ['rejects unauthorized session revocation before mutation and revokes only the authorized target user sessions', 'renders administration session status through the governed inventory function'],
    'tests/unit/contractor-signing-isolation.test.ts': ['denies anonymous insert, update, and delete privileges on governed evidence and signing tables', 'completes a contractor signing package through contractor-scoped controlled functions and freezes completion evidence', 'allows exactly one concurrent completion to win the envelope lock'],
    'tests/unit/signature-webhook-control-plane.test.ts': ['consumes fixed-window rate limits through a prehashed key while anonymous runtime has no direct table access', 'quarantines oversized webhook bodies without retaining payload bytes', 'rejects invalid signatures, stale timestamps, and malformed bodies without trusting caller verification state'],
    'tests/unit/document-access-boundary.test.ts': ['denies hidden, other-contractor, and cross-tenant documents to a contractor at the scoped database boundary', 'denies management document access without documents.download even when the row is tenant-visible to RLS'],
    'tests/unit/document-security.test.ts': ['quarantine-classifies executable signatures and active PDF content', 'marks legal HTML, DOCX, PDF, redline, and package artifacts private/no-store'],
    'tests/unit/request-system-credential-inventory.test.ts': ['ratchets the approved post-CUT-core request-path systemDb inventory exactly', 'ratchets the exact no-client audit fallback inventory and zero request-runtime system/anonymous call sites'],
}
for path, needles in test_needles.items():
    txt = work_text(path)
    contains(f'committed test evidence {Path(path).name}', txt, needles)

# Negative production-boundary facts grounded in implementation shape.
check('private object storage backend selector admits only local development backend', "if (backend !== 'local_private_development')" in storage and 'production malware scanning remains unconfigured' in storage)
check('no edge WAF implementation token in application request path', 'WAF' not in route and 'DDoS' not in route)

passed = sum(1 for _, ok in checks if ok)
lines = [
    'security/RLS/RBAC documentation canon compact probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'checks_passed={passed}/{len(checks)}',
]
failed = [n for n, ok in checks if not ok]
if failed:
    lines.append('failures:')
    lines.extend('- ' + n for n in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed == len(checks) else 1)
