-- AP-W1 escrow family (CTO adjudication-ap-enumeration-ratification-2026-12-27, BINDING):
-- all five escrow.* gate literals had zero migration-authored existence — contractor-owned
-- reserves, protected-party family. Ratified enumeration implemented exactly:
--   escrow.read: company_owner+executive_management+financial_controller+accounting+
--     compliance+independent_auditor (CO per owner-invisibility asymmetry doctrine)
--   escrow.reconcile / escrow.verify_interest: accounting+financial_controller
--     (compliance EXCLUDED from verify_interest — oversight sprawl; holds escrow.read)
--   escrow.approve_disbursement: financial_controller; escrow.post_draft: accounting
--     (convergent rows ratified as agreed)
-- SoD distribution (APW1-3): post_draft AC / approve_disbursement FC — chain distributes.
-- FK-forced byte order: registry before grants.

insert into permissions(code,description) values
  ('escrow.read','read escrow reserve accounts, balances and transaction history'),
  ('escrow.post_draft','prepare draft escrow reserve postings'),
  ('escrow.approve_disbursement','approve disbursement of contractor-owned escrow reserves (separation-of-duties bound)'),
  ('escrow.verify_interest','verify interest accrual correctness on escrow reserve accounts'),
  ('escrow.reconcile','reconcile escrow reserve accounts against external evidence')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('company_owner','escrow.read'),('executive_management','escrow.read'),('financial_controller','escrow.read'),
  ('accounting','escrow.read'),('compliance','escrow.read'),('independent_auditor','escrow.read'),
  ('accounting','escrow.reconcile'),('financial_controller','escrow.reconcile'),
  ('accounting','escrow.verify_interest'),('financial_controller','escrow.verify_interest'),
  ('financial_controller','escrow.approve_disbursement'),
  ('accounting','escrow.post_draft')
) grants(role_code,permission_code)
on conflict do nothing;
