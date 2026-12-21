import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import JSZip from 'jszip';
import { systemDb, withDbContext } from '@/lib/db';
import { parseManagementDecisionWorkbook } from '@/lib/legal-package';
import { compareAllRenditions } from '@/lib/legal-parity';
import { createIsolatedContractorRecord, firstOrganization, suffix } from './helpers';

const inventoryDocumentCount = (JSON.parse(fs.readFileSync('legal-package/document-inventory.json', 'utf8')) as unknown[]).length;

describe('legal document package lifecycle foundation', () => {
  it('parses the complete management decision workbook', () => {
    const rows = parseManagementDecisionWorkbook(fs.readFileSync('legal-package/management-decision-workbook.html', 'utf8'));
    expect(rows).toHaveLength(185);
    expect(rows[0]).toMatchObject({ identifier: 'PH-0001', documentIdentifier: 'TP-LP-001', blocksExecution: true });
  });

  it('imports all 49 immutable templates with HTML, DOCX, PDF, hashes, and dependency mappings', async () => {
    const organizationId = await firstOrganization();
    await systemDb(async (db) => {
      const counts = await db.query<{ templates: string; versions: string; dependencies: string; decisions: string; missing_pdf: string }>(
        `select
           (select count(*)::text from legal_document_templates where organization_id=$1) templates,
           (select count(*)::text from legal_document_versions where organization_id=$1) versions,
           (select count(*)::text from legal_document_dependencies where organization_id=$1) dependencies,
           (select count(*)::text from management_decisions where organization_id=$1) decisions,
           (select count(*)::text from legal_document_versions where organization_id=$1 and (pdf_bytes is null or pdf_sha256 is null)) missing_pdf`,
        [organizationId]
      );
      expect(counts.rows[0]).toMatchObject({ templates: '49', missing_pdf: '0' });
      expect(Number(counts.rows[0]!.versions)).toBeGreaterThanOrEqual(49);
      expect(Number(counts.rows[0]!.dependencies)).toBeGreaterThanOrEqual(35);
      expect(Number(counts.rows[0]!.decisions)).toBeGreaterThanOrEqual(182);
      const invalid = await db.query(
        `select count(*)::text count from legal_document_versions v
         where v.organization_id=$1 and (length(v.html_content)=0 or length(v.docx_bytes)=0 or length(v.pdf_bytes)=0
            or v.html_sha256 !~ '^[0-9a-f]{64}$' or v.docx_sha256 !~ '^[0-9a-f]{64}$' or v.pdf_sha256 !~ '^[0-9a-f]{64}$')`,
        [organizationId]
      );
      expect(invalid.rows[0]!.count).toBe('0');
    });
  });

  it('verifies substantive source parity across HTML, DOCX and PDF renditions for all 49 current database versions', async () => {
    const organizationId = await firstOrganization();
    const rows = await systemDb(async (db) => db.query<{ slug: string; title: string; html_content: string; docx_bytes: Buffer; pdf_bytes: Buffer; source_sections: { heading: string; body: string }[] }>(
      `select t.slug,t.title,v.html_content,v.docx_bytes,v.pdf_bytes,v.source_sections from legal_document_templates t join legal_document_versions v on v.id=t.current_version_id and v.organization_id=t.organization_id where t.organization_id=$1 order by t.document_identifier`,
      [organizationId]
    ));
    expect(rows.rows).toHaveLength(inventoryDocumentCount);
    const failures: string[] = [];
    for (const row of rows.rows) {
      const issues = await compareAllRenditions({ slug: row.slug, title: row.title, html: row.html_content, docx: row.docx_bytes, pdf: row.pdf_bytes, sections: row.source_sections });
      failures.push(...issues.map((issue) => issue.detail));
    }
    expect(failures).toEqual([]);
  }, 180_000);

  it('denies contractor actors direct access to management legal template rows through RLS', async () => {
    const organizationId = await firstOrganization();
    const row = await systemDb(async (db) => createIsolatedContractorRecord(db, organizationId, `legal-package-rls-${suffix()}`, { label: 'legal package RLS probe' }));
    const count = await withDbContext({ actorType: 'contractor', organizationId: organizationId, contractorId: row.id }, async (db) => db.query<{ count: string }>(`select count(*)::text count from legal_document_templates`));
    expect(count.rows[0]!.count).toBe('0');
  });
});
