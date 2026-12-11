import crypto from 'node:crypto';
import JSZip from 'jszip';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

export type LegalSection = { heading: string; body: string };
export type ParityIssue = { kind: 'missing' | 'order' | 'extra' | 'hash' | 'structure'; rendition: 'html' | 'docx' | 'pdf' | 'zip'; detail: string };

export function sha256(value: string | Buffer) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function decodeHtmlEntities(value: string) {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

export function normalizeLegalText(value: string) {
  return value
    .normalize('NFKC')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200b\u200c\u200d\ufeff]/g, '')
    .replace(/\s+/g, '')
    .trim()
    .toLowerCase();
}

function substantiveUnits(sections: LegalSection[]) {
  const units: string[] = [];
  for (const section of sections) {
    units.push(section.heading);
    for (const line of section.body.split(/\n+/).map((item) => item.trim()).filter(Boolean)) units.push(line);
  }
  return units.map((text) => ({ text, normalized: normalizeLegalText(text) })).filter((unit) => unit.normalized.length > 0);
}

export function extractVisibleHtmlSections(html: string) {
  const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const sectionMatches = [...withoutScripts.matchAll(/<section[^>]*>([\s\S]*?)<\/section>/gi)].map((match) => match[1]).join('\n');
  const bodyMatch = withoutScripts.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const sections = sectionMatches || (bodyMatch?.[1] ?? withoutScripts);
  return decodeHtmlEntities(sections.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p\s*>/gi, '\n').replace(/<[^>]+>/g, ' '));
}

export function stripDocxXml(xml: string) {
  return decodeHtmlEntities(xml.replace(/<w:tab\/>/g, ' ').replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, ' '));
}

export async function extractDocxText(bytes: Buffer) {
  const zip = await JSZip.loadAsync(bytes);
  const xml = await zip.file('word/document.xml')?.async('string');
  if (!xml) throw new Error('DOCX missing word/document.xml');
  return stripDocxXml(xml);
}

export async function extractPdfText(bytes: Buffer) {
  const document = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
  let output = '';
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    output += `${content.items.map((item) => ('str' in item ? item.str : '')).join(' ')}\n`;
  }
  return output;
}

export function compareLegalRendition(input: {
  slug: string;
  title: string;
  renditionKind: 'html' | 'docx' | 'pdf';
  renditionText: string;
  sections: LegalSection[];
}): ParityIssue[] {
  const issues: ParityIssue[] = [];
  const units = substantiveUnits(input.sections);
  let rendition = normalizeLegalText(input.renditionText);
  const title = normalizeLegalText(input.title);
  if (title && input.renditionKind !== 'html') rendition = rendition.replace(title, ' ');
  const firstHeading = units[0]?.normalized ?? '';
  const firstHeadingIndex = firstHeading ? rendition.indexOf(firstHeading) : -1;
  if (firstHeadingIndex > 0) rendition = rendition.slice(firstHeadingIndex);
  let cursor = 0;
  const removals: { index: number; length: number }[] = [];
  for (const [sequence, unit] of units.entries()) {
    const index = rendition.indexOf(unit.normalized, cursor);
    if (index < 0) {
      issues.push({ kind: 'missing', rendition: input.renditionKind, detail: `${input.slug}: missing substantive unit ${sequence + 1}: ${unit.text.slice(0, 160)}` });
      continue;
    }
    cursor = index + unit.normalized.length;
    removals.push({ index, length: unit.normalized.length });
  }
  let residual = rendition;
  for (const removal of removals.sort((a, b) => b.index - a.index)) {
    residual = `${residual.slice(0, removal.index)} ${residual.slice(removal.index + removal.length)}`;
  }
  residual = residual.replace(/\s+/gu, '');
  if (residual.length > 0) {
    issues.push({ kind: 'extra', rendition: input.renditionKind, detail: `${input.slug}: extra substantive alphanumeric text in ${input.renditionKind}: ${residual.slice(0, 180)}` });
  }
  return issues;
}

export async function compareAllRenditions(input: {
  slug: string;
  title: string;
  sections: LegalSection[];
  html: string;
  docx: Buffer;
  pdf: Buffer;
}) {
  const issues: ParityIssue[] = [];
  issues.push(...compareLegalRendition({ slug: input.slug, title: input.title, renditionKind: 'html', renditionText: extractVisibleHtmlSections(input.html), sections: input.sections }));
  issues.push(...compareLegalRendition({ slug: input.slug, title: input.title, renditionKind: 'docx', renditionText: await extractDocxText(input.docx), sections: input.sections }));
  issues.push(...compareLegalRendition({ slug: input.slug, title: input.title, renditionKind: 'pdf', renditionText: await extractPdfText(input.pdf), sections: input.sections }));
  return issues;
}

export type ZipManifestArtifact = {
  document_identifier?: string;
  slug: string;
  html_sha256?: string;
  docx_sha256?: string;
  pdf_sha256?: string | null;
  generated_html_sha256?: string;
  generated_docx_sha256?: string;
  generated_pdf_sha256?: string;
};

function expectedHashes(document: ZipManifestArtifact) {
  return {
    html: document.html_sha256 ?? document.generated_html_sha256,
    docx: document.docx_sha256 ?? document.generated_docx_sha256,
    pdf: document.pdf_sha256 ?? document.generated_pdf_sha256
  };
}

function safeName(value: string) {
  return value.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}


export function validateApprovalExecutionStatusManifest(manifest: {
  executable?: boolean;
  not_for_signature?: boolean;
  independent_attorney_approval_required?: boolean;
  documents?: Array<{ slug?: string; approval_status?: string }>;
}): ParityIssue[] {
  const issues: ParityIssue[] = [];
  const add = (detail: string) => issues.push({ kind: 'structure', rendition: 'zip', detail });
  if (manifest.executable !== false) add('manifest executable flag is not false');
  if (manifest.not_for_signature !== true) add('manifest not_for_signature flag is not true');
  if (manifest.independent_attorney_approval_required !== true) add('manifest independent_attorney_approval_required flag is not true');
  for (const document of manifest.documents ?? []) {
    const status = document.approval_status ?? '';
    if (!/pending independent attorney and business approval/i.test(status) || !/synthetic/i.test(status) || !/not for signature/i.test(status) || !/non-executable/i.test(status)) {
      add(`${document.slug ?? 'unknown document'}: approval/execution status is missing pending, synthetic, not-for-signature or non-executable semantics`);
    }
  }
  return issues;
}

export async function verifyZipArtifacts(zipBytes: Buffer, documents: ZipManifestArtifact[]): Promise<ParityIssue[]> {
  const issues: ParityIssue[] = [];
  const zip = await JSZip.loadAsync(zipBytes);
  for (const document of documents) {
    const prefix = document.document_identifier ? `${document.document_identifier}-` : '';
    const base = `${prefix}${safeName(document.slug)}`;
    const hashes = expectedHashes(document);
    for (const extension of ['html', 'docx', 'pdf'] as const) {
      const expected = hashes[extension];
      if (!expected) continue;
      const file = zip.file(`${base}.${extension}`);
      if (!file) {
        issues.push({ kind: 'structure', rendition: 'zip', detail: `${document.slug}: missing ZIP member ${base}.${extension}` });
        continue;
      }
      const bytes = await file.async('nodebuffer');
      const actual = sha256(bytes);
      if (actual !== expected) issues.push({ kind: 'hash', rendition: 'zip', detail: `${document.slug}: ${extension} ZIP hash mismatch expected ${expected} actual ${actual}` });
    }
  }
  return issues;
}
