-- AP-W1 settlement family (CTO adjudication-ap-enumeration-ratification-2026-12-27, BINDING):
-- all six settlement.* gate literals had zero migration-authored existence — seed-masking
-- genus, money plane, protected-party family. Pure additive provisioning: byte-census
-- confirmed zero pre-existing canon grants, so no corrective deletes are required in this
-- wave. Ratified enumeration implemented exactly:
--   settlement.draft/import: accounting only (approver must not prepare what it approves)
--   settlement.read: accounting+financial_controller+executive_management+company_owner+
--     compliance+independent_auditor+contractor (CT mandatory per dual-use — genuine portal
--     consumers at app/portal/settlements/; contingent on per-wave contractor-horizontal probe)
--   settlement.approve: financial_controller; settlement.post: accounting;
--   settlement.correct: financial_controller (convergent rows ratified as agreed)
-- SoD distribution (APW1-3): draft AC / approve FC / post AC — no single role holds a
-- complete chain. independent_auditor read-only mechanically. Step-up coherence (APW1-6):
-- financial_controller is inside the 0261 nine-role ceremony enumeration — no
-- unreachable-in-practice grant. FK-forced byte order: registry before grants.

insert into permissions(code,description) values
  ('settlement.read','read settlement statements, lines and reconciliation state'),
  ('settlement.draft','prepare draft settlement statements for contractor periods'),
  ('settlement.import','import freight and deduction source data into settlement workflows'),
  ('settlement.approve','approve prepared settlement statements (separation-of-duties bound)'),
  ('settlement.post','post approved settlement statements to the ledger (separation-of-duties bound)'),
  ('settlement.correct','correct posted settlements through reversal-preserving lifecycle')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('accounting','settlement.read'),('financial_controller','settlement.read'),('executive_management','settlement.read'),
  ('company_owner','settlement.read'),('compliance','settlement.read'),('independent_auditor','settlement.read'),('contractor','settlement.read'),
  ('accounting','settlement.draft'),
  ('accounting','settlement.import'),
  ('financial_controller','settlement.approve'),
  ('accounting','settlement.post'),
  ('financial_controller','settlement.correct')
) grants(role_code,permission_code)
on conflict do nothing;
