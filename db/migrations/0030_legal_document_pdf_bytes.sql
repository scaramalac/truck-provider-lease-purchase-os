-- PDF renditions derived from the same authoritative legal content sections.

alter table legal_document_versions
  add column if not exists pdf_bytes bytea,
  add column if not exists pdf_sha256 text;

alter table legal_document_versions
  add constraint legal_pdf_hash_format check (pdf_sha256 is null or pdf_sha256 ~ '^[0-9a-f]{64}$'),
  add constraint legal_pdf_hash_pair check ((pdf_bytes is null) = (pdf_sha256 is null));
