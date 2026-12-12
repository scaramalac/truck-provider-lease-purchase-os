insert into roles(code,name) values
  ('company_owner','Company owner'),
  ('executive_management','Executive management'),
  ('compliance','Compliance'),
  ('dispatcher','Dispatcher'),
  ('equipment_management','Equipment management'),
  ('independent_auditor','Independent auditor'),
  ('contractor','Contractor')
on conflict(code) do nothing;

insert into permissions(code,description) values
  ('performance.read','read driver and contractor performance intelligence'),
  ('performance.manage','configure performance policies and source operations'),
  ('performance.coach','create and manage performance coaching plans'),
  ('performance.dispute.review','review performance score disputes'),
  ('performance.read_self','contractor read-only access to own performance scorecard')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('company_owner','performance.read'),('company_owner','performance.manage'),('company_owner','performance.coach'),('company_owner','performance.dispute.review'),
  ('executive_management','performance.read'),('executive_management','performance.manage'),('executive_management','performance.coach'),('executive_management','performance.dispute.review'),
  ('compliance','performance.read'),('compliance','performance.manage'),('compliance','performance.coach'),('compliance','performance.dispute.review'),
  ('dispatcher','performance.read'),
  ('equipment_management','performance.read'),
  ('independent_auditor','performance.read'),
  ('contractor','performance.read_self')
) grants(role_code,permission_code)
on conflict do nothing;
