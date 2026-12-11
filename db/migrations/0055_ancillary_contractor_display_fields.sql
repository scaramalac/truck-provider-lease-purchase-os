alter table ancillary_service_catalog
  add column if not exists contractor_display_price_cents bigint not null default 0 check (contractor_display_price_cents >= 0),
  add column if not exists contractor_display_billing_frequency text not null default 'usage' check (contractor_display_billing_frequency in ('per_transaction','weekly','monthly','quarterly','annual','per_mile','usage')),
  add column if not exists contractor_cancellation_summary text not null default 'Cancellation and prorated refund terms are pending counsel-approved disclosure.';
