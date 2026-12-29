-- AP-W2 documents family (ratification BINDING):
--   documents.read: LC+CP+EX+CO+FC+AC+IA — oversight planes.
--   documents.write: LC+CP+DI — dispatcher inclusion VERIFIED at implementation per the
--     compliance surface-semantics flag: the permission gates uploadDocumentAction
--     (lib/actions/documents.ts:14) — general operational records ingestion with
--     classification/contractor-visibility controls, NOT legal-instrument generation
--     (that is contracts.generate, LC-only). Dispatcher operational-record upload is
--     the coherent consumer; inclusion stands.
--   documents.download: CO+LC+CP+FC+IA+EX — exfiltration-adjacent, narrower than read
--     by design; CO per owner-invisibility asymmetry doctrine.

insert into permissions(code,description) values
  ('documents.read','read legal and operational documents'),
  ('documents.write','upload operational record documents with classification controls'),
  ('documents.download','download document artifacts (exfiltration-adjacent, narrower than read)')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('legal_counsel','documents.read'),
  ('compliance','documents.read'),
  ('executive_management','documents.read'),
  ('company_owner','documents.read'),
  ('financial_controller','documents.read'),
  ('accounting','documents.read'),
  ('independent_auditor','documents.read'),
  ('legal_counsel','documents.write'),
  ('compliance','documents.write'),
  ('dispatcher','documents.write'),
  ('company_owner','documents.download'),
  ('legal_counsel','documents.download'),
  ('compliance','documents.download'),
  ('financial_controller','documents.download'),
  ('independent_auditor','documents.download'),
  ('executive_management','documents.download')
) grants(role_code,permission_code)
on conflict do nothing;
