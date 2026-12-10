import { describe, expect, it } from 'vitest';
import { validateDocumentFile, maxDocumentBytes } from '@/lib/storage';

describe('private document validation', () => {
  it('accepts supported matching document types', () => {
    expect(validateDocumentFile('application/pdf', 1000, 'contract.pdf', Buffer.from('%PDF-1.4\ntest'))).toBe('.pdf');
  });
  it('rejects unsupported types and extension/content mismatch fail closed', () => {
    expect(() => validateDocumentFile('application/x-msdownload', 1000, 'tool.exe')).toThrow(/Unsupported/);
    expect(() => validateDocumentFile('application/pdf', 1000, 'contract.txt')).toThrow(/extension/);
  });
  it('rejects spoofed executable content using a PDF extension and MIME type', () => {
    expect(() => validateDocumentFile('application/pdf', 1000, 'contract.pdf', Buffer.from('MZ executable'))).toThrow(/signature/);
  });
  it('rejects empty and oversized files', () => {
    expect(() => validateDocumentFile('application/pdf', 0, 'contract.pdf')).toThrow(/empty/);
    expect(() => validateDocumentFile('application/pdf', maxDocumentBytes + 1, 'contract.pdf')).toThrow(/20 MB/);
  });

  it('accepts .jpeg as a valid JPEG extension', () => {
    expect(() => validateDocumentFile('image/jpeg', 10, 'scan.jpeg', Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x00]))).not.toThrow();
  });
});
