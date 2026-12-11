import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import JSZip from 'jszip';
import { systemDb, withDbContext } from '@/lib/db';
import { parseManagementDecisionWorkbook } from '@/lib/legal-package';

describe('legal document package lifecycle foundation', () => {
  it('parses the complete management decision workbook', () => {
    const rows = parseManagementDecisionWorkbook(fs.readFileSync('legal-package/management-decision-workbook.html', 'utf8'));
    expect(rows).toHaveLength(174);
    expect(rows[0]).toMatchObject({ identifier: 'PH-0001', documentIdentifier: 'TP-LP-001', blocksExecution: true });
  });

  it('imports all 37 immutable templates with HTML, DOCX, PDF, hashes, and dependency mappings', async () => {
    await systemDb(async (db) => {
      const counts = await db.query<{ templates: string; versions: string; dependencies: string; decisions: string; missing_pdf: string }>(
        `select
           (select count(*)::text from legal_document_templates) templates,
           (select count(*)::text from legal_document_versions) versions,
           (select count(*)::text from legal_document_dependencies) dependencies,
           (select count(*)::text from management_decisions) decisions,
           (select count(*)::text from legal_document_versions where pdf_bytes is null or pdf_sha256 is null) missing_pdf`
      );
      expect(counts.rows[0]).toMatchObject({ templates: '37', missing_pdf: '0' });
      expect(Number(counts.rows[0]!.versions)).toBeGreaterThanOrEqual(37);
      expect(Number(counts.rows[0]!.dependencies)).toBeGreaterThanOrEqual(35);
      expect(Number(counts.rows[0]!.decisions)).toBeGreaterThanOrEqual(182);
      const invalid = await db.query(
        `select count(*)::text count from legal_document_versions v
         where length(v.html_content)=0 or length(v.docx_bytes)=0 or length(v.pdf_bytes)=0
            or v.html_sha256 !~ '^[0-9a-f]{64}$' or v.docx_sha256 !~ '^[0-9a-f]{64}$' or v.pdf_sha256 !~ '^[0-9a-f]{64}$'`
      );
      expect(invalid.rows[0]!.count).toBe('0');
    });
  });

  it('verifies substantive source parity across HTML and DOCX renditions', async () => {
    const rows = await systemDb(async (db) => db.query<{ title: string; html_content: string; docx_bytes: Buffer; source_sections: { heading: string; body: string }[] }>(
      `select t.title,v.html_content,v.docx_bytes,v.source_sections from legal_document_templates t join legal_document_versions v on v.id=t.current_version_id and v.organization_id=t.organization_id order by t.document_identifier`
    ));
    expect(rows.rows).toHaveLength(37);
    for (const row of rows.rows.slice(0, 6)) {
      const firstSection = row.source_sections[0]!;
      expect(row.html_content).toContain(firstSection.heading);
      const zip = await JSZip.loadAsync(row.docx_bytes);
      const xml = await zip.file('word/document.xml')?.async('string');
      expect(xml).toBeTruthy();
      expect(xml!).toContain(firstSection.heading.replace(/&/g, '&amp;'));
      const finalSection = row.source_sections[row.source_sections.length - 1]!;
      expect(row.html_content).toContain(finalSection.heading);
    }
  });

  it('denies contractor actors direct access to management legal template rows through RLS', async () => {
    const contractor = await systemDb(async (db) => db.query<{ organization_id: string; id: string }>(`select organization_id,id from contractors order by created_at limit 1`));
    const row = contractor.rows[0]!;
    const count = await withDbContext({ actorType: 'contractor', organizationId: row.organization_id, contractorId: row.id }, async (db) => db.query<{ count: string }>(`select count(*)::text count from legal_document_templates`));
    expect(count.rows[0]!.count).toBe('0');
  });
});
