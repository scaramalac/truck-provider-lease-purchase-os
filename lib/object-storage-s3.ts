import crypto from 'crypto';
import { PassThrough, Readable } from 'node:stream';

/**
 * Phase 13 WS5: S3 object-lock backend for private document storage.
 * Binding constraints from docs/PHASE13_S3_STORAGE_ADAPTER.md plus the
 * adjudicated adversarial-review resolutions:
 *  - write-once ULID-scoped keys (R5-3: never content-addressed — byte-identical
 *    legal documents must never collide, and keys never derive from user filenames)
 *  - ChecksumSHA256 write headers (R5-2: the service rejects corrupted transfers)
 *  - per-object retention-at-commit (R5-1: uncommitted writes carry NO retention;
 *    the commit transition sets compliance-mode retention ordered retention-first)
 *  - fail-closed missing bucket configuration, no silent local fallback
 *  - metadata discipline: content hash and byte length only — never personal data
 * This module never logs object bytes, presigned urls, or bucket internals.
 */

const ULID_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const ULID_TIME_LENGTH = 10;
const ULID_RANDOM_LENGTH = 16;

let ulidLastTime = -1;
let ulidLastRandom: number[] = [];

function encodeUlidTime(time: number): string {
  if (!Number.isInteger(time) || time < 0 || time >= 2 ** 48) throw new Error('ULID time component out of range');
  let remaining = time;
  let encoded = '';
  for (let index = 0; index < ULID_TIME_LENGTH; index += 1) {
    encoded = ULID_ALPHABET[remaining % 32] + encoded;
    remaining = Math.floor(remaining / 32);
  }
  return encoded;
}

function randomUlidComponent(): number[] {
  const bytes = crypto.randomBytes(10);
  const digits: number[] = [];
  // 16 base32 digits = 80 bits, taken most-significant first from 10 random bytes.
  let accumulator = 0;
  let bits = 0;
  let byteIndex = 0;
  while (digits.length < ULID_RANDOM_LENGTH) {
    if (bits < 5) {
      accumulator = (accumulator << 8) | bytes[byteIndex]!;
      byteIndex += 1;
      bits += 8;
    }
    bits -= 5;
    digits.push((accumulator >>> bits) & 31);
    accumulator &= (1 << bits) - 1;
  }
  return digits;
}

function incrementUlidRandom(digits: number[]): number[] | null {
  const incremented = [...digits];
  for (let index = ULID_RANDOM_LENGTH - 1; index >= 0; index -= 1) {
    if (incremented[index]! < 31) {
      incremented[index]! += 1;
      return incremented;
    }
    incremented[index] = 0;
  }
  return null;
}

export function generateUlid(now: number = Date.now()): string {
  // Monotonicity must survive clock regression (NTP step-back, manual adjustment):
  // freeze the time component at the last-seen time rather than emitting a
  // time-ordered prefix inversion. Uniqueness is unaffected either way (fresh
  // entropy or increment both hold), but consumers scanning keys in lexical
  // order rely on the monotonicity claim being unconditional.
  if (now < ulidLastTime) now = ulidLastTime;
  if (now === ulidLastTime) {
    const incremented = incrementUlidRandom(ulidLastRandom);
    if (incremented) {
      ulidLastRandom = incremented;
    } else {
      // Randomness space exhausted inside one millisecond: wait semantics are
      // impossible in a synchronous function, so fall through to fresh entropy.
      // Collision probability remains the raw 80-bit birthday bound.
      ulidLastRandom = randomUlidComponent();
    }
  } else {
    ulidLastTime = now;
    ulidLastRandom = randomUlidComponent();
  }
  return encodeUlidTime(now) + ulidLastRandom.map((digit) => ULID_ALPHABET[digit]).join('');
}

const STORAGE_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*\/[0-9A-HJKMNP-TV-Z]{26}\.bin$/;

export function assertValidObjectStorageKey(storageKey: string): void {
  if (storageKey.includes('..') || !STORAGE_KEY_PATTERN.test(storageKey)) {
    throw new Error('Invalid document storage key');
  }
}

export function deriveS3ObjectKey(organizationId: string, ulid: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(organizationId)) throw new Error('Invalid organization id for object storage scoping');
  return `${organizationId}/${ulid}.bin`;
}

/**
 * Narrow port over the S3 operations this backend uses. The production factory
 * wraps the AWS SDK; tests inject an in-memory implementation. Keeping the port
 * minimal is deliberate: the adapter is the single seam for document bytes.
 */
export interface S3ObjectLockPort {
  putObject(input: {
    bucket: string;
    key: string;
    body: Buffer;
    checksumSha256Base64: string;
    metadata: Record<string, string>;
  }): Promise<{ checksumSha256Base64?: string | undefined }>;
  headObject(input: { bucket: string; key: string }): Promise<{
    metadata: Record<string, string>;
    objectLockRetainUntilDate?: Date | undefined;
    objectLockMode?: string | undefined;
  }>;
  getObject(input: { bucket: string; key: string }): Promise<{ body: Readable }>;
  putObjectRetention(input: {
    bucket: string;
    key: string;
    mode: 'COMPLIANCE';
    retainUntilDate: Date;
  }): Promise<void>;
  deleteObject(input: { bucket: string; key: string }): Promise<void>;
}

export type S3BackendConfig = {
  bucket: string;
  retentionYears: number;
};

export function readS3BackendConfigFromEnvironment(env: Record<string, string | undefined> = process.env): S3BackendConfig {
  const bucket = env.PRIVATE_OBJECT_STORAGE_S3_BUCKET;
  if (!bucket || bucket.trim().length === 0) {
    throw new Error('S3 private object storage is selected but PRIVATE_OBJECT_STORAGE_S3_BUCKET is not configured; refusing to initialize (fail-closed, no silent local fallback)');
  }
  const retentionYearsRaw = env.PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS;
  const retentionYears = retentionYearsRaw ? Number(retentionYearsRaw) : NaN;
  if (!Number.isInteger(retentionYears) || retentionYears <= 0 || retentionYears > 100) {
    throw new Error('S3 private object storage requires PRIVATE_OBJECT_STORAGE_S3_RETENTION_YEARS as a positive integer matching the aws-storage module object_lock_retention_years contract; refusing to initialize (fail-closed)');
  }
  return { bucket: bucket.trim(), retentionYears };
}

export class S3PrivateObjectStorageBackend {
  constructor(
    private readonly port: S3ObjectLockPort,
    private readonly config: S3BackendConfig
  ) {}

  async putObject(organizationId: string, bytes: Buffer): Promise<{ storageKey: string; sha256: string }> {
    const sha256Hex = crypto.createHash('sha256').update(bytes).digest('hex');
    const checksumSha256Base64 = crypto.createHash('sha256').update(bytes).digest('base64');
    const storageKey = deriveS3ObjectKey(organizationId, generateUlid());
    // Write-once by construction: the key embeds a fresh ULID, so no update or
    // overwrite operation exists at this layer. Uncommitted writes carry NO
    // retention — retention attaches only at the commit transition.
    const result = await this.port.putObject({
      bucket: this.config.bucket,
      key: storageKey,
      body: bytes,
      checksumSha256Base64,
      metadata: {
        'sha256': sha256Hex,
        'byte-length': String(bytes.byteLength)
      }
    });
    // R5-2: the service validates the transfer against the checksum header.
    // When the service echoes a checksum, verify it here too — mismatch means
    // the object is poison and the write is a hard error.
    if (result.checksumSha256Base64 && result.checksumSha256Base64 !== checksumSha256Base64) {
      throw new Error('S3 write checksum verification failed; object treated as poison');
    }
    return { storageKey, sha256: sha256Hex };
  }

  async getObject(storageKey: string): Promise<Buffer> {
    assertValidObjectStorageKey(storageKey);
    const { body } = await this.port.getObject({ bucket: this.config.bucket, key: storageKey });
    const chunks: Buffer[] = [];
    for await (const chunk of body) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  createObjectReadStream(storageKey: string): Readable {
    assertValidObjectStorageKey(storageKey);
    // Lazy stream: the fetch starts when the caller reads, matching the local
    // backend's createReadStream laziness. Errors propagate as stream errors.
    const passThrough = new PassThrough();
    this.port.getObject({ bucket: this.config.bucket, key: storageKey })
      .then(({ body }) => {
        body.on('error', (error) => passThrough.destroy(error));
        body.pipe(passThrough);
      })
      .catch((error) => passThrough.destroy(error));
    return passThrough;
  }

  async deleteUncommittedObject(storageKey: string, expectedSha256: string): Promise<void> {
    assertValidObjectStorageKey(storageKey);
    const head = await this.port.headObject({ bucket: this.config.bucket, key: storageKey });
    if (head.metadata['sha256'] !== expectedSha256) throw new Error('Uncommitted object cleanup integrity mismatch');
    // Deletion exists strictly for pre-commit cleanup. Object-lock compliance
    // mode would already refuse this at the service layer, but the adapter
    // fails closed earlier and with a clearer error: a retained object is
    // committed evidence and must never flow through the cleanup path.
    if (head.objectLockRetainUntilDate) {
      throw new Error('Refusing cleanup-path deletion of a retention-bearing object; retained objects are committed evidence');
    }
    await this.port.deleteObject({ bucket: this.config.bucket, key: storageKey });
  }

  /**
   * Commit transition (R5-1): attach compliance-mode per-object retention.
   * Ordering contract: callers invoke this BEFORE the database commit that
   * makes the object referenced evidence, so a crash can never leave a
   * committed-reference-but-unretained object. The reverse ordering failure
   * (retained-but-unreferenced) is benign: the object is immutable either way
   * and is reclaimable only after retention expiry.
   */
  async commitObjectRetention(storageKey: string, expectedSha256: string): Promise<void> {
    assertValidObjectStorageKey(storageKey);
    const head = await this.port.headObject({ bucket: this.config.bucket, key: storageKey });
    if (head.metadata['sha256'] !== expectedSha256) throw new Error('Object retention commit integrity mismatch');
    if (head.objectLockRetainUntilDate) {
      // Idempotent under retry: compliance-mode retention cannot be shortened,
      // so a repeated commit for the same object is already satisfied. A
      // differing hash would have thrown above.
      return;
    }
    const retainUntilDate = new Date(Date.now() + this.config.retentionYears * 365.25 * 24 * 60 * 60 * 1000);
    await this.port.putObjectRetention({
      bucket: this.config.bucket,
      key: storageKey,
      mode: 'COMPLIANCE',
      retainUntilDate
    });
  }
}

export const S3_BACKEND_IDENTIFIER = 's3_private_documents';

export function createS3BackendFromEnvironment(): S3PrivateObjectStorageBackend {
  const config = readS3BackendConfigFromEnvironment();
  const region = process.env.PRIVATE_OBJECT_STORAGE_S3_REGION ?? process.env.AWS_REGION;
  if (!region) throw new Error('S3 private object storage requires PRIVATE_OBJECT_STORAGE_S3_REGION or AWS_REGION; refusing to initialize (fail-closed)');
  // Lazy SDK loading: the aws-sdk module graph costs seconds to import and must
  // not be paid by every consumer of lib/storage in every environment — only by
  // the first actual S3 operation in an environment that selected this backend.
  // The factory stays synchronous (the selection seam is synchronous); the cost
  // defers into the first port call, which was always async. The promise is
  // cached so the import happens exactly once per process.
  let realPortPromise: Promise<S3ObjectLockPort> | null = null;
  const realPort = (): Promise<S3ObjectLockPort> => {
    realPortPromise ??= (async (): Promise<S3ObjectLockPort> => {
      const { S3Client, PutObjectCommand, HeadObjectCommand, GetObjectCommand, PutObjectRetentionCommand, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
      const client = new S3Client({ region });
      return {
        async putObject(input) {
          const response = await client.send(new PutObjectCommand({
            Bucket: input.bucket,
            Key: input.key,
            Body: input.body,
            ChecksumSHA256: input.checksumSha256Base64,
            Metadata: input.metadata
          }));
          return { checksumSha256Base64: response.ChecksumSHA256 ?? undefined };
        },
        async headObject(input) {
          const response = await client.send(new HeadObjectCommand({ Bucket: input.bucket, Key: input.key }));
          return {
            metadata: (response.Metadata ?? {}) as Record<string, string>,
            objectLockRetainUntilDate: response.ObjectLockRetainUntilDate ?? undefined,
            objectLockMode: response.ObjectLockMode ?? undefined
          };
        },
        async getObject(input) {
          const response = await client.send(new GetObjectCommand({ Bucket: input.bucket, Key: input.key }));
          if (!response.Body) throw new Error('S3 object response carried no body');
          return { body: response.Body as unknown as Readable };
        },
        async putObjectRetention(input) {
          await client.send(new PutObjectRetentionCommand({
            Bucket: input.bucket,
            Key: input.key,
            Retention: { Mode: input.mode, RetainUntilDate: input.retainUntilDate }
          }));
        },
        async deleteObject(input) {
          await client.send(new DeleteObjectCommand({ Bucket: input.bucket, Key: input.key }));
        }
      };
    })();
    return realPortPromise;
  };
  const port: S3ObjectLockPort = {
    putObject: async (input) => (await realPort()).putObject(input),
    headObject: async (input) => (await realPort()).headObject(input),
    getObject: async (input) => (await realPort()).getObject(input),
    putObjectRetention: async (input) => (await realPort()).putObjectRetention(input),
    deleteObject: async (input) => (await realPort()).deleteObject(input)
  };
  return new S3PrivateObjectStorageBackend(port, config);
}
