import { afterEach, describe, expect, it, vi } from 'vitest';
import { Readable } from 'node:stream';
import crypto from 'crypto';
import {
  assertValidObjectStorageKey,
  deriveS3ObjectKey,
  generateUlid,
  readS3BackendConfigFromEnvironment,
  S3PrivateObjectStorageBackend,
  type S3ObjectLockPort
} from '@/lib/object-storage-s3';

type FakeObject = {
  body: Buffer;
  metadata: Record<string, string>;
  checksumSha256Base64: string;
  retainUntilDate?: Date;
  mode?: string;
};

function createFakePort(options?: { corruptChecksumEcho?: boolean }) {
  const objects = new Map<string, FakeObject>();
  const calls: string[] = [];
  const port: S3ObjectLockPort = {
    async putObject(input) {
      calls.push('putObject');
      objects.set(input.key, {
        body: Buffer.from(input.body),
        metadata: { ...input.metadata },
        checksumSha256Base64: input.checksumSha256Base64
      });
      return {
        checksumSha256Base64: options?.corruptChecksumEcho
          ? Buffer.from('corrupted').toString('base64')
          : input.checksumSha256Base64
      };
    },
    async headObject(input) {
      calls.push('headObject');
      const object = objects.get(input.key);
      if (!object) throw new Error('NoSuchKey');
      return {
        metadata: { ...object.metadata },
        objectLockRetainUntilDate: object.retainUntilDate,
        objectLockMode: object.mode
      };
    },
    async getObject(input) {
      calls.push('getObject');
      const object = objects.get(input.key);
      if (!object) throw new Error('NoSuchKey');
      return { body: Readable.from(object.body) };
    },
    async putObjectRetention(input) {
      calls.push('putObjectRetention');
      const object = objects.get(input.key);
      if (!object) throw new Error('NoSuchKey');
      object.retainUntilDate = input.retainUntilDate;
      object.mode = input.mode;
    },
    async deleteObject(input) {
      calls.push('deleteObject');
      const object = objects.get(input.key);
      if (!object) throw new Error('NoSuchKey');
      if (object.retainUntilDate) throw new Error('AccessDenied: object locked');
      objects.delete(input.key);
    }
  };
  return { port, objects, calls };
}

const config = { bucket: 'test-documents-bucket', retentionYears: 7 };

describe('ULID generation', () => {
  it('produces 26-character Crockford base32 identifiers', () => {
    const ulid = generateUlid();
    expect(ulid).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
  });

  it('is monotonic within the same millisecond', () => {
    // Times are clock-relative: the regression freeze pins lastTime to the
    // greatest time ever seen, so injected times must exceed wall clock.
    const now = Date.now() + 100000;
    const first = generateUlid(now);
    const second = generateUlid(now);
    const third = generateUlid(now);
    expect(first < second).toBe(true);
    expect(second < third).toBe(true);
  });

  it('never collides across a burst in one millisecond', () => {
    const now = Date.now() + 200000;
    const seen = new Set<string>();
    for (let index = 0; index < 500; index += 1) {
      seen.add(generateUlid(now));
    }
    expect(seen.size).toBe(500);
  });

  it('encodes the timestamp in the time-ordered prefix', () => {
    const base = Date.now() + 300000;
    const earlier = generateUlid(base);
    const later = generateUlid(base + 1);
    expect(earlier.slice(0, 10) < later.slice(0, 10)).toBe(true);
  });

  it('survives clock regression without ordering inversion (OBS-1)', () => {
    const base = Date.now() + 400000;
    const advanced = generateUlid(base + 1000);
    const regressed = generateUlid(base);
    // Time component freezes at last-seen time; ordering is preserved by the
    // same-millisecond increment path rather than inverted by the regression.
    expect(regressed.slice(0, 10) >= advanced.slice(0, 10)).toBe(true);
    expect(regressed > advanced).toBe(true);
    expect(regressed).not.toBe(advanced);
  });
});

describe('object key derivation and validation', () => {
  it('derives organization-scoped ULID keys', () => {
    const key = deriveS3ObjectKey('org-abc123', generateUlid());
    expect(key).toMatch(/^org-abc123\/[0-9A-HJKMNP-TV-Z]{26}\.bin$/);
  });

  it('accepts keys the backend itself derives', () => {
    expect(() => assertValidObjectStorageKey(deriveS3ObjectKey('org-1', generateUlid()))).not.toThrow();
  });

  it('rejects traversal, malformed, and filename-shaped keys fail-closed', () => {
    expect(() => assertValidObjectStorageKey('../evil')).toThrow();
    expect(() => assertValidObjectStorageKey('org/../../etc/passwd')).toThrow();
    expect(() => assertValidObjectStorageKey('org/contract.pdf')).toThrow();
    expect(() => assertValidObjectStorageKey('org/not-a-ulid.bin')).toThrow();
    expect(() => assertValidObjectStorageKey('')).toThrow();
  });

  it('rejects organization ids with path characters', () => {
    expect(() => deriveS3ObjectKey('../org', generateUlid())).toThrow();
    expect(() => deriveS3ObjectKey('org/evil', generateUlid())).toThrow();
  });
});

describe('S3 backend configuration', () => {
  it('fails closed when the bucket is missing', () => {
    expect(() => readS3BackendConfigFromEnvironment({ PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS: '7' })).toThrow(/fail-closed/);
  });

  it('fails closed when retention years are missing or invalid', () => {
    expect(() => readS3BackendConfigFromEnvironment({ PRIVATE_OBJECT_STORAGE_S3_BUCKET: 'b' })).toThrow(/fail-closed/);
    expect(() => readS3BackendConfigFromEnvironment({ PRIVATE_OBJECT_STORAGE_S3_BUCKET: 'b', PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS: 'zero' })).toThrow(/fail-closed/);
    expect(() => readS3BackendConfigFromEnvironment({ PRIVATE_OBJECT_STORAGE_S3_BUCKET: 'b', PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS: '0' })).toThrow(/fail-closed/);
    expect(() => readS3BackendConfigFromEnvironment({ PRIVATE_OBJECT_STORAGE_S3_BUCKET: 'b', PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS: '3.5' })).toThrow(/fail-closed/);
  });

  it('accepts complete configuration', () => {
    const parsed = readS3BackendConfigFromEnvironment({ PRIVATE_OBJECT_STORAGE_S3_BUCKET: 'documents-bucket', PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS: '7' });
    expect(parsed).toEqual({ bucket: 'documents-bucket', retentionYears: 7 });
  });
});

describe('S3PrivateObjectStorageBackend write path', () => {
  it('writes once with ULID keys, checksum headers, and disciplined metadata', async () => {
    const { port, objects, calls } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const bytes = Buffer.from('synthetic legal document bytes');
    const stored = await backend.putObject('org-test', bytes);
    expect(stored.storageKey).toMatch(/^org-test\/[0-9A-HJKMNP-TV-Z]{26}\.bin$/);
    expect(stored.sha256).toBe(crypto.createHash('sha256').update(bytes).digest('hex'));
    const object = objects.get(stored.storageKey);
    expect(object).toBeDefined();
    // Metadata discipline: hash and byte length only — no personal data fields.
    expect(Object.keys(object!.metadata).sort()).toEqual(['byte-length', 'sha256']);
    expect(object!.metadata['sha256']).toBe(stored.sha256);
    expect(object!.checksumSha256Base64).toBe(crypto.createHash('sha256').update(bytes).digest('base64'));
    expect(calls).toEqual(['putObject']);
  });

  it('never reuses keys for byte-identical writes (R5-3 collision adjudication)', async () => {
    const { port } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const bytes = Buffer.from('deterministic template output');
    const first = await backend.putObject('org-test', bytes);
    const second = await backend.putObject('org-test', bytes);
    expect(first.storageKey).not.toBe(second.storageKey);
    expect(first.sha256).toBe(second.sha256);
  });

  it('carries no retention on uncommitted writes (R5-1)', async () => {
    const { port, objects } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const stored = await backend.putObject('org-test', Buffer.from('uncommitted'));
    expect(objects.get(stored.storageKey)!.retainUntilDate).toBeUndefined();
  });

  it('treats a mismatched service checksum echo as a poison hard error', async () => {
    const { port } = createFakePort({ corruptChecksumEcho: true });
    const backend = new S3PrivateObjectStorageBackend(port, config);
    await expect(backend.putObject('org-test', Buffer.from('bytes'))).rejects.toThrow(/poison/);
  });
});

describe('S3PrivateObjectStorageBackend read path', () => {
  it('round-trips bytes through getObject', async () => {
    const { port } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const bytes = Buffer.from('round trip payload');
    const stored = await backend.putObject('org-test', bytes);
    const readBack = await backend.getObject(stored.storageKey);
    expect(readBack.equals(bytes)).toBe(true);
  });

  it('round-trips bytes through the read stream', async () => {
    const { port } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const bytes = Buffer.from('streamed payload '.repeat(100));
    const stored = await backend.putObject('org-test', bytes);
    const chunks: Buffer[] = [];
    for await (const chunk of backend.createObjectReadStream(stored.storageKey)) {
      chunks.push(Buffer.from(chunk));
    }
    expect(Buffer.concat(chunks).equals(bytes)).toBe(true);
  });

  it('rejects reads of malformed keys before any service call', async () => {
    const { port, calls } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    await expect(backend.getObject('../traversal')).rejects.toThrow(/Invalid document storage key/);
    expect(() => backend.createObjectReadStream('org/contract.pdf')).toThrow(/Invalid document storage key/);
    expect(calls).toEqual([]);
  });
});

describe('S3PrivateObjectStorageBackend retention-at-commit (R5-1)', () => {
  it('attaches compliance-mode retention at commit with the configured period', async () => {
    const { port, objects } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const stored = await backend.putObject('org-test', Buffer.from('evidence'));
    const before = Date.now();
    await backend.commitObjectRetention(stored.storageKey, stored.sha256);
    const object = objects.get(stored.storageKey)!;
    expect(object.mode).toBe('COMPLIANCE');
    const sevenYearsMs = 7 * 365.25 * 24 * 60 * 60 * 1000;
    expect(object.retainUntilDate!.getTime()).toBeGreaterThanOrEqual(before + sevenYearsMs - 1000);
    expect(object.retainUntilDate!.getTime()).toBeLessThanOrEqual(Date.now() + sevenYearsMs + 1000);
  });

  it('is idempotent under retry', async () => {
    const { port, calls } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const stored = await backend.putObject('org-test', Buffer.from('evidence'));
    await backend.commitObjectRetention(stored.storageKey, stored.sha256);
    await backend.commitObjectRetention(stored.storageKey, stored.sha256);
    expect(calls.filter((call) => call === 'putObjectRetention')).toHaveLength(1);
  });

  it('fails closed on hash mismatch at commit', async () => {
    const { port } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const stored = await backend.putObject('org-test', Buffer.from('evidence'));
    await expect(backend.commitObjectRetention(stored.storageKey, 'wrong-hash')).rejects.toThrow(/integrity mismatch/);
  });
});

describe('S3PrivateObjectStorageBackend cleanup-path deletion', () => {
  it('deletes uncommitted objects after hash verification', async () => {
    const { port, objects } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const stored = await backend.putObject('org-test', Buffer.from('scratch'));
    await backend.deleteUncommittedObject(stored.storageKey, stored.sha256);
    expect(objects.has(stored.storageKey)).toBe(false);
  });

  it('refuses deletion on hash mismatch', async () => {
    const { port, objects } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const stored = await backend.putObject('org-test', Buffer.from('scratch'));
    await expect(backend.deleteUncommittedObject(stored.storageKey, 'wrong')).rejects.toThrow(/integrity mismatch/);
    expect(objects.has(stored.storageKey)).toBe(true);
  });

  it('refuses cleanup-path deletion of retention-bearing objects absolutely', async () => {
    const { port, objects } = createFakePort();
    const backend = new S3PrivateObjectStorageBackend(port, config);
    const stored = await backend.putObject('org-test', Buffer.from('committed evidence'));
    await backend.commitObjectRetention(stored.storageKey, stored.sha256);
    await expect(backend.deleteUncommittedObject(stored.storageKey, stored.sha256)).rejects.toThrow(/committed evidence/);
    expect(objects.has(stored.storageKey)).toBe(true);
  });
});

describe('backend environment selection (fail-closed production posture)', () => {
  const ENV_KEYS = ['PRIVATE_OBJECT_STORAGE_BACKEND', 'PRIVATE_OBJECT_STORAGE_S3_BUCKET', 'PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS', 'PRIVATE_OBJECT_STORAGE_S3_REGION', 'AWS_REGION'] as const;

  function setEnv(overrides: Record<string, string | undefined>) {
    for (const key of ENV_KEYS) {
      if (key in overrides) vi.stubEnv(key, overrides[key] as string);
      else vi.stubEnv(key, undefined as unknown as string);
    }
  }

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('refuses silent local fallback in production when the backend variable is unset', async () => {
    const { getPrivateObjectStorageBackend } = await import('@/lib/storage');
    setEnv({});
    try {
      vi.stubEnv('NODE_ENV', 'production');
      expect(() => getPrivateObjectStorageBackend()).toThrow(/refusing silent local fallback/);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('permits the local development default outside production', async () => {
    const { getPrivateObjectStorageBackend } = await import('@/lib/storage');
    setEnv({});
    try {
      vi.stubEnv('NODE_ENV', 'development');
      expect(() => getPrivateObjectStorageBackend()).not.toThrow();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('fails closed when s3 is selected without complete configuration', async () => {
    const { getPrivateObjectStorageBackend } = await import('@/lib/storage');
    setEnv({ PRIVATE_OBJECT_STORAGE_BACKEND: 's3_private_documents' });
    try {
      expect(() => getPrivateObjectStorageBackend()).toThrow(/fail-closed/);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('initializes the s3 backend under complete configuration', async () => {
    const { getPrivateObjectStorageBackend } = await import('@/lib/storage');
    setEnv({
      PRIVATE_OBJECT_STORAGE_BACKEND: 's3_private_documents',
      PRIVATE_OBJECT_STORAGE_S3_BUCKET: 'documents-bucket',
      PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS: '7',
      PRIVATE_OBJECT_STORAGE_S3_REGION: 'us-east-1'
    });
    try {
      expect(() => getPrivateObjectStorageBackend()).not.toThrow();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('rejects unknown backend identifiers', async () => {
    const { getPrivateObjectStorageBackend } = await import('@/lib/storage');
    setEnv({ PRIVATE_OBJECT_STORAGE_BACKEND: 'mystery_backend' });
    try {
      expect(() => getPrivateObjectStorageBackend()).toThrow(/not configured/);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
