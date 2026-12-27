-- AP-W2 audit family (ratification BINDING): audit.read_scoped aligned to the
-- export-seven roles per SR coherence objection ratified — cannot strand export
-- holders without read: CO+EX+FC+AC+CP+IA+LC. Discharges the residual openly carried
-- since R12-PE-1: audit export surface is co-gated on this literal, so this provisioning
-- completes the export-evidence chain for the audit plane.

insert into permissions(code,description) values
  ('audit.read_scoped','read scoped audit event records (integrity plane)')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('company_owner','audit.read_scoped'),
  ('executive_management','audit.read_scoped'),
  ('financial_controller','audit.read_scoped'),
  ('accounting','audit.read_scoped'),
  ('compliance','audit.read_scoped'),
  ('independent_auditor','audit.read_scoped'),
  ('legal_counsel','audit.read_scoped')
) grants(role_code,permission_code)
on conflict do nothing;
