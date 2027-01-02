-- 0315_transition_guard_batch_b2.sql
--
-- Transition-guard rollout batch B2 (escrow-adjacent contractor money/services). Batch
-- assignments and byte citations are carried in
-- lane-evidence/cto/transition-guard-rollout-census-2027-01-02.md. D0 remains binding:
-- the generic guard attached here is the 0313 SECURITY INVOKER function, and no part of
-- this migration creates or converts actor-discriminating enforcement to SECURITY DEFINER.
--
-- Write-path verification posture before registration:
-- * ancillary_service_charge_events: lib/actions/ancillary.ts:604,638,663-665 and
--   lib/actions/settlements.ts:355,1083,1097,1285,1716 were read together with the final
--   0215 consent/correction trigger. One census catalog gap is corrected honestly here:
--   the byte-verified correction plane permits refunded -> reversed because reversal is
--   blocked only from pending_authorization/cancelled/reversed and the existing lifecycle
--   atom estate exercises exactly that correction chain. It is therefore registered as a
--   production correction edge, not silently omitted. No production write into paid was
--   located; paid-entry remains unregistered rather than guessed, while paid-outgoing
--   correction edges explicitly present in the correction machinery are retained.
-- * ancillary_service_financial_events: located writes birth recorded evidence only
--   (lib/actions/ancillary.ts:559,658; the 0202 hold chain). No UPDATE path exists.
-- * ancillary_service_price_versions: production births approved_for_modeling and the
--   replacement ceremony supersedes the prior approved version
--   (lib/actions/ancillary.ts:160-165). draft/pending/inactive lifecycle is not located.
-- * contractor_service_elections: contractor self-election births
--   elected_pending_activation; management birth may be elected_pending_activation,
--   active, or rejected after consent/eligibility evidence (lib/actions/ancillary.ts:415,
--   500). Cancellation is management-mediated at line 535; service-invalidation suspension
--   is the invoker system-of-record trigger in 0202/0205. The 0223 transition whitelist
--   bounds pending/active/suspended movement. legacy_evidence_required entries are migration
--   quarantine texture and remain shadow-only.
-- * rental equipment: assignment birth is active, item birth/default is available;
--   assignment writes active -> returned/damaged and item writes available -> assigned then
--   assigned -> available/damaged (lib/actions/ancillary.ts:710,714,734,738).
-- * supplemental insurance: only cancellation writes are located, from
--   draft/insurer_counsel_licensing_review_required/approved_for_modeling/active_synthetic
--   to cancelled (lib/actions/supplemental.ts:70). Birth/approval/activation writes are not
--   production-located; byte-observed synthetic seed/fixture births are explicit system arrangement authority without ratifying a production birth ceremony.
-- * ifta enrollments/events and tax filings are uncertain in the census. They are attached
--   in table-level shadow mode for measurement. No uncertain production lifecycle edge is
--   enforce-mode; the two byte-observed synthetic seed births are cataloged as system
--   arrangement authority only and their rationales say so explicitly.
--
-- Derived-exempt census rows contractor_ancillary_charge_disclosures and
-- contractor_rental_equipment_disclosures intentionally receive NO independent guard.
-- Their status columns are unchecked derived projection copies synchronized from
-- ancillary_service_charge_events and rental_equipment_assignments respectively by the
-- 0130/0304 trigger chain; independent edges would double-count the projection rather than
-- protect a lifecycle. The source-table guards above own the lifecycle.

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select edge.table_name, 'status', edge.from_status, edge.to_status, actor.actor_class, edge.enforcement_mode, edge.rationale, '0315'
from (values
  -- Ancillary charge lifecycle. Production authority is management lane-direct; the matching
  -- system rows cover controlled migration/system arrangement and any governed system-mediated
  -- execution without creating contractor, anonymous, or any-lane convenience authority.
  ('ancillary_service_charge_events', null, 'pending_authorization', 'enforce', 'charge birth is pending authorization in the ancillary charge creation ceremony'),
  ('ancillary_service_charge_events', 'pending_authorization', 'authorized', 'enforce', 'authorizeAncillaryChargeAction authorizes only pending authorization charges'),
  ('ancillary_service_charge_events', 'pending_authorization', 'cancelled', 'enforce', 'election cancellation and consent-quarantine sweeps cancel uninvoiced pending charges'),
  ('ancillary_service_charge_events', 'pending_authorization', 'held', 'enforce', 'service invalidation machinery holds pending charges pending exact resolution evidence'),
  ('ancillary_service_charge_events', 'authorized', 'invoiced', 'enforce', 'settlement draft linkage moves authorized charges to invoiced'),
  ('ancillary_service_charge_events', 'authorized', 'cancelled', 'enforce', 'election cancellation and consent-quarantine sweeps cancel uninvoiced authorized charges'),
  ('ancillary_service_charge_events', 'authorized', 'held', 'enforce', 'service invalidation machinery holds authorized charges pending exact resolution evidence'),
  ('ancillary_service_charge_events', 'authorized', 'reversed', 'enforce', 'immutable reversal evidence correction may reverse an authorized financial charge'),
  ('ancillary_service_charge_events', 'invoiced', 'settled', 'enforce', 'posting a settlement settles its invoiced ancillary charge lines'),
  ('ancillary_service_charge_events', 'invoiced', 'authorized', 'enforce', 'voiding an unposted draft settlement restores invoiced ancillary charges to authorized'),
  ('ancillary_service_charge_events', 'invoiced', 'refunded', 'enforce', 'refund correction evidence can refund an invoiced charge'),
  ('ancillary_service_charge_events', 'invoiced', 'reversed', 'enforce', 'immutable reversal evidence correction can reverse an invoiced charge'),
  ('ancillary_service_charge_events', 'settled', 'authorized', 'enforce', 'posted-settlement correction reopens settled charges only through exact reversal-chain machinery'),
  ('ancillary_service_charge_events', 'settled', 'cancelled', 'enforce', 'consent-quarantined posted-settlement correction retires settled charges as cancelled rather than silently reopening them'),
  ('ancillary_service_charge_events', 'settled', 'refunded', 'enforce', 'refund correction evidence can refund a settled charge'),
  ('ancillary_service_charge_events', 'settled', 'reversed', 'enforce', 'immutable reversal evidence correction can reverse a settled charge'),
  ('ancillary_service_charge_events', 'paid', 'authorized', 'enforce', 'posted-settlement correction machinery explicitly handles paid charges through exact reversal-chain reopening'),
  ('ancillary_service_charge_events', 'paid', 'cancelled', 'enforce', 'consent-quarantined posted-settlement correction machinery explicitly handles paid charges'),
  ('ancillary_service_charge_events', 'paid', 'refunded', 'enforce', 'refund correction evidence can refund a paid charge'),
  ('ancillary_service_charge_events', 'paid', 'reversed', 'enforce', 'immutable reversal evidence correction can reverse a paid charge'),
  ('ancillary_service_charge_events', 'refunded', 'reversed', 'enforce', 'byte-verified final 0215 correction plane permits exact reversal evidence after refund; this corrects the census omission'),
  ('ancillary_service_charge_events', 'held', 'reversed', 'enforce', 'held charges may reach terminal reversal only after exact independently approved hold-resolution evidence'),
  ('ancillary_service_charge_events', 'disputed', 'reversed', 'enforce', 'the correction plane permits reversal of disputed financial charges with exact reversal evidence'),

  -- Ancillary financial events are append-only evidence. Only recorded birth is production-located.
  ('ancillary_service_financial_events', null, 'recorded', 'enforce', 'financial correction evidence is born recorded; no update transition exists or is registered'),

  -- Price versions: production-located birth and replacement supersession only.
  ('ancillary_service_price_versions', null, 'approved_for_modeling', 'enforce', 'price version creation enters approved synthetic modeling after validation'),
  ('ancillary_service_price_versions', 'approved_for_modeling', 'superseded', 'enforce', 'creating a replacement approved price version supersedes the prior open approved version'),

  -- Contractor service elections. Contractor authority is birth-only and only into pending activation.
  ('contractor_service_elections', null, 'elected_pending_activation', 'enforce', 'contractor self-election and management consent recording birth pending activation elections'),
  ('contractor_service_elections', null, 'active', 'enforce', 'management may birth an active election only after consent and eligibility evidence'),
  ('contractor_service_elections', null, 'rejected', 'enforce', 'management may birth a rejected election when eligibility evidence requires rejection'),
  ('contractor_service_elections', 'elected_pending_activation', 'active', 'enforce', '0223 controlled whitelist permits controlled activation of pending elections'),
  ('contractor_service_elections', 'elected_pending_activation', 'suspended', 'enforce', '0223 controlled whitelist permits pending elections to enter suspension'),
  ('contractor_service_elections', 'elected_pending_activation', 'cancelled', 'enforce', 'management cancellation ceremony can cancel pending elections'),
  ('contractor_service_elections', 'elected_pending_activation', 'rejected', 'enforce', 'controlled review may reject pending elections'),
  ('contractor_service_elections', 'active', 'suspended', 'enforce', 'service invalidation machinery suspends active elections'),
  ('contractor_service_elections', 'active', 'cancelled', 'enforce', 'management cancellation ceremony can cancel active elections'),
  ('contractor_service_elections', 'suspended', 'active', 'enforce', '0223 controlled whitelist permits controlled reactivation of suspended elections'),
  ('contractor_service_elections', 'suspended', 'cancelled', 'enforce', 'management cancellation ceremony can cancel suspended elections'),

  -- Rental lifecycles byte-verified in the ancillary management actions.
  ('rental_equipment_assignments', null, 'active', 'enforce', 'rental assignment creation births an active assignment'),
  ('rental_equipment_assignments', 'active', 'returned', 'enforce', 'rental return ceremony closes active assignments as returned'),
  ('rental_equipment_assignments', 'active', 'damaged', 'enforce', 'rental return ceremony closes active assignments as damaged when return condition requires it'),
  ('rental_equipment_items', null, 'available', 'enforce', 'rental inventory creation and schema default birth available items'),
  ('rental_equipment_items', 'available', 'assigned', 'enforce', 'rental assignment moves an available item to assigned'),
  ('rental_equipment_items', 'assigned', 'available', 'enforce', 'non-damaged rental return makes an assigned item available'),
  ('rental_equipment_items', 'assigned', 'damaged', 'enforce', 'damaged rental return moves an assigned item to damaged'),

  -- Supplemental insurance cancellation is the only byte-verified production transition.
  ('supplemental_insurance_enrollments', 'draft', 'cancelled', 'enforce', 'supplemental insurance cancellation ceremony accepts draft enrollments'),
  ('supplemental_insurance_enrollments', 'insurer_counsel_licensing_review_required', 'cancelled', 'enforce', 'supplemental insurance cancellation ceremony accepts enrollments awaiting insurer/counsel/licensing review'),
  ('supplemental_insurance_enrollments', 'approved_for_modeling', 'cancelled', 'enforce', 'supplemental insurance cancellation ceremony accepts approved synthetic-modeling enrollments'),
  ('supplemental_insurance_enrollments', 'active_synthetic', 'cancelled', 'enforce', 'supplemental insurance cancellation ceremony accepts active synthetic enrollments'),

  -- IFTA compliance event birth is byte-verified even though the table remains shadow-mode
  -- because the rest of the lifecycle is uncertain.
  ('ifta_compliance_events', null, 'not_started', 'enforce', 'recordIftaComplianceEventAction births compliance events as not_started')
) as edge(table_name, from_status, to_status, enforcement_mode, rationale)
cross join (values ('management'), ('system')) as actor(actor_class)
on conflict do nothing;

-- Contractor birth-edge discrimination: the contractor lane may self-elect only into
-- pending activation. It may never birth active/rejected or mutate lifecycle state.
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('contractor_service_elections','status',null,'elected_pending_activation','contractor','enforce','contractor portal self-election births only an elected-pending-activation election after exact disclosed-terms consent','0315')
on conflict do nothing;

-- Synthetic arrangement and uncertain migration-only texture. Byte-observed seed/fixture
-- arrangement edges are explicit system enforce rows whose rationales name their arrangement
-- genus; they are never production-lifecycle ratifications. Speculative, negative-control,
-- uncertain paid-entry, and migration-quarantine transition rows deliberately remain shadow-mode
-- even where the table itself is enforcing: they preserve measurement and legacy fixture
-- coexistence without ratifying the edge as production lifecycle authority.
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('ancillary_service_charge_events','status',null,'authorized','system','enforce','synthetic settlement/accounting arrangement genus: controlled system fixtures may birth already-authorized charges for accounting integration arrangement; production birth remains pending_authorization','0315'),
  ('ancillary_service_charge_events','status',null,'reversed','system','shadow','synthetic negative-control arrangement measurement only: direct terminal insertion must remain governed by the pre-existing immutable-correction trigger and is not production birth lifecycle','0315'),
  ('ancillary_service_charge_events','status','authorized','settled','system','enforce','synthetic legacy-fixture arrangement genus: controlled system fixtures may arrange settled charges without walking invoice linkage; production settlement passes through invoiced','0315'),
  ('ancillary_service_charge_events','status','held','authorized','system','enforce','synthetic hold-resolution arrangement genus: controlled system control fixtures restore held charges to authorized only after exact independently approved evidence arrangement; no production restoration write path was byte-located','0315'),
  ('ancillary_service_charge_events','status','settled','paid','system','shadow','uncertain measurement only: enum and correction machinery know paid, but no production write into paid was byte-located','0315'),
  ('ancillary_service_charge_events','status','settled','paid','management','shadow','uncertain measurement only: enum and correction machinery know paid, but no production write into paid was byte-located','0315'),
  ('ancillary_service_financial_events','status',null,'approved','system','enforce','synthetic hold-resolution arrangement genus: controlled system fixtures may birth approved financial evidence for adjudicated hold-resolution controls; production recording births recorded evidence','0315'),
  ('ancillary_service_price_versions','status',null,'draft','system','enforce','synthetic contractor-boundary arrangement genus: controlled system fixture births a draft price version as a non-published selection decoy; production birth is approved_for_modeling','0315'),

  ('contractor_service_elections','status',null,'cancelled','system','enforce','synthetic legal-fact and immutability arrangement genus: controlled system fixtures may birth terminal cancelled elections directly at the arranged fact state; production cancellation is a transition','0315'),
  ('contractor_service_elections','status',null,'suspended','system','enforce','synthetic legal-fact filtering arrangement genus: controlled system fixtures birth suspended elections directly at the target fact state rather than walking lifecycle backwards; no production birth ceremony was byte-located','0315'),
  ('contractor_service_elections','status',null,'legacy_evidence_required','system','enforce','synthetic quarantine arrangement genus: controlled system fixtures may birth terminal legacy-evidence-quarantine elections for consent-lineage control tests; not ordinary production birth lifecycle','0315'),
  ('contractor_service_elections','status','elected_pending_activation','legacy_evidence_required','system','shadow','migration consent-lineage quarantine remediation may move pending elections to terminal legacy evidence quarantine','0315'),
  ('contractor_service_elections','status','active','legacy_evidence_required','system','shadow','migration consent-lineage quarantine remediation may move active elections to terminal legacy evidence quarantine','0315'),
  ('contractor_service_elections','status','suspended','legacy_evidence_required','system','shadow','migration consent-lineage quarantine remediation may move suspended elections to terminal legacy evidence quarantine','0315'),

  ('rental_equipment_items','status',null,'retired','system','shadow','synthetic arrangement measurement only: terminal retirement fixtures may birth retired inventory; no production retirement write was byte-located','0315'),

  ('supplemental_insurance_enrollments','status',null,'draft','system','shadow','synthetic arrangement measurement only: no production birth ceremony was byte-located','0315'),
  ('supplemental_insurance_enrollments','status',null,'insurer_counsel_licensing_review_required','system','enforce','synthetic seed arrangement genus: scripts/seed.ts births insurer/counsel/licensing-review rows; no production birth ceremony was byte-located','0315'),
  ('supplemental_insurance_enrollments','status',null,'approved_for_modeling','system','enforce','synthetic database-foundation arrangement genus: controlled system fixtures birth approved-for-modeling enrollments; no production approval or birth ceremony was byte-located','0315'),
  ('supplemental_insurance_enrollments','status',null,'active_synthetic','system','enforce','synthetic concurrency-fixture arrangement genus: controlled system fixtures birth active synthetic enrollments; no production activation or birth ceremony was byte-located','0315'),

  ('ifta_service_enrollments','status',null,'counsel_review_required','system','shadow','schema-default synthetic arrangement birth; census marks enrollment lifecycle uncertain','0315'),
  ('ifta_service_enrollments','status',null,'approved_for_modeling','system','enforce','synthetic seed arrangement genus: scripts/seed.ts births approved-for-modeling enrollments; census marks the production lifecycle uncertain and this is arrangement authority only','0315'),
  ('ifta_compliance_events','status',null,'in_preparation','system','enforce','synthetic seed arrangement genus: scripts/seed.ts births in-preparation quarterly-return events; production-located birth is not_started and advancement lifecycle is uncertain','0315')
on conflict do nothing;

-- Tax filings are deliberately shadow-only. The management update surface accepts every enum
-- target with no OLD-state restriction, so the byte-verified write texture is a complete graph
-- inside the enum. That texture is measurement input, never lifecycle ratification. Register
-- it explicitly as shadow so later scans can distinguish measured legacy texture from missing
-- registry knowledge; no row here is enforce-mode.
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'tax_compliance_filings', 'status', source_status, target_status, actor_class, 'shadow',
       'census-uncertain complete-graph write texture registered for shadow measurement only; no lifecycle edge is ratified', '0315'
from (values
  ('not_applicable'),('not_started'),('in_progress'),('filed'),('accepted'),('rejected'),('overdue'),('cancelled')
) sources(source_status)
cross join (values
  ('not_applicable'),('not_started'),('in_progress'),('filed'),('accepted'),('rejected'),('overdue'),('cancelled')
) targets(target_status)
cross join (values ('management'), ('system')) actors(actor_class)
where source_status is distinct from target_status
on conflict do nothing;

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'tax_compliance_filings', 'status', null, target_status, actor_class, 'shadow',
       'census-uncertain form-selected birth texture registered for shadow measurement only; no birth lifecycle is ratified', '0315'
from (values
  ('not_applicable'),('not_started'),('in_progress'),('filed'),('accepted'),('rejected'),('overdue'),('cancelled')
) targets(target_status)
cross join (values ('management'), ('system')) actors(actor_class)
on conflict do nothing;

-- Attach guards. High/medium byte-verified money/service lifecycles enforce their ratified
-- catalog now. Census-uncertain IFTA/tax lifecycles stay shadow-mode even though their guards
-- are attached; absence of an edge never denies while the table is shadow.
select public.create_status_transition_guard(
  'ancillary_service_charge_events', 'status', 'enforce',
  'money-adjacent ancillary charge lifecycle: pending authorization, settlement invoicing/posting, refund/reversal correction, cancellation, and terminal evidence states are byte-verified',
  '0315'
);
select public.create_status_transition_guard(
  'ancillary_service_financial_events', 'status', 'enforce',
  'ancillary financial events are append-only correction evidence born recorded; update transitions are denied by closed-world absence',
  '0315'
);
select public.create_status_transition_guard(
  'ancillary_service_price_versions', 'status', 'enforce',
  'approved synthetic-modeling price versions are superseded only by replacement version creation; unlocated lifecycle states are not ratified',
  '0315'
);
select public.create_status_transition_guard(
  'contractor_service_elections', 'status', 'enforce',
  'contractor optional-service election lifecycle is actor-discriminating: contractor birth is pending-only, controlled activation/cancellation is management/system authority, and terminal consent states cannot reopen',
  '0315'
);
select public.create_status_transition_guard(
  'rental_equipment_assignments', 'status', 'enforce',
  'rental assignment lifecycle byte-verified as active birth then returned/damaged terminal return outcomes',
  '0315'
);
select public.create_status_transition_guard(
  'rental_equipment_items', 'status', 'enforce',
  'rental item lifecycle byte-verified as available birth, assignment, and available/damaged return outcomes',
  '0315'
);
select public.create_status_transition_guard(
  'supplemental_insurance_enrollments', 'status', 'enforce',
  'supplemental insurance cancellation outcomes are byte-verified and terminal; unlocated birth/approval/activation texture remains shadow-only',
  '0315'
);
select public.create_status_transition_guard(
  'ifta_service_enrollments', 'status', 'shadow',
  'census-uncertain IFTA enrollment lifecycle attached for phase-one shadow measurement only; no uncertain edge is enforced',
  '0315'
);
select public.create_status_transition_guard(
  'ifta_compliance_events', 'status', 'shadow',
  'census-uncertain IFTA compliance lifecycle attached for phase-one shadow measurement; only not_started birth is byte-verified',
  '0315'
);
select public.create_status_transition_guard(
  'tax_compliance_filings', 'status', 'shadow',
  'census-uncertain tax filing complete-graph write texture attached for phase-one shadow measurement only; no complete-graph edge is ratified',
  '0315'
);

-- Realign runtime privileges with the new registry rows. The invoker function itself is
-- already registered universally executable by 0313; this loop keeps lane-readable registry
-- posture catalog-true after the additive catalog insertions.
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

-- Migration-internal catalog validation. This validates mechanism/catalog shape only;
-- execution atoms prove transition polarities.
do $$
declare
  enforced_table text;
  shadow_table text;
begin
  if (select p.prosecdef
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and oidvectortypes(p.proargtypes) = '') is not false then
    raise exception 'D0 violation: transition guard must remain SECURITY INVOKER';
  end if;

  foreach enforced_table in array array[
    'ancillary_service_charge_events',
    'ancillary_service_financial_events',
    'ancillary_service_price_versions',
    'contractor_service_elections',
    'rental_equipment_assignments',
    'rental_equipment_items',
    'supplemental_insurance_enrollments'
  ] loop
    if not exists (
      select 1
        from public.status_transition_guard_tables g
       where g.table_name = enforced_table
         and g.column_name = 'status'
         and g.enforcement_mode = 'enforce'
         and g.attachment_validation_state = 'validated'
    ) then
      raise exception '% status transition guard is not registered enforce/validated', enforced_table;
    end if;
    if not exists (
      select 1
        from pg_trigger t
        join pg_class c on c.oid = t.tgrelid
        join pg_namespace tn on tn.oid = c.relnamespace
        join pg_proc p on p.oid = t.tgfoid
        join pg_namespace pn on pn.oid = p.pronamespace
       where tn.nspname = 'public'
         and c.relname = enforced_table
         and pn.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and p.prosecdef = false
         and not t.tgisinternal
         and position('UPDATE OF status' in pg_get_triggerdef(t.oid)) > 0
    ) then
      raise exception '% status transition guard is not attached as a SECURITY INVOKER column-scoped trigger', enforced_table;
    end if;
  end loop;

  foreach shadow_table in array array['ifta_service_enrollments','ifta_compliance_events','tax_compliance_filings'] loop
    if not exists (
      select 1
        from public.status_transition_guard_tables
       where table_name = shadow_table
         and column_name = 'status'
         and enforcement_mode = 'shadow'
         and attachment_validation_state = 'validated'
    ) then
      raise exception '% status transition guard is not registered shadow/validated', shadow_table;
    end if;
  end loop;

  -- Derived projection tables must remain unguarded; their source tables own lifecycle truth.
  if exists (
    select 1
      from public.status_transition_guard_tables
     where table_name in ('contractor_ancillary_charge_disclosures','contractor_rental_equipment_disclosures')
  ) then
    raise exception 'derived disclosure projection tables must not receive independent transition guards';
  end if;

  -- Terminal lifecycle validation. No outgoing edge, even shadow, may exist for terminal states.
  if exists (
    select 1
      from public.status_transition_registry
     where (table_name = 'ancillary_service_charge_events' and from_status in ('cancelled','reversed'))
        or (table_name = 'contractor_service_elections' and from_status in ('cancelled','rejected','legacy_evidence_required'))
        or (table_name = 'ancillary_service_financial_events' and from_status is not null)
        or (table_name = 'ancillary_service_price_versions' and from_status = 'superseded')
        or (table_name = 'rental_equipment_assignments' and from_status in ('returned','damaged','cancelled'))
        or (table_name = 'rental_equipment_items' and from_status = 'retired')
        or (table_name = 'supplemental_insurance_enrollments' and from_status in ('cancelled','rejected'))
  ) then
    raise exception 'terminal B2 lifecycle states must not carry outgoing transition edges';
  end if;

  -- No anonymous or any-lane convenience edge exists in this batch. Contractor authority is
  -- exactly one edge: birth of a pending optional-service election.
  if exists (
    select 1
      from public.status_transition_registry
     where table_name in (
       'ancillary_service_charge_events','ancillary_service_financial_events','ancillary_service_price_versions',
       'contractor_service_elections','rental_equipment_assignments','rental_equipment_items',
       'supplemental_insurance_enrollments','ifta_service_enrollments','ifta_compliance_events','tax_compliance_filings'
     ) and actor_class in ('anonymous','any')
  ) then
    raise exception 'batch B2 must not register anonymous or any-lane convenience transition authority';
  end if;

  if (select count(*)
        from public.status_transition_registry
       where table_name = 'contractor_service_elections'
         and column_name = 'status'
         and actor_class = 'contractor') <> 1 then
    raise exception 'contractor service election contractor authority must be exactly the pending self-election birth edge';
  end if;

  -- Census-uncertain tables must not smuggle enforce-mode uncertainty into the registry.
  if exists (
    select 1
      from public.status_transition_registry r
      join public.status_transition_guard_tables g
        on g.table_name = r.table_name
       and g.column_name = r.column_name
     where g.table_name in ('ifta_service_enrollments','ifta_compliance_events','tax_compliance_filings')
       and g.enforcement_mode = 'shadow'
       and r.enforcement_mode = 'enforce'
       and not (r.table_name = 'ifta_compliance_events' and r.from_status is null and r.to_status in ('not_started','in_preparation'))
       and not (r.table_name = 'ifta_service_enrollments' and r.from_status is null and r.to_status = 'approved_for_modeling')
  ) then
    raise exception 'census-uncertain B2 lifecycle edges must remain shadow-mode except byte-observed synthetic seed birth arrangement authority';
  end if;
end;
$$;
