-- A financial approval remains current through positive verification/posting,
-- but not after any later correction, reversal, rejection, or supersession leaf.

create or replace function ancillary_financial_approval_current(
  p_organization_id uuid,
  p_charge_event_id uuid,
  p_approval_event_id uuid
)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  leaf_event record;
  leaf_count integer;
  approval_in_current_chain boolean;
begin
  select count(*) into leaf_count
    from public.approval_events leaf
   where leaf.organization_id=p_organization_id
     and leaf.subject_type='charge_event'
     and leaf.subject_id=p_charge_event_id
     and leaf.approval_scope='financial'
     and not exists (
       select 1
         from public.approval_events child
        where child.organization_id=leaf.organization_id
          and child.prior_event_id=leaf.id
     );
  if leaf_count<>1 then
    return false;
  end if;

  select * into leaf_event
    from public.approval_events leaf
   where leaf.organization_id=p_organization_id
     and leaf.subject_type='charge_event'
     and leaf.subject_id=p_charge_event_id
     and leaf.approval_scope='financial'
     and not exists (
       select 1
         from public.approval_events child
        where child.organization_id=leaf.organization_id
          and child.prior_event_id=leaf.id
     )
   order by leaf.created_at desc
   limit 1;

  if leaf_event.event_type not in ('approved','verified','posted') then
    return false;
  end if;

  with recursive chain as (
    select leaf_event.id,leaf_event.prior_event_id,leaf_event.event_type,0 depth
    union all
    select parent.id,parent.prior_event_id,parent.event_type,chain.depth+1
      from public.approval_events parent
      join chain on chain.prior_event_id=parent.id
     where parent.organization_id=p_organization_id
       and chain.depth<50
  )
  select bool_or(chain.id=p_approval_event_id and chain.event_type='approved')
    into approval_in_current_chain
    from chain;

  return coalesce(approval_in_current_chain,false);
end;
$$;
