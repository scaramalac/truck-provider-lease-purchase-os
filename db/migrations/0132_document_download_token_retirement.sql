-- Retire obsolete bearer-token document downloads. Authorized document downloads are direct,
-- authenticated, MFA-checked, integrity-verified responses; unused bearer-token schema is removed
-- so stale tokens cannot remain an attack surface.
drop table if exists document_download_tokens;
