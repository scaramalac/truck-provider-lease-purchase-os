import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { scanDocumentBytesLocally } from '@/lib/storage';

describe('document malware-scanning interface', () => {
  it('marks ordinary validated documents clean through the local development scanner', () => {
    const result = scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\nplain synthetic pdf\n%%EOF'));
    expect(result.status).toBe('clean');
  });

  it('quarantine-classifies executable signatures and active PDF content', () => {
    expect(scanDocumentBytesLocally('application/pdf', Buffer.from('%PDF-1.4\n/JavaScript /OpenAction\n%%EOF')).status).toBe('suspicious');
    expect(scanDocumentBytesLocally('text/plain', Buffer.from('MZ executable prefix')).status).toBe('infected');
  });
});


describe('legal artifact response boundaries', () => {
  it('marks legal HTML, DOCX, PDF, redline, and package artifacts private/no-store', () => {
    for (const file of [
      'app/api/legal-documents/version/[versionId]/html/route.ts',
      'app/api/legal-documents/version/[versionId]/docx/route.ts',
      'app/api/legal-documents/version/[versionId]/pdf/route.ts',
      'app/api/legal-documents/template/[templateId]/redline/route.ts',
      'app/api/legal-documents/package-zip/route.ts'
    ]) {
      expect(readFileSync(file, 'utf8')).toContain("'cache-control': 'private,no-store'");
    }
  });

  it('constrains redline slugs and resolved paths before reading comparison files', () => {
    const route = readFileSync('app/api/legal-documents/template/[templateId]/redline/route.ts', 'utf8');
    expect(route).toContain('/^[a-z0-9][a-z0-9-]{0,199}$/');
    expect(route).toContain('filePath.startsWith(`${redlineRoot}${path.sep}`)');
  });
});
