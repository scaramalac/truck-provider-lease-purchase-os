import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { auditLog, objectHash } from '@/lib/audit';
import { postPurchaseCreditResolutionJournal } from '@/lib/finance/equipment-group-accounting';

type ResolutionType = 'completion_application' | 'forfeiture';

type ResolutionResult =
  | { status: 'created'; resolutionId: string; journalEntryId: string; amountCents: number }
  | { status: 'duplicate'; resolutionId: string; journalEntryId: string; amountCents: number };

async function purchaseCreditFact(db: PoolClient, organizationId: string, purchaseScheduleId: string) {
  const result = await db.query<{
    contractor_id: string;
    equipment_unit_id: string;
    in_house_financing: boolean;
    accrued_cents: string;
    resolved_cents: string;
  }>(
    `select ci.contractor_id,ps.equipment_unit_id,ps.in_house_financing,
            coalesce((
              select sum(case when accrual.accrual_event_type='accrual' then accrual.amount_cents else -accrual.amount_cents end)
                from purchase_credit_accruals accrual
               where accrual.organization_id=ps.organization_id
                 and accrual.purchase_schedule_id=ps.id
            ),0)::text accrued_cents,
            coalesce((
              select sum(case when resolution.resolution_event_type='resolution_reversal' then -resolution.amount_cents else resolution.amount_cents end)
                from purchase_credit_resolution_events resolution
               where resolution.organization_id=ps.organization_id
                 and resolution.purchase_schedule_id=ps.id
            ),0)::text resolved_cents
       from purchase_schedules ps
       join contract_instances ci on ci.organization_id=ps.organization_id and ci.id=ps.contract_instance_id
      where ps.organization_id=$1 and ps.id=$2
      for update of ps`,
    [organizationId, purchaseScheduleId]
  );
  const row = result.rows[0];
  if (!row) throw new Error('purchase schedule not found in organization');
  return {
    contractorId: row.contractor_id,
    equipmentUnitId: row.equipment_unit_id,
    inHouseFinancing: row.in_house_financing,
    accruedCents: Number(row.accrued_cents),
    resolvedCents: Number(row.resolved_cents),
    openCents: Number(row.accrued_cents) - Number(row.resolved_cents)
  };
}

export async function postPurchaseCreditResolution(db: PoolClient, input: {
  organizationId: string;
  actorUserId: string;
  sessionTokenHash: string | null;
  purchaseScheduleId: string;
  resolutionType: ResolutionType;
  entryDate: string;
  settlementLineId?: string | null;
  sourceReference: string;
  explicitActors?: { preparedBy: string; approvedBy: string; postedBy: string } | undefined;
}): Promise<ResolutionResult> {
  const fact = await purchaseCreditFact(db, input.organizationId, input.purchaseScheduleId);
  if (!fact.inHouseFinancing) throw new Error('purchase-credit deferred-application ledger posting requires in-house Equipment Group financing');

  const existing = await db.query<{ id: string; journal_entry_id: string; amount_cents: string; resolution_event_type: string }>(
    `select id,journal_entry_id,amount_cents::text,resolution_event_type
       from purchase_credit_resolution_events
      where organization_id=$1 and source_reference=$2`,
    [input.organizationId, input.sourceReference]
  );
  if (existing.rows[0]) {
    const row = existing.rows[0];
    if (row.resolution_event_type !== input.resolutionType) {
      throw new Error('purchase-credit resolution idempotency conflict');
    }
    return { status: 'duplicate', resolutionId: row.id, journalEntryId: row.journal_entry_id, amountCents: Number(row.amount_cents) };
  }
  if (fact.openCents <= 0) throw new Error('purchase-credit resolution cannot post a zero or over-accrued forfeiture/application');
  if (input.resolutionType === 'completion_application') {
    const incompleteInstallments = await db.query<{ count: string }>(
      `select count(*)::text count
         from purchase_schedule_installments
        where organization_id=$1
          and purchase_schedule_id=$2
          and status not in ('paid','waived_approved','void')`,
      [input.organizationId, input.purchaseScheduleId]
    );
    if (Number(incompleteInstallments.rows[0]!.count) !== 0) throw new Error('purchase-credit completion application requires all non-waived scheduled installments to be fully paid');
  }

  const resolutionId = randomUUID();
  const journalEntryId = await postPurchaseCreditResolutionJournal(db, {
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    sessionTokenHash: input.sessionTokenHash,
    resolutionId,
    resolutionType: input.resolutionType,
    entryDate: input.entryDate,
    contractorId: fact.contractorId,
    amountCents: fact.openCents,
    explicitActors: input.explicitActors
  });
  await db.query(
    `insert into purchase_credit_resolution_events(id,organization_id,contractor_id,equipment_unit_id,purchase_schedule_id,resolution_event_type,amount_cents,settlement_line_id,journal_entry_id,source_reference)
     values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [resolutionId, input.organizationId, fact.contractorId, fact.equipmentUnitId, input.purchaseScheduleId, input.resolutionType, fact.openCents, input.settlementLineId ?? null, journalEntryId, input.sourceReference]
  );
  await auditLog({
    organizationId: input.organizationId,
    contractorId: fact.contractorId,
    actorUserId: input.actorUserId,
    actorType: 'management',
    action: input.resolutionType === 'forfeiture' ? 'purchase_credit.forfeited' : 'purchase_credit.applied',
    entityType: 'purchase_credit_resolution_event',
    entityId: resolutionId,
    afterHash: objectHash({ purchaseScheduleId: input.purchaseScheduleId, resolutionType: input.resolutionType, amountCents: fact.openCents, journalEntryId })
  }, db);
  return { status: 'created', resolutionId, journalEntryId, amountCents: fact.openCents };
}

export async function reversePurchaseCreditResolution(db: PoolClient, input: {
  organizationId: string;
  actorUserId: string;
  sessionTokenHash: string | null;
  originalResolutionId: string;
  entryDate: string;
  sourceReference: string;
}) {
  const original = await db.query<{
    id: string;
    purchase_schedule_id: string;
    contractor_id: string;
    equipment_unit_id: string;
    resolution_event_type: ResolutionType;
    amount_cents: string;
    journal_entry_id: string;
  }>(
    `select id,purchase_schedule_id,contractor_id,equipment_unit_id,resolution_event_type,amount_cents::text,journal_entry_id
       from purchase_credit_resolution_events
      where organization_id=$1 and id=$2 and resolution_event_type in ('completion_application','forfeiture')
`,
    [input.organizationId, input.originalResolutionId]
  );
  const row = original.rows[0];
  if (!row) throw new Error('purchase-credit original resolution not found');
  const existing = await db.query<{ id: string; journal_entry_id: string }>(
    `select id,journal_entry_id from purchase_credit_resolution_events where organization_id=$1 and reversal_of_id=$2`,
    [input.organizationId, input.originalResolutionId]
  );
  if (existing.rows[0]) return { status: 'duplicate' as const, resolutionId: existing.rows[0].id, journalEntryId: existing.rows[0].journal_entry_id, amountCents: Number(row.amount_cents) };

  const resolutionId = randomUUID();
  const journalEntryId = await postPurchaseCreditResolutionJournal(db, {
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    sessionTokenHash: input.sessionTokenHash,
    resolutionId,
    resolutionType: 'resolution_reversal',
    entryDate: input.entryDate,
    contractorId: row.contractor_id,
    amountCents: Number(row.amount_cents),
    reversedResolutionId: row.id,
    reversedResolutionType: row.resolution_event_type,
    reversalOfJournalEntryId: row.journal_entry_id
  });
  await db.query(`update journal_entries set status='reversed' where organization_id=$1 and id=$2`, [input.organizationId, row.journal_entry_id]);
  await db.query(
    `insert into purchase_credit_resolution_events(id,organization_id,contractor_id,equipment_unit_id,purchase_schedule_id,resolution_event_type,amount_cents,journal_entry_id,reversal_of_id,source_reference)
     values($1,$2,$3,$4,$5,'resolution_reversal',$6,$7,$8,$9)`,
    [resolutionId, input.organizationId, row.contractor_id, row.equipment_unit_id, row.purchase_schedule_id, Number(row.amount_cents), journalEntryId, row.id, input.sourceReference]
  );
  await auditLog({
    organizationId: input.organizationId,
    contractorId: row.contractor_id,
    actorUserId: input.actorUserId,
    actorType: 'management',
    action: 'purchase_credit.resolution_reversed',
    entityType: 'purchase_credit_resolution_event',
    entityId: resolutionId,
    afterHash: objectHash({ originalResolutionId: input.originalResolutionId, amountCents: Number(row.amount_cents), journalEntryId })
  }, db);
  return { status: 'created' as const, resolutionId, journalEntryId, amountCents: Number(row.amount_cents) };
}
