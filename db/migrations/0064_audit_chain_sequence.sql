alter table audit_events
  add column if not exists chain_sequence bigint;

create sequence if not exists audit_events_chain_order_seq;

alter table audit_events disable trigger audit_events_append_only;

with ordered as (
  select id,row_number() over (order by created_at,id) sequence_number
    from audit_events
   where chain_sequence is null
)
update audit_events events
   set chain_sequence = ordered.sequence_number
  from ordered
 where events.id = ordered.id;

select setval('audit_events_chain_order_seq',greatest((select coalesce(max(chain_sequence),0) from audit_events),1),(select count(*) > 0 from audit_events));

alter table audit_events enable trigger audit_events_append_only;

create index if not exists audit_events_org_chain_sequence on audit_events(organization_id, chain_sequence);
