import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import JSZip from 'jszip';
import type { ContractTransactionPayload } from './field-dictionary';
import { CONTRACT_FIELD_DICTIONARY, CONTRACT_FIELD_DICTIONARY_VERSION, validateContractTransactionPayload } from './field-dictionary';
import { INTERNAL_POLICY_OR_CHECKLIST_SLUGS, selectApplicableDocumentsFromFacts } from './document-selection';
import { deriveLegalTransactionFacts } from '@/lib/legal-workflow/fact-derivation';
import { populateTemplateSections, renderGeneratedArtifacts, scanUnresolvedContractFields, sha256, transactionControlSection, validateCrossDocumentConsistency, DOCUMENT_FIELD_MAPPINGS } from './rendering';
import { safeFilename } from '@/lib/legal-document-access';
import { syncLegalWorkflowChecklistFromAuthoritativeFacts } from '@/lib/legal-workflow/persistence';
import { verifyTransactionArtifacts } from './artifact-verification';
import { commitDocumentObjectRetention, deleteUncommittedDocumentObject, storeDocumentBytes } from '@/lib/storage';

export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>).sort(([a],[b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function payloadHash(payload: ContractTransactionPayload) {
  return createHash('sha256').update(canonicalJson(payload)).digest('hex');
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
    [input.organizationId,input.contractInstanceId,input.contractorId,input.programOptionId,input.tractorEquipmentUnitId,input.trailerEquipmentUnitId,CONTRACT_FIELD_DICTIONARY_VERSION,JSON.stringify(input.payload),hash,input.payload.purchasePriceCents,input.payload.downPaymentCents,input.payload.weeklyPaymentCents,input.payload.paymentTermMonths,input.payload.startupDeferralWeeks,input.payload.residualAmountCents,input.payload.financingProviderType,input.payload.relatedPartyRelationshipSummary,input.payload.financingChargeCents,input.payload.nominalAnnualFinancingRatePercent,input.payload.paymentContinuationIndependentOfCarrier,input.userId]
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
        where organization_id=$1 and contract_instance_id=$2 and transaction_input_id=$3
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

  // H0-R1/H0-R2: generation consumes the contractor-facing financing-election artifact and
  // the transaction-scoped TP-LP-048 matrix artifact — never the management enum/boolean/
  // free-text trio as authority. Verification fails closed inside this transaction until
  // exactly one active election artifact and a hash-verified matrix artifact exist.
  const verifiedArtifacts = await verifyTransactionArtifacts(db, { organizationId: input.organizationId, contractInstanceId: input.contractInstanceId, payload: transactionInput.payload });

  // C1-R1: one authoritative applicability path. Package generation consumes the same
  // authoritative database-backed fact derivation as the legal workflow checklist; the
  // heuristic payload mapper is never used for generation. Canonical reserve facts
  // (C1-R2) and consent-bound service elections (C1-R3) come from database evidence and
  // canonical program rules, never from management checkbox copies in the payload.
  const derivedFacts = await deriveLegalTransactionFacts(db, input.organizationId, transactionInput.contractor_id, input.contractInstanceId);
  if (!derivedFacts.facts.equipmentTransactionPresent) {
    throw new Error('authoritative fact derivation found no equipment transaction for this contract; generation is blocked');
  }
  const applicable = selectApplicableDocumentsFromFacts(derivedFacts.facts);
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
    const templateVersions = Object.fromEntries(snapshots.rows.map((snapshot) => [snapshot.slug, { version: snapshot.version, htmlSha256: snapshot.template_html_sha256 }]));
    const sections = populateTemplateSections(row.source_sections, transactionInput.payload, row.slug, { templateVersions, election: verifiedArtifacts.election, matrix: { id: verifiedArtifacts.matrix.id, version: verifiedArtifacts.matrix.version, contentSha256: verifiedArtifacts.matrix.contentSha256, rows: verifiedArtifacts.matrix.content.rows } });
    const artifacts = await renderGeneratedArtifacts(row.title, sections, { documentIdentifier: row.document_identifier, version: row.version, contractInstanceId: input.contractInstanceId });
    // C1-R8: reference-only artifacts carry no operative blanks. Their unresolved tokens are
    // nonoperative reference material, never transaction inputs; the canonical NOT USED control
    // text itself must be intact or generation fails closed.
    const isReferenceOnly = applicability.classification === 'reference_material';
    if (isReferenceOnly && row.slug === 'security-escrow-agreement') {
      const fullText = sections.map((section) => section.body).join('\n');
      if (!fullText.includes('NOT USED — the program does not use a security escrow')) {
        throw new Error('TP-LP-010 reference copy is missing its canonical NOT USED control text; generation is blocked');
      }
    }
    const unresolvedFields = scanUnresolvedContractFields(row.slug, sections).map((entry) =>
      isReferenceOnly && entry.classification !== 'intentional_future_event'
        ? { ...entry, classification: 'reference_only_nonoperative' as const, blockingScope: 'reference_only_nonoperative' as const, reason: 'Blank is nonoperative reference material in a NOT USED controlled form retained for regulatory framework documentation only.' }
        : entry
    );
    generated.push({ row, applicabilityReason: applicability.reason, classification: applicability.classification, sections, unresolvedFields, ...artifacts });
  }

  // C2A-R2: generation hard-fails before writing final artifacts when any populated document
  // carries pre-signing material blanks. The failure names document/slug, line, and blocking
  // classification; because this throws inside the generation transaction, zero generated
  // document rows and zero package manifest rows are committed for the attempt.
  const preSigningMaterial = generated.flatMap((document) => document.unresolvedFields.filter((entry) => entry.blockingScope === 'pre_signing_material').map((entry) => `${document.row.document_identifier}/${document.row.slug} [pre_signing_material/${entry.classification}]: ${entry.line.slice(0, 160)}`));
  if (preSigningMaterial.length) throw new Error(`pre-signing material fields remained unpopulated; generation fails closed (${preSigningMaterial.length} entries): ${preSigningMaterial.slice(0, 6).join(' | ')}`);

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
    unresolved_execution_blocker_count: document.unresolvedFields.filter((entry) => entry.classification === 'unresolved_legal_or_business_decision').length,
    intentional_future_event_blank_count: document.unresolvedFields.filter((entry) => entry.classification === 'intentional_future_event').length,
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
    cross_document_consistency: { validated: true, methodology: 'every applicable document contains the same canonical transaction-control section generated only from explicit payload field identifiers', issues: [] },
    source_record_references: { contractorId: transactionInput.contractor_id, programOptionId: transactionInput.program_option_id, tractorEquipmentUnitId: transactionInput.tractor_equipment_unit_id, trailerEquipmentUnitId: transactionInput.trailer_equipment_unit_id, businessConfigurationVersionId: transactionInput.payload.businessConfigurationSnapshot.configVersionId, ancillaryElectionIds: transactionInput.payload.ancillaryServiceElections.map((service) => service.electionId), ancillaryPriceVersionIds: transactionInput.payload.ancillaryServiceElections.map((service) => service.priceVersionId) },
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
  // R5-1 retention-first commit (CTO-adjudicated Option A, documents.ts template):
  // compliance-mode retention attaches before the referencing insert below and
  // strictly before this transaction commits, so a crash can never leave a
  // committed-reference-but-unretained object. A throw here rolls the transaction
  // back fail-closed; a later rollback yields an adjudicated-benign retained orphan.
  try {
    await commitDocumentObjectRetention(stored.storageKey, stored.sha256);
  } catch (error) {
    await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);
    throw error;
  }

  const documentObject = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,contract_instance_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,immutable_generated,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
     values($1,$2,$3,'contract_instance',$3,$4,$5,'application/zip',$6,$7,'confidential','contract_lifecycle',true,$8,'not_required',now(),'system-generated-artifact-scan-not-required-v1') returning id`,
    [input.organizationId,contract.contractor_id,input.contractInstanceId,stored.storageKey,`transaction-contract-package-${input.contractInstanceId}.zip`,zipBytes.length,stored.sha256,input.userId]
  );
  const assembly = await db.query<{ id: string }>(
    `insert into contract_package_assemblies(organization_id,contractor_id,contract_instance_id,transaction_input_id,package_name,status,manifest,manifest_sha256,package_document_id,created_by)
     values($1,$2,$3,$4,$5,'assembled',$6::jsonb,$7,$8,$9) returning id`,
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
  // C1-R6 congruence gate: a generated artifact may link into the legal checklist only when
  // the authoritative resolution marks that document applicable for this transaction.
  // not_applicable, not_yet_applicable, and awaiting_information documents are never promoted
  // to awaiting_internal_approval merely because a generated row exists.
  const applicableSlugs = new Set(
    legalWorkflow.resolution.documents
      .filter((item) => item.applicabilityStatus === 'applicable')
      .map((item) => item.slug)
  );
  for (const document of generated) {
    if (!applicableSlugs.has(document.row.slug)) {
      throw new Error(`generated document ${document.row.slug} is not applicable under the authoritative resolution; generation/checklist congruence is broken`);
    }
    const linked = await db.query<{ id: string }>(
      `update legal_required_document_instances rdi
          set generated_document_id=cgd.id,state='awaiting_internal_approval',updated_at=now()
         from contract_generated_documents cgd,legal_document_manifest_entries me,legal_workflow_instances wi
        where cgd.organization_id=$1 and cgd.contract_instance_id=$2 and cgd.slug=$3
          and me.organization_id=$1 and me.slug=cgd.slug
          and wi.organization_id=$1 and wi.id=$4 and rdi.organization_id=$1 and rdi.workflow_instance_id=wi.id and rdi.manifest_entry_id=me.id
        returning rdi.id`,
      [input.organizationId,input.contractInstanceId,document.row.slug,legalWorkflow.workflowInstanceId]
    );
    if (linked.rows[0]) {
      await db.query(
        `insert into legal_workflow_events(organization_id,workflow_instance_id,required_document_instance_id,event_type,actor_user_id,actor_type,event_payload)
         values($1,$2,$3,'generated_document_linked_to_legal_checklist',$4,'system',$5::jsonb)`,
        [input.organizationId,legalWorkflow.workflowInstanceId,linked.rows[0].id,input.userId,JSON.stringify({ slug: document.row.slug, state: 'awaiting_internal_approval', executionRemainsBlocked: true })]
      );
    }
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
