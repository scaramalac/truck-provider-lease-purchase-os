'use server';

import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import JSZip from 'jszip';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { storeDocumentBytes } from '@/lib/storage';
import { safeFilename } from '@/lib/legal-document-access';

function sha256(value: string | Buffer) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export async function createDraftContractAction(formData: FormData) {
  const contractorId = String(formData.get('contractorId') ?? '');
  const programCode = String(formData.get('programCode') ?? '');
  if (!contractorId || !programCode) redirect('/lease-agreements?error=missing');
  const context = await requireManagementContext('contracts.draft');
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contractor = await db.query(`select id from contractors where organization_id=$1 and id=$2 and synthetic=true`, [context.organizationId, contractorId]);
    const config = await db.query<{ id: string; version: string }>(`select id,version from business_config_versions where organization_id=$1 and status='approved_for_modeling' order by created_at desc limit 1`, [context.organizationId]);
    const program = await db.query(
      `select po.id from program_options po join business_config_versions bcv on bcv.id=po.config_version_id and bcv.organization_id=po.organization_id where po.organization_id=$1 and bcv.id=$2 and po.code=$3`,
      [context.organizationId, config.rows[0]?.id ?? '', programCode]
    );
    if (!contractor.rows[0] || !config.rows[0] || !program.rows[0]) return null;
    const inputHash = sha256(JSON.stringify({ contractorId, programCode, configVersion: config.rows[0].id, synthetic: true }));
    const inserted = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
       values($1,$2,$3,'1.0.0-final-form-pending-counsel-2026-12-09','counsel_unresolved','draft',$4,false,true) returning id`,
      [context.organizationId, contractorId, config.rows[0].id, inputHash]
    );
    return { id: inserted.rows[0]!.id, inputHash };
  });
  if (!result) redirect('/lease-agreements?error=invalid');
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contract.draft_created', entityType: 'contract_instance', entityId: result.id, afterHash: result.inputHash, afterReference: { programCode, synthetic: true } });
  redirect('/lease-agreements?created=1');
}

export async function assembleContractPackageAction(formData: FormData) {
  const contractInstanceId = String(formData.get('contractInstanceId') ?? '');
  if (!contractInstanceId) redirect('/lease-agreements?error=missing');
  const context = await requireManagementContext('contracts.generate');
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const contract = await db.query<{ id: string; contractor_id: string; status: string }>(
      `select id,contractor_id,status from contract_instances where organization_id=$1 and id=$2 and synthetic=true`,
      [context.organizationId, contractInstanceId]
    );
    if (!contract.rows[0]) return null;
    const versions = await db.query<{ id: string; document_identifier: string; slug: string; title: string; version: string; html_content: string; html_sha256: string; docx_bytes: Buffer; docx_sha256: string; pdf_bytes: Buffer | null; pdf_sha256: string | null }>(
      `select v.id,t.document_identifier,t.slug,t.title,v.version,v.html_content,v.html_sha256,v.docx_bytes,v.docx_sha256,v.pdf_bytes,v.pdf_sha256
         from legal_document_versions v join legal_document_templates t on t.current_version_id=v.id and t.organization_id=v.organization_id
        where v.organization_id=$1 order by t.document_identifier`,
      [context.organizationId]
    );
    if (versions.rows.length !== 35) throw new Error('contract package requires exactly 35 current legal templates');
    const zip = new JSZip();
    const manifest = versions.rows.map((row) => ({
      document_identifier: row.document_identifier,
      slug: row.slug,
      title: row.title,
      version: row.version,
      html_sha256: row.html_sha256,
      docx_sha256: row.docx_sha256,
      pdf_sha256: row.pdf_sha256,
      approval_status: 'pending counsel/business approval; blank template not executable'
    }));
    for (const row of versions.rows) {
      const base = `${row.document_identifier}-${safeFilename(row.slug)}`;
      zip.file(`${base}.html`, row.html_content);
      zip.file(`${base}.docx`, row.docx_bytes);
      if (row.pdf_bytes) zip.file(`${base}.pdf`, row.pdf_bytes);
    }
    zip.file('manifest.json', `${JSON.stringify({ contract_instance_id: contractInstanceId, generated_at: new Date().toISOString(), synthetic: true, executable: false, documents: manifest }, null, 2)}\n`);
    const bytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    const zipHash = sha256(bytes);
    const manifestHash = sha256(JSON.stringify(manifest));
    const stored = await storeDocumentBytes(context.organizationId, bytes);
    const documentObject = await db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,contract_instance_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,immutable_generated,uploaded_by)
       values($1,$2,$3,'contract_instance',$3,$4,$5,'application/zip',$6,$7,'confidential','contract_lifecycle',true,$8) returning id`,
      [context.organizationId, contract.rows[0].contractor_id, contractInstanceId, stored.storageKey, `contract-package-${contractInstanceId}.zip`, bytes.length, stored.sha256, context.session.userId]
    );
    const assembly = await db.query<{ id: string }>(
      `insert into contract_package_assemblies(organization_id,contractor_id,contract_instance_id,package_name,status,manifest,manifest_sha256,package_document_id,created_by)
       values($1,$2,$3,'35-document synthetic contract package','assembled',$4,$5,$6,$7) returning id`,
      [context.organizationId, contract.rows[0].contractor_id, contractInstanceId, JSON.stringify({ documents: manifest, zip_sha256: zipHash }), manifestHash, documentObject.rows[0]!.id, context.session.userId]
    );
    await db.query(`update contract_instances set rendered_hash=$1 where organization_id=$2 and id=$3`, [manifestHash, context.organizationId, contractInstanceId]);
    return { assemblyId: assembly.rows[0]!.id, documentObjectId: documentObject.rows[0]!.id, zipHash, contractInstanceId };
  });
  if (!result) redirect('/lease-agreements?error=invalid');
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'contract.package_assembled', entityType: 'contract_instance', entityId: contractInstanceId, afterHash: result.zipHash, afterReference: { assemblyId: result.assemblyId, documentObjectId: result.documentObjectId, synthetic: true } });
  redirect('/lease-agreements?assembled=1');
}
