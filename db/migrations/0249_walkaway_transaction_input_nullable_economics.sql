select set_config('app.actor_type','system',true);

-- Walk-away leases are no-purchase-right transactions. The legacy relational
-- economics columns are meaningful only for accelerated ownership and must be
-- nullable rather than forcing false purchase-price/payment facts into a
-- walk-away payload mirror. Accelerated rows remain constrained to the
-- zero-charge/zero-residual canon for future writes.
alter table contract_transaction_inputs
  alter column purchase_price_cents drop not null,
  alter column down_payment_cents drop not null,
  alter column weekly_payment_cents drop not null,
  alter column startup_deferral_weeks drop not null,
  alter column residual_amount_cents drop not null;

alter table contract_transaction_inputs
  drop constraint if exists contract_transaction_inputs_canonical_transaction_shape;

alter table contract_transaction_inputs
  add constraint contract_transaction_inputs_canonical_transaction_shape check (
    case
      when payload->>'transactionType' = 'accelerated_lease_purchase' then
        purchase_price_cents is not null
        and down_payment_cents is not null
        and weekly_payment_cents is not null
        and startup_deferral_weeks = 2
        and residual_amount_cents = 0
        and financing_charge_cents = 0
        and nominal_annual_financing_rate_percent = 0
        and down_payment_cents <= purchase_price_cents
      when payload->>'transactionType' = 'walkaway_lease' then
        purchase_price_cents is null
        and down_payment_cents is null
        and weekly_payment_cents is null
        and startup_deferral_weeks is null
        and residual_amount_cents is null
        and financing_charge_cents is null
        and nominal_annual_financing_rate_percent is null
      else true
    end
  ) not valid;

comment on constraint contract_transaction_inputs_canonical_transaction_shape on contract_transaction_inputs is 'Canonical transaction shape: accelerated ownership mirrors exact zero-charge/zero-residual economics; no-purchase-right walk-away rows must not carry false purchase economics. NOT VALID only exempts pre-existing historical rows; new writes and updates are enforced.';
