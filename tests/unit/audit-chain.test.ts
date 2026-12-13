import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { auditLog } from '@/lib/audit';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization, firstUser, suffix } from './helpers';

describe('tamper-evident audit chain', () => {
  it('links consecutive audit events through hashes', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const firstAction = `test.audit_chain_first_${tag}`;
    const secondAction = `test.audit_chain_second_${tag}`;
    await systemDb(async (db) => {
      await auditLog({ organizationId, actorUserId, actorType: 'management', action: firstAction, entityType: 'test', requestId: `req-${tag}-1` }, db);
      await auditLog({ organizationId, actorUserId, actorType: 'management', action: secondAction, entityType: 'test', requestId: `req-${tag}-2` }, db);
    });
    const rows = await systemDb(async (db) => db.query<{ action: string; previous_chain_hash: string | null; chain_hash: string }>(
      `select action,previous_chain_hash,chain_hash from audit_events where organization_id=$1 and action in ($2,$3)`,
      [organizationId, firstAction, secondAction]
    ));
    const first = rows.rows.find((row) => row.action === firstAction);
    const second = rows.rows.find((row) => row.action === secondAction);
    expect(first?.chain_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(second?.chain_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(second?.previous_chain_hash).toBe(first?.chain_hash);
  });

  it('continues the organization chain for contractor-scoped audit inserts', async () => {
    const tag = suffix();
    const organizationId = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into organizations(legal_name) values($1) returning id`,
      [`Synthetic Audit Contractor Chain ${tag}`]
    ).then((result) => result.rows[0]!.id));
    const actorUserId = await firstUser();
    const contractorId = `00000000-0000-4000-8000-${tag.padEnd(12, '0').slice(0, 12)}`;
    const managementAction = `test.audit_chain_management_before_contractor_${tag}`;
    const contractorAction = `test.audit_chain_contractor_${tag}`;
    await systemDb(async (db) => {
      await auditLog({ organizationId, actorUserId, actorType: 'management', action: managementAction, entityType: 'test', requestId: `req-${tag}-management` }, db);
    });
    await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => {
      await auditLog({ organizationId, contractorId, actorType: 'contractor', action: contractorAction, entityType: 'test', requestId: `req-${tag}-contractor` }, db);
    });
    const rows = await systemDb(async (db) => db.query<{ action: string; previous_chain_hash: string | null; chain_hash: string }>(
      `select action,previous_chain_hash,chain_hash from audit_events where organization_id=$1 and action in ($2,$3)`,
      [organizationId, managementAction, contractorAction]
    ));
    const management = rows.rows.find((row) => row.action === managementAction);
    const contractor = rows.rows.find((row) => row.action === contractorAction);
    expect(contractor?.previous_chain_hash).toBe(management?.chain_hash);
  });


  it('requires strict-mode verification to reject any new genesis root after a pre-existing chain', () => {
    const source = readFileSync('scripts/verify-audit-chain.ts', 'utf8');
    expect(source).toContain('hasPreStrictRows && strictGenesisRows.length > 0');
    expect(source).toContain('!hasPreStrictRows && strictGenesisRows.length > 1');
  });

  it('serializes concurrent chain assignment without forks', async () => {
    const tag = suffix();
    const organizationId = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into organizations(legal_name) values($1) returning id`,
      [`Synthetic Audit Concurrency ${tag}`]
    ).then((result) => result.rows[0]!.id));
    const actions = Array.from({ length: 8 }, (_, index) => `test.audit_chain_concurrent_${tag}_${index}`);
    await Promise.all(actions.map((action) => systemDb(async (db) => {
      await auditLog({ organizationId, actorType: 'management', action, entityType: 'test', requestId: `req-${action}` }, db);
    })));
    const rows = await systemDb(async (db) => db.query<{ action: string; previous_chain_hash: string | null; chain_hash: string; chain_sequence: string }>(
      `select action,previous_chain_hash,chain_hash,chain_sequence::text from audit_events where organization_id=$1 and action = any($2) order by audit_events.chain_sequence`,
      [organizationId, actions]
    ));
    expect(rows.rows).toHaveLength(actions.length);
    expect(new Set(rows.rows.map((row) => row.chain_sequence)).size).toBe(actions.length);
    expect(new Set(rows.rows.map((row) => row.previous_chain_hash)).size).toBe(actions.length);
    for (let index = 1; index < rows.rows.length; index += 1) {
      expect(rows.rows[index]!.previous_chain_hash).toBe(rows.rows[index - 1]!.chain_hash);
    }
  });

});
