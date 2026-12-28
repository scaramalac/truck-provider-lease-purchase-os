-- 0283 enforcement_flashes runtime privilege policy registration
--
-- Blocking-incompleteness repair (same genus as 0280's initial omission, now in canon bytes):
-- 0281 created enforcement_flashes and granted SELECT to the management/contractor/system
-- runtime roles but never registered the table in runtime_table_privilege_policy. The migrate
-- tool's alignment gate (align_runtime_privileges) raises 'public tables missing anonymous
-- runtime privilege policy: enforcement_flashes' for ANY environment applying 0281 — the
-- integration chain is unappliable behind tip. Discovered by transport-primary during verify-DB
-- migration alignment 2026-12-28; zero policy rows byte-confirmed live.
--
-- Policy semantics mirror the constructor intent byte-evident in 0281's grant texture:
-- SELECT was granted to the three authenticated runtime roles and withheld from anonymous.
-- Writes remain exclusively inside the security-definer record_enforcement_flash path (A2
-- write-path exclusivity per the flash directive), so every runtime class is read-ceiling only.

insert into runtime_table_privilege_policy(table_name, actor_class, privilege_mode, rationale, migration_version) values
  ('enforcement_flashes', 'management', 'read_only', 'flash consumption is a read ceiling for management render planes — writes occur only through the security-definer record_enforcement_flash function', '0283'),
  ('enforcement_flashes', 'contractor', 'read_only', 'flash consumption is a read ceiling for contractor render planes — writes occur only through the security-definer record_enforcement_flash function', '0283'),
  ('enforcement_flashes', 'system', 'read_only', 'controlled-system lanes read enforcement flashes for evidence and reconciliation; writes remain inside the definer-function path', '0283'),
  ('enforcement_flashes', 'anonymous', 'no_access', 'anonymous runtime has no legitimate enforcement-flash visibility — enforcement detail is authenticated-session evidence only', '0283');

-- The alignment gate's second layer byte-confirmed the same omission for the write-path
-- function itself: 0281 granted EXECUTE on record_enforcement_flash to the three authenticated
-- runtime roles but never registered the execution policy. Policy mirrors the grant texture.

insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.record_enforcement_flash(uuid, text, text)',false,true,true,true,false,'flash write-path exclusivity: enforcement refusals convert to server-verified flashes through this definer function from management and contractor server-action lanes; system lane records for controlled workflows; anonymous never converts enforcement detail','0283')
on conflict(function_identity) do nothing;
