select set_config('app.actor_type','system',true);

-- Contractor portal actors cannot directly append authoritative lifecycle evidence
-- after the 0224 write-isolation narrowing. This narrow governed function is the
-- sole contractor request-runtime path for converting a contractor-submitted
-- settlement dispute into the canonical settlement_dispute legal trigger. It is
-- deliberately not a general lifecycle-event writer: the dispute must belong to
-- the same organization/contractor transaction scope, be a settlement dispute,
-- and have been submitted by the authenticated contractor user.

create or replace function public.contractor_record_settlement_dispute_lifecycle_event(
  p_organization_id uuid,
  p_contractor_id uuid,
  p_actor_user_id uuid,
  p_dispute_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor_class text;
  v_id uuid;
begin
  select mapping.actor_class into v_actor_class
    from public.runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane='request_runtime'
     and mapping.actor_class='contractor'
   limit 1;
  if v_actor_class is null then
    raise exception 'settlement dispute lifecycle evidence requires a registered contractor request-runtime credential';
  end if;
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'settlement dispute lifecycle organization scope does not match transaction organization context';
  end if;
  if p_contractor_id is null or nullif(current_setting('app.contractor_id', true),'') is distinct from p_contractor_id::text then
    raise exception 'settlement dispute lifecycle contractor scope does not match transaction contractor context';
  end if;
  if p_actor_user_id is null or public.app_current_user_id() is distinct from p_actor_user_id then
    raise exception 'settlement dispute lifecycle actor scope does not match transaction user context';
  end if;
  if not exists (
    select 1
      from public.contractor_disputes dispute
     where dispute.organization_id=p_organization_id
       and dispute.id=p_dispute_id
       and dispute.contractor_id=p_contractor_id
       and dispute.category='settlement'
       and dispute.submitted_by=p_actor_user_id
  ) then
    raise exception 'settlement dispute lifecycle evidence requires a settlement dispute submitted by the scoped contractor user';
  end if;

  insert into public.contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
  values(
    p_organization_id,
    p_contractor_id,
    p_actor_user_id,
    'settlement_dispute',
    jsonb_build_object(
      'disputeId',p_dispute_id,
      'category','settlement',
      'operationalSource','dispute.submitted'
    )
  )
  returning id into v_id;
  return v_id;
end;
$$;

comment on function public.contractor_record_settlement_dispute_lifecycle_event(uuid, uuid, uuid, uuid) is 'Narrow contractor-scoped controlled write that converts the caller''s own settlement dispute into canonical settlement_dispute lifecycle evidence; not a general lifecycle-event writer.';

revoke execute on function public.contractor_record_settlement_dispute_lifecycle_event(uuid, uuid, uuid, uuid) from public;

insert into public.runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.contractor_record_settlement_dispute_lifecycle_event(uuid, uuid, uuid, uuid)',false,false,true,false,false,'contractor settlement-dispute lifecycle evidence is scope-validated and function-governed','0254')
on conflict(function_identity) do nothing;

do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;
