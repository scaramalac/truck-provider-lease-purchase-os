-- AP-W2 legal family (ratification BINDING):
--   legal.evidence.read: LC+CP+IA+EX — legal evidence plane, audit-adjacent.
--   legal.signature.manage / legal.workflow.manage: CP+LC — convergent rows ratified
--     as agreed (ceremony-control and workflow-control planes, narrow).
--   legal.workflow.read: LC+CP+EX+CO+IA — workflow visibility.

insert into permissions(code,description) values
  ('legal.evidence.read','read legal evidence plane records'),
  ('legal.signature.manage','manage signing ceremonies (ceremony-control plane)'),
  ('legal.workflow.read','read legal workflow status and progression'),
  ('legal.workflow.manage','manage legal workflows (control plane)')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('legal_counsel','legal.evidence.read'),
  ('compliance','legal.evidence.read'),
  ('independent_auditor','legal.evidence.read'),
  ('executive_management','legal.evidence.read'),
  ('compliance','legal.signature.manage'),
  ('legal_counsel','legal.signature.manage'),
  ('legal_counsel','legal.workflow.read'),
  ('compliance','legal.workflow.read'),
  ('executive_management','legal.workflow.read'),
  ('company_owner','legal.workflow.read'),
  ('independent_auditor','legal.workflow.read'),
  ('compliance','legal.workflow.manage'),
  ('legal_counsel','legal.workflow.manage')
) grants(role_code,permission_code)
on conflict do nothing;
