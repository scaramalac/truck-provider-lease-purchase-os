import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const read = (file) => ({ exists: fs.existsSync(file), buffer: fs.existsSync(file) ? fs.readFileSync(file) : null });

const groups = {
  sourceEnvelopeSchema: [
    {
      file: 'db/migrations/0001_foundation.sql',
      needles: [
        'create table integration_import_batches',
        'create table integration_import_rows',
        'file_sha256 text',
        'control_totals jsonb',
        'external_record_id text not null',
        'revision_identifier text not null default \'original\'',
        'correction_of_row_id uuid',
        'voided boolean not null default false',
        'payload_hash text not null',
        'unique (organization_id, provider, environment, entity_type, external_record_id, revision_identifier)'
      ]
    },
    {
      file: 'db/migrations/0014_integration_file_replay_protection.sql',
      needles: ['integration_import_batches_unique_file_replay', 'organization_id, provider, environment, file_sha256']
    },
    {
      file: 'db/migrations/0016_integration_hash_validation.sql',
      needles: ['integration_import_batches_file_sha256_format', 'integration_import_rows_payload_hash_format', '^[0-9a-f]{64}$']
    },
    {
      file: 'db/migrations/0060_integration_infrastructure_security_hardening.sql',
      needles: ['create table integration_entity_mappings', 'revision_identifier text not null default \'original\'', 'source_payload_hash', 'mapping_status']
    }
  ],
  freightTruthSchema: [
    {
      file: 'db/migrations/0041_settlement_freight_contract_reconciliation.sql',
      needles: [
        'create table if not exists freight_transactions',
        'provider text not null default \'synthetic\'',
        'external_record_id text not null',
        'revision_identifier text not null default \'original\'',
        'linehaul_cents bigint not null check (linehaul_cents >= 0)',
        'accessorial_cents bigint not null default 0 check (accessorial_cents >= 0)',
        'unique (organization_id, provider, contractor_id, external_record_id, revision_identifier)',
        'foreign key (voided_by_id, organization_id) references freight_transactions(id, organization_id)',
        'check (status <> \'void\' or voided_by_id is not null)',
        'alter table freight_transactions enable row level security',
        'alter table freight_transactions force row level security'
      ]
    }
  ],
  importRuntimeControls: [
    {
      file: 'lib/integrations/datatruck-import.ts',
      needles: [
        'duplicate external record/revision within file',
        'duplicate external record/revision already exists in an earlier import batch',
        'Import cannot be approved until validation and duplicate exceptions are resolved',
        'Import control totals do not reconcile to the validated row payload',
        'Mapping revision ${revision} for ${entityType} ${externalRecordId} requires approved immutable revision-lineage schema support',
        'Freight ${row.external_record_id} conflicts with existing imported payload; import does not overwrite freight records',
        'on conflict(organization_id,provider,contractor_id,external_record_id,revision_identifier) do nothing',
        'status in (\'validated\',\'needs_review\')',
        'integration.csv_import_previewed',
        'integration.csv_import_processed',
        'integration.csv_import_reviewed',
        'integration.csv_import_approved'
      ]
    },
    {
      file: 'lib/integrations/csv.ts',
      needles: [
        'integrationIdentityKey',
        'payloadHash',
        'controlTotals',
        'settlement_line: import processing is not implemented; failing closed rather than marking unimported rows linked',
        'delivery_document: required for freight_transaction settlement approval evidence'
      ]
    }
  ],
  tenancyControls: [
    {
      file: 'db/migrations/0021_contractor_internal_access_deny.sql',
      needles: ['integration_connections', 'integration_import_batches', 'integration_import_rows', 'tenant_internal_contractor_deny', 'app_actor_type() <> \'contractor\'']
    },
    {
      file: 'db/migrations/0042_freight_contractor_rls.sql',
      needles: ['freight_transactions', 'app_current_organization_id', 'app_current_contractor_id']
    }
  ]
};

const files = {};
for (const rows of Object.values(groups)) {
  for (const row of rows) files[row.file] = read(row.file);
}

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static implementing-surface inventory only; presence is not runtime proof and absence of correction machinery is not itself a runtime defect claim',
  groups: {}
};

let totalMissingFiles = 0;
let totalMissingNeedles = 0;
for (const [group, rows] of Object.entries(groups)) {
  result.groups[group] = rows.map(({ file, needles }) => {
    const entry = files[file];
    if (!entry.exists) {
      totalMissingFiles += 1;
      return { file, exists: false, missingNeedles: needles };
    }
    const text = entry.buffer.toString('utf8');
    const lower = text.toLowerCase();
    const lines = text.split(/\r?\n/);
    const hits = {};
    const missingNeedles = [];
    for (const needle of needles) {
      if (!lower.includes(needle.toLowerCase())) {
        missingNeedles.push(needle);
        continue;
      }
      hits[needle] = lines.flatMap((line, index) => line.toLowerCase().includes(needle.toLowerCase()) ? [index + 1] : []).slice(0, 10);
    }
    totalMissingNeedles += missingNeedles.length;
    return { file, exists: true, sha256: sha256(entry.buffer), bytes: entry.buffer.length, hits, missingNeedles };
  });
}

const importText = files['lib/integrations/datatruck-import.ts'].buffer.toString('utf8');
const foundationText = files['db/migrations/0001_foundation.sql'].buffer.toString('utf8');
const freightMigrationText = files['db/migrations/0041_settlement_freight_contract_reconciliation.sql'].buffer.toString('utf8');

const correctionSchemaNeedles = ['correction_of_row_id', 'correction_candidate', 'voided boolean'];
const correctionRuntimeUse = {
  schemaFieldsPresent: correctionSchemaNeedles.every((needle) => foundationText.includes(needle)),
  correctionOfRowRuntimeUses: (importText.match(/correction_of_row_id/g) ?? []).length,
  correctionCandidateRuntimeUses: (importText.match(/correction_candidate/g) ?? []).length,
  importRowVoidedRuntimeUses: (importText.match(/\bvoided\b/g) ?? []).length,
  revisionUnsupportedFailClosed: importText.includes('requires approved immutable revision-lineage schema support')
};

const mappingMigrationText = files['db/migrations/0060_integration_infrastructure_security_hardening.sql'].buffer.toString('utf8');
const mappingRevisionSupport = {
  mappingUniqueOmitsRevisionIdentifier: mappingMigrationText.includes('unique (organization_id, provider, environment, entity_type, external_record_id)'),
  revisionColumnPresent: mappingMigrationText.includes('revision_identifier text not null default \'original\''),
  runtimeRejectsDivergentRevision: importText.includes('requires approved immutable revision-lineage schema support'),
  supportsMultiRevisionLineage: false
};
mappingRevisionSupport.supportsMultiRevisionLineage = mappingRevisionSupport.revisionColumnPresent && !mappingRevisionSupport.mappingUniqueOmitsRevisionIdentifier && !mappingRevisionSupport.runtimeRejectsDivergentRevision;

const voidAssignmentMatch = importText.match(/update freight_transactions set status='void',voided_by_id=\$1[\s\S]{0,400}?\[input\.actorUserId, input\.organizationId/);
const voidedByForeignKeyTargetsFreight = freightMigrationText.includes('foreign key (voided_by_id, organization_id) references freight_transactions(id, organization_id)');
const voidPathStaticConsistency = {
  voidedByForeignKeyTargetsFreight,
  runtimePassesActorUserIdToVoidedById: Boolean(voidAssignmentMatch),
  consistent: voidedByForeignKeyTargetsFreight ? !voidAssignmentMatch : null,
  note: 'static type/lineage consistency check only; no DB execution performed locally'
};

result.crossChecks = {
  correctionRuntimeUse,
  mappingRevisionSupport,
  voidPathStaticConsistency
};
result.summary = {
  totalMissingFiles,
  totalMissingNeedles,
  surfaceScanPass: totalMissingFiles === 0 && totalMissingNeedles === 0,
  correctionRuntimeUsePresent: correctionRuntimeUse.correctionOfRowRuntimeUses > 0 || correctionRuntimeUse.correctionCandidateRuntimeUses > 0 || correctionRuntimeUse.importRowVoidedRuntimeUses > 0,
  mappingRevisionSupportPresent: mappingRevisionSupport.supportsMultiRevisionLineage,
  voidPathStaticConsistencyPass: voidPathStaticConsistency.consistent === true
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-data-truth-static-surfaces.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-data-truth-static-surfaces.json', surfaceScanPass: result.summary.surfaceScanPass, correctionRuntimeUsePresent: result.summary.correctionRuntimeUsePresent, voidPathStaticConsistencyPass: result.summary.voidPathStaticConsistencyPass, totalMissingFiles, totalMissingNeedles }));
