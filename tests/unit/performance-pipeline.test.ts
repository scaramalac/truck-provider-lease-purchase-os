import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { reseedPerformanceSettlementFixtures } from '@/scripts/performance-seed';
import { migrationFixtureDb, migrationOwnerDbClient } from '@/scripts/fixture-db';
import { firstOrganization, firstUser } from './helpers';

describe('synthetic performance fleet and calculation pipeline', () => {
  it('contains at least 30 synthetic contractor profiles, 30 driver profiles and 12 months of history', async () => {
    const organizationId = await firstOrganization();
    const counts = await systemDb(async (db) => db.query<{
      contractors: string; drivers: string; months: string; observations: string; snapshots: string; metric_results: string; equipment_assignments: string; settlement_rows: string; settlement_lines: string; compensation_lines: string; zero_line_statements: string; freight_control_mismatches: string; compensation_line_link_mismatches: string; settlement_line_math_mismatches: string; unjournaled_settlement_rows: string;
    }>(
      `select
        (select count(*)::text from contractors where organization_id=$1 and legal_name like 'Synthetic Performance Contractor %') contractors,
        (select count(*)::text from performance_drivers where organization_id=$1 and display_name like 'Synthetic Performance Driver %') drivers,
        (select count(distinct period_end)::text from performance_score_snapshots where organization_id=$1) months,
        (select count(*)::text from performance_metric_observations where organization_id=$1) observations,
        (select count(*)::text from performance_score_snapshots where organization_id=$1) snapshots,
        (select count(*)::text from performance_metric_results where organization_id=$1) metric_results,
        (select count(*)::text from equipment_assignments ea join contractors c on c.id=ea.contractor_id and c.organization_id=ea.organization_id where ea.organization_id=$1 and c.legal_name like 'Synthetic Performance Contractor %' and ea.status='active') equipment_assignments,
        (select count(*)::text from settlement_statements where organization_id=$1 and source_type='synthetic_performance_fixture' and status='posted') settlement_rows,
        (select count(*)::text from settlement_lines sl join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted') settlement_lines,
        (select count(*)::text from settlement_lines sl join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted' and sl.line_type='contractor_compensation') compensation_lines,
        (select count(*)::text from settlement_statements ss where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted' and not exists(select 1 from settlement_lines sl where sl.organization_id=ss.organization_id and sl.settlement_statement_id=ss.id)) zero_line_statements,
        (select count(*)::text from settlement_statements ss where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted' and (
          ss.source_linehaul_control_cents is distinct from coalesce((select sum(f.linehaul_cents) from freight_transactions f where f.organization_id=ss.organization_id and f.settlement_statement_id=ss.id),0)
          or ss.source_accessorial_control_cents is distinct from coalesce((select sum(f.accessorial_cents) from freight_transactions f where f.organization_id=ss.organization_id and f.settlement_statement_id=ss.id),0)
        )) freight_control_mismatches,
        (select count(*)::text from settlement_lines sl join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id left join freight_transactions f on f.organization_id=sl.organization_id and f.id=sl.freight_transaction_id where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted' and sl.line_type='contractor_compensation' and (sl.freight_transaction_id is null or f.settlement_statement_id is distinct from ss.id)) compensation_line_link_mismatches,
        (select count(*)::text from settlement_statements ss join lateral (
          select coalesce(sum(sl.amount_cents) filter (where sl.line_type='linehaul_revenue'),0) linehaul,
                 coalesce(sum(sl.amount_cents) filter (where sl.line_type='accessorial_pass_through'),0) accessorial,
                 coalesce(sum(sl.amount_cents) filter (where sl.line_type='contractor_compensation'),0) compensation,
                 coalesce(sum(sl.amount_cents) filter (where sl.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','legacy_security_escrow_contribution','protected_floor_recoupment','adjustment_debit')),0) deduction_signed
            from settlement_lines sl
           where sl.organization_id=ss.organization_id and sl.settlement_statement_id=ss.id
        ) line_totals on true
         where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted'
           and (line_totals.linehaul<>ss.gross_linehaul_cents or line_totals.accessorial<>ss.accessorial_pass_through_cents or line_totals.compensation<>ss.contractor_compensation_cents or line_totals.deduction_signed<>-ss.total_deductions_cents)) settlement_line_math_mismatches,
        (select count(*)::text from settlement_statements where organization_id=$1 and source_type='synthetic_performance_fixture' and status='posted' and journal_entry_id is null) unjournaled_settlement_rows`,
      [organizationId]
    ));
    const row = counts.rows[0]!;
    expect(Number(row.contractors)).toBeGreaterThanOrEqual(30);
    expect(Number(row.drivers)).toBeGreaterThanOrEqual(30);
    expect(Number(row.months)).toBeGreaterThanOrEqual(12);
    expect(Number(row.observations)).toBeGreaterThan(10000);
    expect(Number(row.snapshots)).toBeGreaterThanOrEqual(700);
    expect(Number(row.metric_results)).toBeGreaterThan(10000);
    expect(Number(row.equipment_assignments)).toBe(60);
    expect(Number(row.settlement_rows)).toBe(338);
    expect(Number(row.settlement_lines)).toBeGreaterThanOrEqual(Number(row.settlement_rows) * 3);
    expect(Number(row.compensation_lines)).toBeGreaterThan(Number(row.settlement_rows));
    expect(Number(row.zero_line_statements)).toBe(0);
    expect(Number(row.freight_control_mismatches)).toBe(0);
    expect(Number(row.compensation_line_link_mismatches)).toBe(0);
    expect(Number(row.settlement_line_math_mismatches)).toBe(0);
    expect(Number(row.unjournaled_settlement_rows)).toBe(0);
  });


  it('creates open synthetic accounting periods needed by extended-scale fixture settlements without committing them', async () => {
    const organizationId = await firstOrganization();
    const ownerId = await firstUser();
    await migrationOwnerDbClient(async (client) => {
      try {
        await client.query('begin');
        const contractor = await client.query<{ id: string }>(
          `select id from contractors where organization_id=$1 and legal_name like 'Synthetic Performance Contractor %' order by legal_name limit 1`,
          [organizationId]
        );
        const contractorId = contractor.rows[0]?.id;
        if (!contractorId) throw new Error('synthetic performance contractor fixture missing');
        await client.query('select set_config($1,$2,true)', ['app.organization_id', organizationId]);
        await client.query('select set_config($1,$2,true)', ['app.contractor_id', '']);
        await client.query('select set_config($1,$2,true)', ['app.user_id', ownerId]);
        await reseedPerformanceSettlementFixtures(client, organizationId, ownerId, [{
          contractorId,
          // 2040 window: outside the dynamic seed horizon (seeding date + 12 months), so the
          // fixture machinery remains the sole creator of the covering period — non-vacuous.
          periodStart: '2040-01-01',
          periodEnd: '2040-01-31',
          grossLinehaulCents: 100000,
          accessorialPassThroughCents: 0,
          contractorCompensationCents: 80000,
          totalDeductionsCents: 10000,
          netSettlementCents: 70000,
          protectedFloorApplies: true,
          protectedFloorCents: 10000,
          cashBeforeRecoupmentCents: 70000,
          protectedFloorRecoupmentCapCents: 15000,
          protectedFloorWaterfallProof: [{ lineType: 'authorized_deduction', waterfallTier: 'chargebacks_and_other_debits', originalAmountCents: 10000, collectedAmountCents: 10000, deferredAmountCents: 0, skippedAmountCents: 0, floorTreatment: 'deferrable_carrier_controlled' }],
          sourceReference: 'SYN-P10-SETTLEMENT-SCALE-PERIOD-VALIDATION'
        }]);
        const period = await client.query<{ count: string }>(
          `select count(*)::text count from accounting_periods where organization_id=$1 and period_start=date '2040-01-01' and period_end=date '2040-01-31' and status='open'`,
          [organizationId]
        );
        expect(period.rows[0]?.count).toBe('1');
      } finally {
        try {
          await client.query('select set_config($1,$2,true)', ['app.organization_id', '']);
          await client.query('select set_config($1,$2,true)', ['app.contractor_id', '']);
          await client.query('select set_config($1,$2,true)', ['app.user_id', '']);
        } finally {
          await client.query('rollback').catch(() => undefined);
        }
      }
    });
  });

  it('preserves reversal lineage through repeated fixture settlement reseeding', async () => {
    const organizationId = await firstOrganization();
    const ownerId = await firstUser();
    const actors = await migrationFixtureDb(async (db) => db.query<{ email: string; id: string }>(`select email,id from users where email in ('synthetic.controller@example.invalid','synthetic.accounting@example.invalid','synthetic.accounting.preparer@example.invalid')`, []));
    await migrationOwnerDbClient(async (client) => {
      try {
        await client.query('begin');
        await client.query('select set_config($1,$2,true)', ['app.organization_id', organizationId]);
        await client.query('select set_config($1,$2,true)', ['app.contractor_id', '']);
        await client.query('select set_config($1,$2,true)', ['app.user_id', ownerId]);

        const targetResult = await client.query<{
          id: string; contractor_id: string; period_start: string; period_end: string; gross_linehaul_cents: string; accessorial_pass_through_cents: string; contractor_compensation_cents: string; total_deductions_cents: string; net_settlement_cents: string; protected_floor_applied: boolean; protected_floor_cents: string; cash_before_recoupment_cents: string; protected_floor_recoupment_cap_cents: string; protected_floor_waterfall_proof: unknown[]; source_reference: string; journal_entry_id: string; legal_entity_id: string; accounting_period_id: string;
        }>(
          `select ss.id,ss.contractor_id,ss.period_start::text,ss.period_end::text,ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text,ss.protected_floor_applied,ss.protected_floor_cents::text,ss.cash_before_recoupment_cents::text,ss.protected_floor_recoupment_cap_cents::text,ss.protected_floor_waterfall_proof,ss.source_reference,ss.journal_entry_id,je.legal_entity_id,je.accounting_period_id
             from settlement_statements ss join journal_entries je on je.id=ss.journal_entry_id and je.organization_id=ss.organization_id
            where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted' and ss.journal_entry_id is not null and je.status='posted'
            order by ss.period_end,ss.source_reference limit 1`,
          [organizationId]
        );
        const target = targetResult.rows[0];
        if (!target) throw new Error('posted journaled performance fixture settlement missing');
        const controllerId = actors.rows.find((row) => row.email === 'synthetic.controller@example.invalid')?.id;
        const posterId = actors.rows.find((row) => row.email === 'synthetic.accounting@example.invalid')?.id;
        const preparerId = actors.rows.find((row) => row.email === 'synthetic.accounting.preparer@example.invalid')?.id;
        if (!controllerId || !posterId || !preparerId) throw new Error('synthetic reversal actors missing');
        const batch = await client.query<{ id: string }>(
          `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
           values($1,$2,'settlement_reversal',$3,'approved',$4,$5,true) returning id`,
          [organizationId, target.legal_entity_id, `test-reversal-${target.id}`, preparerId, controllerId]
        );
        const sourceLines = await client.query<{ ledger_account_id: string; contractor_id: string | null; debit_cents: string; credit_cents: string; memo: string | null }>(
          `select ledger_account_id,contractor_id,debit_cents::text,credit_cents::text,memo from journal_lines where journal_entry_id=$1 and organization_id=$2`,
          [target.journal_entry_id, organizationId]
        );
        const reversalLines = sourceLines.rows.map((line) => ({
          ledger_account_id: line.ledger_account_id,
          contractor_id: line.contractor_id,
          debit_cents: Number(line.credit_cents),
          credit_cents: Number(line.debit_cents),
          memo: `Test reversal: ${line.memo ?? 'settlement line'}`
        }));
        await client.query(
          `select post_journal_entry($1,$2,$3,$4,$5::date,$6,$7::jsonb,$8,$9)`,
          [organizationId, target.legal_entity_id, batch.rows[0]!.id, target.accounting_period_id, target.period_end, `Test reversal of ${target.source_reference}`, JSON.stringify(reversalLines), posterId, target.journal_entry_id]
        );
        await client.query(`update journal_entries set status='reversed' where organization_id=$1 and id=$2`, [organizationId, target.journal_entry_id]);
        await client.query(`update settlement_statements set status='corrected' where organization_id=$1 and id=$2`, [organizationId, target.id]);

        const refreshRow = {
          contractorId: target.contractor_id,
          periodStart: target.period_start,
          periodEnd: target.period_end,
          grossLinehaulCents: Number(target.gross_linehaul_cents),
          accessorialPassThroughCents: Number(target.accessorial_pass_through_cents),
          contractorCompensationCents: Number(target.contractor_compensation_cents),
          totalDeductionsCents: Number(target.total_deductions_cents),
          netSettlementCents: Number(target.net_settlement_cents),
          protectedFloorApplies: target.protected_floor_applied,
          protectedFloorCents: Number(target.protected_floor_cents),
          cashBeforeRecoupmentCents: Number(target.cash_before_recoupment_cents),
          protectedFloorRecoupmentCapCents: Number(target.protected_floor_recoupment_cap_cents),
          protectedFloorWaterfallProof: target.protected_floor_waterfall_proof,
          sourceReference: target.source_reference
        };
        const fixtureJournalMemo = `Synthetic performance fixture settlement ${target.source_reference}`;
        const journalCountAfterReversal = await client.query<{ count: string }>(`select count(*)::text count from journal_entries where organization_id=$1 and memo=$2`, [organizationId, fixtureJournalMemo]);
        for (let repeat = 0; repeat < 2; repeat += 1) {
          await reseedPerformanceSettlementFixtures(client, organizationId, ownerId, [refreshRow]);
        }
        const finalState = await client.query<{ status: string; journal_entry_id: string | null; journal_status: string | null; corrupted_posted: string }>(
          `select ss.status,ss.journal_entry_id,je.status journal_status,
                  (select count(*)::text from settlement_statements corrupted join journal_entries reversed on reversed.id=corrupted.journal_entry_id and reversed.organization_id=corrupted.organization_id where corrupted.organization_id=$1 and corrupted.source_type='synthetic_performance_fixture' and corrupted.status='posted' and reversed.status='reversed') corrupted_posted
             from settlement_statements ss join journal_entries je on je.id=ss.journal_entry_id and je.organization_id=ss.organization_id
            where ss.organization_id=$1 and ss.id=$2`,
          [organizationId, target.id]
        );
        expect(finalState.rows[0]).toMatchObject({
          status: 'corrected',
          journal_entry_id: target.journal_entry_id,
          journal_status: 'reversed',
          corrupted_posted: '0'
        });
        const journalCountAfterReseed = await client.query<{ count: string }>(`select count(*)::text count from journal_entries where organization_id=$1 and memo=$2`, [organizationId, fixtureJournalMemo]);
        expect(journalCountAfterReseed.rows[0]!.count).toBe(journalCountAfterReversal.rows[0]!.count);
        const batchGovernance = await client.query<{ synthetic_actor_assignment: boolean; has_reason: boolean }>(
          `select pb.synthetic_actor_assignment,(pb.synthetic_actor_assignment_reason is not null) has_reason
             from posting_batches pb join journal_entries je on je.posting_batch_id=pb.id and je.organization_id=pb.organization_id
            where pb.organization_id=$1 and je.id=$2`,
          [organizationId, target.journal_entry_id]
        );
        expect(batchGovernance.rows[0]).toMatchObject({ synthetic_actor_assignment: true, has_reason: true });

        // The corruption probes below are birth-arranged clones rather than status inversions:
        // migration 0314 deliberately refuses corrected -> posted, while system birth in
        // posted/corrected fixture texture remains shadow-registered. The assertions scan the
        // synthetic fixture estate as a whole, so each clone is deleted before arranging the next.
        // Posted clones use a far-future period because the active-period overlap exclusion makes
        // a same-period posted clone impossible even before transition-guard enforcement.
        const insertProbeStatement = async (suffix: string, status: 'posted' | 'corrected', journalEntryId: string | null, shiftPeriod: boolean) => {
          // Statically analyzable per-variant SQL: the scan fails closed on dynamic
          // interpolation, so the shifted/unshifted period variants are inline literals.
          const inserted = shiftPeriod
            ? await client.query<{ id: string }>(
              `insert into settlement_statements(
               organization_id,contractor_id,contract_instance_id,period_start,period_end,status,
               gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,
               source_type,source_reference,corrected_statement_id,approved_by,approved_at,synthetic,
               prepared_by,posted_by,posted_at,payment_due_date,final_settlement,negative_handling,journal_entry_id,
               delivery_documents_submitted_at,source_linehaul_control_cents,source_accessorial_control_cents,
               protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof
             )
             select ss.organization_id,ss.contractor_id,ss.contract_instance_id,(ss.period_start + interval '200 years')::date,(ss.period_end + interval '200 years')::date,$2,
                    ss.gross_linehaul_cents,ss.accessorial_pass_through_cents,ss.contractor_compensation_cents,ss.total_deductions_cents,ss.net_settlement_cents,
                    ss.source_type,ss.source_reference||$3,ss.corrected_statement_id,ss.approved_by,ss.approved_at,true,
                    ss.prepared_by,ss.posted_by,ss.posted_at,ss.payment_due_date,ss.final_settlement,ss.negative_handling,$4::uuid,
                    ss.delivery_documents_submitted_at,ss.source_linehaul_control_cents,ss.source_accessorial_control_cents,
                    ss.protected_floor_applied,ss.protected_floor_cents,ss.cash_before_recoupment_cents,ss.protected_floor_recoupment_cap_cents,ss.protected_floor_waterfall_proof
               from settlement_statements ss
              where ss.organization_id=$1 and ss.id=$5
              returning id`,
              [organizationId, status, suffix, journalEntryId, target.id]
            )
            : await client.query<{ id: string }>(
              `insert into settlement_statements(
               organization_id,contractor_id,contract_instance_id,period_start,period_end,status,
               gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,
               source_type,source_reference,corrected_statement_id,approved_by,approved_at,synthetic,
               prepared_by,posted_by,posted_at,payment_due_date,final_settlement,negative_handling,journal_entry_id,
               delivery_documents_submitted_at,source_linehaul_control_cents,source_accessorial_control_cents,
               protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof
             )
             select ss.organization_id,ss.contractor_id,ss.contract_instance_id,ss.period_start,ss.period_end,$2,
                    ss.gross_linehaul_cents,ss.accessorial_pass_through_cents,ss.contractor_compensation_cents,ss.total_deductions_cents,ss.net_settlement_cents,
                    ss.source_type,ss.source_reference||$3,ss.corrected_statement_id,ss.approved_by,ss.approved_at,true,
                    ss.prepared_by,ss.posted_by,ss.posted_at,ss.payment_due_date,ss.final_settlement,ss.negative_handling,$4::uuid,
                    ss.delivery_documents_submitted_at,ss.source_linehaul_control_cents,ss.source_accessorial_control_cents,
                    ss.protected_floor_applied,ss.protected_floor_cents,ss.cash_before_recoupment_cents,ss.protected_floor_recoupment_cap_cents,ss.protected_floor_waterfall_proof
               from settlement_statements ss
              where ss.organization_id=$1 and ss.id=$5
              returning id`,
              [organizationId, status, suffix, journalEntryId, target.id]
            );
          return inserted.rows[0]!.id;
        };
        const deleteProbeStatement = async (id: string) => {
          await client.query(`delete from settlement_statements where organization_id=$1 and id=$2`, [organizationId, id]);
        };

        const reversedProbeId = await insertProbeStatement('-PP1', 'posted', target.journal_entry_id, true);
        await expect(reseedPerformanceSettlementFixtures(client, organizationId, ownerId, [refreshRow])).rejects.toThrow('refusing to reseed posted performance fixture settlement linked to reversed journal');
        await deleteProbeStatement(reversedProbeId);

        const repostProbeId = await insertProbeStatement('-PP2', 'posted', null, true);
        const reversalLinkedBatch = await client.query<{ id: string }>(
          `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
           values($1,$2,'settlement',$3,'approved',$4,$5,true) returning id`,
          [organizationId, target.legal_entity_id, `performance-settlement-${repostProbeId}`, preparerId, controllerId]
        );
        await client.query(
          `insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,posted_at,posted_by)
           values($1,$2,$3,$4,$5::date,'reversed',$6,now(),$7)`,
          [organizationId, target.legal_entity_id, reversalLinkedBatch.rows[0]!.id, target.accounting_period_id, target.period_end, `Probe reversal-linked journal ${repostProbeId}`, posterId]
        );
        await expect(reseedPerformanceSettlementFixtures(client, organizationId, ownerId, [refreshRow])).rejects.toThrow('refusing to repost or reuse reversal-linked performance settlement batch');
        await deleteProbeStatement(repostProbeId);
        await client.query(`delete from journal_entries where organization_id=$1 and posting_batch_id=$2`, [organizationId, reversalLinkedBatch.rows[0]!.id]);
        await client.query(`delete from posting_batches where organization_id=$1 and id=$2`, [organizationId, reversalLinkedBatch.rows[0]!.id]);

        const correctedProbeId = await insertProbeStatement('-PP3', 'corrected', null, false);
        await expect(reseedPerformanceSettlementFixtures(client, organizationId, ownerId, [refreshRow])).rejects.toThrow('refusing to reseed corrected performance fixture settlement without exact posted reversal lineage');
        await deleteProbeStatement(correctedProbeId);

        const otherJournal = await client.query<{ journal_entry_id: string }>(
          `select journal_entry_id from settlement_statements where organization_id=$1 and id<>$2 and source_type='synthetic_performance_fixture' and status='posted' and journal_entry_id is not null limit 1`,
          [organizationId, target.id]
        );
        const inconsistentProbeId = await insertProbeStatement('-PP4', 'posted', otherJournal.rows[0]!.journal_entry_id, true);
        await expect(reseedPerformanceSettlementFixtures(client, organizationId, ownerId, [refreshRow])).rejects.toThrow('refusing to reseed performance fixture settlement with inconsistent journal linkage');
        await deleteProbeStatement(inconsistentProbeId);
        const journalCountAfterRejectedReseed = await client.query<{ count: string }>(`select count(*)::text count from journal_entries where organization_id=$1 and memo=$2`, [organizationId, fixtureJournalMemo]);
        expect(journalCountAfterRejectedReseed.rows[0]!.count).toBe(journalCountAfterReversal.rows[0]!.count);
        try {
          await client.query('select set_config($1,$2,true)', ['app.organization_id', '']);
          await client.query('select set_config($1,$2,true)', ['app.contractor_id', '']);
          await client.query('select set_config($1,$2,true)', ['app.user_id', '']);
        } finally {
          await client.query('rollback');
        }
      } catch (error) {
        await client.query('select set_config($1,$2,true)', ['app.organization_id', '']).catch(() => undefined);
        await client.query('select set_config($1,$2,true)', ['app.contractor_id', '']).catch(() => undefined);
        await client.query('select set_config($1,$2,true)', ['app.user_id', '']).catch(() => undefined);
        await client.query('rollback').catch(() => undefined);
        throw error;
      }
    });
  }, 30_000);

  it('represents the required diverse scenarios and protected/deduplicated evidence', async () => {
    const organizationId = await firstOrganization();
    const result = await systemDb(async (db) => db.query<{
      protected_events: string; duplicate_sources: string; planned_home_days: string; safety_refusals: string; deferred_obligations: string; overdue_obligations: string; coaching_plans: string; equipment_incidents: string; compliance_records: string; complaints: string; qualification_statuses: string; telematics_events: string; conduct_events: string; conduct_sources: string;
    }>(
      `select
        (select count(*)::text from performance_canonical_events where organization_id=$1 and event_category='protected') protected_events,
        (select count(*)::text from performance_event_source_records where organization_id=$1 and canonical_event_id in (select id from performance_canonical_events where organization_id=$1 and canonical_key='SYN-P10-DUP-SPEED-01')) duplicate_sources,
        (select count(*)::text from performance_availability_records where organization_id=$1 and status='planned_home_time') planned_home_days,
        (select count(*)::text from performance_load_offers where organization_id=$1 and response_status='safety_refusal') safety_refusals,
        (select count(*)::text from performance_financial_obligations where organization_id=$1 and status='deferred_approved') deferred_obligations,
        (select count(*)::text from performance_financial_obligations where organization_id=$1 and status='overdue') overdue_obligations,
        (select count(*)::text from performance_coaching_plans where organization_id=$1) coaching_plans,
        (select count(*)::text from performance_equipment_incidents where organization_id=$1) equipment_incidents,
        (select count(*)::text from performance_compliance_records where organization_id=$1) compliance_records,
        (select count(*)::text from performance_complaints where organization_id=$1) complaints,
        (select count(*)::text from performance_qualification_statuses where organization_id=$1) qualification_statuses,
        (select count(*)::text from performance_telematics_events where organization_id=$1) telematics_events,
        (select count(*)::text from performance_canonical_events where organization_id=$1 and canonical_key like 'SYN-P10-CONDUCT-%' and attribution_status='verified_attributable' and scoring_included=true) conduct_events,
        (select count(*)::text from performance_event_source_records where organization_id=$1 and source_identifier like 'SYN-P10-CONDUCT-%-REVIEW' and source_type='manual_review') conduct_sources`,
      [organizationId]
    ));
    expect(Number(result.rows[0]!.protected_events)).toBeGreaterThanOrEqual(1);
    expect(Number(result.rows[0]!.duplicate_sources)).toBe(3);
    expect(Number(result.rows[0]!.planned_home_days)).toBeGreaterThanOrEqual(14);
    expect(Number(result.rows[0]!.safety_refusals)).toBeGreaterThanOrEqual(1);
    expect(Number(result.rows[0]!.deferred_obligations)).toBeGreaterThanOrEqual(1);
    expect(Number(result.rows[0]!.overdue_obligations)).toBeGreaterThanOrEqual(1);
    expect(Number(result.rows[0]!.coaching_plans)).toBeGreaterThanOrEqual(1);
    expect(Number(result.rows[0]!.equipment_incidents)).toBeGreaterThanOrEqual(2);
    expect(Number(result.rows[0]!.compliance_records)).toBeGreaterThan(1000);
    expect(Number(result.rows[0]!.complaints)).toBeGreaterThanOrEqual(8);
    expect(Number(result.rows[0]!.qualification_statuses)).toBeGreaterThanOrEqual(4);
    expect(Number(result.rows[0]!.telematics_events)).toBeGreaterThan(100);
    expect(Number(result.rows[0]!.conduct_events)).toBeGreaterThanOrEqual(4);
    expect(Number(result.rows[0]!.conduct_sources)).toBeGreaterThanOrEqual(4);
    expect(Number(result.rows[0]!.conduct_events)).toBeGreaterThanOrEqual(4);
    expect(Number(result.rows[0]!.conduct_sources)).toBe(Number(result.rows[0]!.conduct_events));
  });

  it('calculates scenario outcomes without revenue overriding safety or outage fabrication', async () => {
    const organizationId = await firstOrganization();
    const rows = await systemDb(async (db) => db.query<{ legal_name: string; final_score: string | null; grade: string | null; rating_status: string; safety_ceiling: string; coverage_percent: string }>(
      `select c.legal_name,ss.final_score::text,ss.grade,ss.rating_status,ss.safety_ceiling::text,ss.coverage_percent::text
         from performance_score_snapshots ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
        where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90'
          and ss.period_end=(select max(period_end) from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type='rolling_90')
          and c.legal_name in ('Synthetic Performance Contractor 01 LLC','Synthetic Performance Contractor 02 LLC','Synthetic Performance Contractor 04 LLC')
        order by c.legal_name`,
      [organizationId]
    ));
    const byName = new Map(rows.rows.map((row) => [row.legal_name, row]));
    expect(Number(byName.get('Synthetic Performance Contractor 01 LLC')?.final_score)).toBeGreaterThanOrEqual(95);
    expect(byName.get('Synthetic Performance Contractor 01 LLC')?.grade).toBe('A+');
    expect(Number(byName.get('Synthetic Performance Contractor 02 LLC')?.safety_ceiling)).toBe(59);
    expect(Number(byName.get('Synthetic Performance Contractor 02 LLC')?.final_score)).toBeLessThanOrEqual(59);
    expect(byName.get('Synthetic Performance Contractor 04 LLC')?.rating_status).toBe('insufficient_data');
    const outage = await systemDb(async (db) => db.query<{ rating_status: string; coverage_percent: string }>(
      `select ss.rating_status,ss.coverage_percent::text
         from performance_score_snapshots ss join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
        where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90' and c.legal_name='Synthetic Performance Contractor 17 LLC' and ss.period_end=date '2026-09-30'`,
      [organizationId]
    ));
    expect(['provisional', 'insufficient_data']).toContain(outage.rows[0]?.rating_status);
  });


  it('separates multi-driver individual behavior and company-driver business metrics', async () => {
    const organizationId = await firstOrganization();
    const result = await systemDb(async (db) => db.query<{ driver_scores: string[]; company_productivity_results: string }>(
      `with contractor18 as (select id from contractors where organization_id=$1 and legal_name='Synthetic Performance Contractor 18 LLC'),
       latest as (select max(period_end) period_end from performance_score_snapshots where organization_id=$1 and period_type='rolling_90')
       select
        (select array_agg(distinct ss.final_score::text) from performance_score_snapshots ss join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id cross join latest where ss.organization_id=$1 and ss.subject_type='driver' and ss.period_type='rolling_90' and ss.period_end=latest.period_end and d.contractor_id=(select id from contractor18)) driver_scores,
        (select count(*)::text from performance_metric_results mr join performance_score_snapshots ss on ss.id=mr.snapshot_id and ss.organization_id=mr.organization_id join performance_drivers d on d.id=ss.driver_id and d.organization_id=ss.organization_id join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id cross join latest where mr.organization_id=$1 and ss.period_end=latest.period_end and c.legal_name='Synthetic Performance Contractor 19 LLC' and mr.category_code in ('productivity','financial') and mr.confidence_status='not_applicable') company_productivity_results`,
      [organizationId]
    ));
    expect((result.rows[0]?.driver_scores ?? []).filter(Boolean).length).toBeGreaterThan(1);
    expect(Number(result.rows[0]?.company_productivity_results)).toBeGreaterThan(0);
  });




  it('derives professional conduct observations from verified objective incident counts', async () => {
    const organizationId = await firstOrganization();
    const result = await systemDb(async (db) => db.query<{ legal_name: string; metric_code: string; total: string }>(
      `select c.legal_name,o.metric_code,sum(o.numerator)::text total
       from performance_metric_observations o join contractors c on c.id=o.contractor_id and c.organization_id=o.organization_id
       where o.organization_id=$1 and c.legal_name in ('Synthetic Performance Contractor 21 LLC','Synthetic Performance Contractor 22 LLC')
         and o.subject_type='contractor' and o.metric_code in ('material_contract_breach_weighted','dishonesty_unauthorized_conduct_weighted')
       group by c.legal_name,o.metric_code`,
      [organizationId]
    ));
    const value = (name: string, metric: string) => Number(result.rows.find((row) => row.legal_name === name && row.metric_code === metric)?.total ?? 0);
    expect(value('Synthetic Performance Contractor 21 LLC', 'material_contract_breach_weighted')).toBe(2);
    expect(value('Synthetic Performance Contractor 22 LLC', 'dishonesty_unauthorized_conduct_weighted')).toBe(2);
    const linked = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from performance_metric_observations
       where organization_id=$1 and subject_type='contractor'
         and metric_code in ('material_contract_breach_weighted','dishonesty_unauthorized_conduct_weighted')
         and source_references::text like '%SYN-P10-CONDUCT-%'`,
      [organizationId]
    ));
    expect(Number(linked.rows[0]!.count)).toBe(4);
  });

  it('keeps official methodology metadata separate from internal configurable severity', async () => {
    const organizationId = await firstOrganization();
    const result = await systemDb(async (db) => db.query<{ total: string; internal_weighted: string; independent_representation: string }>(
      `select count(*)::text total,
        count(*) filter (where internal_severity_weight in (1,3,6,10))::text internal_weighted,
        count(*) filter (where official_severity_weight is null or official_severity_weight <> internal_severity_weight)::text independent_representation
       from performance_violations where organization_id=$1`,
      [organizationId]
    ));
    expect(Number(result.rows[0]!.total)).toBeGreaterThan(0);
    expect(result.rows[0]!.total).toBe(result.rows[0]!.internal_weighted);
    expect(result.rows[0]!.total).toBe(result.rows[0]!.independent_representation);
  });

  it('rolls profitability correlation scores and financial evidence across matching 12-month periods', async () => {
    const organizationId = await firstOrganization();
    const rows = await systemDb(async (db) => {
      const { getPerformanceProfitabilityRows } = await import('@/lib/performance/financial-correlation');
      return getPerformanceProfitabilityRows(db, organizationId);
    });
    expect(rows.length).toBeGreaterThanOrEqual(30);
    expect(Math.min(...rows.map((row) => row.periodsIncluded))).toBeGreaterThanOrEqual(12);
    expect(rows.reduce((sum, row) => sum + row.grossLinehaulCents, 0)).toBeGreaterThan(0);
    expect(rows.some((row) => row.loadedRpm !== null && row.loadedRpm > 0)).toBe(true);
    expect(rows.every((row) => row.violationCount >= 0)).toBe(true);
    expect(rows.reduce((sum, row) => sum + row.repairCostCents, 0)).toBeGreaterThan(0);
    expect(rows.every((row) => row.finalScore === null || (row.finalScore >= 0 && row.finalScore <= 100))).toBe(true);
  });

  it('uses varied plausible flatbed load economics and monthly settlement gross values', async () => {
    const organizationId = await firstOrganization();
    const result = await systemDb(async (db) => db.query<{
      accepted_loads: string; commodities: string; nontarped_loads: string; min_miles: string; max_miles: string; min_rpm: string; max_rpm: string; variable_gross_contractors: string; positive_accessorial_statements: string; distinct_deduction_ratios: string; authorized_deduction_statements: string;
    }>(
      `select
        (select count(*)::text from performance_load_offers where organization_id=$1 and response_status='accepted' and outcome_status='completed') accepted_loads,
        (select count(distinct commodity)::text from performance_load_offers where organization_id=$1 and response_status='accepted' and outcome_status='completed') commodities,
        (select count(*)::text from performance_load_offers where organization_id=$1 and response_status='accepted' and outcome_status='completed' and tarping_required=false) nontarped_loads,
        (select min(loaded_miles)::text from performance_load_offers where organization_id=$1 and response_status='accepted' and outcome_status='completed') min_miles,
        (select max(loaded_miles)::text from performance_load_offers where organization_id=$1 and response_status='accepted' and outcome_status='completed') max_miles,
        (select min(freight_rate_cents / nullif(loaded_miles,0) / 100)::text from performance_load_offers where organization_id=$1 and response_status='accepted' and outcome_status='completed' and loaded_miles>0) min_rpm,
        (select max(freight_rate_cents / nullif(loaded_miles,0) / 100)::text from performance_load_offers where organization_id=$1 and response_status='accepted' and outcome_status='completed' and loaded_miles>0) max_rpm,
        (select count(*)::text from (select contractor_id from settlement_statements where organization_id=$1 and source_type='synthetic_performance_fixture' and status='posted' group by contractor_id having count(distinct gross_linehaul_cents)>1) variable) variable_gross_contractors,
        (select count(*)::text from settlement_statements where organization_id=$1 and source_type='synthetic_performance_fixture' and status='posted' and accessorial_pass_through_cents>0) positive_accessorial_statements,
        (select count(distinct round(total_deductions_cents::numeric/nullif(contractor_compensation_cents,0),4))::text from settlement_statements where organization_id=$1 and source_type='synthetic_performance_fixture' and status='posted') distinct_deduction_ratios,
        (select count(*)::text from settlement_lines sl join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and ss.status='posted' and sl.line_type='authorized_deduction') authorized_deduction_statements`,
      [organizationId]
    ));
    const row = result.rows[0]!;
    expect(Number(row.accepted_loads)).toBeGreaterThan(2500);
    expect(Number(row.commodities)).toBeGreaterThanOrEqual(5);
    expect(Number(row.nontarped_loads)).toBeGreaterThan(0);
    expect(Number(row.min_miles)).toBeGreaterThanOrEqual(240);
    expect(Number(row.max_miles)).toBeLessThanOrEqual(1000);
    expect(Number(row.min_rpm)).toBeGreaterThanOrEqual(1.5);
    expect(Number(row.max_rpm)).toBeLessThanOrEqual(4.5);
    expect(Number(row.variable_gross_contractors)).toBeGreaterThanOrEqual(20);
    expect(Number(row.positive_accessorial_statements)).toBeGreaterThan(0);
    expect(Number(row.distinct_deduction_ratios)).toBeGreaterThanOrEqual(20);
    expect(Number(row.authorized_deduction_statements)).toBeGreaterThan(0);
    expect(Number(row.authorized_deduction_statements)).toBeLessThan(338);
  });

  it('varies previously degenerate compliance and reliability metric rates deterministically', async () => {
    const organizationId = await firstOrganization();
    const result = await systemDb(async (db) => db.query<{ metric_code: string; distinct_rates: string }>(
      `select metric_code,count(distinct round(numerator / nullif(denominator,0),4))::text distinct_rates
         from performance_metric_observations
        where organization_id=$1
          and subject_type='contractor'
          and applicable=true
          and denominator>0
          and metric_code in ('accepted_commitment_fulfillment_rate','logs_document_completion_rate','qualification_training_completion_rate','maintenance_defect_reporting_rate','cargo_securement_compliance_rate')
        group by metric_code`,
      [organizationId]
    ));
    expect(result.rows.map((row) => row.metric_code).sort()).toEqual([
      'accepted_commitment_fulfillment_rate',
      'cargo_securement_compliance_rate',
      'logs_document_completion_rate',
      'maintenance_defect_reporting_rate',
      'qualification_training_completion_rate'
    ]);
    for (const row of result.rows) expect(Number(row.distinct_rates)).toBeGreaterThanOrEqual(5);
  });

  it('backtests the active policy against stored observations without writing snapshots', async () => {
    const organizationId = await firstOrganization();
    const result = await systemDb(async (db) => {
      const version = await db.query<{ id: string }>(`select id from performance_scorecard_policy_versions where organization_id=$1 and status in ('approved_for_synthetic_modeling','approved_for_shadow','active') and exists(select 1 from performance_metric_definitions md where md.organization_id=performance_scorecard_policy_versions.organization_id and md.policy_version_id=performance_scorecard_policy_versions.id and md.enabled=true) order by effective_from desc, version_number desc limit 1`, [organizationId]);
      const { backtestPerformancePolicyVersion } = await import('@/lib/performance/policy-backtest');
      const backtest = await backtestPerformancePolicyVersion(db, organizationId, version.rows[0]!.id);
      const snapshots = await db.query<{ contractor_id: string; final_score: string | null; coverage_percent: string }>(
        `select contractor_id,final_score::text,coverage_percent::text from performance_score_snapshots
          where organization_id=$1 and subject_type='contractor' and period_type='rolling_90' and period_end=$2::date`,
        [organizationId, backtest.periodEnd]
      );
      return { backtest, snapshots: snapshots.rows };
    });
    expect(result.backtest.rows.length).toBe(result.snapshots.length);
    const snapshotById = new Map(result.snapshots.map((row) => [row.contractor_id, row]));
    for (const row of result.backtest.rows) {
      const snapshot = snapshotById.get(row.contractorId);
      if (!snapshot) throw new Error(`missing snapshot for ${row.contractorId}`);
      if (snapshot.final_score === null || row.finalScore === null) expect(snapshot?.final_score ?? null).toBe(row.finalScore);
      else expect(row.finalScore).toBeCloseTo(Number(snapshot.final_score), 4);
      expect(row.coveragePercent).toBeCloseTo(Number(snapshot?.coverage_percent), 4);
    }
  });

  it('keeps score snapshots and metric results immutable on repeat calculation', async () => {
    const organizationId = await firstOrganization();
    const firstHash = await systemDb(async (db) => db.query<{ calculation_hash: string }>(`select calculation_hash from performance_score_snapshots where organization_id=$1 and period_type='rolling_90' order by period_end desc limit 1`, [organizationId]));
    const { calculatePerformanceSnapshots } = await import('@/lib/performance/calculation-service');
    const result = await systemDb(async (db) => calculatePerformanceSnapshots(db, organizationId, { periodType: 'calendar_month' }));
    const rollingResult = await systemDb(async (db) => calculatePerformanceSnapshots(db, organizationId, { periodType: 'rolling_90' }));
    expect(result.snapshotsInserted).toBe(0);
    expect(result.snapshotsAlreadyExisting).toBeGreaterThan(0);
    expect(rollingResult.snapshotsInserted).toBe(0);
    expect(rollingResult.snapshotsAlreadyExisting).toBeGreaterThan(0);
    const secondHash = await systemDb(async (db) => db.query<{ calculation_hash: string }>(`select calculation_hash from performance_score_snapshots where organization_id=$1 and period_type='rolling_90' order by period_end desc limit 1`, [organizationId]));
    expect(secondHash.rows[0]?.calculation_hash).toBe(firstHash.rows[0]?.calculation_hash);
  });
});
