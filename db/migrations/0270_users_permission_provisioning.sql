-- AP-W2 users family (CTO adjudication-ap-enumeration-ratification-2026-12-27, BINDING):
-- both literals EG-9 cascade members — gate-checked inside auth control-plane functions
-- (0225/0229/0238) since their authorship but never migration-registered or granted;
-- production-dead-by-construction, seed-masked. Ratified enumeration:
--   users.assign_privileged: executive_management ONLY (adopted rule 5 — narrowest
--     enumeration, single-holder with audit-plane monitoring)
--   users.manage: executive_management+company_owner (SA re-review trigger registered —
--     system_administrator is dead vocabulary per ratification section 5, cannot be named)

insert into permissions(code,description) values
  ('users.assign_privileged','assign privileged roles to organization users (narrowest authority in the users plane)'),
  ('users.manage','manage organization user lifecycle distinct from privilege assignment')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('executive_management','users.assign_privileged'),
  ('executive_management','users.manage'),
  ('company_owner','users.manage')
) grants(role_code,permission_code)
on conflict do nothing;
