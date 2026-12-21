import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { recordPurchasePayment } from '@/lib/lifecycle/purchase-payments';

async function createCleanPaymentFixture() {
  const fixture = await migrationFixtureDb(async (db) => {
    const source = await db.query<{ schedule_id: string; contract_instance_id: string; organization_id: string; contractor_id: string; in_house_financing: boolean }>(
      `select ps.id schedule_id,ps.contract_instance_id,ps.organization_id,ci.contractor_id,ps.in_house_financing
         from purchase_schedules ps
         join contract_instances ci on ci.organization_id=ps.organization_id and ci.id=ps.contract_instance_id
        where exists (
          select 1 from purchase_schedule_installments installment
           where installment.organization_id=ps.organization_id and installment.purchase_schedule_id=ps.id
        )
        and (not ps.in_house_financing or exists (
          select 1 from legal_entities le
           where le.organization_id=ps.organization_id and le.legal_name='Equipment Group LLC'
        ))
        order by ps.in_house_financing desc,ps.created_at
        limit 1`
    );
    if (!source.rows[0]) throw new Error('seed purchase schedule fixture required');
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id)
       select organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id
         from contract_instances
        where organization_id=$1 and id=$2
       returning id`,
      [source.rows[0]!.organization_id, source.rows[0]!.contract_instance_id]
    );
    const schedule = await db.query<{ id: string; in_house_financing: boolean }>(
      `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,actual_payoff_at,lien_released_at,title_transfer_status,synthetic,original_purchase_schedule_id,contract_outcome_type,outcome_recorded_at,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing)
       select organization_id,$2,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,purchase_option_cents,prepayment_penalty_cents,status,initial_payment_cents,deferred_payment_weeks,financing_charge_cents,residual_obligation_cents,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,actual_payoff_at,lien_released_at,title_transfer_status,synthetic,original_purchase_schedule_id,contract_outcome_type,outcome_recorded_at,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing
         from purchase_schedules
        where organization_id=$1 and id=$3
       returning id,in_house_financing`,
      [source.rows[0]!.organization_id, contract.rows[0]!.id, source.rows[0]!.schedule_id]
    );
    await db.query(
      `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
       select organization_id,$2,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,'scheduled'
         from purchase_schedule_installments
        where organization_id=$1 and purchase_schedule_id=$3`,
      [source.rows[0]!.organization_id, schedule.rows[0]!.id, source.rows[0]!.schedule_id]
    );
    const user = await db.query<{ id: string }>(
      `select ur.user_id id
         from user_roles ur
         join role_permissions rp on rp.role_code=ur.role_code
         join organization_memberships om on om.organization_id=ur.organization_id and om.user_id=ur.user_id
         join users u on u.id=ur.user_id
        where ur.organization_id=$1 and ur.revoked_at is null and om.membership_status='active' and u.status='active'
          and rp.permission_code='ledger.approve'
        order by ur.user_id limit 1`,
      [source.rows[0]!.organization_id]
    );
    return {
      purchaseScheduleId: schedule.rows[0]!.id,
      organizationId: source.rows[0]!.organization_id,
      inHouseFinancing: schedule.rows[0]!.in_house_financing,
      actorUserId: user.rows[0]!.id
    };
  });
  return fixture;
}

describe('purchase payment idempotency', () => {
  it('returns exact concurrent retries without duplicating financial or accounting effects', async () => {
    const fixture = await createCleanPaymentFixture();
    const key = `purchase-payment-exact-${Date.now()}`;
    const input = {
      ...fixture,
      paymentDate: '2026-12-12',
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sessionTokenHash: null,
      sourceReference: `source-${key}`,
      idempotencyKey: key
    };
    const retries = await Promise.all([
      withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, input)),
      withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, input))
    ]);
    expect(retries.map((result) => result.status).sort()).toEqual(['created', 'duplicate']);
    const created = retries.find((result) => result.status === 'created');
    const duplicate = retries.find((result) => result.status === 'duplicate');
    expect(duplicate?.paymentId).toBe(created?.paymentId);
    const duplicateCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and idempotency_key=$3`,
      [fixture.organizationId, fixture.purchaseScheduleId, key]
    ));
    expect(Number(duplicateCount.rows[0]!.count)).toBe(1);
    const journalCount = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from posting_batches where organization_id=$1 and source_reference=$2`,
      [fixture.organizationId, `payment-${created?.paymentId}`]
    ));
    expect(Number(journalCount.rows[0]!.count)).toBe(fixture.inHouseFinancing ? 1 : 0);

    const conflict = await withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, amountCents: 2, principalCents: 2 }));
    expect(conflict.status).toBe('conflict');
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, idempotencyKey: `${key}-different` }))).rejects.toThrow(/duplicate key|already exists/);
    const afterConflicts = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and source_reference=$3`,
      [fixture.organizationId, fixture.purchaseScheduleId, input.sourceReference]
    ));
    expect(Number(afterConflicts.rows[0]!.count)).toBe(1);
  });

  it('rejects noncanonical dates and unsafe payment input before insert', async () => {
    const fixture = await createCleanPaymentFixture();
    const input = {
      ...fixture,
      paymentDate: '2026-12-12',
      amountCents: 1,
      principalCents: 1,
      interestCents: 0,
      feeCents: 0,
      sessionTokenHash: null,
      sourceReference: null,
      idempotencyKey: `purchase-payment-validation-${Date.now()}`
    };
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, paymentDate: '12/12/2026' }))).rejects.toThrow(/valid ISO/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, paymentDate: '2026-02-31' }))).rejects.toThrow(/valid ISO/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, amountCents: 2 }))).rejects.toThrow(/allocation must equal/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, amountCents: 0, principalCents: 0 }))).rejects.toThrow(/amount must be positive/);
    await expect(withDbContext({ actorType: 'system', organizationId: fixture.organizationId }, async (db) => recordPurchasePayment(db, { ...input, amountCents: Number.MAX_SAFE_INTEGER + 1, principalCents: Number.MAX_SAFE_INTEGER + 1 }))).rejects.toThrow(/safe integer/);
  });

  it('enforces canonical source references and preserves migration evidence', async () => {
    const fixture = await systemDb(async (db) => {
      const schedule = await db.query<{ id: string; organization_id: string }>(`select id,organization_id from purchase_schedules order by created_at limit 1`);
      return { purchaseScheduleId: schedule.rows[0]!.id, organizationId: schedule.rows[0]!.organization_id };
    });
    const key = `purchase-payment-direct-${Date.now()}`;
    const insertWithReference = (sourceReference: string) => systemDb(async (db) => db.query(
      `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,idempotency_key)
       values($1,$2,date '2026-12-12',1,1,0,0,$3,$4)`,
      [fixture.organizationId, fixture.purchaseScheduleId, sourceReference, key]
    ));
    await expect(insertWithReference(` leading-${key}`)).rejects.toThrow(/source_reference_format|violates check constraint/);
    await expect(insertWithReference(`trailing-${key} `)).rejects.toThrow(/source_reference_format|violates check constraint/);
    await expect(insertWithReference(`control\n${key}`)).rejects.toThrow(/source_reference_format|violates check constraint/);

    const evidence = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from financial_migration_evidence where migration_name='0139_purchase_payment_idempotency' and table_name='purchase_payment_events'`
    ));
    expect(Number(evidence.rows[0]!.count)).toBeGreaterThanOrEqual(2);
    let deletionDenied = false;
    try {
      const deleted = await systemDb(async (db) => db.query(`delete from financial_migration_evidence where migration_name='0139_purchase_payment_idempotency'`));
      deletionDenied = deleted.rowCount === 0;
    } catch (error) {
      deletionDenied = /append-only|update or delete|violates row-level security|permission denied for table financial_migration_evidence/.test((error as Error).message);
    }
    expect(deletionDenied).toBe(true);
    const preserved = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from financial_migration_evidence where migration_name='0139_purchase_payment_idempotency' and table_name='purchase_payment_events'`
    ));
    expect(preserved.rows[0]!.count).toBe(evidence.rows[0]!.count);
  });
});
