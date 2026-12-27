-- AP-W1 INTERIM amendment (CTO adjudication-ledger-chain-disposition-2026-12-27 D4, BINDING):
-- escrow.post_draft holders become {accounting, financial_controller}. The calculation/
-- execution surfaces are execution acts gated on a drafting vocabulary; the clicker-as-
-- approver anomaly makes them FC-only operable until the AP-W2 terminal redesign (two-step
-- prepare/approve ledger chain) lands. Preparation-plane access for both roles is coherent
-- in the terminal design, so this amendment is forward-compatible. Time-limited interim:
-- the launch-gate ledger carries the escrow ledger-chain redesign as a pilot-launch blocker.
-- Pure additive grant; no revocation. Migration bytes immutable — this supersedes the
-- AC-only cell in 0265 by amendment, exactly per adjudication.

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('financial_controller','escrow.post_draft')
) grants(role_code,permission_code)
on conflict do nothing;
