-- Contractor-scoped audit inserts must continue the organization's tamper-evident chain
-- even though contractors cannot read internal audit history directly.

create or replace function apply_audit_chain_hash() returns trigger
security definer
set search_path = public, pg_temp
as $$
declare
  latest_hash text;
  canonical text;
  previous_actor text;
begin
  perform pg_advisory_xact_lock(hashtextextended(coalesce(NEW.organization_id::text, 'global'), 0));
  NEW.chain_sequence := nextval('audit_events_chain_order_seq');

  previous_actor := current_setting('app.actor_type', true);
  perform set_config('app.actor_type', 'system', true);
  select chain_hash into latest_hash
    from audit_events
    where organization_id is not distinct from NEW.organization_id
      and chain_hash is not null
    order by chain_sequence desc nulls last, created_at desc, id desc
    limit 1;
  perform set_config('app.actor_type', coalesce(previous_actor, ''), true);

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
