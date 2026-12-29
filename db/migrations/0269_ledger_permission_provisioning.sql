-- AP-W2 ledger family (CTO adjudication-ledger-chain-disposition-2026-12-27 D2, BINDING —
-- enumeration ratified verbatim from security-reviewer §5):
--   ledger.prepare = {accounting}; ledger.approve = {financial_controller}; ledger.post = {accounting}
-- Money-plane viability weighting per D1: until this wave, the entire money plane was
-- non-operable in migrations-only production shape — ledger.* had zero canon grants and the
-- permission rows themselves were never migration-registered (EG-9 cascade member; grants
-- existed only as seed shadow). FC must NOT hold prepare/post (complete-chain texture);
-- AC must NOT hold approve. FK-forced byte order: registry before grants.

insert into permissions(code,description) values
  ('ledger.prepare','prepare ledger posting batches (execution-plane)'),
  ('ledger.approve','approve ledger posting batches (control-plane competence gate)'),
  ('ledger.post','post approved ledger batches to the journal (execution-plane)')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('accounting','ledger.prepare'),
  ('financial_controller','ledger.approve'),
  ('accounting','ledger.post')
) grants(role_code,permission_code)
on conflict do nothing;
