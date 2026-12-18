import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import JSZip from 'jszip';
import type { ContractTransactionPayload } from './field-dictionary';
import { canonicalContentSha256, canonicalJson } from './canonical-json';
import { financingElectionContentFromArtifact, relatedPartyMatrixContentFromArtifact } from './canonical-artifacts';
import { loadActiveCanonicalTransactionArtifacts } from './canonical-artifact-store';
import { CONTRACT_FIELD_DICTIONARY, CONTRACT_FIELD_DICTIONARY_VERSION, validateContractTransactionPayload } from './field-dictionary';
import { INTERNAL_POLICY_OR_CHECKLIST_SLUGS, legalFactsFromContractPayload, selectApplicableContractDocuments } from './document-selection';
import { populateTemplateSections, renderGeneratedArtifacts, scanUnresolvedContractFields, sha256, transactionControlSection, validateCrossDocumentConsistency, DOCUMENT_FIELD_MAPPINGS } from './rendering';
import { safeFilename } from '@/lib/legal-document-access';
import { deriveLegalTransactionFacts } from '@/lib/legal-workflow/fact-derivation';
import { syncLegalWorkflowChecklistFromAuthoritativeFacts } from '@/lib/legal-workflow/persistence';
import { storeDocumentBytes } from '@/lib/storage';
import manifestJson from '@/legal-package/phase11-legal-document-manifest.json';
import type { LegalManifest } from '@/lib/legal-workflow/rules-engine';

const legalManifest = manifestJson as unknown as LegalManifest;

export function payloadHash(payload: ContractTransactionPayload) {
  return createHash('sha256').update(canonicalJson(payload)).digest('hex');
}

function canonicalArtifactManifestKeys(payload: ContractTransactionPayload) {
  const ancillaryElectionEvidenceHashes = payload.ancillaryElectionEvidence
    .map((evidence) => ({
      service_key: evidence.serviceKey,
      election_id: evidence.electionId,
      price_version_id: evidence.priceVersionId,
      price_version_number: evidence.priceVersionNumber,
      price_version_hash: evidence.priceVersionHash,
      terms_disclosure_hash: evidence.termsDisclosureHash,
      election_evidence_sha256: canonicalContentSha256(evidence)
    }))
    .sort((left, right) => left.service_key.localeCompare(right.service_key) || left.election_id.localeCompare(right.election_id));
  return {
    canon_payload_schema_version: CONTRACT_FIELD_DICTIONARY_VERSION,
    transaction_completion_facts_sha256: payload.transactionCompletionFacts.canonicalJsonSha256,
    ancillary_election_evidence_hashes: ancillaryElectionEvidenceHashes,
    financing_election_artifact_id: payload.financingElection.artifactId,
    financing_election_artifact_version: payload.financingElection.artifactVersion,
    financing_election_artifact_sha256: payload.financingElection.canonicalJsonSha256,
    related_party_matrix_artifact_id: payload.relatedPartyMatrix.artifactId,
    related_party_matrix_artifact_version: payload.relatedPartyMatrix.artifactVersion,
    related_party_matrix_artifact_sha256: payload.relatedPartyMatrix.canonicalJsonSha256
  };
}

type CanonicalEconomicsManifestKeys = {
  canonical_economics_sha256?: string | null;
  walkaway_terms_sha256?: string | null;
  purchase_schedule_source_sha256: string | null;
};

function canonicalEconomicsManifestKeys(payload: ContractTransactionPayload): CanonicalEconomicsManifestKeys {
  return payload.transactionType === 'accelerated_lease_purchase'
    ? { canonical_economics_sha256: payload.acceleratedOwnershipEconomics?.canonicalJsonSha256 ?? null, purchase_schedule_source_sha256: payload.acceleratedOwnershipEconomics?.canonicalJsonSha256 ?? null }
    : { walkaway_terms_sha256: payload.walkawayLeaseTerms?.canonicalJsonSha256 ?? null, purchase_schedule_source_sha256: null };
}

export function expectedCanonicalPackageManifestEvidence(payload: ContractTransactionPayload) {
  return {
    applicability_facts_sha256: payload.applicabilityFacts.canonicalJsonSha256,
    ...canonicalEconomicsManifestKeys(payload),
    ...canonicalArtifactManifestKeys(payload)
  };
}

export function verifyCanonicalPackageManifestEvidence(manifest: unknown, payload: ContractTransactionPayload, packageLabel: string) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) throw new Error(`${packageLabel} manifest is required before signing readiness`);
  const record = manifest as Record<string, unknown>;
  const expected = expectedCanonicalPackageManifestEvidence(payload);
  const lifecycleSupplemental = typeof record.base_transaction_applicability_facts_sha256 === 'string';
  const { applicability_facts_sha256: expectedApplicabilityHash, ...expectedCanonicalEvidence } = expected;
  const mismatches = Object.entries(expectedCanonicalEvidence).flatMap(([key, expectedValue]) => canonicalJson(record[key]) === canonicalJson(expectedValue) ? [] : [key]);
  if (lifecycleSupplemental) {
    if (record.base_transaction_applicability_facts_sha256 !== expectedApplicabilityHash) mismatches.push('base_transaction_applicability_facts_sha256');
    if (typeof record.applicability_facts_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(record.applicability_facts_sha256)) mismatches.push('lifecycle applicability_facts_sha256');
  } else if (record.applicability_facts_sha256 !== expectedApplicabilityHash) {
    mismatches.push('applicability_facts_sha256');
  }
  if (payload.transactionType === 'accelerated_lease_purchase') {
    if (typeof record.canonical_economics_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(record.canonical_economics_sha256)) mismatches.push('canonical_economics_sha256 required for accelerated package');
    if (Object.hasOwn(record, 'walkaway_terms_sha256')) mismatches.push('walkaway_terms_sha256 forbidden for accelerated package');
  }
  if (payload.transactionType === 'walkaway_lease') {
    if (typeof record.walkaway_terms_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(record.walkaway_terms_sha256)) mismatches.push('walkaway_terms_sha256 required for walk-away package');
    if (Object.hasOwn(record, 'canonical_economics_sha256')) mismatches.push('canonical_economics_sha256 forbidden for walk-away package');
  }
  if (mismatches.length) throw new Error(`${packageLabel} manifest canonical evidence does not match the locked payload/authoritative artifacts: ${mismatches.join(', ')}`);
}

export async function captureTemplateSnapshots(db: PoolClient, organizationId: string, contractInstanceId: string, userId: string) {
  const inserted = await db.query<{ count: string }>(
    `with inserted as (
       insert into contract_template_version_snapshots(organization_id,contract_instance_id,template_id,version_id,document_identifier,slug,title,version,html_sha256,docx_sha256,pdf_sha256,captured_by)
       select t.organization_id,$2,t.id,v.id,t.document_identifier,t.slug,t.title,v.version,v.html_sha256,v.docx_sha256,v.pdf_sha256,$3
         from legal_document_templates t
         join legal_document_versions v on v.id=t.current_version_id and v.organization_id=t.organization_id
        where t.organization_id=$1
       on conflict (organization_id,contract_instance_id,template_id) do nothing
       returning id
     ) select count(*)::text count from inserted`,
    [organizationId, contractInstanceId, userId]
  );
  return Number(inserted.rows[0]?.count ?? 0);
}

export async function loadPayloadForValidation(db: PoolClient, organizationId: string, contractInstanceId: string) {
  const result = await db.query<{ payload: ContractTransactionPayload; locked_at: Date | null; id: string }>(
    `select id,payload,locked_at from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2`,
    [organizationId, contractInstanceId]
  );
  return result.rows[0] ?? null;
}

export async function saveTransactionInput(db: PoolClient, input: {
  organizationId: string;
  contractInstanceId: string;
  contractorId: string;
  programOptionId: string;
  tractorEquipmentUnitId: string;
  trailerEquipmentUnitId: string;
  payload: ContractTransactionPayload;
  userId: string;
}) {
  const errors = validateContractTransactionPayload(input.payload);
  if (errors.length) throw new Error(`contract transaction validation failed: ${errors.join('; ')}`);
  const hash = payloadHash(input.payload);
  const result = await db.query<{ id: string }>(
    `insert into contract_transaction_inputs(
       organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id,
       field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,startup_deferral_weeks,residual_amount_cents,financing_provider_type,related_party_relationship_summary,financing_charge_cents,nominal_annual_financing_rate_percent,payment_continuation_independent_of_carrier,created_by
     ) values($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
     on conflict (organization_id,contract_instance_id) do update set
       contractor_id=excluded.contractor_id,
       program_option_id=excluded.program_option_id,
       tractor_equipment_unit_id=excluded.tractor_equipment_unit_id,
       trailer_equipment_unit_id=excluded.trailer_equipment_unit_id,
       field_dictionary_version=excluded.field_dictionary_version,
       payload=excluded.payload,
       payload_hash=excluded.payload_hash,
       purchase_price_cents=excluded.purchase_price_cents,
       down_payment_cents=excluded.down_payment_cents,
       weekly_payment_cents=excluded.weekly_payment_cents,
       payment_term_months=excluded.payment_term_months,
       startup_deferral_weeks=excluded.startup_deferral_weeks,
       residual_amount_cents=excluded.residual_amount_cents,
       financing_provider_type=excluded.financing_provider_type,
       related_party_relationship_summary=excluded.related_party_relationship_summary,
       financing_charge_cents=excluded.financing_charge_cents,
       nominal_annual_financing_rate_percent=excluded.nominal_annual_financing_rate_percent,
       payment_continuation_independent_of_carrier=excluded.payment_continuation_independent_of_carrier,
       updated_at=now()
     where contract_transaction_inputs.locked_at is null
     returning id`,
    [input.organizationId,input.contractInstanceId,input.contractorId,input.programOptionId,input.tractorEquipmentUnitId,input.trailerEquipmentUnitId,CONTRACT_FIELD_DICTIONARY_VERSION,JSON.stringify(input.payload),hash,input.payload.purchasePriceCents ?? null,input.payload.downPaymentCents ?? null,input.payload.weeklyPaymentCents ?? null,input.payload.paymentTermMonths,input.payload.startupDeferralWeeks ?? null,input.payload.residualAmountCents ?? null,input.payload.financingProviderType,input.payload.relatedPartyRelationshipSummary,input.payload.financingChargeCents ?? null,input.payload.nominalAnnualFinancingRatePercent ?? null,input.payload.paymentContinuationIndependentOfCarrier,input.userId]
  );
  if (!result.rows[0]) throw new Error('transaction input is locked by an existing generated package');
  await db.query(`update contract_instances set transaction_type=$1,input_hash=$2 where organization_id=$3 and id=$4 and status='draft'`, [input.payload.transactionType,hash,input.organizationId,input.contractInstanceId]);
  return { id: result.rows[0].id, hash };
}

type SnapshotRow = {
  snapshot_id: string;
  template_id: string;
  version_id: string;
  document_identifier: string;
  slug: string;
  title: string;
  version: string;
  source_sections: { heading: string; body: string }[];
  template_html_sha256: string;
  template_docx_sha256: string;
  template_pdf_sha256: string | null;
  snapshot_html_sha256: string;
  snapshot_docx_sha256: string;
  snapshot_pdf_sha256: string | null;
};

export function assertCanonicalArtifactsApprovedForSigning(input: {
  financingElection: ContractTransactionPayload['financingElection'];
  relatedPartyMatrix: ContractTransactionPayload['relatedPartyMatrix'];
  payload: ContractTransactionPayload;
}) {
  const { financingElection: election, relatedPartyMatrix: matrix, payload } = input;
  if (matrix.counselReviewStatus !== 'approved_with_controls') throw new Error(`TP-LP-048 related-party matrix counsel approval with controls is required before signing readiness; current status ${matrix.counselReviewStatus}`);
  if (matrix.executionBlockingWhenIncomplete !== true) throw new Error('TP-LP-048 matrix must remain execution-blocking when incomplete');
  if (election.contractorAffirmation.affirmativeElection !== true) throw new Error('TP-LP-040 affirmative contractor election evidence is required before signing readiness');
  if (election.selectedStructure === 'equipment_group_llc_in_house_financing') {
    if (payload.lessorIndependenceConfirmed) throw new Error('Equipment Group LLC in-house financing must not be represented as independent');
    if (election.selectedProvider.legalName !== 'Equipment Group LLC') throw new Error('Equipment Group in-house election must name Equipment Group LLC as provider');
  }
  if (election.selectedStructure === 'independent_third_party_equipment_financing' && /equipment group/i.test(election.selectedProvider.legalName)) throw new Error('an independent third-party financing election may not name Equipment Group LLC');
  const requiredMatrixEntity = election.selectedStructure === 'contractor_owned_equipment' ? payload.contractorLegalName : election.selectedProvider.legalName;
  if (!matrix.matrixRows.some((row) => row.entityOrPersonLegalName === requiredMatrixEntity)) throw new Error(`TP-LP-048 matrix is missing the selected provider/owner row ${requiredMatrixEntity}`);
  for (const row of matrix.matrixRows) {
    for (const [key, value] of Object.entries(row)) {
      if (typeof value !== 'string' || !value.trim() || /\bunknown\b/i.test(value)) throw new Error(`TP-LP-048 matrix row ${row.entityOrPersonLegalName} has missing or unknown ${key}; execution remains blocked`);
    }
  }
}

export async function verifyCanonicalTransactionArtifacts(db: PoolClient, input: {
  organizationId: string;
  contractInstanceId: string;
  contractorId: string;
  tractorEquipmentUnitId: string;
  payload: ContractTransactionPayload;
}) {
  const { financingElection: election, relatedPartyMatrix: matrix } = await loadActiveCanonicalTransactionArtifacts(db, {
    organizationId: input.organizationId,
    contractInstanceId: input.contractInstanceId,
    contractorId: input.contractorId,
    tractorEquipmentUnitId: input.tractorEquipmentUnitId
  });
  const payloadElection = input.payload.financingElection;
  const payloadMatrix = input.payload.relatedPartyMatrix;
  if (!payloadElection || payloadElection.artifactId !== election.artifactId || payloadElection.documentObjectId !== election.documentObjectId || payloadElection.canonicalJsonSha256 !== election.canonicalJsonSha256) throw new Error('payload financing election reference does not match the authoritative immutable artifact identity/hash');
  if (canonicalJson(financingElectionContentFromArtifact(payloadElection)) !== canonicalJson(financingElectionContentFromArtifact(election))) throw new Error('payload financing election content does not match the authoritative immutable artifact bytes');
  if (!payloadMatrix || payloadMatrix.artifactId !== matrix.artifactId || payloadMatrix.documentObjectId !== matrix.documentObjectId || payloadMatrix.canonicalJsonSha256 !== matrix.canonicalJsonSha256) throw new Error('payload related-party matrix reference does not match the authoritative immutable artifact identity/hash');
  if (canonicalJson(relatedPartyMatrixContentFromArtifact(payloadMatrix)) !== canonicalJson(relatedPartyMatrixContentFromArtifact(matrix))) throw new Error('payload related-party matrix content does not match the authoritative immutable artifact bytes');
  return { election, matrix };
}

function templateEvidenceBySlug(rows: SnapshotRow[]) {
  return Object.fromEntries(rows.map((row) => [row.slug, { version: row.version, htmlSha256: row.snapshot_html_sha256 }]));
}

function renderedTextVariants(value: string) {
  const escaped = value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  return [value, escaped];
}
function renderedIncludes(renderedHtml: string, value: string) {
  return renderedTextVariants(value).some((variant) => renderedHtml.includes(variant));
}

export async function verifyRenderedCanonicalArtifactReferences(db: PoolClient, input: {
  organizationId: string;
  contractInstanceId: string;
  contractorId: string;
  payload: ContractTransactionPayload;
}) {
  const rendered = await db.query<{ slug: string; html_content: string }>(
    `select slug,html_content from contract_generated_documents
      where organization_id=$1 and contract_instance_id=$2 and slug=any($3::text[])
      order by slug`,
    [input.organizationId,input.contractInstanceId,['contractor-equipment-financing-election-acknowledgment','related-party-disclosure-attachment']]
  );
  const financingDocument = rendered.rows.find((row) => row.slug === 'contractor-equipment-financing-election-acknowledgment')?.html_content ?? '';
  const matrixDocument = rendered.rows.find((row) => row.slug === 'related-party-disclosure-attachment')?.html_content ?? '';
  if (!financingDocument || !matrixDocument) throw new Error('rendered TP-LP-040 and TP-LP-048 generated artifacts are required before signing readiness');

  const election = input.payload.financingElection;
  const matrix = input.payload.relatedPartyMatrix;
  const exactElectionReference = `TP-LP-040 contractor financing election artifact: ${election.artifactId}; version ${election.artifactVersion} sequence ${election.artifactSequence}; SHA-256 ${election.canonicalJsonSha256}`;
  const exactMatrixReferenceIn040 = `Related-party ownership/control matrix reference: TP-LP-048 Related-Party Disclosure Attachment artifact ${matrix.artifactId}, version ${matrix.artifactVersion} sequence ${matrix.artifactSequence}, SHA-256 ${matrix.canonicalJsonSha256}`;
  const exactMatrixReferenceIn048 = `Canonical rows are rendered from immutable matrix artifact ${matrix.artifactId}, version ${matrix.artifactVersion} sequence ${matrix.artifactSequence}, SHA-256 ${matrix.canonicalJsonSha256}`;
  if (!financingDocument.includes(exactElectionReference)) throw new Error('rendered TP-LP-040 does not contain the exact authoritative financing-election artifact identity/version/hash');
  if (!financingDocument.includes(exactMatrixReferenceIn040)) throw new Error('rendered TP-LP-040 does not contain the exact authoritative TP-LP-048 artifact identity/version/hash');
  if (!matrixDocument.includes(exactMatrixReferenceIn048)) throw new Error('rendered TP-LP-048 does not contain the exact authoritative matrix artifact identity/version/hash');

  const selectedCount = (financingDocument.match(/\[X\] OPTION [ABC] —/g) ?? []).length;
  const unselectedCount = (financingDocument.match(/\[ \] OPTION [ABC] —/g) ?? []).length;
  if (selectedCount !== 1 || unselectedCount !== 2) throw new Error('rendered TP-LP-040 must show exactly one selected financing structure and exactly two unselected structures');
  if (!renderedIncludes(financingDocument,election.selectedProvider.legalName) || !renderedIncludes(financingDocument,election.selectedProvider.address)) throw new Error('rendered TP-LP-040 does not populate the selected provider/owner legal name and address from the authoritative artifact');
  for (const row of matrix.matrixRows) {
    if (!renderedIncludes(matrixDocument,`Row: entity or person legal name: ${row.entityOrPersonLegalName};`)) throw new Error(`rendered TP-LP-048 is missing mandatory matrix row ${row.entityOrPersonLegalName}`);
    for (const fact of [row.ownershipInterestFacts,row.managementControlFacts,row.financingSupportFacts,row.guaranteeFacts,row.familyProxyNomineeFacts,row.decisionIndependenceFacts,row.evidenceSource,row.evidenceDocumentReference]) {
      if (!renderedIncludes(matrixDocument,fact)) throw new Error(`rendered TP-LP-048 row ${row.entityOrPersonLegalName} does not exactly render evidenced matrix facts`);
    }
  }

  const derived = await deriveLegalTransactionFacts(db, input.organizationId, input.contractorId, input.contractInstanceId);
  if (derived.facts.equipmentFinancingProviderType !== input.payload.financingProviderType) throw new Error('derived manifest financing-provider type does not match the authoritative contractor election artifact');
  const expectedOwnership = input.payload.financingProviderType === 'equipment_group_in_house' ? 'equipment_group_financed_tractor' : 'third_party_financed_tractor';
  if (derived.facts.equipmentOwnershipStructure !== expectedOwnership) throw new Error('derived manifest ownership-structure facts do not match the authoritative contractor election artifact');
  if (input.payload.lessorLegalName !== election.selectedProvider.legalName || input.payload.lessorAddress !== election.selectedProvider.address || input.payload.lessorEmail !== election.selectedProvider.email) throw new Error('transaction lessor identity does not exactly match the contractor financing-election artifact');
}

export async function generatePopulatedContractPackage(db: PoolClient, input: {
  organizationId: string;
  contractInstanceId: string;
  userId: string;
}) {
  const contractResult = await db.query<{ id: string; contractor_id: string; status: string }>(
    `select id,contractor_id,status from contract_instances where organization_id=$1 and id=$2 and synthetic=true`,
    [input.organizationId,input.contractInstanceId]
  );
  const contract = contractResult.rows[0];
  if (!contract) throw new Error('synthetic contract instance not found');
  const transaction = await db.query<{ id: string; payload: ContractTransactionPayload; payload_hash: string; locked_at: Date | null; contractor_id: string; program_option_id: string; tractor_equipment_unit_id: string; trailer_equipment_unit_id: string | null }>(
    `update contract_transaction_inputs
        set locked_at=now()
      where organization_id=$1 and contract_instance_id=$2 and locked_at is null
      returning id,payload,payload_hash,locked_at,contractor_id,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id`,
    [input.organizationId,input.contractInstanceId]
  );
  const transactionInput = transaction.rows[0];
  if (!transactionInput) {
    const lockedInput = await db.query<{ id: string }>(
      `select id from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2`,
      [input.organizationId,input.contractInstanceId]
    );
    if (!lockedInput.rows[0]) throw new Error('complete guided transaction input before generating the package');
    const existingAssembly = await db.query<{ id: string; package_document_id: string | null; manifest_sha256: string; manifest: { zip_sha256?: string; transaction_input_hash?: string; document_count?: number; documents?: Array<Record<string, unknown> & { slug: string; title: string }> } }>(
      `select id,package_document_id,manifest_sha256,manifest
         from contract_package_assemblies
        where organization_id=$1 and contract_instance_id=$2 and transaction_input_id=$3 and package_kind='initial_transaction'
        order by created_at desc limit 1`,
      [input.organizationId,input.contractInstanceId,lockedInput.rows[0].id]
    );
    const existing = existingAssembly.rows[0];
    if (!existing) throw new Error('transaction input is locked before generated package evidence completed');
    return {
      assemblyId: existing.id,
      documentObjectId: existing.package_document_id,
      zipHash: existing.manifest.zip_sha256 ?? '',
      manifestHash: existing.manifest_sha256,
      transactionInputHash: existing.manifest.transaction_input_hash ?? '',
      documentCount: existing.manifest.document_count ?? 0,
      documents: existing.manifest.documents ?? [],
      duplicate: true
    };
  }
  const errors = validateContractTransactionPayload(transactionInput.payload);
  if (errors.length) throw new Error(`contract transaction validation failed: ${errors.join('; ')}`);
  const canonicalArtifacts = await verifyCanonicalTransactionArtifacts(db, {
    organizationId: input.organizationId,
    contractInstanceId: input.contractInstanceId,
    contractorId: transactionInput.contractor_id,
    tractorEquipmentUnitId: transactionInput.tractor_equipment_unit_id,
    payload: transactionInput.payload
  });

  const authoritativeFacts = await deriveLegalTransactionFacts(db, input.organizationId, transactionInput.contractor_id, input.contractInstanceId);
  const payloadFacts = legalFactsFromContractPayload(transactionInput.payload);
  const factMismatches = Object.entries(payloadFacts).flatMap(([key, value]) => canonicalJson(value) === canonicalJson(authoritativeFacts.facts[key as keyof typeof authoritativeFacts.facts]) ? [] : [`${key}: payload ${canonicalJson(value)} vs authoritative ${canonicalJson(authoritativeFacts.facts[key as keyof typeof authoritativeFacts.facts])}`]);
  if (factMismatches.length) throw new Error(`payload applicability facts diverge from authoritative consent/database-derived facts: ${factMismatches.join('; ')}`);
  if (canonicalJson(payloadFacts.triggerEvents ?? []) !== canonicalJson(authoritativeFacts.facts.triggerEvents ?? [])) throw new Error('lifecycle-triggered document applicability is not congruent with authoritative lifecycle events');

  const applicable = selectApplicableContractDocuments(transactionInput.payload);
  const snapshots = await db.query<SnapshotRow>(
    `select cts.id snapshot_id,cts.template_id,cts.version_id,cts.document_identifier,cts.slug,cts.title,cts.version,
            v.source_sections,v.html_sha256 template_html_sha256,v.docx_sha256 template_docx_sha256,v.pdf_sha256 template_pdf_sha256,
            cts.html_sha256 snapshot_html_sha256,cts.docx_sha256 snapshot_docx_sha256,cts.pdf_sha256 snapshot_pdf_sha256
       from contract_template_version_snapshots cts
       join legal_document_versions v on v.id=cts.version_id and v.organization_id=cts.organization_id
      where cts.organization_id=$1 and cts.contract_instance_id=$2 and cts.slug=any($3::text[])
      order by cts.document_identifier`,
    [input.organizationId,input.contractInstanceId,applicable.map((document) => document.slug)]
  );
  if (snapshots.rows.length !== applicable.length) throw new Error('contract template version snapshot set is incomplete');
  for (const row of snapshots.rows) {
    if (row.template_html_sha256 !== row.snapshot_html_sha256 || row.template_docx_sha256 !== row.snapshot_docx_sha256 || row.template_pdf_sha256 !== row.snapshot_pdf_sha256) {
      throw new Error(`template artifact hash mismatch for ${row.slug}; snapshot integrity validation failed`);
    }
  }

  const generated: Array<{
    row: SnapshotRow;
    applicabilityReason: string;
    classification: string;
    sections: { heading: string; body: string }[];
    unresolvedFields: ReturnType<typeof scanUnresolvedContractFields>;
    html: string;
    htmlSha256: string;
    docx: Buffer;
    docxSha256: string;
    pdf: Buffer;
    pdfSha256: string;
  }> = [];
  for (const row of snapshots.rows) {
    const applicability = applicable.find((document) => document.slug === row.slug)!;
    const sections = populateTemplateSections(row.source_sections, transactionInput.payload, row.slug, { templateEvidenceBySlug: templateEvidenceBySlug(snapshots.rows) });
    const artifacts = await renderGeneratedArtifacts(row.title, sections, { documentIdentifier: row.document_identifier, version: row.version, contractInstanceId: input.contractInstanceId });
    generated.push({ row, applicabilityReason: applicability.reason, classification: applicability.classification, sections, unresolvedFields: scanUnresolvedContractFields(row.slug, sections), ...artifacts });
  }

  const missingTransactionInputs = generated.flatMap((document) => document.unresolvedFields.filter((entry) => entry.classification === 'pre_signing_material').map((entry) => `${document.row.slug}: ${entry.line}`));
  if (missingTransactionInputs.length) throw new Error(`material transaction fields remained unpopulated: ${missingTransactionInputs.slice(0, 5).join(' | ')}`);

  const crossDocumentConsistencyIssues = validateCrossDocumentConsistency(generated.map((document) => ({ slug: document.row.slug, sections: document.sections })), transactionInput.payload);
  if (crossDocumentConsistencyIssues.length) throw new Error(`cross-document transaction consistency failure: ${crossDocumentConsistencyIssues.join('; ')}`);
  const controlledTermsHash = sha256(canonicalJson(transactionControlSection(transactionInput.payload)));

  const manifestDocuments = generated.map((document) => ({
    document_identifier: document.row.document_identifier,
    slug: document.row.slug,
    title: document.row.title,
    template_id: document.row.template_id,
    template_version_id: document.row.version_id,
    template_version: document.row.version,
    template_snapshot_id: document.row.snapshot_id,
    classification: document.classification,
    applicability_reason: document.applicabilityReason,
    source_template_html_sha256: document.row.snapshot_html_sha256,
    source_template_docx_sha256: document.row.snapshot_docx_sha256,
    source_template_pdf_sha256: document.row.snapshot_pdf_sha256,
    generated_html_sha256: document.htmlSha256,
    generated_docx_sha256: document.docxSha256,
    generated_pdf_sha256: document.pdfSha256,
    approval_status: 'pending independent attorney and business approval; synthetic; not for signature; non-executable',
    unresolved_field_count: document.unresolvedFields.length,
    unresolved_execution_blocker_count: document.unresolvedFields.filter((entry) => entry.classification === 'counsel_or_business_decision_blocker').length,
    intentional_future_event_blank_count: document.unresolvedFields.filter((entry) => entry.classification === 'future_event_or_signature_completion').length,
    unresolved_fields: document.unresolvedFields,
    structured_field_keys: DOCUMENT_FIELD_MAPPINGS[document.row.slug] ?? ['effectiveDate','contractorLegalName']
  }));
  const manifest = {
    package_type: 'transaction_specific_synthetic_contract_package',
    contract_instance_id: input.contractInstanceId,
    transaction_input_id: transactionInput.id,
    field_dictionary_version: CONTRACT_FIELD_DICTIONARY_VERSION,
    transaction_input_hash: transactionInput.payload_hash,
    generated_at: new Date().toISOString(),
    synthetic: true,
    executable: false,
    not_for_signature: true,
    independent_attorney_approval_required: true,
    document_count: manifestDocuments.length,
    controlled_terms_sha256: controlledTermsHash,
    ...expectedCanonicalPackageManifestEvidence(transactionInput.payload),
    cross_document_consistency: { validated: true, methodology: 'every applicable document contains the same canonical transaction-control section generated only from explicit payload field identifiers', issues: [] },
    source_record_references: { contractorId: transactionInput.contractor_id, programOptionId: transactionInput.program_option_id, tractorEquipmentUnitId: transactionInput.tractor_equipment_unit_id, trailerEquipmentUnitId: transactionInput.trailer_equipment_unit_id, businessConfigurationVersionId: transactionInput.payload.businessConfigurationSnapshot.configVersionId, equipmentAcquisitionRecordId: transactionInput.payload.equipmentAcquisition?.equipmentAcquisitionRecordId ?? null, equipmentMarketValuationId: transactionInput.payload.equipmentAcquisition?.marketValuationId ?? null, ancillaryElectionIds: transactionInput.payload.ancillaryServiceElections.map((service) => service.electionId), ancillaryPriceVersionIds: transactionInput.payload.ancillaryServiceElections.map((service) => service.priceVersionId), ancillaryConsentEvidenceReferenceIds: transactionInput.payload.ancillaryElectionEvidence.map((service) => service.consentEvidenceReferenceId), financingElectionArtifactId: canonicalArtifacts.election.artifactId, financingElectionArtifactVersion: canonicalArtifacts.election.artifactVersion, financingElectionSha256: canonicalArtifacts.election.canonicalJsonSha256, relatedPartyMatrixArtifactId: canonicalArtifacts.matrix.artifactId, relatedPartyMatrixArtifactVersion: canonicalArtifacts.matrix.artifactVersion, relatedPartyMatrixSha256: canonicalArtifacts.matrix.canonicalJsonSha256 },
    structured_field_sources: CONTRACT_FIELD_DICTIONARY.map((field) => ({ key: field.key, required: field.required, source: field.source, validation: field.validation, crossDocumentDependencies: field.crossDocumentDependencies })),
    unresolved_field_summary: manifestDocuments.reduce((summary, document) => ({ total: summary.total + document.unresolved_field_count, executionBlockers: summary.executionBlockers + document.unresolved_execution_blocker_count, intentionalFutureEventBlanks: summary.intentionalFutureEventBlanks + document.intentional_future_event_blank_count }), { total: 0, executionBlockers: 0, intentionalFutureEventBlanks: 0 }),
    omitted_internal_policy_or_checklist_documents: [...INTERNAL_POLICY_OR_CHECKLIST_SLUGS].sort(),
    documents: manifestDocuments
  };
  const manifestHash = sha256(canonicalJson(manifest));

  const zip = new JSZip();
  for (const document of generated) {
    const base = `${document.row.document_identifier}-${safeFilename(document.row.slug)}`;
    zip.file(`${base}.html`, document.html);
    zip.file(`${base}.docx`, document.docx);
    zip.file(`${base}.pdf`, document.pdf);
  }
  zip.file('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
  const zipBytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const zipHash = sha256(zipBytes);
  const stored = await storeDocumentBytes(input.organizationId, zipBytes);

  const documentObject = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,contract_instance_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,immutable_generated,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
     values($1,$2,$3,'contract_instance',$3,$4,$5,'application/zip',$6,$7,'confidential','contract_lifecycle',true,$8,'not_required',now(),'system-generated-artifact-scan-not-required-v1') returning id`,
    [input.organizationId,contract.contractor_id,input.contractInstanceId,stored.storageKey,`transaction-contract-package-${input.contractInstanceId}.zip`,zipBytes.length,stored.sha256,input.userId]
  );
  const assembly = await db.query<{ id: string }>(
    `insert into contract_package_assemblies(organization_id,contractor_id,contract_instance_id,transaction_input_id,package_kind,package_name,status,manifest,manifest_sha256,package_document_id,created_by)
     values($1,$2,$3,$4,'initial_transaction',$5,'assembled',$6::jsonb,$7,$8,$9) returning id`,
    [input.organizationId,contract.contractor_id,input.contractInstanceId,transactionInput.id,`transaction-specific synthetic contract package (${manifestDocuments.length} documents)`,JSON.stringify({ ...manifest, zip_sha256: zipHash }),manifestHash,documentObject.rows[0]!.id,input.userId]
  );

  for (const document of generated) {
    await db.query(
      `insert into contract_generated_documents(
         organization_id,contract_instance_id,transaction_input_id,template_snapshot_id,package_assembly_id,document_identifier,slug,title,applicability_reason,populated_sections,unresolved_fields,
         html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,generated_by
       ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$18::jsonb,$11,$12,$13,$14,$15,$16,$17)`,
      [input.organizationId,input.contractInstanceId,transactionInput.id,document.row.snapshot_id,assembly.rows[0]!.id,document.row.document_identifier,document.row.slug,document.row.title,document.applicabilityReason,JSON.stringify(document.sections),document.html,document.htmlSha256,document.docx,document.docxSha256,document.pdf,document.pdfSha256,input.userId,JSON.stringify(document.unresolvedFields)]
    );
  }
  await db.query(`update contract_instances set rendered_hash=$1 where organization_id=$2 and id=$3`, [manifestHash,input.organizationId,input.contractInstanceId]);

  const legalWorkflow = await syncLegalWorkflowChecklistFromAuthoritativeFacts(db, {
    organizationId: input.organizationId,
    contractorId: contract.contractor_id,
    contractInstanceId: input.contractInstanceId,
    createdBy: input.userId
  });
  const referenceOnlyManifestSlugs = new Set(legalManifest.documents.filter((document) => `${document.documentType} ${document.category} ${document.title}`.toLowerCase().includes('reference-only regulatory framework artifact')).map((document) => document.slug));
  const authoritativeApplicableSlugs = new Set(legalWorkflow.resolution.documents
    .filter((item) => item.applicabilityStatus === 'applicable' && ['required','conditionally_required','optional','informational'].includes(item.requiredStatus) && !referenceOnlyManifestSlugs.has(item.slug))
    .map((item) => item.slug));
  const authoritativeReferenceOnlySlugs = new Set(legalWorkflow.resolution.documents
    .filter((item) => item.applicabilityStatus === 'applicable' && referenceOnlyManifestSlugs.has(item.slug))
    .map((item) => item.slug));
  const generatedOperativeSlugs = generated.filter((document) => document.classification !== 'reference_only_artifact').map((document) => document.row.slug);
  const generatedReferenceOnlySlugs = generated.filter((document) => document.classification === 'reference_only_artifact').map((document) => document.row.slug);
  const extraGeneratedSlugs = generatedOperativeSlugs.filter((slug) => !authoritativeApplicableSlugs.has(slug));
  const missingGeneratedSlugs = [...authoritativeApplicableSlugs].filter((slug) => !generatedOperativeSlugs.includes(slug));
  const duplicateGeneratedSlugs = generatedOperativeSlugs.filter((slug, index) => generatedOperativeSlugs.indexOf(slug) !== index);
  const extraReferenceOnlySlugs = generatedReferenceOnlySlugs.filter((slug) => !authoritativeReferenceOnlySlugs.has(slug));
  const missingReferenceOnlySlugs = [...authoritativeReferenceOnlySlugs].filter((slug) => !generatedReferenceOnlySlugs.includes(slug));
  const duplicateReferenceOnlySlugs = generatedReferenceOnlySlugs.filter((slug, index) => generatedReferenceOnlySlugs.indexOf(slug) !== index);
  if (extraGeneratedSlugs.length || missingGeneratedSlugs.length || duplicateGeneratedSlugs.length || extraReferenceOnlySlugs.length || missingReferenceOnlySlugs.length || duplicateReferenceOnlySlugs.length) {
    throw new Error(`generation/checklist applicability incongruence: extra generated [${extraGeneratedSlugs.join(', ') || 'none'}]; missing generated [${missingGeneratedSlugs.join(', ') || 'none'}]; duplicate generated [${[...new Set(duplicateGeneratedSlugs)].join(', ') || 'none'}]; reference-only extra [${extraReferenceOnlySlugs.join(', ') || 'none'}]; reference-only missing [${missingReferenceOnlySlugs.join(', ') || 'none'}]; reference-only duplicate [${[...new Set(duplicateReferenceOnlySlugs)].join(', ') || 'none'}]`);
  }
  for (const document of generated) {
    if (document.classification === 'reference_only_artifact') continue;
    const linked = await db.query<{ id: string }>(
      `update legal_required_document_instances rdi
          set generated_document_id=cgd.id,state='awaiting_internal_approval',updated_at=now()
         from contract_generated_documents cgd,legal_document_manifest_entries me,legal_workflow_instances wi
        where cgd.organization_id=$1 and cgd.contract_instance_id=$2 and cgd.slug=$3
          and me.organization_id=$1 and me.slug=cgd.slug
          and wi.organization_id=$1 and wi.id=$4 and rdi.organization_id=$1 and rdi.workflow_instance_id=wi.id and rdi.manifest_entry_id=me.id
          and rdi.state='required'
        returning rdi.id`,
      [input.organizationId,input.contractInstanceId,document.row.slug,legalWorkflow.workflowInstanceId]
    );
    if (linked.rows.length !== 1) throw new Error(`applicable generated document ${document.row.slug} linked ${linked.rows.length} times instead of exactly once to the authoritative legal checklist`);
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,required_document_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,$3,'generated_document_linked_to_legal_checklist',$4,'system',$5::jsonb)`,
      [input.organizationId,legalWorkflow.workflowInstanceId,linked.rows[0]!.id,input.userId,JSON.stringify({ slug: document.row.slug, state: 'awaiting_internal_approval', executionRemainsBlocked: true })]
    );
  }
  return {
    assemblyId: assembly.rows[0]!.id,
    documentObjectId: documentObject.rows[0]!.id,
    zipHash,
    manifestHash,
    transactionInputHash: transactionInput.payload_hash,
    documentCount: manifestDocuments.length,
    documents: manifestDocuments,
    duplicate: false
  };
}


type LifecycleGenerationResultSkip = 'transaction-input-not-locked' | 'no-triggered-applicable-documents' | 'triggered-documents-already-generated';

export async function generateLifecycleTriggeredContractDocuments(db: PoolClient, input: {
  organizationId: string;
  contractInstanceId: string;
  userId: string;
}): Promise<{ generatedCount: number; documents: string[]; assemblyId?: string; manifestHash?: string; zipHash?: string; newTriggerEvents?: string[]; skipped?: LifecycleGenerationResultSkip }> {
  const contractResult = await db.query<{ id: string; contractor_id: string }>(
    `select id,contractor_id from contract_instances where organization_id=$1 and id=$2 and synthetic=true`,
    [input.organizationId,input.contractInstanceId]
  );
  const contract = contractResult.rows[0];
  if (!contract) throw new Error('synthetic contract instance not found');
  const transaction = await db.query<{ id: string; payload: ContractTransactionPayload; payload_hash: string; locked_at: Date | null; contractor_id: string; program_option_id: string; tractor_equipment_unit_id: string; trailer_equipment_unit_id: string | null }>(
    `select id,payload,payload_hash,locked_at,contractor_id,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id
       from contract_transaction_inputs
      where organization_id=$1 and contract_instance_id=$2
      for update`,
    [input.organizationId,input.contractInstanceId]
  );
  const transactionInput = transaction.rows[0];
  if (!transactionInput?.locked_at) return { generatedCount: 0, documents: [], skipped: 'transaction-input-not-locked' };
  const validationErrors = validateContractTransactionPayload(transactionInput.payload);
  if (validationErrors.length) throw new Error(`locked transaction input cannot source lifecycle-triggered documents: ${validationErrors.join('; ')}`);
  await verifyCanonicalTransactionArtifacts(db, {
    organizationId: input.organizationId,
    contractInstanceId: input.contractInstanceId,
    contractorId: transactionInput.contractor_id,
    tractorEquipmentUnitId: transactionInput.tractor_equipment_unit_id,
    payload: transactionInput.payload
  });

  const derived = await deriveLegalTransactionFacts(db, input.organizationId, transactionInput.contractor_id, input.contractInstanceId);
  const initialFacts = legalFactsFromContractPayload(transactionInput.payload);
  const currentTriggerEvents = [...new Set(derived.facts.triggerEvents ?? [])].sort();
  const initialTriggerEvents = [...new Set(initialFacts.triggerEvents ?? [])].sort();
  const priorSupplementalAssemblies = await db.query<{ lifecycle_trigger_events: unknown }>(
    `select manifest->'lifecycle_trigger_events' lifecycle_trigger_events
       from contract_package_assemblies
      where organization_id=$1 and contract_instance_id=$2 and package_kind='lifecycle_supplement'
      order by created_at`,
    [input.organizationId,input.contractInstanceId]
  );
  const previouslyObservedTriggerEvents = new Set(initialTriggerEvents);
  for (const row of priorSupplementalAssemblies.rows) {
    if (Array.isArray(row.lifecycle_trigger_events)) {
      for (const event of row.lifecycle_trigger_events) if (typeof event === 'string') previouslyObservedTriggerEvents.add(event);
    }
  }
  const newTriggerEvents = currentTriggerEvents.filter((event) => !previouslyObservedTriggerEvents.has(event));
  const baseFactContent = Object.fromEntries(Object.entries(transactionInput.payload.applicabilityFacts).filter(([key]) => key !== 'canonicalJsonSha256')) as Omit<ContractTransactionPayload['applicabilityFacts'], 'canonicalJsonSha256'>;
  const supplementalFactContent = { ...baseFactContent, lifecycleEventKeys: currentTriggerEvents };
  const supplementalPayload: ContractTransactionPayload = {
    ...transactionInput.payload,
    lifecycleTriggerEvents: currentTriggerEvents,
    applicabilityFacts: { ...supplementalFactContent, canonicalJsonSha256: canonicalContentSha256(supplementalFactContent) }
  };
  const supplementalValidationErrors = validateContractTransactionPayload(supplementalPayload);
  if (supplementalValidationErrors.length) throw new Error(`supplemental lifecycle applicability facts are invalid: ${supplementalValidationErrors.join('; ')}`);

  const applicable = selectApplicableContractDocuments(supplementalPayload);
  const triggerEventBySlug = new Map(legalManifest.documents.map((document) => [document.slug, document.applicabilityRule.triggerEvent ?? null]));
  const triggeredApplicable = applicable.filter((document) => {
    const triggerEvent = triggerEventBySlug.get(document.slug);
    return Boolean(triggerEvent && currentTriggerEvents.includes(triggerEvent));
  });
  if (!triggeredApplicable.length) return { generatedCount: 0, documents: [], skipped: 'no-triggered-applicable-documents', newTriggerEvents };

  const existing = await db.query<{ slug: string }>(
    `select slug from contract_generated_documents where organization_id=$1 and contract_instance_id=$2`,
    [input.organizationId,input.contractInstanceId]
  );
  const existingSlugs = new Set(existing.rows.map((row) => row.slug));
  const missingDocuments = triggeredApplicable.filter((document) => !existingSlugs.has(document.slug));
  if (!missingDocuments.length) return { generatedCount: 0, documents: [], skipped: 'triggered-documents-already-generated', newTriggerEvents };

  const snapshots = await db.query<SnapshotRow>(
    `select cts.id snapshot_id,cts.template_id,cts.version_id,cts.document_identifier,cts.slug,cts.title,cts.version,
            v.source_sections,v.html_sha256 template_html_sha256,v.docx_sha256 template_docx_sha256,v.pdf_sha256 template_pdf_sha256,
            cts.html_sha256 snapshot_html_sha256,cts.docx_sha256 snapshot_docx_sha256,cts.pdf_sha256 snapshot_pdf_sha256
       from contract_template_version_snapshots cts
       join legal_document_versions v on v.id=cts.version_id and v.organization_id=cts.organization_id
      where cts.organization_id=$1 and cts.contract_instance_id=$2 and cts.slug=any($3::text[])
      order by cts.document_identifier`,
    [input.organizationId,input.contractInstanceId,missingDocuments.map((document) => document.slug)]
  );
  if (snapshots.rows.length !== missingDocuments.length) throw new Error(`lifecycle-triggered template snapshot set is incomplete: expected ${missingDocuments.length}, found ${snapshots.rows.length}`);
  for (const row of snapshots.rows) {
    if (row.template_html_sha256 !== row.snapshot_html_sha256 || row.template_docx_sha256 !== row.snapshot_docx_sha256 || row.template_pdf_sha256 !== row.snapshot_pdf_sha256) {
      throw new Error(`template artifact hash mismatch for lifecycle-triggered document ${row.slug}; snapshot integrity validation failed`);
    }
  }

  const generated: Array<{
    row: SnapshotRow;
    applicabilityReason: string;
    classification: string;
    sections: { heading: string; body: string }[];
    unresolvedFields: ReturnType<typeof scanUnresolvedContractFields>;
    html: string;
    htmlSha256: string;
    docx: Buffer;
    docxSha256: string;
    pdf: Buffer;
    pdfSha256: string;
  }> = [];
  for (const row of snapshots.rows) {
    const applicability = missingDocuments.find((document) => document.slug === row.slug)!;
    const sections = populateTemplateSections(row.source_sections, supplementalPayload, row.slug, { templateEvidenceBySlug: templateEvidenceBySlug(snapshots.rows) });
    const artifacts = await renderGeneratedArtifacts(row.title, sections, { documentIdentifier: row.document_identifier, version: row.version, contractInstanceId: input.contractInstanceId });
    generated.push({ row, applicabilityReason: applicability.reason, classification: applicability.classification, sections, unresolvedFields: scanUnresolvedContractFields(row.slug, sections), ...artifacts });
  }
  const materialBlanks = generated.flatMap((document) => document.unresolvedFields.filter((entry) => entry.classification === 'pre_signing_material').map((entry) => `${document.row.slug}: ${entry.line}`));
  if (materialBlanks.length) throw new Error(`lifecycle-triggered document generation hard-failed on material transaction fields: ${materialBlanks.slice(0, 5).join(' | ')}`);
  const consistencyIssues = validateCrossDocumentConsistency(generated.map((document) => ({ slug: document.row.slug, sections: document.sections })), supplementalPayload);
  if (consistencyIssues.length) throw new Error(`lifecycle-triggered cross-document consistency failure: ${consistencyIssues.join('; ')}`);

  const manifestDocuments = generated.map((document) => ({
    document_identifier: document.row.document_identifier,
    slug: document.row.slug,
    title: document.row.title,
    template_id: document.row.template_id,
    template_version_id: document.row.version_id,
    template_version: document.row.version,
    template_snapshot_id: document.row.snapshot_id,
    classification: document.classification,
    applicability_reason: document.applicabilityReason,
    source_template_html_sha256: document.row.snapshot_html_sha256,
    source_template_docx_sha256: document.row.snapshot_docx_sha256,
    source_template_pdf_sha256: document.row.snapshot_pdf_sha256,
    generated_html_sha256: document.htmlSha256,
    generated_docx_sha256: document.docxSha256,
    generated_pdf_sha256: document.pdfSha256,
    approval_status: 'pending independent attorney and business approval; synthetic; not for signature; non-executable',
    unresolved_field_count: document.unresolvedFields.length,
    unresolved_execution_blocker_count: document.unresolvedFields.filter((entry) => entry.classification === 'counsel_or_business_decision_blocker').length,
    intentional_future_event_blank_count: document.unresolvedFields.filter((entry) => entry.classification === 'future_event_or_signature_completion').length,
    unresolved_fields: document.unresolvedFields,
    structured_field_keys: DOCUMENT_FIELD_MAPPINGS[document.row.slug] ?? ['effectiveDate','contractorLegalName']
  }));

  const manifest = {
    package_type: 'lifecycle_triggered_supplemental_synthetic_contract_package',
    contract_instance_id: input.contractInstanceId,
    transaction_input_id: transactionInput.id,
    field_dictionary_version: CONTRACT_FIELD_DICTIONARY_VERSION,
    transaction_input_hash: transactionInput.payload_hash,
    generated_at: new Date().toISOString(),
    synthetic: true,
    executable: false,
    not_for_signature: true,
    independent_attorney_approval_required: true,
    document_count: manifestDocuments.length,
    controlled_terms_sha256: sha256(canonicalJson(transactionControlSection(supplementalPayload))),
    applicability_facts_sha256: supplementalPayload.applicabilityFacts.canonicalJsonSha256,
    base_transaction_applicability_facts_sha256: transactionInput.payload.applicabilityFacts.canonicalJsonSha256,
    lifecycle_trigger_events: currentTriggerEvents,
    newly_observed_lifecycle_trigger_events: newTriggerEvents,
    ...canonicalEconomicsManifestKeys(supplementalPayload),
    ...canonicalArtifactManifestKeys(supplementalPayload),
    cross_document_consistency: { validated: true, methodology: 'supplemental lifecycle documents contain the same canonical transaction-control section generated from locked economics and current authoritative lifecycle facts', issues: [] },
    documents: manifestDocuments
  };
  const manifestHash = sha256(canonicalJson(manifest));
  const zip = new JSZip();
  for (const document of generated) {
    const base = `${document.row.document_identifier}-${safeFilename(document.row.slug)}`;
    zip.file(`${base}.html`, document.html);
    zip.file(`${base}.docx`, document.docx);
    zip.file(`${base}.pdf`, document.pdf);
  }
  zip.file('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
  const zipBytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const zipHash = sha256(zipBytes);
  const stored = await storeDocumentBytes(input.organizationId, zipBytes);
  const documentObject = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,contract_instance_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,immutable_generated,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
     values($1,$2,$3,'contract_instance',$3,$4,$5,'application/zip',$6,$7,'confidential','contract_lifecycle',true,$8,'not_required',now(),'system-generated-lifecycle-artifact-scan-not-required-v1') returning id`,
    [input.organizationId,contract.contractor_id,input.contractInstanceId,stored.storageKey,`lifecycle-triggered-contract-package-${input.contractInstanceId}.zip`,zipBytes.length,stored.sha256,input.userId]
  );
  const assembly = await db.query<{ id: string }>(
    `insert into contract_package_assemblies(organization_id,contractor_id,contract_instance_id,transaction_input_id,package_kind,package_name,status,manifest,manifest_sha256,package_document_id,created_by)
     values($1,$2,$3,$4,'lifecycle_supplement',$5,'assembled',$6::jsonb,$7,$8,$9) returning id`,
    [input.organizationId,contract.contractor_id,input.contractInstanceId,transactionInput.id,`lifecycle-triggered supplemental synthetic contract package (${manifestDocuments.length} documents)`,JSON.stringify({ ...manifest, zip_sha256: zipHash }),manifestHash,documentObject.rows[0]!.id,input.userId]
  );

  for (const document of generated) {
    await db.query(
      `insert into contract_generated_documents(
         organization_id,contract_instance_id,transaction_input_id,template_snapshot_id,package_assembly_id,document_identifier,slug,title,applicability_reason,populated_sections,unresolved_fields,
         html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,generated_by
       ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$18::jsonb,$11,$12,$13,$14,$15,$16,$17)`,
      [input.organizationId,input.contractInstanceId,transactionInput.id,document.row.snapshot_id,assembly.rows[0]!.id,document.row.document_identifier,document.row.slug,document.row.title,document.applicabilityReason,JSON.stringify(document.sections),document.html,document.htmlSha256,document.docx,document.docxSha256,document.pdf,document.pdfSha256,input.userId,JSON.stringify(document.unresolvedFields)]
    );
  }

  const legalWorkflow = await syncLegalWorkflowChecklistFromAuthoritativeFacts(db, {
    organizationId: input.organizationId,
    contractorId: contract.contractor_id,
    contractInstanceId: input.contractInstanceId,
    createdBy: input.userId
  });
  const applicableNow = new Map(legalWorkflow.resolution.documents.map((item) => [item.slug, item]));
  for (const document of generated) {
    const resolution = applicableNow.get(document.row.slug);
    if (resolution?.applicabilityStatus !== 'applicable') throw new Error(`lifecycle-triggered generated document ${document.row.slug} is not applicable in the authoritative legal checklist`);
    const linked = await db.query<{ id: string }>(
      `update legal_required_document_instances rdi
          set generated_document_id=cgd.id,state='awaiting_internal_approval',updated_at=now()
         from contract_generated_documents cgd,legal_document_manifest_entries me,legal_workflow_instances wi
        where cgd.organization_id=$1 and cgd.contract_instance_id=$2 and cgd.slug=$3 and cgd.package_assembly_id=$5
          and me.organization_id=$1 and me.slug=cgd.slug
          and wi.organization_id=$1 and wi.id=$4 and rdi.organization_id=$1 and rdi.workflow_instance_id=wi.id and rdi.manifest_entry_id=me.id
          and rdi.state='required'
        returning rdi.id`,
      [input.organizationId,input.contractInstanceId,document.row.slug,legalWorkflow.workflowInstanceId,assembly.rows[0]!.id]
    );
    if (linked.rows.length !== 1) throw new Error(`lifecycle-triggered document ${document.row.slug} linked ${linked.rows.length} times instead of exactly once to the authoritative legal checklist`);
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,required_document_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,$3,'lifecycle_triggered_document_generated_and_linked',$4,'system',$5::jsonb)`,
      [input.organizationId,legalWorkflow.workflowInstanceId,linked.rows[0]!.id,input.userId,JSON.stringify({ slug: document.row.slug, lifecycleTriggerEvents: currentTriggerEvents, newlyObservedLifecycleTriggerEvents: newTriggerEvents, state: 'awaiting_internal_approval', executionRemainsBlocked: true })]
    );
  }

  return {
    generatedCount: generated.length,
    documents: generated.map((document) => document.row.slug),
    assemblyId: assembly.rows[0]!.id,
    manifestHash,
    zipHash,
    newTriggerEvents
  };
}

export async function generateLifecycleTriggeredDocumentsForContractor(db: PoolClient, input: {
  organizationId: string;
  contractorId: string;
  userId: string;
}) {
  const contracts = await db.query<{ contract_instance_id: string }>(
    `select cti.contract_instance_id
       from contract_transaction_inputs cti
      where cti.organization_id=$1 and cti.contractor_id=$2 and cti.locked_at is not null
      order by cti.locked_at`,
    [input.organizationId,input.contractorId]
  );
  const results = [];
  for (const row of contracts.rows) {
    results.push(await generateLifecycleTriggeredContractDocuments(db, { organizationId: input.organizationId, contractInstanceId: row.contract_instance_id, userId: input.userId }));
  }
  return results;
}
