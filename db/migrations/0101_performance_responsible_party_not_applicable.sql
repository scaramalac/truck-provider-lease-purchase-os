-- Protected/system performance events may have no applicable responsible party.

alter table performance_canonical_events
  drop constraint if exists performance_canonical_events_responsible_party_type_check,
  add constraint performance_canonical_events_responsible_party_type_check
    check (responsible_party_type in ('driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved','not_applicable'));
