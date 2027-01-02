-- 0316_transition_guard_batch_b3.sql
--
-- Transition-guard rollout batch B3: legal execution and signature evidence. This migration
-- reuses the 0313 pilot machinery without redesign. D0 remains binding: the generic guard is
-- SECURITY INVOKER forever; no actor-discriminating transition enforcement is converted to
-- SECURITY DEFINER here or by implication.
--
-- Census source: lane-evidence/cto/transition-guard-rollout-census-2027-01-02.md. Batch B3
-- contains nineteen exact-status tables. Two census rows are deliberately not attached:
-- legal_document_templates and legal_document_versions remain UNCHECKED text copied verbatim
-- from package content (lib/legal-package.ts); the census explicitly requires domain
-- canonicalization before any guard, because guarding unconstrained text would be enforcement
-- theater. They therefore receive no trigger and no registry edge in this migration.
--
-- Byte verification posture before registration:
-- * contract_instances birth draft is the only located production write
--   (lib/actions/contracts.ts); decisive execution/termination writes were not located, so the
--   table remains shadow-only.
-- * contract_package_assemblies birth assembled is the only located production write
--   (lib/contracts/generation.ts and app/api/legal-documents/package-zip/route.ts), so it remains
--   shadow-only.
-- * legal_deadlines, legal_document_exceptions, and the mutable legal workflow definition/
--   version/instance/stage planes either have no production status write or only blocked/
--   approved-for-synthetic-modeling births in lib/legal-workflow/persistence.ts. They remain
--   shadow-only measurement attachments; this migration invents no lifecycle.
-- * signature_provider_configurations has organization-trigger/system births and test/control-
--   plane approval writes, but no byte-located production approval ceremony. It remains shadow.
-- * signature_reconciliation_runs has byte-verified running births and running -> matched/
--   mismatch/completed/provider_error reconciliation outcomes, but quarantined birth and the
--   terminal/event taxonomy remain partially unlocated. It remains shadow pending measurement.
-- * legal_document_approvals, legal_document_delivery_records, embedded_signing_sessions,
--   signature_requests, signature_envelopes, signature_envelope_recipients, and
--   signature_webhook_processing_events carry byte-verified compact production texture in
--   lib/actions/legal-documents.ts, lib/legal-workflow/signature-service.ts,
--   lib/legal-workflow/lifecycle-operations.ts, and the SECURITY DEFINER signing/webhook
--   machinery in migrations 0224/0227/0254/0302. These seven tables are enforced.
--
-- SECURITY DEFINER ceremony writes are system-actor edges by the binding 0304/0313 texture.
-- Contractor and anonymous human ceremonies do not become contractor/anonymous registry edges
-- when the database write is definer-mediated. No contractor, anonymous, or any-lane edge is
-- registered for enforced B3 tables.
--
-- Conservative arrangement posture: only the system lane receives shadow-mode nonstandard
-- birth edges for synthetic arrangement texture. Those rows are measurement hooks, not
-- production lifecycle ratifications. Enforce-mode rows below are limited to byte-verified
-- production edges.

-- ---------------- uncertain legal/contract planes: shadow measurement only ----------------

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('contract_instances','status',null,'draft','management','shadow','only byte-located production contract_instances write is management birth draft; execution lifecycle remains unlocated and uncertain','0316'),
  ('contract_instances','status',null,'draft','system','shadow','controlled system and migration arrangements may birth draft contract instances; decisive lifecycle remains unlocated and uncertain','0316'),
  ('contract_package_assemblies','status',null,'assembled','management','shadow','only byte-located production package-assembly write is birth assembled; later approval/archive/void lifecycle remains unlocated','0316'),
  ('contract_package_assemblies','status',null,'assembled','system','shadow','controlled system and migration arrangements may birth assembled package rows; later lifecycle remains unlocated','0316'),
  ('legal_workflow_definitions','status',null,'approved_for_synthetic_modeling','management','shadow','workflow foundation upsert births approved_for_synthetic_modeling; no lifecycle transition map is byte-ratified','0316'),
  ('legal_workflow_definitions','status',null,'approved_for_synthetic_modeling','system','shadow','controlled system workflow arrangement births approved_for_synthetic_modeling; no lifecycle transition map is byte-ratified','0316'),
  ('legal_workflow_versions','status',null,'approved_for_synthetic_modeling','management','shadow','workflow foundation version insert births approved_for_synthetic_modeling; no lifecycle transition map is byte-ratified','0316'),
  ('legal_workflow_versions','status',null,'approved_for_synthetic_modeling','system','shadow','controlled system workflow arrangement births approved_for_synthetic_modeling; no lifecycle transition map is byte-ratified','0316'),
  ('legal_workflow_instances','status',null,'blocked','management','shadow','workflow synchronization births blocked instances; advancement lifecycle is not byte-located','0316'),
  ('legal_workflow_instances','status',null,'blocked','system','shadow','controlled system workflow arrangement births blocked instances; advancement lifecycle is not byte-located','0316'),
  ('legal_workflow_stage_instances','status',null,'blocked','management','shadow','workflow synchronization births blocked stage instances; advancement lifecycle is not byte-located','0316'),
  ('legal_workflow_stage_instances','status',null,'blocked','system','shadow','controlled system workflow arrangement births blocked stage instances; advancement lifecycle is not byte-located','0316'),
  ('signature_provider_configurations','status',null,'pending_management_review','system','shadow','organization configuration trigger births pending_management_review; production approval path remains unlocated','0316'),
  ('signature_provider_configurations','status','pending_management_review','approved_for_sandbox','system','shadow','control-plane/test arrangement writes pending_management_review to approved_for_sandbox, but no production ceremony is byte-located','0316'),
  ('signature_provider_configurations','status','pending_management_review','approved_for_sandbox','management','shadow','management approval is the doctrinally expected actor but remains unimplemented/uncertain; measure only, never ratify','0316')
on conflict do nothing;

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select
  'signature_reconciliation_runs','status',edge.from_status,edge.to_status,actor.actor_class,'shadow',
  'byte-verified reconciliation hypothesis registered for measurement; residual quarantine/birth taxonomy uncertainty keeps the table shadow-only','0316'
from (values
  (null,'running'),
  (null,'matched'),
  (null,'completed'),
  ('running','matched'),
  ('running','mismatch'),
  ('running','completed'),
  ('running','provider_error')
) edge(from_status,to_status)
cross join (values ('management'),('system')) actor(actor_class)
where not (edge.from_status is null and edge.to_status in ('matched','completed') and actor.actor_class = 'management')
on conflict do nothing;

-- ---------------- append-only/event evidence planes: enforce births only ----------------

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('legal_document_approvals','status',null,'approved','management','enforce','management approval ceremony births approved append-only decision evidence','0316'),
  ('legal_document_approvals','status',null,'rejected','management','enforce','management approval ceremony births rejected append-only decision evidence','0316'),
  ('legal_document_approvals','status',null,'approved','system','enforce','controlled system/definer or migration arrangement may birth approved decision evidence in the same append-only shape','0316'),
  ('legal_document_approvals','status',null,'rejected','system','enforce','controlled system/definer or migration arrangement may birth rejected decision evidence in the same append-only shape','0316'),
  ('legal_document_approvals','status',null,'pending','system','shadow','synthetic-arrangement measurement only: pending birth is unlocated in production and is not ratified','0316'),
  ('legal_document_approvals','status',null,'superseded','system','shadow','synthetic-arrangement measurement only: superseded birth is unlocated in production and is not ratified','0316'),
  ('legal_document_delivery_records','status',null,'delivered','management','enforce','synthetic manual/electronic execution delivery ceremonies birth delivered evidence rows','0316'),
  ('legal_document_delivery_records','status',null,'delivered','system','enforce','definer-mediated signing completion births delivered evidence rows as system-mediated execution evidence','0316'),
  ('legal_document_delivery_records','status',null,'pending','system','shadow','synthetic-arrangement measurement only: pending delivery birth is unlocated in production and is not ratified','0316'),
  ('legal_document_delivery_records','status',null,'failed','system','shadow','synthetic-arrangement measurement only: failed delivery birth is unlocated in production and is not ratified','0316'),
  ('legal_document_delivery_records','status',null,'bounced','system','shadow','synthetic-arrangement measurement only: bounced delivery birth is unlocated in production and is not ratified','0316'),
  ('legal_document_delivery_records','status',null,'cancelled','system','shadow','synthetic-arrangement measurement only: cancelled delivery birth is unlocated in production and is not ratified','0316')
on conflict do nothing;

-- ---------------- embedded signing sessions: enforce compact lifecycle ----------------

with actors(actor_class) as (values ('management'),('system')),
     edges(from_status,to_status) as (values
       (null,'created'),
       ('created','completed'),('created','cancelled'),('created','expired'),
       ('opened','completed'),('opened','cancelled'),('opened','expired')
     )
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'embedded_signing_sessions','status',edges.from_status,edges.to_status,actors.actor_class,'enforce',
       'byte-verified embedded signing lifecycle: sessions are born created; active created/opened sessions complete, cancel, or expire; terminal states do not reopen','0316'
from actors cross join edges
on conflict do nothing;

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'embedded_signing_sessions','status',null,birth_status,'system','shadow',
       'synthetic-arrangement measurement only: non-created session births are not ratified production lifecycle edges','0316'
from (values ('opened'),('expired'),('completed'),('cancelled'),('revoked')) births(birth_status)
on conflict do nothing;

-- ---------------- signature recipients: enforce compact lifecycle ----------------

with actors(actor_class) as (values ('management'),('system')),
     edges(from_status,to_status) as (values
       (null,'created'),('created','invited'),
       ('created','signed'),('created','declined'),('created','expired'),('created','failed'),
       ('invited','signed'),('invited','declined'),('invited','expired'),('invited','failed'),
       ('viewed','signed'),('viewed','declined'),('viewed','expired'),('viewed','failed')
     )
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_envelope_recipients','status',edges.from_status,edges.to_status,actors.actor_class,'enforce',
       'byte-verified recipient lifecycle: recipients are born created, may be invited, and active created/invited/viewed recipients sign, decline, expire, or fail; signed/declined/expired/failed are terminal','0316'
from actors cross join edges
on conflict do nothing;

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_envelope_recipients','status',null,birth_status,'system','shadow',
       'synthetic-arrangement measurement only: non-created recipient births are not ratified production lifecycle edges','0316'
from (values ('invited'),('viewed'),('signed'),('declined'),('expired'),('failed')) births(birth_status)
on conflict do nothing;

-- ---------------- signature envelopes: enforce forward-rank plus terminal cascade ----------------

with actors(actor_class) as (values ('management'),('system')),
     edges(from_status,to_status) as (values
       (null,'created'),
       ('draft','sent'),('created','sent'),
       ('draft','delivered'),('created','delivered'),('sent','delivered'),
       ('draft','partially_signed'),('created','partially_signed'),('sent','partially_signed'),('delivered','partially_signed'),
       ('draft','completed'),('created','completed'),('sent','completed'),('delivered','completed'),('partially_signed','completed')
     )
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_envelopes','status',edges.from_status,edges.to_status,actors.actor_class,'enforce',
       'byte-verified envelope lifecycle: synthetic/provider envelopes are born created, draft/created send, provider or reconciliation events progress forward by rank, and active envelopes may complete','0316'
from actors cross join edges
on conflict do nothing;

with actors(actor_class) as (values ('management'),('system')),
     active_states(from_status) as (values ('draft'),('created'),('sent'),('delivered'),('partially_signed')),
     terminal_targets(to_status) as (values ('declined'),('voided'),('expired'),('failed'),('cancelled'))
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_envelopes','status',active_states.from_status,terminal_targets.to_status,actors.actor_class,'enforce',
       'byte-verified terminal cascade: every nonterminal envelope may be terminalized by decline, void, expiry, failure, or cancellation evidence; terminal envelopes never reopen','0316'
from actors cross join active_states cross join terminal_targets
on conflict do nothing;

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_envelopes','status',null,birth_status,'system','shadow',
       'synthetic-arrangement measurement only: non-created envelope births are not ratified production lifecycle edges','0316'
from (values ('draft'),('sent'),('delivered'),('partially_signed'),('completed'),('declined'),('voided'),('expired'),('failed'),('cancelled')) births(birth_status)
on conflict do nothing;

-- ---------------- signature requests: enforce send and terminal cascade ----------------

with actors(actor_class) as (values ('management'),('system')),
     edges(from_status,to_status) as (values
       (null,'draft'),
       ('draft','sent'),('pending_internal_approval','sent'),('ready_to_send','sent')
     )
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_requests','status',edges.from_status,edges.to_status,actors.actor_class,'enforce',
       'byte-verified signature-request lifecycle: requests are born draft and draft/pending_internal_approval/ready_to_send requests become sent when embedded signing starts','0316'
from actors cross join edges
on conflict do nothing;

with actors(actor_class) as (values ('management'),('system')),
     active_states(from_status) as (values ('draft'),('pending_internal_approval'),('ready_to_send'),('sent'),('in_progress')),
     terminal_targets(to_status) as (values ('declined'),('expired'),('cancelled'))
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_requests','status',active_states.from_status,terminal_targets.to_status,actors.actor_class,'enforce',
       'byte-verified request terminal cascade: nonterminal requests follow envelope decline, expiry, or cancellation; no independent completion/void/failure write is byte-located','0316'
from actors cross join active_states cross join terminal_targets
on conflict do nothing;

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select 'signature_requests','status',null,birth_status,'system','shadow',
       'synthetic-arrangement measurement only: non-draft request births are not ratified production lifecycle edges','0316'
from (values ('pending_internal_approval'),('ready_to_send'),('sent'),('in_progress'),('completed'),('declined'),('voided'),('expired'),('failed'),('cancelled')) births(birth_status)
on conflict do nothing;

-- ---------------- webhook processing evidence: enforce system-mediated births only ----------------

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('signature_webhook_processing_events','status',null,'processed','system','enforce','verified webhook ingest births processed append-only processing evidence through SECURITY DEFINER system mediation','0316'),
  ('signature_webhook_processing_events','status',null,'quarantined','system','enforce','rejected or malformed webhook ingest births quarantined append-only processing evidence through SECURITY DEFINER system mediation','0316'),
  ('signature_webhook_processing_events','status',null,'pending','system','shadow','synthetic-arrangement measurement only: pending processing-event birth is unlocated in production and is not ratified','0316'),
  ('signature_webhook_processing_events','status',null,'duplicate','system','shadow','synthetic-arrangement measurement only: duplicate processing-event birth is unlocated in production ingest texture and is not ratified','0316'),
  ('signature_webhook_processing_events','status',null,'dead_lettered','system','shadow','synthetic-arrangement measurement only: dead-letter processing-event birth is unlocated in production ingest texture and is not ratified','0316')
on conflict do nothing;

-- ---------------- attach guards ----------------

do $$
declare
  guard_row record;
begin
  for guard_row in
    select * from (values
      ('contract_instances','shadow','uncertain contract execution lifecycle: only draft birth is byte-located; measure before any enforcement adjudication'),
      ('contract_package_assemblies','shadow','uncertain package assembly lifecycle: only assembled birth is byte-located; measure before any enforcement adjudication'),
      ('legal_document_approvals','enforce','append-only legal decision evidence: approved/rejected births only; no update lifecycle exists'),
      ('legal_document_delivery_records','enforce','execution delivery evidence: delivered births only in located production ceremonies; no update lifecycle exists'),
      ('legal_document_exceptions','shadow','no production status write located; measure only and invent no lifecycle'),
      ('legal_deadlines','shadow','no production status write located; measure only and invent no lifecycle'),
      ('legal_workflow_definitions','shadow','workflow definition lifecycle is uncertain beyond synthetic-modeling birth/upsert texture'),
      ('legal_workflow_versions','shadow','workflow version lifecycle is uncertain beyond synthetic-modeling birth texture'),
      ('legal_workflow_instances','shadow','workflow instance lifecycle is uncertain beyond blocked birth/upsert texture'),
      ('legal_workflow_stage_instances','shadow','workflow stage lifecycle is uncertain beyond blocked birth texture'),
      ('embedded_signing_sessions','enforce','embedded signing evidence lifecycle: created birth; active sessions complete/cancel/expire; terminal states never reopen'),
      ('signature_requests','enforce','signature request lifecycle: draft birth; verified send and terminal cascade edges only'),
      ('signature_envelopes','enforce','signature envelope lifecycle: created birth; forward-rank progression and terminal cascade; terminal states never reopen'),
      ('signature_envelope_recipients','enforce','signature recipient lifecycle: created birth; invite then active sign/decline/expire/fail edges; terminal states never reopen'),
      ('signature_provider_configurations','shadow','provider configuration approval path is byte-unlocated despite webhook admission dependency; measure only'),
      ('signature_reconciliation_runs','shadow','reconciliation lifecycle is byte-verified in part but residual birth/quarantine taxonomy remains uncertain; measure only'),
      ('signature_webhook_processing_events','enforce','append-only webhook processing evidence: system-mediated processed/quarantined births only')
    ) guards(table_name,enforcement_mode,rationale)
  loop
    perform public.create_status_transition_guard(
      guard_row.table_name,
      'status',
      guard_row.enforcement_mode,
      guard_row.rationale,
      '0316'
    );
  end loop;
end;
$$;

-- Migration-internal catalog validation: invoker posture, exact attachment/mode coverage,
-- explicit unconstrained-text skips, terminal closure, actor discrimination, and append-only
-- event-plane shape are catalog facts. Execution atoms prove runtime polarities.
do $$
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
    with expected(table_name,enforcement_mode) as (values
      ('contract_instances','shadow'),
      ('contract_package_assemblies','shadow'),
      ('legal_document_approvals','enforce'),
      ('legal_document_delivery_records','enforce'),
      ('legal_document_exceptions','shadow'),
      ('legal_deadlines','shadow'),
      ('legal_workflow_definitions','shadow'),
      ('legal_workflow_versions','shadow'),
      ('legal_workflow_instances','shadow'),
      ('legal_workflow_stage_instances','shadow'),
      ('embedded_signing_sessions','enforce'),
      ('signature_requests','enforce'),
      ('signature_envelopes','enforce'),
      ('signature_envelope_recipients','enforce'),
      ('signature_provider_configurations','shadow'),
      ('signature_reconciliation_runs','shadow'),
      ('signature_webhook_processing_events','enforce')
    )
    select 1
      from expected
      left join public.status_transition_guard_tables actual
        on actual.table_name = expected.table_name
       and actual.column_name = 'status'
       and actual.enforcement_mode = expected.enforcement_mode
       and actual.attachment_validation_state = 'validated'
     where actual.table_name is null
  ) then
    raise exception 'batch B3 guard attachment registry does not exactly cover every expected table in its adjudicated mode';
  end if;

  if exists (
    select 1
      from public.status_transition_guard_tables
     where table_name in ('legal_document_templates','legal_document_versions')
       and column_name = 'status'
  ) then
    raise exception 'unconstrained legal document template/version status text must not receive transition guards before domain canonicalization';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where table_name in ('legal_document_templates','legal_document_versions')
       and column_name = 'status'
  ) then
    raise exception 'unconstrained legal document template/version status text must not receive registry edges before domain canonicalization';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where column_name = 'status'
       and table_name in (
         'legal_document_approvals','legal_document_delivery_records','embedded_signing_sessions',
         'signature_requests','signature_envelopes','signature_envelope_recipients','signature_webhook_processing_events'
       )
       and actor_class in ('contractor','anonymous','any')
  ) then
    raise exception 'enforced B3 legal/signature tables have no contractor, anonymous, or any-lane convenience edges';
  end if;

  if exists (
    with terminal(table_name,terminal_status) as (values
      ('embedded_signing_sessions','completed'),('embedded_signing_sessions','cancelled'),('embedded_signing_sessions','expired'),('embedded_signing_sessions','revoked'),
      ('signature_envelope_recipients','signed'),('signature_envelope_recipients','declined'),('signature_envelope_recipients','expired'),('signature_envelope_recipients','failed'),
      ('signature_envelopes','completed'),('signature_envelopes','declined'),('signature_envelopes','voided'),('signature_envelopes','expired'),('signature_envelopes','failed'),('signature_envelopes','cancelled'),
      ('signature_requests','completed'),('signature_requests','declined'),('signature_requests','voided'),('signature_requests','expired'),('signature_requests','failed'),('signature_requests','cancelled')
    )
    select 1
      from public.status_transition_registry registry
      join terminal
        on terminal.table_name = registry.table_name
       and terminal.terminal_status = registry.from_status
     where registry.column_name = 'status'
  ) then
    raise exception 'terminal legal/signature states are closed; no outgoing transition edge may exist';
  end if;

  if exists (
    select 1
      from public.status_transition_registry
     where column_name = 'status'
       and table_name in ('legal_document_approvals','legal_document_delivery_records','signature_webhook_processing_events')
       and from_status is not null
  ) then
    raise exception 'append-only B3 event evidence tables may register births only; no update transition edge may exist';
  end if;

  if not exists (
    select 1
      from public.status_transition_registry
     where table_name = 'signature_envelopes'
       and column_name = 'status'
       and from_status = 'partially_signed'
       and to_status = 'completed'
       and actor_class = 'management'
       and enforcement_mode = 'enforce'
  ) or not exists (
    select 1
      from public.status_transition_registry
     where table_name = 'embedded_signing_sessions'
       and column_name = 'status'
       and from_status = 'created'
       and to_status = 'completed'
       and actor_class = 'system'
       and enforcement_mode = 'enforce'
  ) or not exists (
    select 1
      from public.status_transition_registry
     where table_name = 'signature_envelope_recipients'
       and column_name = 'status'
       and from_status = 'invited'
       and to_status = 'signed'
       and actor_class = 'management'
       and enforcement_mode = 'enforce'
  ) then
    raise exception 'byte-ratified signature lifecycle edges missing from batch B3 registry';
  end if;
end;
$$;
