-- Require all approval domains appropriate to each consequential launch gate.

create or replace function launch_gate_required_domains(p_code text)
returns text[]
language sql
immutable
as $$
  select case p_code
    when 'contract_execution' then array['legal','business']
    when 'settlement_posting' then array['financial','business']
    when 'escrow_contributions' then array['legal','financial']
    when 'escrow_disbursements' then array['financial','business']
    when 'bank_payments' then array['financial','technical']
    when 'title_transfer' then array['legal','financial']
    when 'production_enrollment' then array['legal','financial','technical','business']
    else array['business']
  end::text[]
$$;

create or replace function launch_gate_approved(p_organization_id uuid, p_code text)
returns boolean
language sql
stable
as $$
  select not exists (
    select 1
    from unnest(launch_gate_required_domains(p_code)) required_domain
    where not exists (
      select 1 from launch_gate_approvals lga
      join launch_gates lg on lg.id = lga.launch_gate_id and lg.organization_id = lga.organization_id
      where lg.organization_id = p_organization_id
        and lg.code = p_code
        and lga.approver_role = required_domain
        and lga.status = 'approved'
        and (lga.expires_at is null or lga.expires_at > now())
        and (lga.evidence_document_id is not null or lga.artifact_hash is not null)
    )
  )
$$;

create or replace function enforce_launch_approval_separation()
returns trigger
language plpgsql
as $$
declare
  evidence_uploader uuid;
begin
  if NEW.evidence_document_id is not null then
    select uploaded_by into evidence_uploader from document_objects where id = NEW.evidence_document_id and organization_id = NEW.organization_id;
    if evidence_uploader is not null and NEW.approver_user_id = evidence_uploader then
      raise exception 'separation of duties violation: evidence uploader cannot approve the same launch gate evidence';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger launch_gate_approval_separation
before insert or update on launch_gate_approvals
for each row execute function enforce_launch_approval_separation();
