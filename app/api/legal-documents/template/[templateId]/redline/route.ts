import fs from 'node:fs/promises';
import path from 'node:path';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { safeFilename } from '@/lib/legal-document-access';

export async function GET(request: Request, { params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params;
  const format = new URL(request.url).searchParams.get('format') === 'docx' ? 'docx-text' : 'html';
  const context = await requireManagementContext('documents.read');
  const slug = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const result = await db.query<{ slug: string }>(`select slug from legal_document_templates where id=$1 and organization_id=$2`, [templateId, context.organizationId]);
    return result.rows[0]?.slug ?? null;
  });
  if (!slug) return new Response('Not found', { status: 404 });
  const filePath = path.resolve(process.cwd(), 'legal-package', 'redlines', `${slug}.${format}-redline.diff`);
  try {
    const content = await fs.readFile(filePath, 'utf8');
    return new Response(content, {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'content-disposition': `attachment; filename="${safeFilename(slug)}-${format}-redline.diff"`,
        'x-content-type-options': 'nosniff'
      }
    });
  } catch {
    return new Response('Redline not found', { status: 404 });
  }
}
