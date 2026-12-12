import { NextResponse } from 'next/server';
import { z } from 'zod';
import { systemDb } from '@/lib/db';
import { ingestSignatureWebhook } from '@/lib/legal-workflow/signature-service';

const paramsSchema = z.object({
  provider: z.enum(['synthetic','boldsign','dropbox_sign','signnow','pandadoc','docusign','adobe_acrobat_sign']),
  organizationId: z.string().uuid()
});

export async function POST(request: Request, { params }: { params: Promise<{ provider: string; organizationId: string }> }) {
  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ accepted: false, error: 'invalid webhook route' }, { status: 404 });
  const { provider, organizationId } = parsed.data;
  if (provider !== 'synthetic') {
    return NextResponse.json({ accepted: false, error: 'provider is not activated; sandbox credentials, management authorization and vendor/security review are required' }, { status: 403 });
  }
  const secret = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ accepted: false, error: 'synthetic webhook secret is not configured' }, { status: 503 });
  const rawBody = await request.text();
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => { headers[key] = value; });
  const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider, headers, rawBody, secret }));
  const status = result.accepted ? 202 : result.duplicate ? 200 : 401;
  return NextResponse.json({ accepted: result.accepted, duplicate: result.duplicate, requiresDirectProviderReconciliation: 'requiresDirectProviderReconciliation' in result ? result.requiresDirectProviderReconciliation : false }, { status });
}
