create table if not exists signature_webhook_rate_limits (
  rate_key text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);

alter table signature_webhook_rate_limits enable row level security;
alter table signature_webhook_rate_limits force row level security;
create policy signature_webhook_rate_limits_system_only on signature_webhook_rate_limits
  using (app_actor_type() = 'system')
  with check (app_actor_type() = 'system');

insert into signature_provider_configurations(organization_id,provider,environment,webhook_secret_ref,webhook_endpoint_identifier,status,configuration)
select o.id,'synthetic','synthetic','secret:env:SYNTHETIC_SIGNATURE_WEBHOOK_SECRET',replace(gen_random_uuid()::text,'-',''),'pending_management_review',
  jsonb_build_object('nonproductionSynthetic',true,'endpointBindingRequired',true,'secretResolution','server-side environment reference only')
from organizations o
on conflict(organization_id,provider,environment) do nothing;
