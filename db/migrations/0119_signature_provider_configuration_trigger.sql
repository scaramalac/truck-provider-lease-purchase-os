create or replace function ensure_synthetic_signature_provider_configuration()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  insert into signature_provider_configurations(organization_id,provider,environment,webhook_secret_ref,webhook_endpoint_identifier,status,configuration)
  values(NEW.id,'synthetic','synthetic','secret:env:SYNTHETIC_SIGNATURE_WEBHOOK_SECRET',replace(gen_random_uuid()::text,'-',''),'pending_management_review',
    jsonb_build_object('nonproductionSynthetic',true,'endpointBindingRequired',true,'secretResolution','server-side environment reference only'))
  on conflict(organization_id,provider,environment) do nothing;
  return NEW;
end;
$$;

create trigger organizations_synthetic_signature_provider_configuration
after insert on organizations
for each row execute function ensure_synthetic_signature_provider_configuration();

insert into signature_provider_configurations(organization_id,provider,environment,webhook_secret_ref,webhook_endpoint_identifier,status,configuration)
select o.id,'synthetic','synthetic','secret:env:SYNTHETIC_SIGNATURE_WEBHOOK_SECRET',replace(gen_random_uuid()::text,'-',''),'pending_management_review',
  jsonb_build_object('nonproductionSynthetic',true,'endpointBindingRequired',true,'secretResolution','server-side environment reference only')
from organizations o
on conflict(organization_id,provider,environment) do nothing;
