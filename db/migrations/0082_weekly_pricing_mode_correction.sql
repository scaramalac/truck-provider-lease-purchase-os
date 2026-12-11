select set_config('app.actor_type','system',true);
update ancillary_service_price_versions p
set pricing_mode='fixed_selling_price'
from ancillary_service_catalog c
where c.id=p.service_catalog_id and c.organization_id=p.organization_id
  and p.pricing_mode='weekly_rental'
  and c.category <> 'equipment_rental';
