import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { systemDb } from '../../lib/db';
import { migrationFixtureDb } from '../../scripts/fixture-db';
import { processDocumentUpload, recordDocumentUpload, type DocumentUploadRecordInput } from '../../lib/documents/upload';
import { deleteUncommittedDocumentObject, readDocumentBytes, storeDocumentBytes } from '../../lib/storage';

function hash64(value: string) {
  return value.padEnd(64, '0').slice(0, 64).replace(/[^0-9a-f]/g, 'a');
}

async function uploadFixture() {
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    const user = await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid'`);
    const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organization.rows[0]!.id]);
    return { organizationId: organization.rows[0]!.id, userId: user.rows[0]!.id, contractorId: contractor.rows[0]!.id };
  });
}

function inputFor(fixture: { organizationId: string; userId: string; contractorId: string }, key: string, tag: string): DocumentUploadRecordInput {
  return {
    organizationId: fixture.organizationId,
    contractorId: fixture.contractorId,
    ownerType: 'contractor',
    ownerId: fixture.contractorId,
    storageKey: `${fixture.organizationId}/${tag}-${randomUUID()}.bin`,
    originalFilename: `${tag}.txt`,
    contentType: 'text/plain',
    sizeBytes: 128,
    sha256: hash64(tag),
    classification: 'confidential',
    uploadedBy: fixture.userId,
    malwareScanStatus: 'clean',
    scanEvidenceReference: 'local-heuristic-no-active-content-v1',
    contractorVisible: true,
    contractorSharedPurpose: 'synthetic contractor copy',
    idempotencyKey: key
  };
}

describe('document upload idempotency', () => {
  it('returns exact concurrent retries without duplicate document records', async () => {
    const fixture = await uploadFixture();
    const key = randomUUID();
    const input = inputFor(fixture, key, 'exact-upload-retry');
    const results = await Promise.all([
      systemDb(async (db) => processDocumentUpload(db, { ...input, scanDetail: 'synthetic scan detail' })),
      systemDb(async (db) => processDocumentUpload(db, { ...input, storageKey: `${fixture.organizationId}/concurrent-${randomUUID()}.bin`, scanDetail: 'synthetic scan detail' }))
    ]);
    expect(results.filter((result) => result.status === 'created').length).toBe(1);
    expect(results.filter((result) => result.status === 'duplicate').length).toBe(1);
    expect(results[0]!.status === 'conflict' || results[1]!.status === 'conflict').toBe(false);
    const createdId = results.find((result) => result.status !== 'conflict')!.documentObjectId;
    expect(results.every((result) => result.status !== 'conflict' && result.documentObjectId === createdId)).toBe(true);
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from document_objects where organization_id=$1 and idempotency_key=$2`,
      [fixture.organizationId,key]
    ));
    expect(Number(count.rows[0]!.count)).toBe(1);
    const evidenceCounts = await systemDb(async (db) => db.query<{ scans: string; audits: string; duplicateAudits: string }>(
      `select
         (select count(*)::text from document_scan_events where organization_id=$1 and document_object_id=$2) scans,
         (select count(*)::text from audit_events where organization_id=$1 and entity_type='document_object' and entity_id=$2 and action='document.uploaded') audits,
         (select count(*)::text from audit_events where organization_id=$1 and entity_type='document_object' and entity_id=$2 and action='document.upload_duplicate_retry') "duplicateAudits"`,
      [fixture.organizationId,createdId]
    ));
    expect(Number(evidenceCounts.rows[0]!.scans)).toBe(1);
    expect(Number(evidenceCounts.rows[0]!.audits)).toBe(1);
    expect(Number(evidenceCounts.rows[0]!.duplicateAudits)).toBe(1);
  });

  it('rejects key reuse with different document input without a second record', async () => {
    const fixture = await uploadFixture();
    const key = randomUUID();
    const input = inputFor(fixture, key, 'upload-key-conflict');
    const created = await systemDb(async (db) => recordDocumentUpload(db, input));
    expect(created.status).toBe('created');
    const conflict = await systemDb(async (db) => recordDocumentUpload(db, { ...input, sha256: hash64('different-content'), originalFilename: 'different.txt' }));
    expect(conflict.status).toBe('conflict');
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from document_objects where organization_id=$1 and idempotency_key=$2`,
      [fixture.organizationId,key]
    ));
    expect(Number(count.rows[0]!.count)).toBe(1);
    const conflictAudit = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from audit_events where organization_id=$1 and entity_type='document_object' and entity_id=$2 and action='document.upload_idempotency_conflict'`,
      [fixture.organizationId,created.status === 'created' ? created.documentObjectId : '']
    ));
    expect(Number(conflictAudit.rows[0]!.count)).toBe(1);
  });

  it('preserves committed upload identity metadata and keyed rows', async () => {
    const fixture = await uploadFixture();
    const key = randomUUID();
    const input = inputFor(fixture, key, 'immutable-upload-key');
    const created = await systemDb(async (db) => recordDocumentUpload(db, input));
    expect(created.status).toBe('created');
    const documentObjectId = created.status === 'created' ? created.documentObjectId : '';
    const mutableAttempts = [
      `update document_objects set id='00000000-0000-0000-0000-000000000001' where organization_id='${fixture.organizationId}' and id='${documentObjectId}'`,
      `update document_objects set organization_id='00000000-0000-0000-0000-000000000001' where organization_id='${fixture.organizationId}' and id='${documentObjectId}'`,
      `update document_objects set idempotency_key='changed-key-evidence' where organization_id='${fixture.organizationId}' and id='${documentObjectId}'`,
      `update document_objects set original_filename='changed.txt' where organization_id='${fixture.organizationId}' and id='${documentObjectId}'`,
      `update document_objects set malware_scan_status='suspicious' where organization_id='${fixture.organizationId}' and id='${documentObjectId}'`
    ];
    for (const sql of mutableAttempts) {
      // UPDATE paths must still reach the immutable-identity trigger byte-exactly.
      await expect(systemDb(async (db) => db.query(sql))).rejects.toThrow(/idempotent document upload/);
    }
    // DELETE never reaches the trigger on the controlled-system runtime lane after F01
    // mutable_no_delete narrowing; the grant refusal is a strictly earlier no-delete boundary.
    await expect(systemDb(async (db) => db.query(
      `delete from document_objects where organization_id=$1 and id=$2`,
      [fixture.organizationId, documentObjectId]
    ))).rejects.toThrow(/permission denied for table document_objects/);
    const lifecycleUpdate = await systemDb(async (db) => db.query(
      `update document_objects set immutable_executed=true where organization_id=$1 and id=$2`,
      [fixture.organizationId,documentObjectId]
    ));
    expect(lifecycleUpdate.rowCount).toBe(1);
  });

  it('verifies object integrity before deleting uncommitted bytes', async () => {
    const bytes = Buffer.from(`uncommitted object cleanup ${randomUUID()}`, 'utf8');
    const stored = await storeDocumentBytes(randomUUID(), bytes);
    await expect(deleteUncommittedDocumentObject(stored.storageKey, hash64('wrong-content'))).rejects.toThrow('Uncommitted object cleanup integrity mismatch');
    expect((await readDocumentBytes(stored.storageKey)).equals(bytes)).toBe(true);
    await deleteUncommittedDocumentObject(stored.storageKey, stored.sha256);
    await expect(readDocumentBytes(stored.storageKey)).rejects.toThrow();
  });

  it('rejects malformed keys and enforces the database uniqueness constraint', async () => {
    const fixture = await uploadFixture();
    const key = randomUUID();
    await expect(systemDb(async (db) => recordDocumentUpload(db, inputFor(fixture, 'bad key', 'bad-upload-key')))).rejects.toThrow('idempotency key');
    const input = inputFor(fixture, key, 'database-unique-upload-key');
    const created = await systemDb(async (db) => recordDocumentUpload(db, input));
    expect(created.status).toBe('created');
    await expect(systemDb(async (db) => db.query(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,idempotency_key)
       values($1,$2,'contractor',$2,$3,'direct.txt','text/plain',1,$4,'internal',$5)`,
      [fixture.organizationId,fixture.contractorId,`${fixture.organizationId}/direct-${randomUUID()}.bin`,hash64('direct'),key]
    ))).rejects.toThrow(/duplicate key|document_objects_idempotency_key_idx/);
  });
});
