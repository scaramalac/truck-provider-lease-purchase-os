import crypto from 'crypto';
import { emitStorageRetentionCommit } from '@/lib/observability';
import { createReadStream } from 'node:fs';
import type { Readable } from 'node:stream';
import fs from 'fs/promises';
import path from 'path';
import { createS3BackendFromEnvironment, S3_BACKEND_IDENTIFIER } from '@/lib/object-storage-s3';

const allowedTypes = new Map([
  ['application/pdf', '.pdf'],
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['text/plain', '.txt'],
  ['application/zip', '.zip']
]);
export const maxDocumentBytes = 20 * 1024 * 1024;
const storageRoot = path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.PRIVATE_STORAGE_ROOT ?? path.join('.storage', 'documents'));

export function validateDocumentFile(contentType: string, sizeBytes: number, filename: string, bytes?: Buffer) {
  const extension = allowedTypes.get(contentType.toLowerCase());
  if (!extension) throw new Error('Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, ZIP.');
  if (sizeBytes <= 0) throw new Error('Document is empty');
  if (sizeBytes > maxDocumentBytes) throw new Error('Document exceeds the 20 MB limit');
  const lowerFilename = filename.toLowerCase();
  if (!lowerFilename.endsWith(extension) && !(extension === '.jpg' && lowerFilename.endsWith('.jpeg'))) throw new Error('File extension must match content type');
  if (bytes) {
    const signatures: Record<string, number[][]> = {
      'application/pdf': [[0x25, 0x50, 0x44, 0x46]],
      'image/png': [[0x89, 0x50, 0x4e, 0x47]],
      'image/jpeg': [[0xff, 0xd8, 0xff]],
      'application/zip': [[0x50, 0x4b, 0x03, 0x04]]
    };
    const expected = signatures[contentType.toLowerCase()];
    if (expected && !expected.some((signature) => signature.every((byte, index) => bytes[index] === byte))) {
      throw new Error('File content signature does not match declared type');
    }
    if (contentType.toLowerCase() === 'text/plain' && bytes.includes(0)) throw new Error('Text document contains binary content');
  }
  return extension;
}

export type LocalMalwareScanResult = {
  status: 'clean' | 'suspicious' | 'infected';
  evidenceReference: string;
  detail: string;
};

export function scanDocumentBytesLocally(contentType: string, bytes: Buffer): LocalMalwareScanResult {
  const prefix = bytes.subarray(0, 4).toString('hex');
  if (bytes.subarray(0, 2).toString('latin1') === 'MZ' || prefix === '7f454c46') {
    return { status: 'infected', evidenceReference: 'local-heuristic-executable-signature-v1', detail: 'Executable binary signature detected in uploaded document payload' };
  }
  const ascii = bytes.toString('latin1');
  if (contentType.toLowerCase() === 'application/pdf' && /\/JavaScript|\/JS\b|\/OpenAction/i.test(ascii)) {
    return { status: 'suspicious', evidenceReference: 'local-heuristic-pdf-active-content-v1', detail: 'PDF contains active-content markers and requires malware-scanning review before download' };
  }
  if (contentType.toLowerCase() === 'application/zip' && /\.(exe|dll|bat|cmd|scr|msi)(\x00|\s|$)/i.test(ascii)) {
    return { status: 'suspicious', evidenceReference: 'local-heuristic-archive-executable-name-v1', detail: 'Archive appears to contain executable filenames and requires malware-scanning review before download' };
  }
  return { status: 'clean', evidenceReference: 'local-heuristic-no-active-content-v1', detail: 'No local executable or active-content heuristic matched; production malware scanning remains unconfigured' };
}

export type StoredObject = {
  storageKey: string;
  sha256: string;
};

export interface PrivateObjectStorageBackend {
  putObject(organizationId: string, bytes: Buffer): Promise<StoredObject>;
  getObject(storageKey: string): Promise<Buffer>;
  createObjectReadStream(storageKey: string): Readable;
  deleteUncommittedObject(storageKey: string, expectedSha256: string): Promise<void>;
  /**
   * Retention-at-commit transition (phase-13 WS5 R5-1). Callers invoke this
   * BEFORE the database commit that makes the object referenced evidence, so a
   * crash never leaves a committed-reference-but-unretained object.
   */
  commitObjectRetention(storageKey: string, expectedSha256: string): Promise<void>;
}

class LocalPrivateObjectStorageBackend implements PrivateObjectStorageBackend {
  async putObject(organizationId: string, bytes: Buffer): Promise<StoredObject> {
    const id = crypto.randomUUID();
    const directory = path.join(storageRoot, organizationId);
    await fs.mkdir(directory, { recursive: true, mode: 0o700 });
    const filename = `${id}.bin`;
    const fullPath = path.join(/* turbopackIgnore: true */ directory, filename);
    await fs.writeFile(fullPath, bytes, { mode: 0o600 });
    return {
      storageKey: path.posix.join(organizationId, filename),
      sha256: crypto.createHash('sha256').update(bytes).digest('hex')
    };
  }

  private objectPath(storageKey: string) {
    const normalized = path.normalize(storageKey).replace(/^([.][.][/\\])+/, '');
    const fullPath = path.join(/* turbopackIgnore: true */ storageRoot, normalized);
    if (!fullPath.startsWith(storageRoot)) throw new Error('Invalid document storage key');
    return fullPath;
  }

  async getObject(storageKey: string): Promise<Buffer> {
    return fs.readFile(this.objectPath(storageKey));
  }

  createObjectReadStream(storageKey: string): Readable {
    return createReadStream(this.objectPath(storageKey));
  }

  async deleteUncommittedObject(storageKey: string, expectedSha256: string): Promise<void> {
    const objectPath = this.objectPath(storageKey);
    const bytes = await fs.readFile(objectPath);
    const actualSha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    if (actualSha256 !== expectedSha256) throw new Error('Uncommitted object cleanup integrity mismatch');
    await fs.rm(objectPath);
  }

  async commitObjectRetention(storageKey: string, expectedSha256: string): Promise<void> {
    const objectPath = this.objectPath(storageKey);
    const bytes = await fs.readFile(objectPath);
    const actualSha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    if (actualSha256 !== expectedSha256) throw new Error('Object retention commit integrity mismatch');
    // The local filesystem backend carries no object-lock semantics; retention
    // is honestly a no-op here. Immutability guarantees exist only on the S3
    // object-lock backend, which is why local remains development-only.
  }
}

export function getPrivateObjectStorageBackend(): PrivateObjectStorageBackend {
  const backend = process.env.PRIVATE_OBJECT_STORAGE_BACKEND ?? 'local_private_development';
  if (!process.env.PRIVATE_OBJECT_STORAGE_BACKEND && process.env.NODE_ENV === 'production') {
    // Design constraint (phase-13 WS5): no silent local fallback in production.
    // An unset backend variable in production means the deployment forgot its
    // storage configuration — fail closed rather than writing legal evidence to
    // an ephemeral local filesystem.
    throw new Error('PRIVATE_OBJECT_STORAGE_BACKEND is not configured in production; refusing silent local fallback (fail-closed)');
  }
  if (backend === 'local_private_development') {
    return new LocalPrivateObjectStorageBackend();
  }
  if (backend === S3_BACKEND_IDENTIFIER) {
    // Fail-closed: missing or partial bucket configuration throws inside the
    // factory — there is no silent local fallback when S3 is selected.
    return createS3BackendFromEnvironment();
  }
  throw new Error(`Private object storage backend ${backend} is registered as an adapter boundary but is not configured in this environment`);
}

export async function storeDocumentBytes(organizationId: string, bytes: Buffer) {
  return getPrivateObjectStorageBackend().putObject(organizationId, bytes);
}

export async function readDocumentBytes(storageKey: string) {
  return getPrivateObjectStorageBackend().getObject(storageKey);
}

export function createDocumentObjectReadStream(storageKey: string) {
  return getPrivateObjectStorageBackend().createObjectReadStream(storageKey);
}

export async function deleteUncommittedDocumentObject(storageKey: string, expectedSha256: string) {
  return getPrivateObjectStorageBackend().deleteUncommittedObject(storageKey, expectedSha256);
}

export async function commitDocumentObjectRetention(storageKey: string, expectedSha256: string) {
  // Observability instrumentation (additive-only): emission is total by
  // construction — it cannot throw and runs synchronously after the outcome
  // is determined, so behavior at this site is invariant with or without it.
  try {
    const result = await getPrivateObjectStorageBackend().commitObjectRetention(storageKey, expectedSha256);
    emitStorageRetentionCommit({ storageKey, outcome: 'success' });
    return result;
  } catch (error) {
    emitStorageRetentionCommit({ storageKey, outcome: 'failure', errorClass: (error as Error)?.constructor?.name ?? 'unknown' });
    throw error;
  }
}

export async function hashDocumentObject(storageKey: string) {
  const hash = crypto.createHash('sha256');
  for await (const chunk of createDocumentObjectReadStream(storageKey)) {
    hash.update(chunk);
  }
  return hash.digest('hex');
}
