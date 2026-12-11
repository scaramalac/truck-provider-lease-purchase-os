-- Database precedence controls for incompatible ancillary pricing inputs.

select set_config('app.actor_type','system',true);

update ancillary_service_price_versions
set authorized_compensation_percent=0
where authorized_compensation_percent>0 and pricing_mode<>'authorized_percentage_commission';

update ancillary_service_price_versions
set authorized_referral_compensation_cents=0
where authorized_referral_compensation_cents>0 and pricing_mode<>'authorized_fixed_referral_compensation';

alter table ancillary_service_price_versions
  add constraint ancillary_price_mode_field_precedence check (
    (pricing_mode='cost_plus_percentage_markup' or percentage_markup=0)
    and (pricing_mode='target_gross_margin' or target_gross_margin_percent=0)
    and (pricing_mode='cost_plus_fixed_administration_fee' or fixed_administration_fee_cents=0)
    and (pricing_mode='authorized_percentage_commission' or authorized_compensation_percent=0)
    and (pricing_mode='authorized_fixed_referral_compensation' or authorized_referral_compensation_cents=0)
    and (pricing_mode not in ('cost_plus_fixed_administration_fee','cost_plus_percentage_markup','target_gross_margin','authorized_percentage_commission','authorized_fixed_referral_compensation','pass_through_only') or contractor_price_cents=0)
  );
