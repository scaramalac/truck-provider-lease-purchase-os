import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the wave-2A throw-refusal repair of
 * lib/actions/documents.ts. Byte-classification of the file's 7 extracted
 * `throw new Error` sites:
 *
 *  1. invalid document classification — pre-write operator input validation;
 *     CONVERTED to invalid-document-classification.
 *  2. contractor-visible document without contractor scope — pre-write operator
 *     input validation; CONVERTED to contractor-visible-document-requires-contractor.
 *  3. contractor-visible document without shared purpose — pre-write operator
 *     input validation; CONVERTED to contractor-visible-purpose-required.
 *  4. shared purpose over 500 characters — pre-write operator input validation;
 *     CONVERTED to contractor-shared-purpose-too-long.
 *  5. missing file — pre-write operator input validation; CONVERTED to
 *     document-file-required.
 *  6. malformed one-time upload key — pre-write operator input validation;
 *     CONVERTED to invalid-upload-idempotency-key.
 *  7. stored-object integrity evidence mismatch — INVARIANT/machinery crash
 *     after the object-storage write but before retention commitment and before
 *     the database commit. It remains a throw by design; the cleanup path runs
 *     first and machinery violations must stay loud internally.
 *
 * The pre-existing invalid-contractor-id redirect was already keyed and is not
 * counted as a converted throw. The action also whitelist-classifies the storage
 * helper's exact operator-input validation messages into keyed redirects; those
 * helper throw sites live outside this file and are additive boundary hardening,
 * not part of the seven-site census count.
 *
 * Outcome-uncertain posture: this action is redirect-shaped, not
 * useActionState-shaped, and the post-storage failure paths remain internal
 * rethrows after best-effort uncommitted-object cleanup. No operator copy is
 * attached to those paths, so there is no write-state assertion to repair here.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/documents.ts'), 'utf8');

const CONVERTED_KEYS = [
  'invalid-document-classification',
  'contractor-visible-document-requires-contractor',
  'contractor-visible-purpose-required',
  'contractor-shared-purpose-too-long',
  'document-file-required',
  'invalid-upload-idempotency-key'
] as const;

const HELPER_VALIDATION_KEYS: ReadonlyArray<readonly [string, string]> = [
  ['Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, ZIP.', 'unsupported-document-file-type'],
  ['Document is empty', 'document-file-empty'],
  ['Document exceeds the 20 MB limit', 'document-file-too-large'],
  ['File extension must match content type', 'document-file-extension-mismatch'],
  ['File content signature does not match declared type', 'document-file-signature-mismatch'],
  ['Text document contains binary content', 'document-file-binary-content']
];

describe('throw-refusal repair — lib/actions/documents.ts', () => {
  it('pins every converted refusal-definite validation gate to its keyed redirect', () => {
    for (const key of CONVERTED_KEYS) {
      expect(source).toContain(`redirect('/legal-documents?error=${key}')`);
    }
  });

  it('pins converted keys are kebab-case and specific', () => {
    for (const key of [...CONVERTED_KEYS, ...HELPER_VALIDATION_KEYS.map(([, key]) => key)]) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
    }
  });

  it('pins the exact whitelist for operator-correctable storage validation species', () => {
    for (const [message, key] of HELPER_VALIDATION_KEYS) {
      expect(source).toContain(`if (message === '${message}') return '${key}';`);
    }
    expect(source).toMatch(/function documentFileValidationErrorKey[\s\S]*?return null;\n\}/);
    expect(source).toContain('if (key) redirect(`/legal-documents?error=${key}`);');
  });

  it('pins converted validation gates fire before the first database or storage write boundary', () => {
    const firstDbBoundary = source.indexOf('await withDbContext');
    const firstStorageWrite = source.indexOf('const stored = await storeDocumentBytes');
    expect(firstDbBoundary).toBeGreaterThan(-1);
    expect(firstStorageWrite).toBeGreaterThan(-1);
    for (const key of CONVERTED_KEYS) {
      const keyIndex = source.indexOf(key);
      expect(keyIndex).toBeGreaterThan(-1);
      expect(keyIndex).toBeLessThan(firstDbBoundary);
      expect(keyIndex).toBeLessThan(firstStorageWrite);
    }
    const validationBoundary = source.indexOf('validateDocumentFile(file.type');
    expect(validationBoundary).toBeGreaterThan(-1);
    expect(validationBoundary).toBeLessThan(firstDbBoundary);
    expect(validationBoundary).toBeLessThan(firstStorageWrite);
  });

  it('pins the stored-integrity invariant crash remains a throw after cleanup', () => {
    expect(source).toContain("throw new Error('Stored document integrity evidence mismatch')");
    const storageWrite = source.indexOf('const stored = await storeDocumentBytes');
    const cleanup = source.indexOf('await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256).catch(() => undefined);', storageWrite);
    const invariantThrow = source.indexOf("throw new Error('Stored document integrity evidence mismatch')");
    const retentionCommit = source.indexOf('await commitDocumentObjectRetention');
    expect(storageWrite).toBeGreaterThan(-1);
    expect(cleanup).toBeGreaterThan(storageWrite);
    expect(invariantThrow).toBeGreaterThan(cleanup);
    expect(invariantThrow).toBeLessThan(retentionCommit);
  });

  it('pins exactly one remaining throw new Error site — the invariant machinery crash', () => {
    const throwSites = source.match(/throw new Error\(/g) ?? [];
    expect(throwSites.length).toBe(1);
    for (const removedMessage of [
      'Invalid document classification',
      'A contractor-visible document must belong to a contractor',
      'A contractor-visible document requires an explicit shared purpose',
      'Contractor shared purpose must not exceed 500 characters',
      'File is required',
      'A valid one-time upload request key is required'
    ]) {
      expect(source).not.toContain(`throw new Error('${removedMessage}')`);
    }
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    const messageUses = source.match(/error\.message/g) ?? [];
    expect(messageUses.length).toBe(1);
    expect(source).toContain('documentFileValidationErrorKey(error.message)');
    expect(source).not.toMatch(/return\s+error\.message/);
    expect(source).not.toMatch(/redirect\([^;\n]*error\.message/);
    expect(source).not.toMatch(/redirect\(`[^`]*\$\{[^}]*error\.message/);
  });

  it('pins unknown validation-helper failures and post-storage failures remain internal rethrows', () => {
    const rethrows = source.match(/throw error;/g) ?? [];
    expect(rethrows.length).toBe(3);
    expect(source).toContain('if (key) redirect(`/legal-documents?error=${key}`);\n    throw error;');
  });

  it('pins no operator copy asserts write state on outcome-uncertain internal paths', () => {
    expect(source).not.toMatch(/nothing was written/i);
    expect(source).not.toMatch(/no document was (created|written|uploaded)/i);
    expect(source).not.toMatch(/upload (succeeded|failed),/i);
    expect(source).not.toMatch(/write did not complete/i);
  });

  it('pins pre-existing keyed and success redirect texture remains intact', () => {
    expect(source).toContain("redirect('/legal-documents?error=invalid-contractor-id')");
    expect(source).toContain("redirect('/legal-documents?error=upload-idempotency-conflict')");
    expect(source).toContain("redirect('/legal-documents?duplicate=upload')");
    expect(source).toContain("redirect('/legal-documents?uploaded=1')");
  });
});
