alter table contractors drop constraint if exists contractors_status_check;
alter table contractors add constraint contractors_status_check
  check (status in ('prospect','onboarding','active','suspended','terminated','completed','post_title_retention'));
