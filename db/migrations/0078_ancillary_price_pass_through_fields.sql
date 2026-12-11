alter table ancillary_service_price_versions
  add column premium_reimbursement_cents bigint not null default 0 check (premium_reimbursement_cents >= 0);

alter table financial_scenarios drop constraint financial_scenarios_status_check;
alter table financial_scenarios add constraint financial_scenarios_status_check check (status in ('active','approved','archived','superseded','deleted'));
