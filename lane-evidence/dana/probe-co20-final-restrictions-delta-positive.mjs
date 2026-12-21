import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path) => fs.readFileSync(path, 'utf8');
const norm = (value) => value.toLowerCase().replace(/\s+/g, ' ');
const hasAll = (source, needles) => {
  const haystack = norm(source);
  return needles.every((needle) => haystack.includes(norm(needle)));
};
const finish = (controls) => ({ ...controls, pass: Object.entries(controls).every(([, value]) => typeof value !== 'boolean' || value === true) });
const files = execSync('git ls-files app lib db scripts tests package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);
const readMany = (predicate) => files.filter(predicate).map((file) => ({ file, source: text(file) }));

function parseCsvRow(row) {
  const out = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < row.length; index += 1) {
    const char = row[index];
    if (quoted) {
      if (char === '"' && row[index + 1] === '"') {
        current += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      out.push(current);
      current = '';
    } else current += char;
  }
  out.push(current);
  return out;
}

const mdRow = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md').split(/\r?\n/).find((line) => line.startsWith('| Final restrictions |')) ?? '';
const csvRow = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').split(/\r?\n/).find((line) => line.startsWith('P11-037,')) ?? '';
const mdFields = mdRow ? mdRow.split('|').slice(1, -1).map((part) => part.trim()) : [];
const csvFields = parseCsvRow(csvRow);
const expectedTests = 'tests/unit/scrub-inventory-scan.test.ts; tests/unit/auth-production-isolation.test.ts; tests/unit/auth-control-plane-foundation.test.ts; tests/unit/database-foundation.test.ts; tests/unit/legal-execution-gates.test.ts; tests/unit/integration-provider-contracts.test.ts; tests/unit/nonproduction-fixture-db.test.ts; tests/e2e/uat.spec.ts';
const traceabilityConsistency = finish({
  rowsHaveClaimedLengthsAndHashes: Buffer.byteLength(mdRow, 'utf8') === 2785 && Buffer.byteLength(csvRow, 'utf8') === 4011 && sha256(Buffer.from(mdRow, 'utf8')) === '26290e1373a7cbde58f426a6f7c59e0bb7ab8ae58fbd5ba7a69037c10fc906c6' && sha256(Buffer.from(csvRow, 'utf8')) === '3d692d9751e01ea0c6326549a711ceed243a1dd5875605743f918c310f585a29',
  matrixCsvImplementationEvidenceStatusEqual: mdFields.length === 4 && csvFields.length === 17 && mdFields[1] === csvFields[3] && mdFields[2] === csvFields[7] && mdFields[3] === csvFields[8],
  exactEightFileAssociatedTestInventory: csvFields[6] === expectedTests,
  classificationAndReviewStateUnchanged: csvFields[9] === 'Implemented but not independently verified' && csvFields[11] === 'no' && csvFields[14] === 'yes' && csvFields[15] === 'licensed counsel and applicable security/privacy review',
  centralGapHonestlyPreserved: hasAll(csvFields[7], ['No committed evidence shows comprehensive real-world data-entry prevention or technical data-classification enforcement']) && hasAll(csvFields[12], ['real-data exclusion is not comprehensively enforced'])
});

const m0007 = text('db/migrations/0007_production_activation_gates.sql');
const m0008 = text('db/migrations/0008_evidence_backed_gate_checks.sql');
const m0009 = text('db/migrations/0009_multi_domain_launch_approvals.sql');
const m0106 = text('db/migrations/0106_legal_workflow_foundation.sql');
const m0114 = text('db/migrations/0114_legal_execution_operational_gates.sql');
const launchGateAndLegalHardBlocks = finish({
  activationExecutionSettlementLaunchGateExceptionsPresent: hasAll(m0007, ['production contractor activation blocked by launch gate']) && hasAll(m0008, ['production contract execution blocked without counsel approval and executable package', 'production contract execution blocked by launch gate', 'production settlement posting blocked by launch gate']),
  requiredDomainsCoverContractSettlementEscrowAndTitle: hasAll(m0009, ["when 'contract_execution' then array['legal','business']", "when 'settlement_posting' then array['financial','business']", "when 'escrow_contributions' then array['legal','financial']", "when 'title_transfer' then array['legal','financial']"]),
  legalWorkflowDefinitionsAndInstancesDefaultBlocked: hasAll(m0106, ["operational_activation_status text not null default 'blocked_not_approved'", "check (operational_activation_status <> 'production_authorized')", 'activation_blocked boolean not null default true', 'check (activation_blocked = true)']),
  legalExecutionGatesBlockLifecyclePaths: hasAll(m0114, ['contractor activation blocked until the legal execution lifecycle is complete', 'equipment activation blocked until binding and delivery/possession legal documents are verified', 'settlement posting blocked until binding legal documents and deduction authority are verified', 'settlement deduction blocked until executed legal deduction authority is verified', 'production title-transfer workflow blocked by launch gate', 'title transfer blocked until payoff/ownership legal execution is verified'])
});

const m0225 = text('db/migrations/0225_auth_control_plane_foundation.sql');
const productionIsolationTs = text('lib/auth/production-isolation.ts');
const authActions = text('lib/actions/auth.ts');
const sessionTs = text('lib/auth/session.ts');
const instrumentation = text('instrumentation.ts');
const authProductionIsolationTest = text('tests/unit/auth-production-isolation.test.ts');
const authControlPlaneTest = text('tests/unit/auth-control-plane-foundation.test.ts');
const productionAuthenticationIsolation = finish({
  migration0225SecurityDefinerAssertionExists: hasAll(m0225, ['create or replace function auth_assert_production_isolation()', 'security definer', 'set search_path = pg_catalog, public']),
  migration0225DetectsActiveSyntheticEmailOrName: hasAll(m0225, ["users.status='active'", "users.email ilike '%@example.invalid'", "lower(users.full_name) like 'synthetic %'", "raise exception 'production authentication isolation check failed'"]),
  typescriptAssertionIsProductionOnlyAndDelegatesToDatabase: hasAll(productionIsolationTs, ["if (env.APP_ENV !== 'production') return", 'select auth_assert_production_isolation()']) && !productionIsolationTs.includes('from users'),
  previewBypassProductionEnablementCausesAssertionThrow: hasAll(productionIsolationTs, ["env.APP_ENV !== 'production'", 'production authentication fail-closed: preview demo MFA bypass is enabled']),
  assertionRunsAtLoginSessionAndNodeServerStartup: hasAll(authActions, ['assertProductionAuthenticationIsolation', 'export async function loginAction']) && hasAll(sessionTs, ['assertProductionAuthenticationIsolation', 'export const getSessionUser']) && hasAll(instrumentation, ["process.env.NEXT_RUNTIME !== 'nodejs'", 'assertProductionAuthenticationIsolation', 'export async function register()']),
  testsCoverPreviewSyntheticStartupDelegationAndProbePolarity: hasAll(authProductionIsolationTest, ['rejects inherited preview exceptions and synthetic seed users in production', 'registers the production fail-closed guard as a server startup dependency', 'delegates synthetic identity detection to the governed attestation function']) && hasAll(authControlPlaneTest, ['positivePassed', 'invalidDomainFailure', 'syntheticNameFailure', "users.email ilike '%@example.invalid'", "lower(users.full_name) like 'synthetic %'"])
});

const adminUsers = text('lib/actions/admin-users.ts');
const appLibFiles = readMany((file) => file.startsWith('app/') || file.startsWith('lib/'));
const outboundMailHits = appLibFiles.filter(({ source }) => /sendMail\s*\(|nodemailer|sendgrid|mailgun|postmark|aws-ses|SESv2|resend\.emails|emailProvider\.send/i.test(source)).map(({ file }) => file);
const resetUrlFiles = appLibFiles.filter(({ source }) => source.includes('resetUrl') || source.includes('/reset-password?token=')).map(({ file }) => file);
const resetAbsentDeliveryChannel = finish({
  adminResetUrlConditionallyExposedOnlyOutsideProduction: hasAll(adminUsers, ["const isNonProduction = getEnv().APP_ENV !== 'production'", '...(isNonProduction ? { resetUrl:', 'Production email delivery is not configured.']),
  productionResetResponseOmitsResetUrl: hasAll(adminUsers, ["'If the account exists, reset instructions have been sent through the configured email channel.'", ': {})']),
  publicResetRequestIsNonCreatingNoOp: hasAll(adminUsers, ['requestPublicPasswordResetAction', 'Public reset requests must not create or revoke tokens until authenticated email delivery exists', 'Email delivery is not implemented in this foundation']),
  resetUrlSurfaceBoundedToAdminUsersImplementation: resetUrlFiles.sort().join('|') === 'lib/actions/admin-users.ts',
  boundedScanFindsNoOutboundEmailDeliveryImplementation: outboundMailHits.length === 0
});

const integrationContracts = text('lib/integrations/contracts.ts');
const mockProviders = text('lib/integrations/mock-providers.ts');
const integrationActions = text('lib/actions/integrations.ts');
const integrationPage = text('app/(authenticated)/integrations/page.tsx');
const m0060 = text('db/migrations/0060_integration_infrastructure_security_hardening.sql');
const providerContractsTest = text('tests/unit/integration-provider-contracts.test.ts');
const productionActivationHits = appLibFiles.filter(({ source }) => /productionActivated\s*:\s*true|productionWritebackEnabled\s*:\s*true|production_writeback_enabled\s*=\s*true|activateProduction|activate_production_provider|productionProviderActivation/.test(source)).map(({ file }) => file);
const mockProvidersAndWritebackRestrictions = finish({
  contractTypeAndAllSevenProvidersDeclareNoProductionActivationOrWriteback: hasAll(integrationContracts, ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false']) && (mockProviders.match(/mockOnly: true/g) ?? []).length >= 7 && (mockProviders.match(/productionActivated: false/g) ?? []).length >= 7 && (mockProviders.match(/productionWritebackEnabled: false/g) ?? []).length >= 7,
  runtimeRejectsNondevelopmentUseAndHealthDisabled: hasAll(integrationContracts, ["request.environment !== 'development'", "code: 'production_activation_disabled'", 'mock integration adapters are restricted to synthetic development fixtures']) && hasAll(mockProviders, ['validateIntegrationRequest(this, request)', "status: 'disabled'"]),
  connectionControlPlaneHardDisablesProductionWriteback: hasAll(m0060, ['production_writeback_enabled boolean not null default false', 'integration_connections_production_writeback_disabled check (production_writeback_enabled = false)']) && hasAll(integrationActions, ["environment='development'", 'productionWritebackEnabled: false']),
  pageDisclaimsProductionActivationAndWriteback: hasAll(integrationPage, ['production activation remains disabled', 'does not activate production services, purchase services, execute filings, send signature requests, write back to Datatruck or claim live synchronization']),
  providerContractsTestCoversCapabilitiesAndProductionFailClosed: hasAll(providerContractsTest, ['declares mock-only capabilities without production activation or writeback', 'fails closed outside synthetic development use', "environment: 'production'", "expect((await adapter.health('production')).status).toBe('disabled')"]),
  boundedStaticScanFindsNoProductionActivationImplementation: productionActivationHits.length === 0
});

const uatPage = text('app/(authenticated)/uat/page.tsx');
const uatSpec = text('tests/e2e/uat.spec.ts');
const stepEntries = [...uatPage.matchAll(/\{ id: (\d+), title:/g)].map((match) => Number(match[1]));
const syntheticExampleCount = (uatPage.match(/syntheticExample:/g) ?? []).length;
const expectedCount = (uatPage.match(/expected:/g) ?? []).length;
const noRealLiteralCount = (uatPage.match(/no real/gi) ?? []).length;
const expectedNoRealCount = (uatPage.match(/expected:[^}\n]*no real/gi) ?? []).length;
const uatSyntheticBoundary = finish({
  twentyStepsEachDeclareSyntheticExampleAndExpectedResult: stepEntries.length === 20 && stepEntries[0] === 1 && stepEntries[19] === 20 && syntheticExampleCount === 20 && expectedCount === 20,
  pageLevelSyntheticNoProductionActivationBoundaryPresent: hasAll(uatPage, ['Synthetic management UAT — no production activation', 'all records are synthetic', 'No real financing, equipment purchase, contract execution, permit/insurance/title action, settlement payment or production integration is authorized']),
  roleInstructionsOmitCredentialsAndProhibitRealPersonalData: hasAll(uatPage, ['credentials intentionally omitted', 'never this public repository, chat, screenshots or CI logs', 'Do not create real contractor credentials or import real personal data']),
  representativeExpectedResultsIncludeNoRealAuthorizationBoundaries: hasAll(uatPage, ['No real contractor enrollment is authorized', 'no real financing is activated', 'no real title transfer authorized', 'no real title/lien action is represented as completed without evidence']),
  literalPerStepNoRealExpectationMeasuredAsThreeExpectedOccurrencesNotTwenty: noRealLiteralCount === 5 && expectedNoRealCount === 3,
  uatE2eCoversCredentialInstructionsNoSecretLeakageAndSyntheticFixture: hasAll(uatSpec, ['without exposing credentials', 'credentials must come from the approved local secret store', "expect(bodyText).not.toContain('/tmp/lpos-test-owner-password')", "expect(bodyText).not.toContain('SEED_OWNER_PASSWORD')", 'uat-freight-2026-01-05-a', 'UAT Synthetic Carrier 101 LLC'])
});

const productionReadiness = text('docs/PRODUCTION_READINESS.md');
const productionReadinessProhibitions = finish({
  hardBlockedConsequentialPathsEnumerated: hasAll(productionReadiness, ['Production contractor activation', 'Binding contract execution', 'Real settlement posting', 'Real escrow contributions or disbursements', 'Real bank payments', 'Production title-transfer workflows', 'Production Datatruck write-back', 'Real insurance, permit, tax, filing, or registration execution']),
  nonActivationStatementExactScope: hasAll(productionReadiness, ['No real contractor enrollment, contract execution, financial movement, title transfer, filing, permit issuance, insurance purchase, or production Datatruck write-back is authorized by this checklist'])
});

const scrubTest = text('tests/unit/scrub-inventory-scan.test.ts');
const databaseFoundationTest = text('tests/unit/database-foundation.test.ts');
const legalExecutionGatesTest = text('tests/unit/legal-execution-gates.test.ts');
const nonproductionFixtureTest = text('tests/unit/nonproduction-fixture-db.test.ts');
const testInventoryTruthfulness = finish({
  scrubInventoryTestCoversClaimedDetectionRules: hasAll(scrubTest, ['detects AWS-shaped keys and private key blocks', 'detects non-local database connection strings but not localhost', 'flags sensitive filenames', 'folds fullwidth and zero-width characters in unicode.nfkc']),
  databaseFoundationCoversActivationExecutionGateDenials: hasAll(databaseFoundationTest, ['blocks production contract execution without counsel approval and launch-gate evidence', 'blocks production contractor activation and escrow movement without evidence-backed launch gates', 'production contractor activation blocked']),
  legalExecutionGatesCoverSyntheticEnforcementBoundary: hasAll(legalExecutionGatesTest, ["set_config('app.enforce_synthetic_legal_gates','true',true)", 'legal execution lifecycle', 'equipment activation blocked', 'settlement deduction blocked', 'settlement posting blocked']),
  nonproductionFixtureRejectsProductionAndRuntimeRoleReuse: hasAll(nonproductionFixtureTest, ['rejects production use', 'rejects migration credentials that reuse any configured runtime database role', 'accepts role-separated non-production migration credentials']),
  integrationProviderContractsCoversExactCapabilityTriad: hasAll(providerContractsTest, ['expect(adapter.capabilities.mockOnly).toBe(true)', 'expect(adapter.capabilities.productionActivated).toBe(false)', 'expect(adapter.capabilities.productionWritebackEnabled).toBe(false)']),
  uatE2eCoversCredentialSourceAndSecretAbsence: hasAll(uatSpec, ['Role-specific access instructions', 'credentials must come from the approved local secret store', 'not.toContain'])
});

const implementationFiles = readMany((file) => file.startsWith('app/') || file.startsWith('lib/') || file.startsWith('db/') || file.startsWith('scripts/'));
const dataClassificationHits = implementationFiles.filter(({ source }) => /data_classification|data-classification|realDataClassifier|personalDataDetector|piiDetector|detectPii/i.test(source)).map(({ file }) => file);
const realDataEntryPreventionHits = implementationFiles.filter(({ source }) => /preventRealData|realDataPrevention|rejectRealContractorData|blockRealCompanyData|detectRealWorldData/i.test(source)).map(({ file }) => file);
const comprehensiveDataClassificationAbsence = finish({
  boundedImplementationScanFindsNoRealOrPersonalDataClassificationControl: dataClassificationHits.length === 0,
  boundedImplementationScanFindsNoRealDataEntryDetectionPreventionControl: realDataEntryPreventionHits.length === 0,
  phase12AuditTreatsTypedDataClassificationAsUnimplementedDependency: hasAll(text('docs/PHASE12_RELEASE_AUDIT.md'), ['immutable typed data classification', 'not implemented here', 'remain blocked until Phase 11 closure']),
  rowAcknowledgesAbsenceRatherThanClaimingComprehensiveControl: hasAll(csvFields[12], ['real-data exclusion is not comprehensively enforced by technical data-classification controls'])
});

const groups = {
  traceabilityConsistency,
  launchGateAndLegalHardBlocks,
  productionAuthenticationIsolation,
  resetAbsentDeliveryChannel,
  mockProvidersAndWritebackRestrictions,
  uatSyntheticBoundary,
  productionReadinessProhibitions,
  testInventoryTruthfulness,
  comprehensiveDataClassificationAbsence
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'co20-final-restrictions-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    outboundMailHits,
    resetUrlFiles,
    productionActivationHits,
    dataClassificationHits,
    realDataEntryPreventionHits,
    implementationFilesScanned: implementationFiles.length,
    appLibFilesScanned: appLibFiles.length,
    uatStepCount: stepEntries.length,
    syntheticExampleCount,
    expectedCount,
    noRealLiteralCount,
    expectedNoRealCount
  },
  rowHashes: {
    mdSha256: sha256(Buffer.from(mdRow, 'utf8')),
    csvSha256: sha256(Buffer.from(csvRow, 'utf8')),
    mdLength: Buffer.byteLength(mdRow, 'utf8'),
    csvLength: Buffer.byteLength(csvRow, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-co20-final-restrictions-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
