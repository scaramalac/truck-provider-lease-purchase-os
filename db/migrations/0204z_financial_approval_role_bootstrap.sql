-- Financial approval grants must bootstrap the roles they reference in fresh environments.

insert into roles(code,name) values
  ('accounting','Accounting'),
  ('financial_controller','Financial controller'),
  ('company_owner','Company owner')
on conflict(code) do nothing;
