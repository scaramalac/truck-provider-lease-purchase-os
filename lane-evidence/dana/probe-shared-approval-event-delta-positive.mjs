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
const count = (source, needle) => source.split(needle).length - 1;
const files = execSync('git ls-files app lib db scripts tests docs package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

const phase11 = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md');
const phase12 = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv');
const row = phase11.split(/\r?\n/).find((line) => line.startsWith('| Shared approval-event primitive |')) ?? '';
const rowFields = row ? row.split('|').slice(1, -1).map((part) => part.trim()) : [];
const writerArtifact = text('lane-evidence/technical-writer/shared-approval-event-control-repair-2026-12-18.md');
const traceabilityConsistency = finish({
  rowPresentAtClaimedLengthAndHash: Buffer.byteLength(row, 'utf8') === 2284 && sha256(Buffer.from(row, 'utf8')) === '6ad1ccdc8ad5458d6305c94004d2c6d1269ac3719cd7f8bf646e3b861ae9940a',
  rowHasFourMatrixCellsAndSingleOccurrence: rowFields.length === 4 && (phase11.match(/^\| Shared approval-event primitive \|/gm) ?? []).length === 1,
  supportingRowHasNoCsvCounterpart: !phase12.includes('Shared approval-event primitive'),
  writerArtifactStatesFinalSupportingRowAndNoCsvCounterpart: hasAll(writerArtifact, ['final unrepaired row in the matrix', 'Supporting rows have no `P11-*` CSV counterpart']),
  rowPreservesLegalWorkflowDisputeBroaderDomainAdoptionGap: hasAll(rowFields[2] ?? '', ['No committed test demonstrates adoption of the primitive in legal workflow, dispute, or broader financial domains']) && hasAll(rowFields[3] ?? '', ['legal workflow and broader domain adoption remain incomplete'])
});

const m0144 = text('db/migrations/0144_evidence_approval_primitives.sql');
const migration0144Primitive = finish({
  approvalEventsTableAndTypedEnumsPresent: hasAll(m0144, ['create table if not exists approval_events', 'subject_type text not null check', 'evidence_reference','service_catalog','service_price_version','service_election','charge_event','financial_event', 'approval_scope text not null check', "'evidence','legal','pricing','financial','operational','tax_allocation','payment','custody','safety'"]),
  tenLifecycleEventTypesPresent: hasAll(m0144, ["event_type text not null check (event_type in ('prepared','submitted','reviewed','approved','rejected','verified','posted','corrected','reversed','superseded'))"]),
  payloadHashAndIdempotencyFormatChecksPresent: hasAll(m0144, ["event_payload_hash text not null check (event_payload_hash ~ '^[0-9a-f]{64}$')", "check (idempotency_key is null or idempotency_key ~ '^[A-Za-z0-9_-]{16,128}$')"]),
  decisionReasonRequirementPresent: hasAll(m0144, ["check (event_type not in ('reviewed','approved','rejected','corrected','reversed') or nullif(btrim(coalesce(decision_reason, '')), '') is not null)"]),
  organizationCompositeLineageForeignKeysPresent: hasAll(m0144, ['foreign key (evidence_reference_id, organization_id) references evidence_references(id, organization_id)', 'foreign key (prior_event_id, organization_id) references approval_events(id, organization_id)', 'unique (id, organization_id)']),
  appendOnlyTriggerAndTenantRlsPresent: hasAll(m0144, ['create trigger approval_events_append_only', 'before update or delete on approval_events', 'alter table approval_events enable row level security', 'alter table approval_events force row level security', 'approval_events_tenant_isolation']),
  initialActorMembershipValidationPresent: hasAll(m0144, ['approval actor must be an active organization member'])
});

const m0146 = text('db/migrations/0146_approval_event_lineage_independence.sql');
const m0149 = text('db/migrations/0149_approval_exact_stage_lineage.sql');
const m0150 = text('db/migrations/0150_approval_lineage_guard_correction.sql');
const exactStageLineageMigrations = finish({
  migration0146IntroducesPriorEventSameOrganizationAndSubjectLineage: hasAll(m0146, ['prior approval event must belong to the same organization', 'prior approval event lineage mismatch', 'approval lifecycle requires an actor distinct from the preparer', 'approval decision requires an actor distinct from the reviewer']),
  migration0149RequiresExactPriorEventLineage: hasAll(m0149, ['prepared or submitted events cannot reference a prior lifecycle event', 'approval lifecycle transition requires exact prior event lineage', 'review must reference a prepared or submitted event', 'approval decision requires exact review lineage', 'posting or verification requires exact approval lineage']),
  migration0149CoversCorrectionReversalSupersessionAndHighImpactEvidence: hasAll(m0149, ['correction or reversal must reference an approved, verified, or posted event', 'supersession must reference a decided or posted event', 'high-impact approval requires typed evidence']),
  migration0150GuardsRootEventsBeforeDereferencingPriorRecord: hasAll(m0150, ['if NEW.event_type in (\'prepared\',\'submitted\') then', 'else', 'prior approval event must belong to the same organization']) && m0150.indexOf("if NEW.event_type in ('prepared','submitted') then") < m0150.indexOf('select * into prior_event'),
  migration0150StillIncludesEvidenceScopeInHighImpactList: hasAll(m0150, ["NEW.approval_scope in ('evidence','legal','pricing','financial','tax_allocation','payment','custody')"]),
  rowExactStageLineageSummaryMatches0149And0150: hasAll(row, ['review requires exact prepared/submitted lineage by an actor distinct from the preparer', 'approval decisions require exact review lineage by actors distinct from both reviewer and preparer', 'posting/verification requires exact approval lineage', 'correction/reversal must reference an approved, verified, or posted event', 'supersession requires a decided or posted event'])
});

const m0152 = text('db/migrations/0152_evidence_rls_approval_chain_serialization.sql');
const serialization0152 = finish({
  singleRootIndexHasSubjectScopeShape: hasAll(m0152, ['create unique index if not exists approval_events_single_root_idx', 'on approval_events(organization_id,subject_type,subject_id,approval_scope)', "where event_type in ('prepared','submitted')"]),
  priorEventConsumedIndexHasOneChildShape: hasAll(m0152, ['create unique index if not exists approval_events_prior_event_consumed_idx', 'on approval_events(organization_id,prior_event_id)', 'where prior_event_id is not null']),
  indexesAreNeverDroppedInLaterMigrations: files.filter((file) => file.startsWith('db/migrations/') && file !== 'db/migrations/0152_evidence_rls_approval_chain_serialization.sql').every((file) => !text(file).includes('drop index if exists approval_events_single_root_idx') && !text(file).includes('drop index if exists approval_events_prior_event_consumed_idx')),
  contractorOrBypassClosurePresentIn0152: hasAll(m0152, ['drop policy if exists evidence_references_contractor_write_boundary', 'drop policy if exists evidence_references_contractor_read_boundary', 'create policy evidence_references_actor_isolation', "app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id()"]),
  rowSerializationClaimIsStructurallySupportedButConcurrencyIsRuntimeBounded: hasAll(row, ['serializes approval-chain insertion so concurrent approval chains cannot branch']) && hasAll(m0152, ['create unique index if not exists approval_events_single_root_idx', 'create unique index if not exists approval_events_prior_event_consumed_idx'])
});

const helper = text('lib/evidence/approval-primitives.ts');
const recordApprovalHelperSemantics = finish({
  helperValidatesApprovalKeyFormatBeforeWrite: hasAll(helper, ['approval idempotency key format is invalid', 'idempotencyKeyPattern.test(input.idempotencyKey)']),
  canonicalPayloadCoversLifecycleAndLineageMetadata: hasAll(helper, ['function approvalPayload', 'sha256Canonical(payload)', 'subjectType', 'approvalScope', 'eventType', 'priorEventId', 'decisionReason']),
  insertUsesOnConflictDoNothing: hasAll(helper, ['insert into approval_events', 'on conflict do nothing', 'returning id']),
  createdRowsWriteApprovalAudit: hasAll(helper, ["action: 'approval.event_recorded'", 'afterHash: payloadHash']),
  exactRetryAndChangedPayloadConflictDistinguished: hasAll(helper, ['existing.event_payload_hash === payloadHash', "action: exact ? 'approval.event_duplicate_retry' : 'approval.event_idempotency_conflict'"]),
  duplicateLookupMatchesCurrentOperationScopedKeying: hasAll(helper, ['where organization_id=$1 and subject_type=$2 and subject_id=$3 and approval_scope=$4 and idempotency_key=$5']) && !helper.includes('and event_type='),
  helperActorTypeIsManagementOrSystemOnly: hasAll(helper, ["actorType: 'system' | 'management';"])
});

const ancillary = text('lib/actions/ancillary.ts');
const settlements = text('lib/actions/settlements.ts');
const datatruck = text('lib/integrations/datatruck-import.ts');
const ancillaryCount = count(ancillary, 'recordApprovalEvent(db');
const settlementCount = count(settlements, 'recordApprovalEvent(db');
const datatruckCount = count(datatruck, 'recordApprovalEvent(db');
const productionAdoptionFiles = files.filter((file) => file.startsWith('lib/') && file !== 'lib/evidence/approval-primitives.ts').filter((file) => text(file).includes('recordApprovalEvent(db')).sort();
const adoptionInventory = finish({
  rowAdoptionClaimsAreSubstantivelyPresentInAllThreeNamedModules: hasAll(ancillary, ['recordApprovalEvent(db', "subjectType: 'evidence_reference'", "approvalScope: 'evidence'"]) && hasAll(settlements, ['advancePassThroughCorrectionApprovalAction', 'advanceAncillaryClassificationConfirmationAction', "approvalScope: 'financial'"]) && hasAll(datatruck, ["eventType: 'submitted'", "eventType: 'reviewed'", "eventType: 'approved'"]),
  ancillaryHasOneDirectApprovalCallSiteNotTwo: ancillaryCount === 1,
  settlementsHasTwoDirectApprovalCallSitesNotThree: settlementCount === 2,
  datatruckHasThreeDirectApprovalCallSitesIncludingApprovedStage: datatruckCount === 3,
  productionAdoptionFilesExactlyAncillarySettlementsDatatruck: productionAdoptionFiles.join(',') === 'lib/actions/ancillary.ts,lib/actions/settlements.ts,lib/integrations/datatruck-import.ts',
  ancillaryAdoptionUsesExactPriorTypeLookupAndPermissionedManagementContext: hasAll(ancillary, ['verification-prior-event-required', 'requiredPriorType', 'recordApprovalEvent(db', 'actorType: \'management\'']),
  settlementAdoptionUsesExactCorrectionLineageAndFinancialPermissions: hasAll(settlements, ['correctionApprovalPermission', "'financial.approval.prepare'", "'financial.approval.review'", "'financial.approval.approve'", 'correction approval requires exact prior lifecycle lineage', 'classification-confirmation:', 'pass-through-correction:']),
  datatruckAdoptionEnforcesUploaderReviewerApproverIndependence: hasAll(datatruck, ['Import review requires a reviewer independent of the uploader', 'Import approval requires an approver independent of the uploader', 'Import approval requires an approver independent of the batch reviewer', 'Import approval requires an approver independent of the reviewer']),
  writerArtifactExactCallSiteCountsAreFalseAtCurrentTree: hasAll(writerArtifact, ['`lib/actions/ancillary.ts` (2 sites)', '`lib/actions/settlements.ts` (3 sites including legacy classification confirmation at lines 681/706)']) && ancillaryCount === 1 && settlementCount === 2,
  writerArtifactDatatruckLineInventoryOmitsApprovedCallSite: hasAll(writerArtifact, ['submitted/reviewed lifecycle at lines 422/499']) && datatruckCount === 3 && datatruck.includes("eventType: 'approved'")
});

const laterFiles = [
  '0158z_approval_keying_lineage_bounds.sql',
  '0180_evidence_verification_actor_independence.sql',
  '0184_verification_submitter_chain_independence.sql',
  '0185_external_reconciliation_verification.sql',
  '0189_consent_verification_scope_permissions.sql',
  '0190_reconciled_reliance_charge_activation.sql',
  '0194_reconciliation_chain_independence.sql',
  '0199_reconciliation_artifact_approval_chain.sql',
  '0202_held_charge_resolution_chain.sql',
  '0203_reconciliation_verification_recursion.sql',
  '0205_current_financial_hold_approval.sql',
  '0207_scoped_approval_permission_fail_closed.sql',
  '0211_approval_scope_permission_registry.sql',
  '0214_approval_scope_fail_closed.sql'
];
const laterTexts = Object.fromEntries(laterFiles.map((file) => [file, text(`db/migrations/${file}`)]));
const finalValidation = laterTexts['0214_approval_scope_fail_closed.sql'];
const m0147 = text('db/migrations/0147_controlled_actor_context_binding.sql');
const m0148 = text('db/migrations/0148_controlled_actor_function_resolution.sql');
const m0158 = text('db/migrations/0158_approval_evidence_type_relevance.sql');
const m0172 = text('db/migrations/0172_management_consent_verification_gate.sql');
const m0175 = text('db/migrations/0175_current_custodial_consent_verification.sql');
const m0176 = text('db/migrations/0176_verified_decision_reason.sql');
const m0178 = text('db/migrations/0178_verification_chain_leaf.sql');
const m0179 = text('db/migrations/0179_verification_invalidation_quarantine.sql');
const m0206 = text('db/migrations/0206_financial_approval_leaf_lineage.sql');
const m0221 = text('db/migrations/0221_runtime_privilege_governance.sql');
const m0222 = text('db/migrations/0222_pass_through_correction_governance.sql');
const m0223 = text('db/migrations/0223_role_derived_actor_identity.sql');
const m0231 = text('db/migrations/0231_enforcement_permission_resolvers_definer.sql');
const laterPrimitiveDependencies = finish({
  allFourteenPost0152ApprovalValidationLayersExist: laterFiles.every((file) => laterTexts[file].length > 0),
  migration0158zMakesApprovalKeysOperationScopedAcrossLifecycle: hasAll(laterTexts['0158z_approval_keying_lineage_bounds.sql'], ['Approval idempotency keys identify one operation across its lifecycle', 'on approval_events(organization_id,subject_type,subject_id,approval_scope,idempotency_key)']),
  migration0158zAddsCircularProofProhibitionAndLineageBounds: hasAll(laterTexts['0158z_approval_keying_lineage_bounds.sql'], ['evidence approval cannot use the subject evidence as circular proof', 'approval_events_lineage_metadata_bounds']),
  migration0158zRemovesEvidenceScopeFromSeparateTypedEvidenceHighImpactList: hasAll(laterTexts['0158z_approval_keying_lineage_bounds.sql'], ["NEW.approval_scope in ('legal','pricing','financial','tax_allocation','payment','custody')"]) && !laterTexts['0158z_approval_keying_lineage_bounds.sql'].includes("NEW.approval_scope in ('evidence','legal'"),
  verificationLayersRequireIndependentExternalReconciliationEvidence: hasAll(laterTexts['0185_external_reconciliation_verification.sql'], ['evidence verification requires independent reconciliation evidence', 'reconciliation evidence must reference the exact evidence subject']) && hasAll(laterTexts['0199_reconciliation_artifact_approval_chain.sql'], ['evidence verification requires an approved independent reconciliation evidence chain']),
  permissionLayersRequireScopeSpecificLifecycleAuthority: hasAll(laterTexts['0189_consent_verification_scope_permissions.sql'], ['ancillary.consent.prepare', 'ancillary.consent.review', 'ancillary.consent.approve', 'ancillary.consent.verify']) && hasAll(laterTexts['0211_approval_scope_permission_registry.sql'], ['approval_required_permission', 'financial.approval.prepare', 'legal.approval.prepare']),
  final0214ValidationFailsClosedForUnmappedApprovalScopeAndMissingPermission: hasAll(finalValidation, ['approval scope has no migration-versioned permission mapping', 'approval actor lacks the required lifecycle permission for the approval scope']),
  final0214ValidationRetainsActiveOrganizationMemberRequirement: hasAll(finalValidation, ['approval actor must be an active organization member']),
  final0214ValidationRetainsExactLineageAndActorDistinctness: hasAll(finalValidation, ['approval lifecycle transition requires exact prior event lineage', 'review requires an actor distinct from the preparer', 'approval decision requires an actor distinct from the reviewer', 'approval decision requires an actor distinct from the preparer']),
  rowAndWriterArtifactOmitAllPost0152ApprovalEnforcementMigrations: !laterFiles.some((file) => row.includes(file.slice(0, 4)) || writerArtifact.includes(file.slice(0, 4))),
  migrations0147And0148BindApprovalActorToAuthenticatedContextButAreOmitted: hasAll(m0147, ['Bind controlled evidence/approval actor attribution to authenticated database context', 'approval_events_actor_identity', 'controlled evidence actor must match the authenticated user context']) && hasAll(m0148, ['public.app_current_user_id()']) && !row.includes('0147') && !row.includes('0148') && !writerArtifact.includes('0147') && !writerArtifact.includes('0148'),
  migration0158ScopeRelevantEvidenceTriggerExistsButIsOmitted: hasAll(m0158, ['validate_approval_evidence_relevance', 'legal approval requires legal approval or licensing evidence', 'financial approval requires financial or loss evidence']) && !row.includes('0158`') && !writerArtifact.includes('0158`'),
  custodialConsentRelianceAndInvalidationLayersExistButAreOmitted: hasAll(m0172, ['Management-registered consent is custodial until independently verified through the approval-event chain']) && hasAll(m0175, ['current verified approval chain']) && hasAll(m0178, ['serialized approval-chain leaf']) && hasAll(m0179, ['approval_event_invalidate_ancillary_consent', 'corrected','reversed','superseded']) && !row.includes('0172') && !row.includes('0175') && !row.includes('0178') && !row.includes('0179'),
  verifiedDecisionReasonConstraintExistsButIsOmitted: hasAll(m0176, ['approval_events_verified_decision_reason', "event_type <> 'verified'"]) && !row.includes('0176'),
  financialLeafAndCorrectionGovernanceLayersExistButAreOmitted: hasAll(m0206, ['ancillary_financial_approval_current', 'leaf_count<>1', 'correction, reversal, rejection, or supersession leaf']) && hasAll(m0222, ['Pass-through ancillary correction governance', 'machine-verified append-only correction evidence']) && !row.includes('0206') && !row.includes('0222'),
  runtimePrivilegeActorIdentityAndDefinerResolverLayersExistButAreOmitted: hasAll(m0221, ['Declarative runtime privilege governance', 'pg_advisory_xact_lock']) && hasAll(m0223, ["public.app_actor_type() in ('management','contractor')", 'controlled evidence actor must match the authenticated user context']) && hasAll(m0231, ['approval_actor_has_permission', 'security definer', 'enforcement-chain boolean permission oracle']) && !row.includes('0221') && !row.includes('0223') && !row.includes('0231'),
  rowHighImpactWordingDoesNotReflectEvidenceScopeCarveoutAndReconciliationVerificationRules: hasAll(row, ['high-impact approvals require typed evidence']) && !row.includes('circular proof') && !row.includes('external reconciliation') && !row.includes('0158z')
});

const evidenceTest = text('tests/unit/evidence-approval-primitives.test.ts');
const ancillaryCycleTest = text('tests/unit/ancillary-settlement-cycle.test.ts');
const correctionPermissionTest = text('tests/unit/correction-action-permission-boundary.test.ts');
const datatruckStateTest = text('tests/unit/datatruck-import-state.test.ts');
const testInventoryTruthfulness = finish({
  lifecycleActorLineageHighImpactCorrectionRetryTestExists: hasAll(evidenceTest, ['enforces approval lifecycle ordering, actor independence, high-impact evidence, correction lineage, and idempotent retry']),
  exactRetryReturnsDuplicateAndChangedOperationConflictCovered: hasAll(evidenceTest, ["expect(approvedRetry.status).toBe('duplicate')", 'same key reused across a lifecycle stage', "expect(conflictingReview.status).toBe('conflict')"]),
  chainSerializationNegativeCoveragePresent: hasAll(evidenceTest, ['const secondRoot', "expect(secondRoot.status).toBe('conflict')", 'attempted sibling review', "expect(siblingReview.status).toBe('conflict')", 'consumedPrepared']),
  appendOnlyUpdateDenialCoveragePresent: hasAll(evidenceTest, ["update approval_events set decision_reason='mutated'", 'rejects.toThrow()']),
  actorDistinctnessCoveragePresent: hasAll(evidenceTest, ['distinct from the preparer', 'distinct from the reviewer']),
  permissionBoundaryCoveragePresent: hasAll(evidenceTest, ['lacks the required lifecycle permission', 'unassigned', 'scoped']),
  highImpactAndScopeRelevantEvidenceCoveragePresent: hasAll(evidenceTest, ['high-impact approval requires typed evidence', 'legal approval requires legal approval or licensing evidence', 'legal approval with scope-relevant evidence']),
  circularProofAndExternalReconciliationCoveragePresent: hasAll(evidenceTest, ['circular proof', 'external_reconciliation', 'external custodial reference reconciled']),
  correctionAdoptionTestsExistForLegacyClassificationAndPermissions: hasAll(ancillaryCycleTest, ['requires management-confirmed classification before legacy pass-through correction artifacts']) && hasAll(correctionPermissionTest, ['rejects missing stage permissions before pass-through evidence, approval, or artifact mutation', 'rejects missing stage permissions before classification confirmation evidence, approval, or artifact mutation', 'preserves separation-of-duties after real permission resolution succeeds']),
  datatruckStateTestsCoverReviewApprovalGateOrdering: hasAll(datatruckStateTest, ['rejects review and approval before processing, then permits processed master-data-only approval', 'rejects processing for validation-failed needs_review batches instead of vacuously importing them']),
  datatruckPositiveStateTestUsesZeroFreightRows: hasAll(datatruckStateTest, ["expect(processed.freightCount).toBe(0)", "expect(reviewed.freightCount).toBe(0)", "expect(approved.freightCount).toBe(0)"]),
  datatruckSecondStateTestUsesInvalidUnprocessedFreightRow: hasAll(datatruckStateTest, ['dt-invalid-freight-', 'expect(upload.invalidCount).toBeGreaterThan(0)', 'rejects processing for validation-failed needs_review batches']),
  noCommittedTestExercisesDatatruckFreightApprovalEventChain: !files.some((file) => file.startsWith('tests/') && file !== 'tests/unit/datatruck-import-state.test.ts' && text(file).includes('DatatruckImportBatch')) && datatruckStateTest.includes('expect(approved.freightCount).toBe(0)'),
  rowDatatruckTestCoverageClaimIsThereforeOverbroad: hasAll(row, ['Datatruck import test suites cover the concrete adoption chains']) && datatruckStateTest.includes('expect(approved.freightCount).toBe(0)')
});

const legalDisputeAuditProductionHits = files.filter((file) => file.startsWith('lib/') && /legal|dispute|audit/.test(file)).filter((file) => {
  try { return text(file).includes('recordApprovalEvent(db'); } catch { return false; }
});
const legalDisputeTestHits = files.filter((file) => file.startsWith('tests/') && /legal|dispute/.test(file)).filter((file) => {
  try { return text(file).includes('recordApprovalEvent'); } catch { return false; }
});
const broaderDomainAbsence = finish({
  noDirectApprovalHelperAdoptionInLegalDisputeAuditProductionFiles: legalDisputeAuditProductionHits.length === 0,
  noCommittedLegalOrDisputeNamedTestDirectlyInvokesApprovalHelper: legalDisputeTestHits.length === 0,
  productionDirectAdoptionConfinedToThreeNamedFiles: productionAdoptionFiles.join(',') === 'lib/actions/ancillary.ts,lib/actions/settlements.ts,lib/integrations/datatruck-import.ts',
  scriptsLifecycleSimulatorIsSyntheticNotProductionAdoption: text('scripts/simulate-lifecycle.ts').includes('recordApprovalEvent') && hasAll(text('scripts/simulate-lifecycle.ts'), ['synthetic custodial artifact prepared', 'synthetic reconciliation artifact approved'])
});

const precisionBoundary = finish({
  positiveProbeIsStaticAndDoesNotExecuteDatabaseConstraints: true,
  runtimeConcurrencyAndTriggerBehaviorRemainDbInconclusiveOnThisHost: true,
  rowClaimedMigrationsAreRealButNotTheIntegrationTipEnforcementSurface: laterFiles.every((file) => laterTexts[file].includes('create or replace function validate_approval_event') || file.includes('0189') || file.includes('0190') || file.includes('0211')),
  artifactInventoryDefectDoesNotNegateNamedAdoptionExistence: ancillaryCount >= 1 && settlementCount >= 2 && datatruckCount === 3,
  rowIsMoreAccurateThanArtifactOnDatatruckLifecycleBecauseItNamesApprovedStage: hasAll(row, ['Datatruck import submitted/reviewed/approved lifecycle'])
});

const groups = {
  traceabilityConsistency,
  migration0144Primitive,
  exactStageLineageMigrations,
  serialization0152,
  recordApprovalHelperSemantics,
  adoptionInventory,
  laterPrimitiveDependencies,
  testInventoryTruthfulness,
  broaderDomainAbsence,
  precisionBoundary
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'shared-approval-event-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    ancillaryCount,
    settlementCount,
    datatruckCount,
    productionAdoptionFiles,
    legalDisputeAuditProductionHits,
    legalDisputeTestHits,
    post0152ApprovalValidationLayers: laterFiles
  },
  rowHash: {
    sha256: sha256(Buffer.from(row, 'utf8')),
    bytes: Buffer.byteLength(row, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-shared-approval-event-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
