import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import type { PoolClient } from 'pg';
import { arrangeSessionBindingForLiteralHash, firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';


async function financialActors(db: PoolClient, organizationId: string, tag: string) {
  const result: Record<string, string> = {};
  for (const role of ['preparer', 'approver', 'poster'] as const) {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`,
      [`${role}-${tag}@example.invalid`, `Synthetic ${role} ${tag}`]
    );
    result[role] = user.rows[0]!.id;
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, user.rows[0]!.id]);
    const roleCode = role === 'approver' ? 'financial_controller' : 'accounting';
    await db.query('insert into user_roles(organization_id,user_id,role_code) values($1,$2,$3) on conflict do nothing', [organizationId, user.rows[0]!.id, roleCode]);
  }
  return result as { preparer: string; approver: string; poster: string };
}

async function financialActorFixture(organizationId: string, tag: string) {
  return migrationFixtureDb(async (db) => financialActors(db, organizationId, tag));
}

async function approvedPostingBatch(db: PoolClient, organizationId: string, legalEntityId: string, reference: string, actors: { preparer: string; approver: string }) {
  const batch = await db.query<{ id: string }>(
    `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by) values($1,$2,'test',$3,'prepared',$4) returning id`,
    [organizationId, legalEntityId, reference, actors.preparer]
  );
  await db.query(`update posting_batches set status='approved',approved_by=$1 where id=$2`, [actors.approver, batch.rows[0]!.id]);
  return batch.rows[0]!.id;
}

async function closedAccountingPeriodFixture(db: PoolClient, input: { organizationId: string; legalEntityId: string; closedBy: string; dayOffset: number; baseDate?: string }) {
  const baseDate = input.baseDate ?? '1900-01-01';
  const insertedPeriod = await db.query<{ id: string }>(
    `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status,closed_at,closed_by)
     values($1,$2,$5::date+$4::int,($5::date+$4::int+30)::date,'closed',now(),$3)
     on conflict do nothing returning id`,
    [input.organizationId, input.legalEntityId, input.closedBy, input.dayOffset, baseDate]
  );
  const period = insertedPeriod.rows[0]?.id
    ? { id: insertedPeriod.rows[0].id, status: 'closed' }
    : (await db.query<{ id: string; status: string }>(
      `select id,status from accounting_periods
        where organization_id=$1 and legal_entity_id=$2 and period_start=$3::date+$4::int and period_end=($3::date+$4::int+30)::date`,
      [input.organizationId, input.legalEntityId, baseDate, input.dayOffset]
    )).rows[0];
  if (!period) throw new Error('closed accounting period fixture missing');
  if (period.status !== 'closed') throw new Error('closed accounting period fixture collision reused a non-closed period');
  return period.id;
}

describe('PostgreSQL foundation controls', () => {
  it('has versioned migrations and critical foundation tables', async () => {
    await systemDb(async (db) => {
      const migrations = await db.query('select filename from schema_migrations order by filename');
      expect(migrations.rows.map((row) => row.filename)).toEqual(readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort());

      const tables = await db.query<{ count: string }>(`select count(*)::text count from information_schema.tables where table_schema='public' and table_name in ('organizations','contractors','equipment_units','business_config_versions','journal_entries','journal_lines','escrow_transactions','document_objects','audit_events','launch_gates')`);
      expect(Number(tables.rows[0]!.count)).toBe(10);
    });
  });

  it('brackets the audit-chain sequence backfill around the append-only trigger', () => {
    const migration = readFileSync('db/migrations/0064_audit_chain_sequence.sql', 'utf8');
    expect(migration.indexOf('alter table audit_events disable trigger audit_events_append_only;')).toBeGreaterThan(-1);
    expect(migration.indexOf('alter table audit_events disable trigger audit_events_append_only;')).toBeLessThan(migration.indexOf('update audit_events events'));
    expect(migration.indexOf('alter table audit_events enable trigger audit_events_append_only;')).toBeGreaterThan(migration.indexOf('update audit_events events'));
  });

  it('enforces organization isolation through RLS', async () => {
    const org1 = await firstOrganization();
    const tag = suffix();
    const org2 = await systemDb(async (db) => {
      const result = await db.query<{ id: string }>(`insert into organizations(legal_name) values($1) returning id`, [`RLS Other ${tag}`]);
      await db.query(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true)`, [result.rows[0]!.id, `Other Contractor ${tag}`]);
      return result.rows[0]!.id;
    });
    const org1Count = await withDbContext({ actorType: 'management', organizationId: org1 }, async (db) =>
      (await db.query<{ count: string }>(`select count(*)::text count from contractors where legal_name=$1`, [`Other Contractor ${tag}`])).rows[0]!.count
    );
    const org2Count = await withDbContext({ actorType: 'management', organizationId: org2 }, async (db) =>
      (await db.query<{ count: string }>(`select count(*)::text count from contractors where legal_name=$1`, [`Other Contractor ${tag}`])).rows[0]!.count
    );
    expect(org1Count).toBe('0');
    expect(org2Count).toBe('1');
  });

  it('enforces contractor-scoped document access through RLS', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    // Fresh per-test principal: reusing a seed user would make the session-bound
    // contractor derivation depend on mappings left by unrelated concurrent suites.
    const portalUserId = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
        [`synthetic.document.rls.${tag}@example.invalid`, `Synthetic Document RLS ${tag}`]
      );
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
      return user.rows[0]!.id;
    });
    const ids = await systemDb(async (db) => {
      const a = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Doc Contractor A ${tag}`]);
      const b = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Doc Contractor B ${tag}`]);
      for (const [contractor, key] of [[a.rows[0]!.id, 'a'], [b.rows[0]!.id, 'b']] as const) {
        await db.query(
          `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,malware_scan_status,contractor_visible,contractor_shared_purpose)
           values($1,$2,'contractor',$2,$3,$4,'text/plain',10,$5,'clean',true,'explicit contractor document sharing test')`,
          [organizationId, contractor, `test/${tag}/${key}.txt`, `${key}.txt`, hash64(`${tag}${key}`)]
        );
      }
      await db.query(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,malware_scan_status)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',10,$5,'clean')`,
        [organizationId, a.rows[0]!.id, `test/${tag}/a-internal.txt`, 'a-internal.txt', hash64(`${tag}-internal`)]
      );
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, a.rows[0]!.id, portalUserId]);
      return { a: a.rows[0]!.id, b: b.rows[0]!.id, userId: portalUserId };
    });
    // F01 arrangement completion: positive contractor document visibility now resolves
    // through the server-side auth_sessions binding. The bytes under oracle remain the
    // same document rows; only the synthetic portal principal arrangement is added.
    const sessionTokenHash = `database-foundation-document-${suffix()}`;
    await arrangeSessionBindingForLiteralHash(organizationId, ids.userId, sessionTokenHash);
    const visible = await withDbContext({ actorType: 'contractor', organizationId, contractorId: ids.a, userId: ids.userId, sessionTokenHash }, async (db) =>
      db.query<{ storage_key: string }>(`select storage_key from document_objects where storage_key like $1`, [`test/${tag}/%`])
    );
    expect(visible.rows).toHaveLength(1);
    expect(visible.rows[0]!.storage_key).toContain('/a.txt');
    expect(visible.rows.some((row) => row.storage_key.includes('a-internal.txt'))).toBe(false);
  });

  it('enforces explicit sharing and scan state before contractor document sharing', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const ids = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Token Contractor ${tag}`]);
      const shared = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,malware_scan_status,contractor_visible,contractor_shared_purpose)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',10,$5,'clean',true,'contractor receipt copy') returning id`,
        [organizationId, contractor.rows[0]!.id, `test/${tag}/shared.txt`, 'shared.txt', hash64(`${tag}-shared`)]
      );
      const internal = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,malware_scan_status)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',10,$5,'clean') returning id`,
        [organizationId, contractor.rows[0]!.id, `test/${tag}/internal.txt`, 'internal.txt', hash64(`${tag}-internal-doc`)]
      );
      const pending = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,malware_scan_status,contractor_visible,contractor_shared_purpose)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',10,$5,'pending',true,'pending scan test') returning id`,
        [organizationId, contractor.rows[0]!.id, `test/${tag}/pending.txt`, 'pending.txt', hash64(`${tag}-pending-doc`)]
      );
      return { contractorId: contractor.rows[0]!.id, sharedId: shared.rows[0]!.id, internalId: internal.rows[0]!.id, pendingId: pending.rows[0]!.id };
    });
    await systemDb(async (db) => {
      await expect(db.query(`insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,malware_scan_status) values($1,$2,'contractor',$2,$3,$4,'text/plain',10,$5,'infected')`, [organizationId, ids.contractorId, `test/${tag}/bad.txt`, 'bad.txt', hash64(`${tag}-bad-doc`)])).rejects.toThrow(/bad_scan_requires_quarantine/);
    });
    const retiredTokenTable = await systemDb(async (db) => db.query<{ present: string | null }>(`select to_regclass('public.document_download_tokens')::text present`));
    expect(retiredTokenTable.rows[0]!.present).toBeNull();
    const retiredTokenFunction = await systemDb(async (db) => db.query<{ present: string | null }>(`select to_regprocedure('public.enforce_document_download_token_scan_state()')::text present`));
    expect(retiredTokenFunction.rows[0]!.present).toBeNull();
  });

  it('enforces contractor-scoped weekly operating records through RLS', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const ids = await systemDb(async (db) => {
      const a = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Weekly Contractor A ${tag}`]);
      const b = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Weekly Contractor B ${tag}`]);
      for (const contractorId of [a.rows[0]!.id, b.rows[0]!.id]) {
        await db.query(
          `insert into contractor_weekly_operating_records(organization_id,contractor_id,week_start,week_end,active,settlement_cash_cents,outside_business_expense_cents,expense_record_complete,synthetic)
           values($1,$2,$3::date,($3::date+6)::date,true,100000,20000,false,true)`,
          [organizationId, contractorId, '2026-12-01']
        );
      }
      return { a: a.rows[0]!.id, b: b.rows[0]!.id };
    });
    const visible = await withDbContext({ actorType: 'contractor', organizationId, contractorId: ids.a }, async (db) =>
      db.query<{ contractor_id: string }>(`select contractor_id from contractor_weekly_operating_records where week_start=date '2026-12-01' and contractor_id = any($1::uuid[])`, [[ids.a, ids.b]])
    );
    expect(visible.rows.map((row) => row.contractor_id)).toEqual([ids.a]);
  });

  it('prevents contractor actors from reading other contractor master records through RLS', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const ids = await systemDb(async (db) => {
      const a = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Master Contractor A ${tag}`]);
      const b = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Master Contractor B ${tag}`]);
      return { a: a.rows[0]!.id, b: b.rows[0]!.id };
    });
    const visible = await withDbContext({ actorType: 'contractor', organizationId, contractorId: ids.a }, async (db) =>
      db.query<{ id: string }>(`select id from contractors where id = any($1::uuid[])`, [[ids.a, ids.b]])
    );
    expect(visible.rows.map((row) => row.id)).toEqual([ids.a]);
  });

  it('prevents overlapping active equipment assignments', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    await systemDb(async (db) => {
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,synthetic) values($1,'tractor',$2,2022,true) returning id`, [organizationId, `T-${tag}`]);
      await db.query(`insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,assigned_at) values($1,$2,$3,now())`, [organizationId, equipment.rows[0]!.id, contractorId]);
      await expect(db.query(`insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,assigned_at) values($1,$2,$3,now())`, [organizationId, equipment.rows[0]!.id, contractorId])).rejects.toThrow(/conflicting active equipment assignment/);
    });
  });

  it('keeps escrow principal and interest payable separate in the canonical regression case', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const result = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Escrow Canonical ${tag}`]);
      const account = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type) values($1,$2,'maintenance_reserve') returning id`, [organizationId, contractor.rows[0]!.id]);
      const accountId = account.rows[0]!.id;
      await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents) values
        ($1,$2,date '2026-12-01',1,'deposit',1000000,1000000,0),
        ($1,$2,date '2026-12-02',2,'interest_accrual',10000,0,10000),
        ($1,$2,date '2026-12-03',3,'interest_payment',10000,0,-10000)`, [organizationId, accountId]);
      const totals = await db.query<{ principal: string; interest: string }>(`select coalesce(sum(principal_effect_cents),0)::text principal,coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where escrow_account_id=$1`, [accountId]);
      return totals.rows[0]!;
    });
    expect(result.principal).toBe('1000000');
    expect(result.interest).toBe('0');
  });

  it('rejects an interest payment that attempts to reduce principal', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Escrow Invalid ${tag}`]);
      const account = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type) values($1,$2,'maintenance_reserve') returning id`, [organizationId, contractor.rows[0]!.id]);
      await expect(db.query(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents)
         values($1,$2,current_date,1,'interest_payment',10000,-10000,-10000)`, [organizationId, account.rows[0]!.id]
      )).rejects.toThrow(/never principal/);
    });
  });

  it('posts a balanced journal transaction atomically and blocks mutation', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, tag);
    const posted = await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and status='open' limit 1`, [organizationId]);
      const accounts = await db.query<{ id: string; name: string }>(`select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and name in ('Cash','Contractor compensation expense') order by name`, [organizationId]);
      const cash = accounts.rows.find((row) => row.name === 'Cash')!.id;
      const expense = accounts.rows.find((row) => row.name === 'Contractor compensation expense')!.id;
      const batchId = await approvedPostingBatch(db, organizationId, entity.rows[0]!.id, `batch-${tag}`, actors);
      const lines = JSON.stringify([
        { ledger_account_id: expense, debit_cents: 12500, memo: 'expense' },
        { ledger_account_id: cash, credit_cents: 12500, memo: 'cash' }
      ]);
      const result = await db.query<{ post_journal_entry: string }>(
        `select post_journal_entry($1,$2,$3,$4,current_date,$5,$6::jsonb,$7)`,
        [organizationId, entity.rows[0]!.id, batchId, period.rows[0]!.id, `test posting ${tag}`, lines, actors.poster]
      );
      return result.rows[0]!.post_journal_entry;
    });
    expect(posted).toBeTruthy();
    await systemDb(async (db) => {
      await expect(db.query(`update journal_entries set memo='tamper' where id=$1`, [posted])).rejects.toThrow(/cannot be changed/);
    });
  });

  it('rejects unbalanced journal posting without partial persistence', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, tag);
    await expect(systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and status='open' limit 1`, [organizationId]);
      const accounts = await db.query<{ id: string; name: string }>(`select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and name in ('Cash','Contractor compensation expense') order by name`, [organizationId]);
      const batchId = await approvedPostingBatch(db, organizationId, entity.rows[0]!.id, `bad-${tag}`, actors);
      const lines = JSON.stringify([
        { ledger_account_id: accounts.rows[0]!.id, debit_cents: 100 },
        { ledger_account_id: accounts.rows[1]!.id, credit_cents: 99 }
      ]);
      await db.query(`select post_journal_entry($1,$2,$3,$4,current_date,$5,$6::jsonb,$7)`, [organizationId, entity.rows[0]!.id, batchId, period.rows[0]!.id, `bad posting ${tag}`, lines, actors.poster]);
    })).rejects.toThrow(/must balance/);
    await systemDb(async (db) => {
      const count = await db.query<{ count: string }>(`select count(*)::text count from journal_entries where memo=$1`, [`bad posting ${tag}`]);
      expect(count.rows[0]!.count).toBe('0');
    });
  });

  it('rejects duplicate integration rows across different batches', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    await systemDb(async (db) => {
      const batch1 = await db.query<{ id: string }>(`insert into integration_import_batches(organization_id,provider,environment,source_type,batch_reference) values($1,'datatruck','development','csv',$2) returning id`, [organizationId, `b1-${tag}`]);
      const batch2 = await db.query<{ id: string }>(`insert into integration_import_batches(organization_id,provider,environment,source_type,batch_reference) values($1,'datatruck','development','csv',$2) returning id`, [organizationId, `b2-${tag}`]);
      const payload = JSON.stringify({ id: tag });
      for (const batch of [batch1.rows[0]!.id, batch2.rows[0]!.id]) {
        const statement = db.query(
          `insert into integration_import_rows(organization_id,batch_id,provider,environment,entity_type,external_record_id,raw_payload,payload_hash)
           values($1,$2,'datatruck','development','load',$3,$4::jsonb,$5)`,
          [organizationId, batch, `load-${tag}`, payload, hash64(tag)]
        );
        if (batch === batch2.rows[0]!.id) await expect(statement).rejects.toThrow(/duplicate key/);
        else await statement;
      }
    });
  });

  it('prevents business configuration term mutation', async () => {
    const organizationId = await firstOrganization();
    await systemDb(async (db) => {
      await expect(db.query(`update business_config_versions set terms=jsonb_set(terms,'{test}','true') where organization_id=$1`, [organizationId])).rejects.toThrow(/immutable/);
    });
  });

  it('prevents audit event mutation', async () => {
    const organizationId = await firstOrganization();
    await systemDb(async (db) => {
      const inserted = await db.query<{ id: string }>(`insert into audit_events(organization_id,actor_type,action,entity_type) values($1,'system','test.audit','test') returning id`, [organizationId]);
      await expect(db.query(`update audit_events set action='tampered' where id=$1`, [inserted.rows[0]!.id])).rejects.toThrow(/append-only|permission denied/);
    });
  });


  it('allows at most one winner for concurrent equipment assignment attempts', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    const equipmentId = await systemDb(async (db) => {
      const equipment = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,synthetic) values($1,'tractor',$2,2022,true) returning id`, [organizationId, `C-${tag}`]);
      return equipment.rows[0]!.id;
    });
    const attempts = await Promise.allSettled(Array.from({ length: 3 }, (_, index) => systemDb(async (db) => {
      await db.query(`insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,assigned_at) values($1,$2,$3,now() + ($4 || ' milliseconds')::interval)`, [organizationId, equipmentId, contractorId, index]);
    })));
    const successes = attempts.filter((attempt) => attempt.status === 'fulfilled');
    const failures = attempts.filter((attempt) => attempt.status === 'rejected');
    expect(successes.length).toBe(1);
    expect(failures.length).toBe(2);
  });

  it('prevents overlapping escrow interest periods', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Escrow Period ${tag}`]);
      const account = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type) values($1,$2,'maintenance_reserve') returning id`, [organizationId, contractor.rows[0]!.id]);
      await db.query(`insert into escrow_interest_periods(organization_id,escrow_account_id,period_start,period_end) values($1,$2,date '2026-01-01',date '2026-04-01')`, [organizationId, account.rows[0]!.id]);
      await expect(db.query(`insert into escrow_interest_periods(organization_id,escrow_account_id,period_start,period_end) values($1,$2,date '2026-03-15',date '2026-07-01')`, [organizationId, account.rows[0]!.id])).rejects.toThrow(/overlapping|conflicting/);
    });
  });

  it('prevents protected document content mutation and deletion', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    const documentId = await systemDb(async (db) => {
      const document = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,immutable_executed)
         values($1,$2,'contractor',$2,$3,$4,'application/pdf',100,$5,true) returning id`,
        [organizationId, contractorId, `protected/${tag}.pdf`, 'executed.pdf', hash64(tag)]
      );
      return document.rows[0]!.id;
    });
    await expect(systemDb(async (db) => {
      await db.query(`update document_objects set sha256=$1 where id=$2`, [hash64(`${tag}x`), documentId]);
    })).rejects.toThrow(/cannot be overwritten/);
    await expect(systemDb(async (db) => {
      await db.query(`delete from document_objects where id=$1`, [documentId]);
    })).rejects.toThrow(/permission denied for table document_objects/);
  });

  it('blocks production settlement posting without launch-gate approval', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    await systemDb(async (db) => {
      await expect(db.query(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic)
         values($1,$2,date '2026-12-01',date '2026-12-07','posted',$3,false)`,
        [organizationId, contractorId, `production-${tag}`]
      )).rejects.toThrow(/blocked by launch gate/);
    });
  });



  it('preserves the four approved canonical commercial program options exactly', async () => {
    const rows = await systemDb(async (db) => db.query<{ code: string; contractor_percent: string; gross_pool_percent: string; weekly_rent: number; trailer_tires: boolean; tractor_tires: boolean }>(
      `select code,contractor_percent::text,gross_pool_percent::text,weekly_trailer_rent_cents weekly_rent,ordinary_trailer_tires_included trailer_tires,tractor_tires_included tractor_tires from program_options where config_version_id=(select id from business_config_versions where version='1.0.4-supplemental-modeling-input-2026-12-10' order by created_at desc limit 1) order by code`
    ));
    expect(rows.rows).toEqual([
      { code: 'A_OWNER', contractor_percent: '77.0000', gross_pool_percent: '23.0000', weekly_rent: 0, trailer_tires: false, tractor_tires: false },
      { code: 'B_STANDARD', contractor_percent: '77.0000', gross_pool_percent: '23.0000', weekly_rent: 35000, trailer_tires: false, tractor_tires: false },
      { code: 'C_NEWER', contractor_percent: '77.0000', gross_pool_percent: '23.0000', weekly_rent: 40000, trailer_tires: false, tractor_tires: false },
      { code: 'D_INCLUSIVE', contractor_percent: '70.0000', gross_pool_percent: '30.0000', weekly_rent: 0, trailer_tires: true, tractor_tires: false }
    ]);
  });

  it('blocks production contract execution without counsel approval and launch-gate evidence', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    await systemDb(async (db) => {
      const config = await db.query<{ id: string }>(`select id from business_config_versions where organization_id=$1 limit 1`, [organizationId]);
      await expect(db.query(
        `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,executable,synthetic)
         values($1,$2,$3,'test-package','walkaway_lease','executed',true,false)`,
        [organizationId, contractorId, config.rows[0]!.id]
      )).rejects.toThrow(/counsel approval|launch gate/);
    });
  });



  it('fails closed when ledger permissions are assigned only through scoped roles', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    const user = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`scoped-ledger-${tag}@example.invalid`, `Scoped Ledger ${tag}`]);
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'accounting','contractor',$3)`, [organizationId, user.rows[0]!.id, contractorId]);
      return user;
    });
    await systemDb(async (db) => {
      const scoped = await db.query<{ allowed: boolean }>(`select user_has_permission($1,$2,'ledger.prepare') allowed`, [organizationId, user.rows[0]!.id]);
      expect(scoped.rows[0]!.allowed).toBe(false);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'accounting','organization',$1)`, [organizationId, user.rows[0]!.id]);
      const organizationScoped = await db.query<{ allowed: boolean }>(`select user_has_permission($1,$2,'ledger.prepare') allowed`, [organizationId, user.rows[0]!.id]);
      expect(organizationScoped.rows[0]!.allowed).toBe(true);
      const expectRoleInsertRejected = async (sql: string, params: unknown[], pattern: RegExp, label: string) => {
        await db.query(`savepoint role_negative_${label}`);
        try {
          await expect(db.query(sql, params)).rejects.toThrow(pattern);
        } finally {
          await db.query(`rollback to savepoint role_negative_${label}`);
        }
      };
      await expectRoleInsertRejected(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','contractor',null)`, [organizationId, user.rows[0]!.id], /scope_consistency/, 'null_scope');
      await expectRoleInsertRejected(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','contractor',$3)`, [organizationId, user.rows[0]!.id, randomUUID()], /contractor in the same organization/, 'missing_contractor');
      await expectRoleInsertRejected(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','equipment',$3)`, [organizationId, user.rows[0]!.id, randomUUID()], /equipment in the same organization/, 'missing_equipment');
      const validTargets = await db.query<{ equipment_id: string; legal_entity_id: string }>(`select (select id from equipment_units where organization_id=$1 limit 1) equipment_id,(select id from legal_entities where organization_id=$1 limit 1) legal_entity_id`, [organizationId]);
      if (validTargets.rows[0]?.equipment_id) {
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','equipment',$3) on conflict do nothing`, [organizationId, user.rows[0]!.id, validTargets.rows[0]!.equipment_id]);
      }
      if (validTargets.rows[0]?.legal_entity_id) {
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','legal_entity',$3) on conflict do nothing`, [organizationId, user.rows[0]!.id, validTargets.rows[0]!.legal_entity_id]);
      }
    });
  });

  it('prevents the same user from preparing and approving a posting batch', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    // Defense-in-depth probe: the ratified enumeration (AP-W2 D2 — ledger.prepare/post accounting,
    // ledger.approve financial_controller) makes the permission layer fire first for any single-role
    // user. To measure the inner separation-of-duties trigger itself, arrange past the outer layer
    // with a dual-role user (accounting + financial controller) — a grantable production texture the
    // database must still refuse to self-prepare/approve even when both permissions resolve.
    const userId = await migrationFixtureDb(async (db) => {
      const actors = await financialActors(db, organizationId, `sod-${tag}`);
      await db.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'financial_controller') on conflict do nothing`, [organizationId, actors.preparer]);
      return actors.preparer;
    });
    await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      await expect(db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,status,prepared_by,approved_by) values($1,$2,'test','approved',$3,$3)`,
        [organizationId, entity.rows[0]!.id, userId]
      )).rejects.toThrow(/separation of duties/);
    });
  });



  it('requires contractor invitations to carry valid contractor ownership scope', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    await systemDb(async (db) => {
      await expect(db.query(
        `insert into auth_invitations(organization_id,email,role_code,token_hash,expires_at) values($1,$2,'contractor',$3,now() + interval '1 hour')`,
        [organizationId, `contractor-${tag}@example.invalid`, hash64(tag)]
      )).rejects.toThrow(/contractor ownership scope/);
    });
    await expect(systemDb(async (db) => {
      await db.query(
        `insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,expires_at) values($1,$2,'contractor',$3,$4,now() + interval '1 hour')`,
        [organizationId, `contractor-${tag}@example.invalid`, contractorId, hash64(tag)]
      );
    })).resolves.toBeUndefined();
  });



  it('prevents double posting of the same posting batch', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, tag);
    await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and status='open' limit 1`, [organizationId]);
      const accounts = await db.query<{ id: string; name: string }>(`select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and name in ('Cash','Contractor compensation expense')`, [organizationId]);
      const cash = accounts.rows.find((row) => row.name === 'Cash')!.id;
      const expense = accounts.rows.find((row) => row.name === 'Contractor compensation expense')!.id;
      const batchId = await approvedPostingBatch(db, organizationId, entity.rows[0]!.id, `double-${tag}`, actors);
      const lines = JSON.stringify([
        { ledger_account_id: expense, debit_cents: 1000 },
        { ledger_account_id: cash, credit_cents: 1000 }
      ]);
      await db.query(`select post_journal_entry($1,$2,$3,$4,current_date,'first',$5::jsonb,$6)`, [organizationId, entity.rows[0]!.id, batchId, period.rows[0]!.id, lines, actors.poster]);
      await expect(db.query(`select post_journal_entry($1,$2,$3,$4,current_date,'second',$5::jsonb,$6)`, [organizationId, entity.rows[0]!.id, batchId, period.rows[0]!.id, lines, actors.poster])).rejects.toThrow(/approved posting batch|posted again/);
    });
  });



  it('blocks production contractor activation and escrow movement without evidence-backed launch gates', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    await expect(systemDb(async (db) => {
      await db.query(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',false)`, [organizationId, `Production Block ${tag}`]);
    })).rejects.toThrow(/production contractor activation blocked/);

    const accountId = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Escrow Gate ${tag}`]);
      const account = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',false) returning id`, [organizationId, contractor.rows[0]!.id]);
      return account.rows[0]!.id;
    });
    await expect(systemDb(async (db) => {
      await db.query(`insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,synthetic) values($1,$2,current_date,1,'contribution',10000,10000,0,false)`, [organizationId, accountId]);
    })).rejects.toThrow(/escrow contribution blocked/);
  });



  it('does not unlock settlement posting from only one required approval domain', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const userId = await firstUser();
    const tag = suffix();
    await systemDb(async (db) => {
      const gate = await db.query<{ id: string }>(`select id from launch_gates where organization_id=$1 and code='settlement_posting'`, [organizationId]);
      await db.query(`insert into launch_gate_approvals(organization_id,launch_gate_id,approver_user_id,approver_role,status,artifact_hash) values($1,$2,$3,'financial','approved',$4)`, [organizationId, gate.rows[0]!.id, userId, hash64(tag)]);
      await expect(db.query(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic)
         values($1,$2,date '2026-12-01',date '2026-12-07','posted',$3,false)`,
        [organizationId, contractorId, `single-domain-${tag}`]
      )).rejects.toThrow(/blocked by launch gate/);
    });
  });



  it('requires a posted linked reversal before a posted journal can be marked reversed', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, tag);
    await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and status='open' limit 1`, [organizationId]);
      const accounts = await db.query<{ id: string; name: string }>(`select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and name in ('Cash','Contractor compensation expense')`, [organizationId]);
      const cash = accounts.rows.find((row) => row.name === 'Cash')!.id;
      const expense = accounts.rows.find((row) => row.name === 'Contractor compensation expense')!.id;
      const originalBatchId = await approvedPostingBatch(db, organizationId, entity.rows[0]!.id, `reversal-original-${tag}`, actors);
      const originalLines = JSON.stringify([{ ledger_account_id: expense, debit_cents: 1000 },{ ledger_account_id: cash, credit_cents: 1000 }]);
      const original = await db.query<{ id: string }>(`select post_journal_entry($1,$2,$3,$4,current_date,'original',$5::jsonb,$6) id`, [organizationId, entity.rows[0]!.id, originalBatchId, period.rows[0]!.id, originalLines, actors.poster]);
      await expect(db.query(`update journal_entries set status='reversed' where id=$1`, [original.rows[0]!.id])).rejects.toThrow(/linked reversal/);
    });
  });



  it('posts a linked reversal and then permits marking the original journal reversed', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, tag);
    await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and status='open' limit 1`, [organizationId]);
      const accounts = await db.query<{ id: string; name: string }>(`select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and name in ('Cash','Contractor compensation expense')`, [organizationId]);
      const cash = accounts.rows.find((row) => row.name === 'Cash')!.id;
      const expense = accounts.rows.find((row) => row.name === 'Contractor compensation expense')!.id;
      const originalBatchId = await approvedPostingBatch(db, organizationId, entity.rows[0]!.id, `positive-original-${tag}`, actors);
      const originalLines = JSON.stringify([{ ledger_account_id: expense, debit_cents: 1000 },{ ledger_account_id: cash, credit_cents: 1000 }]);
      const original = await db.query<{ id: string }>(`select post_journal_entry($1,$2,$3,$4,current_date,'original',$5::jsonb,$6) id`, [organizationId, entity.rows[0]!.id, originalBatchId, period.rows[0]!.id, originalLines, actors.poster]);
      const reversalBatchId = await approvedPostingBatch(db, organizationId, entity.rows[0]!.id, `positive-reversal-${tag}`, actors);
      const reversalLines = JSON.stringify([{ ledger_account_id: cash, debit_cents: 1000 },{ ledger_account_id: expense, credit_cents: 1000 }]);
      await db.query(`select post_journal_entry($1,$2,$3,$4,current_date,'reversal',$5::jsonb,$6,$7)`, [organizationId, entity.rows[0]!.id, reversalBatchId, period.rows[0]!.id, reversalLines, actors.poster, original.rows[0]!.id]);
      await db.query(`update journal_entries set status='reversed' where id=$1`, [original.rows[0]!.id]);
      const status = await db.query<{ status: string }>(`select status from journal_entries where id=$1`, [original.rows[0]!.id]);
      expect(status.rows[0]!.status).toBe('reversed');
    });
  });



  it('blocks posting into a closed accounting period', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, tag);
    const setup = await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const dayOffset = parseInt(tag.slice(0, 6), 16) % 1000;
      const periodId = await closedAccountingPeriodFixture(db, { organizationId, legalEntityId: entity.rows[0]!.id, closedBy: userId, dayOffset });
      return { entityId: entity.rows[0]!.id, periodId, dayOffset };
    });
    await expect(systemDb(async (db) => {
      const accounts = await db.query<{ id: string; name: string }>(`select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and name in ('Cash','Contractor compensation expense')`, [organizationId]);
      const cash = accounts.rows.find((row) => row.name === 'Cash')!.id;
      const expense = accounts.rows.find((row) => row.name === 'Contractor compensation expense')!.id;
      const batchId = await approvedPostingBatch(db, organizationId, setup.entityId, `closed-${tag}`, actors);
      const lines = JSON.stringify([{ ledger_account_id: expense, debit_cents: 1000 },{ ledger_account_id: cash, credit_cents: 1000 }]);
      const entryDate = new Date(Date.UTC(1900, 0, 16 + setup.dayOffset)).toISOString().slice(0, 10);
      await db.query(`select post_journal_entry($1,$2,$3,$4,$7::date,'closed period',$5::jsonb,$6)`, [organizationId, setup.entityId, batchId, setup.periodId, lines, actors.poster, entryDate]);
    })).rejects.toThrow(/closed accounting period/);
  });

  it('rejects a closed-period fixture collision with an open seeded period', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    await systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const seededPeriod = await db.query<{ status: string }>(
        `select status from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start=date '2026-01-01' and period_end=date '2026-01-31'`,
        [organizationId, entity.rows[0]!.id]
      );
      expect(seededPeriod.rows[0]?.status).toBe('open');
      await expect(closedAccountingPeriodFixture(db, {
        organizationId,
        legalEntityId: entity.rows[0]!.id,
        closedBy: userId,
        dayOffset: 365,
        baseDate: '2025-01-01'
      })).rejects.toThrow(/collision reused a non-closed period/);
    });
  });



  it('enforces database replay protection for identical integration files', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fileHash = 'a'.repeat(64);
    await systemDb(async (db) => {
      await db.query(`insert into integration_import_batches(organization_id,provider,environment,source_type,batch_reference,file_sha256) values($1,'datatruck','test','csv',$2,$3)`, [organizationId, `file-a-${tag}`, fileHash]);
      await expect(db.query(`insert into integration_import_batches(organization_id,provider,environment,source_type,batch_reference,file_sha256) values($1,'datatruck','test','csv',$2,$3)`, [organizationId, `file-b-${tag}`, fileHash])).rejects.toThrow(/duplicate key|unique/);
    });
  });



  it('requires approved batches and a distinct posting identity', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const setup = await migrationFixtureDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and status='open' limit 1`, [organizationId]);
      const actors = await financialActors(db, organizationId, tag);
      // Defense-in-depth arrangement (AP-W2 D2 texture): the approver role canonically lacks
      // ledger.post, so the permission layer would fire before the posting-identity layer this test
      // measures. Dual-roleing the approver past the outer layer keeps the approver-cannot-post
      // trigger itself under measurement.
      await db.query(`insert into user_roles(organization_id,user_id,role_code) values($1,$2,'accounting') on conflict do nothing`, [organizationId, actors.approver]);
      const draft = await db.query<{ id: string }>(`insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by) values($1,$2,'test',$3,'prepared',$4) returning id`, [organizationId, entity.rows[0]!.id, `draft-control-${tag}`, actors.preparer]);
      const approvedId = await approvedPostingBatch(db, organizationId, entity.rows[0]!.id, `approved-control-${tag}`, actors);
      return { entityId: entity.rows[0]!.id, periodId: period.rows[0]!.id, actors, draftId: draft.rows[0]!.id, approvedId };
    });
    const lines = await systemDb(async (db) => {
      const accounts = await db.query<{ id: string; name: string }>(`select id,name from ledger_accounts where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and name in ('Cash','Contractor compensation expense')`, [organizationId]);
      return JSON.stringify([{ ledger_account_id: accounts.rows.find((row) => row.name === 'Contractor compensation expense')!.id, debit_cents: 1000 },{ ledger_account_id: accounts.rows.find((row) => row.name === 'Cash')!.id, credit_cents: 1000 }]);
    });
    await expect(systemDb(async (db) => db.query(`select post_journal_entry($1,$2,$3,$4,current_date,'draft blocked',$5::jsonb,$6)`, [organizationId, setup.entityId, setup.draftId, setup.periodId, lines, setup.actors.poster]))).rejects.toThrow(/only an approved posting batch/);
    await expect(systemDb(async (db) => db.query(`select post_journal_entry($1,$2,$3,$4,current_date,'preparer blocked',$5::jsonb,$6)`, [organizationId, setup.entityId, setup.approvedId, setup.periodId, lines, setup.actors.preparer]))).rejects.toThrow(/preparer cannot post/);
    await expect(systemDb(async (db) => db.query(`select post_journal_entry($1,$2,$3,$4,current_date,'approver blocked',$5::jsonb,$6)`, [organizationId, setup.entityId, setup.approvedId, setup.periodId, lines, setup.actors.approver]))).rejects.toThrow(/approver cannot post/);
    await expect(systemDb(async (db) => db.query(`select post_journal_entry($1,$2,$3,$4,current_date,'poster allowed',$5::jsonb,$6)`, [organizationId, setup.entityId, setup.approvedId, setup.periodId, lines, setup.actors.poster]))).resolves.toBeDefined();
  });



  it('blocks a directly inserted posted journal entry with no balanced lines', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, `direct-${tag}`);
    await expect(systemDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=(select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1) and status='open' limit 1`, [organizationId]);
      const batch = await db.query<{ id: string }>(`insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,prepared_by) values($1,$2,'test',$3,$4) returning id`, [organizationId, entity.rows[0]!.id, `direct-unbalanced-${tag}`, actors.preparer]);
      await db.query(`insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,posted_by,posted_at) values($1,$2,$3,$4,current_date,'posted','direct unbalanced',$5,now())`, [organizationId, entity.rows[0]!.id, batch.rows[0]!.id, period.rows[0]!.id, actors.poster]);
    })).rejects.toThrow(/must balance/);
  });



  it('denies contractor actors internal integration and configuration records through RLS', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const visible = await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => {
      const configs = await db.query<{ count: string }>('select count(*)::text count from business_config_versions');
      const integrations = await db.query<{ count: string }>('select count(*)::text count from integration_connections');
      const audit = await db.query<{ count: string }>('select count(*)::text count from audit_events');
      const mappings = await db.query<{ count: string }>('select count(*)::text count from integration_entity_mappings');
      return { configs: configs.rows[0]!.count, integrations: integrations.rows[0]!.count, audit: audit.rows[0]!.count, mappings: mappings.rows[0]!.count };
    });
    expect(visible).toEqual({ configs: '0', integrations: '0', audit: '0', mappings: '0' });
    // F01 narrowed contractor document_scan_events to no_access: there is no byte-located
    // portal scan-event read, so least-privilege denial is now the regression assertion
    // rather than assuming a wide grant and relying only on RLS to project zero rows.
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) =>
      db.query('select count(*)::text count from document_scan_events')
    )).rejects.toThrow(/permission denied for table document_scan_events/);
  });

  it('limits contractor equipment and settlement visibility to owned records through RLS', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const ids = await systemDb(async (db) => {
      const a = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `RLS Owner A ${tag}`]);
      const b = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `RLS Owner B ${tag}`]);
      const equipmentA = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,synthetic) values($1,'tractor',$2,2022,true) returning id`, [organizationId, `RLS-A-${tag}`]);
      const equipmentB = await db.query<{ id: string }>(`insert into equipment_units(organization_id,unit_type,unit_number,model_year,synthetic) values($1,'tractor',$2,2022,true) returning id`, [organizationId, `RLS-B-${tag}`]);
      await db.query(`insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status) values($1,$2,$3,'active'),($1,$4,$5,'active')`, [organizationId, equipmentA.rows[0]!.id, a.rows[0]!.id, equipmentB.rows[0]!.id, b.rows[0]!.id]);
      await db.query(`insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference) values($1,$2,date '2026-12-01',date '2026-12-07','draft',$4),($1,$3,date '2026-12-01',date '2026-12-07','draft',$5)`, [organizationId, a.rows[0]!.id, b.rows[0]!.id, `a-${tag}`, `b-${tag}`]);
      return { a: a.rows[0]!.id, b: b.rows[0]!.id, equipmentA: equipmentA.rows[0]!.id, equipmentB: equipmentB.rows[0]!.id };
    });
    const visible = await withDbContext({ actorType: 'contractor', organizationId, contractorId: ids.a }, async (db) => {
      const equipment = await db.query<{ id: string }>('select id from equipment_units where id = any($1::uuid[]) order by id', [[ids.equipmentA, ids.equipmentB]]);
      const settlements = await db.query<{ contractor_id: string }>('select contractor_id from settlement_statements where contractor_id = any($1::uuid[]) order by contractor_id', [[ids.a, ids.b]]);
      return { equipment: equipment.rows.map((row) => row.id), settlements: settlements.rows.map((row) => row.contractor_id) };
    });
    expect(visible.equipment).toEqual([ids.equipmentA]);
    expect(visible.settlements).toEqual([ids.a]);
  });



  it('blocks journal allocation to another legal entity ledger account', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const actors = await financialActorFixture(organizationId, tag);
    await systemDb(async (db) => {
      const entities = await db.query<{ id: string; legal_name: string }>('select id,legal_name from legal_entities where organization_id=$1 order by legal_name', [organizationId]);
      const truck = entities.rows.find((row) => row.legal_name === 'Truck Provider LLC')!;
      const equipment = entities.rows.find((row) => row.legal_name === 'Equipment Group LLC')!;
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and status='open' limit 1`, [organizationId, truck.id]);
      const truckCash = await db.query<{ id: string }>(`select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code='1000' limit 1`, [organizationId, truck.id]);
      const chart = await db.query<{ id: string }>(
        `insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
         values($1,$2,$3,$4,'expense','debit') on conflict do nothing returning id`,
        [organizationId, equipment.id, `EQ-${tag}`.slice(0, 30), `Equipment mismatch ${tag}`.slice(0, 120)]
      );
      const chartId = chart.rows[0]?.id ?? (await db.query<{ id: string }>('select id from chart_of_accounts where organization_id=$1 and legal_entity_id=$2 and code=$3', [organizationId, equipment.id, `EQ-${tag}`.slice(0, 30)])).rows[0]!.id;
      const equipmentAccount = await db.query<{ id: string }>(
        `insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name) values($1,$2,$3,$4) on conflict do nothing returning id`,
        [organizationId, chartId, equipment.id, `Equipment mismatch ${tag}`.slice(0, 120)]
      );
      const equipmentAccountId = equipmentAccount.rows[0]?.id ?? (await db.query<{ id: string }>('select id from ledger_accounts where organization_id=$1 and chart_account_id=$2 and legal_entity_id=$3 limit 1', [organizationId, chartId, equipment.id])).rows[0]!.id;
      const batch = await approvedPostingBatch(db, organizationId, truck.id, `entity-${tag}`, actors);
      await expect(db.query(
        `select post_journal_entry($1,$2,$3,$4,current_date,$5,$6::jsonb,$7)`,
        [
          organizationId,
          truck.id,
          batch,
          period.rows[0]!.id,
          `legal entity mismatch ${tag}`,
          JSON.stringify([
            { ledger_account_id: truckCash.rows[0]!.id, debit_cents: 100, credit_cents: 0 },
            { ledger_account_id: equipmentAccountId, debit_cents: 0, credit_cents: 100 }
          ]),
          actors.poster
        ]
      )).rejects.toThrow(/legal entity/);
    });
  });



  it('requires explicit ledger permissions for batch preparation approval and posting', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const setup = await migrationFixtureDb(async (db) => {
      const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
      const users = await financialActors(db, organizationId, tag);
      const unprivileged = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`unprivileged-${tag}@example.invalid`, `Unprivileged ${tag}`]);
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, unprivileged.rows[0]!.id]);
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and status='open' limit 1`, [organizationId, entity.rows[0]!.id]);
      const accounts = await db.query<{ id: string }>(`select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code in ('1000','4000') order by ca.code limit 2`, [organizationId, entity.rows[0]!.id]);
      return {
        entityId: entity.rows[0]!.id,
        users,
        unprivilegedId: unprivileged.rows[0]!.id,
        periodId: period.rows[0]!.id,
        lines: JSON.stringify([
          { ledger_account_id: accounts.rows[0]!.id, debit_cents: 100, credit_cents: 0 },
          { ledger_account_id: accounts.rows[1]!.id, debit_cents: 0, credit_cents: 100 }
        ])
      };
    });
    await expect(systemDb(async (db) => {
      await db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by) values($1,$2,'test',$3,'prepared',$4)`,
        [organizationId, setup.entityId, `unauthorized-prepare-${tag}`, setup.unprivilegedId]
      );
    })).rejects.toThrow(/ledger\.prepare/);
    await expect(systemDb(async (db) => {
      const batch = await approvedPostingBatch(db, organizationId, setup.entityId, `permission-${tag}`, setup.users);
      await db.query(
        `select post_journal_entry($1,$2,$3,$4,current_date,$5,$6::jsonb,$7)`,
        [organizationId, setup.entityId, batch, setup.periodId, `unauthorized poster ${tag}`, setup.lines, setup.unprivilegedId]
      );
    })).rejects.toThrow(/ledger\.post/);
  });



  it('keeps privileged role assignment permission away from system administrator', async () => {
    // Oracle re-pinned per adjudication-ap-enumeration-ratification-2026-12-27 (adopted rule 5):
    // users.assign_privileged is executive_management-ONLY — neither company_owner nor
    // system_administrator may hold it, and the canonical holder set is exactly one role.
    const rows = await migrationFixtureDb(async (db) => db.query<{ role_code: string; count: string }>(
      `select role_code,count(*)::text count from role_permissions where permission_code='users.assign_privileged' group by role_code order by role_code`
    ));
    expect(rows.rows).toEqual([{ role_code: 'executive_management', count: '1' }]);
  });



  it('preserves precise management-selected eligibility and rounding rules in the active configuration', async () => {
    const row = await systemDb(async (db) => db.query<{ version: string; terms: Record<string, any> }>(
      `select version,terms from business_config_versions where version='1.0.4-supplemental-modeling-input-2026-12-10' order by created_at desc limit 1`
    ));
    const terms = row.rows[0]!.terms as any;
    expect(row.rows[0]!.version).toBe('1.0.4-supplemental-modeling-input-2026-12-10');
    expect(terms.management_decisions_subject_to_counsel.newer_model_trailer_rule.qualification_formula).toBe('trailer_model_year >= reference_model_year - 3 and trailer_model_year <= reference_model_year + 1');
    expect(terms.management_decisions_subject_to_counsel.newer_model_trailer_rule.reference_date).toBe('contract_effective_date');
    expect(terms.management_decisions_subject_to_counsel.newer_model_trailer_rule.non_retroactive_calendar_change).toBe(true);
    expect(terms.additional_terms.financial_rounding_rules_subject_to_accounting_approval.authoritative_posted_amounts).toBe('integer cents');
    expect(terms.additional_terms.supplemental_programs_modeling_only.ifta.proposed_administration_charge_monthly_cents).toBe(4000);
    expect(terms.additional_terms.supplemental_programs_modeling_only.physical_damage_insurance.proposed_markup_percent).toBe('15');
    expect(terms.additional_terms.supplemental_programs_modeling_only.indiana_relocation.address_change_alone_does_not_establish_eligibility_or_governing_law).toBe(true);
    expect(terms.contract_package_version_reference).toBe('1.0.0-final-form-pending-counsel-2026-12-09');
    expect(terms.feature_gates.contract_execution_enabled).toBe(false);
  });



  it('assigning a non-contractor role forces MFA requirement and re-verification', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const user = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`mfa-role-${tag}@example.invalid`, `MFA Role ${tag}`]);
      const userId = user.rows[0]!.id;
      await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2)', [organizationId, userId]);
      await db.query(`insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at) values($1,$2,true,now()+interval '1 hour')`, [userId, hash64(`session-${tag}`)]);
      return user;
    });
    const result = await migrationFixtureDb(async (db) => {
      const userId = user.rows[0]!.id;
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'accounting','organization',$1)`, [organizationId, userId]);
      const enforced = await db.query<{ mfa_required: boolean; active_verified_sessions: string }>(`select (select mfa_required from users where id=$1) mfa_required,(select count(*)::text from auth_sessions where user_id=$1 and mfa_verified=true and revoked_at is null) active_verified_sessions`, [userId]);
      return enforced.rows[0]!;
    });
    expect(result).toEqual({ mfa_required: true, active_verified_sessions: '0' });
  });


  it('enforces supplemental IFTA and insurance duplicate-charge controls', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const tag = suffix();
    const setup = await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Supplemental Controls ${tag}`]);
      const enrollment = await db.query<{ id: string }>(
        `insert into ifta_service_enrollments(organization_id,contractor_id,status,effective_date) values($1,$2,'approved_for_modeling',current_date) returning id`,
        [organizationId, contractor.rows[0]!.id]
      );
      return { testContractorId: contractor.rows[0]!.id, enrollmentId: enrollment.rows[0]!.id };
    });
    await expect(systemDb(async (db) => db.query(
      `insert into ifta_service_enrollments(organization_id,contractor_id,status,effective_date) values($1,$2,'approved_for_modeling',current_date)`,
      [organizationId, setup.testContractorId]
    ))).rejects.toThrow(/duplicate key/);
    await systemDb(async (db) => db.query(
      `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,period_year,period_quarter,administration_revenue_cents) values($1,$2,$3,'quarterly_return',2026,1,12000)`,
      [organizationId, setup.enrollmentId, setup.testContractorId]
    ));
    await expect(systemDb(async (db) => db.query(
      `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,period_year,period_quarter,administration_revenue_cents) values($1,$2,$3,'quarterly_return',2026,1,12000)`,
      [organizationId, setup.enrollmentId, setup.testContractorId]
    ))).rejects.toThrow(/duplicate key/);
    await systemDb(async (db) => db.query(
      `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,event_subtype,administration_revenue_cents) values($1,$2,$3,'annual_registration','',5000)`,
      [organizationId, setup.enrollmentId, setup.testContractorId]
    ));
    await expect(systemDb(async (db) => db.query(
      `insert into ifta_compliance_events(organization_id,ifta_service_enrollment_id,contractor_id,event_type,event_subtype,administration_revenue_cents) values($1,$2,$3,'annual_registration','',5000)`,
      [organizationId, setup.enrollmentId, setup.testContractorId]
    ))).rejects.toThrow(/duplicate key/);
    await systemDb(async (db) => db.query(
      `insert into supplemental_insurance_enrollments(organization_id,contractor_id,coverage_type,status,insured_value_cents,actual_monthly_premium_cents,contractor_monthly_charge_cents,markup_percent,compensation_model) values($1,$2,'tractor_physical_damage','approved_for_modeling',5000000,30000,34500,15,'premium_markup')`,
      [organizationId, setup.testContractorId]
    ));
    await expect(systemDb(async (db) => db.query(
      `insert into supplemental_insurance_enrollments(organization_id,contractor_id,coverage_type,status,insured_value_cents,actual_monthly_premium_cents,contractor_monthly_charge_cents,markup_percent,compensation_model) values($1,$2,'tractor_physical_damage','approved_for_modeling',5000000,30000,34500,15,'premium_markup')`,
      [organizationId, setup.testContractorId]
    ))).rejects.toThrow(/duplicate key/);
    const scopedCount = await withDbContext({ actorType: 'contractor', organizationId, contractorId: setup.testContractorId }, async (db) => db.query<{ count: string }>(`select count(*)::text count from supplemental_insurance_enrollments`));
    expect(scopedCount.rows[0]!.count).toBe('1');
    const crossContractorCount = await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => db.query<{ count: string }>(`select count(*)::text count from supplemental_insurance_enrollments where contractor_id=$1`, [setup.testContractorId]));
    expect(crossContractorCount.rows[0]!.count).toBe('0');
  });

});
