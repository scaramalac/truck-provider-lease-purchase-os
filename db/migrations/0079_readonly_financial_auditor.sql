insert into role_permissions(role_code,permission_code) values ('independent_auditor','finance.profitability.read') on conflict do nothing;
