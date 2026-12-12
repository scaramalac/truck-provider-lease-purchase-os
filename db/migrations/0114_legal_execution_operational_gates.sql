-- Central legal execution verification for consequential operational mutations.
-- Synthetic rows are exempt by default so seed fixtures can exist; tests and synthetic UAT
-- may set app.enforce_synthetic_legal_gates=true inside the transaction to exercise the real mutation paths.

create or replace function legal_gate_enforced_for_row(p_synthetic boolean)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select (not p_synthetic)
    or coalesce(nullif(current_setting('app.enforce_synthetic_legal_gates', true), ''), 'false') = 'true'
$$;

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
       and rdi.execution_blocked = false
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

create or replace function legal_stage_execution_complete(
  p_organization_id uuid,
  p_contractor_id uuid,
  p_contract_instance_id uuid,
  p_stages text[],
  p_allow_synthetic boolean
)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  with workflow as (
    select wi.id
      from legal_workflow_instances wi
      join legal_workflow_versions wv
        on wv.id = wi.workflow_version_id
       and wv.organization_id = wi.organization_id
      join legal_workflow_definitions wd
        on wd.organization_id = wi.organization_id
       and wd.current_version_id = wv.id
     where wi.organization_id = p_organization_id
       and wi.contractor_id = p_contractor_id
       and (p_contract_instance_id is null or wi.contract_instance_id is not distinct from p_contract_instance_id)
     order by wi.created_at desc
     limit 1
  ), applicable as (
    select rdi.id
      from workflow
      join legal_required_document_instances rdi
        on rdi.workflow_instance_id = workflow.id
       and rdi.organization_id = p_organization_id
      join legal_document_manifest_entries me
        on me.id = rdi.manifest_entry_id
       and me.organization_id = rdi.organization_id
     where me.signing_stage = any(p_stages)
       and rdi.requirement_status in ('required','conditionally_required','optional')
       and me.signature_requirement in ('required','conditional')
  )
  select exists (select 1 from workflow)
     and exists (select 1 from applicable)
     and not exists (
       select 1 from applicable
        where not legal_required_document_execution_verified(p_organization_id, applicable.id, p_allow_synthetic)
     )
     and not exists (
       select 1
         from workflow
         join legal_workflow_stage_instances si
           on si.workflow_instance_id = workflow.id
          and si.organization_id = p_organization_id
        where si.stage_code = any(p_stages)
          and jsonb_array_length(si.blocking_reasons) > 0
     )
     and not exists (
       select 1
         from workflow
         join legal_document_exceptions ex
           on ex.workflow_instance_id = workflow.id
          and ex.organization_id = p_organization_id
        where ex.blocking = true
          and ex.status in ('open','acknowledged')
     )
$$;

create or replace function enforce_contract_execution_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'executed' and legal_gate_enforced_for_row(NEW.synthetic) then
    if NEW.synthetic = false then
      if NEW.counsel_approval_reference is null or NEW.executable = false then
        raise exception 'production contract execution blocked without counsel approval and executable package';
      end if;
      if not launch_gate_approved(NEW.organization_id, 'contract_execution') then
        raise exception 'production contract execution blocked by launch gate';
      end if;
    end if;
    if not legal_stage_execution_complete(
      NEW.organization_id,
      NEW.contractor_id,
      NEW.id,
      array['application_initial_disclosures','qualification_screening','program_selection_preliminary_approval','equipment_selection_due_diligence','precontract_disclosures_review','binding_agreement_execution'],
      NEW.synthetic
    ) then
      raise exception 'contract execution blocked until applicable legal documents are verified executed and delivered';
    end if;
  end if;
  return NEW;
end;
$$;

create or replace function enforce_contractor_activation_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'active' and legal_gate_enforced_for_row(NEW.synthetic) then
    if NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'production_enrollment') then
      raise exception 'production contractor activation blocked by launch gate';
    end if;
    if not legal_stage_execution_complete(
      NEW.organization_id,
      NEW.id,
      null,
      array['application_initial_disclosures','qualification_screening','program_selection_preliminary_approval','equipment_selection_due_diligence','precontract_disclosures_review','binding_agreement_execution','optional_service_elections','insurance_registration_preactivation','equipment_delivery_possession','final_contractor_activation'],
      NEW.synthetic
    ) then
      raise exception 'contractor activation blocked until the legal execution lifecycle is complete';
    end if;
  end if;
  return NEW;
end;
$$;

alter table equipment_assignments add column if not exists synthetic boolean not null default true;

create or replace function enforce_equipment_assignment_legal_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'active' and NEW.contractor_id is not null and legal_gate_enforced_for_row(NEW.synthetic) then
    if not legal_stage_execution_complete(
      NEW.organization_id,
      NEW.contractor_id,
      null,
      array['application_initial_disclosures','qualification_screening','program_selection_preliminary_approval','equipment_selection_due_diligence','precontract_disclosures_review','binding_agreement_execution','insurance_registration_preactivation','equipment_delivery_possession'],
      NEW.synthetic
    ) then
      raise exception 'equipment activation blocked until binding and delivery/possession legal documents are verified';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists equipment_assignment_legal_execution_gate on equipment_assignments;
create trigger equipment_assignment_legal_execution_gate
before insert or update of status, contractor_id on equipment_assignments
for each row execute function enforce_equipment_assignment_legal_gate();

create or replace function enforce_settlement_posting_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'posted' and legal_gate_enforced_for_row(NEW.synthetic) then
    if NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'settlement_posting') then
      raise exception 'production settlement posting blocked by launch gate';
    end if;
    if not legal_stage_execution_complete(
      NEW.organization_id,
      NEW.contractor_id,
      NEW.contract_instance_id,
      array['application_initial_disclosures','qualification_screening','precontract_disclosures_review','binding_agreement_execution'],
      NEW.synthetic
    ) then
      raise exception 'settlement posting blocked until binding legal documents and deduction authority are verified';
    end if;
  end if;
  return NEW;
end;
$$;

create or replace function enforce_settlement_line_legal_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  statement record;
begin
  if NEW.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution')
     and NEW.amount_cents < 0 then
    select ss.contractor_id,ss.contract_instance_id,ss.synthetic
      into statement
      from settlement_statements ss
     where ss.id = NEW.settlement_statement_id
       and ss.organization_id = NEW.organization_id;
    if statement.contractor_id is not null and legal_gate_enforced_for_row(statement.synthetic) then
      if NEW.line_type = 'ancillary_service_charge' then
        if not legal_stage_execution_complete(NEW.organization_id, statement.contractor_id, statement.contract_instance_id, array['binding_agreement_execution','optional_service_elections'], statement.synthetic) then
          raise exception 'ancillary deduction blocked until binding and optional-service legal authorization is verified';
        end if;
      elsif not legal_stage_execution_complete(NEW.organization_id, statement.contractor_id, statement.contract_instance_id, array['application_initial_disclosures','qualification_screening','precontract_disclosures_review','binding_agreement_execution'], statement.synthetic) then
        raise exception 'settlement deduction blocked until executed legal deduction authority is verified';
      end if;
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists settlement_line_legal_execution_gate on settlement_lines;
create trigger settlement_line_legal_execution_gate
before insert or update of line_type, amount_cents, settlement_statement_id on settlement_lines
for each row execute function enforce_settlement_line_legal_gate();

create or replace function enforce_ancillary_charge_activation() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  service_active boolean;
begin
  if (
    (tg_op = 'INSERT' and NEW.status in ('authorized','invoiced','settled','paid'))
    or (tg_op = 'UPDATE' and OLD.status = 'pending_authorization' and NEW.status = 'authorized')
  ) then
    select active into service_active
      from ancillary_service_catalog
      where id = NEW.service_catalog_id and organization_id = NEW.organization_id;
    if service_active is not true then
      raise exception 'ancillary charge authorization requires an active approved service';
    end if;
    if legal_gate_enforced_for_row(NEW.synthetic)
       and not legal_stage_execution_complete(NEW.organization_id, NEW.contractor_id, null, array['binding_agreement_execution','optional_service_elections'], NEW.synthetic) then
      raise exception 'ancillary charge authorization blocked until executed optional-service legal authorization is verified';
    end if;
  end if;
  return NEW;
end;
$$;

create or replace function enforce_title_transfer_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  schedule record;
begin
  if legal_gate_enforced_for_row(NEW.synthetic) then
    if NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'title_transfer') then
      raise exception 'production title-transfer workflow blocked by launch gate';
    end if;
    select ci.contractor_id,ps.contract_instance_id
      into schedule
      from purchase_schedules ps
      join contract_instances ci
        on ci.id = ps.contract_instance_id
       and ci.organization_id = ps.organization_id
     where ps.id = NEW.purchase_schedule_id
       and ps.organization_id = NEW.organization_id;
    if schedule.contractor_id is null
       or not legal_stage_execution_complete(NEW.organization_id, schedule.contractor_id, schedule.contract_instance_id, array['payoff_ownership_transfer'], NEW.synthetic) then
      raise exception 'title transfer blocked until payoff/ownership legal execution is verified';
    end if;
  end if;
  return NEW;
end;
$$;
