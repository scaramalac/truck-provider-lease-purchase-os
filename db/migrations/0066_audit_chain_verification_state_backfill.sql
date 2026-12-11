select set_config('app.actor_type','system',true);

insert into audit_chain_verification_state(organization_key,strict_after_sequence)
select coalesce(organization_id::text,''),coalesce(max(chain_sequence),0)+1
from audit_events
group by organization_id
on conflict(organization_key) do update set strict_after_sequence=greatest(audit_chain_verification_state.strict_after_sequence,excluded.strict_after_sequence);
