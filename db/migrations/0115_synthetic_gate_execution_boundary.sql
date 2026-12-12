-- Synthetic lifecycle simulations may exercise operational mutation paths without resolving
-- real counsel/approval blockers. Production rows remain strictly blocked.

create or replace function legal_required_document_execution_verified(
  p_organization_id uuid,
  p_required_document_instance_id uuid,
  p_allow_synthetic boolean
)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
      from legal_required_document_instances rdi
      join executed_legal_documents eld
        on eld.required_document_instance_id = rdi.id
       and eld.organization_id = rdi.organization_id
     where rdi.organization_id = p_organization_id
       and rdi.id = p_required_document_instance_id
       and rdi.state in ('fully_executed','executed_copy_delivered','active')
       and (p_allow_synthetic or rdi.execution_blocked = false)
       and eld.independent_validation_status = 'validated'
       and (p_allow_synthetic or eld.nonbinding_synthetic = false)
       and (eld.execution_method = 'synthetic_simulation' or eld.completion_certificate_sha256 is not null)
       and exists (
         select 1
           from legal_document_delivery_records delivery
          where delivery.organization_id = eld.organization_id
            and delivery.executed_legal_document_id = eld.id
            and delivery.status = 'delivered'
       )
  )
$$;
