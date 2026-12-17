import fs from 'node:fs';
import crypto from 'node:crypto';
import type { PoolClient } from 'pg';
import { legalResolutionHash, resolveLegalChecklist, type LegalManifest, type LegalTransactionFacts } from './rules-engine';
import { deriveLegalTransactionFacts, type LegalFactProvenance } from './fact-derivation';

type Db = Pick<PoolClient, 'query'>;

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function loadLegalManifest(): { manifest: LegalManifest; manifestHash: string; raw: string } {
  const raw = fs.readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8');
  return { manifest: JSON.parse(raw) as LegalManifest, manifestHash: sha256(raw), raw };
}

export async function upsertLegalWorkflowFoundation(db: Db, organizationId: string, createdBy?: string | null) {
  const { manifest, manifestHash } = loadLegalManifest();
  const configHash = legalResolutionHash({ lifecycleStages: manifest.lifecycleStages, manifestVersion: manifest.manifestVersion, manifestHash });

  const definition = await db.query<{ id: string }>(
    `insert into legal_workflow_definitions(organization_id,code,name,status)
     values($1,'PHASE11_LEGAL_LIFECYCLE','Phase 11 legal document lifecycle','approved_for_synthetic_modeling')
     on conflict(organization_id,code) do update set name=excluded.name,status='approved_for_synthetic_modeling',updated_at=now()
     returning id`,
    [organizationId]
  );
  const definitionId = definition.rows[0]!.id;
  const existingVersion = await db.query<{ id: string; version_number: number; config_hash: string }>(
    `select id,version_number,config_hash from legal_workflow_versions where organization_id=$1 and workflow_definition_id=$2 order by version_number desc limit 1`,
    [organizationId, definitionId]
  );
  let workflowVersionId: string;
  const versionConfiguration = {
    executionActivation: 'blocked_not_approved',
    generatedFrom: 'phase11-legal-document-manifest',
    manifestHash,
    manifestSnapshot: manifest
  };
  if (!existingVersion.rows[0] || existingVersion.rows[0]!.config_hash !== configHash) {
    const versionNumber = (existingVersion.rows[0]?.version_number ?? 0) + 1;
    const insertedVersion = await db.query<{ id: string }>(
      `insert into legal_workflow_versions(organization_id,workflow_definition_id,version_number,status,lifecycle_stages,stage_gate_configuration,config_hash,immutable,created_by)
       values($1,$2,$3,'approved_for_synthetic_modeling',$4::jsonb,$5::jsonb,$6,true,$7)
       returning id`,
      [organizationId, definitionId, versionNumber, JSON.stringify(manifest.lifecycleStages), JSON.stringify(versionConfiguration), configHash, createdBy ?? null]
    );
    workflowVersionId = insertedVersion.rows[0]!.id;
  } else {
    workflowVersionId = existingVersion.rows[0]!.id;
  }
  await db.query(`update legal_workflow_definitions set current_version_id=$3,updated_at=now() where organization_id=$1 and id=$2 and current_version_id is distinct from $3`, [organizationId, definitionId, workflowVersionId]);

  const entryIds = new Map<string, string>();
  for (const document of manifest.documents) {
    const template = await db.query<{ id: string; current_version_id: string | null }>(
      `select id,current_version_id from legal_document_templates where organization_id=$1 and slug=$2 limit 1`,
      [organizationId, document.slug]
    );
    const inserted = await db.query<{ id: string }>(
      `insert into legal_document_manifest_entries(
         organization_id,manifest_version,document_identifier,slug,title,template_id,template_version_id,current_version,category,document_type,
         lifecycle_stage,signing_stage,delivery_stage,required_status,applicability_rule,applicability_confidence,signature_requirement,required_signatories,
         electronic_signature_eligibility,dependencies,blocking_exceptions,execution_blocking_effect,approval_status,source_manifest_hash
       ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,$17,$18::jsonb,$19,$20::jsonb,$21::jsonb,$22,$23::jsonb,$24)
       on conflict(organization_id,document_identifier,manifest_version) do update set
         slug=excluded.slug,title=excluded.title,template_id=excluded.template_id,template_version_id=excluded.template_version_id,current_version=excluded.current_version,
         category=excluded.category,document_type=excluded.document_type,lifecycle_stage=excluded.lifecycle_stage,signing_stage=excluded.signing_stage,
         delivery_stage=excluded.delivery_stage,required_status=excluded.required_status,applicability_rule=excluded.applicability_rule,
         applicability_confidence=excluded.applicability_confidence,signature_requirement=excluded.signature_requirement,required_signatories=excluded.required_signatories,
         electronic_signature_eligibility=excluded.electronic_signature_eligibility,dependencies=excluded.dependencies,blocking_exceptions=excluded.blocking_exceptions,
         execution_blocking_effect=excluded.execution_blocking_effect,approval_status=excluded.approval_status,source_manifest_hash=excluded.source_manifest_hash,updated_at=now()
       returning id`,
      [
        organizationId,
        manifest.manifestVersion,
        document.documentId,
        document.slug,
        document.title,
        template.rows[0]?.id ?? null,
        template.rows[0]?.current_version_id ?? null,
        document.currentVersion,
        document.category,
        document.documentType,
        document.lifecycleStage,
        document.signingStage,
        document.deliveryStage,
        document.requiredStatus,
        JSON.stringify(document.applicabilityRule),
        document.applicabilityConfidence,
        document.signatureRequirement,
        JSON.stringify(document.requiredSignatories),
        document.electronicSignatureEligibility,
        JSON.stringify(document.dependencies),
        JSON.stringify(document.blockingExceptions),
        document.executionBlockingEffect,
        JSON.stringify(document.approvalStatus),
        manifestHash
      ]
    );
    entryIds.set(document.documentId, inserted.rows[0]!.id);
  }

  let dependencyCount = 0;
  const documentById = new Map(manifest.documents.map((document) => [document.documentId, document]));
  for (const document of manifest.documents) {
    for (const dependency of document.dependencies) {
      if (!dependency.referencedDocumentId || !documentById.has(dependency.referencedDocumentId)) continue;
      await db.query(
        `insert into legal_document_dependency_rules(organization_id,manifest_entry_id,depends_on_manifest_entry_id,dependency_type,required,blocking_effect)
         values($1,$2,$3,$4,true,'execution_blocked_until_dependency_complete')
         on conflict(organization_id,manifest_entry_id,depends_on_manifest_entry_id,dependency_type) do nothing`,
        [organizationId, entryIds.get(document.documentId), entryIds.get(dependency.referencedDocumentId), dependency.dependencyType]
      );
      dependencyCount += 1;
    }
  }

  return { definitionId, workflowVersionId, manifestHash, entryCount: entryIds.size, dependencyCount, entryIds };
}

function initialDocumentState(requiredStatus: string): string {
  if (requiredStatus === 'not_applicable' || requiredStatus === 'internal_only') return 'not_applicable';
  if (requiredStatus === 'not_yet_applicable') return 'not_yet_applicable';
  if (requiredStatus === 'awaiting_information') return 'awaiting_information';
  return 'required';
}

export async function syncLegalWorkflowChecklist(db: Db, input: {
  organizationId: string;
  contractorId: string;
  contractInstanceId?: string | null;
  facts: LegalTransactionFacts;
  factProvenance?: LegalFactProvenance[];
  missingFactSources?: string[];
  createdBy?: string | null;
}) {
  const foundation = await upsertLegalWorkflowFoundation(db, input.organizationId, input.createdBy ?? null);
  const { manifest } = loadLegalManifest();
  const resolution = resolveLegalChecklist(manifest, input.facts);
  const factsHash = legalResolutionHash(input.facts);

  const instance = await db.query<{ id: string }>(
    `insert into legal_workflow_instances(organization_id,contractor_id,contract_instance_id,workflow_version_id,status,current_stage,transaction_facts,transaction_facts_hash,fact_provenance,missing_fact_sources,created_by)
     values($1,$2,$3,$4,'blocked','application_initial_disclosures',$5::jsonb,$6,$7::jsonb,$8::jsonb,$9)
     on conflict(organization_id,contractor_id,contract_instance_key,workflow_version_id) do update set
       transaction_facts=excluded.transaction_facts,transaction_facts_hash=excluded.transaction_facts_hash,fact_provenance=excluded.fact_provenance,missing_fact_sources=excluded.missing_fact_sources,status='blocked',updated_at=now()
     returning id`,
    [input.organizationId, input.contractorId, input.contractInstanceId ?? null, foundation.workflowVersionId, JSON.stringify(input.facts), factsHash, JSON.stringify(input.factProvenance ?? []), JSON.stringify(input.missingFactSources ?? []), input.createdBy ?? null]
  );
  const workflowInstanceId = instance.rows[0]!.id;

  for (const stage of manifest.lifecycleStages) {
    await db.query(
      `insert into legal_workflow_stage_instances(organization_id,workflow_instance_id,stage_code,status,blocking_reasons)
       values($1,$2,$3,'blocked',$4::jsonb)
       on conflict(organization_id,workflow_instance_id,stage_code) do nothing`,
      [input.organizationId, workflowInstanceId, stage, JSON.stringify(stage === 'application_initial_disclosures' ? resolution.workflowBlockers.map((blocker) => blocker.blockerId) : [])]
    );
  }

  let upsertedDocuments = 0;
  for (const item of resolution.documents) {
    const manifestEntryId = foundation.entryIds.get(item.documentId);
    if (!manifestEntryId) throw new Error(`manifest entry missing for ${item.documentId}`);
    const itemHash = legalResolutionHash({ item, factsHash, manifestVersion: manifest.manifestVersion });
    await db.query(
      `insert into legal_required_document_instances(
         organization_id,workflow_instance_id,contractor_id,manifest_entry_id,requirement_status,applicability_reason,not_applicable_reason,state,execution_blocked,blocking_exceptions,resolution_hash
       ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11)
       on conflict(organization_id,workflow_instance_id,manifest_entry_id) do update set
         requirement_status=excluded.requirement_status,applicability_reason=excluded.applicability_reason,not_applicable_reason=excluded.not_applicable_reason,
         state=case
           when legal_required_document_instances.generated_document_id is not null then legal_required_document_instances.state
           when excluded.state = 'required' then 'required'
           else excluded.state
         end,
         execution_blocked=excluded.execution_blocked,blocking_exceptions=excluded.blocking_exceptions,resolution_hash=excluded.resolution_hash,updated_at=now()`,
      [
        input.organizationId,
        workflowInstanceId,
        input.contractorId,
        manifestEntryId,
        item.requiredStatus,
        item.applicabilityReason,
        ['not_applicable','not_yet_applicable','internal_only'].includes(item.requiredStatus) ? item.applicabilityReason : null,
        initialDocumentState(item.requiredStatus),
        item.executionBlocked,
        JSON.stringify(item.blockingExceptions),
        itemHash
      ]
    );
    upsertedDocuments += 1;
  }

  const existingEvent = await db.query<{ id: string }>(
    `select id from legal_workflow_events where organization_id=$1 and workflow_instance_id=$2 and event_type='checklist_resolved' and event_payload->>'resolutionHash'=$3 limit 1`,
    [input.organizationId, workflowInstanceId, resolution.resolutionHash]
  );
  if (!existingEvent.rows[0]) {
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'checklist_resolved',$3,'system',$4::jsonb)`,
      [input.organizationId, workflowInstanceId, input.createdBy ?? null, JSON.stringify({ resolutionHash: resolution.resolutionHash, counts: resolution.counts, workflowBlockers: resolution.workflowBlockers })]
    );
  }

  return { workflowInstanceId, resolution, upsertedDocuments, workflowVersionId: foundation.workflowVersionId };
}

export async function syncLegalWorkflowChecklistFromAuthoritativeFacts(db: Db, input: {
  organizationId: string;
  contractorId: string;
  contractInstanceId?: string | null;
  createdBy?: string | null;
}) {
  const derived = await deriveLegalTransactionFacts(db, input.organizationId, input.contractorId, input.contractInstanceId);
  const synced = await syncLegalWorkflowChecklist(db, {
    ...input,
    facts: derived.facts,
    factProvenance: derived.provenance,
    missingFactSources: derived.missingSources
  });
  if (derived.missingSources.length > 0) {
    await db.query(
      `insert into legal_workflow_events(organization_id,workflow_instance_id,event_type,actor_user_id,actor_type,event_payload)
       values($1,$2,'authoritative_fact_sources_incomplete',$3,'system',$4::jsonb)`,
      [input.organizationId, synced.workflowInstanceId, input.createdBy ?? null, JSON.stringify({ missingSources: derived.missingSources })]
    );
  }
  return { ...synced, derived };
}
