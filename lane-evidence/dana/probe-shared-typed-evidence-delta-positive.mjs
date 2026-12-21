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
const row = phase11.split(/\r?\n/).find((line) => line.startsWith('| Shared typed evidence primitive |')) ?? '';
const rowFields = row ? row.split('|').slice(1, -1).map((part) => part.trim()) : [];
const writerArtifact = text('lane-evidence/technical-writer/shared-typed-evidence-control-repair-2026-12-18.md');
const traceabilityConsistency = finish({
  rowPresentAtClaimedLengthAndHash: Buffer.byteLength(row, 'utf8') === 1861 && sha256(Buffer.from(row, 'utf8')) === 'cbd1aaa1ee96a25d6d5797c10bae0f719dcdf4b8a2502298f381fa0878700b7b',
  rowHasFourMatrixCellsAndSingleOccurrence: rowFields.length === 4 && (phase11.match(/^\| Shared typed evidence primitive \|/gm) ?? []).length === 1,
  supportingRowHasNoCsvCounterpart: !phase12.includes('Shared typed evidence primitive'),
  writerArtifactStatesSupportingRowsHaveNoCsvCounterpart: hasAll(writerArtifact, ['Supporting rows have no `P11-*` CSV counterpart, so the CSV is untouched']),
  broaderAdoptionGapPreservedInRow: hasAll(rowFields[2] ?? '', ['No committed test demonstrates adoption of the primitive across the broader legal workflow, dispute, or audit domains']) && hasAll(rowFields[3] ?? '', ['broader legal/domain adoption remains incomplete'])
});

const m0144 = text('db/migrations/0144_evidence_approval_primitives.sql');
const migration0144Primitive = finish({
  evidenceTableAndTypedEnumPresent: hasAll(m0144, ['create table if not exists evidence_references', 'evidence_type text not null check', 'delivery_document', 'contractor_consent', 'bank_reconciliation']),
  dualHashFormatChecksPresent: hasAll(m0144, ["evidence_hash text not null check (evidence_hash ~ '^[0-9a-f]{64}$')", "evidence_payload_hash text not null check (evidence_payload_hash ~ '^[0-9a-f]{64}$')"]),
  revisionScopedUniqueConstraintPresent: hasAll(m0144, ['unique (organization_id, evidence_type, source_system, external_reference, revision_identifier)']),
  idempotencyPartialUniqueIndexPresentButNotNamedInRow: hasAll(m0144, ['create unique index if not exists evidence_references_idempotency_key_idx', 'on evidence_references(organization_id,evidence_type,idempotency_key)', 'where idempotency_key is not null']),
  appendOnlyTriggerPresent: hasAll(m0144, ['create trigger evidence_references_append_only', 'before update or delete on evidence_references', 'execute function prevent_update_delete()']),
  validationTriggerBaseRulesPresent: hasAll(m0144, ['typed evidence requires an explicit purpose', 'typed evidence submitter must be an active organization member', 'typed evidence document must belong to the same organization', 'typed evidence hash does not match the referenced document', 'quarantined or suspicious documents cannot satisfy typed evidence', 'typed evidence document contractor lineage mismatch']),
  tenantAndContractorRlsBasePoliciesPresent: hasAll(m0144, ['alter table evidence_references enable row level security', 'alter table evidence_references force row level security', 'evidence_references_contractor_write_boundary', 'evidence_references_contractor_read_boundary'])
});

const m0145 = text('db/migrations/0145_evidence_approval_source_requirements.sql');
const m0147 = text('db/migrations/0147_controlled_actor_context_binding.sql');
const m0148 = text('db/migrations/0148_controlled_actor_function_resolution.sql');
const m0151 = text('db/migrations/0151_contractor_evidence_submitter_validation.sql');
const m0152 = text('db/migrations/0152_evidence_rls_approval_chain_serialization.sql');
const m0153 = text('db/migrations/0153_internal_act_evidence_validation.sql');
const m0154 = text('db/migrations/0154_contractor_evidence_context_validation.sql');
const claimedHardeningLayers = finish({
  migration0145RequiresIdempotencyOrSource: hasAll(m0145, ['evidence_references_idempotency_or_source', 'idempotency_key is not null or nullif']),
  migration0147BindsControlledActorContext: hasAll(m0147, ['validate_controlled_actor_identity', 'controlled evidence actor must match the authenticated user context', 'evidence_references_actor_identity']),
  migration0148ResolvesActorHelperThroughPublicSchema: hasAll(m0148, ['public.app_current_user_id()', 'set search_path = pg_catalog']),
  migration0151AllowsBoundActiveContractorSubmitterAndTightensScan: hasAll(m0151, ['active organization member or bound active contractor user', "document_row.malware_scan_status not in ('clean','not_required')", "current_setting('app.actor_type', true) in ('management','contractor')"]),
  migration0152ActorIsolationAndApprovalChainSerialization: hasAll(m0152, ['create policy evidence_references_actor_isolation', 'approval_events_single_root_idx', 'approval_events_prior_event_consumed_idx']),
  migration0153PermitsDocumentlessInternalAffirmativeActEvidence: hasAll(m0153, ["NEW.evidence_type not in ('contractor_consent','disclosure_acknowledgment','custody_acceptance','maintenance_authorization')", 'documentless artifact or external-event evidence requires an external source reference']),
  migration0154RequiresSameContractorAuthenticatedContext: hasAll(m0154, ["current_setting('app.actor_type', true) = 'contractor'", 'contractor evidence must be submitted by the authenticated user for the same contractor', 'contractor evidence submitter must be a bound active contractor user'])
});

const helper = text('lib/evidence/approval-primitives.ts');
const recordHelperSemantics = finish({
  helperValidatesKeyOrExternalSourceAndSha256: hasAll(helper, ['evidence idempotency key format is invalid', 'evidence requires an idempotency key or external source reference', 'typed evidence SHA-256 evidence is invalid']),
  canonicalPayloadHashCoversTypedMetadata: hasAll(helper, ['function evidencePayload', 'sha256Canonical(payload)', 'evidenceType', 'subjectContentHash', 'relatedEvidenceReferenceId']),
  insertUsesOnConflictDoNothing: hasAll(helper, ['insert into evidence_references', 'on conflict do nothing', 'returning id']),
  createdRowsWriteEvidenceCreatedAudit: hasAll(helper, ["action: 'evidence.reference_created'", 'afterHash: payloadHash']),
  exactRetryAndChangedPayloadConflictDistinguished: hasAll(helper, ['existing.evidence_payload_hash === payloadHash', "action: exact ? 'evidence.reference_duplicate_retry' : 'evidence.reference_idempotency_conflict'"]),
  duplicateLookupUsesIdempotencyThenExternalRevisionIdentity: hasAll(helper, ['where organization_id=$1 and evidence_type=$2 and idempotency_key=$3', 'where organization_id=$1 and evidence_type=$2 and source_system=$3 and external_reference=$4 and revision_identifier=$5'])
});

const ancillary = text('lib/actions/ancillary.ts');
const settlements = text('lib/actions/settlements.ts');
const datatruck = text('lib/integrations/datatruck-import.ts');
const ancillaryCount = count(ancillary, 'recordEvidenceReference(db');
const settlementCount = count(settlements, 'recordEvidenceReference(db');
const datatruckCount = count(datatruck, 'recordEvidenceReference(db');
const adoptionInventory = finish({
  ancillaryHasThreeConcreteAdoptionCallSites: ancillaryCount === 3 && hasAll(ancillary, ["evidenceType: 'contractor_consent'", "evidenceType: 'external_reconciliation'"]),
  settlementHasCorrectionEvidenceAdoptionCallSite: settlementCount === 1 && hasAll(settlements, ["evidenceType: 'bank_reconciliation'", "sourceSystem: 'management_correction_review'"]),
  datatruckImportHasProductionAdoptionCallSiteOutsideRowInventory: datatruckCount === 1 && hasAll(datatruck, ["evidenceType: 'delivery_document'", "sourceSystem: 'datatruck_csv'"]),
  writerArtifactFalselyClaimsOnlyAncillaryAndSettlementAdoption: hasAll(writerArtifact, ['recordEvidenceReference` call sites exist only in `lib/actions/ancillary.ts`', 'and `lib/actions/settlements.ts`']),
  rowDoesNotMentionDatatruckIntegrationAdoption: !row.includes('datatruck') && !row.includes('integration')
});

const m0167 = text('db/migrations/0167_evidence_subject_content_hash.sql');
const m0185 = text('db/migrations/0185_external_reconciliation_verification.sql');
const laterPrimitiveDependencies = finish({
  migration0167AddsSubjectContentHashUsedByClaimedAncillaryAdoption: hasAll(m0167, ['add column if not exists subject_content_hash text', 'subject_content_hash is null or subject_content_hash', 'binds the evidence to the exact disclosed terms it proves']) && hasAll(ancillary, ['subjectContentHash']),
  migration0185AddsExternalReconciliationTypeAndRelatedSubject: hasAll(m0185, ["'external_reconciliation','other'", 'add column if not exists related_evidence_reference_id uuid', 'external reconciliation evidence must reference the exact evidence subject']),
  claimedCustodialReconciliationAdoptionDependsOn0185NotCitedInRow: hasAll(ancillary, ["evidenceType: 'external_reconciliation'", 'relatedEvidenceReferenceId']) && !row.includes('0185'),
  claimedExactTermsEvidenceBindingDependsOn0167NotCitedInRow: hasAll(ancillary, ['subjectContentHash']) && !row.includes('0167'),
  rowHardeningListStopsAt0154DespiteLaterPrimitiveSchemaLayers: row.includes('0153`/`0154') && !row.includes('0167') && !row.includes('0185')
});

const validationWordingPrecision = finish({
  rowStatesActiveOrganizationMemberSubmitterAsRequirement: hasAll(row, ['an active organization-member submitter']),
  current0154ValidationAllowsBoundContractorUserAlternative: hasAll(m0154, ['active organization member or bound active contractor user']),
  current0154ContractorPathDoesNotRequireOrganizationMembership: hasAll(m0154, ["current_setting('app.actor_type', true) = 'contractor'", 'contractor evidence submitter must be a bound active contractor user']),
  currentScanRuleIsStrictlyCleanOrNotRequiredNotOnlySuspiciousInfected: hasAll(m0154, ["document_row.malware_scan_status not in ('clean','not_required')", 'unscanned, suspicious, infected, or failed-scan documents cannot satisfy typed evidence'])
});

const evidenceTest = text('tests/unit/evidence-approval-primitives.test.ts');
const testInventoryTruthfulness = finish({
  exactRetryAndChangedInputCoveragePresent: hasAll(evidenceTest, ['creates document-backed typed evidence and returns the original outcome for exact retry', 'rejects changed input for a reused evidence key without a second row', 'evidence.reference_duplicate_retry']),
  databaseNegativeCoveragePresent: hasAll(evidenceTest, ['enforces document hash, scan state, typed metadata, and append-only evidence at the database layer', 'typed evidence hash does not match', 'cannot satisfy typed evidence', 'contractor evidence type requires contractor lineage', 'tax evidence type requires a filing period']),
  approvalLifecycleCorrectionLineageCoveragePresent: hasAll(evidenceTest, ['enforces approval lifecycle ordering, actor independence, high-impact evidence, correction lineage, and idempotent retry', 'corrected with exact lineage', 'high-impact approval requires typed evidence']),
  contractorBindingIsolationAndActorAttributionCoveragePresent: hasAll(evidenceTest, ['accepts contractor-authored evidence only from the bound active contractor user context', 'isolates contractor evidence reads and writes across contractors', 'binds management evidence and approval attribution to the authenticated database actor context']),
  externalReconciliationPrimitiveTestItselfDependsOn0185Type: hasAll(evidenceTest, ["evidenceType: 'external_reconciliation'", 'relatedEvidenceReferenceId'])
});

const legalDisputeAuditHits = files.filter((file) => /(^|\/)(legal|dispute|audit)[^/]*\.(ts|tsx)$/.test(file) || /\/(legal|dispute|audit)[^/]*\.(ts|tsx)$/.test(file)).filter((file) => {
  try { return text(file).includes('recordEvidenceReference(db'); } catch { return false; }
});
const broaderDomainAbsence = finish({
  noProductionRecordEvidenceAdoptionInLegalDisputeAuditNamedSurfaces: legalDisputeAuditHits.length === 0,
  ancillarySettlementDatatruckAreOnlyLibProductionAdoptionFiles: files.filter((file) => file.startsWith('lib/') && file !== 'lib/evidence/approval-primitives.ts').filter((file) => text(file).includes('recordEvidenceReference(db')).sort().join(',') === 'lib/actions/ancillary.ts,lib/actions/settlements.ts,lib/integrations/datatruck-import.ts',
  noCommittedTestFilenameInLegalDisputeAuditDomainDirectlyInvokesHelper: files.filter((file) => file.startsWith('tests/') && /legal|dispute|audit/.test(file)).filter((file) => text(file).includes('recordEvidenceReference')).length === 0
});

const groups = {
  traceabilityConsistency,
  migration0144Primitive,
  claimedHardeningLayers,
  recordHelperSemantics,
  adoptionInventory,
  laterPrimitiveDependencies,
  validationWordingPrecision,
  testInventoryTruthfulness,
  broaderDomainAbsence
};
const groupList = Object.entries(groups).map(([name, group]) => ({ name, pass: group.pass, controls: Object.keys(group).filter((key) => key !== 'pass').length }));
const controls = Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass').map(([name, value]) => ({ name, value })));
const failedControls = controls.filter((control) => control.value === false).map((control) => control.name);
const result = {
  generatedAt: new Date().toISOString(),
  probe: 'shared-typed-evidence-delta-positive',
  overallPass: groupList.every((group) => group.pass),
  groups: groupList,
  controlCounts: { total: controls.length, passed: controls.length - failedControls.length, failed: failedControls.length },
  failedControls,
  inventories: {
    ancillaryCount,
    settlementCount,
    datatruckCount,
    legalDisputeAuditHits
  },
  rowHash: {
    sha256: sha256(Buffer.from(row, 'utf8')),
    bytes: Buffer.byteLength(row, 'utf8')
  }
};
fs.writeFileSync('lane-evidence/dana/probe-shared-typed-evidence-delta-positive-output.json', JSON.stringify({ result, details: groups }, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (!result.overallPass) process.exitCode = 1;
