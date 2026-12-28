'use server';

// H0-R1/H0-R2 capture surfaces.
//
// recordFinancingElectionAction is the contractor-facing affirmative election surface: the
// artifact exists only through affirmative contractor action carrying actor/session evidence,
// a typed affirmation, timestamp, exact template version, canonical content hash, and an
// evidence reference — equivalent in strength to the ancillary consent controls. No default
// is pre-selected; corrections before signing use supersession lineage.
//
// authorMatrixArtifactAction is the management/counsel matrix-authoring surface: rows carry
// verified facts only, with evidence source/date/reference and per-row counsel review status.
// Unknown facts are representable but execution-blocking.

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireContractorContext, requirePermission } from '@/lib/auth/guard';
import { getSessionTokenHash } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { requiredString, optionalString } from '@/lib/form-data-validation';
import { isUuidString } from '@/lib/validation-guards';
import { recordEvidenceReference } from '@/lib/evidence/approval-primitives';
import { persistFinancingElection } from '@/lib/contracts/election-persistence';
import { persistMatrixArtifact } from '@/lib/contracts/matrix-persistence';
import { FINANCING_ELECTION_TEMPLATE_VERSION, financingElectionCanonicalHash, type FinancingElectionContent, type FinancingStructure } from '@/lib/contracts/financing-election';
import type { MatrixRow } from '@/lib/contracts/related-party-matrix';

const STRUCTURES: FinancingStructure[] = ['contractor_owned', 'independent_third_party_financing', 'equipment_group_in_house'];
const IDEMPOTENCY_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

export async function recordFinancingElectionAction(formData: FormData) {
  const context = await requireContractorContext();
  if (!context.organizationId || !context.contractorId) redirect('/portal/agreements?election_error=contractor-context-required');
  const contractInstanceId = requiredString(formData, 'contractInstanceId');
  if (!isUuidString(contractInstanceId)) redirect('/portal/agreements?election_error=contract-not-found');
  const structure = requiredString(formData, 'structure') as FinancingStructure;
  if (!STRUCTURES.includes(structure)) redirect('/portal/agreements?election_error=exactly-one-structure-required');
  const affirmationText = requiredString(formData, 'affirmationText');
  if (affirmationText.trim().length < 8) redirect('/portal/agreements?election_error=affirmation-text-required');
  if (formData.get('affirmativeElection') !== 'on') redirect('/portal/agreements?election_error=affirmative-election-required');
  const idempotencyKey = optionalString(formData, 'idempotencyKey') ?? `financing-election-${contractInstanceId}-${Date.now()}`;
  if (!IDEMPOTENCY_PATTERN.test(idempotencyKey)) redirect('/portal/agreements?election_error=idempotency-key-invalid');
  const providerLegalName = optionalString(formData, 'providerLegalName');
  const providerAddress = optionalString(formData, 'providerAddress');
  const providerEmail = optionalString(formData, 'providerEmail');
  if (structure !== 'contractor_owned' && (!providerLegalName || !providerAddress)) redirect('/portal/agreements?election_error=provider-identity-required');
  const supersedesIdRaw = optionalString(formData, 'supersedesId');
  if (supersedesIdRaw && !isUuidString(supersedesIdRaw)) redirect('/portal/agreements?election_error=superseded-artifact-not-found');
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');

  let savedId: string | null = null;
  try {
    await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId, userId: context.session.userId }, async (db) => {
      // the contract instance must belong to this contractor in this organization
      const contract = await db.query<{ id: string; contractor_id: string }>(
        `select id,contractor_id from contract_instances where organization_id=$1 and id=$2`,
        [context.organizationId, contractInstanceId]
      );
      if (!contract.rows[0] || contract.rows[0].contractor_id !== context.contractorId) redirect('/portal/agreements?election_error=contract-not-found');
      // equipment identity mirrors the latest transaction input where present
      const inputRow = await db.query<{ tractor_equipment_unit_id: string | null; trailer_equipment_unit_id: string | null }>(
        `select tractor_equipment_unit_id,trailer_equipment_unit_id from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2 order by created_at desc limit 1`,
        [context.organizationId, contractInstanceId]
      );
      const content: FinancingElectionContent = {
        artifactType: 'tp_lp_040_financing_election',
        artifactTemplateVersion: FINANCING_ELECTION_TEMPLATE_VERSION,
        contractInstanceId,
        contractorId: context.contractorId!,
        tractorEquipmentUnitId: inputRow.rows[0]?.tractor_equipment_unit_id ?? null,
        trailerEquipmentUnitId: inputRow.rows[0]?.trailer_equipment_unit_id ?? null,
        structure,
        providerLegalName: structure === 'contractor_owned' ? null : providerLegalName,
        providerAddress: structure === 'contractor_owned' ? null : providerAddress,
        providerEmail: structure === 'contractor_owned' ? null : providerEmail,
        affirmationText,
        affirmedAt: new Date().toISOString(),
        evidenceReference: idempotencyKey
      };
      const contentHash = financingElectionCanonicalHash(content);
      const evidence = await recordEvidenceReference(db, {
        organizationId: context.organizationId,
        evidenceType: 'contractor_consent',
        documentObjectId: null,
        evidenceHash: contentHash,
        subjectContentHash: contentHash,
        purpose: `Affirmative contractor financing election (${structure}) for contract instance ${contractInstanceId}, canonical artifact hash ${contentHash}`,
        contractorId: context.contractorId,
        contractInstanceId,
        sourceSystem: 'contractor_portal',
        idempotencyKey,
        submittedBy: context.session.userId,
        actorType: 'contractor'
      });
      if (evidence.status === 'conflict') redirect('/portal/agreements?election_error=duplicate-election-key-conflict');
      if (evidence.status === 'duplicate') {
        const existing = await db.query<{ id: string }>(
          `select id from contractor_financing_election_artifacts where organization_id=$1 and contract_instance_id=$2 and contractor_id=$3 and evidence_reference=$4 order by created_at desc limit 1`,
          [context.organizationId, contractInstanceId, context.contractorId, idempotencyKey]
        );
        if (existing.rows[0]) {
          savedId = existing.rows[0].id;
          return;
        }
      }
      const saved = await persistFinancingElection(db, {
        organizationId: context.organizationId,
        content,
        actorUserId: context.session.userId,
        sessionTokenHash,
        ...(supersedesIdRaw === null || supersedesIdRaw === undefined ? {} : { supersedesId: supersedesIdRaw })
      });
      savedId = saved.id;
      await auditLog({ organizationId: context.organizationId, contractorId: context.contractorId, actorUserId: context.session.userId, actorType: 'contractor', action: 'contracts.financing_election_recorded', entityType: 'contractor_financing_election_artifact', entityId: saved.id, afterHash: contentHash, afterReference: { structure, supersedesId: supersedesIdRaw ?? null } }, db);
    });
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error);
    if (message.includes('independent third-party financing cannot name Equipment Group')) redirect('/portal/agreements?election_error=independent-cannot-name-equipment-group');
    if (message.includes('Equipment Group in-house financing must name Equipment Group')) redirect('/portal/agreements?election_error=in-house-must-name-equipment-group');
    if (message.includes('superseded election artifact not found')) redirect('/portal/agreements?election_error=superseded-artifact-not-found');
    throw error;
  }
  revalidatePath('/portal/agreements');
  redirect(`/portal/agreements?election=${encodeURIComponent(savedId ?? '')}`);
}

export async function authorMatrixArtifactAction(formData: FormData) {
  const context = await requirePermission('governance.manage');
  const contractInstanceId = requiredString(formData, 'contractInstanceId');
  if (!isUuidString(contractInstanceId)) redirect('/compliance?matrix_error=contract-not-found#related-party-controls');
  const rowsJson = requiredString(formData, 'rowsJson');
  let rows: MatrixRow[];
  try {
    rows = JSON.parse(rowsJson) as MatrixRow[];
    if (!Array.isArray(rows) || rows.length === 0) throw new Error('rows must be a non-empty array');
  } catch {
    redirect('/compliance?matrix_error=rows-json-invalid#related-party-controls');
  }
  let artifactId: string | null = null;
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const contract = await db.query<{ id: string }>(
        `select id from contract_instances where organization_id=$1 and id=$2`,
        [context.organizationId, contractInstanceId]
      );
      if (!contract.rows[0]) redirect('/compliance?matrix_error=contract-not-found#related-party-controls');
      const saved = await persistMatrixArtifact(db, {
        organizationId: context.organizationId,
        contractInstanceId,
        rows: rows!,
        createdBy: context.session.userId
      });
      artifactId = saved.id;
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contracts.related_party_matrix_authored', entityType: 'transaction_related_party_matrix_artifact', entityId: saved.id, afterHash: saved.contentSha256, afterReference: { version: saved.version, executionBlocking: saved.executionBlocking, counselReviewStatus: saved.counselReviewStatus } }, db);
    });
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error);
    if (message.includes('matrix row')) redirect(`/compliance?matrix_error=${encodeURIComponent(message.slice(0, 120))}#related-party-controls`);
    throw error;
  }
  revalidatePath('/compliance');
  redirect(`/compliance?matrix=authored&artifact=${artifactId}#related-party-controls`);
}
