// S3 inventory source for the retention-conformance audit — RA-C1 closure slice.
// Architecture note: enumeration is audit-side infrastructure. The backend's
// interface (PrivateObjectStorageBackend / S3ObjectLockPort) carries no list
// operation because the backend never enumerates — write/read/commit paths
// only. The audit's inventory need is therefore implemented here against the
// service contract (ListObjectsV2 + HeadObject), never against backend
// internals. Pagination is fail-closed: truncated or incomplete enumeration
// throws — partial inventory is nonconformity-shaped, never silent.
//
// Retention semantics consumed: object-lock mode and retain-until are read
// per-object via HeadObject (ObjectLockMode / ObjectLockRetainUntilDate) —
// the same response fields the landed backend's headObject port consumes.
// N+1 head-per-object is honest at pilot volume; registered as a scaling note
// for the operations pass, not hidden.

import { HeadObjectCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';
import type { InventoryObject, RetentionInventorySource } from '@/lib/retention-audit';

// Minimal port shape for contract-testing — production binding wires the real
// S3Client; tests bind fakes. Pagination and per-object head behavior are the
// audit's correctness surface, so they are the seam.
export interface S3InventoryPort {
  listPage(input: { bucket: string; continuationToken?: string }): Promise<{
    keys: { key: string; lastModified: Date }[];
    nextContinuationToken?: string | undefined;
    isTruncated: boolean;
  }>;
  headObject(input: { bucket: string; key: string }): Promise<{
    objectLockRetainUntilDate?: Date | undefined;
    objectLockMode?: string | undefined;
  }>;
}

export function createS3InventorySourceFromPort(port: S3InventoryPort, bucket: string): RetentionInventorySource {
  return {
    async listObjects(): Promise<InventoryObject[]> {
      const objects: InventoryObject[] = [];
      let continuationToken: string | undefined;
      do {
        const page = await port.listPage({ bucket, ...(continuationToken !== undefined ? { continuationToken } : {}) });
        for (const entry of page.keys) {
          // fail-closed on malformed listing entries — enumeration data is
          // conformance evidence; unparseable entries are scan failures.
          if (!(entry.lastModified instanceof Date) || Number.isNaN(entry.lastModified.getTime())) {
            throw new Error(`S3 listing entry for key '${entry.key}' carried invalid last-modified — enumeration cannot be trusted`);
          }
          const head = await port.headObject({ bucket, key: entry.key });
          const mode = head.objectLockMode === 'COMPLIANCE' ? 'COMPLIANCE' : head.objectLockMode === 'GOVERNANCE' ? 'GOVERNANCE' : null;
          objects.push({
            key: entry.key,
            lastModified: entry.lastModified,
            retentionMode: mode,
            retainUntil: head.objectLockRetainUntilDate ?? null,
          });
        }
        if (!page.isTruncated) break;
        if (!page.nextContinuationToken) {
          throw new Error('S3 listing truncated but no continuation token returned — enumeration incomplete; fail-closed');
        }
        continuationToken = page.nextContinuationToken;
      } while (true);
      return objects;
    },
  };
}

export function createS3InventorySource(input: { bucket: string; region: string; client?: S3Client }): RetentionInventorySource {
  const client = input.client ?? new S3Client({ region: input.region });
  const port: S3InventoryPort = {
    async listPage({ bucket, continuationToken }) {
      const response = await client.send(new ListObjectsV2Command({
        Bucket: bucket,
        ...(continuationToken !== undefined ? { ContinuationToken: continuationToken } : {}),
      }));
      return {
        keys: (response.Contents ?? []).flatMap((entry) => {
          if (!entry.Key) return [];
          if (!(entry.LastModified instanceof Date)) {
            throw new Error(`S3 listing entry for key '${entry.Key}' carried no parseable last-modified — enumeration cannot be trusted; fail-closed`);
          }
          return [{ key: entry.Key, lastModified: entry.LastModified }];
        }),
        ...(response.NextContinuationToken !== undefined ? { nextContinuationToken: response.NextContinuationToken } : {}),
        isTruncated: response.IsTruncated === true,
      };
    },
    async headObject({ bucket, key }) {
      const response = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
      return {
        ...(response.ObjectLockRetainUntilDate !== undefined ? { objectLockRetainUntilDate: response.ObjectLockRetainUntilDate } : {}),
        ...(response.ObjectLockMode !== undefined ? { objectLockMode: response.ObjectLockMode } : {}),
      };
    },
  };
  return createS3InventorySourceFromPort(port, input.bucket);
}
