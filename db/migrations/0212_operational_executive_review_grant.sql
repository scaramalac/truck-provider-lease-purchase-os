-- Executive operational reviewers may both review and approve as distinct people;
-- person-level separation remains enforced by approval lifecycle lineage.

insert into role_permissions(role_code,permission_code) values
  ('executive_management','operational.approval.review')
on conflict do nothing;
