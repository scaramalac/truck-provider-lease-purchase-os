-- 0323_shadow_enforce_promotion.sql
--
-- Shadow-measurement promotion batch: eleven adjudicated shadow-mode tables become
-- enforcing closed-world transition planes. Authority: lane-evidence/cto/
-- shadow-measurement-adjudication-2027-01-02.md sections 5.1 through 5.11.
--
-- This migration is strictly monotonic in enforcement strength. It attaches no new
-- guard, removes no measurement edge, weakens no edge, and never converts actor-
-- discriminating enforcement to SECURITY DEFINER machinery. Existing shadow edges remain
-- shadow unless the adjudication byte-proves the exact production edge and this migration
-- flips that same row to enforce. Arrangement-only system shadow edges therefore remain
-- permitted-but-measured; the newly enforced closed world refuses only completely
-- unregistered edges in the invoking actor class.
--
-- Byte-verification notes carried forward from the adjudication:
-- * contractor_onboarding_tasks and contractor_compliance_records already carry their
--   complete production edge sets in enforce mode; only table mode changes here.
-- * purchase_schedules has production birth draft only. Activation/payoff transitions are
--   deliberately unregistered because the money lifecycle is unimplemented in serving
--   lanes; closed-world refusal is the correct fail-closed posture until that ceremony
--   ships and registers its edges in its own migration.
-- * contract_instances, contract_package_assemblies, and signature_reconciliation_runs
--   flip existing shadow rows rather than inserting duplicate edges. The registry unique
--   index includes coalesce(from_status,'') and actor_class, so shadow and enforce twins
--   cannot coexist for the same edge.
-- * launch_gates flips exactly the fifteen byte-reachable non-sticky management edges.
--   Sticky/dead rows and arrangement births remain shadow measurement texture.
-- * signature_reconciliation_runs narrows enforcement to the definer-mediated webhook
--   completed birth. The manual-review running plane is real code but has no production
--   route today; its running births/outcomes remain shadow until wired and ratified.

-- Promote the table modes. create_status_transition_guard is migration machinery and
-- revalidates the existing invoker trigger attachment; no trigger is duplicated.
select public.create_status_transition_guard(
  'contractor_onboarding_tasks','status','enforce',
  'adjudicated promotion 0323: production births onboarding tasks open and completes open tasks in the management lane; arrangement births remain shadow-measured',
  '0323'
);
select public.create_status_transition_guard(
  'contractor_compliance_records','status','enforce',
  'adjudicated promotion 0323: production births submitted compliance records and verifies submitted records in the management lane; arrangement births remain shadow-measured',
  '0323'
);
select public.create_status_transition_guard(
  'purchase_schedules','status','enforce',
  'adjudicated promotion 0323: production births draft purchase schedules only; unimplemented activation/payoff lifecycle remains fail-closed until shipped and registered',
  '0323'
);
select public.create_status_transition_guard(
  'contract_instances','status','enforce',
  'adjudicated promotion 0323: production births draft contract instances only; execution lifecycle is unimplemented and arrangement texture remains shadow-measured',
  '0323'
);
select public.create_status_transition_guard(
  'contract_package_assemblies','status','enforce',
  'adjudicated promotion 0323: production births assembled contract package assemblies in the management lane; no production transition exists',
  '0323'
);
select public.create_status_transition_guard(
  'equipment_acquisition_records','status','enforce',
  'adjudicated promotion 0323: production acquisition ceremony births inventory records in the management lane; arrangement placement texture remains shadow-measured',
  '0323'
);
select public.create_status_transition_guard(
  'equipment_financing_delinquency_events','status','enforce',
  'adjudicated promotion 0323: production event-type mapping births open, cured, or defaulted delinquency evidence in the management lane; no update lifecycle exists',
  '0323'
);
select public.create_status_transition_guard(
  'equipment_repossession_recovery_events','status','enforce',
  'adjudicated promotion 0323: production recovery-event recording births open counsel-review-required events in the management lane; no update lifecycle exists',
  '0323'
);
select public.create_status_transition_guard(
  'ifta_compliance_events','status','enforce',
  'adjudicated promotion 0323: production births not_started IFTA compliance events in the management lane; seed arrangement births already enforce-registered for system',
  '0323'
);
select public.create_status_transition_guard(
  'launch_gates','status','enforce',
  'adjudicated promotion 0323: the launch-gate approval pure function has exactly fifteen byte-reachable non-sticky management transitions; bootstrap births and dead/sticky texture remain shadow',
  '0323'
);
select public.create_status_transition_guard(
  'signature_reconciliation_runs','status','enforce',
  'adjudicated promotion 0323: definer-mediated webhook confirmation births completed reconciliation evidence as system; unwired manual-review running texture remains shadow',
  '0323'
);

-- Flip exactly the adjudicated pre-existing shadow edges. Each statement must update one
-- catalog row; absence means the migrated bytes diverge from the adjudication authority
-- and the migration must fail rather than improvising lifecycle truth.
do $$
declare
  v_count integer;
begin
  update public.status_transition_registry
     set enforcement_mode='enforce',
         rationale='adjudicated promotion 0323: management birth draft is the only byte-located production contract_instances status write',
         migration_version='0323',
         updated_at=now()
   where table_name='contract_instances'
     and column_name='status'
     and from_status is null
     and to_status='draft'
     and actor_class='management';
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception '0323 expected exactly one contract_instances draft management edge to promote, updated %', v_count;
  end if;

  update public.status_transition_registry
     set enforcement_mode='enforce',
         rationale='adjudicated promotion 0323: management birth assembled is the complete byte-located production package-assembly status write',
         migration_version='0323',
         updated_at=now()
   where table_name='contract_package_assemblies'
     and column_name='status'
     and from_status is null
     and to_status='assembled'
     and actor_class='management';
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception '0323 expected exactly one contract_package_assemblies assembled management edge to promote, updated %', v_count;
  end if;

  update public.status_transition_registry
     set enforcement_mode='enforce',
         rationale='adjudicated promotion 0323: definer-mediated webhook confirmation births completed reconciliation runs in the system actor lane',
         migration_version='0323',
         updated_at=now()
   where table_name='signature_reconciliation_runs'
     and column_name='status'
     and from_status is null
     and to_status='completed'
     and actor_class='system';
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception '0323 expected exactly one signature_reconciliation_runs completed system edge to promote, updated %', v_count;
  end if;

  with byte_reachable(from_status,to_status) as (
    values
      ('blocked_not_started','approved'),
      ('blocked_not_started','approved_with_conditions'),
      ('blocked_not_started','evidence_submitted'),
      ('in_progress','approved'),
      ('in_progress','approved_with_conditions'),
      ('in_progress','evidence_submitted'),
      ('rejected','approved'),
      ('rejected','approved_with_conditions'),
      ('rejected','evidence_submitted'),
      ('expired_requires_reapproval','approved'),
      ('expired_requires_reapproval','approved_with_conditions'),
      ('expired_requires_reapproval','evidence_submitted'),
      ('evidence_submitted','approved'),
      ('evidence_submitted','approved_with_conditions'),
      ('approved_with_conditions','approved')
  ), promoted as (
    update public.status_transition_registry r
       set enforcement_mode='enforce',
           rationale='adjudicated promotion 0323: byte-reachable non-sticky launch-gate approval transition computed by statusAfterApproval in the management lane',
           migration_version='0323',
           updated_at=now()
      from byte_reachable b
     where r.table_name='launch_gates'
       and r.column_name='status'
       and r.actor_class='management'
       and r.from_status=b.from_status
       and r.to_status=b.to_status
    returning r.id
  )
  select count(*) into v_count from promoted;
  if v_count <> 15 then
    raise exception '0323 expected exactly fifteen launch_gates byte-reachable management edges to promote, updated %', v_count;
  end if;
end;
$$;

-- Arrangement-measurement edge registrations measured on a true fresh-chain replica after
-- the first promotion posting. These are NOT production ratifications: byte verification of
-- lib/actions/contracts.ts and lib/legal-workflow/signature-service.ts confirms production
-- never births an executed contract instance and never births a mismatched reconciliation
-- run. The synthetic arrangement estate (purchase-payment-allocation, lifecycle-controls,
-- kpi-operating-calculations, database-foundation, execution-decision-gates and helpers)
-- arranges pre-executed contracts and mismatched reconciliation evidence directly in the
-- system actor lane because no production ceremony exists to reach those states. Under the
-- pre-promotion shadow tables these births were silently permitted-but-unregistered; the
-- promotion closed world correctly refused them. Registering them as shadow keeps them
-- permitted-but-measured arrangement texture without ratifying any production lifecycle.
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('contract_instances','status',null,'executed','system','shadow','arrangement measurement only, not production ratification: synthetic arrangement estate births pre-executed contract instances in the system lane because the production execution ceremony is unimplemented; production byte verification locates management birth draft only','0323'),
  ('signature_reconciliation_runs','status',null,'mismatch','system','shadow','arrangement measurement only, not production ratification: execution-decision probe arrangement births mismatched reconciliation evidence directly in the system lane; production webhook confirmation births completed only and the manual-review plane is unwired','0323');

-- Migration-internal catalog validation. Execution atoms prove lane polarities; this
-- block proves the promotion remained exact, non-duplicative, invoker-attached, and did
-- not widen any serving lane beyond the adjudicated edge set.
do $$
declare
  promoted_table text;
  promoted_tables constant text[] := array[
    'contractor_onboarding_tasks',
    'contractor_compliance_records',
    'purchase_schedules',
    'contract_instances',
    'contract_package_assemblies',
    'equipment_acquisition_records',
    'equipment_financing_delinquency_events',
    'equipment_repossession_recovery_events',
    'ifta_compliance_events',
    'launch_gates',
    'signature_reconciliation_runs'
  ];
begin
  if (select p.prosecdef
        from pg_proc p
        join pg_namespace n on n.oid=p.pronamespace
       where n.nspname='public'
         and p.proname='enforce_status_transition'
         and oidvectortypes(p.proargtypes)='') is not false then
    raise exception 'D0 violation: transition guard must remain SECURITY INVOKER';
  end if;

  foreach promoted_table in array promoted_tables loop
    if not exists (
      select 1
        from public.status_transition_guard_tables g
       where g.table_name=promoted_table
         and g.column_name='status'
         and g.enforcement_mode='enforce'
         and g.attachment_validation_state='validated'
         and g.migration_version='0323'
    ) then
      raise exception '% status transition guard is not promoted enforce/validated by 0323', promoted_table;
    end if;
    if not exists (
      select 1
        from pg_trigger t
        join pg_class c on c.oid=t.tgrelid
        join pg_namespace tn on tn.oid=c.relnamespace
        join pg_proc p on p.oid=t.tgfoid
        join pg_namespace pn on pn.oid=p.pronamespace
       where tn.nspname='public'
         and c.relname=promoted_table
         and pn.nspname='public'
         and p.proname='enforce_status_transition'
         and p.prosecdef=false
         and not t.tgisinternal
         and position('UPDATE OF status' in pg_get_triggerdef(t.oid)) > 0
    ) then
      raise exception '% status transition guard is not attached as a SECURITY INVOKER column-scoped trigger', promoted_table;
    end if;
  end loop;

  if (select count(*) from public.status_transition_guard_tables where table_name=any(promoted_tables) and column_name='status') <> 11 then
    raise exception '0323 promoted table surface must remain exactly eleven rows';
  end if;

  -- Exact production enforce surface after promotion. Counts include edge rows already
  -- enforce-registered by their original batch migrations plus the rows flipped above.
  if (select count(*) from public.status_transition_registry where table_name='contractor_onboarding_tasks' and actor_class='management' and enforcement_mode='enforce') <> 2
     or (select count(*) from public.status_transition_registry where table_name='contractor_compliance_records' and actor_class='management' and enforcement_mode='enforce') <> 2
     or (select count(*) from public.status_transition_registry where table_name='purchase_schedules' and actor_class='management' and enforcement_mode='enforce') <> 1
     or (select count(*) from public.status_transition_registry where table_name='contract_instances' and actor_class='management' and enforcement_mode='enforce') <> 1
     or (select count(*) from public.status_transition_registry where table_name='contract_package_assemblies' and actor_class='management' and enforcement_mode='enforce') <> 1
     or (select count(*) from public.status_transition_registry where table_name='equipment_acquisition_records' and actor_class='management' and enforcement_mode='enforce') <> 1
     or (select count(*) from public.status_transition_registry where table_name='equipment_financing_delinquency_events' and actor_class='management' and enforcement_mode='enforce') <> 3
     or (select count(*) from public.status_transition_registry where table_name='equipment_repossession_recovery_events' and actor_class='management' and enforcement_mode='enforce') <> 1
     or (select count(*) from public.status_transition_registry where table_name='ifta_compliance_events' and actor_class in ('management','system') and enforcement_mode='enforce') <> 3
     or (select count(*) from public.status_transition_registry where table_name='launch_gates' and actor_class='management' and enforcement_mode='enforce') <> 15
     or (select count(*) from public.status_transition_registry where table_name='signature_reconciliation_runs' and actor_class='system' and enforcement_mode='enforce') <> 1 then
    raise exception '0323 adjudicated enforce edge surface does not match the exact promotion counts';
  end if;

  -- No duplicate shadow/enforce twins may exist for any promoted actor edge. The unique
  -- index already forbids exact duplicates; this validation makes the semantic reason
  -- legible and catches manual catalog corruption outside the indexed birth sentinel.
  if exists (
    select 1
      from public.status_transition_registry
     where table_name=any(promoted_tables)
       and column_name='status'
     group by table_name,column_name,coalesce(from_status,''),to_status,actor_class
    having count(*) <> 1
  ) then
    raise exception '0323 promoted transition registry carries duplicate actor edges';
  end if;

  -- The adjudicated arrangement-measurement rows that must survive promotion. IFTA is
  -- intentionally absent: its arrangement births were already ratified as system enforce
  -- rows by 0315, and adding shadow rows here would weaken the newly closed world.
  if not exists (select 1 from public.status_transition_registry where table_name='contractor_onboarding_tasks' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='contractor_compliance_records' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='purchase_schedules' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='contract_instances' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='contract_package_assemblies' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='equipment_acquisition_records' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='equipment_financing_delinquency_events' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='equipment_repossession_recovery_events' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='launch_gates' and actor_class='system' and enforcement_mode='shadow')
     or not exists (select 1 from public.status_transition_registry where table_name='signature_reconciliation_runs' and actor_class='system' and enforcement_mode='shadow') then
    raise exception '0323 promotion must preserve arrangement-class system shadow measurement edges';
  end if;

  -- The two arrangement-measurement rows this migration registers must exist exactly as
  -- shadow system births; anything stronger would ratify lifecycle production bytes do not carry.
  if not exists (select 1 from public.status_transition_registry where table_name='contract_instances' and from_status is null and to_status='executed' and actor_class='system' and enforcement_mode='shadow' and migration_version='0323')
     or not exists (select 1 from public.status_transition_registry where table_name='signature_reconciliation_runs' and from_status is null and to_status='mismatch' and actor_class='system' and enforcement_mode='shadow' and migration_version='0323') then
    raise exception '0323 arrangement-measurement registrations for executed contract births and mismatched reconciliation births are missing';
  end if;
  if exists (select 1 from public.status_transition_registry where table_name='contract_instances' and to_status='executed' and enforcement_mode='enforce')
     or exists (select 1 from public.status_transition_registry where table_name='signature_reconciliation_runs' and to_status in ('matched','mismatch','provider_error') and from_status is null and enforcement_mode='enforce') then
    raise exception '0323 must not enforce arrangement-only executed/mismatch birth texture no production ceremony reaches';
  end if;

  -- Manual-review reconciliation texture remains measurement-only until wired to a
  -- production route; promoting it now would ratify unreachable texture.
  if exists (
    select 1
      from public.status_transition_registry
     where table_name='signature_reconciliation_runs'
       and enforcement_mode='enforce'
       and (from_status is not null or to_status='running')
  ) then
    raise exception '0323 must not enforce the unwired signature manual-review running plane';
  end if;
end;
$$;
