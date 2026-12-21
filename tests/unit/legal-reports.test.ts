import '../load-env-helper';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { systemDb } from '@/lib/db';
import { getLegalReportRows, legalRowsToCsv, legalRowsToPdf, legalRowsToXlsx } from '@/lib/legal-workflow/reports';
import { firstOrganization } from './helpers';

const inventoryDocumentCount = (JSON.parse(fs.readFileSync('legal-package/document-inventory.json', 'utf8')) as unknown[]).length;

describe('Phase 11 controlled legal exports', () => {
  it('exports complete inventory and dependency rows with nonapproval boundaries', async () => {
    const organizationId = await firstOrganization();
    await systemDb(async (db) => {
      const inventory = await getLegalReportRows(db, organizationId, 'inventory');
      const dependencies = await getLegalReportRows(db, organizationId, 'dependency_matrix');
      expect(inventory).toHaveLength(inventoryDocumentCount);
      expect(dependencies.length).toBeGreaterThan(40);
      expect(inventory[0]!.boundary).toContain('no legal approval');
      expect(dependencies[0]!.boundary).toContain('does not prove execution readiness');
    });
  });

  it('exports readiness and audit rows without silently omitting blocked states', async () => {
    const organizationId = await firstOrganization();
    await systemDb(async (db) => {
      const readiness = await getLegalReportRows(db, organizationId, 'readiness');
      const audit = await getLegalReportRows(db, organizationId, 'audit');
      expect(readiness.length).toBeGreaterThan(0);
      expect(readiness.some((row) => row.execution_blocked === true)).toBe(true);
      expect(readiness.some((row) => row.requirement_status === 'not_yet_applicable')).toBe(true);
      expect(audit.length).toBeGreaterThan(0);
      expect(audit[0]!.boundary).toContain('does not prove legal approval');
    });
  });

  it('serializes CSV safely and produces valid XLSX/PDF artifacts', async () => {
    const rows = [{ document_identifier: 'TP-LP-001', title: '=HYPERLINK("https://evil.invalid","x")', state: 'ready_for_signature', boundary: 'synthetic test' }];
    const csv = legalRowsToCsv(rows);
    expect(csv).toContain('\'=HYPERLINK');
    expect(csv).toContain('ready_for_signature');
    const xlsx = await legalRowsToXlsx(rows, 'Legal export');
    expect(xlsx.subarray(0, 2).toString()).toBe('PK');
    const zip = await JSZip.loadAsync(xlsx);
    const sheet = await zip.file('xl/worksheets/sheet1.xml')!.async('string');
    expect(sheet).toContain('TP-LP-001');
    const pdf = await legalRowsToPdf(rows, 'inventory');
    expect(pdf.subarray(0, 4).toString()).toBe('%PDF');
  });
});
