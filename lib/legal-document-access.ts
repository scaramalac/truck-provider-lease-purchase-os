import fs from 'node:fs/promises';
import path from 'node:path';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';

export type LegalVersionRow = {
  id: string;
  template_id: string;
  slug: string;
  title: string;
  version: string;
  html_content: string;
  docx_bytes: Buffer;
  pdf_bytes: Buffer | null;
};

export async function getAuthorizedLegalVersion(versionId: string, requiredPermission = 'documents.read') {
  const context = await requireManagementContext(requiredPermission);
  return withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<LegalVersionRow>(
      `select v.id,v.template_id,t.slug,t.title,v.version,v.html_content,v.docx_bytes,v.pdf_bytes
         from legal_document_versions v join legal_document_templates t on t.id=v.template_id and t.organization_id=v.organization_id
        where v.id=$1 and v.organization_id=$2`,
      [versionId, context.organizationId]
    );
    return result.rows[0] ?? null;
  });
}

export async function legalRedlineSlugs(format: 'html' | 'docx-text' = 'html') {
  const suffix = `.${format}-redline.diff`;
  try {
    const files = await fs.readdir(path.resolve(process.cwd(), 'legal-package', 'redlines'));
    return new Set(files.filter((file) => file.endsWith(suffix)).map((file) => file.slice(0, -suffix.length)));
  } catch {
    return new Set<string>();
  }
}

export function safeFilename(value: string) {
  return value.replace(/[^a-z0-9.-]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'document';
}
