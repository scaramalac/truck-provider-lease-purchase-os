import type { PoolClient } from 'pg';

export async function postEquipmentGroupJournal(db: PoolClient, input: {
  organizationId: string;
  actorUserId: string;
  sessionTokenHash: string | null;
  entryDate: string;
  sourceReference: string;
  memo: string;
  lines: { accountCode: string; contractorId?: string | null; debitCents?: number; creditCents?: number; memo: string }[];
  reversalOfJournalEntryId?: string | null;
  explicitActors?: { preparedBy: string; approvedBy: string; postedBy: string } | undefined;
}) {
  const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC' limit 1`, [input.organizationId]);
  const legalEntityId = entity.rows[0]?.id;
  if (!legalEntityId) throw new Error('Equipment Group LLC legal entity is missing');
  const accountFor = async (code: string) => {
    const account = await db.query<{ id: string }>(`select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`, [input.organizationId, legalEntityId, code]);
    if (!account.rows[0]) throw new Error(`Equipment Group ledger account ${code} is missing`);
    return account.rows[0]!.id;
  };
  const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3::date and period_end>=$3::date and status='open' limit 1`, [input.organizationId, legalEntityId, input.entryDate]);
  if (!period.rows[0]) throw new Error('open Equipment Group accounting period is missing');
  const actorFor = async (permission: 'ledger.prepare' | 'ledger.approve' | 'ledger.post', excluded: string[]) => {
    const actor = await db.query<{ user_id: string }>(
      `select user_id from auth_identity_authority_projection($1,$2,null,$3,null,$4::uuid[]) order by created_at,user_id limit 1`,
      [input.sessionTokenHash, input.organizationId, permission, excluded]
    );
    if (!actor.rows[0]) throw new Error(`Equipment Group ${permission} actor separation unavailable`);
    return actor.rows[0]!.user_id;
  };
  const preparedBy = input.explicitActors?.preparedBy ?? await actorFor('ledger.prepare', [input.actorUserId]);
  const approvedBy = input.explicitActors?.approvedBy ?? await actorFor('ledger.approve', [input.actorUserId, preparedBy]);
  const postedBy = input.explicitActors?.postedBy ?? await actorFor('ledger.post', [input.actorUserId, preparedBy, approvedBy]);
  const batch = await db.query<{ id: string }>(
    `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic,synthetic_actor_assignment,synthetic_actor_assignment_reason)
     values($1,$2,'equipment_group_in_house_financing',$3,'approved',$4,$5,true,true,'Synthetic lifecycle simulation selected surrogate actors solely to test separation-of-duties arithmetic; this is not human preparation, approval, posting authorization, accounting approval or production authorization') returning id`,
    [input.organizationId, legalEntityId, input.sourceReference, preparedBy, approvedBy]
  );
  const lines = [] as Record<string, unknown>[];
  for (const line of input.lines) {
    if (!line.debitCents && !line.creditCents) continue;
    lines.push({
      ledger_account_id: await accountFor(line.accountCode),
      contractor_id: line.contractorId ?? null,
      debit_cents: line.debitCents ?? 0,
      credit_cents: line.creditCents ?? 0,
      memo: `${line.memo}; synthetic management-model posting with system-selected surrogate actors only; not human preparation, approval, posting authorization, transaction-characterization approval or accounting approval`
    });
  }
  const result = await db.query<{ post_journal_entry: string }>(`select post_journal_entry($1,$2,$3,$4,$5::date,$6,$7::jsonb,$8,$9)`, [input.organizationId, legalEntityId, batch.rows[0]!.id, period.rows[0]!.id, input.entryDate, input.memo, JSON.stringify(lines), postedBy, input.reversalOfJournalEntryId ?? null]);
  return result.rows[0]!.post_journal_entry;
}

export async function postEquipmentFinancingOriginationJournal(db: PoolClient, input: { organizationId: string; actorUserId: string; sessionTokenHash: string | null; entryDate: string; purchaseScheduleId: string; contractorId?: string | null; salePriceCents: number; initialPaymentCents: number; landedCostCents: number }) {
  const financedPrincipal = Math.max(0, input.salePriceCents - input.initialPaymentCents);
  return postEquipmentGroupJournal(db, {
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    sessionTokenHash: input.sessionTokenHash,
    entryDate: input.entryDate,
    sourceReference: `origination-${input.purchaseScheduleId}`,
    memo: 'Synthetic in-house equipment sale/financing origination; accounting characterization unresolved',
    lines: [
      { accountCode: '1310', contractorId: input.contractorId ?? null, debitCents: financedPrincipal, memo: 'Equipment financing receivable principal' },
      { accountCode: '1000', contractorId: input.contractorId ?? null, debitCents: input.initialPaymentCents, memo: 'Initial payment/down payment cash' },
      { accountCode: '4300', contractorId: input.contractorId ?? null, creditCents: input.salePriceCents, memo: 'Equipment sale revenue at documented selling price' },
      { accountCode: '5200', debitCents: input.landedCostCents, memo: 'Equipment cost of sales at landed acquisition cost' },
      { accountCode: '1300', creditCents: input.landedCostCents, memo: 'Equipment inventory relief' }
    ]
  });
}

export async function postEquipmentFinancingPaymentJournal(db: PoolClient, input: { organizationId: string; actorUserId: string; sessionTokenHash: string | null; paymentId: string; paymentDate: string; contractorId?: string | null; amountCents: number; principalCents: number; financingIncomeCents: number; receiptAccountCode?: '1000' | '1200'; receiptMemo?: string }) {
  return postEquipmentGroupJournal(db, {
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    sessionTokenHash: input.sessionTokenHash,
    entryDate: input.paymentDate,
    sourceReference: `payment-${input.paymentId}`,
    memo: 'Synthetic in-house equipment financing payment allocation; principal is capital recovery, not profit',
    lines: [
      { accountCode: input.receiptAccountCode ?? '1000', contractorId: input.contractorId ?? null, debitCents: input.amountCents, memo: input.receiptMemo ?? 'Financing installment cash receipt' },
      { accountCode: '2320', contractorId: input.contractorId ?? null, creditCents: input.principalCents, memo: 'Deferred purchase-credit obligation accrual' },
      { accountCode: '4310', contractorId: input.contractorId ?? null, creditCents: input.financingIncomeCents, memo: 'Equipment financing income' }
    ]
  });
}

export async function postEquipmentFinancingPaymentReversalJournal(db: PoolClient, input: { organizationId: string; actorUserId: string; sessionTokenHash: string | null; originalPaymentId: string; reversalPaymentId: string; paymentDate: string; contractorId?: string | null; amountCents: number; principalCents: number; financingIncomeCents: number; receiptAccountCode?: '1000' | '1200' }) {
  return postEquipmentGroupJournal(db, {
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    sessionTokenHash: input.sessionTokenHash,
    entryDate: input.paymentDate,
    sourceReference: `payment-reversal-${input.reversalPaymentId}`,
    memo: `Synthetic exact reversal of in-house equipment financing payment ${input.originalPaymentId}`,
    lines: [
      { accountCode: '2320', contractorId: input.contractorId ?? null, debitCents: input.principalCents, memo: 'Reverse deferred purchase-credit obligation accrual' },
      { accountCode: '4310', contractorId: input.contractorId ?? null, debitCents: input.financingIncomeCents, memo: 'Reverse equipment financing income' },
      { accountCode: input.receiptAccountCode ?? '1000', contractorId: input.contractorId ?? null, creditCents: input.amountCents, memo: 'Reverse financing installment receipt' }
    ]
  });
}


export async function postPurchaseCreditResolutionJournal(db: PoolClient, input: {
  organizationId: string;
  actorUserId: string;
  sessionTokenHash: string | null;
  resolutionId: string;
  resolutionType: 'completion_application' | 'forfeiture' | 'resolution_reversal';
  entryDate: string;
  contractorId?: string | null;
  amountCents: number;
  reversedResolutionId?: string | null;
  reversedResolutionType?: 'completion_application' | 'forfeiture' | null;
  reversalOfJournalEntryId?: string | null;
  explicitActors?: { preparedBy: string; approvedBy: string; postedBy: string } | undefined;
}) {
  const reversal = input.resolutionType === 'resolution_reversal';
  const completion = input.resolutionType === 'completion_application';
  const lines = reversal
    ? input.reversedResolutionType === 'completion_application'
      ? [
          { accountCode: '1310', contractorId: input.contractorId ?? null, debitCents: input.amountCents, memo: 'Reverse purchase-credit application against financing receivable' },
          { accountCode: '2320', contractorId: input.contractorId ?? null, creditCents: input.amountCents, memo: 'Restore deferred purchase-credit obligation' }
        ]
      : [
          { accountCode: '4320', contractorId: input.contractorId ?? null, debitCents: input.amountCents, memo: 'Reverse contractually retained purchase-credit income' },
          { accountCode: '2320', contractorId: input.contractorId ?? null, creditCents: input.amountCents, memo: 'Restore deferred purchase-credit obligation' }
        ]
    : completion
      ? [
          { accountCode: '2320', contractorId: input.contractorId ?? null, debitCents: input.amountCents, memo: 'Apply purchase-credit obligation at completion or early payoff' },
          { accountCode: '1310', contractorId: input.contractorId ?? null, creditCents: input.amountCents, memo: 'Apply purchase credit against financing receivable principal' }
        ]
      : [
          { accountCode: '2320', contractorId: input.contractorId ?? null, debitCents: input.amountCents, memo: 'Reverse purchase-credit obligation on equipment-transaction termination' },
          { accountCode: '4320', contractorId: input.contractorId ?? null, creditCents: input.amountCents, memo: 'Contractually retained purchase-credit income' }
        ];
  return postEquipmentGroupJournal(db, {
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    sessionTokenHash: input.sessionTokenHash,
    entryDate: input.entryDate,
    sourceReference: `purchase-credit-resolution-${input.resolutionId}`,
    memo: reversal
      ? `Synthetic exact reversal of purchase-credit resolution ${input.reversedResolutionId ?? 'unknown'}`
      : input.resolutionType === 'completion_application'
        ? 'Synthetic purchase-credit application at completion or early payoff'
        : 'Synthetic purchase-credit forfeiture on equipment-transaction termination; loss of ownership-path credit only',
    lines,
    reversalOfJournalEntryId: input.reversalOfJournalEntryId ?? null,
    explicitActors: input.explicitActors
  });
}
