'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { PoolClient } from 'pg';
import { requireContractorContext, requireManagementContext, requirePermission } from '@/lib/auth/guard';
import { auditLog } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { requireWritableContractorStatus } from '@/lib/contractor-write-gate';
import { createFinancingElectionArtifact, createRelatedPartyMatrixArtifact, financingElectionArtifactPurpose, loadFinancingElectionArtifact, loadRelatedPartyMatrixArtifact, relatedPartyMatrixArtifactPurpose } from '@/lib/contracts/canonical-artifact-store';
import { FINANCING_STRUCTURE_OPTIONS, type ContractorFinancingElectionArtifactContent, type FinancingStructureOption, type RelatedPartyMatrixArtifactContent, type RelatedPartyMatrixRow } from '@/lib/contracts/canonical-artifacts';

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}
function affirmative(formData: FormData, key: string) {
  return ['on','true','yes','1'].includes(String(formData.get(key) ?? '').toLowerCase());
}
function validRequestKey(value: string) {
  return /^[A-Za-z0-9_-]{16,128}$/.test(value);
}
function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
function portalError(code: string): never {
  redirect(`/portal/agreements?financing_election_error=${encodeURIComponent(code)}`);
}
function prepareError(contractInstanceId: string, code: string): never {
  redirect(`/lease-agreements/${contractInstanceId}/prepare?error=${encodeURIComponent(code)}`);
}

function isNextRedirect(error: unknown) {
  return typeof error === 'object' && error !== null && 'digest' in error && String((error as { digest?: unknown }).digest).startsWith('NEXT_REDIRECT');
}

async function latestArtifactVersion(db: Pick<PoolClient,'query'>, organizationId: string, contractInstanceId: string, contractorId: string, purpose: string, equipmentUnitId?: string) {
  const result = await db.query<{ id: string; document_object_id: string }>(
    `select id,document_object_id from evidence_references where organization_id=$1 and contract_instance_id=$2 and contractor_id=$3 and purpose=$4 ${equipmentUnitId ? 'and equipment_unit_id=$5' : ''} order by created_at desc,id desc limit 1`,
    equipmentUnitId ? [organizationId,contractInstanceId,contractorId,purpose,equipmentUnitId] : [organizationId,contractInstanceId,contractorId,purpose]
  );
  return result.rows[0] ?? null;
}

export async function electContractorFinancingStructureAction(formData: FormData) {
  const context = await requireContractorContext('legal.workflow.read_self');
  const contractInstanceId = text(formData, 'contractInstanceId');
  const tractorEquipmentUnitId = text(formData, 'tractorEquipmentUnitId');
  const electionRequestKey = text(formData, 'electionRequestKey');
  const selectedStructure = text(formData, 'selectedStructure') as FinancingStructureOption;
  const providerLegalName = text(formData, 'providerLegalName');
  const providerAddress = text(formData, 'providerAddress');
  const providerEmail = text(formData, 'providerEmail');
  const typedLegalName = text(formData, 'typedLegalName');
  if (!context.organizationId || !context.contractorId) portalError('contractor-context-required');
  if (!isUuid(contractInstanceId) || !isUuid(tractorEquipmentUnitId)) portalError('invalid-contract-or-equipment');
  if (!validRequestKey(electionRequestKey)) portalError('invalid-election-request-key');
  if (!FINANCING_STRUCTURE_OPTIONS.includes(selectedStructure)) portalError('exactly-one-financing-structure-required');
  if (!providerLegalName || !providerAddress || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(providerEmail)) portalError('selected-provider-identity-required');
  if (!affirmative(formData, 'affirmativeElection') || !affirmative(formData, 'programParticipationIndependenceAcknowledged') || !affirmative(formData, 'paymentContinuationAcknowledged')) portalError('all-affirmations-required');

  let artifactId = '';
  let artifactHash = '';
  try {
    await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
      await requireWritableContractorStatus(db, context.organizationId!, context.contractorId!, '/portal/agreements?error=contractor-not-active');
      const contract = await db.query<{ id: string; legal_name: string }>(
        `select ci.id,c.legal_name from contract_instances ci join contractors c on c.id=ci.contractor_id and c.organization_id=ci.organization_id
          where ci.organization_id=$1 and ci.id=$2 and ci.contractor_id=$3 and ci.synthetic=true and ci.status='draft'`,
        [context.organizationId, contractInstanceId, context.contractorId]
      );
      const contractRow = contract.rows[0];
      if (!contractRow) portalError('draft-contract-not-found');
      if (contractRow.legal_name.trim().toLowerCase() !== typedLegalName.toLowerCase()) portalError('typed-legal-name-mismatch');
      const equipment = await db.query<{ id: string }>(
        `select id from equipment_units where organization_id=$1 and id=$2 and unit_type='tractor' and synthetic=true`,
        [context.organizationId, tractorEquipmentUnitId]
      );
      if (!equipment.rows[0]) portalError('tractor-not-found');
      if (selectedStructure === 'equipment_group_llc_in_house_financing' && providerLegalName !== 'Equipment Group LLC') portalError('equipment-group-legal-name-required');
      if (selectedStructure === 'contractor_owned_equipment' && providerLegalName !== contractRow.legal_name) portalError('contractor-owner-legal-name-mismatch');
      const prior = await latestArtifactVersion(db, context.organizationId!, contractInstanceId, context.contractorId!, financingElectionArtifactPurpose, tractorEquipmentUnitId);
      let artifactSequence = 1;
      let supersedesArtifactId: string | null = null;
      if (prior) {
        const priorArtifact = await loadFinancingElectionArtifact(db, { organizationId: context.organizationId!, artifactId: prior.id, contractInstanceId, contractorId: context.contractorId!, tractorEquipmentUnitId });
        artifactSequence = priorArtifact.artifactSequence + 1;
        supersedesArtifactId = priorArtifact.artifactId;
      }
      const content: ContractorFinancingElectionArtifactContent = {
        artifactType: 'contractor_financing_election',
        artifactVersion: 'contractor-financing-election-v1',
        artifactSequence,
        supersedesArtifactId,
        contractInstanceId,
        contractorId: context.contractorId!,
        tractorEquipmentUnitId,
        electionRequestKey,
        electedAt: new Date().toISOString(),
        selectedStructure,
        selectedProvider: { legalName: providerLegalName, address: providerAddress, email: providerEmail },
        unselectedStructures: FINANCING_STRUCTURE_OPTIONS.filter((option) => option !== selectedStructure),
        contractorAffirmation: { affirmativeElection: true, typedLegalName, electionStatementVersion: 'tp-lp-040-exactly-one-election-v1' },
        programParticipationIndependenceAcknowledged: true,
        paymentContinuationAcknowledged: true
      };
      const stored = await createFinancingElectionArtifact(db, { organizationId: context.organizationId!, submittedBy: context.session.userId, content });
      artifactId = stored.artifactId;
      artifactHash = stored.canonicalJsonSha256;
      await auditLog({ organizationId: context.organizationId!, contractorId: context.contractorId!, actorUserId: context.session.userId, actorType: 'contractor', action: 'contract.financing_election_artifact_recorded', entityType: 'evidence_reference', entityId: stored.artifactId, afterHash: stored.canonicalJsonSha256, afterReference: { contractInstanceId, tractorEquipmentUnitId, selectedStructure, artifactSequence, duplicate: stored.duplicate, synthetic: true } }, db);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (isNextRedirect(error)) throw error;
    portalError(message.includes('request key conflict') ? 'duplicate-election-key-conflict' : 'financing-election-artifact-invalid');
  }
  revalidatePath('/portal/agreements');
  redirect(`/portal/agreements?financing_election=recorded&artifact=${encodeURIComponent(artifactId)}&hash=${encodeURIComponent(artifactHash.slice(0, 16))}`);
}

function parseMatrixRows(raw: string): RelatedPartyMatrixRow[] {
  return raw.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [entityOrPersonLegalName = '', roleInTransaction = '', ownershipInterestFacts = '', managementControlFacts = '', financingSupportFacts = '', guaranteeFacts = '', familyProxyNomineeFacts = '', decisionIndependenceFacts = '', evidenceSource = '', evidenceDate = '', evidenceDocumentReference = ''] = line.split('|').map((part) => part.trim());
    return { entityOrPersonLegalName, roleInTransaction, ownershipInterestFacts, managementControlFacts, financingSupportFacts, guaranteeFacts, familyProxyNomineeFacts, decisionIndependenceFacts, evidenceSource, evidenceDate, evidenceDocumentReference };
  });
}


export async function createRelatedPartyMatrixArtifactAction(formData: FormData) {
  const context = await requireManagementContext('contracts.draft');
  const contractInstanceId = text(formData, 'contractInstanceId');
  const requestKey = text(formData, 'matrixRequestKey');
  if (!isUuid(contractInstanceId)) redirect('/lease-agreements?error=missing');
  if (!validRequestKey(requestKey)) prepareError(contractInstanceId, 'invalid matrix request key');
  const rows = parseMatrixRows(text(formData, 'matrixRows'));
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      const contract = await db.query<{ contractor_id: string }>(
        `select contractor_id from contract_instances where organization_id=$1 and id=$2 and synthetic=true and status='draft'`,
        [context.organizationId, contractInstanceId]
      );
      const contractRow = contract.rows[0];
      if (!contractRow) prepareError(contractInstanceId, 'draft contract not found for matrix artifact');
      const prior = await latestArtifactVersion(db, context.organizationId, contractInstanceId, contractRow.contractor_id, relatedPartyMatrixArtifactPurpose);
      let artifactSequence = 1;
      let supersedesArtifactId: string | null = null;
      if (prior) {
        const priorArtifact = await loadRelatedPartyMatrixArtifact(db, { organizationId: context.organizationId, artifactId: prior.id, contractInstanceId, contractorId: contractRow.contractor_id });
        artifactSequence = priorArtifact.artifactSequence + 1;
        supersedesArtifactId = priorArtifact.artifactId;
      }
      const content: RelatedPartyMatrixArtifactContent = {
        artifactType: 'related_party_matrix',
        artifactVersion: 'related-party-matrix-v1',
        artifactSequence,
        supersedesArtifactId,
        contractInstanceId,
        contractorId: contractRow.contractor_id,
        matrixRows: rows,
        counselReviewStatus: 'pending_counsel_review',
        executionBlockingWhenIncomplete: true
      };
      const stored = await createRelatedPartyMatrixArtifact(db, { organizationId: context.organizationId, submittedBy: context.session.userId, requestKey, content });
      await auditLog({ organizationId: context.organizationId, contractorId: contractRow.contractor_id, actorUserId: context.session.userId, actorType: 'management', action: 'contract.related_party_matrix_artifact_recorded', entityType: 'evidence_reference', entityId: stored.artifactId, afterHash: stored.canonicalJsonSha256, afterReference: { contractInstanceId, artifactSequence, rowCount: rows.length, duplicate: stored.duplicate, synthetic: true } }, db);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (isNextRedirect(error)) throw error;
    prepareError(contractInstanceId, message.slice(0, 300));
  }
  revalidatePath(`/lease-agreements/${contractInstanceId}/prepare`);
  redirect(`/lease-agreements/${contractInstanceId}/prepare?matrix=recorded`);
}

export async function reviewRelatedPartyMatrixArtifactAction(formData: FormData) {
  const context = await requirePermission('contracts.counsel_approve');
  const contractInstanceId = text(formData, 'contractInstanceId');
  const decision = text(formData, 'counselDecision');
  if (!isUuid(contractInstanceId)) redirect('/lease-agreements?error=missing');
  if (!['approved_with_controls','rejected'].includes(decision)) prepareError(contractInstanceId, 'invalid counsel decision');
  if (!affirmative(formData, 'counselReviewAttestation')) prepareError(contractInstanceId, 'counsel review attestation required');
  const reviewNote = text(formData, 'counselReviewNote').slice(0, 1000);
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
      const contract = await db.query<{ contractor_id: string }>(
        `select contractor_id from contract_instances where organization_id=$1 and id=$2 and synthetic=true and status='draft'`,
        [context.organizationId, contractInstanceId]
      );
      const contractRow = contract.rows[0];
      if (!contractRow) prepareError(contractInstanceId, 'draft contract not found for matrix counsel review');
      const prior = await latestArtifactVersion(db, context.organizationId, contractInstanceId, contractRow.contractor_id, relatedPartyMatrixArtifactPurpose);
      if (!prior) prepareError(contractInstanceId, 'matrix artifact required before counsel review');
      const priorArtifact = await loadRelatedPartyMatrixArtifact(db, { organizationId: context.organizationId, artifactId: prior.id, contractInstanceId, contractorId: contractRow.contractor_id });
      if (priorArtifact.counselReviewStatus !== 'pending_counsel_review') prepareError(contractInstanceId, `matrix already reviewed (${priorArtifact.counselReviewStatus}); record a corrected matrix version before further review`);
      const content: RelatedPartyMatrixArtifactContent = {
        ...priorArtifact,
        artifactSequence: priorArtifact.artifactSequence + 1,
        supersedesArtifactId: priorArtifact.artifactId,
        counselReviewStatus: decision as RelatedPartyMatrixArtifactContent['counselReviewStatus'],
        executionBlockingWhenIncomplete: true
      };
      delete (content as Partial<RelatedPartyMatrixArtifactContent> & { artifactId?: string; documentObjectId?: string; canonicalJsonSha256?: string }).artifactId;
      delete (content as Partial<RelatedPartyMatrixArtifactContent> & { documentObjectId?: string }).documentObjectId;
      delete (content as Partial<RelatedPartyMatrixArtifactContent> & { canonicalJsonSha256?: string }).canonicalJsonSha256;
      const requestKey = `matrix-counsel-${priorArtifact.artifactId}-v${content.artifactSequence}`;
      const stored = await createRelatedPartyMatrixArtifact(db, { organizationId: context.organizationId, submittedBy: context.session.userId, requestKey, content });
      await auditLog({
        organizationId: context.organizationId,
        contractorId: contractRow.contractor_id,
        actorUserId: context.session.userId,
        actorType: 'management',
        action: `contract.related_party_matrix_counsel_${decision}`,
        entityType: 'evidence_reference',
        entityId: stored.artifactId,
        afterHash: stored.canonicalJsonSha256,
        afterReference: { contractInstanceId, priorArtifactId: priorArtifact.artifactId, artifactSequence: content.artifactSequence, counselReviewStatus: decision, reviewNote, syntheticCounselWorkflow: true }
      }, db);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (isNextRedirect(error)) throw error;
    prepareError(contractInstanceId, message.slice(0, 300));
  }
  revalidatePath(`/lease-agreements/${contractInstanceId}/prepare`);
  redirect(`/lease-agreements/${contractInstanceId}/prepare?matrix=counsel-reviewed`);
}
