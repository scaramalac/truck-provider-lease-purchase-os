#!/usr/bin/env python3
"""Structural validation for the Compliance security/RLS/RBAC documentation canon-review evidence package."""
from pathlib import Path
import sys

base = Path(__file__).resolve().parent
review_path = base / 'security-rls-rbac-docs-canon-review-2026-12-18.md'
probe_path = base / 'probe-security-rls-rbac-docs-review.py'
probe_run_path = base / 'security-rls-rbac-docs-canon-probe.txt'
probe_stdout_path = base / 'security-rls-rbac-docs-probe-run.stdout'
probe_stderr_path = base / 'security-rls-rbac-docs-probe-run.stderr'
static_path = base / 'security-rls-rbac-docs-static-validation.txt'
currentness_path = base / 'security-rls-rbac-docs-currentness-2026-12-18.txt'
errors = []
required_files = [review_path, probe_path, probe_run_path, probe_stdout_path, probe_stderr_path, static_path, currentness_path]
for path in required_files:
    if not path.exists():
        errors.append(f'missing required file: {path.name}')

needles = []
if review_path.exists():
    review = review_path.read_text(encoding='utf-8')
    needles = [
        'Security/RLS/RBAC Documentation Semantics Repair',
        '97fb1225d6d850b395f58ccc68ac993264756bb9',
        '2b3d75b83d6f62e901f0ca878ee1f081a92db5e8',
        'f6693447d6f52282eb8d8123d7532018a0400d7b',
        '`P11-032` — Security/RLS/RBAC',
        '**53/53 checks passed**, exit `0`',
        '**PASS as documentation-truth repair.**',
        'does **not** approve the security architecture, RLS/RBAC posture',
        'a746d12cb6e0757250c6edf14965a9ffaa6d00d92d1467f1456f15c3a8fa6241',
        '5ec5c313a569e5de5c7a86b0a50c524755b79e532538f05a43ab056c345fce97',
        '5f2e978a69d71fe77227a5b00f5db12b35abfef2d3b2bcf62c2a59af20a8fb2c',
        'touched zero files under `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/`',
        'zero controlled implementation drift',
        '175 requirements, 84 `Implemented but not independently verified`, 54 `Partially implemented`, and 5 `Missing`',
        '`withDbContext` selects separate management, contractor, system, and anonymous/default connection strings',
        "rejects a mismatch between the registered database role's actor class and the requested lane",
        'mutable `app.actor_type` GUC is no longer database authority input',
        'fails closed if `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present',
        'ratcheted to the single controlled audit fallback exception in `lib/audit.ts`',
        'Missing, inactive, malformed, throttled, or wrong-password paths collapse to empty/generic results',
        '`auth_claim_password_reset` revokes existing unrevoked sessions',
        'does not independently verify TOTP possession',
        'non-contractor role assignment trigger mandatory MFA',
        'enables and forces row-level security on the named auth/session/identity/RBAC target tables',
        'controlled contractor consent, begin, complete, and decline functions',
        'only `audit_events`, `evidence_references`, and `performance_access_logs` as legitimate direct contractor append-only evidence inserts',
        'ordinary business tables as transitional `legacy_mutable` rows',
        'not a database-authenticated tenant boundary',
        '`LocalPrivateObjectStorageBackend`',
        'any non-`local_private_development` backend value fails closed',
        'rehashes the object before streaming',
        'controlled-export governance before byte generation/streaming',
        'not production object storage, versioning, retention/legal hold, or production malware scanning',
        'database-recomputed HMAC comparison',
        'metadata-only retention for quarantined payloads',
        'not a general edge/WAF/DDoS control',
        'no application route, scheduler, cron job, or production invocation exists',
        'generic governed login failure without returned password hashes',
        'unauthorized session-revocation denial, exact authorized target-user revocation',
        'real-role privilege alignment, anonymous write denial',
        'rate limiting, exact endpoint resolution, invalid signatures/stale timestamps/malformed bodies',
        'ratchets the exact post-CUT request-path `systemDb` inventory',
        'No committed test proves production object storage/versioning/retention/legal hold',
        'committed `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` blob is LF-only',
        'committed `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` blob is uniform CRLF',
        '53/53 checks passed**, exit code `0`',
        '2 test files passed, 31/31 tests passed',
        'did not rerun database-backed unit tests or browser tests',
        'transitional broad table privileges must not be misread as least-privilege completion',
        'transaction-local tenant/contractor/user GUCs must not be misread as database-authenticated tenant identity',
        'local private filesystem storage and heuristic scanning must not be misread as production object storage',
        'narrow synthetic webhook throttling must not be misread as edge/WAF/DDoS protection',
        'SEC-DOC-R1 — least-privilege classification incomplete',
        'SEC-DOC-R2 — tenant identity is not database-authenticated',
        'SEC-DOC-R3 — managed identity/secrets absent',
        'SEC-DOC-R4 — production object controls absent',
        'SEC-DOC-R5 — edge protection absent',
        'SEC-DOC-R6 — embedded expiry is not operational',
        'SEC-DOC-R7 — migration-owner compensating controls unresolved',
        'SEC-DOC-R8 — independent production validation absent',
        'SEC-DOC-R9 — newline-provenance discipline',
        'does not authorize implementation, migration, security bypass, production deployment',
        'does not close C-1/C-2/C-2A/H-0',
    ]
    for needle in needles:
        if needle not in review:
            errors.append(f'missing review needle: {needle}')
    for phrase in ['certified secure', 'production security approved', 'RLS canon closed']:
        if phrase in review:
            errors.append(f'prohibited approval/closure phrase present: {phrase}')

if probe_run_path.exists():
    run = probe_run_path.read_text(encoding='utf-8')
    if 'checks_passed=53/53' not in run:
        errors.append('probe run does not report checks_passed=53/53')
    if 'failures:' in run:
        errors.append('probe run contains failures')
if probe_stdout_path.exists() and 'checks_passed=53/53' not in probe_stdout_path.read_text(encoding='utf-8'):
    errors.append('probe stdout does not report checks_passed=53/53')
if probe_stderr_path.exists() and probe_stderr_path.read_text(encoding='utf-8').strip():
    errors.append('probe stderr is not empty')
if static_path.exists():
    static = static_path.read_text(encoding='utf-8')
    if 'Test Files  2 passed (2)' not in static or 'Tests  31 passed (31)' not in static:
        errors.append('static validation missing vitest pass lines')
    if 'vitest_exit=0' not in static or 'phase12_exit=0' not in static:
        errors.append('static validation missing zero exits')
    if 'phase 12 traceability validation passed: 175 requirements' not in static:
        errors.append('static validation missing phase12 pass line')
    if 'Implemented but not independently verified: 84' not in static or 'Partially implemented: 54' not in static or 'Missing: 5' not in static:
        errors.append('static validation missing exact aggregate counts')

for path in required_files:
    if path.exists() and bytes([13]) in path.read_bytes():
        errors.append(f'CR byte present in {path.name}')

if errors:
    print('validation errors:')
    for error in errors:
        print('-', error)
    sys.exit(1)
print('validation ok: security-rls-rbac-docs-review errors=0 required_needles=' + str(len(needles)))
