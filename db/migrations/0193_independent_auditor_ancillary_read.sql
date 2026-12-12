-- Independent consent verifiers need read access to the operational verification workspace.

insert into role_permissions(role_code,permission_code)
values ('independent_auditor','ancillary.read')
on conflict do nothing;

