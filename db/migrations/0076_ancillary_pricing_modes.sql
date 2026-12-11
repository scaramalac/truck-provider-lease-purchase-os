alter table ancillary_service_price_versions
  add column pricing_mode text check (pricing_mode in (
    'fixed_selling_price','cost_plus_fixed_administration_fee','cost_plus_percentage_markup','target_gross_margin',
    'authorized_percentage_commission','authorized_fixed_referral_compensation','pass_through_only','subscription',
    'per_mile','usage_based','per_transaction','weekly_rental'
  ));

do $$
declare constraint_name text;
begin
  select conname into constraint_name from pg_constraint
  where conrelid='ancillary_service_price_versions'::regclass and contype='c' and conname like '%target_gross_margin_percent%'
  limit 1;
  if constraint_name is not null then
    execute format('alter table ancillary_service_price_versions drop constraint %I', constraint_name);
  end if;
end $$;
alter table ancillary_service_price_versions add constraint ancillary_service_price_versions_target_margin_valid check (target_gross_margin_percent >= 0 and target_gross_margin_percent < 100);
