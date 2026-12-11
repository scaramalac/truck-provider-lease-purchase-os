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
