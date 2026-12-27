-- AP-W2 purchase+title family (ratification BINDING): equity plane, protected-party
-- adjacency.
--   purchase.read: AC+FC+CP+EX+CO+IA+LC — broad oversight given equity-plane significance.
--   purchase.manage: FC+EX — money+authority planes jointly; deliberately excludes
--     accounting (execution) as second control texture.
--   title.manage: EX+LC — terminal ownership act; narrowest two-role enumeration in the
--     program.

insert into permissions(code,description) values
  ('purchase.read','read purchase-progress and equity-plane records'),
  ('purchase.manage','manage purchase lifecycle (money and authority planes jointly)'),
  ('title.manage','manage title transfer — terminal ownership act')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('accounting','purchase.read'),
  ('financial_controller','purchase.read'),
  ('compliance','purchase.read'),
  ('executive_management','purchase.read'),
  ('company_owner','purchase.read'),
  ('independent_auditor','purchase.read'),
  ('legal_counsel','purchase.read'),
  ('financial_controller','purchase.manage'),
  ('executive_management','purchase.manage'),
  ('executive_management','title.manage'),
  ('legal_counsel','title.manage')
) grants(role_code,permission_code)
on conflict do nothing;
