-- AP-W2 contractor family (ratification BINDING): protected-party identity plane.
--   contractor.read: compliance enumeration incl. legal_counsel (litigation support
--     genuine) — dispatcher/equipment_management operational inclusion ratified: identity
--     referencing is broad operational need; privacy boundary lives in financial_sensitive.
--   contractor.write: EX+CO+CP — dispatcher EXCLUDED per SR strongest blast-radius
--     objection ratified: frontline operational role must not administer protected-party
--     identity while holding performance.manage/coach and equipment.assign.
--   contractor.onboarding.manage: CP+EX — same reasoning.
--   contractor.financial_sensitive.read: FC+CO+AC — narrow privacy plane; AC retention
--     conditional on settlement-flow demonstration per ratification (implementation-time
--     verification registered in discharge evidence).

insert into permissions(code,description) values
  ('contractor.read','read contractor identity and operational records'),
  ('contractor.write','administer contractor identity records (protected-party plane)'),
  ('contractor.onboarding.manage','manage contractor onboarding lifecycle including screening checkpoints'),
  ('contractor.financial_sensitive.read','read contractor financial-sensitive projection (narrow privacy plane)')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('dispatcher','contractor.read'),
  ('equipment_management','contractor.read'),
  ('accounting','contractor.read'),
  ('financial_controller','contractor.read'),
  ('compliance','contractor.read'),
  ('executive_management','contractor.read'),
  ('company_owner','contractor.read'),
  ('independent_auditor','contractor.read'),
  ('legal_counsel','contractor.read'),
  ('executive_management','contractor.write'),
  ('company_owner','contractor.write'),
  ('compliance','contractor.write'),
  ('compliance','contractor.onboarding.manage'),
  ('executive_management','contractor.onboarding.manage'),
  ('financial_controller','contractor.financial_sensitive.read'),
  ('company_owner','contractor.financial_sensitive.read'),
  ('accounting','contractor.financial_sensitive.read')
) grants(role_code,permission_code)
on conflict do nothing;
