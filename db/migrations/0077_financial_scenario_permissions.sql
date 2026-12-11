insert into roles(code,name) values
  ('company_owner','Company owner'),
  ('executive_management','Executive management'),
  ('financial_controller','Financial controller'),
  ('independent_auditor','Independent auditor')
on conflict(code) do nothing;

insert into permissions(code,description) values
  ('finance.scenario.create','create financial scenarios'),
  ('finance.scenario.update','modify financial scenarios'),
  ('finance.scenario.approve','approve financial scenarios'),
  ('finance.scenario.archive','archive financial scenarios'),
  ('finance.scenario.delete','delete financial scenarios')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select 'company_owner',permission_code from (values
  ('finance.scenario.create'),('finance.scenario.update'),('finance.scenario.approve'),('finance.scenario.archive'),('finance.scenario.delete')
) permissions(permission_code)
on conflict do nothing;

insert into role_permissions(role_code,permission_code) values
  ('executive_management','finance.scenario.create'),
  ('executive_management','finance.scenario.update'),
  ('financial_controller','finance.scenario.create'),
  ('financial_controller','finance.scenario.update'),
  ('financial_controller','finance.scenario.approve'),
  ('financial_controller','finance.scenario.archive')
on conflict do nothing;

alter table financial_scenarios drop constraint financial_scenarios_status_check;
alter table financial_scenarios add constraint financial_scenarios_status_check check (status in ('active','approved','archived','superseded'));
alter table financial_scenarios add column approved_by uuid references users(id);
alter table financial_scenarios add column approved_at timestamptz;
