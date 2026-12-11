select set_config('app.actor_type','system',true);
update ancillary_service_price_versions set pricing_mode='fixed_selling_price' where pricing_mode is null;
alter table ancillary_service_price_versions alter column pricing_mode set default 'fixed_selling_price';
alter table ancillary_service_price_versions alter column pricing_mode set not null;
