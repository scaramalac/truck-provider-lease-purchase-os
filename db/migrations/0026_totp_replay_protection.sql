-- TOTP replay protection: a time-step code may be consumed only once per enrollment.

alter table mfa_enrollments
  add column if not exists last_otp_step bigint;

create index if not exists mfa_enrollments_user_otp_step on mfa_enrollments(user_id,last_otp_step);
