// Inventory-source bindings for the retention-conformance audit.
// Deployment contract (binding, registered honestly): the commit-reference
// source MUST run with row-visibility over ALL document_objects rows —
// document_objects is RLS-protected, so a visibility-limited role sees a
// partial key set and every unseen committed object becomes a false
// retained-orphan finding. The audit cannot detect its own visibility
// incompleteness (silent-absence at the audit layer); the binding requirement
// is therefore a deployment contract, not a runtime check: use a system /
// bypassrls connection, and treat any migration of the RLS posture of
// document_objects as an audit-relevant change.

import fs from 'fs/promises';
import path from 'path';
import type { Pool } from 'pg';
import type { CommitReferenceSource, InventoryObject, RetentionInventorySource } from '@/lib/retention-audit';

export function createDocumentObjectsReferenceSource(pool: Pool): CommitReferenceSource {
  return {
    async listCommittedStorageKeys(): Promise<Set<string>> {
      const result = await pool.query<{ storage_key: string }>(
        'select storage_key from document_objects where storage_key is not null'
      );
      return new Set(result.rows.map((row) => row.storage_key));
    },
  };
}

// Local-disk inventory source — dev/contract binding for the existing
// LocalPrivateObjectStorageBackend layout (organizationId/key.bin under
// PRIVATE_STORAGE_ROOT). The local backend implements no retention, so every
// object it holds enumerates with retentionMode null — the honest contract
// reflection of a backend that does not support the commit transition.
export function createLocalDiskInventorySource(storageRoot: string, options?: { allowMissingRoot?: boolean }): RetentionInventorySource {
  return {
    async listObjects(): Promise<InventoryObject[]> {
      const objects: InventoryObject[] = [];
      let orgEntries: string[];
      try {
        orgEntries = await fs.readdir(storageRoot);
      } catch (error) {
        // Vacuity-hazard repair (security review 2026-12-24): a missing or
        // misconfigured root is NOT an empty inventory — 'empty existing root'
        // and 'missing root' are different security states. Default is
        // fail-closed; empty-store attestation must be explicit and operator-visible.
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
          if (options?.allowMissingRoot) return [];
          throw new Error(`inventory root missing: ${storageRoot} — fail-closed; set explicit allowMissingRoot attestation only for a known-empty store`);
        }
        throw error;
      }
      for (const orgEntry of orgEntries) {
        const orgDir = path.join(storageRoot, orgEntry);
        const orgStat = await fs.stat(orgDir);
        if (!orgStat.isDirectory()) continue;
        for (const file of await fs.readdir(orgDir)) {
          const fullPath = path.join(orgDir, file);
          const stat = await fs.stat(fullPath);
          if (!stat.isFile()) continue;
          objects.push({
            key: `${orgEntry}/${file}`,
            lastModified: stat.mtime,
            retentionMode: null,
            retainUntil: null,
          });
        }
      }
      return objects;
    },
  };
}
