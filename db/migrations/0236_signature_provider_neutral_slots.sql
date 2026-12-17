-- Provider-neutral signature provider slots: named real-world vendor values are
-- replaced by generic capability slots. Vendor identity never enters application
-- code or schema; selection maps to slots only at procurement time.
alter table signature_provider_configurations
  drop constraint if exists signature_provider_configurations_provider_check;

alter table signature_provider_configurations
  add constraint signature_provider_configurations_provider_check
    check (provider in ('synthetic','esign_provider_a','esign_provider_b','esign_provider_c','esign_provider_d','esign_provider_e','esign_provider_f'));
