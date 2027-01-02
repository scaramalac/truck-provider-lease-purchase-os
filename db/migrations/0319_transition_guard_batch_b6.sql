-- 0319_transition_guard_batch_b6.sql
--
-- Transition-guard rollout batch B6: performance/intelligence exact-status tail.
-- The batch follows the binding 0313 machinery without redesign and without weakening D0:
-- public.enforce_status_transition() remains SECURITY INVOKER forever. No function in this
-- migration is SECURITY DEFINER and no actor-discriminating enforcement is mediated through
-- a definer lane.
--
-- Byte verification performed before registration (app/lib server actions, performance
-- calculation machinery, migrations 0098/0099/0104/0105/0241, and seed arrangement texture):
--
-- * performance_alert_events: production update is updatePerformanceAlertEventAction
--   (lib/actions/performance-analytics.ts:39-63). It accepts acknowledged/resolved/dismissed
--   with no OLD-state predicate. Alert births in located texture are synthetic seed/system
--   arrangement births at open; no production generator ceremony was byte-located. Because
--   the source closure is uncertain, the table is shadow-only and the observed forward
--   hypotheses are shadow edges, never ratifications.
-- * performance_availability_records: the enum is a categorical availability type, not a
--   lifecycle. No status mutation write was located. It receives a shadow guard solely as
--   measurement/anti-regression texture; the two byte-observed synthetic seed births are
--   registered as arrangement-only categorical measurements and no update graph is invented.
-- * performance_coaching_plans: production birth is exactly open
--   (lib/actions/performance.ts:59-63). The update action accepts
--   in_progress/completed/verified_improvement/overdue/cancelled with no OLD-state predicate
--   (lines 71-92). Birth open is ratified; every update hypothesis remains shadow because
--   source closure is uncertain.
-- * performance_compliance_records: production update accepts the full enum target domain
--   with no OLD-state predicate (lib/actions/performance-operations.ts:136-159). No production
--   birth ceremony was located; seed/system arrangements birth completed_on_time,
--   completed_late, missed and system_outage. Shadow-only.
-- * performance_data_quality_assessments, performance_drivers,
--   performance_financial_obligations, performance_ingestion_runs and
--   performance_safety_gates: no production exact-status mutation path was located. Seed or
--   test arrangement births exist for several of these tables and are registered only as
--   system shadow births where byte-observed. Shadow-only; no lifecycle is invented.
-- * performance_qualification_statuses: production texture is event-sourced/current-record
--   insertion, not mutation. recordPerformanceQualificationStatusAction inserts a caller-
--   selected current qualification status (qualified, qualification_review_required,
--   temporarily_restricted or legally_ineligible_to_operate) and no UPDATE path exists
--   (lib/actions/performance-operations.ts:161-194). The batch adjudication is therefore
--   birth-only enforcement: all four documented management birth states are enforce edges,
--   system arrangement births are explicit enforce edges, and every status mutation is closed-world
--   denial. This does not claim one status cannot follow another in reality; the correct
--   production texture is a new event row, never mutation of prior evidence.
-- * performance_score_disputes: contractor birth is exactly submitted
--   (lib/actions/performance.ts:95-128). Management review accepts a broad target set with
--   no OLD-state predicate (lines 130-156). The contractor birth edge is ratified but the
--   table remains shadow because the review transition system is uncertain and the census
--   forbids canonizing a complete graph.
-- * performance_scorecard_policies: no exact-status production mutation was located; seed
--   arrangement births approved_for_synthetic_modeling. Shadow-only.
-- * performance_scorecard_policy_versions: this is the one mutable lifecycle in the batch
--   whose source closure is byte-exact. Production birth is draft
--   (lib/actions/performance.ts:223-227). transitionPerformancePolicyVersionAction enforces
--   in SQL: draft -> pending_management_approval, pending_management_approval ->
--   approved_for_synthetic_modeling, and draft/pending_management_approval -> rejected
--   (lines 271-313, especially the UPDATE predicate at line 304). Those edges are enforced.
--   approved_for_synthetic_modeling and rejected have no outgoing byte-verified production
--   edge in the current implementation and are terminal for this batch. Seed/test texture
--   that births an already-approved synthetic version is an explicit system arrangement
--   enforce edge, never a production ratification.
--
-- No B6 table is marked derived-exempt in the census, so there is no derived-projection skip.
-- The semantic-category uncertainty is handled conservatively by shadow attachment rather
-- than by exemption or by inventing lifecycle edges.

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  -- performance_alert_events: synthetic/system birth plus uncertain management update hypotheses.
  ('performance_alert_events','status',null,'open','system','shadow','synthetic-arrangement measurement only: seed/system texture births open alert events; no production generator ceremony was byte-located','0319'),
  ('performance_alert_events','status','open','acknowledged','management','shadow','uncertain hypothesis: alert review accepts acknowledged without an OLD-state predicate; measure before any ratification','0319'),
  ('performance_alert_events','status','open','resolved','management','shadow','uncertain hypothesis: alert review accepts resolved with resolution evidence but without an OLD-state predicate','0319'),
  ('performance_alert_events','status','open','dismissed','management','shadow','uncertain hypothesis: alert review accepts dismissed with resolution evidence but without an OLD-state predicate','0319'),
  ('performance_alert_events','status','acknowledged','resolved','management','shadow','uncertain hypothesis: acknowledged alerts can be resolved under the unconstrained production update texture','0319'),
  ('performance_alert_events','status','acknowledged','dismissed','management','shadow','uncertain hypothesis: acknowledged alerts can be dismissed under the unconstrained production update texture','0319'),

  -- performance_availability_records: categorical seed births only; no lifecycle/update graph invented.
  ('performance_availability_records','status',null,'planned_home_time','system','shadow','synthetic performance-seed arrangement genus: seed births planned_home_time categorical availability records; no production status mutation was byte-located and no lifecycle is ratified','0319'),
  ('performance_availability_records','status',null,'carrier_delay','system','shadow','synthetic performance-seed arrangement genus: seed births carrier_delay categorical availability records; no production status mutation was byte-located and no lifecycle is ratified','0319'),

  -- performance_coaching_plans: exact open birth; uncertain forward-plan hypotheses.
  ('performance_coaching_plans','status',null,'open','management','enforce','production coaching-plan creation inserts exactly open in createPerformanceCoachingPlanAction','0319'),
  ('performance_coaching_plans','status',null,'open','system','enforce','controlled system and migration arrangements may birth the same open coaching-plan initial state','0319'),
  ('performance_coaching_plans','status',null,'verified_improvement','system','shadow','synthetic-arrangement measurement only: performance seed births one verified_improvement coaching exemplar; not a ratified production birth','0319'),
  ('performance_coaching_plans','status','open','in_progress','management','shadow','uncertain hypothesis: coaching review target is accepted without an OLD-state predicate','0319'),
  ('performance_coaching_plans','status','open','completed','management','shadow','uncertain hypothesis: coaching completion target is accepted without an OLD-state predicate','0319'),
  ('performance_coaching_plans','status','open','verified_improvement','management','shadow','uncertain hypothesis: verified-improvement target is accepted without an OLD-state predicate','0319'),
  ('performance_coaching_plans','status','open','overdue','management','shadow','uncertain hypothesis: overdue target is accepted without an OLD-state predicate','0319'),
  ('performance_coaching_plans','status','open','cancelled','management','shadow','uncertain hypothesis: cancellation target is accepted without an OLD-state predicate','0319'),
  ('performance_coaching_plans','status','in_progress','completed','management','shadow','uncertain hypothesis: in-progress coaching can complete under the unconstrained production update texture','0319'),
  ('performance_coaching_plans','status','in_progress','verified_improvement','management','shadow','uncertain hypothesis: in-progress coaching can reach verified improvement under the unconstrained production update texture','0319'),
  ('performance_coaching_plans','status','in_progress','overdue','management','shadow','uncertain hypothesis: in-progress coaching can become overdue under the unconstrained production update texture','0319'),
  ('performance_coaching_plans','status','in_progress','cancelled','management','shadow','uncertain hypothesis: in-progress coaching can be cancelled under the unconstrained production update texture','0319'),

  -- performance_compliance_records: seed/system births and uncertain management review hypotheses.
  ('performance_compliance_records','status',null,'completed_on_time','system','shadow','synthetic-arrangement measurement only: performance seed births completed_on_time compliance records; no production birth ceremony was byte-located','0319'),
  ('performance_compliance_records','status',null,'completed_late','system','shadow','synthetic-arrangement measurement only: performance seed births completed_late compliance records; no production birth ceremony was byte-located','0319'),
  ('performance_compliance_records','status',null,'missed','system','shadow','synthetic-arrangement measurement only: performance seed births missed compliance records; no production birth ceremony was byte-located','0319'),
  ('performance_compliance_records','status',null,'system_outage','system','shadow','synthetic-arrangement measurement only: performance seed births system_outage compliance records; no production birth ceremony was byte-located','0319'),
  ('performance_compliance_records','status','pending','completed_on_time','management','shadow','uncertain hypothesis: compliance review accepts completed_on_time without an OLD-state predicate','0319'),
  ('performance_compliance_records','status','pending','completed_late','management','shadow','uncertain hypothesis: compliance review accepts completed_late without an OLD-state predicate','0319'),
  ('performance_compliance_records','status','pending','missed','management','shadow','uncertain hypothesis: compliance review accepts missed without an OLD-state predicate','0319'),
  ('performance_compliance_records','status','pending','exempt','management','shadow','uncertain hypothesis: compliance review accepts exempt without an OLD-state predicate','0319'),
  ('performance_compliance_records','status','pending','system_outage','management','shadow','uncertain hypothesis: compliance review accepts system_outage without an OLD-state predicate','0319'),
  ('performance_compliance_records','status','pending','not_applicable','management','shadow','uncertain hypothesis: compliance review accepts not_applicable without an OLD-state predicate','0319'),
  ('performance_compliance_records','status','pending','under_review','management','shadow','uncertain hypothesis: compliance review accepts under_review without an OLD-state predicate','0319'),

  -- Sparse arrangement-only births byte-observed in seed/test texture. None is a production lifecycle ratification.
  ('performance_drivers','status',null,'active','system','shadow','synthetic-arrangement measurement only: seed/test texture births active performance drivers; no production status write was byte-located','0319'),
  ('performance_financial_obligations','status',null,'paid_on_time','system','shadow','synthetic-arrangement measurement only: performance seed births paid_on_time obligations; no production exact-status write was byte-located','0319'),
  ('performance_financial_obligations','status',null,'overdue','system','shadow','synthetic-arrangement measurement only: performance seed births overdue obligations; no production exact-status write was byte-located','0319'),
  ('performance_financial_obligations','status',null,'deferred_approved','system','shadow','synthetic-arrangement measurement only: performance seed births deferred_approved obligations; no production exact-status write was byte-located','0319'),
  ('performance_financial_obligations','status',null,'carrier_error','system','shadow','synthetic-arrangement measurement only: performance seed births carrier_error obligations; no production exact-status write was byte-located','0319'),
  ('performance_financial_obligations','status',null,'not_contractually_due','system','shadow','synthetic-arrangement measurement only: performance seed births not_contractually_due obligations; no production exact-status write was byte-located','0319'),
  ('performance_ingestion_runs','status',null,'completed','system','shadow','synthetic-arrangement measurement only: performance seed births completed ingestion-run evidence; no application mutation was byte-located','0319'),
  ('performance_safety_gates','status',null,'active','system','shadow','synthetic-arrangement measurement only: performance seed births active safety gates; no production exact-status write was byte-located','0319'),

  -- performance_qualification_statuses: event-sourced/current-record birth-only enforcement.
  ('performance_qualification_statuses','status',null,'qualified','management','enforce','production screening review records a new qualified qualification-status event row; mutation is not the production texture','0319'),
  ('performance_qualification_statuses','status',null,'qualification_review_required','management','enforce','production screening review records a new qualification_review_required event row; mutation is not the production texture','0319'),
  ('performance_qualification_statuses','status',null,'temporarily_restricted','management','enforce','production screening review records a new temporarily_restricted event row; mutation is not the production texture','0319'),
  ('performance_qualification_statuses','status',null,'legally_ineligible_to_operate','management','enforce','production screening review records a new legally_ineligible_to_operate event row with compliance authority; mutation is not the production texture','0319'),
  ('performance_qualification_statuses','status',null,'qualified','system','enforce','synthetic performance-seed and migration-fixture arrangement genus: controlled system arrangements may birth qualified event rows; never a separate production system ceremony ratification','0319'),
  ('performance_qualification_statuses','status',null,'qualification_review_required','system','enforce','synthetic performance-seed and migration-fixture arrangement genus: controlled system arrangements may birth qualification_review_required event rows; never a separate production system ceremony ratification','0319'),
  ('performance_qualification_statuses','status',null,'temporarily_restricted','system','enforce','synthetic migration-fixture arrangement genus: controlled system arrangements may birth temporarily_restricted event rows; never a separate production system ceremony ratification','0319'),
  ('performance_qualification_statuses','status',null,'legally_ineligible_to_operate','system','enforce','synthetic migration-fixture arrangement genus: controlled system arrangements may birth legally_ineligible_to_operate event rows; never a separate production system ceremony ratification','0319'),

  -- performance_score_disputes: exact contractor birth; uncertain management review hypotheses.
  ('performance_score_disputes','status',null,'submitted','contractor','enforce','contractor portal dispute submission births exactly submitted in submitPerformanceDisputeAction','0319'),
  ('performance_score_disputes','status',null,'submitted','system','shadow','synthetic-arrangement measurement only: controlled system arrangements may birth submitted dispute rows for fixture texture','0319'),
  ('performance_score_disputes','status','submitted','acknowledged','management','shadow','uncertain hypothesis: dispute review accepts acknowledged without an OLD-state predicate','0319'),
  ('performance_score_disputes','status','submitted','initial_review','management','shadow','uncertain hypothesis: dispute review accepts initial_review without an OLD-state predicate','0319'),
  ('performance_score_disputes','status','acknowledged','initial_review','management','shadow','uncertain hypothesis: acknowledged disputes can enter initial review under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','acknowledged','complex_extension','management','shadow','uncertain hypothesis: acknowledged disputes can enter complex extension under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','initial_review','complex_extension','management','shadow','uncertain hypothesis: initial-review disputes can enter complex extension under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','initial_review','decision_issued','management','shadow','uncertain hypothesis: initial-review disputes can receive a decision under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','complex_extension','decision_issued','management','shadow','uncertain hypothesis: complex-extension disputes can receive a decision under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','decision_issued','appeal_review','management','shadow','uncertain hypothesis: decision-issued disputes can enter appeal review under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','decision_issued','resolved_corrected','management','shadow','uncertain hypothesis: decision-issued disputes can resolve corrected under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','decision_issued','resolved_unchanged','management','shadow','uncertain hypothesis: decision-issued disputes can resolve unchanged under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','appeal_review','resolved_corrected','management','shadow','uncertain hypothesis: appeal-review disputes can resolve corrected under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','appeal_review','resolved_unchanged','management','shadow','uncertain hypothesis: appeal-review disputes can resolve unchanged under the unconstrained production update texture','0319'),
  ('performance_score_disputes','status','appeal_review','closed','management','shadow','uncertain hypothesis: appeal-review disputes can close under the unconstrained production update texture','0319'),

  -- performance_scorecard_policies: arrangement-only births; production status mutation unlocated.
  ('performance_scorecard_policies','status',null,'draft','system','shadow','synthetic-arrangement measurement only: schema/default arrangement texture may birth draft policy headers; production status mutation was not byte-located','0319'),
  ('performance_scorecard_policies','status',null,'approved_for_synthetic_modeling','system','shadow','synthetic-arrangement measurement only: seed/test texture births approved_for_synthetic_modeling policy headers; not a ratified production lifecycle edge','0319'),

  -- performance_scorecard_policy_versions: byte-exact mutable lifecycle, enforced.
  ('performance_scorecard_policy_versions','status',null,'draft','management','enforce','production policy draft creation inserts exactly draft in createPerformancePolicyDraftAction','0319'),
  ('performance_scorecard_policy_versions','status',null,'draft','system','enforce','controlled system and migration arrangements may birth draft policy versions so lifecycle walks start from the same initial state','0319'),
  ('performance_scorecard_policy_versions','status','draft','pending_management_approval','management','enforce','production submit transition is byte-constrained to draft -> pending_management_approval','0319'),
  ('performance_scorecard_policy_versions','status','draft','pending_management_approval','system','enforce','controlled system arrangement lifecycle walk uses the same byte-constrained submit edge','0319'),
  ('performance_scorecard_policy_versions','status','pending_management_approval','approved_for_synthetic_modeling','management','enforce','production synthetic approval transition is byte-constrained to pending_management_approval -> approved_for_synthetic_modeling with independent approval','0319'),
  ('performance_scorecard_policy_versions','status','pending_management_approval','approved_for_synthetic_modeling','system','enforce','controlled system arrangement lifecycle walk uses the same byte-constrained synthetic approval edge','0319'),
  ('performance_scorecard_policy_versions','status','draft','rejected','management','enforce','production rejection transition is byte-constrained for draft policy versions','0319'),
  ('performance_scorecard_policy_versions','status','draft','rejected','system','enforce','controlled system arrangement lifecycle walk uses the same byte-constrained draft rejection edge','0319'),
  ('performance_scorecard_policy_versions','status','pending_management_approval','rejected','management','enforce','production rejection transition is byte-constrained for pending-management-approval policy versions','0319'),
  ('performance_scorecard_policy_versions','status','pending_management_approval','rejected','system','enforce','controlled system arrangement lifecycle walk uses the same byte-constrained pending rejection edge','0319'),
  ('performance_scorecard_policy_versions','status',null,'approved_for_synthetic_modeling','system','enforce','synthetic performance-seed arrangement genus: seed/test texture births already-approved policy versions for synthetic modeling fixtures; never a ratified production birth edge','0319')
on conflict do nothing;

select public.create_status_transition_guard(
  'performance_alert_events', 'status', 'shadow',
  'B6 shadow measurement: alert event update target set is byte-located but source closure is uncertain; do not canonize unconstrained management writes',
  '0319'
);
select public.create_status_transition_guard(
  'performance_availability_records', 'status', 'shadow',
  'B6 shadow measurement: availability status is categorical rather than an adjudicated lifecycle; no graph invented',
  '0319'
);
select public.create_status_transition_guard(
  'performance_coaching_plans', 'status', 'shadow',
  'B6 shadow measurement: open birth is byte-exact but coaching update source closure is uncertain',
  '0319'
);
select public.create_status_transition_guard(
  'performance_compliance_records', 'status', 'shadow',
  'B6 shadow measurement: compliance review accepts full target enum without OLD-state predicate; requires adjudication before enforcement',
  '0319'
);
select public.create_status_transition_guard(
  'performance_data_quality_assessments', 'status', 'shadow',
  'B6 shadow measurement: no production exact-status write located and derivation/projection semantics require adjudication',
  '0319'
);
select public.create_status_transition_guard(
  'performance_drivers', 'status', 'shadow',
  'B6 shadow measurement: no production status write located; driver lifecycle semantics unresolved',
  '0319'
);
select public.create_status_transition_guard(
  'performance_financial_obligations', 'status', 'shadow',
  'B6 shadow measurement: financial-rights status semantics are important but no production exact-status write was located',
  '0319'
);
select public.create_status_transition_guard(
  'performance_ingestion_runs', 'status', 'shadow',
  'B6 shadow measurement: ingestion-run rows appear event/terminal in nature but no application mutation was byte-verified',
  '0319'
);
select public.create_status_transition_guard(
  'performance_qualification_statuses', 'status', 'enforce',
  'B6 event-sourced posture: qualification statuses are new current-record evidence rows, never mutated lifecycle state; birth-only enforce',
  '0319'
);
select public.create_status_transition_guard(
  'performance_safety_gates', 'status', 'shadow',
  'B6 shadow measurement: no production exact-status write located; safety-gate lifecycle requires adjudication',
  '0319'
);
select public.create_status_transition_guard(
  'performance_score_disputes', 'status', 'shadow',
  'B6 shadow measurement: contractor submitted birth is exact but management review source closure is uncertain',
  '0319'
);
select public.create_status_transition_guard(
  'performance_scorecard_policies', 'status', 'shadow',
  'B6 shadow measurement: policy header/version synchronization semantics uncertain and no exact-status production mutation was located',
  '0319'
);
select public.create_status_transition_guard(
  'performance_scorecard_policy_versions', 'status', 'enforce',
  'B6 enforce: byte-exact draft -> pending_management_approval -> approved_for_synthetic_modeling and draft/pending -> rejected lifecycle',
  '0319'
);

-- Migration-internal catalog validation. This validates mechanism presence, mode honesty,
-- actor discrimination, and terminal/event-sourced shape. Execution atoms prove polarities.
do $$
declare
  expected_table record;
begin
  for expected_table in
    select *
      from (values
        ('performance_alert_events','shadow'),
        ('performance_availability_records','shadow'),
        ('performance_coaching_plans','shadow'),
        ('performance_compliance_records','shadow'),
        ('performance_data_quality_assessments','shadow'),
        ('performance_drivers','shadow'),
        ('performance_financial_obligations','shadow'),
        ('performance_ingestion_runs','shadow'),
        ('performance_qualification_statuses','enforce'),
        ('performance_safety_gates','shadow'),
        ('performance_score_disputes','shadow'),
        ('performance_scorecard_policies','shadow'),
        ('performance_scorecard_policy_versions','enforce')
      ) expected(table_name, enforcement_mode)
  loop
    if not exists (
      select 1
        from public.status_transition_guard_tables g
       where g.table_name = expected_table.table_name
         and g.column_name = 'status'
         and g.enforcement_mode = expected_table.enforcement_mode
         and g.attachment_validation_state = 'validated'
         and g.migration_version = '0319'
    ) then
      raise exception 'B6 guard registration missing or wrong mode for %', expected_table.table_name;
    end if;

    if not exists (
      select 1
        from pg_trigger t
        join pg_class c on c.oid = t.tgrelid
        join pg_namespace tn on tn.oid = c.relnamespace
        join pg_proc p on p.oid = t.tgfoid
        join pg_namespace pn on pn.oid = p.pronamespace
       where tn.nspname = 'public'
         and c.relname = expected_table.table_name
         and pn.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and p.prosecdef = false
         and not t.tgisinternal
         and position('UPDATE OF status' in pg_get_triggerdef(t.oid)) > 0
    ) then
      raise exception 'B6 status transition guard is not attached as an invoker column-scoped trigger for %', expected_table.table_name;
    end if;
  end loop;

  if (select count(*)
        from public.status_transition_guard_tables
       where migration_version = '0319'
         and column_name = 'status') <> 13 then
    raise exception 'B6 must guard exactly thirteen performance exact-status tables';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where migration_version = '0319'
       and actor_class = 'any'
  ) then
    raise exception 'B6 registers no any-lane convenience edges';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where migration_version = '0319'
       and table_name in ('performance_qualification_statuses','performance_scorecard_policy_versions')
       and actor_class in ('contractor','anonymous','any')
  ) then
    raise exception 'B6 enforced performance tables have no contractor, anonymous, or any-lane edges';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where migration_version = '0319'
       and table_name = 'performance_qualification_statuses'
       and column_name = 'status'
       and from_status is not null
  ) then
    raise exception 'qualification statuses are event-sourced birth-only rows; no update edge may exist';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where migration_version = '0319'
       and table_name = 'performance_scorecard_policy_versions'
       and column_name = 'status'
       and from_status in ('approved_for_synthetic_modeling','rejected')
  ) then
    raise exception 'approved/rejected performance policy versions are terminal in the byte-verified B6 lifecycle';
  end if;

  if (
    select count(*)
      from public.status_transition_registry
     where migration_version = '0319'
       and table_name = 'performance_scorecard_policy_versions'
       and column_name = 'status'
       and enforcement_mode = 'enforce'
  ) <> 11 then
    raise exception 'performance policy-version enforce catalog must contain exactly the five byte-exact edges for management and system plus the synthetic arrangement birth edge';
  end if;

  if (
    select count(*)
      from public.status_transition_registry
     where migration_version = '0319'
       and table_name = 'performance_qualification_statuses'
       and column_name = 'status'
       and enforcement_mode = 'enforce'
  ) <> 8 then
    raise exception 'qualification-status enforce catalog must contain exactly four management production birth edges and four system arrangement birth edges';
  end if;
end;
$$;
