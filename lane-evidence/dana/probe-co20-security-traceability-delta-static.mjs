import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const read = (file) => fs.readFileSync(file, 'utf8');
const lower = (file) => read(file).toLowerCase();
const files = (roots, pattern) => execSync(`git ls-files ${roots}`, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter((file) => file && pattern.test(file));
const implementationFiles = files('app lib db scripts tests', /\.(ts|tsx|mts|js|sql)$/);
const productFiles = files('app lib db scripts', /\.(ts|tsx|mts|js|sql)$/);
const docFiles = files('docs', /\.(md|csv)$/);
const corpusFor = (list) => list.map((file) => lower(file)).join('\n');
const implementationCorpus = corpusFor(implementationFiles);
const productCorpus = corpusFor(productFiles);
const docsCorpus = corpusFor(docFiles);

const expectedSurfaces = {
  actorLaneSurfaces: [
    ['lib/db.ts', ['DATABASE_URL_MANAGEMENT is required', 'DATABASE_URL_CONTRACTOR is required', 'DATABASE_URL_SYSTEM is required', 'DATABASE_URL_ANONYMOUS ?? env.DATABASE_URL', 'select public.app_actor_type() actor_type', 'does not match requested']],
    ['db/migrations/0221_runtime_privilege_governance.sql', ['runtime_table_privilege_policy', 'runtime_security_definer_function_policy']],
    ['db/migrations/0223_role_derived_actor_identity.sql', ['create table runtime_actor_role_policy', 'create or replace function app_actor_type()', 'must not be members of one another because SET ROLE would transfer actor authority', 'rolsuper', 'rolbypassrls', 'rolcreatedb', 'rolcreaterole', 'rolreplication']],
    ['tests/unit/runtime-actor-identity.test.ts', ['rejects a mismatched pool/credential instead of silently trusting the requested actor lane', 'registers four separated runtime actor lanes in the role mapping table', 'keeps mutable actor GUC reads out of active public functions and policies', 'keeps serving runtime roles free of privilege-escalation role attributes']]
  ],
  requestCredentialIsolationSurfaces: [
    ['lib/request-server-environment.ts', ["['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']", 'Object.prototype.hasOwnProperty.call(env, key)', 'request server environment fail-closed', 'withoutControlledRequestCredentials']],
    ['instrumentation.ts', ['assertRequestServerEnvironmentIsolated', "process.env.NEXT_RUNTIME !== 'nodejs'"]],
    ['deploy/scripts/validate-environment.sh', ['DATABASE_URL_SYSTEM must not be present in a request-serving environment', 'MIGRATION_DATABASE_URL must not be present in a request-serving environment', 'no secret values were printed']],
    ['scripts/check-request-server-env.ts', ["probeControlledCredential('DATABASE_URL_SYSTEM', controlledValue)", "probeControlledCredential('DATABASE_URL_SYSTEM', '')", "probeControlledCredential('MIGRATION_DATABASE_URL', controlledValue)", "probeControlledCredential('MIGRATION_DATABASE_URL', '')", 'sawReadiness', 'leakedSecret']],
    ['tests/unit/request-system-credential-inventory.test.ts', ['ratchets the approved post-CUT-core request-path systemDb inventory exactly', 'ratchets the exact no-client audit fallback inventory and zero request-runtime system/anonymous call sites', 'keeps the signature webhook route on governed anonymous functions without request-path systemDb', 'it.todo(', 'proves staging and production runtime environments do not contain DATABASE_URL_SYSTEM']],
    ['tests/unit/request-server-environment.test.ts', ['accepts a process environment without controlled system or migration credentials', 'reports both controlled credential variables when both are present', 'scrubs controlled credentials from spawned request-server environments while preserving runtime values']],
    ['tests/unit/phase13-environment-validation.test.ts', ['hard-fails when DATABASE_URL_SYSTEM is present even with an empty value in an explicit request-serving environment', 'hard-fails when MIGRATION_DATABASE_URL is present even with an empty value in an explicit request-serving environment', 'allows a distinct DATABASE_URL_SYSTEM only in controlled-operations validation']]
  ],
  governedAuthControlPlaneSurfaces: [
    ['db/migrations/0024_privileged_role_mfa_enforcement.sql', ['Non-contractor role assignment must make MFA mandatory', 'update users set mfa_required=true', 'update auth_sessions set mfa_verified=false']],
    ['db/migrations/0025_retroactive_mfa_enforcement.sql', ['Backfill mandatory MFA', 'set mfa_required=true', 'set mfa_verified=false']],
    ['db/migrations/0225_auth_control_plane_foundation.sql', ['create or replace function auth_password_matches', 'create or replace function auth_begin_password_login', 'create or replace function auth_complete_password_login', 'create or replace function auth_resolve_session', 'create or replace function auth_revoke_session', 'create or replace function auth_select_session_organization', 'create or replace function auth_session_access_context', 'create or replace function auth_mfa_enrollment_replace', 'create or replace function auth_mfa_confirm', 'create or replace function auth_claim_password_reset', 'create or replace function admin_revoke_user_sessions', 'create or replace function admin_session_inventory', 'Returns generic empty results for malformed, missing, inactive, throttled, or incorrect credentials', 'app_verified_mfa/app_verified_otp_step are not database-verified TOTP proof', 'Monotonically consumes an application-asserted OTP step', 'management session inventory exposes no token hashes']],
    ['db/migrations/0228_auth_identity_projections.sql', ['create or replace function auth_identity_user_projection', 'create or replace function auth_identity_authority_projection']],
    ['db/migrations/0229_auth_admin_identity_console_projection.sql', ['create or replace function admin_identity_console_projection']],
    ['db/migrations/0231_enforcement_permission_resolvers_definer.sql', ['create or replace function public.user_has_permission', 'create or replace function public.approval_actor_has_permission', 'security definer']],
    ['tests/unit/auth-control-plane-foundation.test.ts', ['verifies bcrypt through governed login functions with generic failures and no returned password hashes', 'consumes login challenges once, resolves sessions, and exposes organization access context without token material', 'replaces and confirms opaque MFA packages monotonically without database-verified TOTP claims', 'issues and claims password resets through narrow functions while revoking existing sessions']],
    ['tests/unit/cut-core-auth-conformance.test.ts', ['logs in successfully through governed challenge/session creation and stores only the session token hash', 'rejects wrong MFA, succeeds with a valid step, and rejects replay of the same step', 'rejects cross-tenant organization selection without mutation and accepts an active membership']],
    ['tests/unit/admin-users-cut-conformance.test.ts', ['rejects unauthorized session revocation before mutation and revokes only the authorized target user sessions', 'renders administration session status through the governed inventory function']]
  ],
  forcedRlsAndPrivilegeSurfaces: [
    ['db/migrations/0225_auth_control_plane_foundation.sql', ['alter table auth_login_challenges enable row level security', 'alter table auth_login_challenges force row level security', 'challenge_token_hash text not null unique']],
    ['db/migrations/0230_auth_control_plane_forced_rls.sql', ["'users'", "'auth_sessions'", "'auth_login_attempts'", "'mfa_enrollments'", "'password_reset_tokens'", "'roles'", "'permissions'", "'role_permissions'", 'force row level security', 'migration_owner_control_plane', '_management_reference_read']],
    ['db/migrations/0233_evidence_submission_resolver_anonymous_revoke.sql', ['anonymous can never legitimately', 'allow_anonymous_execute=false', 'anonymous runtime role must not hold EXECUTE']],
    ['tests/unit/auth-control-plane-forced-rls-migration.test.ts', ['auth control-plane forced RLS migration', 'enables and forces RLS with exactly the migration-owner and management reference policies', 'records migration-owner role attributes and validates governed definer ownership']],
    ['tests/unit/runtime-actor-identity.test.ts', ['keeps tenant isolation enforced after a contractor attempts system actor GUC spoofing']]
  ],
  signingIsolationSurfaces: [
    ['db/migrations/0224_contractor_signature_write_isolation.sql', ['create or replace function app_session_actor_type()', 'protect_embedded_signing_session_completion_evidence', 'contractor consent requires a contractor database actor', 'contractor embedded signing requires the contractor recipient', 'typed legal name does not match the package-specific intent evidence', 'embedded signing session expired', 'embedded signing expiry must be between 1 and 120 minutes']],
    ['lib/legal-workflow/contractor-signing.ts', ['recordContractorElectronicConsent', 'beginContractorEmbeddedSigning', 'completeContractorEmbeddedSigning', 'declineContractorEmbeddedSigning']],
    ['lib/legal-workflow/lifecycle-operations.ts', ['export async function expireEmbeddedSigningSessions', "status='expired'"]],
    ['tests/unit/contractor-signing-isolation.test.ts', ['aligns the real contractor role to reviewed evidence-table and controlled-function privileges', 'completes a contractor signing package through contractor-scoped controlled functions and freezes completion evidence', 'rejects cross-contractor, cross-tenant, wrong-user, wrong-name, and noncontractor completion attempts without consuming the session', 'allows exactly one concurrent completion to win the envelope lock']]
  ],
  tenantLegalSignatureRlsSurfaces: [
    ['db/migrations/0108_legal_manifest_contractor_read.sql', ['legal_manifest_entries_contractor_read_non_internal', "required_status <> 'internal_only'", 'organization_id = app_current_organization_id()']],
    ['db/migrations/0111_signature_operations_foundation.sql', ['force row level security', 'embedded_sessions_contractor_read', 'signature_intent_contractor_read', 'contractor_id = app_current_contractor_id()']],
    ['db/migrations/0117_signature_contractor_read_policies.sql', ['legal_envelope_documents_contractor_read', 'legal_envelope_recipients_contractor_read', 'legal_delivery_records_contractor_read', 'wi.contractor_id = app_current_contractor_id()']],
    ['tests/unit/legal-management-rls.test.ts', ['creates, countersigns, and cancels a synthetic package without system database privilege', 'rejects a management-scoped operation when the envelope belongs to another tenant', 'submits and independently verifies manual execution evidence without system database privilege']],
    ['tests/unit/legal-workflow-rls.test.ts', ['hides internal-only manifest/checklist rows and other contractors workflow records at database level']],
    ['tests/unit/signature-rls.test.ts', ['allows only the owning contractor to read package recipients, documents, intent, sessions, and delivery evidence']],
    ['tests/unit/rob-permission-resolvers-rls.test.ts', ['pins resolver ownership, definer flags, pinned search paths, and registry-scoped grants', 'executes posting-batch and evidence-reference enforcement chains truthfully under the management lane']]
  ],
  documentSecuritySurfaces: [
    ['lib/storage.ts', ['local_private_development', 'maxDocumentBytes', 'File content signature does not match declared type', 'local-heuristic-executable-signature-v1', 'production malware scanning remains unconfigured', 'Invalid document storage key', 'hashDocumentObject']],
    ['app/api/documents/[documentId]/download/route.ts', ['hashDocumentObject(document.storage_key)', 'createDocumentObjectReadStream(document.storage_key)', 'recordExportEvidence', "'cache-control': 'private,no-store'", "'x-content-type-options': 'nosniff'"]],
    ['app/api/legal-documents/version/[versionId]/html/route.ts', ["content-security-policy", "default-src 'none'", "frame-ancestors 'self'", "'cache-control': 'private,no-store'", "'x-content-type-options': 'nosniff'"]],
    ['app/api/legal-documents/version/[versionId]/docx/route.ts', ["'cache-control': 'private,no-store'", "'x-content-type-options': 'nosniff'"]],
    ['app/api/legal-documents/version/[versionId]/pdf/route.ts', ["'cache-control': 'private,no-store'", "'x-content-type-options': 'nosniff'"]],
    ['app/api/legal-documents/template/[templateId]/redline/route.ts', ['/^[a-z0-9][a-z0-9-]{0,199}$/', 'filePath.startsWith(`${redlineRoot}${path.sep}`)', "'cache-control': 'private,no-store'"]],
    ['db/migrations/0127_document_share_scan_token_enforcement.sql', ['document_objects_contractor_share_purpose', 'contractor_visible = false or nullif', 'document_objects_bad_scan_requires_quarantine', 'document download tokens require a clean or not-required malware scan state', 'contractor_id = app_current_contractor_id() and contractor_visible']],
    ['lib/actions/documents.ts', ["requirePermission('documents.write')", 'A contractor-visible document requires an explicit shared purpose', 'scanDocumentBytesLocally', 'Stored document integrity evidence mismatch']],
    ['db/migrations/0237_controlled_export_rate_count_scoped.sql', ['controlled_export_rate_count_scoped', 'requires a registered management or contractor request-runtime credential', 'organization scope does not match transaction organization context', 'actor scope does not match transaction user context', 'returns cardinality only']],
    ['lib/export-governance.ts', ['controlledExportRateLimits', 'controlledExportScopeCaps', 'evaluateControlledExportGuard', 'grain_forbidden', 'rate_limited', 'never the system database context']],
    ['lib/export-evidence.ts', ["entityType: 'controlled_export'", 'artifactHash']],
    ['tests/unit/document-security.test.ts', ['quarantine-classifies executable signatures and active PDF content', 'marks legal HTML, DOCX, PDF, redline, and package artifacts private/no-store', 'serves authorized document downloads directly without bearer-token redirects']],
    ['tests/unit/document-access-boundary.test.ts', ['denies hidden, other-contractor, and cross-tenant documents to a contractor at the scoped database boundary', 'denies management document access without documents.download even when the row is tenant-visible to RLS']],
    ['tests/unit/document-upload-idempotency.test.ts', ['returns exact concurrent retries without duplicate document records', 'verifies object integrity before deleting uncommitted bytes']]
  ],
  signatureWebhookSurfaces: [
    ['app/api/webhooks/signature/[provider]/[organizationId]/route.ts', ["provider !== 'synthetic'", 'SIGNATURE_WEBHOOK_MAX_BODY_BYTES', 'signature_webhook_consume_rate_limit($1,$2)', '[rateKeySha256, 60]', 'signature_webhook_resolve_configuration($1,$2,$3)', 'signature_webhook_ingest($1,$2,$3,$4::jsonb,$5,$6::text[])', 'sha256Hex(signatureWebhookRateLimitKey(request))', "actorType: 'anonymous'"]],
    ['lib/legal-workflow/signature-service.ts', ['SIGNATURE_WEBHOOK_MAX_BODY_BYTES = 64 * 1024', 'resolveWebhookSecretReferences', 'deriveWebhookSecret', 'SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET']],
    ['lib/trusted-forwarded-for.ts', ["TRUST_X_FORWARDED_FOR !== 'true'", 'split(', 'trim()']],
    ['db/migrations/0227_signature_webhook_control_plane.sql', ['create or replace function signature_webhook_consume_rate_limit', 'create or replace function signature_webhook_resolve_configuration', 'create or replace function signature_webhook_ingest', 'v_expected_signature := encode(hmac', 'Fixed-length XOR accumulation avoids content-dependent early exit', 'quarantined webhook payload bytes are not retained', 'quarantined webhook evidence limit exceeded', 'timestamp outside allowed freshness window', "interval '60 seconds'"]],
    ['tests/unit/signature-webhook-control-plane.test.ts', ['independently validates a matching synthetic webhook and atomically writes event, status, reconciliation, and intake evidence', 'rejects invalid signatures, stale timestamps, and malformed bodies without trusting caller verification state', 'consumes fixed-window rate limits through a prehashed key while anonymous runtime has no direct table access', 'quarantines oversized webhook bodies without retaining payload bytes', 'prevents cross-tenant envelope use and preserves terminal/watermark status progression']]
  ],
  traceabilityAndCaveatSurfaces: [
    ['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', ['Role-separated anonymous/management/contractor/system database pools', 'Governed security-definer auth functions', 'Auth control-plane tables use forced RLS', 'migration `0224`', 'private local filesystem storage', 'derived-HMAC verification', 'no scheduler/route invokes expiry processing', 'These are synthetic controls', 'ordinary business-table `legacy_mutable` privileges remain broad/transitional', 'production managed authentication/identity and secret ownership/rotation are absent', 'general edge/WAF/DDoS protection is absent']],
    ['docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv', ['P11-032,docs/PHASE11_REQUIREMENTS_TRACEABILITY.md,Security/RLS/RBAC', 'Role-separated anonymous/management/contractor/system database pools', 'No committed test proves production object storage/versioning/retention/legal hold', 'embedded-session expiry invocation', 'real production credential isolation']],
    ['docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md', ['client-settable transaction-local scoping inputs', 'database-authenticated tenant boundary', 'separate follow-up control lane']],
    ['docs/PHASE13_AUTH_CONTROL_PLANE_FOUNDATION.md', ['does **not** implement the broad CUT application cutover', 'application-tier-bound']]
  ]
};

const missing = [];
const surfaceResults = {};
for (const [group, rows] of Object.entries(expectedSurfaces)) {
  surfaceResults[group] = rows.map(([file, needles]) => {
    if (!fs.existsSync(file)) {
      missing.push(...needles.map((needle) => ({ group, file, needle, reason: 'missing-file' })));
      return { file, exists: false, missingNeedles: needles };
    }
    const buffer = fs.readFileSync(file);
    const content = buffer.toString('utf8');
    const low = content.toLowerCase();
    const missingNeedles = needles.filter((needle) => !low.includes(needle.toLowerCase()));
    const hits = {};
    for (const needle of needles.filter((needle) => !missingNeedles.includes(needle))) {
      hits[needle] = content.split(/\r?\n/).flatMap((line, index) => line.toLowerCase().includes(needle.toLowerCase()) ? [index + 1] : []).slice(0, 8);
    }
    missing.push(...missingNeedles.map((needle) => ({ group, file, needle, reason: 'missing-needle' })));
    return { file, exists: true, sha256: sha256(buffer), bytes: buffer.length, hits, missingNeedles };
  });
}

const productionNeedles = ['clamav', 'aws waf', 'cloudflare waf', 'auth0', 'aws cognito', 'azure entra', 's3client', 'blobserviceclient', 'production malware scanning configured'];
const productionHits = Object.fromEntries(productionNeedles.map((needle) => [needle, productCorpus.includes(needle)]));
const productionImplementationHitCount = Object.values(productionHits).filter(Boolean).length;
const claimNeedles = ['role-separated anonymous/management/contractor/system database pools', 'governed security-definer auth functions', 'auth control-plane tables use forced rls', 'derived-hmac verification', 'no scheduler/route invokes expiry processing'];
const docsClaimHits = Object.fromEntries(claimNeedles.map((needle) => [needle, docsCorpus.includes(needle)]));
const implementationClaimHits = Object.fromEntries(claimNeedles.map((needle) => [needle, implementationCorpus.includes(needle)]));
const expiryInvocations = implementationFiles.filter((file) => /\.(ts|tsx|mts|js)$/.test(file) && !file.startsWith('tests/') && file !== 'lib/legal-workflow/lifecycle-operations.ts' && read(file).includes('expireEmbeddedSigningSessions'));

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal scan on a Windows development host; surface-hit PASS validates non-vacuous implementation/test/documentation surfaces only, not live database behavior. Production-absence zero-hit scanning is bounded by chosen vocabulary and is not proof that no differently named production capability exists. Docs/design hits are not execution evidence. Non-certifying under the CTO Linux pivot.',
  scanned: { implementationFileCount: implementationFiles.length, productFileCount: productFiles.length, docsFileCount: docFiles.length },
  expectedSurfaces: surfaceResults,
  absenceScan: { productionNeedles, productionHits, productionImplementationHitCount, expiryInvocationsOutsideDefinitionAndTests: expiryInvocations },
  traceabilityClaimScan: { claimNeedles, docsClaimHits, implementationClaimHits, note: 'implementationClaimHits is expected to be low because claims are prose; expectedSurfaces carries the implementation evidence' },
  summary: {
    pass: missing.length === 0 && productionImplementationHitCount === 0 && expiryInvocations.length === 0,
    missingExpectedSurfaceNeedleCount: missing.length,
    missingExpectedSurfaceNeedles: missing,
    productionImplementationHitCount,
    expiryInvocationCountOutsideDefinitionAndTests: expiryInvocations.length
  }
};
fs.writeFileSync('lane-evidence/dana/probe-co20-security-traceability-delta-static-output.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ pass: result.summary.pass, output: 'lane-evidence/dana/probe-co20-security-traceability-delta-static-output.json', outputSha256: sha256(fs.readFileSync('lane-evidence/dana/probe-co20-security-traceability-delta-static-output.json')), implementationFileCount: implementationFiles.length, productFileCount: productFiles.length, docsFileCount: docFiles.length, missingExpectedSurfaceNeedleCount: missing.length, productionImplementationHitCount, expiryInvocationCountOutsideDefinitionAndTests: expiryInvocations.length }, null, 2));
process.exit(result.summary.pass ? 0 : 1);
