-- 0314_transition_guard_batch_b1.sql
--
-- Transition-guard rollout batch B1 — settlement/ledger money core. The byte-cited
-- rollout census lane-evidence/cto/transition-guard-rollout-census-2027-01-02.md assigns
-- nine rows to B1. escrow_accounts is the already-enforcing 0313 pilot neighbor and is
-- co-validated here but deliberately not re-registered or re-attached. The eight newly
-- guarded tables are settlement_statements, freight_transactions, journal_entries,
-- posting_batches, reconciliation_records, settlement_negative_balance_write_offs,
-- purchase_schedule_installments, and accounting_periods. No B1 row is derived-exempt,
-- so there is no derived-lifecycle skip in this batch.
--
-- D0 remains binding: public.enforce_status_transition is SECURITY INVOKER forever.
-- This migration attaches only the migration-provided invoker guard through
-- public.create_status_transition_guard. No actor-discriminating enforcement is converted
-- to SECURITY DEFINER. Enforcement rows below are limited to byte-verified production
-- transitions. Synthetic arrangement births/transitions and uncertain legacy texture are
-- enforcement_mode='shadow' — measurement, never ratification. accounting_periods has no
-- byte-located production write at all, so the whole table attaches in shadow mode: its
-- close/open hypotheses are measured without pretending the census uncertainty away.
--
-- Byte verification performed for this migration:
--  - settlement_statements: lib/actions/settlements.ts birth draft at lines 305-307,
--    approval at 467-530, posted correction at 1213, void at 1317, posting at 1675;
--    no production edge into pending_review was located.
--  - freight_transactions: manual approved birth in lib/actions/settlements.ts:59;
--    Datatruck imported birth and imported->approved/void in
--    lib/integrations/datatruck-import.ts:409,570-572; posting and correction reversal in
--    lib/actions/settlements.ts:1132,1715.
--  - journal_entries/posting_batches: db/migrations/0023_ledger_actor_permissions.sql:96-121
--    plus reversal writes in lib/actions/escrow.ts:134, lib/actions/settlements.ts:936,1070,
--    and lib/lifecycle/purchase-credit.ts:166.
--  - reconciliation_records: control births and dispositions in lib/actions/settlements.ts
--    at 440,552-579,1795-1810 and lib/actions/escrow.ts:364.
--  - settlement_negative_balance_write_offs: birth/completion/cancellation in
--    lib/actions/settlements.ts:1881,1977,2002; terminal immutability remains 0296.
--  - purchase_schedule_installments: exact allocation/reversal state machine in
--    lib/lifecycle/purchase-payment-allocation.ts:114-119,183-189,212-328.
--  - accounting_periods: no production INSERT/UPDATE of status located in app/lib or
--    definer machinery; only fixture/seed arrangement births were located.

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  -- settlement_statements: ratified production lifecycle.
  ('settlement_statements','status',null,'draft','management','enforce','settlement preparation births draft in createSettlementAction','0314'),
  ('settlement_statements','status','draft','approved','management','enforce','approveSettlementAction approves draft statements after reconciliation and separation-of-duties gates','0314'),
  ('settlement_statements','status','pending_review','approved','management','enforce','approveSettlementAction also accepts legacy pending_review statements; no production edge into pending_review was located','0314'),
  ('settlement_statements','status','approved','posted','management','enforce','postSettlementAction posts only approved unposted statements through the ledger ceremony','0314'),
  ('settlement_statements','status','draft','void','management','enforce','voidSettlementAction voids unposted draft statements with dependency unwinding','0314'),
  ('settlement_statements','status','pending_review','void','management','enforce','voidSettlementAction voids unposted pending_review statements with dependency unwinding','0314'),
  ('settlement_statements','status','approved','void','management','enforce','voidSettlementAction voids approved statements before journal posting','0314'),
  ('settlement_statements','status','posted','corrected','management','enforce','reverseCorrectSettlementAction corrects posted statements through exact reversal evidence','0314'),
  -- settlement_statements: controlled-system copies are shadow measurement; production authority is management.
  ('settlement_statements','status',null,'draft','system','shadow','controlled-system or migration arrangement copy of the production draft birth edge; measurement only','0314'),
  ('settlement_statements','status',null,'pending_review','system','shadow','synthetic-arrangement measurement only: pending_review birth is legacy/fixture texture, not ratified production lifecycle','0314'),
  ('settlement_statements','status',null,'approved','system','shadow','synthetic-arrangement measurement only: approved birth appears in fixtures, not production birth texture','0314'),
  ('settlement_statements','status',null,'posted','system','shadow','synthetic-arrangement measurement only: posted birth appears in fixtures/seed estate, not production birth texture','0314'),
  ('settlement_statements','status',null,'corrected','system','shadow','synthetic-arrangement measurement only: corrected birth is fixture texture, not production birth texture','0314'),
  ('settlement_statements','status',null,'void','system','shadow','synthetic-arrangement measurement only: void birth is fixture texture, not production birth texture','0314'),
  ('settlement_statements','status','draft','approved','system','shadow','controlled-system arrangement copy of the ratified draft approval edge; measurement only','0314'),
  ('settlement_statements','status','pending_review','approved','system','shadow','controlled-system arrangement copy of the legacy pending_review approval edge; measurement only','0314'),
  ('settlement_statements','status','approved','posted','system','shadow','controlled-system arrangement copy of the ratified posting edge; measurement only','0314'),
  ('settlement_statements','status','draft','void','system','shadow','controlled-system arrangement copy of the ratified draft void edge; measurement only','0314'),
  ('settlement_statements','status','pending_review','void','system','shadow','controlled-system arrangement copy of the pending_review void edge; measurement only','0314'),
  ('settlement_statements','status','approved','void','system','shadow','controlled-system arrangement copy of the approved void edge; measurement only','0314'),
  ('settlement_statements','status','posted','corrected','system','shadow','controlled-system arrangement copy of the ratified posted correction edge; measurement only','0314'),
  ('settlement_statements','status','draft','posted','system','shadow','synthetic-arrangement measurement only: legacy fixtures compress draft-to-posted arrangement and bypass the approval ceremony','0314'),
  ('settlement_statements','status','posted','void','system','shadow','synthetic-arrangement measurement only: fixture voiding of directly posted rows is not production void authority','0314'),
  ('settlement_statements','status','posted','draft','system','shadow','synthetic-arrangement measurement only: pre-activation fixtures rewind posted rows to draft; this inversion is not ratified production lifecycle','0314'),

  -- freight_transactions: ratified production lifecycle.
  ('freight_transactions','status',null,'imported_needs_review','management','enforce','Datatruck import births freight in imported_needs_review with typed delivery evidence','0314'),
  ('freight_transactions','status',null,'approved_for_settlement','management','enforce','manual synthetic freight creation births already approved for settlement selection','0314'),
  ('freight_transactions','status','imported_needs_review','approved_for_settlement','management','enforce','independent Datatruck batch approval approves imported freight for settlement','0314'),
  ('freight_transactions','status','imported_needs_review','void','management','enforce','Datatruck revision approval voids superseded unlinked imported revisions','0314'),
  ('freight_transactions','status','approved_for_settlement','settled','management','enforce','settlement posting marks linked approved freight settled','0314'),
  ('freight_transactions','status','settled','approved_for_settlement','management','enforce','posted-settlement correction releases settled freight back to approved selection state','0314'),
  ('freight_transactions','status',null,'imported_needs_review','system','shadow','controlled-system arrangement copy of the production imported birth edge; measurement only','0314'),
  ('freight_transactions','status',null,'approved_for_settlement','system','shadow','controlled-system arrangement copy of the production approved birth edge; measurement only','0314'),
  ('freight_transactions','status',null,'settled','system','shadow','synthetic-arrangement measurement only: settled birth is fixture texture, not production birth texture','0314'),
  ('freight_transactions','status',null,'void','system','shadow','synthetic-arrangement measurement only: void birth is fixture texture, not production birth texture','0314'),
  ('freight_transactions','status','imported_needs_review','approved_for_settlement','system','shadow','controlled-system arrangement copy of the imported approval edge; measurement only','0314'),
  ('freight_transactions','status','imported_needs_review','void','system','shadow','controlled-system arrangement copy of the imported revision void edge; measurement only','0314'),
  ('freight_transactions','status','approved_for_settlement','settled','system','shadow','controlled-system arrangement copy of the settlement posting edge; measurement only','0314'),
  ('freight_transactions','status','settled','approved_for_settlement','system','shadow','controlled-system arrangement copy of the correction release edge; measurement only','0314'),

  -- journal_entries: controlled posting machinery is byte-verified in both management and controlled-system lanes.
  ('journal_entries','status',null,'draft','management','enforce','post_journal_entry births every journal entry draft before line insertion','0314'),
  ('journal_entries','status','draft','posted','management','enforce','post_journal_entry posts the draft after exact balanced line insertion','0314'),
  ('journal_entries','status','posted','reversed','management','enforce','documented reversal ceremonies mark an original posted journal reversed only after linked reversal posting','0314'),
  ('journal_entries','status',null,'draft','system','enforce','controlled system posting/test ceremonies use the same post_journal_entry draft birth machinery','0314'),
  ('journal_entries','status','draft','posted','system','enforce','controlled system posting/test ceremonies use the same post_journal_entry posting machinery','0314'),
  ('journal_entries','status','posted','reversed','system','enforce','controlled system reversal ceremonies use the same linked-reversal lifecycle','0314'),
  ('journal_entries','status',null,'posted','system','shadow','synthetic-arrangement measurement only: direct posted birth appears in ledger fixtures and must not be ratified as production birth','0314'),
  ('journal_entries','status',null,'reversed','system','shadow','synthetic-arrangement measurement only: direct reversed birth is fixture texture, not production birth texture','0314'),

  -- posting_batches: observed production birth is approved, followed by controlled posting.
  ('posting_batches','status',null,'approved','management','enforce','settlement/escrow/write-off posting ceremonies birth exactly approved batches with independent preparer and approver','0314'),
  ('posting_batches','status','approved','posted','management','enforce','post_journal_entry transitions exactly one approved batch to posted with the journal transaction','0314'),
  ('posting_batches','status',null,'approved','system','enforce','controlled system posting/test ceremonies use the same approved-batch birth machinery','0314'),
  ('posting_batches','status','approved','posted','system','enforce','controlled system posting/test ceremonies use the same approved-to-posted machinery','0314'),
  ('posting_batches','status',null,'draft','system','shadow','synthetic-arrangement measurement only: draft birth is legacy/fixture texture with no byte-located production lifecycle','0314'),
  ('posting_batches','status',null,'prepared','system','shadow','synthetic-arrangement measurement only: prepared birth is legacy/fixture texture with no byte-located production lifecycle','0314'),
  ('posting_batches','status',null,'posted','system','shadow','synthetic-arrangement measurement only: direct posted birth is fixture texture, not production birth texture','0314'),
  ('posting_batches','status',null,'rejected','system','shadow','synthetic-arrangement measurement only: rejected birth is unlocated legacy domain texture','0314'),
  ('posting_batches','status','prepared','approved','system','shadow','synthetic-arrangement measurement only: legacy fixture arrangement compresses batch approval; production ceremonies birth approved directly','0314'),

  -- reconciliation_records: control rows may be born open/matched/exception according to the control result.
  ('reconciliation_records','status',null,'open','management','enforce','control comparison may birth an open reconciliation record requiring triage','0314'),
  ('reconciliation_records','status',null,'matched','management','enforce','control comparison births matched reconciliation evidence when source and ledger controls agree','0314'),
  ('reconciliation_records','status',null,'exception','management','enforce','control comparison births exception reconciliation evidence when source and ledger controls diverge','0314'),
  ('reconciliation_records','status','open','exception','management','enforce','management triage reclassifies an open reconciliation control as an exception without disposition metadata','0314'),
  ('reconciliation_records','status','exception','approved_exception','management','enforce','documented management disposition approves an exception with reason actor and timestamp','0314'),
  ('reconciliation_records','status',null,'open','system','shadow','controlled-system arrangement copy of the open control birth edge; measurement only','0314'),
  ('reconciliation_records','status',null,'matched','system','shadow','controlled-system arrangement copy of the matched control birth edge; measurement only','0314'),
  ('reconciliation_records','status',null,'exception','system','shadow','controlled-system arrangement copy of the exception control birth edge; measurement only','0314'),
  ('reconciliation_records','status',null,'approved_exception','system','shadow','synthetic-arrangement measurement only: attributed approved-exception birth supports migration restore/fixture texture','0314'),
  ('reconciliation_records','status','open','exception','system','shadow','controlled-system arrangement copy of open triage; measurement only','0314'),
  ('reconciliation_records','status','exception','approved_exception','system','shadow','controlled-system arrangement copy of exception disposition; measurement only','0314'),

  -- settlement_negative_balance_write_offs: two-key terminal closure lifecycle.
  ('settlement_negative_balance_write_offs','status',null,'prepared','management','enforce','write-off preparation births a documented prepared closure lifecycle','0314'),
  ('settlement_negative_balance_write_offs','status','prepared','completed','management','enforce','distinct-principal completion posts the closure journal and terminally completes the write-off','0314'),
  ('settlement_negative_balance_write_offs','status','prepared','cancelled','management','enforce','documented cancellation terminates a prepared write-off before completion','0314'),
  ('settlement_negative_balance_write_offs','status',null,'prepared','system','shadow','controlled-system arrangement copy of the production prepared birth edge; measurement only','0314'),
  ('settlement_negative_balance_write_offs','status',null,'completed','system','shadow','synthetic-arrangement measurement only: direct completed birth is fixture texture, not production birth texture','0314'),
  ('settlement_negative_balance_write_offs','status',null,'cancelled','system','shadow','synthetic-arrangement measurement only: direct cancelled birth is fixture texture, not production birth texture','0314'),
  ('settlement_negative_balance_write_offs','status','prepared','completed','system','shadow','controlled-system arrangement copy of write-off completion; measurement only','0314'),
  ('settlement_negative_balance_write_offs','status','prepared','cancelled','system','shadow','controlled-system arrangement copy of write-off cancellation; measurement only','0314'),

  -- purchase_schedule_installments: exact allocation and reversal state machine.
  ('purchase_schedule_installments','status',null,'scheduled','management','enforce','purchase schedule generation births scheduled installments','0314'),
  ('purchase_schedule_installments','status','scheduled','partially_paid','management','enforce','direct payment allocation partially consumes a scheduled installment','0314'),
  ('purchase_schedule_installments','status','scheduled','paid','management','enforce','exact payment allocation fully consumes a scheduled installment','0314'),
  ('purchase_schedule_installments','status','deferred','partially_paid','management','enforce','direct payment allocation partially consumes a deferred installment','0314'),
  ('purchase_schedule_installments','status','deferred','paid','management','enforce','exact payment allocation fully consumes a deferred installment','0314'),
  ('purchase_schedule_installments','status','partially_paid','paid','management','enforce','later exact allocation completes a partially paid installment','0314'),
  ('purchase_schedule_installments','status','paid','scheduled','management','enforce','payment reversal restores a fully reversed installment to its prior scheduled state','0314'),
  ('purchase_schedule_installments','status','paid','deferred','management','enforce','payment reversal restores a fully reversed installment to its prior deferred state','0314'),
  ('purchase_schedule_installments','status','paid','partially_paid','management','enforce','partial net reversal of a paid installment leaves it partially paid','0314'),
  ('purchase_schedule_installments','status','partially_paid','scheduled','management','enforce','payment reversal restores a fully reversed partial installment to prior scheduled state','0314'),
  ('purchase_schedule_installments','status','partially_paid','deferred','management','enforce','payment reversal restores a fully reversed partial installment to prior deferred state','0314'),
  ('purchase_schedule_installments','status',null,'scheduled','system','shadow','controlled-system arrangement copy of scheduled installment birth; measurement only','0314'),
  ('purchase_schedule_installments','status',null,'deferred','system','shadow','synthetic-arrangement measurement only: deferred birth is fixture texture because no production deferment write was located','0314'),
  ('purchase_schedule_installments','status',null,'partially_paid','system','shadow','synthetic-arrangement measurement only: partially_paid birth is fixture texture, not production birth texture','0314'),
  ('purchase_schedule_installments','status',null,'paid','system','shadow','synthetic-arrangement measurement only: paid birth is fixture texture, not production birth texture','0314'),
  ('purchase_schedule_installments','status',null,'waived_approved','system','shadow','synthetic-arrangement measurement only: waived_approved birth is fixture texture because waiver writes are unlocated','0314'),
  ('purchase_schedule_installments','status',null,'void','system','shadow','synthetic-arrangement measurement only: void birth is fixture texture because production void writes are unlocated','0314'),
  ('purchase_schedule_installments','status','scheduled','partially_paid','system','shadow','controlled-system arrangement copy of scheduled partial allocation; measurement only','0314'),
  ('purchase_schedule_installments','status','scheduled','paid','system','shadow','controlled-system arrangement copy of scheduled full allocation; measurement only','0314'),
  ('purchase_schedule_installments','status','deferred','partially_paid','system','shadow','controlled-system arrangement copy of deferred partial allocation; measurement only','0314'),
  ('purchase_schedule_installments','status','deferred','paid','system','shadow','controlled-system arrangement copy of deferred full allocation; measurement only','0314'),
  ('purchase_schedule_installments','status','partially_paid','paid','system','shadow','controlled-system arrangement copy of partial completion; measurement only','0314'),
  ('purchase_schedule_installments','status','paid','scheduled','system','shadow','controlled-system arrangement copy of reversal restoration to scheduled; measurement only','0314'),
  ('purchase_schedule_installments','status','paid','deferred','system','shadow','controlled-system arrangement copy of reversal restoration to deferred; measurement only','0314'),
  ('purchase_schedule_installments','status','paid','partially_paid','system','shadow','controlled-system arrangement copy of partial reversal to partially paid; measurement only','0314'),
  ('purchase_schedule_installments','status','partially_paid','scheduled','system','shadow','controlled-system arrangement copy of reversal restoration to scheduled; measurement only','0314'),
  ('purchase_schedule_installments','status','partially_paid','deferred','system','shadow','controlled-system arrangement copy of reversal restoration to deferred; measurement only','0314'),
  ('purchase_schedule_installments','status','scheduled','void','system','shadow','synthetic-arrangement measurement only: lifecycle simulation voids scheduled future installments; production void authority is unlocated','0314'),
  ('purchase_schedule_installments','status','deferred','void','system','shadow','synthetic-arrangement measurement only: lifecycle simulation voids deferred future installments; production void authority is unlocated','0314'),
  ('purchase_schedule_installments','status','partially_paid','void','system','shadow','synthetic-arrangement measurement only: lifecycle simulation void texture is not ratified production lifecycle','0314'),
  ('purchase_schedule_installments','status','paid','void','system','shadow','synthetic-arrangement measurement only: lifecycle simulation void texture is not ratified production lifecycle','0314'),

  -- accounting_periods: entirely uncertain/shadow. No production status write was byte-located.
  ('accounting_periods','status',null,'open','management','shadow','uncertain lifecycle hypothesis: open period birth is implied by schema and fixture/seed texture but no production write was byte-located','0314'),
  ('accounting_periods','status',null,'closing','management','shadow','uncertain lifecycle hypothesis: closing birth is not byte-verified and remains shadow-only','0314'),
  ('accounting_periods','status',null,'closed','management','shadow','uncertain lifecycle hypothesis: closed birth is not byte-verified and remains shadow-only','0314'),
  ('accounting_periods','status','open','closing','management','shadow','uncertain close lifecycle hypothesis implied by enum names; no byte-verified ceremony or actor was located','0314'),
  ('accounting_periods','status','closing','closed','management','shadow','uncertain close lifecycle hypothesis implied by enum names; no byte-verified ceremony or actor was located','0314'),
  ('accounting_periods','status',null,'open','system','shadow','synthetic arrangement and seed texture births open accounting periods; production write remains unlocated','0314'),
  ('accounting_periods','status',null,'closing','system','shadow','synthetic-arrangement measurement only: closing birth is not byte-verified production lifecycle','0314'),
  ('accounting_periods','status',null,'closed','system','shadow','synthetic-arrangement measurement only: closed birth appears in fixtures but is not byte-verified production lifecycle','0314'),
  ('accounting_periods','status','open','closing','system','shadow','uncertain close lifecycle hypothesis measured in the controlled-system arrangement lane only','0314'),
  ('accounting_periods','status','closing','closed','system','shadow','uncertain close lifecycle hypothesis measured in the controlled-system arrangement lane only','0314')
on conflict do nothing;

-- Attach the eight newly guarded batch tables. escrow_accounts remains attached by 0313
-- and is deliberately not re-created here. accounting_periods alone stays table-shadow
-- because the census marks the entire lifecycle uncertain; every other newly attached
-- table is closed-world enforce so unregistered inversion is denial.
select public.create_status_transition_guard('settlement_statements','status','enforce','batch B1 money lifecycle: draft/review approval, posting, correction, and void boundaries prevent money-record inversion','0314');
select public.create_status_transition_guard('freight_transactions','status','enforce','batch B1 freight-source lifecycle: imported evidence approval, settlement consumption, correction release, and void terminality','0314');
select public.create_status_transition_guard('journal_entries','status','enforce','batch B1 ledger lifecycle: draft posting then reversal-only correction; reversed journals are terminal evidence','0314');
select public.create_status_transition_guard('posting_batches','status','enforce','batch B1 posting lifecycle: independently approved batch posts exactly once; legacy draft/prepared texture remains shadow-only','0314');
select public.create_status_transition_guard('reconciliation_records','status','enforce','batch B1 reconciliation lifecycle: control birth, open triage, attributed exception disposition, terminal control evidence','0314');
select public.create_status_transition_guard('settlement_negative_balance_write_offs','status','enforce','batch B1 negative-balance closure lifecycle: prepared write-off completes or cancels exactly once and terminal rows remain immutable','0314');
select public.create_status_transition_guard('purchase_schedule_installments','status','enforce','batch B1 installment lifecycle: exact allocation and reversal restoration; waived and void installments are terminal','0314');
select public.create_status_transition_guard('accounting_periods','status','shadow','batch B1 uncertain close lifecycle: no byte-verified production write exists, so close/reopen texture is shadow-measured rather than ratified','0314');

-- Realign atomically with the new registry rows so lane-readable/read-only posture remains
-- catalog truth. No new runtime table privilege rows are needed: this migration attaches
-- machinery to existing governed tables and creates no new governed surface.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from public.runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;

-- Migration-internal catalog validation: D0 invoker posture, universal EXECUTE marker,
-- exact column-scoped attachments (including the pilot neighbor), expected catalog counts,
-- terminal-state closure, and absence of contractor/anonymous/any convenience edges.
do $$
declare
  attachment record;
  expected_count integer;
begin
  if (select p.prosecdef
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and oidvectortypes(p.proargtypes) = '') is not false then
    raise exception 'D0 violation: transition guard must remain SECURITY INVOKER';
  end if;

  if exists (
    select 1
      from (values ('lpos_runtime_anonymous'),('lpos_runtime_management'),('lpos_runtime_contractor'),('lpos_runtime_system')) lanes(role_name)
     where not has_function_privilege(lanes.role_name, 'public.enforce_status_transition()', 'EXECUTE')
  ) then
    raise exception 'every runtime lane must hold EXECUTE on the invoker transition guard';
  end if;

  if not exists (
    select 1
      from public.runtime_invoker_enforcement_function_policy
     where function_identity = 'public.enforce_status_transition()'
       and security_invoker_required
       and allow_management_execute
       and allow_contractor_execute
       and allow_system_execute
       and allow_anonymous_execute
  ) then
    raise exception 'invoker enforcement execution policy must mark universal lane execute and invoker necessity';
  end if;

  for attachment in
    select * from (values
      ('escrow_accounts','enforce'),
      ('settlement_statements','enforce'),
      ('freight_transactions','enforce'),
      ('journal_entries','enforce'),
      ('posting_batches','enforce'),
      ('reconciliation_records','enforce'),
      ('settlement_negative_balance_write_offs','enforce'),
      ('purchase_schedule_installments','enforce'),
      ('accounting_periods','shadow')
    ) expected(table_name, table_mode)
  loop
    if not exists (
      select 1
        from public.status_transition_guard_tables g
       where g.table_name = attachment.table_name
         and g.column_name = 'status'
         and g.enforcement_mode = attachment.table_mode
         and g.attachment_validation_state = 'validated'
    ) then
      raise exception 'transition guard table registration for % is missing, unvalidated, or has wrong mode', attachment.table_name;
    end if;

    if not exists (
      select 1
        from pg_trigger t
        join pg_class c on c.oid = t.tgrelid
        join pg_namespace tn on tn.oid = c.relnamespace
        join pg_proc p on p.oid = t.tgfoid
        join pg_namespace pn on pn.oid = p.pronamespace
       where tn.nspname = 'public'
         and c.relname = attachment.table_name
         and pn.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and p.prosecdef = false
         and not t.tgisinternal
         and position('UPDATE OF status' in pg_get_triggerdef(t.oid)) > 0
    ) then
      raise exception '% status transition guard is not attached as an invoker column-scoped trigger', attachment.table_name;
    end if;
  end loop;

  for attachment in
    select * from (values
      ('settlement_statements',24),
      ('freight_transactions',14),
      ('journal_entries',8),
      ('posting_batches',9),
      ('reconciliation_records',11),
      ('settlement_negative_balance_write_offs',8),
      ('purchase_schedule_installments',31),
      ('accounting_periods',10)
    ) counts(table_name, edge_count)
  loop
    select count(*) into expected_count
      from public.status_transition_registry r
     where r.table_name = attachment.table_name
       and r.column_name = 'status'
       and r.migration_version = '0314';
    if expected_count <> attachment.edge_count then
      raise exception 'transition registry count drift for %: expected % 0314 edges, found %', attachment.table_name, attachment.edge_count, expected_count;
    end if;
  end loop;

  if exists (
    select 1
      from public.status_transition_registry r
      join (values
        ('escrow_accounts','closed'),
        ('settlement_statements','corrected'),
        ('settlement_statements','void'),
        ('freight_transactions','void'),
        ('journal_entries','reversed'),
        ('posting_batches','posted'),
        ('posting_batches','rejected'),
        ('reconciliation_records','matched'),
        ('reconciliation_records','approved_exception'),
        ('settlement_negative_balance_write_offs','completed'),
        ('settlement_negative_balance_write_offs','cancelled'),
        ('purchase_schedule_installments','waived_approved'),
        ('purchase_schedule_installments','void'),
        ('accounting_periods','closed')
      ) terminals(table_name, terminal_status)
        on terminals.table_name = r.table_name
       and terminals.terminal_status = r.from_status
     where r.column_name = 'status'
  ) then
    raise exception 'terminal-state violation: no outgoing transition edge may be registered for a terminal money-lifecycle status';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where column_name = 'status'
       and table_name in ('settlement_statements','freight_transactions','journal_entries','posting_batches','reconciliation_records','settlement_negative_balance_write_offs','purchase_schedule_installments','accounting_periods')
       and actor_class in ('contractor','anonymous','any')
  ) then
    raise exception 'batch B1 money-core lifecycle has no contractor, anonymous, or any-lane convenience edges';
  end if;
end;
$$;
