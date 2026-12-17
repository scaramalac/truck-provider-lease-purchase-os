select set_config('app.actor_type','system',true);

-- Canonical walk-away leases may use a maximum term up to three years.
-- The original transaction-input mirror predated that canon and only allowed
-- 12/18/24/30 months; keep the mirror aligned with the validated payload enum.
alter table contract_transaction_inputs
  drop constraint if exists contract_transaction_inputs_payment_term_months_check;

alter table contract_transaction_inputs
  add constraint contract_transaction_inputs_payment_term_months_check
  check (payment_term_months in (12,18,24,30,36));
