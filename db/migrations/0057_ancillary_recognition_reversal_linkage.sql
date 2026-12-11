alter table ancillary_service_charge_events
  add column if not exists reversal_journal_entry_id uuid references journal_entries(id);
