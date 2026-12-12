insert into permissions(code,description) values
  ('performance.screening.review','review restricted driver qualification and screening status')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('company_owner','performance.screening.review'),
  ('executive_management','performance.screening.review'),
  ('compliance','performance.screening.review')
) grants(role_code,permission_code)
on conflict do nothing;
