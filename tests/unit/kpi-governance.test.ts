import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { computeAndStoreKpis, computeOperatingKpis } from '@/lib/kpi';
import { firstOrganization, firstUser, suffix } from './helpers';

describe('KPI, governance, workflow, and notification controls', () => {
  it('computes genuine missing-data states without substituting zero', async () => {
    const organizationId = await firstOrganization();
    const results = await withDbContext({ actorType: 'management', organizationId }, async (db) => computeOperatingKpis(db, organizationId, '2026-10-01', '2026-12-31'));
    const byKey = new Map(results.map((row) => [row.metricKey, row]));
    for (const key of ['maintenance_reserve_sufficiency', 'load_decline_rate', 'average_deadhead_percent', 'post_title_retention_6m', 'post_title_retention_12m']) {
      const metric = byKey.get(key);
      if (!metric?.denominator) {
        expect(metric?.dataQualityStatus).toBe('insufficient_data');
        expect(metric?.value).toBeNull();
      } else {
        expect(metric?.value).not.toBeNull();
      }
      expect(metric?.valueText).not.toBe('0.00%');
    }
    expect(['insufficient_data', 'partial_synthetic', 'complete_synthetic']).toContain(byKey.get('negative_settlement_frequency')?.dataQualityStatus);
    if (byKey.get('negative_settlement_frequency')?.value !== null) expect(byKey.get('negative_settlement_frequency')?.valueText).toContain('%');
    expect(results.every((row) => row.sourceSummary && Object.keys(row.sourceSummary).length > 0)).toBe(true);
  });

  it('stores snapshots and creates management alerts with immutable audit-linked records', async () => {
    const organizationId = await firstOrganization();
    const actor = await firstUser();
    const sessionTokenHash = randomBytes(32).toString('hex');
    await migrationFixtureDb(async (db) => db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at)
       values($1,$2,true,now()+interval '1 hour')`,
      [actor, sessionTokenHash]
    ));
    await withDbContext({ actorType: 'management', organizationId }, async (db) => {
      await db.query(`update kpi_metric_definitions set alert_operator='lte',alert_threshold=100 where organization_id=$1 and metric_key='negative_settlement_frequency'`, [organizationId]);
      try {
        await db.query(`delete from notifications where kpi_alert_event_id is not null`);
        const stored = await computeAndStoreKpis(db, organizationId, actor, '2026-10-01', '2026-12-31', 'selected_date_range', sessionTokenHash);
        expect(stored.length).toBeGreaterThan(10);
        const snapshots = await db.query<{ count: string }>(`select count(*)::text count from kpi_snapshots where period_start='2026-10-01' and period_end='2026-12-31'`);
        expect(Number(snapshots.rows[0]!.count)).toBeGreaterThan(10);
        const alerts = await db.query<{ count: string }>(`select count(*)::text count from kpi_alert_events`);
        expect(Number(alerts.rows[0]!.count)).toBeGreaterThan(0);
        const notifications = await db.query<{ count: string }>(`select count(*)::text count from notifications where kpi_alert_event_id is not null and body ilike '%Never use this alert for automatic contractor punishment%'`);
        expect(Number(notifications.rows[0]!.count)).toBeGreaterThan(0);
      } finally {
        await db.query(`update kpi_metric_definitions set alert_operator='gt',alert_threshold=3 where organization_id=$1 and metric_key='negative_settlement_frequency'`, [organizationId]);
      }
    });
  });

  it('requires evidence before governance verification', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    await systemDb(async (db) => {
      await expect(db.query(
        `insert into governance_controls(organization_id,control_type,title,responsible_role_code,applicable_requirement,implementation_status,verification_status,synthetic)
         values($1,'compliance_control',$2,'compliance','test requirement','operational_control','verified',true)`,
        [organizationId, `Evidence required ${tag}`]
      )).rejects.toThrow(/evidence/i);
    });
  });

  it('requires evidence before completing evidence-backed workflows', async () => {
    const organizationId = await firstOrganization();
    const actor = await firstUser();
    await systemDb(async (db) => {
      const definition = await db.query<{ id: string }>(`select id from workflow_definitions where code='regulatory_review' limit 1`);
      await expect(db.query(
        `insert into workflow_instances(organization_id,workflow_definition_id,owner_user_id,status,trigger_description)
         values($1,$2,$3,'completed','negative evidence test')`,
        [organizationId, definition.rows[0]!.id, actor]
      )).rejects.toThrow(/evidence/i);
    });
  });

  it('keeps contractor actors denied from management notification rows', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await systemDb(async (db) => {
      const tag = suffix();
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Notification Contractor ${tag}`]);
      const actor = await firstUser();
      await db.query(`insert into notifications(organization_id,recipient_user_id,severity,title,body) values($1,$2,'critical','management only','contractor must not read')`, [organizationId, actor]);
      return contractor.rows[0]!.id;
    });
    const visible = await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => db.query<{ count: string }>(`select count(*)::text count from notifications`));
    expect(visible.rows[0]!.count).toBe('0');
  });
});
