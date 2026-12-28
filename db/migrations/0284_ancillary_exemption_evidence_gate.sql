-- Data-plane structural control for the not_applicable exemption pathway (CTO
-- not-applicable-bypass adjudication 2026-12-28, binding specification item 2).
--
-- Mechanism repaired: eligibility_status='not_applicable' births elections ACTIVE, and
-- before this constraint any operator with election-recording permission could void the
-- nine-principal consent lattice by self-declaration with no evidence, no attribution,
-- no counsel-reviewable artifact. The application plane now refuses evidence-free
-- exemption (lib/actions/ancillary.ts), but the form is not the lattice: direct-insert
-- paths must meet the same control or the bypass re-opens at the database layer.
--
-- Scope precision per the adjudication: the constraint binds ONLY the not_applicable
-- exemption. Charge-gate triggers 0085/0087/0116 continue accepting not_applicable
-- because the birth-control is the real gate. Nothing else is weakened or altered.

create or replace function enforce_ancillary_exemption_evidence() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'active'
     and NEW.eligibility_status = 'not_applicable'
     and NEW.eligibility_evidence_document_id is null then
    raise exception 'ancillary exemption requires documented legal characterization: not_applicable elections cannot activate without eligibility_evidence_document_id';
  end if;
  return NEW;
end;
$$;

drop trigger if exists ancillary_exemption_evidence_gate on contractor_service_elections;
create trigger ancillary_exemption_evidence_gate
  before insert or update on contractor_service_elections
  for each row execute function enforce_ancillary_exemption_evidence();
