-- Database-enforced replay protection for identical integration source files.
create unique index integration_import_batches_unique_file_replay
  on integration_import_batches(organization_id, provider, environment, file_sha256)
  where file_sha256 is not null;
