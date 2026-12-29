-- AP-W2 FIRST CORRECTIVE-DELETE EXERCISE (CTO adjudication-ap-enumeration-ratification-2026-12-27 §4
-- + adjudication-ledger-chain-disposition-2026-12-27 D5.2, BINDING; oracle: compliance
-- ap-w2-financial-approval-revocation-oracle-2026-12-27 W2-F1..F6).
-- Revocation+grant atomic in this single file per doctrine condition 2. Minimal-delta shape:
-- retained rows never leave the table. Revoked rows byte-enumerated with reasons per condition 1:
--   (company_owner, financial.approval.prepare) — CO holds nothing in the three-way split
--   (company_owner, financial.approval.review) — CO holds nothing
--   (company_owner, financial.approval.approve) — CO holds nothing
--   (accounting, financial.approval.review) — AC holds prepare only
--   (financial_controller, financial.approval.prepare) — FC holds review only
--   (financial_controller, financial.approval.approve) — FC holds review only
-- Post-state invariant (W2-F1): prepare={accounting}, review={financial_controller},
-- approve={executive_management}. The wraparound edge closes at role grain: approve is
-- EX-only and EX holds no prepare — approver≠preparer structural, not pairwise-dependent.
-- Trigger bytes (validate_approval_event) untouched per W2-F6: permission-plane repair only.

delete from role_permissions
where (role_code,permission_code) in (
  ('company_owner','financial.approval.prepare'),
  ('company_owner','financial.approval.review'),
  ('company_owner','financial.approval.approve'),
  ('accounting','financial.approval.review'),
  ('financial_controller','financial.approval.prepare'),
  ('financial_controller','financial.approval.approve')
);

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('executive_management','financial.approval.approve')
) grants(role_code,permission_code)
on conflict do nothing;
