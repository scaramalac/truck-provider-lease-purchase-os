alter table integration_import_batches
  add constraint integration_import_batches_file_sha256_format
  check (file_sha256 is null or file_sha256 ~ '^[0-9a-f]{64}$');

alter table integration_import_rows
  add constraint integration_import_rows_payload_hash_format
  check (payload_hash ~ '^[0-9a-f]{64}$');
