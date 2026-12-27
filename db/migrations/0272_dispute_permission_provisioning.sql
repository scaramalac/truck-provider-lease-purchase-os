-- AP-W2 dispute family (ratification BINDING):
--   dispute.read: CP+EX+CO+IA — dispatcher EXCLUDED: neutrality texture applies to read
--     visibility of disputes concerning dispatch decisions.
--   dispute.manage: CP+EX — neutrality texture per classification matrix: the deciding
--     plane excludes the operational roles disputes typically concern; two-role texture
--     so no single individual is sole arbiter in organizations staffing both roles.

insert into permissions(code,description) values
  ('dispute.read','read dispute records and status'),
  ('dispute.manage','manage and decide disputes (neutrality-critical control plane)')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('compliance','dispute.read'),
  ('executive_management','dispute.read'),
  ('company_owner','dispute.read'),
  ('independent_auditor','dispute.read'),
  ('compliance','dispute.manage'),
  ('executive_management','dispute.manage')
) grants(role_code,permission_code)
on conflict do nothing;
