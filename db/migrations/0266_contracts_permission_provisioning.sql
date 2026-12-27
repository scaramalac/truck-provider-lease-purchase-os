-- AP-W1 contracts family (CTO adjudication-ap-enumeration-ratification-2026-12-27, BINDING):
-- all five contracts.* gate literals had zero migration-authored existence — legal-instrument
-- lifecycle, protected-party family. Ratified enumeration implemented exactly:
--   contracts.generate: legal_counsel only (fail-closed; adding later is one migration,
--     removing is a correction)
--   contracts.read: company_owner+executive_management+legal_counsel+independent_auditor+
--     compliance+financial_controller
--   contracts.draft: legal_counsel; contracts.counsel_approve: legal_counsel EXCLUSIVE
--     (constitutive function, rule 2); contracts.business_approve: company_owner+
--     executive_management (convergent rows ratified as agreed)
-- SoD distribution (APW1-3): business_approve CO+EX / counsel_approve LC — the two-key
-- contract chain distributes across planes with counsel exclusivity mechanically enforced.
-- FK-forced byte order: registry before grants.

insert into permissions(code,description) values
  ('contracts.read','read contract instances, templates and execution state'),
  ('contracts.draft','draft contract instruments from approved templates'),
  ('contracts.generate','generate executable contract instruments (counsel-gated)'),
  ('contracts.business_approve','business-plane approval of contract instruments (first key)'),
  ('contracts.counsel_approve','legal counsel approval of contract instruments (second key, counsel-exclusive)')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('company_owner','contracts.read'),('executive_management','contracts.read'),('legal_counsel','contracts.read'),
  ('independent_auditor','contracts.read'),('compliance','contracts.read'),('financial_controller','contracts.read'),
  ('legal_counsel','contracts.draft'),
  ('legal_counsel','contracts.generate'),
  ('company_owner','contracts.business_approve'),('executive_management','contracts.business_approve'),
  ('legal_counsel','contracts.counsel_approve')
) grants(role_code,permission_code)
on conflict do nothing;
