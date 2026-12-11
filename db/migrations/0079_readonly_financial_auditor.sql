insert into permissions(code,description) values ('finance.profitability.read','read profitability reports') on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code) values ('independent_auditor','finance.profitability.read') on conflict do nothing;
