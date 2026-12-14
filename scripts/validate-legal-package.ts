import './load-env';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { parseManagementDecisionWorkbook } from '@/lib/legal-package';
import { compareAllRenditions } from '@/lib/legal-parity';
import { validateLegalCrossReferences } from '@/lib/legal-xref';
import { renderSectionsPdf } from '@/lib/pdf-renderer';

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

  if (inventory.length !== 41) errors.push(`inventory count ${inventory.length}; expected 41`);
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
    if (docx.length && sections.length) {
      const pdf = await renderSectionsPdf(entry.title, sections);
      const parityIssues = await compareAllRenditions({ slug: entry.slug, title: entry.title, sections, html, docx, pdf });
      for (const issue of parityIssues.slice(0, 25)) errors.push(issue.detail);
      if (parityIssues.length > 25) errors.push(`${entry.slug}: ${parityIssues.length - 25} additional substantive parity issues omitted from report`);
    }
    for (const pattern of bannedPatterns) {
      if (pattern.test(sourceText)) errors.push(`${entry.slug}: prohibited drafting/competitor/AI term matched ${pattern}`);
    }
    const controlBody = sections[0]?.body ?? '';
    for (const [label, expected] of [
      ['Document ID', entry.document_id],
      ['Version', entry.version],
      ['Status', (entry as InventoryEntry & { status: string }).status],
      ['Last reviewed date', (entry as InventoryEntry & { last_reviewed_date?: string }).last_reviewed_date ?? ''],
      ['Counsel-review status', (entry as InventoryEntry & { counsel_review_status?: string }).counsel_review_status ?? 'COUNSEL REVIEW REQUIRED']
    ] as const) {
      if (!controlBody.includes(`${label}: ${expected}`)) errors.push(`${entry.slug}: document-control ${label} does not match inventory metadata`);
    }
    const businessInputs = (sourceText.match(/BUSINESS INPUT REQUIRED/g) ?? []).length;
    const blankFields = (sourceText.match(/\[____\]|\b____\b/g) ?? []).length;
    const documentTypeMatch = sourceText.match(/Document type: ([^.]+)\./);
    if (!documentTypeMatch) errors.push(`${entry.slug}: missing explicit document type classification`);
    const internalOnly = /internal policy or checklist/i.test(documentTypeMatch?.[1] ?? '');
    if (!internalOnly && /execution generation disabled|internal approver|software catalog|the system must|workflow controls|database migration|application module/i.test(sourceText)) {
      errors.push(`${entry.slug}: operative/disclosure/form document contains software or internal implementation language`);
    }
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
      document_type: documentTypeMatch?.[1] ?? null,
      execution_blocked: businessInputs + blankFields > 0 || /EXECUTION BLOCKED|execution is blocked/i.test(sourceText),
      counsel_review_required: /COUNSEL REVIEW REQUIRED/.test(sourceText)
    });
  }

  const combined = data.map((entry) => entry.sections.map((section) => section.body).join('\n')).join('\n');
  const requiredCommercialTerms = ['77%', '70%', '$350', '$400', '$65', '$150', '$200', '$0.15', 'ten business days'];
  for (const term of requiredCommercialTerms) {
    if (!combined.includes(term)) errors.push(`approved commercial term missing from legal package source: ${term}`);
  }
  const requiredConsistencyTerms = ['IFTA', 'physical damage', 'occupational accident', 'non-trucking liability', 'Form 2290', 'New York HUT', 'Kentucky KYU', 'New Mexico weight-distance', 'Oregon weight-mile', 'oversize', 'maintenance', 'rental equipment', 'Indiana', 'Illinois', 'independent equipment lessor', 'escrow', 'reserve', 'retaliation', 'title transfer'];
  for (const term of requiredConsistencyTerms) {
    if (!combined.toLowerCase().includes(term.toLowerCase())) errors.push(`required consistency topic missing from legal package source: ${term}`);
  }
  const supplementalTypes: Record<string, string> = {
    'ifta-administration-service-addendum': 'operative legal agreement',
    'supplemental-insurance-participation-disclosure': 'contractor disclosure',
    'indiana-relocation-governance-checklist': 'internal policy or checklist',
    'optional-services-election-disclosure': 'contractor disclosure',
    'ancillary-tax-permit-maintenance-rental-terms': 'operative legal agreement schedule',
    'equipment-purchase-agreement': 'operative legal agreement',
    'equipment-financing-cost-payment-disclosure': 'contractor disclosure',
    'contractor-equipment-financing-election-acknowledgment': 'contractor disclosure',
    'equipment-default-cure-repossession-disposition-procedure': 'operative legal agreement schedule'
  };
  for (const [slug, expectedType] of Object.entries(supplementalTypes)) {
    const row = rows.find((item) => item.slug === slug) as { document_type?: string } | undefined;
    if (row?.document_type !== expectedType) errors.push(`${slug}: document type ${row?.document_type ?? 'missing'}; expected ${expectedType}`);
  }
  if (!/prepayment penalty[^.]*\$0|\$0[^.]*prepayment penalty/i.test(combined)) warnings.push('zero prepayment penalty is present but phrasing should receive counsel confirmation');

  const decisions = parseManagementDecisionWorkbook(fs.readFileSync(path.join(root, 'management-decision-workbook.html'), 'utf8'));
  if (decisions.length !== 185) errors.push(`decision workbook row count ${decisions.length}; expected 185`);

  const crossReferenceValidation = validateLegalCrossReferences(inventory, data);
  for (const issue of crossReferenceValidation.discrepancies.filter((item) => item.blocking)) {
    errors.push(`${issue.slug} ${issue.section_heading} line ${issue.line}: ${issue.message}`);
  }

  const report = {
    generated_at: new Date().toISOString(),
    status: errors.length ? 'fail' : 'pass_with_execution_blockers',
    document_count: inventory.length,
    decision_row_count: decisions.length,
    errors,
    warnings,
    documents: rows,
    cross_reference_validation: crossReferenceValidation,
    legal_quality_boundary: 'Automated consistency and drafting-hygiene validation only. This is not independent attorney approval and does not establish legal compliance.'
  };
  fs.mkdirSync(path.resolve(process.cwd(), 'build'), { recursive: true });
  fs.writeFileSync(path.resolve(process.cwd(), 'build', 'legal-validation.json'), `${JSON.stringify(report, null, 2)}\n`);
  if (errors.length) {
    console.error(`legal package validation failed: ${errors.length} errors`);
    process.exit(1);
  }
  console.log(`legal package validation passed with execution blockers: ${rows.length} documents, ${decisions.length} decision rows; cross-references: ${crossReferenceValidation.blocking_discrepancy_count} blocking discrepancies, ${crossReferenceValidation.report_discrepancy_count} report-mode discrepancies`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
