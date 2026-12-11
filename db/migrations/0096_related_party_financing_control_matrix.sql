select set_config('app.actor_type','system',true);

update legal_entities
set entity_type = 'equipment_provider_or_financing_party_unverified'
where entity_type = 'independent_equipment_lessor_unverified';

alter table conflict_of_interest_register
  add column if not exists common_ownership boolean,
  add column if not exists common_management boolean,
  add column if not exists common_control boolean,
  add column if not exists guarantee_or_credit_support boolean,
  add column if not exists financial_support boolean,
  add column if not exists family_proxy_nominee_relationship boolean,
  add column if not exists decision_independence boolean,
  add column if not exists ownership_percent numeric(5,2) check (ownership_percent is null or (ownership_percent >= 0 and ownership_percent <= 100)),
  add column if not exists evidence_source text,
  add column if not exists evidence_date date,
  add column if not exists counsel_review_status text not null default 'unreviewed' check (counsel_review_status in ('unreviewed','under_review','approved_with_controls','rejected')),
  add column if not exists execution_blocking boolean not null default true;

alter table conflict_of_interest_register
  drop constraint if exists conflict_related_party_unblock_requires_evidence;

alter table conflict_of_interest_register
  add constraint conflict_related_party_unblock_requires_evidence check (
    execution_blocking
    or (
      counsel_review_status = 'approved_with_controls'
      and evidence_document_id is not null
      and evidence_source is not null
      and evidence_date is not null
      and common_ownership is not null
      and common_management is not null
      and common_control is not null
      and guarantee_or_credit_support is not null
      and financial_support is not null
      and family_proxy_nominee_relationship is not null
      and decision_independence is not null
    )
  );

comment on column conflict_of_interest_register.execution_blocking is 'True while actual ownership, management, control, guarantee, financing-support, family/proxy/nominee, decision-independence, evidence and counsel review remain incomplete. Equipment Group independence must never be inferred from LLC separation or relocation.';
