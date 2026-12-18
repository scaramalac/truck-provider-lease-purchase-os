select set_config('app.actor_type','system',true);

alter table equipment_history_events
  drop constraint if exists equipment_history_events_event_type_check;

alter table equipment_history_events
  add constraint equipment_history_events_event_type_check
  check (event_type in ('acquisition','valuation','mileage','condition','inspection','maintenance','tire','warranty','downtime','utilization','lease','payment','repossession','return','reconditioning','remarketing','disposition','title','cargo_claim','property_damage_claim','periodic_pm_inspection'));
