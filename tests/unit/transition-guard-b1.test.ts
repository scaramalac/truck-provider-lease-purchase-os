import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeSessionBindingForLiteralHash, firstOrganization, suffix } from './helpers';

// Transition-guard batch-B1 atoms (migration 0314). As in the 0313 pilot, the
// execution planes are genuine runtime lanes and the writes are direct SQL at
// injection depth. Fixture state is arranged only through migrationFixtureDb.

const actorTypes = ['anonymous', 'contractor', 'management', 'system'] as const;

type ActorType = (typeof actorTypes)[number];

type FinancialActors = {
  preparer: string;
  approver: string;
  poster: string;
};

type BaseFixture = {
  organizationId: string;
  contractorId: string;
  legalEntityId: string;
  accountingPeriodId: string;
  purchaseScheduleId: string;
  actors: FinancialActors;
  managementSessionTokenHashes: Record<string, string>;
};

async function arrangeBase(tag: string): Promise<BaseFixture> {
  const organizationId = await firstOrganization();
  const fixture = await migrationFixtureDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic)
       values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic transition guard B1 ${tag}`]
    );
    const legalEntity = await db.query<{ id: string }>(
      `select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' order by created_at limit 1`,
      [organizationId]
    );
    if (!legalEntity.rows[0]) throw new Error('seed Truck Provider legal entity missing');
    const period = await db.query<{ id: string }>(
      `select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and status='open' order by period_start desc limit 1`,
      [organizationId, legalEntity.rows[0].id]
    );
    if (!period.rows[0]) throw new Error('seed open accounting period missing');
    const purchaseSchedule = await db.query<{ id: string }>(
      `select id from purchase_schedules where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    if (!purchaseSchedule.rows[0]) throw new Error('seed purchase schedule missing');

    const actors: Partial<FinancialActors> = {};
    for (const role of ['preparer', 'approver', 'poster'] as const) {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`,
        [`transition-guard-b1-${role}-${tag}@example.invalid`, `Synthetic transition guard B1 ${role} ${tag}`]
      );
      actors[role] = user.rows[0]!.id;
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, user.rows[0]!.id]);
      await db.query('insert into user_roles(organization_id,user_id,role_code) values($1,$2,$3) on conflict do nothing', [organizationId, user.rows[0]!.id, role === 'approver' ? 'financial_controller' : 'accounting']);
    }

    return {
      organizationId,
      contractorId: contractor.rows[0]!.id,
      legalEntityId: legalEntity.rows[0].id,
      accountingPeriodId: period.rows[0].id,
      purchaseScheduleId: purchaseSchedule.rows[0].id,
      actors: actors as FinancialActors
    };
  });
  // 0324 arrangement completion: the management runtime lane always carries a
  // server-side session in production. The transition guard's diagnostic sink is
  // written inside the SECURITY INVOKER trigger in that same lane, so direct-SQL
  // atoms must arrange the committed auth_sessions binding rather than relying on
  // mutable compatibility context.
  const managementSessionTokenHashes: Record<string, string> = {};
  for (const role of ['preparer', 'approver', 'poster'] as const) {
    const userId = fixture.actors[role];
    const tokenHash = `tg-b1-management-session-${role}-${tag}`;
    await arrangeSessionBindingForLiteralHash(organizationId, userId, tokenHash);
    managementSessionTokenHashes[userId] = tokenHash;
  }
  return { ...fixture, managementSessionTokenHashes };
}

function laneContext(actorType: ActorType, fixture: BaseFixture, userId?: string): ActorContext {
  const laneUserId = userId ?? (actorType === 'management' ? fixture.actors.preparer : null);
  return {
    actorType,
    organizationId: fixture.organizationId,
    contractorId: actorType === 'contractor' ? fixture.contractorId : null,
    userId: laneUserId,
    sessionTokenHash: actorType === 'management' && laneUserId ? fixture.managementSessionTokenHashes[laneUserId] ?? null : null
  };
}

function transitionRefusal(table: string, from: string, to: string, actorType: ActorType) {
  return `status transition guard refusal: ${table}.status ${from} -> ${to} is not registered for actor class ${actorType}`;
}

async function insertBalancedJournalLines(db: PoolClient, fixture: BaseFixture, journalEntryId: string) {
  const accounts = await db.query<{ id: string; name: string }>(
    `select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=$2 and name in ('Cash','Contractor receivable') order by name`,
    [fixture.organizationId, fixture.legalEntityId]
  );
  const cash = accounts.rows.find((row) => row.name === 'Cash')?.id;
  const receivable = accounts.rows.find((row) => row.name === 'Contractor receivable')?.id;
  if (!cash || !receivable) throw new Error('seed Cash/Contractor receivable ledger accounts missing');
  await db.query(
    `insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,contractor_id,debit_cents,credit_cents,memo)
     values
       ($1,$2,$3,$4,1000,0,'transition guard B1 balanced debit'),
       ($1,$2,$5,$4,0,1000,'transition guard B1 balanced credit')`,
    [fixture.organizationId, journalEntryId, receivable, fixture.contractorId, cash]
  );
}

async function arrangePostedJournal(db: PoolClient, fixture: BaseFixture, tag: string, label: string) {
  const batch = await db.query<{ id: string }>(
    `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
     values($1,$2,'transition_guard_b1',$3,'approved',$4,$5,true) returning id`,
    [fixture.organizationId, fixture.legalEntityId, `tg-b1-${label}-batch-${tag}`, fixture.actors.preparer, fixture.actors.approver]
  );
  const entry = await db.query<{ id: string }>(
    `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo)
     values($1,$2,$3,$4,current_date,'draft',$5) returning id`,
    [fixture.organizationId, fixture.legalEntityId, batch.rows[0]!.id, fixture.accountingPeriodId, `transition guard B1 ${label} ${tag}`]
  );
  await insertBalancedJournalLines(db, fixture, entry.rows[0]!.id);
  await db.query(
    `update journal_entries set status='posted',posted_by=$3,posted_at=now() where organization_id=$1 and id=$2`,
    [fixture.organizationId, entry.rows[0]!.id, fixture.actors.poster]
  );
  return entry.rows[0]!.id;
}

async function arrangeWriteoffShell(tag: string) {
  const fixture = await arrangeBase(tag);
  return migrationFixtureDb(async (db) => {
    const balanceIds: string[] = [];
    for (const index of [0, 1]) {
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_type,source_reference,synthetic)
         values($1,$2,date '2027-02-01'+($4::int*7),date '2027-02-07'+($4::int*7),'posted','synthetic_transition_guard',$3,true) returning id`,
        [fixture.organizationId, fixture.contractorId, `tg-b1-writeoff-origin-${tag}-${index}`, index]
      );
      const balance = await db.query<{ id: string }>(
        `insert into settlement_negative_balances(organization_id,contractor_id,origin_settlement_statement_id,negative_handling,original_amount_cents,source_reference,synthetic)
         values($1,$2,$3,'carrier_receivable',1000,$4,true) returning id`,
        [fixture.organizationId, fixture.contractorId, statement.rows[0]!.id, `tg-b1-writeoff-balance-${tag}-${index}`]
      );
      balanceIds.push(balance.rows[0]!.id);
    }
    const journalEntryId = await arrangePostedJournal(db, fixture, tag, 'writeoff');
    return { fixture, balanceIds, journalEntryId };
  });
}

async function insertApprovedBatch(db: PoolClient, fixture: BaseFixture, reference: string) {
  const batch = await db.query<{ id: string }>(
    `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
     values($1,$2,'transition_guard_b1',$3,'approved',$4,$5,true) returning id`,
    [fixture.organizationId, fixture.legalEntityId, reference, fixture.actors.preparer, fixture.actors.approver]
  );
  return batch.rows[0]!.id;
}

describe('transition guard batch B1 — positive lifecycle walks', () => {
  it('settlement_statements allows management birth draft then approved -> posted -> corrected', async () => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_type,source_reference,synthetic)
         values($1,$2,date '2027-03-01',date '2027-03-07','draft','synthetic_transition_guard',$3,true) returning id`,
        [fixture.organizationId, fixture.contractorId, `tg-b1-settlement-${tag}`]
      );
      const id = statement.rows[0]!.id;
      await db.query(`update settlement_statements set status='approved' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update settlement_statements set status='posted' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update settlement_statements set status='corrected' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      const row = await db.query<{ status: string }>(`select status from settlement_statements where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      return row.rows[0]?.status;
    });
    expect(result).toBe('corrected');
  });

  it('freight_transactions allows imported review, approval, settlement, correction release, and imported void branches', async () => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const freight = await db.query<{ id: string }>(
        `insert into freight_transactions(organization_id,contractor_id,provider,external_record_id,freight_date,linehaul_cents,status,synthetic)
         values($1,$2,'synthetic',$3,date '2027-03-01',1000,'imported_needs_review',true) returning id`,
        [fixture.organizationId, fixture.contractorId, `tg-b1-freight-${tag}`]
      );
      const id = freight.rows[0]!.id;
      await db.query(`update freight_transactions set status='approved_for_settlement' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update freight_transactions set status='settled' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update freight_transactions set status='approved_for_settlement' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);

      const voidable = await db.query<{ id: string }>(
        `insert into freight_transactions(organization_id,contractor_id,provider,external_record_id,freight_date,linehaul_cents,status,synthetic)
         values($1,$2,'synthetic',$3,date '2027-03-02',1000,'imported_needs_review',true) returning id`,
        [fixture.organizationId, fixture.contractorId, `tg-b1-freight-void-${tag}`]
      );
      await db.query(`update freight_transactions set status='void',voided_by_id=id where organization_id=$1 and id=$2`, [fixture.organizationId, voidable.rows[0]!.id]);
      const rows = await db.query<{ status: string }>(`select status from freight_transactions where organization_id=$1 and id=any($2::uuid[]) order by external_record_id`, [fixture.organizationId, [id, voidable.rows[0]!.id]]);
      return rows.rows.map((row) => row.status);
    });
    expect(result).toEqual(['approved_for_settlement', 'void']);
  });

  it('journal_entries allows draft birth, posting, linked reversal posting, and terminal reversal marking', async () => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const batchId = await insertApprovedBatch(db, fixture, `tg-b1-journal-batch-${tag}`);
      const original = await db.query<{ id: string }>(
        `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo)
         values($1,$2,$3,$4,current_date,'draft',$5) returning id`,
        [fixture.organizationId, fixture.legalEntityId, batchId, fixture.accountingPeriodId, `tg-b1-journal-original-${tag}`]
      );
      const originalId = original.rows[0]!.id;
      await insertBalancedJournalLines(db, fixture, originalId);
      await db.query(`update journal_entries set status='posted',posted_at=now(),posted_by=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, originalId, fixture.actors.poster]);
      const reversal = await db.query<{ id: string }>(
        `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,reversal_of_id)
         values($1,$2,$3,$4,current_date,'draft',$5,$6) returning id`,
        [fixture.organizationId, fixture.legalEntityId, batchId, fixture.accountingPeriodId, `tg-b1-journal-reversal-${tag}`, originalId]
      );
      await insertBalancedJournalLines(db, fixture, reversal.rows[0]!.id);
      await db.query(`update journal_entries set status='posted',posted_at=now(),posted_by=$3 where organization_id=$1 and id=$2`, [fixture.organizationId, reversal.rows[0]!.id, fixture.actors.poster]);
      await db.query(`update journal_entries set status='reversed' where organization_id=$1 and id=$2`, [fixture.organizationId, originalId]);
      const row = await db.query<{ status: string }>(`select status from journal_entries where organization_id=$1 and id=$2`, [fixture.organizationId, originalId]);
      return row.rows[0]?.status;
    });
    expect(result).toBe('reversed');
  });

  it('posting_batches allows approved birth then exactly one approved -> posted transition', async () => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const batchId = await insertApprovedBatch(db, fixture, `tg-b1-positive-batch-${tag}`);
      await db.query(`update posting_batches set status='posted',posted_at=now() where organization_id=$1 and id=$2`, [fixture.organizationId, batchId]);
      const row = await db.query<{ status: string }>(`select status from posting_batches where organization_id=$1 and id=$2`, [fixture.organizationId, batchId]);
      return row.rows[0]?.status;
    });
    expect(result).toBe('posted');
  });

  it('reconciliation_records allows open birth, triage to exception, and attributed management disposition', async () => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const result = await withDbContext(laneContext('management', fixture, fixture.actors.approver), async (db) => {
      const reconciliation = await db.query<{ id: string }>(
        `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
         values($1,$2,'settlement_source_to_statement',date '2027-03-01',date '2027-03-07',1000,990,'open') returning id`,
        [fixture.organizationId, fixture.legalEntityId]
      );
      const id = reconciliation.rows[0]!.id;
      await db.query(`update reconciliation_records set status='exception' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(
        `update reconciliation_records set status='approved_exception',approved_by=$3,approved_exception_reason=$4,approved_exception_at=now() where organization_id=$1 and id=$2`,
        [fixture.organizationId, id, fixture.actors.approver, `transition guard B1 documented disposition ${tag}`]
      );
      const row = await db.query<{ status: string }>(`select status from reconciliation_records where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      return row.rows[0]?.status;
    });
    expect(result).toBe('approved_exception');
  });

  it('settlement_negative_balance_write_offs allows prepared birth then completion and cancellation branches', async () => {
    const tag = suffix();
    const shell = await arrangeWriteoffShell(tag);
    const { fixture, balanceIds, journalEntryId } = shell;
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const completing = await db.query<{ id: string }>(
        `insert into settlement_negative_balance_write_offs(organization_id,contractor_id,negative_balance_id,status,write_off_basis,prepared_by,source_reference,synthetic)
         values($1,$2,$3,'prepared','documented transition guard completion basis',$4,$5,true) returning id`,
        [fixture.organizationId, fixture.contractorId, balanceIds[0], fixture.actors.preparer, `tg-b1-writeoff-complete-${tag}`]
      );
      await db.query(
        `update settlement_negative_balance_write_offs set status='completed',amount_cents=1000,completed_by=$3,completed_at=now(),journal_entry_id=$4 where organization_id=$1 and id=$2`,
        [fixture.organizationId, completing.rows[0]!.id, fixture.actors.approver, journalEntryId]
      );
      const cancelling = await db.query<{ id: string }>(
        `insert into settlement_negative_balance_write_offs(organization_id,contractor_id,negative_balance_id,status,write_off_basis,prepared_by,source_reference,synthetic)
         values($1,$2,$3,'prepared','documented transition guard cancellation basis',$4,$5,true) returning id`,
        [fixture.organizationId, fixture.contractorId, balanceIds[1], fixture.actors.preparer, `tg-b1-writeoff-cancel-${tag}`]
      );
      await db.query(
        `update settlement_negative_balance_write_offs set status='cancelled',cancelled_by=$3,cancellation_reason='documented transition guard cancellation' where organization_id=$1 and id=$2`,
        [fixture.organizationId, cancelling.rows[0]!.id, fixture.actors.approver]
      );
      const rows = await db.query<{ status: string }>(`select status from settlement_negative_balance_write_offs where organization_id=$1 and id=any($2::uuid[]) order by created_at,id`, [fixture.organizationId, [completing.rows[0]!.id, cancelling.rows[0]!.id]]);
      return rows.rows.map((row) => row.status);
    });
    expect(result).toHaveLength(2);
    expect(result).toEqual(expect.arrayContaining(['completed', 'cancelled']));
  });

  it('purchase_schedule_installments allows exact payment progression and reversal restoration', async () => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const installmentNumber = 900000 + (parseInt(tag, 16) % 100000);
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const installment = await db.query<{ id: string }>(
        `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
         values($1,$2,$3,date '2027-03-01',1000,700,200,100,'scheduled') returning id`,
        [fixture.organizationId, fixture.purchaseScheduleId, installmentNumber]
      );
      const id = installment.rows[0]!.id;
      await db.query(`update purchase_schedule_installments set status='partially_paid' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update purchase_schedule_installments set status='paid' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update purchase_schedule_installments set status='scheduled' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      const row = await db.query<{ status: string }>(`select status from purchase_schedule_installments where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      return row.rows[0]?.status;
    });
    expect(result).toBe('scheduled');
  });

  it('accounting_periods shadow-measures the uncertain close hypothesis and closed reopening instead of ratifying either', async () => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const offset = parseInt(tag, 16) % 1000;
    const result = await withDbContext(laneContext('management', fixture), async (db) => {
      const period = await db.query<{ id: string }>(
        `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status)
         values($1,$2,date '2200-01-01'+$3::int,date '2200-01-28'+$3::int,'open') returning id`,
        [fixture.organizationId, fixture.legalEntityId, offset]
      );
      const id = period.rows[0]!.id;
      await db.query(`update accounting_periods set status='closing' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update accounting_periods set status='closed' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      await db.query(`update accounting_periods set status='open' where organization_id=$1 and id=$2`, [fixture.organizationId, id]);
      return id;
    });

    const events = await systemDb(async (db) => db.query<{ from_status: string | null; to_status: string; actor_class: string; edge_enforcement_mode: string | null; table_enforcement_mode: string }>(
      `select from_status,to_status,actor_class,edge_enforcement_mode,table_enforcement_mode
         from status_transition_shadow_events
        where table_name='accounting_periods' and row_key=$1
        order by created_at,id`,
      [result]
    ));
    const observed = events.rows.map((row) => [row.from_status, row.to_status, row.actor_class, row.edge_enforcement_mode, row.table_enforcement_mode]);
    expect(observed).toHaveLength(4);
    expect(observed).toEqual(expect.arrayContaining([
      [null, 'open', 'management', 'shadow', 'shadow'],
      ['open', 'closing', 'management', 'shadow', 'shadow'],
      ['closing', 'closed', 'management', 'shadow', 'shadow'],
      ['closed', 'open', 'management', null, 'shadow']
    ]));
  });
});

describe('transition guard batch B1 — inversion and terminal probes', () => {
  it.each(actorTypes)('settlement_statements refuses void -> draft terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const statementId = await migrationFixtureDb(async (db) => {
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_type,source_reference,synthetic)
         values($1,$2,date '2027-04-01',date '2027-04-07','void','synthetic_transition_guard',$3,true) returning id`,
        [fixture.organizationId, fixture.contractorId, `tg-b1-settlement-negative-${tag}`]
      );
      return statement.rows[0]!.id;
    });
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      await db.query(`update settlement_statements set status='draft' where organization_id=$1 and id=$2`, [fixture.organizationId, statementId]);
    })).rejects.toThrow(transitionRefusal('settlement_statements', 'void', 'draft', actorType));
  });

  it.each(actorTypes)('freight_transactions refuses void -> approved_for_settlement terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const freightId = await migrationFixtureDb(async (db) => {
      const freight = await db.query<{ id: string }>(
        `insert into freight_transactions(organization_id,contractor_id,provider,external_record_id,freight_date,linehaul_cents,status,synthetic)
         values($1,$2,'synthetic',$3,date '2027-04-01',1000,'imported_needs_review',true) returning id`,
        [fixture.organizationId, fixture.contractorId, `tg-b1-freight-negative-${tag}`]
      );
      await db.query(`update freight_transactions set status='void',voided_by_id=id where organization_id=$1 and id=$2`, [fixture.organizationId, freight.rows[0]!.id]);
      return freight.rows[0]!.id;
    });
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      await db.query(`update freight_transactions set status='approved_for_settlement' where organization_id=$1 and id=$2`, [fixture.organizationId, freightId]);
    })).rejects.toThrow(transitionRefusal('freight_transactions', 'void', 'approved_for_settlement', actorType));
  });

  it.each(actorTypes)('journal_entries refuses reversed -> posted terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const journalId = await migrationFixtureDb(async (db) => {
      const batchId = await insertApprovedBatch(db, fixture, `tg-b1-journal-negative-batch-${tag}`);
      const row = await db.query<{ id: string }>(
        `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo)
         values($1,$2,$3,$4,current_date,'reversed',$5) returning id`,
        [fixture.organizationId, fixture.legalEntityId, batchId, fixture.accountingPeriodId, `tg-b1-journal-negative-${tag}`]
      );
      return row.rows[0]!.id;
    });
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const result = await db.query(`update journal_entries set status='posted' where organization_id=$1 and id=$2`, [fixture.organizationId, journalId]);
      expect(result.rowCount).toBe(1);
    })).rejects.toThrow();
  });

  it.each(actorTypes)('posting_batches refuses posted -> approved terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const batchId = await migrationFixtureDb(async (db) => {
      const batch = await db.query<{ id: string }>(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'transition_guard_b1',$3,'posted',$4,$5,true) returning id`,
        [fixture.organizationId, fixture.legalEntityId, `tg-b1-posted-negative-${tag}`, fixture.actors.preparer, fixture.actors.approver]
      );
      return batch.rows[0]!.id;
    });
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const result = await db.query(`update posting_batches set status='approved' where organization_id=$1 and id=$2`, [fixture.organizationId, batchId]);
      expect(result.rowCount).toBe(1);
    })).rejects.toThrow(actorType === 'management' || actorType === 'system' ? transitionRefusal('posting_batches', 'posted', 'approved', actorType) : undefined);
  });

  it.each(actorTypes)('reconciliation_records refuses approved_exception -> exception terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const reconciliationId = await migrationFixtureDb(async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status,approved_by,approved_exception_reason,approved_exception_at)
         values($1,$2,'settlement_source_to_statement',date '2027-04-01',date '2027-04-07',1000,990,'approved_exception',$3,'migration-arranged attributed disposition',now()) returning id`,
        [fixture.organizationId, fixture.legalEntityId, fixture.actors.approver]
      );
      return row.rows[0]!.id;
    });
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const result = await db.query(`update reconciliation_records set status='exception' where organization_id=$1 and id=$2`, [fixture.organizationId, reconciliationId]);
      expect(result.rowCount).toBe(1);
    })).rejects.toThrow();
  });

  it.each(actorTypes)('settlement_negative_balance_write_offs refuses completed -> prepared terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const shell = await arrangeWriteoffShell(tag);
    const { fixture, balanceIds, journalEntryId } = shell;
    const writeOffId = await migrationFixtureDb(async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into settlement_negative_balance_write_offs(organization_id,contractor_id,negative_balance_id,status,amount_cents,write_off_basis,prepared_by,completed_by,completed_at,journal_entry_id,source_reference,synthetic)
         values($1,$2,$3,'completed',1000,'migration-arranged completed write-off',$4,$5,now(),$6,$7,true) returning id`,
        [fixture.organizationId, fixture.contractorId, balanceIds[0], fixture.actors.preparer, fixture.actors.approver, journalEntryId, `tg-b1-writeoff-negative-${tag}`]
      );
      return row.rows[0]!.id;
    });
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      await db.query(`update settlement_negative_balance_write_offs set status='prepared' where organization_id=$1 and id=$2`, [fixture.organizationId, writeOffId]);
    })).rejects.toThrow(actorType === 'contractor' || actorType === 'anonymous' ? /permission denied|row-level security/i : transitionRefusal('settlement_negative_balance_write_offs', 'completed', 'prepared', actorType));
  });

  it.each(actorTypes)('purchase_schedule_installments refuses void -> paid terminal inversion in the %s lane', async (actorType) => {
    const tag = suffix();
    const fixture = await arrangeBase(tag);
    const installmentNumber = 800000 + (parseInt(tag, 16) % 100000);
    const installmentId = await migrationFixtureDb(async (db) => {
      const row = await db.query<{ id: string }>(
        `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
         values($1,$2,$3,date '2027-04-01',1000,700,200,100,'void') returning id`,
        [fixture.organizationId, fixture.purchaseScheduleId, installmentNumber]
      );
      return row.rows[0]!.id;
    });
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => {
      const result = await db.query(`update purchase_schedule_installments set status='paid' where organization_id=$1 and id=$2`, [fixture.organizationId, installmentId]);
      expect(result.rowCount).toBe(1);
    })).rejects.toThrow(actorType === 'contractor' ? undefined : transitionRefusal('purchase_schedule_installments', 'void', 'paid', actorType));
  });
});

describe('transition guard batch B1 catalog posture', () => {
  it('pins attachments, modes, exact edge counts, terminal closure, and actor-class absence', async () => {
    await systemDb(async (db) => {
      const rows = await db.query<{ table_name: string; enforcement_mode: string; attachment_validation_state: string; trigger_count: string; edge_count: string }>(
        `select g.table_name,g.enforcement_mode,g.attachment_validation_state,
                (select count(*)::text
                   from pg_trigger t
                   join pg_class c on c.oid=t.tgrelid
                   join pg_namespace n on n.oid=c.relnamespace
                   join pg_proc p on p.oid=t.tgfoid
                  where n.nspname='public' and c.relname=g.table_name and p.proname='enforce_status_transition' and not t.tgisinternal) trigger_count,
                (select count(*)::text from status_transition_registry r where r.table_name=g.table_name and r.column_name='status' and r.migration_version='0314') edge_count
           from status_transition_guard_tables g
          where g.column_name='status'
            and g.table_name in ('escrow_accounts','settlement_statements','freight_transactions','journal_entries','posting_batches','reconciliation_records','settlement_negative_balance_write_offs','purchase_schedule_installments','accounting_periods')
          order by g.table_name`
      );
      expect(Object.fromEntries(rows.rows.map((row) => [row.table_name, row]))).toMatchObject({
        escrow_accounts: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '0' },
        settlement_statements: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '24' },
        freight_transactions: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '14' },
        journal_entries: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '8' },
        posting_batches: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '9' },
        reconciliation_records: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '11' },
        settlement_negative_balance_write_offs: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '8' },
        purchase_schedule_installments: { enforcement_mode: 'enforce', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '31' },
        accounting_periods: { enforcement_mode: 'shadow', attachment_validation_state: 'validated', trigger_count: '1', edge_count: '10' }
      });

      const terminalEdges = await db.query<{ count: string }>(
        `select count(*)::text count
           from status_transition_registry r
           join (values
             ('escrow_accounts','closed'),
             ('settlement_statements','corrected'),('settlement_statements','void'),
             ('freight_transactions','void'),('journal_entries','reversed'),
             ('posting_batches','posted'),('posting_batches','rejected'),
             ('reconciliation_records','matched'),('reconciliation_records','approved_exception'),
             ('settlement_negative_balance_write_offs','completed'),('settlement_negative_balance_write_offs','cancelled'),
             ('purchase_schedule_installments','waived_approved'),('purchase_schedule_installments','void'),
             ('accounting_periods','closed')
           ) terminals(table_name,terminal_status) on terminals.table_name=r.table_name and terminals.terminal_status=r.from_status
          where r.column_name='status'`
      );
      expect(terminalEdges.rows[0]!.count).toBe('0');
      const forbiddenActors = await db.query<{ count: string }>(
        `select count(*)::text count from status_transition_registry
          where column_name='status'
            and table_name in ('settlement_statements','freight_transactions','journal_entries','posting_batches','reconciliation_records','settlement_negative_balance_write_offs','purchase_schedule_installments','accounting_periods')
            and actor_class in ('contractor','anonymous','any')`
      );
      expect(forbiddenActors.rows[0]!.count).toBe('0');
    });
  });
});
