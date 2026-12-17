update signature_provider_configurations
   set webhook_secret_ref='secret:env:SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET',updated_at=now()
 where provider='synthetic' and environment='synthetic';

create or replace function ensure_synthetic_signature_provider_configuration()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  insert into signature_provider_configurations(organization_id,provider,environment,webhook_secret_ref,webhook_endpoint_identifier,status,configuration)
  values(NEW.id,'synthetic','synthetic','secret:env:SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET',replace(gen_random_uuid()::text,'-',''),'pending_management_review',
    jsonb_build_object('nonproductionSynthetic',true,'endpointBindingRequired',true,'secretResolution','organization-scoped derived server-side environment reference only'))
  on conflict(organization_id,provider,environment) do nothing;
  return NEW;
end;
$$;
