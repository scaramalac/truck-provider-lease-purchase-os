-- Tighten evidence_submission_org_permission EXECUTE scope (adjudicated
-- NONBLOCKING LOW, security reviewer F1): anonymous can never legitimately
-- reach the resolver — evidence_references INSERT is restricted to
-- contractor + management + system lanes, so anonymous EXECUTE is gratuitous
-- attack surface. Flip the governed registry flag and re-align; 0231 remains
-- a frozen head and is not amended.

update public.runtime_security_definer_function_policy
   set allow_anonymous_execute=false
 where function_identity='public.evidence_submission_org_permission(uuid, uuid, text)';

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

-- Migration-internal catalog validation: the anonymous runtime role must not
-- retain EXECUTE on the evidence-submission resolver; the three lanes that
-- can submit typed evidence must retain it.
do $$
begin
  if has_function_privilege('lpos_runtime_anonymous','public.evidence_submission_org_permission(uuid, uuid, text)','EXECUTE') then
    raise exception 'anonymous runtime role must not hold EXECUTE on evidence_submission_org_permission';
  end if;
  if exists(
    select 1
      from (values ('lpos_runtime_management'),('lpos_runtime_contractor'),('lpos_runtime_system')) required(role_name)
     where not has_function_privilege(required.role_name,'public.evidence_submission_org_permission(uuid, uuid, text)','EXECUTE')
  ) then
    raise exception 'evidence-submitting lanes must retain EXECUTE on evidence_submission_org_permission';
  end if;
end;
$$;
