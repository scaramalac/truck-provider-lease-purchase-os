select set_config('app.actor_type','system',true);

alter table contract_transaction_inputs
  drop constraint if exists contract_transaction_inputs_payment_term_months_check,
  add constraint contract_transaction_inputs_payment_term_months_check check (payment_term_months in (12,18,24,30,36)),
  add column if not exists financing_provider_type text check (financing_provider_type is null or financing_provider_type in ('independent_financing_provider','equipment_group_in_house')),
  add column if not exists related_party_relationship_summary text,
  add column if not exists financing_charge_cents bigint check (financing_charge_cents is null or financing_charge_cents >= 0),
  add column if not exists nominal_annual_financing_rate_percent numeric(8,4) check (nominal_annual_financing_rate_percent is null or (nominal_annual_financing_rate_percent >= 0 and nominal_annual_financing_rate_percent <= 100)),
  add column if not exists payment_continuation_independent_of_carrier boolean;

comment on column contract_transaction_inputs.financing_provider_type is 'Structured financing-provider election. Equipment Group in-house financing remains execution-blocked pending factual related-party review and independent counsel approval.';
comment on column contract_transaction_inputs.financing_charge_cents is 'Transaction input total financing charge reconciled to scheduled payments, residual and cash price; synthetic/unapproved until management and counsel approval.';
