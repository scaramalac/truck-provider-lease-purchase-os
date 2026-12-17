import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { recordExportEvidence } from '@/lib/export-evidence';
import { firstOrganization, firstUser } from './helpers';

describe('controlled export governance', () => {
  it('requires both profitability read and scoped export authority before PDF generation', () => {
    const route = readFileSync('app/api/finance/profitability-pdf/route.ts', 'utf8');
    expect(route.indexOf("requireManagementContext('finance.profitability.read')")).toBeGreaterThanOrEqual(0);
    expect(route.indexOf("requireManagementContext('reports.export_scoped')")).toBeGreaterThan(route.indexOf("requireManagementContext('finance.profitability.read')"));
    expect(route).toContain('request.arrayBuffer()');
    expect(route).toContain("'cache-control': 'private,no-store'");
  });

  it('uses centralized export evidence in audit, ancillary, general-ledger, and profitability exports', () => {
    for (const file of ['app/api/audit/export/route.ts','app/api/reports/ancillary/route.ts','app/api/finance/general-ledger.csv/route.ts','app/api/finance/profitability-pdf/route.ts','app/api/legal-workflows/[report]/[format]/route.ts']) {
      const route = readFileSync(file, 'utf8');
      expect(route).toContain('recordExportEvidence');
      expect(route).toContain('exportPurpose');
    }
  });

  it('applies baseline security headers centrally without weakening artifact no-store controls', () => {
    const proxy = readFileSync('proxy.ts', 'utf8');
    expect(proxy).toContain('legalHtmlPreviewPattern');
    expect(proxy).toContain("legalHtmlPreview ? 'SAMEORIGIN' : 'DENY'");
    expect(proxy).toContain("response.headers.set('x-content-type-options', 'nosniff')");
    expect(proxy).toContain("response.headers.set('referrer-policy', 'strict-origin-when-cross-origin')");
    expect(proxy).toContain('frame-ancestors');
  });

  it('persists actor, organization, purpose, artifact, format, and size evidence', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    await systemDb(async (db) => {
      await recordExportEvidence(db, {
        organizationId,
        actorUserId: userId,
        artifact: 'governance_test',
        format: 'csv',
        purpose: 'synthetic export evidence validation',
        rowCount: 7,
        byteLength: 1234
      });
      const event = await db.query<{ actor_user_id: string; action: string; after_reference: { artifact?: string; format?: string; purpose?: string; rowCount?: number; byteLength?: number } }>(
        `select actor_user_id,action,after_reference from audit_events where organization_id=$1 and action='governance_test.csv_exported' order by created_at desc limit 1`,
        [organizationId]
      );
      expect(event.rows[0]?.actor_user_id).toBe(userId);
      expect(event.rows[0]?.after_reference).toMatchObject({ artifact: 'governance_test', format: 'csv', purpose: 'synthetic export evidence validation', rowCount: 7, byteLength: 1234 });
    });
  });
});
