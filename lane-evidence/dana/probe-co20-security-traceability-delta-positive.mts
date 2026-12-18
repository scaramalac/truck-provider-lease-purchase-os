import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { validateDocumentFile, scanDocumentBytesLocally, getPrivateObjectStorageBackend, maxDocumentBytes } from '../../lib/storage';
import { assertRequestServerEnvironmentIsolated, presentControlledRequestCredentialKeys, withoutControlledRequestCredentials } from '../../lib/request-server-environment';
import { trustedForwardedFor } from '../../lib/trusted-forwarded-for';
import { resolveWebhookSecretReferences, SIGNATURE_WEBHOOK_MAX_BODY_BYTES } from '../../lib/legal-workflow/signature-service';
import { generateTotpCode, generateTotpSecret, verifyTotpStep } from '../../lib/mfa';

const sha256 = (buffer: Buffer | string) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const throws = (fn: () => unknown) => { try { fn(); return false; } catch { return true; } };
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });
const hasAll = (source: string, needles: string[]) => needles.every((needle) => source.toLowerCase().includes(needle.toLowerCase()));
const sourceFiles = () => execSync('git ls-files app lib db scripts tests', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

// 1. Request-process controlled-credential isolation. These are executable pure
// environment-map controls plus exact static startup/deployment wiring checks. They do not
// prove staging/production deployment absence; those remain explicitly open it.todo items.
const controlledEnv = {
  DATABASE_URL: 'postgres://runtime_user:runtime-password@example.invalid/db',
  DATABASE_URL_SYSTEM: 'postgres://system_user:system-password-probe-secret@example.invalid/db',
  MIGRATION_DATABASE_URL: '',
  KEEP_ME: 'runtime-value'
};
let isolationError = '';
try { assertRequestServerEnvironmentIsolated(controlledEnv); } catch (error) { isolationError = error instanceof Error ? error.message : String(error); }
const scrubbed = withoutControlledRequestCredentials(controlledEnv);
const instrumentation = text('instrumentation.ts');
const deployValidation = text('deploy/scripts/validate-environment.sh');
const inventoryTest = text('tests/unit/request-system-credential-inventory.test.ts');
const requestEnvProbe = text('scripts/check-request-server-env.ts');
const requestCredentialIsolation = finish({
  detectsSystemAndMigrationKeysEvenWhenEmpty: presentControlledRequestCredentialKeys(controlledEnv).join(',') === 'DATABASE_URL_SYSTEM,MIGRATION_DATABASE_URL',
  failClosedWhenEitherControlledKeyPresent: isolationError.includes('DATABASE_URL_SYSTEM') && isolationError.includes('MIGRATION_DATABASE_URL'),
  failureDoesNotLeakControlledSecretValue: isolationError.length > 0 && !isolationError.includes('system-password-probe-secret'),
  noFailureWhenControlledKeysAbsent: (() => { try { assertRequestServerEnvironmentIsolated({ DATABASE_URL: controlledEnv.DATABASE_URL }); return true; } catch { return false; } })(),
  scrubberRemovesControlledKeysAndPreservesRuntimeValues: !('DATABASE_URL_SYSTEM' in scrubbed) && !('MIGRATION_DATABASE_URL' in scrubbed) && scrubbed.DATABASE_URL === controlledEnv.DATABASE_URL && scrubbed.KEEP_ME === 'runtime-value',
  instrumentationRunsGuardBeforeRuntimeBranch: instrumentation.indexOf('assertRequestServerEnvironmentIsolated') >= 0 && instrumentation.indexOf('assertRequestServerEnvironmentIsolated') < instrumentation.indexOf("process.env.NEXT_RUNTIME !== 'nodejs'"),
  deploymentValidationUsesPresenceNotValueTests: deployValidation.includes('if [[ "$environment_lane" == "request-serving" && -v DATABASE_URL_SYSTEM ]]') && deployValidation.includes('if [[ "$environment_lane" == "request-serving" && -v MIGRATION_DATABASE_URL ]]'),
  deploymentValidationPrintsNoSecretValues: deployValidation.includes('no secret values were printed'),
  prodBuildProbeCoversPopulatedAndEmptyControlledValues: hasAll(requestEnvProbe, ["probeControlledCredential('DATABASE_URL_SYSTEM', controlledValue)", "probeControlledCredential('DATABASE_URL_SYSTEM', '')", "probeControlledCredential('MIGRATION_DATABASE_URL', controlledValue)", "probeControlledCredential('MIGRATION_DATABASE_URL', '')", 'sawReadiness', 'leakedSecret']),
  inventoryRatchetAllowsOnlyControlledAuditFallbackFile: inventoryTest.includes('const approvedSystemDbFiles = [') && inventoryTest.includes('controlledSystemAuditFallbackException.file') && inventoryTest.includes('expect(actual).toEqual(approvedSystemDbFiles)'),
  inventoryHonestyTodosRemainVisible: (inventoryTest.match(/it\.todo\(/g) ?? []).length >= 11,
  staticInventoryNotProductionDeploymentProof: true
});

// 2. Actor lanes and governed auth control plane. Static source/migration evidence only;
// live credential mismatch, RLS, and database function behavior require a database estate.
const dbSource = text('lib/db.ts');
const migration0221 = lower('db/migrations/0221_runtime_privilege_governance.sql');
const migration0223 = lower('db/migrations/0223_role_derived_actor_identity.sql');
const migration0224 = lower('db/migrations/0224_contractor_signature_write_isolation.sql');
const migration0225 = lower('db/migrations/0225_auth_control_plane_foundation.sql');
const migration0024 = lower('db/migrations/0024_privileged_role_mfa_enforcement.sql');
const migration0025 = lower('db/migrations/0025_retroactive_mfa_enforcement.sql');
const migration0230 = lower('db/migrations/0230_auth_control_plane_forced_rls.sql');
const migration0231 = lower('db/migrations/0231_enforcement_permission_resolvers_definer.sql');
const authFunctions = [
  'auth_password_matches', 'auth_session_user_id', 'auth_session_has_permission', 'auth_insert_audit',
  'auth_assert_production_isolation', 'auth_begin_password_login', 'auth_complete_password_login',
  'auth_resolve_session', 'auth_revoke_session', 'auth_list_session_organizations',
  'auth_select_session_organization', 'auth_session_access_context', 'auth_claim_invitation',
  'auth_claim_password_reset', 'auth_mfa_enrollment_read', 'auth_mfa_enrollment_replace',
  'auth_mfa_confirm', 'admin_issue_password_reset', 'admin_assign_user_role',
  'admin_revoke_user_role', 'admin_revoke_user_sessions', 'admin_session_inventory'
];
const forcedTargetTables = ['users', 'auth_sessions', 'auth_login_attempts', 'mfa_enrollments', 'password_reset_tokens', 'roles', 'permissions', 'role_permissions'];
const actorLaneAndAuthControlPlaneSurface = finish({
  laneSpecificConnectionStringsExist: hasAll(dbSource, ['DATABASE_URL_MANAGEMENT is required', 'DATABASE_URL_CONTRACTOR is required', 'DATABASE_URL_SYSTEM is required', 'DATABASE_URL_ANONYMOUS ?? env.DATABASE_URL']),
  runtimeActorClassReadFromDatabase: dbSource.includes('select public.app_actor_type() actor_type'),
  credentialLaneMismatchRejected: dbSource.includes('does not match requested') && dbSource.includes('lane`'),
  actorRoleRegistryExists: migration0223.includes('create table runtime_actor_role_policy'),
  actorRolesMustNotInheritEachOther: migration0223.includes('must not be members of one another because set role would transfer actor authority'),
  dangerousRuntimeRoleAttributesRejected: migration0223.includes('rolsuper') && migration0223.includes('rolbypassrls') && migration0223.includes('rolcreatedb') && migration0223.includes('rolcreaterole') && migration0223.includes('rolreplication'),
  appActorTypeDerivesFromRegisteredRole: migration0223.includes('create or replace function app_actor_type()') && migration0223.includes('current_user is distinct from session_user'),
  allClaimedAuthFunctionsPresent: authFunctions.every((name) => migration0225.includes(`create or replace function ${name}`)),
  genericLoginFailureDocumented: migration0225.includes('returns generic empty results for malformed, missing, inactive, throttled, or incorrect credentials') && migration0225.includes('never returns password hashes'),
  oneTimeLoginChallengeHashOnlyAndForced: migration0225.includes('create table if not exists auth_login_challenges') && migration0225.includes('challenge_token_hash text not null unique') && migration0225.includes('alter table auth_login_challenges force row level security'),
  applicationTierTotpCaveatExplicit: migration0225.includes('app_verified_mfa/app_verified_otp_step are not database-verified totp proof') && migration0225.includes('monotonically consumes an application-asserted otp step'),
  resetClaimRevokesSessions: migration0225.includes('update auth_sessions set revoked_at=now() where auth_sessions.user_id=v_reset.user_id'),
  adminInventoryNoTokenHashesRationale: migration0225.includes('management session inventory exposes no token hashes'),
  noncontractorRoleAssignmentForcesMfaAndReverification: migration0024.includes("if new.role_code <> 'contractor'") && migration0024.includes('update users set mfa_required=true') && migration0024.includes('update auth_sessions set mfa_verified=false'),
  retroactiveMfaBackfillAndSessionReverification: migration0025.includes('backfill mandatory mfa') && migration0025.includes('set mfa_verified=false'),
  eightCoreTablesForcedBy0230: forcedTargetTables.every((table) => migration0230.includes(`'${table}'`)) && migration0230.includes('force row level security'),
  managementRbacReferenceReadPoliciesBounded: migration0230.includes('_management_reference_read') && migration0230.includes('for select to'),
  definerResolverGovernancePresent: migration0231.includes('create or replace function public.user_has_permission') && migration0231.includes('security definer'),
  privilegeGovernanceTablesPresent: migration0221.includes('runtime_table_privilege_policy') && migration0221.includes('runtime_security_definer_function_policy'),
  staticSurfaceNotLiveDatabaseProof: true
});

// 3. Contractor signing write isolation and embedded-expiry boundary. Static migration and
// invocation-surface scan; controlled database write behavior is not executed here.
const lifecycleOperations = text('lib/legal-workflow/lifecycle-operations.ts');
const invocationFiles = sourceFiles().filter((file) => /\.(ts|tsx|mts|js)$/.test(file) && !file.startsWith('tests/') && file !== 'lib/legal-workflow/lifecycle-operations.ts' && text(file).includes('expireEmbeddedSigningSessions'));
const signingIsolationAndExpiryBoundary = finish({
  originalLoginRoleActorFunctionExists: migration0224.includes('create or replace function app_session_actor_type()') && migration0224.includes('original postgresql login role only'),
  completionEvidenceProtectionTriggerExists: migration0224.includes('protect_embedded_signing_session_completion_evidence') && migration0224.includes('before insert or update or delete on embedded_signing_sessions'),
  consentRequiresContractorActorAndContext: migration0224.includes('contractor consent requires a contractor database actor') && migration0224.includes('contractor consent requires organization, contractor, and authenticated user context'),
  affirmativeConsentIntentIdentityRequired: migration0224.includes('electronic consent, signature intent, and identity assertion must be separate affirmative acts') || (migration0224.includes('signature intent and identity assertion must be separate affirmative acts') && migration0224.includes('typed legal name is required')),
  beginRequiresContractorRecipientOwnership: migration0224.includes('contractor embedded signing requires the contractor recipient') && migration0224.includes('signature recipient does not belong to this contractor'),
  packageIntentHashMustMatchCompletionTypedName: migration0224.includes('typed legal name does not match the package-specific intent evidence'),
  completionRejectsExpiredSession: migration0224.includes('embedded signing session expired'),
  completionRejectsTerminalRecipientAndEnvelope: migration0224.includes('terminal or signed recipient') && migration0224.includes('terminal envelope'),
  embeddedExpiryMinutesBounded: migration0224.includes('embedded signing expiry must be between 1 and 120 minutes'),
  expiryProcessingFunctionExists: lifecycleOperations.includes('export async function expireEmbeddedSigningSessions') && lifecycleOperations.includes("status='expired'"),
  noProductionSchedulerOrRouteInvokesExpiryProcessing: invocationFiles.length === 0,
  noInvocationIsHonestAbsenceNotControlPass: true
});

// 4. Executable document-validation and malware-heuristic primitives plus static storage
// and artifact-response controls.
const validPdf = Buffer.from('%PDF-1.4\nplain synthetic pdf\n%%EOF');
const malformedPdf = Buffer.from('not-a-pdf');
const previousBackend = process.env.PRIVATE_OBJECT_STORAGE_BACKEND;
process.env.PRIVATE_OBJECT_STORAGE_BACKEND = 'production_managed_object_storage_probe';
const unconfiguredBackendFailsClosed = throws(() => getPrivateObjectStorageBackend());
if (previousBackend === undefined) delete process.env.PRIVATE_OBJECT_STORAGE_BACKEND; else process.env.PRIVATE_OBJECT_STORAGE_BACKEND = previousBackend;
const proxySource = text('proxy.ts');
const documentSecurityPrimitives = finish({
  acceptsMatchingPdfSignature: validateDocumentFile('application/pdf', validPdf.length, 'evidence.pdf', validPdf) === '.pdf',
  rejectsUnsupportedContentType: throws(() => validateDocumentFile('application/x-msdownload', 10, 'payload.exe', Buffer.from('MZ'))),
  rejectsMismatchedContentSignature: throws(() => validateDocumentFile('application/pdf', malformedPdf.length, 'evidence.pdf', malformedPdf)),
  rejectsOversizeDocument: throws(() => validateDocumentFile('application/pdf', maxDocumentBytes + 1, 'evidence.pdf')),
  rejectsMismatchedExtension: throws(() => validateDocumentFile('application/pdf', validPdf.length, 'evidence.txt', validPdf)),
  cleanDocumentClassifiedClean: scanDocumentBytesLocally('application/pdf', validPdf).status === 'clean',
  executableSignatureClassifiedInfected: scanDocumentBytesLocally('text/plain', Buffer.from('MZ executable prefix')).status === 'infected',
  activePdfContentClassifiedSuspicious: scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\n/JavaScript /OpenAction\n%%EOF')).status === 'suspicious',
  localScannerHonestlySaysProductionScanningUnconfigured: scanDocumentBytesLocally('application/pdf', validPdf).detail.includes('production malware scanning remains unconfigured'),
  unconfiguredProductionBackendFailsClosed: unconfiguredBackendFailsClosed,
  privateStorageAdapterBoundaryExplicit: lower('lib/storage.ts').includes('local_private_development') && lower('lib/storage.ts').includes('not configured in this environment'),
  storageKeysPathTraversalBounded: lower('lib/storage.ts').includes('invalid document storage key') && lower('lib/storage.ts').includes('startswith(storageroot)'),
  downloadRouteHashChecksAndNoStore: hasAll(text('app/api/documents/[documentId]/download/route.ts'), ['hashDocumentObject(document.storage_key)', 'createDocumentObjectReadStream(document.storage_key)', "'cache-control': 'private,no-store'", "'x-content-type-options': 'nosniff'"]),
  legalArtifactRoutesUseNoStoreNosniff: ['app/api/legal-documents/version/[versionId]/html/route.ts','app/api/legal-documents/version/[versionId]/docx/route.ts','app/api/legal-documents/version/[versionId]/pdf/route.ts','app/api/legal-documents/template/[templateId]/redline/route.ts','app/api/legal-documents/package-zip/route.ts'].every((file) => hasAll(text(file), ["'cache-control': 'private,no-store'", "'x-content-type-options': 'nosniff'"])),
  legalHtmlHasRestrictiveCspAndFrameBoundary: hasAll(text('app/api/legal-documents/version/[versionId]/html/route.ts'), ['content-security-policy', "default-src 'none'", "frame-ancestors 'self'", "base-uri 'none'"]),
  globalProxyFunctionAndBroadMatcherPresent: proxySource.includes('export function proxy') && proxySource.includes('export const config') && proxySource.includes('/((?!_next/static|_next/image|favicon.ico).*)'),
  globalSecurityHeadersPresent: hasAll(proxySource, ["response.headers.set('x-frame-options'", "response.headers.set('x-content-type-options', 'nosniff')", "response.headers.set('referrer-policy', 'strict-origin-when-cross-origin')", "response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()')", "response.headers.set('cross-origin-opener-policy', 'same-origin')", "response.headers.set('content-security-policy', \"frame-ancestors 'none'; base-uri 'none'\")"]),
  legalHtmlFrameExceptionBounded: proxySource.includes('legalHtmlPreviewPattern') && proxySource.includes(String.raw`/^\/api\/legal-documents\/version\/[^/]+\/html$/`) && proxySource.includes("legalHtmlPreview ? 'SAMEORIGIN' : 'DENY'"),
  purePrimitivePassNotProductionStorageScanningProof: true
});

// 5. Executable synthetic-webhook secret derivation/trust-key primitives plus exact static
// route/migration controls. No live webhook/database ingestion is executed.
const masterKey = 'SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET';
const previousMaster = process.env[masterKey];
const previousMasterPrevious = process.env[`${masterKey}_PREVIOUS`];
process.env[masterKey] = 'probe-master-secret-not-a-real-secret';
process.env[`${masterKey}_PREVIOUS`] = 'probe-previous-secret-not-a-real-secret';
const derivedSecrets = resolveWebhookSecretReferences(`secret:env:${masterKey}`, { organizationId: '00000000-0000-4000-8000-000000000001', provider: 'synthetic', endpointIdentifier: 'probe-endpoint' });
if (previousMaster === undefined) delete process.env[masterKey]; else process.env[masterKey] = previousMaster;
if (previousMasterPrevious === undefined) delete process.env[`${masterKey}_PREVIOUS`]; else process.env[`${masterKey}_PREVIOUS`] = previousMasterPrevious;
const previousTrust = process.env.TRUST_X_FORWARDED_FOR;
delete process.env.TRUST_X_FORWARDED_FOR;
const untrustedHeaders = { get: (name: string) => name.toLowerCase() === 'x-forwarded-for' ? '203.0.113.10, 198.51.100.2' : null };
const untrustedResult = trustedForwardedFor(untrustedHeaders);
process.env.TRUST_X_FORWARDED_FOR = 'true';
const trustedResult = trustedForwardedFor(untrustedHeaders);
if (previousTrust === undefined) delete process.env.TRUST_X_FORWARDED_FOR; else process.env.TRUST_X_FORWARDED_FOR = previousTrust;
const webhookRoute = text('app/api/webhooks/signature/[provider]/[organizationId]/route.ts');
const migration0227 = lower('db/migrations/0227_signature_webhook_control_plane.sql');
const totpSecret = generateTotpSecret();
const totpAt = new Date('2026-01-02T03:04:05Z');
const totpCode = generateTotpCode(totpSecret, totpAt);
const totpStep = verifyTotpStep(totpSecret, totpCode, totpAt, 0);
const signatureWebhookControls = finish({
  derivedActiveAndPreviousSecretsResolvedWithoutPrinting: derivedSecrets.length === 2 && derivedSecrets.every((secret) => /^[0-9a-f]{64}$/.test(secret)) && new Set(derivedSecrets).size === 2,
  wrongSecretEnvironmentVariableRejected: resolveWebhookSecretReferences('secret:env:WRONG_VARIABLE', { organizationId: '00000000-0000-4000-8000-000000000001', provider: 'synthetic', endpointIdentifier: 'probe-endpoint' }).length === 0,
  untrustedForwardedForIgnored: untrustedResult === null,
  trustedForwardedForUsesFirstTrimmedAddress: trustedResult === '203.0.113.10',
  webhookRateKeyUsesTrustedDecision: webhookRoute.includes('trustedForwardedFor(request.headers)') && webhookRoute.includes("forwarded || 'untrusted-client'"),
  syntheticProviderOnly: webhookRoute.includes("provider !== 'synthetic'") && webhookRoute.includes('provider is not activated'),
  boundedBodyUses64KiBLimit: SIGNATURE_WEBHOOK_MAX_BODY_BYTES === 64 * 1024 && webhookRoute.includes('SIGNATURE_WEBHOOK_MAX_BODY_BYTES') && webhookRoute.includes('webhook body too large'),
  fixedWindowRateLimitCalledWithSixtyPerMinute: webhookRoute.includes('signature_webhook_consume_rate_limit($1,$2)') && webhookRoute.includes('[rateKeySha256, 60]'),
  routeUsesGovernedAnonymousLaneWithoutSystemDb: !webhookRoute.includes('systemDb') && webhookRoute.includes("actorType: 'anonymous'") && webhookRoute.includes('signature_webhook_ingest($1,$2,$3,$4::jsonb,$5,$6::text[])'),
  databaseIngestRecomputesHmac: migration0227.includes("v_expected_signature := encode(hmac(p_raw_body, v_secret, 'sha256'), 'hex')"),
  signatureComparisonAvoidsEarlyExit: migration0227.includes('fixed-length xor accumulation avoids content-dependent early exit'),
  webhookHeadersRedactedInDatabase: migration0227.includes('authorization|cookie|secret|token|api[-_]?key|signature|webhook[-_]?endpoint'),
  quarantinedPayloadBytesNotRetained: migration0227.includes('quarantined webhook payload bytes are not retained'),
  quarantineCapAndEvidenceDropPresent: migration0227.includes('quarantined webhook evidence limit exceeded') && migration0227.includes('evidence_dropped'),
  timestampFreshnessWindowPresent: migration0227.includes('timestamp outside allowed freshness window') && migration0227.includes('15 * 60'),
  totpPrimitiveReturnsExactReplayStep: totpStep !== null && totpStep === verifyTotpStep(totpSecret, totpCode, totpAt, 0),
  totpPrimitiveRejectsWrongCode: verifyTotpStep(totpSecret, totpCode === '000000' ? '000001' : '000000', totpAt, 0) === null,
  primitivePassNotDatabaseWebhookOrMfaProof: true
});

// 6. Traceability honesty and production-absence boundary. Passing means the implementation
// scan is non-vacuous and the docs preserve caveats; it is not a production-security pass.
const implementationFiles = sourceFiles().filter((file) => /\.(ts|tsx|mts|js|sql)$/.test(file));
const implementationCorpus = implementationFiles.map((file) => lower(file)).join('\n');
const docsRow = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md').split(/\r?\n/).find((line) => line.includes('| Security/RLS/RBAC |')) ?? '';
const csvRow = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').split(/\r?\n/).find((line) => line.startsWith('P11-032,')) ?? '';
const productionImplementationNeedles = [
  'clamav', 'aws waf', 'cloudflare waf', 'auth0', 'aws cognito', 'azure entra', 's3client', 'blobserviceclient', 'storage/v2', 'production malware scanning configured'
];
const productionHits = Object.fromEntries(productionImplementationNeedles.map((needle) => [needle, implementationCorpus.includes(needle)]));
const expiryInvocationsOutsideDefinitionAndTests = invocationFiles;
const traceabilityConsistencyAndAbsenceBoundary = finish({
  phase11AndPhase12RowsPresent: docsRow.length > 1000 && csvRow.length > 1000,
  phase11AndPhase12ShareCoreClaims: ['role-separated anonymous/management/contractor/system database pools','governed security-definer auth functions','auth control-plane tables use forced rls','migration `0224`','private local filesystem storage','derived-hmac verification','no scheduler/route invokes expiry processing'].every((phrase) => docsRow.toLowerCase().includes(phrase) && csvRow.toLowerCase().includes(phrase)),
  docsExplicitlyRetainSyntheticAndClientSettableCaveats: hasAll(docsRow, ['these are synthetic controls', 'client-settable transaction-local input', 'ordinary business-table `legacy_mutable` privileges remain broad/transitional']),
  docsExplicitlyRetainProductionAbsences: hasAll(docsRow, ['production managed authentication/identity and secret ownership/rotation are absent', 'production private object storage/versioning/retention/legal hold and production malware scanning are absent', 'general edge/waf/ddos protection is absent', 'immutable environment identity and migration-owner compensating controls remain unresolved']),
  implementationCorpusNonVacuous: implementationFiles.length > 600 && implementationCorpus.includes('runtime_actor_role_policy') && implementationCorpus.includes('signature_webhook_ingest') && implementationCorpus.includes('scandocumentbyteslocally'),
  zeroProductionManagedCapabilityImplementationNeedles: Object.values(productionHits).every((hit) => hit === false),
  productionHits,
  zeroExpiryInvocationOutsideDefinitionAndTests: expiryInvocationsOutsideDefinitionAndTests.length === 0,
  scannerAbsenceIsBoundedNotProofOfNonexistence: true
});

const groups = {
  requestCredentialIsolation,
  actorLaneAndAuthControlPlaneSurface,
  signingIsolationAndExpiryBoundary,
  documentSecurityPrimitives,
  signatureWebhookControls,
  traceabilityConsistencyAndAbsenceBoundary
};
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'positive narrow synthetic/pure/static development evidence on a Windows host; verifies implementation surfaces, executable pure primitives, caveat consistency, and bounded absence scans only. It does not execute database-backed RLS/auth/signing/webhook behavior, browser behavior, staging/production deployment validation, real credential isolation, production storage/scanning/managed identity, WAF/DDoS controls, or embedded-expiry scheduling. Non-certifying under the CTO Linux pivot.',
  groups,
  summary: {
    pass: Object.values(groups).every((group) => group.pass),
    groupsPassed: Object.values(groups).filter((group) => group.pass).length,
    groupCount: Object.keys(groups).length,
    controlsPassed: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).filter(([, value]) => value === true).length,
    controlCount: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).length,
    p11032DeltaAssessment: 'implementation surface and honest caveats substantially corroborated in synthetic/pure/static scope; database-backed behavior remains INCONCLUSIVE on this host; expanded row does not close CO20 security canon because production controls, deployment proof, tenant cryptographic binding, least-privilege business-table classification, and expiry invocation remain absent/incomplete'
  }
};
const outputPath = 'lane-evidence/dana/probe-co20-security-traceability-delta-positive-output.json';
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ pass: result.summary.pass, outputPath, outputSha256: sha256(fs.readFileSync(outputPath)), summary: result.summary }, null, 2));
if (!result.summary.pass) process.exit(1);
