-- R12-PE-1 repair (CTO adjudication-export-scoped-authority-2026-12-27, binding):
-- `reports.export_scoped` is keyed by 8 files / 10 gate sites across the bulk export
-- surface yet had zero canon existence — never inserted into the permissions registry,
-- never granted. Seed-side provisioning masked the dead production path exactly as
-- arrangement masked FINDING-1 (seed-masking genus, third confirmed instance of
-- impossibility-by-construction).
--
-- Authority mapping per binding adjudication: exactly seven roles. Dispatcher and
-- equipment_management deliberately excluded (no bulk-export business need); contractor
-- excluded by construction. Fail-closed: any future role is denied export until a
-- migration explicitly grants it (positive-enumeration doctrine).
--
-- Byte order is forced by the FK (role_permissions.permission_code references
-- permissions(code)): registry insertion precedes grants. Insertion-only, additive,
-- nothing else in this file.

insert into permissions(code,description) values
  ('reports.export_scoped','export organization-scoped report data in bulk formats (csv/pdf/xlsx) across performance, financial general-ledger and profitability, audit evidence, legal-workflow and ancillary report surfaces')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('company_owner','reports.export_scoped'),
  ('executive_management','reports.export_scoped'),
  ('financial_controller','reports.export_scoped'),
  ('accounting','reports.export_scoped'),
  ('compliance','reports.export_scoped'),
  ('independent_auditor','reports.export_scoped'),
  ('legal_counsel','reports.export_scoped')
) grants(role_code,permission_code)
on conflict do nothing;
