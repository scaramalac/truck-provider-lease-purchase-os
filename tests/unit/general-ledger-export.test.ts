import '../load-env-helper';
import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { withDbContext } from '@/lib/db';
import { exportPurpose } from '@/lib/export-evidence';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { suffix } from './helpers';

const mocks = vi.hoisted(() => ({
  requireManagementContext: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requireManagementContext: mocks.requireManagementContext
}));

// Wave-2B tranche-1b (0299) production-shaped arrangement: the rate-limited refusal
// recording path reaches audit_insert_scoped through the no-client fallback, which
// validates the server-side session binding. The acting user's session is arranged as
// a real auth_sessions row served through the cookies jar.
const sessionCookieState = vi.hoisted(() => ({ rawToken: '' }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name === 'lpos_session' && sessionCookieState.rawToken ? { value: sessionCookieState.rawToken } : undefined)
  })
}));

async function arrangeExportSession(organizationId: string, userId: string) {
  const rawToken = `gl-export-${Math.random().toString(36).slice(2)}`;
  const { hashToken } = await import('@/lib/crypto');
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, hashToken(rawToken), organizationId]
    );
  });
  sessionCookieState.rawToken = rawToken;
}

const csvHeader = 'entry_date,entry_status,legal_entity,account_code,account_name,contractor,debit_cents,credit_cents,entry_memo,line_memo,source_type,source_reference\n';
// bounded-universe disclosure: exports now prepend a truthfulness meta line (cap/ordering/universe-count)
const metaLine = (universeCount: number) => `# export-meta: cap=5000 ordering=entry_date_desc universe_count=${universeCount} filters=none\n`;

type BaseFixture = {
  organizationId: string;
  userId: string;
  preparerId: string;
  approverId: string;
  tag: string;
};

async function createBaseFixture(tag: string): Promise<BaseFixture> {
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
      [`Synthetic GL Export QA ${tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status) values($1,$2,'active') returning id`,
      [`synthetic.gl.export.${tag}@example.invalid`, `Synthetic GL Export Manager ${tag}`]
    );
    const userId = user.rows[0]!.id;
    const preparer = await db.query<{ id: string }>(
      `insert into users(email,full_name,status) values($1,$2,'active') returning id`,
      [`synthetic.gl.preparer.${tag}@example.invalid`, `Synthetic GL Export Preparer ${tag}`]
    );
    const preparerId = preparer.rows[0]!.id;
    const approver = await db.query<{ id: string }>(
      `insert into users(email,full_name,status) values($1,$2,'active') returning id`,
      [`synthetic.gl.approver.${tag}@example.invalid`, `Synthetic GL Export Approver ${tag}`]
    );
    const approverId = approver.rows[0]!.id;
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values
       ($1,$2,'active'),
       ($1,$3,'active'),
       ($1,$4,'active')`,
      [organizationId, userId, preparerId, approverId]
    );
    await db.query(
      `insert into permissions(code,description) values
       ('ledger.prepare','prepare synthetic ledger batches'),
       ('ledger.approve','approve synthetic ledger batches'),
       ('ledger.post','post synthetic ledger batches')
       on conflict(code) do nothing`
    );
    await db.query(
      `insert into role_permissions(role_code,permission_code) values
       ('accounting','ledger.prepare'),
       ('financial_controller','ledger.approve'),
       ('company_owner','ledger.post')
       on conflict do nothing`
    );
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,granted_by) values
       ($1,$2,'company_owner',$3),
       ($1,$3,'accounting',$2),
       ($1,$4,'financial_controller',$2)`,
      [organizationId, userId, preparerId, approverId]
    );
    return { organizationId, userId, preparerId, approverId, tag };
  });
}

async function insertLedgerAccounts(db: PoolClient, organizationId: string, legalEntityId: string) {
  const cashChart = await db.query<{ id: string }>(
    `insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance,status)
     values($1,$2,'1000','Operating Cash, "Main"','asset','debit','active') returning id`,
    [organizationId, legalEntityId]
  );
  const revenueChart = await db.query<{ id: string }>(
    `insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance,status)
     values($1,$2,'4000','Contract Revenue','revenue','credit','active') returning id`,
    [organizationId, legalEntityId]
  );
  const cashLedger = await db.query<{ id: string }>(
    `insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name,status)
     values($1,$2,$3,'Operating Cash, "Main"','active') returning id`,
    [organizationId, cashChart.rows[0]!.id, legalEntityId]
  );
  const revenueLedger = await db.query<{ id: string }>(
    `insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name,status)
     values($1,$2,$3,'Contract Revenue','active') returning id`,
    [organizationId, revenueChart.rows[0]!.id, legalEntityId]
  );
  return { cashLedgerAccountId: cashLedger.rows[0]!.id, revenueLedgerAccountId: revenueLedger.rows[0]!.id };
}

async function insertAccountingShell(db: PoolClient, organizationId: string, legalName: string, sourceReference: string, preparedBy: string, approvedBy: string) {
  const legalEntity = await db.query<{ id: string }>(
    `insert into legal_entities(organization_id,legal_name,entity_type,independence_evidence_status)
     values($1,$2,'operating_entity','unverified') returning id`,
    [organizationId, legalName]
  );
  const legalEntityId = legalEntity.rows[0]!.id;
  const accounts = await insertLedgerAccounts(db, organizationId, legalEntityId);
  const period = await db.query<{ id: string }>(
    `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status)
     values($1,$2,date '2026-02-01',date '2026-02-28','open') returning id`,
    [organizationId, legalEntityId]
  );
  const batch = await db.query<{ id: string }>(
    `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,posted_at,synthetic)
     values($1,$2,'synthetic_qa',$3,'posted',$4,$5,timestamptz '2026-02-10T12:00:00Z',true) returning id`,
    [organizationId, legalEntityId, sourceReference, preparedBy, approvedBy]
  );
  return { legalEntityId, accountingPeriodId: period.rows[0]!.id, postingBatchId: batch.rows[0]!.id, ...accounts };
}

async function createStandardLedgerFixture(tag: string) {
  const base = await createBaseFixture(tag);
  return migrationFixtureDb(async (db) => {
    const shell = await insertAccountingShell(db, base.organizationId, `Synthetic GL Export ${tag} LLC`, `qa-gl-${tag}`, base.preparerId, base.approverId);
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,email,status,synthetic)
       values($1,$2,$3,'active',true) returning id`,
      [base.organizationId, `Synthetic GL Contractor ${tag}`, `synthetic.gl.contractor.${tag}@example.invalid`]
    );
    const entries = await db.query<{ id: string; memo: string }>(
      `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,posted_by,created_at)
       values
       ($1,$2,$3,$4,date '2026-02-10','draft','Same-date earlier entry memo',$5,timestamptz '2026-02-10T10:00:00Z'),
       ($1,$2,$3,$4,date '2026-02-09','draft','Older entry memo',$5,timestamptz '2026-02-09T11:00:00Z'),
       ($1,$2,$3,$4,date '2026-02-10','draft','Entry memo, "exact"',$5,timestamptz '2026-02-10T11:00:00Z')
       returning id,memo`,
      [base.organizationId, shell.legalEntityId, shell.postingBatchId, shell.accountingPeriodId, base.userId]
    );
    const entryIdByMemo = new Map(entries.rows.map((row) => [row.memo, row.id]));
    const newerEntryId = entryIdByMemo.get('Entry memo, "exact"');
    const olderEntryId = entryIdByMemo.get('Older entry memo');
    const sameDateEarlierEntryId = entryIdByMemo.get('Same-date earlier entry memo');
    if (!newerEntryId || !olderEntryId || !sameDateEarlierEntryId) throw new Error('standard fixture entry arrangement failed');
    await db.query(
      `insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,contractor_id,debit_cents,credit_cents,memo,created_at)
       values
       ($1,$2,$6,null,0,12345,null,timestamptz '2026-02-10T11:00:01Z'),
       ($1,$2,$5,$7,12345,0,'Line memo, "debit"',timestamptz '2026-02-10T11:00:00Z'),
       ($1,$4,$5,null,7000,0,'same-date debit',timestamptz '2026-02-10T10:00:00Z'),
       ($1,$4,$6,null,0,7000,null,timestamptz '2026-02-10T10:00:01Z'),
       ($1,$3,$5,null,5000,0,'=older_formula',timestamptz '2026-02-09T11:00:00Z'),
       ($1,$3,$6,null,0,5000,null,timestamptz '2026-02-09T11:00:01Z')`,
      [base.organizationId, newerEntryId, olderEntryId, sameDateEarlierEntryId, shell.cashLedgerAccountId, shell.revenueLedgerAccountId, contractor.rows[0]!.id]
    );
    await db.query(
      `update journal_entries set status='posted',posted_at=timestamptz '2026-02-10T12:00:00Z' where organization_id=$1 and id in ($2,$3)`,
      [base.organizationId, newerEntryId, sameDateEarlierEntryId]
    );
    await db.query(
      `update journal_entries set status='posted',posted_at=timestamptz '2026-02-09T12:00:00Z' where organization_id=$1 and id=$2`,
      [base.organizationId, olderEntryId]
    );

    const otherOrganization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
      [`Synthetic GL Other Tenant ${tag}`]
    );
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values
       ($1,$2,'active'),
       ($1,$3,'active'),
       ($1,$4,'active')`,
      [otherOrganization.rows[0]!.id, base.userId, base.preparerId, base.approverId]
    );
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,granted_by) values
       ($1,$2,'company_owner',$3),
       ($1,$3,'accounting',$2),
       ($1,$4,'financial_controller',$2)`,
      [otherOrganization.rows[0]!.id, base.userId, base.preparerId, base.approverId]
    );
    const otherShell = await insertAccountingShell(db, otherOrganization.rows[0]!.id, `Synthetic GL Other Tenant ${tag} LLC`, `qa-gl-other-${tag}`, base.preparerId, base.approverId);
    const otherEntry = await db.query<{ id: string }>(
      `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,posted_by,created_at)
       values($1,$2,$3,$4,date '2026-02-11','draft','CROSS_TENANT_EXPORT_MARKER',$5,timestamptz '2026-02-11T11:00:00Z') returning id`,
      [otherOrganization.rows[0]!.id, otherShell.legalEntityId, otherShell.postingBatchId, otherShell.accountingPeriodId, base.userId]
    );
    await db.query(
      `insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,debit_cents,credit_cents,memo)
       values($1,$2,$3,999999,0,'CROSS_TENANT_LINE_MARKER')`,
      [otherOrganization.rows[0]!.id, otherEntry.rows[0]!.id, otherShell.cashLedgerAccountId]
    );
    await db.query(
      `insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,debit_cents,credit_cents,memo)
       values($1,$2,$3,0,999999,'CROSS_TENANT_BALANCING_MARKER')`,
      [otherOrganization.rows[0]!.id, otherEntry.rows[0]!.id, otherShell.revenueLedgerAccountId]
    );
    await db.query(
      `update journal_entries set status='posted',posted_at=timestamptz '2026-02-11T12:00:00Z' where organization_id=$1 and id=$2`,
      [otherOrganization.rows[0]!.id, otherEntry.rows[0]!.id]
    );

    return { ...base, legalEntityName: `Synthetic GL Export ${tag} LLC`, contractorName: `Synthetic GL Contractor ${tag}`, sourceReference: `qa-gl-${tag}` };
  });
}

async function createCapFixture(tag: string) {
  const base = await createBaseFixture(tag);
  const arranged = await migrationFixtureDb(async (db) => {
    const shell = await insertAccountingShell(db, base.organizationId, `Synthetic GL Cap ${tag} LLC`, `qa-gl-cap-${tag}`, base.preparerId, base.approverId);
    const entry = await db.query<{ id: string }>(
      `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,posted_by,created_at)
       values($1,$2,$3,$4,date '2026-02-01','draft','cap boundary entry',$5,timestamptz '2026-02-01T10:00:00Z') returning id`,
      [base.organizationId, shell.legalEntityId, shell.postingBatchId, shell.accountingPeriodId, base.userId]
    );
    await db.query(`alter table journal_lines disable trigger enforce_journal_line_legal_entity_trigger`);
    await db.query(`alter table journal_lines disable trigger validate_journal_line_legal_entity_trigger`);
    await db.query(`alter table journal_lines disable trigger prevent_posted_journal_line_insert_trigger`);
    await db.query(`alter table journal_lines disable trigger enforce_journal_balance_trigger`);
    try {
      await db.query(
        `insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,debit_cents,credit_cents,memo,created_at)
         select $1,$2,$3,100,0,'cap line '||sequence_number,timestamptz '2026-02-01T10:00:00Z' + (sequence_number * interval '1 second')
           from generate_series(1,5001) sequence_number`,
        [base.organizationId, entry.rows[0]!.id, shell.cashLedgerAccountId]
      );
      await db.query(
        `insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,debit_cents,credit_cents,memo,created_at)
         values($1,$2,$3,0,500100,'cap balancing credit',timestamptz '2026-02-01T11:30:00Z')`,
        [base.organizationId, entry.rows[0]!.id, shell.revenueLedgerAccountId]
      );
    } finally {
      await db.query(`alter table journal_lines enable trigger enforce_journal_balance_trigger`);
      await db.query(`alter table journal_lines enable trigger prevent_posted_journal_line_insert_trigger`);
      await db.query(`alter table journal_lines enable trigger validate_journal_line_legal_entity_trigger`);
      await db.query(`alter table journal_lines enable trigger enforce_journal_line_legal_entity_trigger`);
    }
    const arrangementControl = await db.query<{ line_count: string; mismatched_lines: string; debit_cents: string; credit_cents: string }>(
      `select count(*)::text line_count,
              count(*) filter(where la.legal_entity_id is distinct from je.legal_entity_id or pb.legal_entity_id is distinct from je.legal_entity_id)::text mismatched_lines,
              coalesce(sum(jl.debit_cents),0)::text debit_cents,
              coalesce(sum(jl.credit_cents),0)::text credit_cents
         from journal_lines jl
         join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id
         join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
         join posting_batches pb on pb.id=je.posting_batch_id and pb.organization_id=je.organization_id
        where jl.organization_id=$1 and jl.journal_entry_id=$2`,
      [base.organizationId, entry.rows[0]!.id]
    );
    if (arrangementControl.rows[0]?.line_count !== '5002' || arrangementControl.rows[0]?.mismatched_lines !== '0' || arrangementControl.rows[0]?.debit_cents !== '500100' || arrangementControl.rows[0]?.credit_cents !== '500100') {
      throw new Error('cap fixture arrangement control failed');
    }
    return { ...base, entryId: entry.rows[0]!.id };
  });
  await migrationFixtureDb(async (db) => {
    await db.query(
      `update journal_entries set status='posted',posted_at=timestamptz '2026-02-01T12:00:00Z' where organization_id=$1 and id=$2`,
      [arranged.organizationId, arranged.entryId]
    );
  });
  return base;
}

function mockManagementContext(fixture: BaseFixture) {
  mocks.requireManagementContext.mockImplementation(async () => ({
    organizationId: fixture.organizationId,
    session: { userId: fixture.userId },
    roles: ['company_owner'],
    permissions: ['reports.export_scoped'],
    contractorIds: []
  }));
}

async function invokeGeneralLedgerExport(purpose?: string) {
  const { GET } = await import('@/app/api/finance/general-ledger.csv/route');
  const url = new URL('https://synthetic.local/api/finance/general-ledger.csv');
  if (purpose !== undefined) url.searchParams.set('purpose', purpose);
  return GET(new Request(url));
}

async function exportAuditRows(fixture: BaseFixture) {
  return withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId }, async (db) => {
    const result = await db.query<{
      actor_type: string;
      action: string;
      entity_type: string;
      after_hash: string | null;
      after_reference: Record<string, unknown> | null;
    }>(
      `select actor_type,action,entity_type,after_hash,after_reference
         from audit_events
        where organization_id=$1 and entity_type='controlled_export'
        order by created_at,id`,
      [fixture.organizationId]
    );
    return result.rows;
  });
}

function sha256(content: string) {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

describe('general ledger CSV export route and evidence', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionCookieState.rawToken = '';
  });

  it('exports exact organization-scoped CSV bytes and records content-bound export evidence', async () => {
    const fixture = await createStandardLedgerFixture(suffix());
    mockManagementContext(fixture);
    await arrangeExportSession(fixture.organizationId, fixture.userId);

    const response = await invokeGeneralLedgerExport('  quarterly\u0001   review\n');
    const content = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/csv');
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="synthetic-general-ledger.csv"');
    expect(response.headers.get('cache-control')).toBe('private,no-store');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(content).toBe(metaLine(6) + csvHeader + [
      `2026-02-10,posted,${fixture.legalEntityName},1000,"Operating Cash, ""Main""",${fixture.contractorName},12345,0,"Entry memo, ""exact""","Line memo, ""debit""",synthetic_qa,${fixture.sourceReference}`,
      `2026-02-10,posted,${fixture.legalEntityName},4000,Contract Revenue,,0,12345,"Entry memo, ""exact""",,synthetic_qa,${fixture.sourceReference}`,
      `2026-02-10,posted,${fixture.legalEntityName},1000,"Operating Cash, ""Main""",,7000,0,Same-date earlier entry memo,same-date debit,synthetic_qa,${fixture.sourceReference}`,
      `2026-02-10,posted,${fixture.legalEntityName},4000,Contract Revenue,,0,7000,Same-date earlier entry memo,,synthetic_qa,${fixture.sourceReference}`,
      `2026-02-09,posted,${fixture.legalEntityName},1000,"Operating Cash, ""Main""",,5000,0,Older entry memo,'=older_formula,synthetic_qa,${fixture.sourceReference}`,
      `2026-02-09,posted,${fixture.legalEntityName},4000,Contract Revenue,,0,5000,Older entry memo,,synthetic_qa,${fixture.sourceReference}`
    ].join('\n') + '\n');
    expect(content).not.toContain('CROSS_TENANT_EXPORT_MARKER');
    expect(content).not.toContain('CROSS_TENANT_LINE_MARKER');
    expect(content).not.toContain('CROSS_TENANT_BALANCING_MARKER');
    expect(mocks.requireManagementContext).toHaveBeenCalledWith('reports.export_scoped');

    const auditRows = await exportAuditRows(fixture);
    expect(auditRows).toHaveLength(1);
    expect(auditRows[0]).toMatchObject({
      actor_type: 'management',
      action: 'general_ledger.csv_exported',
      entity_type: 'controlled_export',
      after_hash: sha256(content)
    });
    expect(auditRows[0]!.after_reference).toEqual({
      artifact: 'general_ledger',
      format: 'csv',
      purpose: 'quarterly review',
      grain: 'organization',
      rowCount: 6,
      byteLength: Buffer.byteLength(content, 'utf8'),
      contentFingerprinted: true
    });
  }, 30_000);

  it('returns only the exact header for an empty ledger and records zero-row evidence', async () => {
    const fixture = await createBaseFixture(suffix());
    mockManagementContext(fixture);
    await arrangeExportSession(fixture.organizationId, fixture.userId);

    const response = await invokeGeneralLedgerExport();
    const content = await response.text();

    expect(response.status).toBe(200);
    expect(content).toBe(metaLine(0) + csvHeader);
    const auditRows = await exportAuditRows(fixture);
    expect(auditRows).toHaveLength(1);
    expect(auditRows[0]!.after_hash).toBe(sha256(metaLine(0) + csvHeader));
    expect(auditRows[0]!.after_reference).toEqual({
      artifact: 'general_ledger',
      format: 'csv',
      purpose: 'management_review',
      grain: 'organization',
      rowCount: 0,
      byteLength: Buffer.byteLength(metaLine(0) + csvHeader, 'utf8'),
      contentFingerprinted: true
    });
  });

  it('rejects a rate-limited export before recording a new controlled-export evidence row', async () => {
    const fixture = await createBaseFixture(suffix());
    await migrationFixtureDb(async (db) => {
      await db.query(
        `insert into audit_events(organization_id,actor_user_id,actor_type,action,entity_type)
         select $1,$2,'management','synthetic_prior.csv_exported','controlled_export'
           from generate_series(1,60)`,
        [fixture.organizationId, fixture.userId]
      );
    });
    mockManagementContext(fixture);
    await arrangeExportSession(fixture.organizationId, fixture.userId);

    const response = await invokeGeneralLedgerExport();

    expect(response.status).toBe(429);
    expect(await response.text()).toBe('export rate limit reached: 60 controlled exports within 60 minutes meets the management limit of 60');
    const auditRows = await exportAuditRows(fixture);
    expect(auditRows).toHaveLength(60);
    expect(auditRows.every((row) => row.action === 'synthetic_prior.csv_exported')).toBe(true);
  });

  it('caps journal export rows at 5000 and records the exact capped row count', async () => {
    const fixture = await createCapFixture(suffix());
    mockManagementContext(fixture);
    await arrangeExportSession(fixture.organizationId, fixture.userId);

    const response = await invokeGeneralLedgerExport('cap boundary');
    const content = await response.text();
    const rows = content.trimEnd().split('\n');

    expect(response.status).toBe(200);
    expect(rows).toHaveLength(5002);
    expect(rows[0]).toBe(metaLine(5002).trimEnd());
    expect(rows[1]).toBe(csvHeader.trimEnd());
    expect(rows[2]).toContain('cap line 1,');
    expect(rows[5001]).toContain('cap line 5000,');
    expect(content).not.toContain('cap line 5001,');
    expect(content).not.toContain('cap balancing credit');
    const auditRows = await exportAuditRows(fixture);
    expect(auditRows).toHaveLength(1);
    expect(auditRows[0]!.after_reference).toMatchObject({ rowCount: 5000, byteLength: Buffer.byteLength(content, 'utf8') });
    expect(auditRows[0]!.after_hash).toBe(sha256(content));
  }, 90_000);

  it('requires the scoped export permission before any export evidence can be written', async () => {
    const fixture = await createBaseFixture(suffix());
    mocks.requireManagementContext.mockRejectedValue(new Error('redirect:/forbidden'));

    await expect(invokeGeneralLedgerExport()).rejects.toThrow('redirect:/forbidden');

    expect(mocks.requireManagementContext).toHaveBeenCalledWith('reports.export_scoped');
    expect(await exportAuditRows(fixture)).toEqual([]);
  });
});

describe('exportPurpose exact normalization', () => {
  it('strips controls, collapses whitespace, truncates, coerces, and falls back exactly', () => {
    expect(exportPurpose(null)).toBe('management_review');
    expect(exportPurpose(undefined)).toBe('management_review');
    expect(exportPurpose(' \t\r\n')).toBe('management_review');
    expect(exportPurpose('  quarterly\u0000  review\u007f\r\nnext  ')).toBe('quarterly review next');
    expect(exportPurpose(42)).toBe('42');
    expect(exportPurpose('x'.repeat(119) + 'yz')).toBe('x'.repeat(119) + 'y');
    expect(exportPurpose('x'.repeat(120))).toBe('x'.repeat(120));
  });
});
