create table audit_chain_verification_state (
  organization_key text primary key,
  strict_after_sequence bigint not null check (strict_after_sequence > 0),
  created_at timestamptz not null default now()
);

insert into audit_chain_verification_state(organization_key,strict_after_sequence)
select coalesce(organization_id::text,''),coalesce(max(chain_sequence),0)+1
from audit_events
group by organization_id
on conflict(organization_key) do nothing;

alter table audit_chain_verification_state enable row level security;
alter table audit_chain_verification_state force row level security;
create policy audit_chain_verification_state_system_read on audit_chain_verification_state
  using (app_actor_type() = 'system')
  with check (app_actor_type() = 'system');

create or replace function apply_audit_chain_hash() returns trigger as $$
declare
  latest_hash text;
  canonical text;
begin
  perform pg_advisory_xact_lock(hashtextextended(coalesce(NEW.organization_id::text, 'global'), 0));
  NEW.chain_sequence := nextval('audit_events_chain_order_seq');
  select chain_hash into latest_hash
    from audit_events
    where organization_id is not distinct from NEW.organization_id
      and chain_hash is not null
    order by chain_sequence desc nulls last, created_at desc, id desc
    limit 1;
  canonical := concat_ws('|',
    coalesce(latest_hash, 'genesis'),
    coalesce(NEW.organization_id::text, ''),
    coalesce(NEW.contractor_id::text, ''),
    coalesce(NEW.actor_user_id::text, ''),
    NEW.actor_type,
    NEW.action,
    NEW.entity_type,
    coalesce(NEW.entity_id::text, ''),
    coalesce(NEW.before_hash, ''),
    coalesce(NEW.after_hash, ''),
    coalesce(NEW.request_id, ''),
    coalesce(NEW.approval_reference, ''),
    coalesce(NEW.application_version, ''),
    coalesce(NEW.business_config_version_id::text, ''),
    coalesce(NEW.contract_instance_id::text, ''),
    to_char(coalesce(NEW.created_at, now()) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
  );
  NEW.previous_chain_hash := latest_hash;
  NEW.chain_hash := encode(digest(canonical, 'sha256'), 'hex');
  return NEW;
end;
$$ language plpgsql;
