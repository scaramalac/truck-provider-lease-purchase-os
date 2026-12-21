import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path) => fs.readFileSync(path, 'utf8');
const hasAll = (source, needles) => needles.every((needle) => source.toLowerCase().includes(needle.toLowerCase()));
const controlsPass = (controls) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = (controls) => ({ ...controls, pass: controlsPass(controls) });
const sourceFiles = () => execSync('git ls-files app lib db scripts tests package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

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

const mdRow = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md').split(/\r?\n/).find((line) => line.startsWith('| Production approval gates |')) ?? '';
const csvRow = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').split(/\r?\n/).find((line) => line.startsWith('P11-035,')) ?? '';
const mdFields = mdRow ? mdRow.split('|').slice(1, -1).map((part) => part.trim()) : [];
const csvFields = parseCsvRow(csvRow);
const traceabilityConsistency = finish({
  phase11AndPhase12RowsPresent: Buffer.byteLength(mdRow, 'utf8') === 2751 && Buffer.byteLength(csvRow, 'utf8') === 4051,
  rowHashesMatchClaimedCurrentRows: sha256(Buffer.from(mdRow, 'utf8')) === 'b7ca90ac44e4dec3a730781a910df28ba168d2447c4082a1291f9d5f7e26d5de' && sha256(Buffer.from(csvRow, 'utf8')) === '2fd3a6ad2f056843f235b9f3c775254706ebd5b6beb3b3ecf7bfd37250628a92',
  matrixCsvImplementationEvidenceStatusEqual: mdFields.length === 4 && csvFields.length === 17 && mdFields[1] === csvFields[3] && mdFields[2] === csvFields[7] && mdFields[3] === csvFields[8],
  csvClassificationAwaitingManagementApproval: csvFields[9] === 'Awaiting management approval' && csvFields[14] === 'yes',
  csvReleaseCandidateBlockerExplicitlyNo: csvFields[11] === 'no',
  csvTestInventoryDistinctFromEvidenceNarrative: csvFields[6] === 'tests/unit/database-foundation.test.ts; tests/unit/auth-production-isolation.test.ts; tests/unit/integration-provider-contracts.test.ts; tests/unit/lifecycle-state-idempotency.test.ts' && csvFields[6] !== csvFields[7],
  csvNextActionUsesProductionApprovalRegister: csvFields[10].includes('production approval register'),
  csvNamesNoPositiveUnlockAndNoProviderSecurityArtifactPath: hasAll(csvFields[7], ['No positive test proves that artifact-complete multi-domain approval unlocks a non-synthetic consequential operation', 'no provider/security-specific approval-artifact path'])
});

const m0106 = text('db/migrations/0106_legal_workflow_foundation.sql');
const migrations = sourceFiles().filter((file) => file.startsWith('db/migrations/') && file.endsWith('.sql')).map((file) => ({ file, source: text(file) }));
const laterHardBlockWeakening = migrations.filter(({ file, source }) => file > 'db/migrations/0106_legal_workflow_foundation.sql' && /drop\s+constraint[^;]*(operational_activation_status|activation_blocked)|alter\s+table\s+legal_workflow_(definitions|instances)[^;]*(drop\s+constraint|drop\s+column)\s+(operational_activation_status|activation_blocked)/is.test(source));
const legalWorkflowHardBlocks = finish({
  definitionsOperationalActivationEnumContainsProductionAuthorized: m0106.includes("operational_activation_status text not null default 'blocked_not_approved' check (operational_activation_status in ('blocked_not_approved','production_authorized'))"),
  definitionsExactHardCheckPresent: m0106.includes("check (operational_activation_status <> 'production_authorized')"),
  instancesActivationBlockedDefaultTrue: m0106.includes("activation_blocked boolean not null default true"),
  instancesExactHardCheckPresent: m0106.includes('check (activation_blocked = true)'),
  blockingReasonNamesProductionActivationNotApproved: m0106.includes("blocking_reason text not null default 'legal execution and production activation are not approved'"),
  noLaterMigrationDropsOrWeakensHardChecks: laterHardBlockWeakening.length === 0
});

const m0007 = text('db/migrations/0007_production_activation_gates.sql');
const m0008 = text('db/migrations/0008_evidence_backed_gate_checks.sql');
const m0009 = text('db/migrations/0009_multi_domain_launch_approvals.sql');
const m0038 = text('db/migrations/0038_purchase_title_launch_gates.sql');
const m0067 = text('db/migrations/0067_synthetic_purchase_activation_controls.sql');
const m0114 = text('db/migrations/0114_legal_execution_operational_gates.sql');
const m0116 = text('db/migrations/0116_ancillary_activation_control_restoration.sql');
const m0239 = text('db/migrations/0239_launch_gate_approval_identity.sql');
const launchGateSchemaAndDomains = finish({
  initialLaunchGateApprovedRequiresEvidenceOrArtifactHashAndUnexpired: hasAll(m0007, ["lga.status = 'approved'", '(lga.expires_at is null or lga.expires_at > now())', '(lga.evidence_document_id is not null or lga.artifact_hash is not null)']),
  requiredDomainsFunctionExists: m0009.includes('create or replace function launch_gate_required_domains(p_code text)'),
  contractExecutionLegalBusiness: m0009.includes("when 'contract_execution' then array['legal','business']"),
  settlementPostingFinancialBusiness: m0009.includes("when 'settlement_posting' then array['financial','business']"),
  escrowContributionsLegalFinancial: m0009.includes("when 'escrow_contributions' then array['legal','financial']"),
  escrowDisbursementsFinancialBusiness: m0009.includes("when 'escrow_disbursements' then array['financial','business']"),
  bankPaymentsFinancialTechnical: m0009.includes("when 'bank_payments' then array['financial','technical']"),
  titleTransferLegalFinancial: m0009.includes("when 'title_transfer' then array['legal','financial']"),
  productionEnrollmentAllFourDomains: m0009.includes("when 'production_enrollment' then array['legal','financial','technical','business']"),
  multiDomainApprovalLogicRequiresEveryRequiredDomain: hasAll(m0009, ['select not exists (', 'from unnest(launch_gate_required_domains(p_code)) required_domain', 'where not exists (', 'and lga.approver_role = required_domain']),
  uploaderApproverSeparationTriggerPresent: hasAll(m0009, ['create or replace function enforce_launch_approval_separation()', 'evidence uploader cannot approve the same launch gate evidence', 'create trigger launch_gate_approval_separation']),
  duplicateActiveApprovalIdentityLaterEnforced: hasAll(m0239, ['duplicate active launch gate approval identity for approver role', 'before insert or update on launch_gate_approvals'])
});

const consequentialGateCoverage = finish({
  contractorActivationGateUsesProductionEnrollmentForNonSynthetic: hasAll(m0007, ['create or replace function enforce_contractor_activation_gate()', "NEW.status = 'active' and NEW.synthetic = false", "launch_gate_approved(NEW.organization_id, 'production_enrollment')"]),
  contractorActivationTriggerPresent: hasAll(m0007, ['create trigger contractor_activation_launch_gate', 'before insert or update on contractors']),
  escrowContributionAndDisbursementGatesUseNonSyntheticRows: hasAll(m0007, ["NEW.transaction_type in ('contribution','deposit')", "launch_gate_approved(NEW.organization_id, 'escrow_contributions')", "NEW.transaction_type in ('authorized_deduction','maintenance_disbursement','refund','withdrawal')", "launch_gate_approved(NEW.organization_id, 'escrow_disbursements')", 'create trigger escrow_transactions_launch_gate']),
  purchaseBankPaymentGateUsesNonSyntheticRows: hasAll(m0007, ["launch_gate_approved(NEW.organization_id, 'bank_payments')", 'create trigger purchase_payment_events_launch_gate', 'before insert on purchase_payment_events']),
  contractExecutionEvidenceGateIntroduced: hasAll(m0008, ['create or replace function enforce_contract_execution_gate()', "NEW.status = 'executed' and NEW.synthetic = false", 'counsel_approval_reference is null or NEW.executable = false', "launch_gate_approved(NEW.organization_id, 'contract_execution')"]),
  settlementPostingGateIntroduced: hasAll(m0008, ['create or replace function enforce_settlement_posting_gate()', "NEW.status = 'posted' and NEW.synthetic = false", "launch_gate_approved(NEW.organization_id, 'settlement_posting')"]),
  purchaseScheduleActivationGateIntroduced: hasAll(m0038, ['create or replace function enforce_purchase_schedule_activation_gate()', "if NEW.status = 'active' then", "launch_gate_approved(NEW.organization_id, 'contract_execution')", 'create trigger purchase_schedule_activation_gate']),
  purchaseScheduleActivationRefinedForProductionOnlyAndCounselStatuses: hasAll(m0067, ["if NEW.status = 'active' and NEW.synthetic = false then", "NEW.legal_characterization_status not in ('true_lease_approved','purchase_option_lease_approved','secured_financing_approved')", "launch_gate_approved(NEW.organization_id, 'contract_execution')"]),
  titleTransferLaunchGateIntroduced: hasAll(m0038, ['create or replace function enforce_title_transfer_gate()', "launch_gate_approved(NEW.organization_id, 'title_transfer')", 'create trigger title_transfer_events_launch_gate']),
  currentContractExecutionGateRetainsLaunchGateForNonSynthetic: hasAll(m0114, ['create or replace function enforce_contract_execution_gate()', 'if NEW.synthetic = false then', "launch_gate_approved(NEW.organization_id, 'contract_execution')", 'contract execution blocked until applicable legal documents are verified executed and delivered']),
  currentContractorActivationRetainsEnrollmentGateAndLegalLifecycle: hasAll(m0114, ['create or replace function enforce_contractor_activation_gate()', "launch_gate_approved(NEW.organization_id, 'production_enrollment')", 'contractor activation blocked until the legal execution lifecycle is complete']),
  currentSettlementPostingRetainsLaunchGateAndLegalAuthority: hasAll(m0114, ['create or replace function enforce_settlement_posting_gate()', "launch_gate_approved(NEW.organization_id, 'settlement_posting')", 'settlement posting blocked until binding legal documents and deduction authority are verified']),
  equipmentAssignmentLegalGatePresent: hasAll(m0114, ['create or replace function enforce_equipment_assignment_legal_gate()', 'equipment activation blocked until binding and delivery/possession legal documents are verified', 'create trigger equipment_assignment_legal_execution_gate']),
  settlementDeductionLineLegalGatePresent: hasAll(m0114, ['create or replace function enforce_settlement_line_legal_gate()', "'ancillary_service_charge'", 'settlement deduction blocked until executed legal deduction authority is verified', 'create trigger settlement_line_legal_execution_gate']),
  ancillaryActivationLegalGateIntroducedAndRetained: hasAll(m0114, ['create or replace function enforce_ancillary_charge_activation()', 'ancillary charge authorization blocked until executed optional-service legal authorization is verified']) && hasAll(m0116, ['retaining', 'legal_gate_enforced_for_row(NEW.synthetic)', 'ancillary charge authorization blocked until executed optional-service legal authorization is verified']),
  currentTitleTransferRetainsLaunchGateAndPayoffLegalExecution: hasAll(m0114, ['create or replace function enforce_title_transfer_gate()', "launch_gate_approved(NEW.organization_id, 'title_transfer')", 'title transfer blocked until payoff/ownership legal execution is verified']),
  legalGateAlwaysAppliesToNonSyntheticRows: hasAll(m0114, ['create or replace function legal_gate_enforced_for_row(p_synthetic boolean)', 'select (not p_synthetic)', "current_setting('app.enforce_synthetic_legal_gates'"])
});

const launchActions = text('lib/actions/launch-gates.ts');
const compliancePage = text('app/(authenticated)/compliance/page.tsx');
const complianceApprovalSurface = finish({
  permissionMapContainsFourSeparatedDomains: hasAll(launchActions, ["business: 'launch_gate.approve_business'", "financial: 'launch_gate.approve_financial'", "legal: 'launch_gate.approve_legal'", "technical: 'launch_gate.approve_technical'"]),
  invalidDomainRejectedAndPermissionRequired: hasAll(launchActions, ['const permission = domainPermission[domain]', "if (!permission) throw new Error('Invalid approval domain')", 'await requirePermission(permission)']),
  evidenceDocumentRequiredAndOrganizationScoped: hasAll(launchActions, ["if (!evidenceDocumentId) throw new Error('Evidence document is required')", 'select sha256 from document_objects where id=$1 and organization_id=$2']),
  artifactHashCheckedAgainstDocumentSha256: launchActions.includes("if (artifactHash && evidence.rows[0].sha256 !== artifactHash.toLowerCase()) throw new Error('Artifact hash does not match evidence document SHA-256')"),
  indianaRelocationGateExcludedAndRejected: launchActions.includes("gate.rows[0].code === 'indiana_relocation_activation'") && compliancePage.includes("gate.code !== 'indiana_relocation_activation'"),
  duplicateActiveApprovalLookupPresent: hasAll(launchActions, ['const duplicate = await db.query', "status in ('approved','approved_with_conditions')", '(expires_at is null or expires_at > now())']),
  exactRetryDeduplicatesWithoutNewWrite: hasAll(launchActions, ['const exactRetry = existing.status === approvalStatus', 'existing.evidence_document_id === evidenceDocumentId', 'existing.artifact_hash === artifactHash', 'existing.conditions === conditions', "if (exactRetry) return { kind: 'duplicate' as const }"]),
  nonexactDuplicateActiveApprovalRejected: launchActions.includes("redirect('/compliance?error=duplicate-launch-gate-approval')"),
  gateStatusMonotonicHelperPresent: hasAll(launchActions, ['function statusAfterApproval', "if (currentStatus === 'approved' || currentStatus === 'not_applicable_documented') return currentStatus"]),
  complianceDisplaysProductionDisabledBanner: compliancePage.includes('Production consequential actions remain disabled'),
  complianceStatesApprovalDoesNotActivateProductionWorkflows: compliancePage.includes('It does not create financial transactions or activate production workflows'),
  complianceExposesDomainChoices: hasAll(compliancePage, ['<option value="business">Business</option>', '<option value="financial">Financial</option>', '<option value="legal">Legal</option>', '<option value="technical">Technical</option>'])
});

const integrationContracts = text('lib/integrations/contracts.ts');
const mockProviders = text('lib/integrations/mock-providers.ts');
const integrationActions = text('lib/actions/integrations.ts');
const integrationPage = text('app/(authenticated)/integrations/page.tsx');
const m0060 = text('db/migrations/0060_integration_infrastructure_security_hardening.sql');
const seed = text('scripts/seed.ts');
const files = sourceFiles().filter((file) => /\.(ts|tsx|mts|js|sql|json)$/.test(file));
const productionActivationTrueHits = files.flatMap((file) => {
  const source = text(file);
  const hits = [];
  if (/productionActivated\s*:\s*true/.test(source)) hits.push('productionActivated true');
  if (/productionWritebackEnabled\s*:\s*true/.test(source)) hits.push('productionWritebackEnabled true');
  if (/production_writeback_enabled\s*=\s*true/.test(source)) hits.push('sql production writeback true');
  if (/activateProduction|activate_production_provider|productionProviderActivation/.test(source)) hits.push('production activation identifier');
  return hits.length ? [{ file, hits }] : [];
});
const mockProvidersAndNoProductionActivation = finish({
  integrationContractTypeRequiresMockOnlyAndNoProduction: hasAll(integrationContracts, ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false']),
  mockProviderCapabilitiesFalseForAllProviders: (mockProviders.match(/mockOnly: true/g) ?? []).length >= 7 && (mockProviders.match(/productionActivated: false/g) ?? []).length >= 7 && (mockProviders.match(/productionWritebackEnabled: false/g) ?? []).length >= 7,
  mockProviderRuntimeFailsClosedInProduction: hasAll(mockProviders, ["environment !== 'development'", 'validateIntegrationRequest', "status: 'disabled'"]) && hasAll(integrationContracts, ["request.environment !== 'development'", "code: 'production_activation_disabled'"]),
  integrationConfigurationOnlyTargetsDevelopmentConnections: hasAll(integrationActions, ["environment='development'", 'productionWritebackEnabled: false']),
  databaseHardDisablesProductionWritebackOnIntegrationConnections: hasAll(m0060, ['production_writeback_enabled boolean not null default false', 'integration_connections_production_writeback_disabled check (production_writeback_enabled = false)']),
  seedIntegrationConnectionsAreDevelopmentDisabledAdapterOnly: hasAll(seed, ["values($1,$2,'development','disabled'", "mode: 'adapter_interface_only'", 'productionClaim: false']),
  integrationPageDisclaimsProductionActivationAndWriteback: hasAll(integrationPage, ['production activation remains disabled', 'does not activate production services, purchase services, execute filings, send signature requests, write back to Datatruck or claim live synchronization']),
  boundedStaticScanFindsNoProductionActivationImplementation: productionActivationTrueHits.length === 0
});

const databaseFoundation = text('tests/unit/database-foundation.test.ts');
const authProductionIsolation = text('tests/unit/auth-production-isolation.test.ts');
const providerContractsTest = text('tests/unit/integration-provider-contracts.test.ts');
const lifecycleIdempotency = text('tests/unit/lifecycle-state-idempotency.test.ts');
const authShellE2e = text('tests/e2e/auth-shell.spec.ts');
const testFiles = files.filter((file) => file.startsWith('tests/')).map((file) => ({ file, source: text(file) }));
const directApprovalInsertFiles = testFiles.filter(({ source }) => source.includes('insert into launch_gate_approvals')).map(({ file }) => file);
const filesWithAllFourApprovalRoles = testFiles.filter(({ source }) => ["'legal'", "'financial'", "'technical'", "'business'"].every((needle) => source.includes(needle)) && (source.includes('launch_gate_approvals') || source.includes('launchGateId'))).map(({ file }) => file);
const providerSecurityApprovalFiles = testFiles.filter(({ source }) => /launch_gate\.approve_(provider|security)|approver_role['"]?\s*[,=]\s*['"](provider|security)['"]/i.test(source)).map(({ file }) => file);
const artifactCompletePositiveUnlockFiles = testFiles.filter(({ source }) => /artifact-complete|artifact complete/i.test(source) && /unlock|non-synthetic|production/i.test(source)).map(({ file }) => file);
const testCoverageAndAbsenceBoundary = finish({
  databaseFoundationCoversSettlementNegative: hasAll(databaseFoundation, ['blocks production settlement posting without launch-gate approval', "'posted',$3,false", 'blocked by launch gate']),
  databaseFoundationCoversContractExecutionNegative: hasAll(databaseFoundation, ['blocks production contract execution without counsel approval and launch-gate evidence', "'executed',true,false", 'counsel approval|launch gate']),
  databaseFoundationCoversContractorActivationAndEscrowNegative: hasAll(databaseFoundation, ['blocks production contractor activation and escrow movement without evidence-backed launch gates', 'production contractor activation blocked', 'escrow contribution blocked']),
  databaseFoundationCoversSingleDomainInsufficiency: hasAll(databaseFoundation, ['does not unlock settlement posting from only one required approval domain', "approver_role,status,artifact_hash) values($1,$2,$3,'financial','approved'", 'single-domain-', 'blocked by launch gate']),
  authProductionIsolationCoversFailClosedSyntheticAuth: hasAll(authProductionIsolation, ['rejects inherited preview exceptions and synthetic seed users in production', 'preview demo MFA bypass', 'production authentication isolation check failed', 'assertProductionAuthenticationIsolation']),
  providerContractsCoverMockOnlyNoWritebackAndProductionFailClosed: hasAll(providerContractsTest, ['declares mock-only capabilities without production activation or writeback', 'expect(adapter.capabilities.mockOnly).toBe(true)', 'expect(adapter.capabilities.productionActivated).toBe(false)', 'expect(adapter.capabilities.productionWritebackEnabled).toBe(false)', 'fails closed outside synthetic development use', "environment: 'production'"]),
  lifecycleIdempotencyCoversExactRetryAndMonotonicStatus: hasAll(lifecycleIdempotency, ['deduplicates exact double-submit approval identity and keeps gate status monotonic', 'redirect:/compliance?approval=duplicate', 'redirect:/compliance?approval=submitted', "approvals: '1'", "gate_status: 'approved'", 'duplicate active launch gate approval identity']),
  e2ePositiveApprovalIsSingleLegalDomainAndDoesNotUnlock: hasAll(authShellE2e, ['legal approver can record evidence-backed approval without unlocking missing domains', "selectOption('legal')", "expect(gateStatus.rows[0]!.status).toBe('evidence_submitted')"]),
  directApprovalInsertInventoryBoundedToNegativeAndIdentityTests: directApprovalInsertFiles.sort().join('|') === 'tests/unit/database-foundation.test.ts|tests/unit/lifecycle-state-idempotency.test.ts',
  noCommittedTestSeedsAllFourDomainsForLaunchApprovalUnlock: filesWithAllFourApprovalRoles.length === 0,
  noCommittedProviderOrSecurityApprovalArtifactTestPath: providerSecurityApprovalFiles.length === 0,
  noCommittedArtifactCompletePositiveUnlockEvidenceByBoundedScan: artifactCompletePositiveUnlockFiles.length === 0
});

const groups = {
  traceabilityConsistency,
  legalWorkflowHardBlocks,
  launchGateSchemaAndDomains,
  consequentialGateCoverage,
  complianceApprovalSurface,
  mockProvidersAndNoProductionActivation,
  testCoverageAndAbsenceBoundary
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'co20-production-approval-gates-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    directApprovalInsertFiles,
    filesWithAllFourApprovalRoles,
    providerSecurityApprovalFiles,
    artifactCompletePositiveUnlockFiles,
    productionActivationTrueHits,
    implementationFilesScanned: files.length
  },
  rowHashes: {
    mdSha256: sha256(Buffer.from(mdRow, 'utf8')),
    csvSha256: sha256(Buffer.from(csvRow, 'utf8')),
    mdLength: Buffer.byteLength(mdRow, 'utf8'),
    csvLength: Buffer.byteLength(csvRow, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-co20-production-gates-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
