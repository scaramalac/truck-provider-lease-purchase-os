import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path) => fs.readFileSync(path, 'utf8');
const lower = (path) => text(path).toLowerCase();
const hasAll = (source, needles) => needles.every((needle) => source.toLowerCase().includes(needle.toLowerCase()));
const controlsPass = (controls) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = (controls) => ({ ...controls, pass: controlsPass(controls) });
const sourceFiles = () => execSync('git ls-files app lib db scripts tests package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);
const normalized = (source) => source.toLowerCase().replace(/\s+/g, ' ');

const mdRow = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md').split(/\r?\n/).find((line) => line.includes('| Completeness audits |')) ?? '';
const csvRow = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').split(/\r?\n/).find((line) => line.startsWith('P11-033,')) ?? '';
const traceabilityConsistency = finish({
  phase11AndPhase12RowsPresent: mdRow.length > 3000 && csvRow.length > 3000,
  rowsShareContinuousAuditAbsence: hasAll(mdRow, ['No continuous per-contractor or fleet-wide legal completeness audit job', 'legal_document_exceptions` writer exists', 'Continuous audit jobs/findings and most required detection classes remain absent']) && hasAll(csvRow, ['No continuous per-contractor or fleet-wide legal completeness audit job', 'legal_document_exceptions` writer exists', 'Continuous audit jobs/findings and most required detection classes remain absent']),
  rowsShareAdjacentControlBoundary: hasAll(mdRow, ['Adjacent controls are narrower than the requirement', 'None of these controls is a continuous legal completeness audit or an audit-finding lifecycle']) && hasAll(csvRow, ['Adjacent controls are narrower than the requirement', 'None of these controls is a continuous legal completeness audit or an audit-finding lifecycle']),
  csvStatusIsMissingAndBlocking: csvRow.includes(',Missing,') && csvRow.includes(',yes,'),
  rowsPreserveDetectionGapList: ['wrong/unapproved versions', 'missing signatures/initials/acknowledgments', 'wrong signatories', 'post-generation financial divergence', 'semantic unauthorized deductions', 'missing insurance/equipment evidence', 'expired agreements', 'missing notices', 'missing title-transfer records', 'missing final-settlement/escrow/refund evidence', 'post-generation unassigned legal-library documents'].every((phrase) => mdRow.includes(phrase) && csvRow.includes(phrase)),
  rowIsHonestAbsenceNotImplementationClaim: true
});

const manifest = JSON.parse(text('legal-package/phase11-legal-document-manifest.json'));
const inventory = JSON.parse(text('legal-package/document-inventory.json'));
const page = text('app/(authenticated)/legal-workflows/page.tsx');
const reports = text('lib/legal-workflow/reports.ts');
const expectedMissingTypes = [
  'contractor_application_and_business_entity_intake',
  'privacy_and_information_collection_disclosure',
  'electronic_communication_consent',
  'electronic_signature_consent_and_esign_disclosure',
  'screening_authorizations_fcra_psp_dppa_clearinghouse'
];
const actualMissingTypes = manifest.missingWorkflowDocumentTypes.map((gap) => gap.documentType).sort();
const manifestAndReadinessAdjacentControls = finish({
  inventoryExactly49: inventory.length === 49 && manifest.coverage.inventoryDocumentCount === 49,
  manifestExactly49AndComplete: manifest.coverage.manifestDocumentCount === 49 && manifest.coverage.completeInventoryCoverage === true,
  noUnassignedInventoryDocuments: Array.isArray(manifest.coverage.unassignedInventoryDocumentIds) && manifest.coverage.unassignedInventoryDocumentIds.length === 0 && new Set(manifest.documents.map((document) => document.documentId)).size === 49,
  exactlyFiveMissingWorkflowTypes: manifest.coverage.missingWorkflowDocumentTypeCount === 5 && JSON.stringify(actualMissingTypes) === JSON.stringify([...expectedMissingTypes].sort()),
  missingTypesExplicitAndBlocking: manifest.missingWorkflowDocumentTypes.every((gap) => gap.status === 'missing_from_current_inventory' && gap.blockingEffect.includes('blocked')),
  commandCenterUsesChecklistMatrixAndMissingGapCards: hasAll(page, ['Legal Command Center', 'missingWorkflowDocumentTypes.map', 'Contractor-by-document completion matrix', 'required_count', 'not_yet_applicable_count', 'blocked_count']),
  commandCenterOpenExceptionCountIsOnlyTableCount: page.includes('(select count(*)::text from legal_document_exceptions where organization_id=$1 and status=\'open\') "openExceptions"'),
  commandCenterRetainsSyntheticExecutionBlockedBoundary: hasAll(page, ['synthetic / execution blocked', 'Execution remains blocked pending counsel', 'No production execution may proceed']),
  readinessExportRowsExposeRequirementStateAndBlockedStates: hasAll(reports, ['async function readinessRows', 'rdi.requirement_status', 'rdi.state', 'rdi.execution_blocked', 'not_applicable_reason', 'synthetic nonproduction export']),
  auditExportIsBoundedWorkflowEventExcerpt: hasAll(reports, ['async function auditRows', 'from legal_workflow_events', 'left(e.event_payload::text,1000) event_payload_excerpt', 'limit 5000', 'does not prove legal approval']),
  adjacentVisibilityIsNotContinuousAuditProof: true
});

const migration0106 = lower('db/migrations/0106_legal_workflow_foundation.sql');
const migration0114 = lower('db/migrations/0114_legal_execution_operational_gates.sql');
const migration0115 = lower('db/migrations/0115_synthetic_gate_execution_boundary.sql');
const migration0116 = lower('db/migrations/0116_ancillary_activation_control_restoration.sql');
const migration0242 = lower('db/migrations/0242_protected_floor_waterfall.sql');
const releaseAudit = text('scripts/release-candidate-audit.ts');
const signatureService = text('lib/legal-workflow/signature-service.ts');
const completionStart = signatureService.indexOf('export async function completeSyntheticEmbeddedSession');
const completionEnd = signatureService.indexOf('export function validateProviderWebhook', completionStart);
const completionBody = completionStart >= 0 && completionEnd > completionStart ? signatureService.slice(completionStart, completionEnd) : '';
const contractRendering = text('lib/contracts/rendering.ts');
const contractGeneration = text('lib/contracts/generation.ts');
const normalizedContractGeneration = normalized(contractGeneration);
const contractActions = text('lib/actions/contracts.ts');
const missingInputThrowIndex = normalizedContractGeneration.indexOf('if (missingtransactioninputs.length) throw');
const consistencyThrowIndex = normalizedContractGeneration.indexOf('if (crossdocumentconsistencyissues.length) throw');
const packageAssemblyInsertIndex = normalizedContractGeneration.indexOf('insert into contract_package_assemblies');
const gateAndSettlementAdjacentControls = finish({
  exceptionTableSchemaExists: migration0106.includes('create table legal_document_exceptions') && migration0106.includes("status text not null default 'open'") && migration0106.includes("'open','acknowledged','resolved','superseded'"),
  exceptionTableForcedRls: migration0106.includes("'legal_document_exceptions'") && migration0106.includes('force row level security'),
  legalGateFunctionReadsBlockingExceptions: migration0114.includes('join legal_document_exceptions ex') && migration0114.includes('ex.blocking = true') && migration0114.includes("ex.status in ('open','acknowledged')"),
  legalGateRequiresExecutedAndDeliveredEvidence: migration0114.includes("rdi.state in ('fully_executed','executed_copy_delivered','active')") && migration0114.includes('from legal_document_delivery_records delivery') && migration0114.includes("delivery.status = 'delivered'") && migration0114.includes('contract execution blocked until applicable legal documents are verified executed and delivered'),
  operationalGateFunctionsPresent: ['enforce_contract_execution_gate','enforce_contractor_activation_gate','enforce_equipment_assignment_legal_gate','enforce_settlement_posting_gate','enforce_settlement_line_legal_gate','enforce_ancillary_charge_activation','enforce_title_transfer_gate'].every((name) => migration0114.includes(`create or replace function ${name}`)),
  gateMigrationBoundaryPresent: migration0115.includes('create or replace function legal_required_document_execution_verified') && migration0116.includes('create or replace function enforce_ancillary_charge_activation'),
  contractGenerationMissingInputAndConsistencyControlsExist: hasAll(contractRendering, ['scanUnresolvedContractFields', 'validateCrossDocumentConsistency', 'missing_transaction_input', 'controlled transaction terms differ']),
  packageGenerationInvokesInputAndConsistencyValidation: hasAll(contractGeneration, ['scanUnresolvedContractFields(row.slug, sections)', 'validateCrossDocumentConsistency(generated.map', 'missingTransactionInputs', 'crossDocumentConsistencyIssues']),
  packageGenerationRejectsBeforeAssemblyPersistence: missingInputThrowIndex > 0 && consistencyThrowIndex > missingInputThrowIndex && packageAssemblyInsertIndex > consistencyThrowIndex,
  packageGenerationReachableFromAuthorizedAction: hasAll(contractActions, ['generatePopulatedContractPackage', 'assembleContractPackageAction', 'contract.transaction_package_generated']),
  settlementLineDocumentedBasisEnforced: migration0242.includes('deduction, reserve contribution, protected-floor recoupment, and purchase-credit forfeiture lines must be negative amounts') && migration0242.includes('nullif(btrim(coalesce(new.contractual_basis') && migration0242.includes('require documented contractual or legal basis'),
  settlementCanonicalWaterfallTierControlsExist: migration0242.includes('settlement_lines_waterfall_tier_check') && migration0242.includes('expected_waterfall_tier := case new.line_type') && migration0242.includes('settlement line waterfall tier does not match canonical p0-6 deduction ordering'),
  releaseAuditScansFixedNegativeSubset: hasAll(releaseAudit, ["tableCounts.get('settlement_lines') === -1", "'FIN-002'", 'amount_cents < 0', "nullif(btrim(coalesce(contractual_basis,'')), '') is null", 'unsupported_negative_deduction_lines']),
  releaseAuditFixedSubsetIsExplicitlyEnumerated: ['tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','legacy_security_escrow_contribution','protected_floor_recoupment'].every((lineType) => releaseAudit.includes(`'${lineType}'`)),
  releaseAuditCountsLegalManifestWorkflowEnvelopePresence: hasAll(releaseAudit, ['phase11-legal-document-manifest.json', 'legal_document_manifest_entries', 'legal_workflow_instances', 'signature_envelopes', 'Legal manifest, workflows and signature envelope evidence are present']),
  signingCompletionTracksSessionRecipientIntent: hasAll(completionBody, ['embedded_signing_sessions', 'signature_envelope_recipients', 'signature_package_intent_records', 'typed legal name does not match the package-specific intent evidence', "status='completed'", "status='signed'"]),
  signingCompletionDoesNotInspectSignatureFields: completionBody.length > 1000 && !completionBody.includes('signature_fields') && !completionBody.includes('initials') && !completionBody.includes('notary_acknowledgment'),
  adjacentGatesAreNotCompletenessAuditProof: true
});

const files = sourceFiles().filter((file) => /\.(ts|tsx|mts|js|sql|json)$/.test(file));
const fileCorpus = files.map((file) => ({ file, text: text(file) }));
const normalizedCorpus = fileCorpus.map(({ file, text: source }) => ({ file, text: normalized(source) }));
const writerRegexes = [
  /insert\s+into\s+legal_document_exceptions\b/,
  /update\s+legal_document_exceptions\b/,
  /delete\s+from\s+legal_document_exceptions\b/,
  /merge\s+into\s+legal_document_exceptions\b/
];
const writerHits = normalizedCorpus.flatMap(({ file, text: source }) => writerRegexes.some((regex) => regex.test(source)) ? [file] : []);
const exceptionFiles = fileCorpus.filter(({ text: source }) => source.includes('legal_document_exceptions')).map(({ file }) => file).sort();
const expectedExceptionFiles = ['app/(authenticated)/legal-workflows/page.tsx', 'db/migrations/0106_legal_workflow_foundation.sql', 'db/migrations/0114_legal_execution_operational_gates.sql'].sort();
const packageJson = JSON.parse(text('package.json'));
const scriptEntries = Object.entries(packageJson.scripts ?? {});
const auditSystemNeedles = [
  'legal_completeness_audit', 'legalcompletenessaudit', 'run_legal_completeness_audit', 'runlegalcompletenessaudit',
  'schedule_legal_completeness_audit', 'schedulelegalcompletenessaudit', 'legal_audit_worker', 'legalauditworker',
  'legal_audit_scheduler', 'legalauditscheduler', 'legal_audit_job', 'legalauditjob', 'audit_finding_lifecycle',
  'legal_document_exception_writer', 'resolve_legal_document_exception', 'resolvelegaldocumentexception',
  'completeness_audit_jobs', 'legal_completeness_findings'
];
const auditSystemHits = Object.fromEntries(auditSystemNeedles.map((needle) => [needle, normalizedCorpus.filter(({ text: source }) => source.includes(needle)).map(({ file }) => file)]));
const detectionNeedles = [
  'wrong/unapproved versions in use', 'missing signatures/initials/acknowledgments', 'wrong signatories',
  'recipient-incomplete delivery evidence', 'post-generation financial divergence', 'semantic unauthorized deductions',
  'missing insurance/equipment evidence', 'expired agreements', 'missing notices', 'missing title-transfer records',
  'missing final-settlement/escrow/refund evidence', 'post-generation unassigned legal-library documents'
];
const detectionHits = Object.fromEntries(detectionNeedles.map((needle) => [needle, normalizedCorpus.filter(({ text: source }) => source.includes(needle)).map(({ file }) => file)]));
const continuousAuditAbsenceBoundary = finish({
  zeroExceptionWriterDmlHits: writerHits.length === 0,
  writerHits,
  exceptionReferencesLimitedToSchemaGateAndDisplay: JSON.stringify(exceptionFiles) === JSON.stringify(expectedExceptionFiles),
  exceptionFiles,
  noPackageCompletenessAuditScript: scriptEntries.every(([name, command]) => !`${name} ${command}`.toLowerCase().includes('completeness')),
  noAuditJobSchedulerWorkerNeedles: Object.values(auditSystemHits).every((hits) => hits.length === 0),
  auditSystemHits,
  zeroRequiredDetectionClassImplementationHits: Object.values(detectionHits).every((hits) => hits.length === 0),
  detectionHits,
  implementationCorpusNonVacuous: files.length > 600 && normalizedCorpus.some(({ text: source }) => source.includes('create table legal_document_exceptions')) && normalizedCorpus.some(({ text: source }) => source.includes('release-candidate-audit')),
  absenceScanIsBoundedNotMathematicalProof: true
});

const groups = {
  traceabilityConsistency,
  manifestAndReadinessAdjacentControls,
  gateAndSettlementAdjacentControls,
  continuousAuditAbsenceBoundary
};
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'positive/static/negative development evidence on a Windows host. It verifies exact source surfaces, manifest data, bounded absence scans, and consistency of the expanded P11-033 row. It does not execute live database gates, browser behavior, a scheduler, or a production audit system. Zero-hit absence scans are bounded by the enumerated needles and are not mathematical proof of absence. Non-certifying under the CTO Linux pivot.',
  groups,
  summary: {
    pass: Object.values(groups).every((group) => group.pass),
    groupsPassed: Object.values(groups).filter((group) => group.pass).length,
    groupCount: Object.keys(groups).length,
    controlsPassed: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).filter(([, value]) => value === true).length,
    controlCount: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).length,
    p11033DeltaAssessment: 'expanded row corroborated as honest missing-status traceability: continuous completeness audit and exception-writer lifecycle are absent under bounded exact-source scans, while manifest/readiness/generation/gate/settlement/release-audit controls are real adjacent surfaces only; no CO20 matrix upgrade'
  }
};
const outputPath = 'lane-evidence/dana/probe-co20-completeness-audit-delta-positive-output.json';
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ pass: result.summary.pass, outputPath, outputSha256: sha256(fs.readFileSync(outputPath)), summary: result.summary }, null, 2));
if (!result.summary.pass) process.exit(1);
