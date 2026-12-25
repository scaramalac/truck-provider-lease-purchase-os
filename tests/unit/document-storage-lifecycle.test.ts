import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

// Interface-level seam lifecycle validation — the local backend harness shape.
// The adapter-level suites pin S3 conformance; this suite pins the seam contract
// itself through the local backend: write-once, content-hash integrity, the
// retention-commit transition's integrity gates, uncommitted cleanup semantics,
// and the hashDocumentObject evidence-verification read path. No AWS account,
// no provisioning — the contract being pinned is backend-independent.

const sha256 = (bytes: Buffer) => crypto.createHash('sha256').update(bytes).digest('hex');

// Single harness for the file: the seam module captures storageRoot at import time,
// so a per-test mkdtemp+reimport pattern silently writes objects into the FIRST
// harness's directory — the module cache is not per-test. One root, one import.
let storageRoot: string;
let seam: typeof import('@/lib/storage');

async function freshHarness() {
  if (!storageRoot) {
    storageRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'lpos-storage-lifecycle-'));
    process.env.PRIVATE_OBJECT_STORAGE_BACKEND = 'local_private_development';
    process.env.PRIVATE_STORAGE_ROOT = storageRoot;
    seam = await import('@/lib/storage');
  }
  return seam;
}

afterAll(async () => {
  if (storageRoot) await fs.rm(storageRoot, { recursive: true, force: true }).catch(() => undefined);
});

describe('storage seam lifecycle (local backend harness)', () => {
  it('write-read round trip preserves bytes and returns correct integrity triple', async () => {
    const seam = await freshHarness();
    const bytes = crypto.randomBytes(4096);
    const stored = await seam.storeDocumentBytes('org-test-lifecycle', bytes);
    expect(stored.sha256).toBe(sha256(bytes));
    const readBack = await seam.getPrivateObjectStorageBackend().getObject(stored.storageKey);
    expect(readBack.equals(bytes)).toBe(true);
  });

  it('hashDocumentObject re-reads and rehashes — the evidence-verification read path', async () => {
    const seam = await freshHarness();
    const bytes = crypto.randomBytes(2048);
    const stored = await seam.storeDocumentBytes('org-test-lifecycle', bytes);
    expect(await seam.hashDocumentObject(stored.storageKey)).toBe(stored.sha256);
    // tamper simulation: corrupt the object on disk — the verification path must observe it
    const backend = seam.getPrivateObjectStorageBackend();
    const objectPath = path.join(storageRoot, stored.storageKey);
    const tampered = Buffer.from(bytes);
    tampered[0] = tampered[0]! ^ 0xff;
    await fs.writeFile(objectPath, tampered);
    expect(await seam.hashDocumentObject(stored.storageKey)).not.toBe(stored.sha256);
    expect(await backend.getObject(stored.storageKey)).not.toEqual(bytes);
  });

  it('commitObjectRetention passes on correct integrity and refuses hash mismatch fail-closed', async () => {
    const seam = await freshHarness();
    const bytes = crypto.randomBytes(1024);
    const stored = await seam.storeDocumentBytes('org-test-lifecycle', bytes);
    // correct integrity: resolves (local backend retention is an honest no-op —
    // immutability exists only on the object-lock backend; the integrity gate is the contract)
    await seam.commitDocumentObjectRetention(stored.storageKey, stored.sha256);
    // mismatch: hard error before any mutation
    await expect(seam.commitDocumentObjectRetention(stored.storageKey, sha256(Buffer.from('wrong')))).rejects.toThrow('retention commit integrity mismatch');
  });

  it('deleteUncommittedObject removes correct-integrity objects and refuses mismatch fail-closed', async () => {
    const seam = await freshHarness();
    const bytes = crypto.randomBytes(1024);
    const stored = await seam.storeDocumentBytes('org-test-lifecycle', bytes);
    // mismatch refusal: object must survive
    await expect(seam.deleteUncommittedDocumentObject(stored.storageKey, sha256(Buffer.from('wrong')))).rejects.toThrow('cleanup integrity mismatch');
    const stillThere = await seam.getPrivateObjectStorageBackend().getObject(stored.storageKey);
    expect(stillThere.equals(bytes)).toBe(true);
    // correct integrity: object removed
    await seam.deleteUncommittedDocumentObject(stored.storageKey, stored.sha256);
    await expect(seam.getPrivateObjectStorageBackend().getObject(stored.storageKey)).rejects.toThrow();
  });

  it('key derivation is organization-scoped and write-once unique across writes', async () => {
    const seam = await freshHarness();
    const bytes = crypto.randomBytes(512);
    const first = await seam.storeDocumentBytes('org-a', bytes);
    const second = await seam.storeDocumentBytes('org-a', bytes);
    const otherOrg = await seam.storeDocumentBytes('org-b', bytes);
    // write-once: even byte-identical writes receive distinct keys (ULID/random scoping —
    // each legal event gets its own object with its own provenance per R5-3)
    expect(first.storageKey).not.toBe(second.storageKey);
    expect(first.storageKey.startsWith('org-a')).toBe(true);
    expect(otherOrg.storageKey.startsWith('org-b')).toBe(true);
    expect(first.storageKey).not.toBe(otherOrg.storageKey);
  });

  it('fail-closed backend selection: unconfigured production refuses silent local fallback', async () => {
    const seam = await freshHarness();
    const previousBackend = process.env.PRIVATE_OBJECT_STORAGE_BACKEND;
    const previousNodeEnv = process.env.NODE_ENV;
    delete process.env.PRIVATE_OBJECT_STORAGE_BACKEND;
    process.env.NODE_ENV = 'production';
    try {
      expect(() => seam.getPrivateObjectStorageBackend()).toThrow('refusing silent local fallback');
    } finally {
      process.env.PRIVATE_OBJECT_STORAGE_BACKEND = previousBackend;
      process.env.NODE_ENV = previousNodeEnv;
    }
  });

  it('fail-closed backend selection: unknown backend identifiers are hard errors', async () => {
    const seam = await freshHarness();
    const previous = process.env.PRIVATE_OBJECT_STORAGE_BACKEND;
    process.env.PRIVATE_OBJECT_STORAGE_BACKEND = 's3-ish-typo';
    try {
      expect(() => seam.getPrivateObjectStorageBackend()).toThrow();
    } finally {
      process.env.PRIVATE_OBJECT_STORAGE_BACKEND = previous;
    }
  });
});
