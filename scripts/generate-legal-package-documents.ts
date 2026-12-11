import fs from 'node:fs';
import path from 'node:path';
import { createSimpleDocx } from '@/lib/contracts/docx-writer';

type InventoryEntry = { document_id: string; slug: string; title: string; category: string; version: string; document_type?: string };
type DocumentDataEntry = { slug: string; title: string; category: string; purpose?: string; sections: { heading: string; body: string }[] };

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderHtml(entry: InventoryEntry, document: DocumentDataEntry) {
  const sections = document.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.body.split(/\n+/).filter((line) => line.trim()).map((line) => `<p>${escapeHtml(line)}</p>`).join('')}</section>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(entry.title)}</title><style>
:root{font-family:Inter,Arial,sans-serif;color:#17202a;background:#f6f7f9}body{margin:0}.page{max-width:900px;margin:0 auto;padding:42px 28px;background:white;min-height:100vh}.back{display:inline-block;margin-bottom:22px;color:#245cc7;text-decoration:none}.eyebrow{text-transform:uppercase;letter-spacing:.08em;color:#667085;font-size:12px;font-weight:700}h1{margin:4px 0 8px;font-size:32px;line-height:1.15}h2{margin-top:30px;font-size:20px;border-bottom:1px solid #e4e7ec;padding-bottom:7px}p,li{font-size:15px;line-height:1.6}.purpose{font-size:17px;color:#475467}.notice{background:#fff7ed;border-left:4px solid #f79009;padding:12px 16px;margin:20px 0}.doc-actions{margin:18px 0 26px;display:flex;gap:10px;flex-wrap:wrap}.button{border:1px solid #d0d5dd;padding:9px 13px;border-radius:7px;background:white;color:#17202a;text-decoration:none;font-weight:600}.button.primary{background:#155eef;border-color:#155eef;color:white}ul{padding-left:22px}@media print{body{background:white}.page{padding:20px;max-width:none}.back,.doc-actions{display:none}}
</style></head><body><main class="page"><a class="back" href="../index.html#documents">← Back to document library</a><div class="watermark" style="background:#b42318;color:white;padding:12px 14px;font-weight:800;text-align:center;border-radius:6px;margin-bottom:18px">FINAL-FORM DOCUMENT PENDING LEGAL AND BUSINESS APPROVAL — NOT FOR SIGNATURE — COUNSEL REVIEW REQUIRED</div><div class="eyebrow">${escapeHtml(entry.category)}${entry.document_type ? ` · ${escapeHtml(entry.document_type)}` : ''}</div><h1>${escapeHtml(entry.title)}</h1><p class="purpose">${escapeHtml(document.purpose ?? '')}</p><div class="doc-actions"><a class="button primary" href="${escapeHtml(entry.slug)}.docx">Download Word document</a><a class="button" href="javascript:window.print()">Print or save as PDF</a></div>${sections}</main></body></html>`;
}

async function main() {
  const root = path.resolve(process.cwd(), 'legal-package');
  const inventory = JSON.parse(fs.readFileSync(path.join(root, 'document-inventory.json'), 'utf8')) as InventoryEntry[];
  const documents = (JSON.parse(fs.readFileSync(path.join(root, 'documents-data.json'), 'utf8')) as { documents: DocumentDataEntry[] }).documents;
  const bySlug = new Map(documents.map((document) => [document.slug, document]));
  for (const entry of inventory) {
    const document = bySlug.get(entry.slug);
    if (!document) throw new Error(`missing authoritative document data for ${entry.slug}`);
    fs.writeFileSync(path.join(root, 'documents', `${entry.slug}.html`), renderHtml(entry, document));
    fs.writeFileSync(path.join(root, 'documents', `${entry.slug}.docx`), await createSimpleDocx(entry.title, document.sections));
  }
  console.log(`generated ${inventory.length} HTML/DOCX legal document renditions`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
