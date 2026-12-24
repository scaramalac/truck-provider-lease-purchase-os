// Retention-conformance audit runner — scheduled-scan entrypoint.
// Fail-closed per design canon addendum-3: scan failure is indistinguishable
// from nonconformity until proven otherwise, so ANY execution failure emits
// failure evidence and exits nonzero. Zero-finding scans emit conformant
// evidence. Evidence is JSON on stdout (and optionally written to
// RETENTION_AUDIT_EVIDENCE_PATH) — never logs object bytes, urls, or bucket
// internals; object keys are evidence references, not content.
//
// Configuration (env):
//   RETENTION_AUDIT_INVENTORY=local-disk         inventory binding selector
//   PRIVATE_STORAGE_ROOT                          local-disk inventory root
//   RETENTION_AUDIT_POLICY_RETENTION_YEARS        object_lock_retention_years contract surface
//   RETENTION_AUDIT_COMMIT_WINDOW_MS              optional override (default 1h)
//   DATABASE_URL                                  commit-reference connection (system visibility — see lib/retention-audit-inventory.ts contract)

import path from 'path';
import { getPool } from '@/lib/db';
import { runRetentionAudit } from '@/lib/retention-audit';
import { createDocumentObjectsReferenceSource, createLocalDiskInventorySource } from '@/lib/retention-audit-inventory';
import fs from 'fs/promises';

async function main() {
  const inventorySelector = process.env.RETENTION_AUDIT_INVENTORY;
  const policyYearsRaw = process.env.RETENTION_AUDIT_POLICY_RETENTION_YEARS;
  const evidence = {
    audit: 'retention-conformance',
    version: 1,
    startedAt: new Date().toISOString(),
  };
  const emit = async (payload: Record<string, unknown>, exitCode: number) => {
    const body = JSON.stringify({ ...evidence, ...payload }, null, 2);
    const outputPath = process.env.RETENTION_AUDIT_EVIDENCE_PATH;
    if (outputPath) {
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.writeFile(outputPath, body + '\n', 'utf8');
    }
    console.log(body);
    process.exit(exitCode);
  };

  if (!inventorySelector) {
    return emit({ status: 'scan-failure', detail: 'RETENTION_AUDIT_INVENTORY is not configured — scan could not run; fail-closed treats this as indistinguishable from nonconformity' }, 2);
  }
  if (!policyYearsRaw || !/^\d+(\.\d+)?$/.test(policyYearsRaw)) {
    return emit({ status: 'scan-failure', detail: 'RETENTION_AUDIT_POLICY_RETENTION_YEARS is not configured or invalid — the policy horizon is a required contract surface' }, 2);
  }
  if (inventorySelector !== 'local-disk') {
    return emit({ status: 'scan-failure', detail: `inventory binding '${inventorySelector}' is not implemented — the S3 inventory source binds at backend landing (software-factory surface); unknown bindings are scan failures, never silent passes` }, 2);
  }

  const storageRoot = path.resolve(process.cwd(), process.env.PRIVATE_STORAGE_ROOT ?? path.join('.storage', 'documents'));
  const policyRetentionMs = Number(policyYearsRaw) * 365 * 24 * 60 * 60 * 1000;
  const commitWindowMs = process.env.RETENTION_AUDIT_COMMIT_WINDOW_MS ? Number(process.env.RETENTION_AUDIT_COMMIT_WINDOW_MS) : undefined;

  try {
    const verdict = await runRetentionAudit({
      inventorySource: createLocalDiskInventorySource(storageRoot),
      referenceSource: createDocumentObjectsReferenceSource(getPool()),
      policyRetentionMs,
      ...(commitWindowMs !== undefined ? { commitWindowMs } : {}),
    });
    return emit({ ...verdict, evidenceClass: verdict.status === 'conformant' ? 'zero-findings' : 'findings' }, verdict.status === 'conformant' ? 0 : 1);
  } catch (error) {
    return emit({ status: 'scan-failure', detail: `scan execution failed: ${(error as Error).message}` }, 2);
  }
}

main();
