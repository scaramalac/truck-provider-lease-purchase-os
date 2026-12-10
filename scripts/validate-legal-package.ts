import './load-env';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { parseManagementDecisionWorkbook } from '@/lib/legal-package';

type InventoryEntry = { document_id: string; slug: string; title: string; version: string; generated_html_path: string; downloadable_docx_path: string };
type DocumentDataEntry = { slug: string; title: string; sections: { heading: string; body: string }[] };

function sha256(value: Buffer | string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function stripXml(value: string) {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

async function main() {
  const root = path.resolve(process.cwd(), 'legal-package');
  const inventory = JSON.parse(fs.readFileSync(path.join(root, 'document-inventory.json'), 'utf8')) as InventoryEntry[];
  const data = (JSON.parse(fs.readFileSync(path.join(root, 'documents-data.json'), 'utf8')) as { documents: DocumentDataEntry[] }).documents;
  const errors: string[] = [];
  const warnings: string[] = [];
  const rows = [];

  if (inventory.length !== 32) errors.push(`inventory count ${inventory.length}; expected 32`);
  const dataBySlug = new Map(data.map((entry) => [entry.slug, entry]));
  const bannedPatterns = [
    /\bAFC Transport\b/i,
    /\bHirschbach\b/i,
    /\bChatGPT\b/i,
    /\bOpenAI\b/i,
    /\bAI-generated\b/i,
    /\bdrafting note\b/i,
    /\brecommended alternative\b/i,
    /\bsuggested revision\b/i,
    /\bTODO\b/
  ];

  for (const entry of inventory) {
    const sections = dataBySlug.get(entry.slug)?.sections ?? [];
    const sourceText = sections.map((section) => `${section.heading}\n${section.body}`).join('\n');
    const htmlPath = path.join(root, 'documents', path.basename(entry.generated_html_path));
    const docxPath = path.join(root, 'documents', path.basename(entry.downloadable_docx_path));
    if (!sections.length) errors.push(`${entry.slug}: missing authoritative sections`);
    if (!fs.existsSync(htmlPath)) errors.push(`${entry.slug}: missing HTML rendition`);
    if (!fs.existsSync(docxPath)) errors.push(`${entry.slug}: missing DOCX rendition`);
    const html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
    const docx = fs.existsSync(docxPath) ? fs.readFileSync(docxPath) : Buffer.alloc(0);
    let docxText = '';
    if (docx.length) {
      const zip = await JSZip.loadAsync(docx);
      const xml = await zip.file('word/document.xml')?.async('string');
      if (!xml) errors.push(`${entry.slug}: DOCX missing word/document.xml`);
      else docxText = stripXml(xml);
    }
    for (const section of sections) {
      if (!html.includes(section.heading)) errors.push(`${entry.slug}: HTML missing section heading ${section.heading}`);
      if (docxText && !docxText.includes(section.heading)) errors.push(`${entry.slug}: DOCX missing section heading ${section.heading}`);
    }
    for (const pattern of bannedPatterns) {
      if (pattern.test(sourceText)) errors.push(`${entry.slug}: prohibited drafting/competitor/AI term matched ${pattern}`);
    }
    const businessInputs = (sourceText.match(/BUSINESS INPUT REQUIRED/g) ?? []).length;
    const blankFields = (sourceText.match(/\[____\]|\b____\b/g) ?? []).length;
    rows.push({
      document_id: entry.document_id,
      slug: entry.slug,
      title: entry.title,
      version: entry.version,
      html_sha256: sha256(html),
      docx_sha256: sha256(docx),
      section_count: sections.length,
      business_input_markers: businessInputs,
      blank_field_markers: blankFields,
      execution_blocked: businessInputs + blankFields > 0 || /EXECUTION BLOCKED/.test(sourceText),
      counsel_review_required: /COUNSEL REVIEW REQUIRED/.test(sourceText)
    });
  }

  const combined = data.map((entry) => entry.sections.map((section) => section.body).join('\n')).join('\n');
  const requiredCommercialTerms = ['77%', '70%', '$350', '$400', '$65', '$150', '$200', '$0.15', 'ten business days'];
  for (const term of requiredCommercialTerms) {
    if (!combined.includes(term)) errors.push(`approved commercial term missing from legal package source: ${term}`);
  }
  if (!/prepayment penalty[^.]*\$0|\$0[^.]*prepayment penalty/i.test(combined)) warnings.push('zero prepayment penalty is present but phrasing should receive counsel confirmation');

  const decisions = parseManagementDecisionWorkbook(fs.readFileSync(path.join(root, 'management-decision-workbook.html'), 'utf8'));
  if (decisions.length !== 171) errors.push(`decision workbook row count ${decisions.length}; expected 171`);

  const report = {
    generated_at: new Date().toISOString(),
    status: errors.length ? 'fail' : 'pass_with_execution_blockers',
    document_count: inventory.length,
    decision_row_count: decisions.length,
    errors,
    warnings,
    documents: rows,
    legal_quality_boundary: 'Automated consistency and drafting-hygiene validation only. This is not independent attorney approval and does not establish legal compliance.'
  };
  fs.mkdirSync(path.resolve(process.cwd(), 'build'), { recursive: true });
  fs.writeFileSync(path.resolve(process.cwd(), 'build', 'legal-validation.json'), `${JSON.stringify(report, null, 2)}\n`);
  if (errors.length) {
    console.error(`legal package validation failed: ${errors.length} errors`);
    process.exit(1);
  }
  console.log(`legal package validation passed with execution blockers: ${rows.length} documents, ${decisions.length} decision rows`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
