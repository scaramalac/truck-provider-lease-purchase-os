import { describe, expect, it } from 'vitest';
import { auditLog } from '@/lib/audit';
import { systemDb } from '@/lib/db';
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
});
