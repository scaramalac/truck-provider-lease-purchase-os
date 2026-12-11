import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { PoolClient } from 'pg';
import { renderSectionsPdf } from '@/lib/pdf-renderer';

type InventoryEntry = {
  document_id: string;
  slug: string;
  title: string;
  category: string;
  source_path?: string;
  generated_html_path?: string;
  downloadable_docx_path?: string;
  version: string;
  status: string;
  effective_date?: string;
  counsel_review_status?: string;
  incorporated_exhibits?: string[];
  cross_references?: string[];
  execution_scope?: string;
  parties?: string;
  document_type?: string;
};

type DocumentDataEntry = {
  slug: string;
  title: string;
  category: string;
  purpose?: string;
  sections?: { heading: string; body: string }[];
};

function sha256Bytes(bytes: Buffer | string) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function legalPackageRoot() {
  return path.resolve(process.cwd(), 'legal-package');
}

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function stripTags(value: string) {
  return decodeEntities(value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
}

export function parseManagementDecisionWorkbook(html: string) {
  const rows: {
    identifier: string; documentIdentifier: string; documentTitle: string; section: string; field: string;
    category: string; requiredEvidence: string; responsible: string; validation: string; blocksCounsel: boolean; blocksExecution: boolean;
  }[] = [];
  for (const rowMatch of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...rowMatch[1]!.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => stripTags(cell[1]!));
    if (cells.length < 10 || !/^PH-\d+/.test(cells[0]!)) continue;
    rows.push({
      identifier: cells[0]!,
      documentIdentifier: cells[1]!,
      documentTitle: cells[2]!,
      section: cells[3]!,
      field: cells[4]!,
      category: cells[5]!,
      requiredEvidence: cells[6]!,
      responsible: cells[7]!,
      validation: cells[8]!,
      blocksCounsel: cells[9] === 'True',
      blocksExecution: cells[10] === 'True'
    });
  }
  return rows;
}

export async function importLegalPackage(db: PoolClient, organizationId: string, actorUserId?: string) {
  const root = legalPackageRoot();
  const inventory = JSON.parse(fs.readFileSync(path.join(root, 'document-inventory.json'), 'utf8')) as InventoryEntry[];
  const documentData = (JSON.parse(fs.readFileSync(path.join(root, 'documents-data.json'), 'utf8')) as { documents: DocumentDataEntry[] }).documents;
  const dataBySlug = new Map(documentData.map((entry) => [entry.slug, entry]));
  const templateIds = new Map<string, string>();

  for (const entry of inventory) {
    const data = dataBySlug.get(entry.slug);
    const htmlFilename = entry.generated_html_path ? path.basename(entry.generated_html_path) : `${entry.slug}.html`;
    const docxFilename = entry.downloadable_docx_path ? path.basename(entry.downloadable_docx_path) : `${entry.slug}.docx`;
    const html = fs.readFileSync(path.join(root, 'documents', htmlFilename), 'utf8');
    const docx = fs.readFileSync(path.join(root, 'documents', docxFilename));
    const sections = data?.sections ?? [];
    if (!sections.length) throw new Error(`missing authoritative sections for ${entry.slug}`);
    const sourceHash = sha256Bytes(JSON.stringify({ entry, sections }));
    const documentClassification = /internal policy or checklist/i.test(entry.document_type ?? '')
      ? 'internal_policy'
      : /contractor disclosure/i.test(entry.document_type ?? '')
        ? 'contractor_disclosure'
        : /administrative form/i.test(entry.document_type ?? '')
          ? 'administrative_form'
          : 'operative_agreement';
    const template = await db.query<{ id: string }>(
      `insert into legal_document_templates(organization_id,document_identifier,slug,title,category,purpose,execution_scope,parties,status,source_path,source_hash,document_classification)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       on conflict(organization_id,slug) do update set
         document_identifier=excluded.document_identifier,title=excluded.title,category=excluded.category,purpose=excluded.purpose,
         execution_scope=excluded.execution_scope,parties=excluded.parties,status=excluded.status,source_path=excluded.source_path,
         source_hash=excluded.source_hash,document_classification=excluded.document_classification,updated_at=now()
       returning id`,
      [organizationId, entry.document_id, entry.slug, entry.title, entry.category, data?.purpose ?? null, entry.execution_scope ?? null, entry.parties ?? null, entry.status, entry.source_path ?? null, sourceHash, documentClassification]
    );
    const templateId = template.rows[0]!.id;
    templateIds.set(entry.slug, templateId);

    const htmlHash = sha256Bytes(html);
    const docxHash = sha256Bytes(docx);
    const pdf = await renderSectionsPdf(entry.title, sections);
    const pdfHash = sha256Bytes(pdf);
    await db.query(
      `insert into legal_document_versions(organization_id,template_id,version,status,counsel_review_status,html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,source_sections,source_hash,immutable,created_by)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,true,$14)
       on conflict(organization_id,template_id,version) do nothing`,
      [organizationId, templateId, entry.version, entry.status, entry.counsel_review_status ?? 'COUNSEL REVIEW REQUIRED', html, htmlHash, docx, docxHash, pdf, pdfHash, JSON.stringify(sections), sourceHash, actorUserId ?? null]
    );
    const version = await db.query<{ id: string; html_sha256: string; docx_sha256: string }>(
      `select id,html_sha256,docx_sha256 from legal_document_versions where organization_id=$1 and template_id=$2 and version=$3`,
      [organizationId, templateId, entry.version]
    );
    const versionRow = version.rows[0];
    if (!versionRow) throw new Error(`legal version import failed for ${entry.slug}`);
    if (versionRow.html_sha256 !== htmlHash || versionRow.docx_sha256 !== docxHash) {
      throw new Error(`immutable legal version content mismatch for ${entry.slug} ${entry.version}`);
    }
    await db.query(
      `update legal_document_versions set pdf_bytes=$1,pdf_sha256=$2 where organization_id=$3 and id=$4 and pdf_bytes is null`,
      [pdf, pdfHash, organizationId, versionRow.id]
    );
    await db.query(
      `update legal_document_templates set current_version_id=$1 where organization_id=$2 and id=$3`,
      [versionRow.id, organizationId, templateId]
    );
  }

  for (const entry of inventory) {
    const templateId = templateIds.get(entry.slug);
    if (!templateId) continue;
    const dependencies = [
      ...(entry.cross_references ?? []).map((slug) => ({ slug, type: 'cross_reference' })),
      ...(entry.incorporated_exhibits ?? []).map((slug) => ({ slug, type: 'incorporated_exhibit' }))
    ];
    for (const dependency of dependencies) {
      const dependsOn = templateIds.get(dependency.slug);
      if (!dependsOn || dependsOn === templateId) continue;
      await db.query(
        `insert into legal_document_dependencies(organization_id,template_id,depends_on_template_id,dependency_type,required)
         values($1,$2,$3,$4,true) on conflict do nothing`,
        [organizationId, templateId, dependsOn, dependency.type]
      );
    }
  }

  const workbook = fs.readFileSync(path.join(root, 'management-decision-workbook.html'), 'utf8');
  const decisions = parseManagementDecisionWorkbook(workbook);
  for (const decision of decisions) {
    const description = `${decision.documentTitle} — ${decision.section}: ${decision.field}. Validation: ${decision.validation}`;
    await db.query(
      `insert into management_decisions(organization_id,decision_identifier,document_identifier,affected_agreements,affected_workflows,description,category,responsible_approver,required_evidence,legal_significance,financial_significance,available_alternatives,recommended_resolution,status,execution_blocking)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'not_assessed','[]',$11,'open',$12)
       on conflict(organization_id,decision_identifier) do update set
         affected_agreements=excluded.affected_agreements,affected_workflows=excluded.affected_workflows,description=excluded.description,
         category=excluded.category,responsible_approver=excluded.responsible_approver,required_evidence=excluded.required_evidence,
         legal_significance=excluded.legal_significance,recommended_resolution=excluded.recommended_resolution,execution_blocking=excluded.execution_blocking,updated_at=now()`,
      [
        organizationId,
        decision.identifier,
        decision.documentIdentifier,
        [decision.documentTitle],
        ['contract_preparation'],
        description,
        decision.category,
        decision.responsible,
        decision.requiredEvidence,
        decision.blocksCounsel ? 'blocks_counsel_review' : 'counsel_review_not_blocked',
        decision.blocksExecution ? 'Resolve through documented evidence and applicable approval before execution.' : 'Validate before execution.',
        decision.blocksExecution
      ]
    );
  }
  return { templates: inventory.length, decisions: decisions.length };
}
