// Retention-conformance audit — R5-1a residual compensating detection control.
// Design canon: docs/PHASE13_S3_STORAGE_ADAPTER.md addendum-3 (2026-12-23).
// Removing bucket-level default retention shifted enforcement from structural to
// procedural; this audit is the detection control that restores the enforcement
// property detectably-within-hours. Lane: data-analyst (implementation retasking
// directive 2026-12-24). The audit consumes backend interfaces, never internals.

export type RetentionMode = 'COMPLIANCE' | 'GOVERNANCE' | null;

export type InventoryObject = {
  key: string;
  lastModified: Date;
  retentionMode: RetentionMode;
  retainUntil: Date | null;
};

// Contract seam: the inventory source is the audit-side interface the storage
// backend family must satisfy. Implementations: local-disk (dev/contract),
// S3 inventory (bound at backend landing — software-factory surface).
export interface RetentionInventorySource {
  listObjects(): Promise<InventoryObject[]>;
}

// Contract seam: committed-storage-key reference source. Production binding is
// the document_objects table (storage_key is the DB commit reference); tests
// bind fakes. The audit never queries the database directly — it consumes this
// interface so the reference semantics stay explicit and testable.
export interface CommitReferenceSource {
  listCommittedStorageKeys(): Promise<Set<string>>;
}

export type RetentionFindingKind =
  | 'unretained-object-past-commit-window'
  | 'retained-orphan-object'
  | 'retention-short-of-policy'
  | 'malformed-retention-state';

export type RetentionFinding = {
  kind: RetentionFindingKind;
  objectKey: string;
  lastModified: string;
  detail: string;
  dbReferencePresent: boolean;
  retentionMode: RetentionMode;
  retainUntil: string | null;
};

export type RetentionAuditVerdict = {
  status: 'conformant' | 'findings';
  visibilitySelfCheck: {
    committedKeyCount: number;
    suspectVisibilityIncomplete: boolean;
    detail: string;
  };
  findings: RetentionFinding[];
  census: {
    objectsEnumerated: number;
    objectsWithinCommitWindow: number;
    objectsAudited: number;
    compliantObjects: number;
  };
  parameters: {
    commitWindowMs: number;
    policyRetentionMs: number;
    evaluatedAt: string;
  };
};

export const DEFAULT_COMMIT_WINDOW_MS = 60 * 60 * 1000; // design value: 1 hour

export function evaluateRetentionConformance(input: {
  inventory: InventoryObject[];
  committedKeys: Set<string>;
  now: Date;
  commitWindowMs?: number;
  policyRetentionMs: number;
}): RetentionAuditVerdict {
  const commitWindowMs = input.commitWindowMs ?? DEFAULT_COMMIT_WINDOW_MS;
  const nowMs = input.now.getTime();
  const findings: RetentionFinding[] = [];
  let withinWindow = 0;
  let compliant = 0;

  for (const object of input.inventory) {
    if (!(object.lastModified instanceof Date) || Number.isNaN(object.lastModified.getTime()) || typeof object.key !== 'string' || object.key.length === 0) {
      findings.push({
        kind: 'malformed-retention-state',
        objectKey: typeof object?.key === 'string' ? object.key : '(unreadable)',
        lastModified: '(unreadable)',
        dbReferencePresent: false,
        retentionMode: object?.retentionMode ?? null,
        retainUntil: null,
        detail: 'inventory entry malformed at runtime — missing key or invalid last-modified; inventory-adapter output cannot be trusted as conformance evidence',
      });
      continue;
    }
    const ageMs = nowMs - object.lastModified.getTime();
    if (ageMs < commitWindowMs) {
      withinWindow += 1;
      continue;
    }
    const dbReferencePresent = input.committedKeys.has(object.key);
    const base = {
      objectKey: object.key,
      lastModified: object.lastModified.toISOString(),
      dbReferencePresent,
      retentionMode: object.retentionMode,
      retainUntil: object.retainUntil instanceof Date && !Number.isNaN(object.retainUntil.getTime()) ? object.retainUntil.toISOString() : null,
    };
    if (object.retentionMode !== 'COMPLIANCE') {
      findings.push({
        ...base,
        kind: 'unretained-object-past-commit-window',
        detail: dbReferencePresent
          ? 'object past commit window lacks compliance-mode retention while a database commit references it — crashed commit transition or adapter defect'
          : 'object past commit window lacks compliance-mode retention and no database commit references it — commit-window cleanup failure or adapter defect',
      });
      continue;
    }
    // RA-B1 repair: malformed or incomplete inventory data is fail-closed.
    // Mode alone is never the policy surface — COMPLIANCE mode with missing,
    // non-Date, or impossible retain-until is a finding, never conformance.
    // Scan failure is indistinguishable from nonconformity; partial adapter
    // output must not erase the evidence this audit exists to detect.
    const retainUntilValid = object.retainUntil instanceof Date && !Number.isNaN(object.retainUntil.getTime());
    if (!retainUntilValid) {
      findings.push({
        ...base,
        kind: 'malformed-retention-state',
        detail: 'compliance-mode retention reported without a valid retain-until — inventory data incomplete or malformed; fail-closed per detection-control doctrine',
      });
      continue;
    }
    if (object.retainUntil!.getTime() <= object.lastModified.getTime()) {
      findings.push({
        ...base,
        kind: 'malformed-retention-state',
        detail: 'retain-until precedes or equals last-modified — impossible retention state indicates inventory-adapter defect; fail-closed',
      });
      continue;
    }
    if (!dbReferencePresent) {
      findings.push({
        ...base,
        kind: 'retained-orphan-object',
        detail: 'object carries compliance-mode retention but no database commit references it past the commit window — retained orphan (bounded object-lock cost of the R5-1 resolution)',
      });
      continue;
    }
    if (object.retainUntil!.getTime() < object.lastModified.getTime() + input.policyRetentionMs) {
      findings.push({
        ...base,
        kind: 'retention-short-of-policy',
        detail: 'compliance-mode retention present but retain-until precedes the policy horizon — retention set shorter than object_lock_retention_years contract',
      });
      continue;
    }
    compliant += 1;
  }

  // Visibility self-check (noe advisory condition 1 hardening): the audit
  // cannot prove its own row-visibility completeness, but the failure
  // signature is enumerable — zero committed keys while objects age past the
  // commit window is exactly what an RLS-misconfigured zero-visibility read
  // produces. A brand-new deployment legitimately has zero commits; the check
  // therefore fires only when audited (past-window) inventory is non-empty,
  // making true-positive noise minimal at pilot while catching the catastrophic
  // misconfiguration. Suspect visibility is itself a finding — fail-closed.
  const auditedCount = input.inventory.length - withinWindow;
  const suspectVisibilityIncomplete = input.committedKeys.size === 0 && auditedCount > 0;
  const visibilitySelfCheck = {
    committedKeyCount: input.committedKeys.size,
    suspectVisibilityIncomplete,
    detail: suspectVisibilityIncomplete
      ? 'zero committed keys enumerated while past-window inventory is non-empty — the RLS-misconfiguration signature; visibility is suspect-incomplete (noe advisory hardening)'
      : 'committed-key visibility consistent with inventory census',
  };
  if (suspectVisibilityIncomplete) {
    findings.push({
      kind: 'malformed-retention-state',
      objectKey: '(audit-visibility)',
      lastModified: input.now.toISOString(),
      dbReferencePresent: false,
      retentionMode: null,
      retainUntil: null,
      detail: visibilitySelfCheck.detail,
    });
  }

  return {
    status: findings.length === 0 ? 'conformant' : 'findings',
    visibilitySelfCheck,
    findings,
    census: {
      objectsEnumerated: input.inventory.length,
      objectsWithinCommitWindow: withinWindow,
      objectsAudited: input.inventory.length - withinWindow,
      compliantObjects: compliant,
    },
    parameters: {
      commitWindowMs,
      policyRetentionMs: input.policyRetentionMs,
      evaluatedAt: input.now.toISOString(),
    },
  };
}

export async function runRetentionAudit(input: {
  inventorySource: RetentionInventorySource;
  referenceSource: CommitReferenceSource;
  now?: Date;
  commitWindowMs?: number;
  policyRetentionMs: number;
}): Promise<RetentionAuditVerdict> {
  const [inventory, committedKeys] = await Promise.all([
    input.inventorySource.listObjects(),
    input.referenceSource.listCommittedStorageKeys(),
  ]);
  return evaluateRetentionConformance({
    inventory,
    committedKeys,
    now: input.now ?? new Date(),
    ...(input.commitWindowMs !== undefined ? { commitWindowMs: input.commitWindowMs } : {}),
    policyRetentionMs: input.policyRetentionMs,
  });
}
