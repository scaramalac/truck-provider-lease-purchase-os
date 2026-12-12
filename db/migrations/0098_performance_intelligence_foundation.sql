-- Driver & Contractor Performance Intelligence foundation.
-- Synthetic, explainable, versioned scoring architecture. Production operational use remains blocked.

create table performance_drivers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_type text not null check (driver_type in ('company_driver','owner_operator','lease_purchase_contractor','contractor_owned_tractor','additional_contractor_driver','team_driver')),
  display_name text not null,
  status text not null default 'active' check (status in ('prospect','active','inactive','terminated')),
  activated_at timestamptz,
  terminated_at timestamptz,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (organization_id, contractor_id, display_name),
  unique (id, organization_id)
);

create table performance_driver_contractor_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  driver_id uuid not null,
  contractor_id uuid not null,
  assignment_role text not null default 'driver' check (assignment_role in ('driver','owner_driver','team_driver','additional_driver')),
  effective_from date not null,
  effective_to date,
  created_at timestamptz not null default now(),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (organization_id, driver_id, contractor_id, effective_from),
  unique (id, organization_id),
  check (effective_to is null or effective_to >= effective_from)
);

create table performance_scorecard_policies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  code text not null,
  name text not null,
  population_type text not null check (population_type in ('independent_contractor','company_driver','mixed')),
  status text not null default 'draft' check (status in ('draft','pending_management_approval','approved_for_synthetic_modeling','approved_for_shadow','active','superseded','retired','rejected')),
  operational_activation_status text not null default 'blocked_not_approved' check (operational_activation_status in ('blocked_not_approved','shadow_approved','production_authorized')),
  current_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, code),
  unique (id, organization_id),
  check (operational_activation_status <> 'production_authorized')
);

create table performance_scorecard_policy_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  policy_id uuid not null,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft' check (status in ('draft','pending_management_approval','approved_for_synthetic_modeling','approved_for_shadow','active','superseded','retired','rejected')),
  effective_from date not null,
  effective_to date,
  category_weights jsonb not null,
  safety_ceilings jsonb not null,
  exposure_requirements jsonb not null,
  recency_weights jsonb not null,
  data_quality_rules jsonb not null,
  prohibited_use_rules jsonb not null,
  config_hash text not null,
  management_approved_by uuid references users(id),
  management_approved_at timestamptz,
  counsel_review_reference text,
  immutable boolean not null default false,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (policy_id, organization_id) references performance_scorecard_policies(id, organization_id),
  unique (organization_id, policy_id, version_number),
  unique (id, organization_id),
  check (effective_to is null or effective_to > effective_from),
  check (jsonb_typeof(category_weights) = 'object' and jsonb_typeof(safety_ceilings) = 'object' and jsonb_typeof(exposure_requirements) = 'object' and jsonb_typeof(recency_weights) = 'object' and jsonb_typeof(data_quality_rules) = 'object' and jsonb_typeof(prohibited_use_rules) = 'object')
);

create table performance_metric_definitions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  policy_version_id uuid not null,
  category_code text not null check (category_code in ('safety','compliance','reliability','equipment','productivity','financial','conduct')),
  metric_code text not null,
  display_name text not null,
  max_points numeric(8,4) not null check (max_points > 0),
  direction text not null check (direction in ('lower_is_better','higher_is_better','severity_model')),
  exposure_type text not null check (exposure_type in ('monitored_miles','driving_miles','driving_hours','completed_loads','accepted_commitments','inspection_opportunities','required_documents','equipment_days','payment_obligations','eligible_active_weeks','applicable_opportunities')),
  standard_exposure_unit numeric(14,4) not null default 1 check (standard_exposure_unit > 0),
  target_rate numeric(18,8) not null,
  zero_threshold numeric(18,8) not null,
  minimum_exposure numeric(18,8) not null default 0 check (minimum_exposure >= 0),
  severity_weight_map jsonb not null default '{}'::jsonb,
  enabled boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  foreign key (policy_version_id, organization_id) references performance_scorecard_policy_versions(id, organization_id),
  unique (organization_id, policy_version_id, metric_code),
  unique (id, organization_id),
  check (target_rate <> zero_threshold)
);

create table performance_canonical_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  equipment_unit_id uuid,
  canonical_key text not null,
  event_type text not null,
  event_category text not null check (event_category in ('safety','compliance','reliability','equipment','productivity','financial','conduct','positive','protected','system')),
  occurred_at timestamptz not null,
  generalized_location text,
  shipment_reference text,
  severity text not null default 'minor' check (severity in ('minor','moderate','serious','critical')),
  severity_weight numeric(8,4) not null default 1 check (severity_weight >= 0),
  attribution_status text not null default 'pending_investigation' check (attribution_status in ('pending_investigation','verified_attributable','verified_partially_attributable','not_attributable','non_preventable','protected_or_excluded','disputed','corrected','dismissed')),
  attribution_percent numeric(7,4) not null default 100 check (attribution_percent >= 0 and attribution_percent <= 100),
  responsible_party_type text not null default 'unresolved' check (responsible_party_type in ('driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved')),
  preventability_status text not null default 'unresolved' check (preventability_status in ('unresolved','preventable','partially_preventable','non_preventable','not_applicable')),
  safety_gate_level text not null default 'none' check (safety_gate_level in ('none','serious','major','critical')),
  scoring_included boolean not null default false,
  primary_reason_code text,
  description text not null,
  metadata jsonb not null default '{}'::jsonb,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  unique (organization_id, canonical_key),
  unique (id, organization_id),
  check (scoring_included = false or attribution_status in ('verified_attributable','verified_partially_attributable')),
  check (scoring_included = false or severity_weight > 0),
  check (event_category <> 'protected' or scoring_included = false)
);

create table performance_event_source_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  canonical_event_id uuid not null,
  source_type text not null check (source_type in ('telematics','eld','gps','roadside_inspection','traffic_citation','manual_review','contractor_portal','datatruck','financial_system','equipment_system','document','integration_fixture','csv_import')),
  source_identifier text not null,
  occurred_at timestamptz,
  ingested_at timestamptz not null default now(),
  provider text,
  payload_hash text not null,
  data_quality_status text not null default 'complete' check (data_quality_status in ('complete','provisional','missing_source_data','duplicate','invalid','outage','excluded')),
  permissible_use_status text not null default 'approved_operational_synthetic' check (permissible_use_status in ('approved_operational_synthetic','restricted_preemployment_only','prohibited_for_scoring','unverified')),
  restricted boolean not null default false,
  payload_summary jsonb not null default '{}'::jsonb,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (organization_id, source_type, source_identifier),
  unique (id, organization_id),
  check (source_type <> 'traffic_citation' or permissible_use_status <> 'restricted_preemployment_only'),
  check (restricted = false or permissible_use_status in ('restricted_preemployment_only','prohibited_for_scoring'))
);

create table performance_event_adjudications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  canonical_event_id uuid not null,
  adjudication_status text not null check (adjudication_status in ('pending_investigation','verified_attributable','verified_partially_attributable','not_attributable','non_preventable','protected_or_excluded','disputed','corrected','dismissed')),
  attribution_percent numeric(7,4) not null default 100 check (attribution_percent >= 0 and attribution_percent <= 100),
  decision_text text not null,
  evidence_summary text,
  contractor_response text,
  reviewer_user_id uuid references users(id),
  decided_at timestamptz,
  is_current boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (id, organization_id)
);

create table performance_exposure_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  period_start date not null,
  period_end date not null,
  exposure_type text not null check (exposure_type in ('monitored_miles','driving_miles','driving_hours','completed_loads','accepted_commitments','inspection_opportunities','required_documents','equipment_days','payment_obligations','eligible_active_weeks','applicable_opportunities')),
  exposure_value numeric(18,6) not null check (exposure_value >= 0),
  eligible_exposure_value numeric(18,6) not null check (eligible_exposure_value >= 0),
  source_type text not null default 'synthetic_fixture',
  confidence_status text not null default 'complete' check (confidence_status in ('complete','provisional','insufficient_exposure','missing_source_data','not_applicable','under_investigation','disputed','excluded')),
  outage_or_exclusion_reason text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  unique (organization_id, contractor_id, driver_id, period_start, period_end, exposure_type, source_type),
  unique (id, organization_id),
  check (period_end >= period_start),
  check (eligible_exposure_value <= exposure_value)
);

create table performance_roadside_inspections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  tractor_equipment_unit_id uuid,
  trailer_equipment_unit_id uuid,
  inspection_number text not null,
  inspection_date date not null,
  inspection_level text not null,
  state_code text,
  jurisdiction text,
  driver_oos boolean not null default false,
  vehicle_oos boolean not null default false,
  clean_inspection boolean not null default false,
  canonical_event_id uuid,
  evidence_summary text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (tractor_equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (trailer_equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (organization_id, inspection_number),
  unique (id, organization_id)
);

create table performance_violations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  inspection_id uuid not null,
  canonical_event_id uuid,
  violation_code text not null,
  regulatory_citation text,
  description text not null,
  violation_category text not null,
  official_severity_weight numeric(8,4),
  official_methodology_version text,
  internal_severity text not null check (internal_severity in ('minor','moderate','serious','critical')),
  internal_severity_weight numeric(8,4) not null check (internal_severity_weight in (1,3,6,10)),
  record_disposition text not null default 'roadside_violation' check (record_disposition in ('roadside_violation','traffic_citation','adjudicated','conviction','dismissed','corrected')),
  responsible_party_type text not null default 'unresolved' check (responsible_party_type in ('driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved')),
  dataqs_status text not null default 'not_filed' check (dataqs_status in ('not_filed','filed','under_review','upheld','corrected','dismissed')),
  final_disposition text,
  corrective_action text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (inspection_id, organization_id) references performance_roadside_inspections(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (organization_id, inspection_id, violation_code, description),
  unique (id, organization_id)
);

create table performance_telematics_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  equipment_unit_id uuid,
  canonical_event_id uuid,
  provider text not null,
  source_identifier text not null,
  occurred_at timestamptz not null,
  event_type text not null check (event_type in ('speeding','harsh_braking','harsh_acceleration','harsh_cornering','distraction','seatbelt','hos_violation','unassigned_driving','eld_malfunction','collision_alert','idling','positive_behavior')),
  severity text not null check (severity in ('minor','moderate','serious','critical')),
  magnitude numeric(12,4),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  posted_speed_mph numeric(8,2),
  observed_speed_mph numeric(8,2),
  speed_limit_confidence text not null default 'unverified' check (speed_limit_confidence in ('verified','probable','unverified','invalid')),
  gps_accuracy_meters numeric(10,2),
  operational_status text not null default 'driving' check (operational_status in ('driving','on_duty_not_driving','off_duty_operational','yard_move','personal_conveyance','unknown')),
  generalized_location text,
  data_quality_status text not null default 'complete' check (data_quality_status in ('complete','provisional','missing_source_data','duplicate','invalid','outage','excluded')),
  metadata jsonb not null default '{}'::jsonb,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (organization_id, provider, source_identifier),
  unique (id, organization_id)
);

create table performance_load_offers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  canonical_event_id uuid,
  external_load_reference text not null,
  offered_at timestamptz not null,
  response_at timestamptz,
  offer_expires_at timestamptz,
  freight_rate_cents bigint check (freight_rate_cents is null or freight_rate_cents >= 0),
  loaded_miles numeric(12,2) check (loaded_miles is null or loaded_miles >= 0),
  estimated_deadhead_miles numeric(12,2) check (estimated_deadhead_miles is null or estimated_deadhead_miles >= 0),
  commodity text,
  pickup_window_start timestamptz,
  pickup_window_end timestamptz,
  delivery_window_start timestamptz,
  delivery_window_end timestamptz,
  equipment_requirements text,
  tarping_required boolean not null default false,
  permits_required boolean not null default false,
  response_status text not null check (response_status in ('offered','accepted','declined','cancelled','expired','safety_refusal','protected_refusal','carrier_cancelled','customer_cancelled')),
  outcome_status text not null default 'pending' check (outcome_status in ('pending','completed','failed_attributable','failed_not_attributable','cancelled','excluded')),
  responsibility_type text not null default 'unresolved' check (responsibility_type in ('driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved','not_applicable')),
  noncompletion_reason text,
  protected_reason text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (organization_id, external_load_reference),
  unique (id, organization_id),
  check (response_status not in ('safety_refusal','protected_refusal') or outcome_status in ('excluded','cancelled','pending'))
);

create table performance_availability_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  availability_date date not null,
  status text not null check (status in ('active_transportation','driving','on_duty','declared_available','planned_home_time','voluntary_time_off','legally_required_rest','maintenance_downtime','equipment_breakdown','weather_downtime','customer_delay','carrier_delay','awaiting_suitable_load','illness_or_family','other_protected')),
  accepted_commitment_reference text,
  scoring_treatment text not null default 'informational' check (scoring_treatment in ('informational','applicable_exposure','excluded_protected','excluded_not_attributable')),
  notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  unique (organization_id, contractor_id, driver_id, availability_date, status),
  unique (id, organization_id),
  check (status not in ('planned_home_time','voluntary_time_off','legally_required_rest','weather_downtime','customer_delay','carrier_delay','illness_or_family','other_protected') or scoring_treatment in ('excluded_protected','excluded_not_attributable','informational'))
);

create table performance_equipment_incidents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  equipment_unit_id uuid not null,
  canonical_event_id uuid,
  incident_date date not null,
  generalized_location text,
  equipment_area text not null,
  damage_category text not null,
  condition_before_assignment text,
  condition_at_return text,
  evidence_summary text,
  repair_estimate_cents bigint check (repair_estimate_cents is null or repair_estimate_cents >= 0),
  final_repair_cost_cents bigint check (final_repair_cost_cents is null or final_repair_cost_cents >= 0),
  insurance_recovery_cents bigint not null default 0 check (insurance_recovery_cents >= 0),
  downtime_hours numeric(10,2) not null default 0 check (downtime_hours >= 0),
  internal_severity text not null check (internal_severity in ('minor','moderate','major','critical')),
  internal_severity_weight numeric(8,4) not null check (internal_severity_weight in (1,3,6,10)),
  responsible_party_type text not null default 'unresolved' check (responsible_party_type in ('driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved')),
  preventability_status text not null default 'unresolved' check (preventability_status in ('unresolved','preventable','partially_preventable','non_preventable','not_applicable')),
  prior_documented_damage boolean not null default false,
  normal_wear boolean not null default false,
  manufacturer_defect boolean not null default false,
  carrier_or_lessor_maintenance_failure boolean not null default false,
  outside_contractor_control boolean not null default false,
  investigation_status text not null default 'open' check (investigation_status in ('open','verified_attributable','verified_partially_attributable','not_attributable','non_preventable','disputed','dismissed','closed')),
  dispute_status text not null default 'none' check (dispute_status in ('none','open','resolved','dismissed')),
  scoring_excluded boolean not null default false,
  contractor_response text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (id, organization_id),
  check ((prior_documented_damage or normal_wear or manufacturer_defect or carrier_or_lessor_maintenance_failure or outside_contractor_control) = false or scoring_excluded = true)
);

create table performance_complaints (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  canonical_event_id uuid,
  complaint_direction text not null check (complaint_direction in ('against_contractor','by_contractor','against_driver','by_driver','other')),
  complaint_source text not null,
  shipment_reference text,
  complaint_date date not null,
  category text not null,
  allegation text not null,
  supporting_evidence text,
  contractor_response text,
  responsible_party_type text not null default 'unresolved' check (responsible_party_type in ('driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved','not_applicable')),
  investigation_status text not null default 'open' check (investigation_status in ('open','substantiated','partially_substantiated','unsubstantiated','disputed','dismissed','resolved')),
  severity text not null default 'minor' check (severity in ('minor','moderate','serious','critical')),
  resolution text,
  corrective_action text,
  appeal_status text not null default 'none' check (appeal_status in ('none','open','upheld','overturned','resolved')),
  scoring_included boolean not null default false,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (id, organization_id),
  check (scoring_included = false or investigation_status in ('substantiated','partially_substantiated')),
  check (complaint_direction not in ('by_contractor','by_driver') or scoring_included = false)
);

create table performance_financial_obligations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  purchase_schedule_installment_id uuid,
  settlement_statement_id uuid,
  obligation_type text not null check (obligation_type in ('equipment_installment','trailer_rental','ancillary_service','other_contractual')),
  due_date date not null,
  amount_due_cents bigint not null check (amount_due_cents >= 0),
  amount_paid_cents bigint not null default 0 check (amount_paid_cents >= 0),
  paid_at timestamptz,
  grace_period_days integer not null default 0 check (grace_period_days >= 0),
  status text not null default 'scheduled' check (status in ('scheduled','due','paid_on_time','paid_late','overdue','deferred_approved','disputed','carrier_error','improper_charge','not_contractually_due','waived_approved')),
  exclusion_reason text,
  attributable_to_contractor boolean not null default true,
  scoring_included boolean not null default true,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (purchase_schedule_installment_id, organization_id) references purchase_schedule_installments(id, organization_id),
  foreign key (settlement_statement_id, organization_id) references settlement_statements(id, organization_id),
  unique (id, organization_id),
  check (amount_paid_cents <= amount_due_cents),
  check (status not in ('deferred_approved','disputed','carrier_error','improper_charge','not_contractually_due') or scoring_included = false)
);

create table performance_compliance_requirements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  requirement_code text not null,
  title text not null,
  category text not null check (category in ('tractor_inspection','trailer_inspection','cargo_securement','logs_documents','qualification_training','shipment_documentation','maintenance_documentation','communication')),
  applicable_population text not null default 'all' check (applicable_population in ('all','company_driver','independent_contractor','lease_purchase_contractor','multi_driver_business')),
  policy_reference text,
  effective_from date not null,
  effective_to date,
  required boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, requirement_code, effective_from),
  unique (id, organization_id),
  check (effective_to is null or effective_to > effective_from)
);

create table performance_compliance_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  requirement_id uuid not null,
  canonical_event_id uuid,
  due_at timestamptz,
  completed_at timestamptz,
  status text not null check (status in ('pending','completed_on_time','completed_late','missed','exempt','system_outage','not_applicable','under_review')),
  evidence_summary text,
  exemption_reason text,
  system_availability_status text not null default 'available' check (system_availability_status in ('available','degraded','outage','not_applicable')),
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','rejected','corrected')),
  scoring_included boolean not null default false,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (requirement_id, organization_id) references performance_compliance_requirements(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (id, organization_id),
  check (status not in ('exempt','system_outage','not_applicable') or scoring_included = false),
  check (scoring_included = false or verification_status = 'verified')
);

create table performance_safety_gates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  canonical_event_id uuid,
  gate_level text not null check (gate_level in ('serious','major','critical')),
  ceiling_score integer not null check (ceiling_score in (39,59,79)),
  activation_criteria text not null,
  evidence_summary text not null,
  status text not null default 'active' check (status in ('review_required','active','temporarily_restricted','resolved','expired','dismissed')),
  activated_at timestamptz not null default now(),
  review_due_at timestamptz,
  resolved_at timestamptz,
  authorized_reviewer_user_id uuid references users(id),
  resolution_summary text,
  mandatory_regulatory_restriction boolean not null default false,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (id, organization_id),
  check ((gate_level = 'serious' and ceiling_score = 79) or (gate_level = 'major' and ceiling_score = 59) or (gate_level = 'critical' and ceiling_score = 39))
);

create table performance_qualification_statuses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  driver_id uuid not null,
  status text not null check (status in ('qualified','qualification_review_required','temporarily_restricted','legally_ineligible_to_operate')),
  effective_from date not null,
  effective_to date,
  reason text not null,
  license_expiration date,
  medical_qualification_status text check (medical_qualification_status in ('current','expiring','expired','unknown',null)),
  clearinghouse_status text check (clearinghouse_status in ('not_applicable','clear','limited_query_required','full_query_required','prohibited','unknown',null)),
  restricted_screening_reference text,
  access_purpose text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  unique (id, organization_id),
  check (effective_to is null or effective_to >= effective_from),
  check (status <> 'legally_ineligible_to_operate' or reason <> '')
);

create table performance_score_snapshots (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  subject_type text not null check (subject_type in ('driver','contractor')),
  policy_version_id uuid not null,
  period_type text not null check (period_type in ('current_week','previous_week','rolling_30','rolling_90','rolling_180','rolling_365','calendar_month','calendar_quarter','year_to_date','lifetime','custom')),
  period_start date not null,
  period_end date not null,
  raw_score numeric(12,6),
  final_score numeric(12,6),
  grade text check (grade in ('A+','A','B','C','D','F',null)),
  classification text not null check (classification in ('elite_performance','excellent_performance','good_performance','improvement_needed','high_concern','critical_review_required','provisional','insufficient_data','not_applicable','safety_review_required','disputed_score')),
  safety_ceiling numeric(8,4) not null default 100,
  coverage_percent numeric(8,4) not null check (coverage_percent >= 0 and coverage_percent <= 100),
  rating_status text not null check (rating_status in ('standard','provisional','insufficient_data','not_applicable','safety_review_required','disputed')),
  lower_bound_score numeric(12,6),
  upper_bound_score numeric(12,6),
  previous_snapshot_id uuid,
  score_change numeric(12,6),
  calculation_hash text not null,
  explanation jsonb not null,
  synthetic boolean not null default true,
  calculated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (policy_version_id, organization_id) references performance_scorecard_policy_versions(id, organization_id),
  foreign key (previous_snapshot_id, organization_id) references performance_score_snapshots(id, organization_id),
  unique (organization_id, subject_type, contractor_id, driver_id, policy_version_id, period_type, period_start, period_end),
  unique (id, organization_id),
  check (period_end >= period_start),
  check ((subject_type = 'driver' and driver_id is not null) or (subject_type = 'contractor' and contractor_id is not null)),
  check (final_score is null or (final_score >= 0 and final_score <= 100)),
  check (raw_score is null or (raw_score >= 0 and raw_score <= 100))
);

create table performance_metric_results (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  snapshot_id uuid not null,
  metric_definition_id uuid not null,
  category_code text not null check (category_code in ('safety','compliance','reliability','equipment','productivity','financial','conduct')),
  metric_code text not null,
  max_points numeric(8,4) not null,
  earned_points numeric(12,6),
  lost_points numeric(12,6),
  numerator numeric(18,6),
  denominator numeric(18,6),
  observed_value numeric(18,8),
  target_rate numeric(18,8),
  zero_threshold numeric(18,8),
  applied_recency_weight numeric(8,4),
  confidence_status text not null check (confidence_status in ('complete','provisional','insufficient_exposure','missing_source_data','not_applicable','under_investigation','disputed','excluded')),
  exclusion_reason text,
  reason_codes text[] not null default '{}',
  source_references jsonb not null default '[]'::jsonb,
  calculation_formula text not null,
  improvement_explanation text,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (snapshot_id, organization_id) references performance_score_snapshots(id, organization_id),
  foreign key (metric_definition_id, organization_id) references performance_metric_definitions(id, organization_id),
  unique (organization_id, snapshot_id, metric_definition_id),
  unique (id, organization_id)
);

create table performance_data_quality_assessments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  snapshot_id uuid,
  assessment_scope text not null check (assessment_scope in ('metric','category','scorecard','ingestion')),
  scope_reference text not null,
  status text not null check (status in ('complete','provisional','insufficient_exposure','missing_source_data','not_applicable','under_investigation','disputed','excluded')),
  coverage_percent numeric(8,4) check (coverage_percent is null or (coverage_percent >= 0 and coverage_percent <= 100)),
  limitations text not null,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (snapshot_id, organization_id) references performance_score_snapshots(id, organization_id),
  unique (id, organization_id)
);

create table performance_score_disputes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  snapshot_id uuid,
  metric_result_id uuid,
  canonical_event_id uuid,
  contractor_dispute_id uuid,
  submitted_by_user_id uuid references users(id),
  disagreement_text text not null,
  supporting_evidence text,
  status text not null default 'submitted' check (status in ('submitted','acknowledged','initial_review','complex_extension','decision_issued','appeal_requested','appeal_review','resolved_corrected','resolved_unchanged','withdrawn','closed')),
  acknowledgment_due_at timestamptz,
  initial_review_due_at timestamptz,
  target_resolution_due_at timestamptz,
  extension_reason text,
  independent_review_required boolean not null default false,
  reviewer_user_id uuid references users(id),
  decision_text text,
  decided_at timestamptz,
  corrected_score_snapshot_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (snapshot_id, organization_id) references performance_score_snapshots(id, organization_id),
  foreign key (metric_result_id, organization_id) references performance_metric_results(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  foreign key (contractor_dispute_id, organization_id) references contractor_disputes(id, organization_id),
  foreign key (corrected_score_snapshot_id, organization_id) references performance_score_snapshots(id, organization_id),
  unique (id, organization_id)
);

create table performance_coaching_plans (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  canonical_event_id uuid,
  coaching_type text not null check (coaching_type in ('safety','cargo_securement','equipment_stewardship','regulatory_compliance','financial_obligation_support','operational_reliability','revenue_optimization','documentation_assistance')),
  plan_classification text not null check (plan_classification in ('legally_required_corrective_action','voluntary_business_development')),
  identified_issue text not null,
  evidence_summary text not null,
  applicable_standard text not null,
  agreed_corrective_action text not null,
  responsible_reviewer_user_id uuid references users(id),
  target_completion_date date,
  completion_evidence text,
  follow_up_review text,
  measured_improvement text,
  status text not null default 'open' check (status in ('draft','open','in_progress','completed','verified_improvement','overdue','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  foreign key (canonical_event_id, organization_id) references performance_canonical_events(id, organization_id),
  unique (id, organization_id)
);

create table performance_ingestion_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  provider text not null,
  ingestion_mode text not null check (ingestion_mode in ('synthetic_fixture','csv_import','authorized_api')),
  status text not null check (status in ('started','completed','completed_with_errors','failed','duplicate_ignored')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  rows_read integer not null default 0 check (rows_read >= 0),
  rows_inserted integer not null default 0 check (rows_inserted >= 0),
  rows_duplicate integer not null default 0 check (rows_duplicate >= 0),
  rows_rejected integer not null default 0 check (rows_rejected >= 0),
  source_hash text,
  permissible_use_statement text not null,
  dry_run boolean not null default true,
  error_summary jsonb not null default '[]'::jsonb,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, organization_id)
);

create table performance_access_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  actor_user_id uuid references users(id),
  actor_type text not null,
  purpose text not null,
  resource_type text not null,
  resource_id uuid,
  contractor_id uuid,
  driver_id uuid,
  access_type text not null check (access_type in ('view','export','download','screening_review','calculation','configuration','dispute_review')),
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  unique (id, organization_id)
);

-- Policy versions and score snapshots/metric results are immutable once written.
create trigger performance_policy_versions_immutable
before update or delete on performance_scorecard_policy_versions
for each row execute function prevent_update_delete();
create trigger performance_score_snapshots_immutable
before update or delete on performance_score_snapshots
for each row execute function prevent_update_delete();
create trigger performance_metric_results_immutable
before update or delete on performance_metric_results
for each row execute function prevent_update_delete();
create trigger performance_access_logs_append_only
before update or delete on performance_access_logs
for each row execute function prevent_update_delete();

-- Prohibited source protection: no PSP/raw-MVR-like source can enter ongoing event scoring records.
create or replace function prevent_restricted_performance_source_scoring()
returns trigger
language plpgsql
as $$
begin
  if NEW.source_type in ('telematics','eld','gps','roadside_inspection','traffic_citation','manual_review','contractor_portal','datatruck','financial_system','equipment_system','document','integration_fixture','csv_import') then
    if NEW.permissible_use_status = 'restricted_preemployment_only' then
      raise exception 'restricted pre-employment screening records cannot enter ongoing performance scoring';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger performance_event_source_restricted_scoring_gate
before insert or update on performance_event_source_records
for each row execute function prevent_restricted_performance_source_scoring();

-- Indexes.
create index performance_drivers_org_contractor_idx on performance_drivers(organization_id,contractor_id,status);
create index performance_events_subject_time_idx on performance_canonical_events(organization_id,contractor_id,driver_id,occurred_at);
create index performance_event_sources_event_idx on performance_event_source_records(organization_id,canonical_event_id);
create index performance_exposure_subject_idx on performance_exposure_records(organization_id,contractor_id,driver_id,period_start,period_end,exposure_type);
create index performance_inspection_subject_idx on performance_roadside_inspections(organization_id,contractor_id,driver_id,inspection_date);
create index performance_telematics_subject_idx on performance_telematics_events(organization_id,contractor_id,driver_id,occurred_at);
create index performance_load_offers_subject_idx on performance_load_offers(organization_id,contractor_id,driver_id,offered_at);
create index performance_availability_subject_idx on performance_availability_records(organization_id,contractor_id,driver_id,availability_date);
create index performance_equipment_incidents_subject_idx on performance_equipment_incidents(organization_id,contractor_id,equipment_unit_id,incident_date);
create index performance_obligations_subject_idx on performance_financial_obligations(organization_id,contractor_id,due_date,status);
create index performance_snapshots_subject_idx on performance_score_snapshots(organization_id,subject_type,contractor_id,driver_id,period_end);
create index performance_metric_results_snapshot_idx on performance_metric_results(organization_id,snapshot_id,category_code);
create index performance_disputes_subject_idx on performance_score_disputes(organization_id,contractor_id,driver_id,status);

-- Row-level security.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'performance_scorecard_policies','performance_scorecard_policy_versions','performance_metric_definitions',
    'performance_compliance_requirements','performance_ingestion_runs'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;

  foreach table_name in array array[
    'performance_drivers','performance_driver_contractor_assignments','performance_canonical_events','performance_event_source_records',
    'performance_event_adjudications','performance_exposure_records','performance_roadside_inspections','performance_violations',
    'performance_telematics_events','performance_load_offers','performance_availability_records','performance_equipment_incidents',
    'performance_complaints','performance_financial_obligations','performance_compliance_records','performance_safety_gates',
    'performance_score_snapshots','performance_metric_results','performance_data_quality_assessments','performance_score_disputes',
    'performance_coaching_plans','performance_access_logs'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_contractor_isolation on %I using ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id())) with check ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id()))', table_name);
  end loop;

  execute format('alter table %I enable row level security', 'performance_qualification_statuses');
  execute format('alter table %I force row level security', 'performance_qualification_statuses');
  execute format('create policy tenant_management_isolation on %I using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id())) with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', 'performance_qualification_statuses');
end $$;
