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
//   RETENTION_AUDIT_DATABASE_URL                  controlled audit credential — REQUIRED; least-privilege
//                                                 audit/system role with global document_objects visibility.
//                                                 DATABASE_URL is never a fallback: RA-B2 — the request-runtime
//                                                 lane is RLS-incomplete and would manufacture false
//                                                 retained-orphan findings or invite over-privileging.
//   RETENTION_AUDIT_ALLOW_MISSING_ROOT=1          explicit operator attestation for empty/missing inventory
//                                                 root — without it a missing root fails closed (vacuity hazard)

import path from 'path';
import { Pool } from 'pg';
import { runRetentionAudit } from '@/lib/retention-audit';
import { createDocumentObjectsReferenceSource, createLocalDiskInventorySource } from '@/lib/retention-audit-inventory';
import { createS3InventorySource } from '@/lib/retention-audit-inventory-s3';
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
  const auditDatabaseUrl = process.env.RETENTION_AUDIT_DATABASE_URL;
  if (!auditDatabaseUrl) {
    return emit({ status: 'scan-failure', detail: 'RETENTION_AUDIT_DATABASE_URL is not configured — the audit requires an explicit controlled credential with global document_objects visibility; DATABASE_URL fallback is prohibited (RA-B2)' }, 2);
  }
  if (inventorySelector !== 'local-disk' && inventorySelector !== 's3') {
    return emit({ status: 'scan-failure', detail: `inventory binding '${inventorySelector}' is not implemented — known bindings: local-disk, s3; unknown bindings are scan failures, never silent passes` }, 2);
  }

  // inventory-source construction — RA-C1 closure slice: the s3 binding wires
  // the documents-bucket enumeration against the service contract.
  let inventorySource;
  if (inventorySelector === 's3') {
    const bucket = process.env.PRIVATE_OBJECT_STORAGE_S3_BUCKET;
    const region = process.env.PRIVATE_OBJECT_STORAGE_S3_REGION ?? process.env.AWS_REGION;
    if (!bucket || !region) {
      return emit({ status: 'scan-failure', detail: 's3 inventory binding requires PRIVATE_OBJECT_STORAGE_S3_BUCKET and a region — missing configuration is scan failure, never silent fallback' }, 2);
    }
    inventorySource = createS3InventorySource({ bucket, region });
  } else {
    const storageRoot = path.resolve(process.cwd(), process.env.PRIVATE_STORAGE_ROOT ?? path.join('.storage', 'documents'));
    inventorySource = createLocalDiskInventorySource(storageRoot, { allowMissingRoot: process.env.RETENTION_AUDIT_ALLOW_MISSING_ROOT === '1' });
  }
  // RA-L1 alignment: 365.25-day years matching the backend contract arithmetic
  // (lib/object-storage-s3.ts) — canonical-calendar adjudication remains a CTO
  // register item; prevention and detection must not drift by quarter-days.
  const policyRetentionMs = Number(policyYearsRaw) * 365.25 * 24 * 60 * 60 * 1000;
  const commitWindowMs = process.env.RETENTION_AUDIT_COMMIT_WINDOW_MS ? Number(process.env.RETENTION_AUDIT_COMMIT_WINDOW_MS) : undefined;

  try {
    const verdict = await runRetentionAudit({
      inventorySource,
      referenceSource: createDocumentObjectsReferenceSource(new Pool({ connectionString: auditDatabaseUrl, max: 1 })),
      policyRetentionMs,
      ...(commitWindowMs !== undefined ? { commitWindowMs } : {}),
    });
    return emit({ ...verdict, evidenceClass: verdict.status === 'conformant' ? 'zero-findings' : 'findings' }, verdict.status === 'conformant' ? 0 : 1);
  } catch (error) {
    return emit({ status: 'scan-failure', detail: `scan execution failed: ${(error as Error).message}` }, 2);
  }
}

main();
