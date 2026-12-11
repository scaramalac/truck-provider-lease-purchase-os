update ancillary_service_price_versions
set pricing_mode = case
  when contractor_price_cents > 0 and billing_frequency = 'weekly' then 'weekly_rental'
  when contractor_price_cents > 0 and billing_frequency = 'per_transaction' then 'per_transaction'
  when contractor_price_cents > 0 and billing_frequency in ('monthly','quarterly','annual') then 'subscription'
  when contractor_price_cents > 0 then 'fixed_selling_price'
  when percentage_markup > 0 then 'cost_plus_percentage_markup'
  when target_gross_margin_percent > 0 then 'target_gross_margin'
  when authorized_compensation_percent > 0 then 'authorized_percentage_commission'
  when authorized_referral_compensation_cents > 0 then 'authorized_fixed_referral_compensation'
  when government_fee_cents > 0 or premium_reimbursement_cents > 0 then 'pass_through_only'
  else 'fixed_selling_price'
end
where pricing_mode is null;
