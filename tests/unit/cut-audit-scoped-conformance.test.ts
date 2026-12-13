import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { auditLog } from '@/lib/audit';
import { systemDb } from '@/lib/db';
import { firstContractor, firstOrganization, firstUser, suffix } from './helpers';

type AuditRow = {
  actor_type: string;
  before_hash: string | null;
  after_hash: string | null;
  before_reference: Record<string, unknown> | null;
  after_reference: Record<string, unknown> | null;
  request_id: string;
  approval_reference: string | null;
  application_version: string;
  business_config_version_id: string | null;
  contract_instance_id: string | null;
};

async function auditRow(organizationId: string, action: string) {
  return systemDb(async (db) => db.query<AuditRow>(
    `select actor_type,before_hash,after_hash,before_reference,after_reference,request_id,approval_reference,application_version,business_config_version_id::text,contract_instance_id::text
       from audit_events where organization_id=$1 and action=$2 order by created_at desc limit 1`,
    [organizationId, action]
  ));
}

describe('CUT audit_insert_scoped native pass-through', () => {
  it('keeps request-runtime audit fallbacks behind the expanded governed-function branch without compatibility packing', () => {
    const source = readFileSync('lib/audit.ts', 'utf8');
    const scopedBranch = source.indexOf("if (!client && (input.actorType === 'management' || input.actorType === 'contractor'))");
    const legacyBranch = source.indexOf('else await systemDb');
    expect(scopedBranch).toBeGreaterThan(-1);
    expect(legacyBranch).toBeGreaterThan(scopedBranch);
    expect(source).toContain('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14,$15) id');
    expect(source).toContain("if (!input.organizationId) throw new Error('scoped audit insertion requires organization scope')");
    expect(source).toContain("if (input.actorType === 'contractor' && !input.contractorId) throw new Error('contractor-scoped audit insertion requires contractor scope')");
    expect(source).not.toContain('auditCompatibility');
    expect(source).not.toContain('compatibilityReference');
  });

  it('uses the governed function for management fallback audits while preserving native evidence fields exactly', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const businessConfigVersionId = randomUUID();
    const contractInstanceId = randomUUID();
    const action = `test.cut_audit_management_fallback_${tag}`;
    await auditLog({
      organizationId,
      actorUserId,
      actorType: 'management',
      action,
      entityType: 'test_cut_audit',
      beforeHash: 'a'.repeat(64),
      afterHash: 'b'.repeat(64),
      beforeReference: { before: tag },
      afterReference: { after: tag },
      requestId: `request-${tag}`,
      approvalReference: `approval-${tag}`,
      applicationVersion: `application-${tag}`,
      businessConfigVersionId,
      contractInstanceId
    });
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toEqual({
      actor_type: 'management',
      before_hash: 'a'.repeat(64),
      after_hash: 'b'.repeat(64),
      before_reference: { before: tag },
      after_reference: { after: tag },
      request_id: `request-${tag}`,
      approval_reference: `approval-${tag}`,
      application_version: `application-${tag}`,
      business_config_version_id: businessConfigVersionId,
      contract_instance_id: contractInstanceId
    });
  });

  it('uses the governed function for contractor-scoped fallback audits and database-native fallbacks', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const action = `test.cut_audit_contractor_fallback_${tag}`;
    await auditLog({
      organizationId,
      contractorId,
      actorType: 'contractor',
      action,
      entityType: 'test_cut_audit',
      beforeHash: 'c'.repeat(64),
      beforeReference: { probe: tag }
    });
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toMatchObject({
      actor_type: 'contractor',
      before_hash: 'c'.repeat(64),
      before_reference: { probe: tag },
      application_version: 'scoped-audit-native-fields-0226'
    });
    expect(result.rows[0]?.request_id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('fails closed when contractor scope cannot be proven', async () => {
    const organizationId = await firstOrganization();
    await expect(auditLog({
      organizationId,
      actorType: 'contractor',
      action: `test.cut_audit_contractor_unscoped_${suffix()}`,
      entityType: 'test_cut_audit'
    })).rejects.toThrow('contractor-scoped audit insertion requires contractor scope');
  });

  it('preserves caller-supplied transaction-client behavior for controlled system jobs', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const action = `test.cut_audit_controlled_transaction_${tag}`;
    await systemDb(async (db) => auditLog({
      organizationId,
      actorType: 'management',
      action,
      entityType: 'test_cut_audit',
      afterHash: 'e'.repeat(64),
      applicationVersion: 'controlled-system-transaction'
    }, db));
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toMatchObject({
      actor_type: 'management',
      after_hash: 'e'.repeat(64),
      application_version: 'controlled-system-transaction'
    });
  });

  it('preserves controlled system-job audit behavior outside request runtime', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const action = `test.cut_audit_system_job_${tag}`;
    await auditLog({
      organizationId,
      actorType: 'system',
      action,
      entityType: 'test_cut_audit',
      afterHash: 'd'.repeat(64),
      applicationVersion: 'synthetic-system-job'
    });
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toMatchObject({
      actor_type: 'system',
      after_hash: 'd'.repeat(64),
      application_version: 'synthetic-system-job'
    });
  });
});
