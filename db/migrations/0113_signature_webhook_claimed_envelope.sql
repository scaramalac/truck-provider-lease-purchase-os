alter table signature_webhook_intake
  add column if not exists claimed_provider_envelope_id text;
