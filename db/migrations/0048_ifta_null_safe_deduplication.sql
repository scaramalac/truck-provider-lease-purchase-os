-- Null-safe duplicate prevention for non-quarterly IFTA events.

create unique index if not exists ifta_events_null_safe_deduplication
  on ifta_compliance_events(
    organization_id,
    ifta_service_enrollment_id,
    event_type,
    event_subtype,
    coalesce(period_year, 0),
    coalesce(period_quarter, 0)
  );
