import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { suffix } from './helpers';
import { createSettlementDraftAction } from '@/lib/actions/settlements';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

describe('createSettlementDraftAction reconciliation-control severe silence repair', () => {
  it('refuses before mutation when the source-reconciliation legal entity is absent', async () => {
    const tag = suffix();
    const fixture = await migrationFixtureDb(async (db) => {
      const organization = await db.query<{ id: string }>(
        `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
        [`Synthetic Missing Reconciliation Entity ${tag}`]
      );
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
        [`missing-recon-entity-${tag}@example.invalid`, `Missing Reconciliation Entity ${tag}`]
      );
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organization.rows[0]!.id, user.rows[0]!.id]);
      return { organizationId: organization.rows[0]!.id, userId: user.rows[0]!.id };
    });
    mocks.requirePermission.mockImplementation(async () => ({
      organizationId: fixture.organizationId,
      session: { userId: fixture.userId },
      roles: ['company_owner'],
      permissions: [],
      contractorIds: []
    }));

    await expect(createSettlementDraftAction(form({
      contractorId: randomUUID(),
      contractInstanceId: randomUUID(),
      periodStart: '2026-07-06',
      periodEnd: '2026-07-12'
    }))).rejects.toThrow('redirect:/settlements?error=settlement-reconciliation-control-unavailable');

    const writes = await systemDb(async (db) => db.query<{ statements: string; freight: string; reconciliations: string }>(
      `select (select count(*)::text from settlement_statements where organization_id=$1) statements,
              (select count(*)::text from freight_transactions where organization_id=$1) freight,
              (select count(*)::text from reconciliation_records where organization_id=$1) reconciliations`,
      [fixture.organizationId]
    ));
    expect(writes.rows[0]).toEqual({ statements: '0', freight: '0', reconciliations: '0' });
  });
});
