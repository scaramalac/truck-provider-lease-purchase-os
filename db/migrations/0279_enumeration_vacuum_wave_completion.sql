-- AP-W2 enumeration-vacuum wave completion (CTO adjudication-enumeration-vacuum-whole-surface
-- W1 + directive-enumeration-vacuum-wave-completion W5-a binding): the remaining vacuum
-- literals in ONE migration — piecemeal sequencing is how the vacuum accumulated.
-- census method byte-documented in lane-evidence/product-engineer/e1-equipment-provisioning-
-- and-e4-vacuum-census-2026-12-27.md: every enforced literal diffed against migration-plane
-- grants. role assignments follow the W2 ratification texture per plane; security-reviewer
-- spot-adjudication of the complete matrix rides this cycle per W5-b.
--
-- owner-exclusion doctrine applied to staff-authority write planes; owner read-plane
-- visibility preserved. integrations.manage owner-inclusion PROPOSED with explicit reasoning:
-- import/export operation is owner-operational small-fleet texture (data ingestion, not
-- attestation) — byte-evidence: the e2e monolith's import plane is genuinely owner-operated
-- and integrations.manage was CO+SA in every seed-era enumeration. flagged for adjudication.

-- system_administrator is seed-born only — role birth precedes grants (same genus as 0278's
-- maintenance_personnel birth; FK role_permissions_role_code_fkey correctly refuses otherwise).
insert into roles(code,name) values
  ('system_administrator','System administrator')
on conflict(code) do nothing;

insert into permissions(code,description) values
  ('dashboard.executive.read','read the executive dashboard command surface'),
  ('operations.kpi.read','read operational KPI surfaces'),
  ('operations.kpi.manage','manage operational KPI definitions and targets'),
  ('governance.read','read governance registers and controls'),
  ('governance.manage','manage governance registers and control workflows'),
  ('integrations.manage','manage integration providers and import/export lifecycles'),
  ('launch_gate.read','read launch-gate status and evidence'),
  ('decisions.manage','manage unresolved management decision registers'),
  ('ancillary.manage','administer ancillary service catalog, pricing, elections, charges and operational records')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  -- dashboard.executive.read: executive visibility plane; owner inclusion consistent with
  -- read-plane visibility doctrine (it is the owner's business dashboard, read-only).
  ('executive_management','dashboard.executive.read'),
  ('financial_controller','dashboard.executive.read'),
  ('independent_auditor','dashboard.executive.read'),
  ('company_owner','dashboard.executive.read'),
  -- operations.kpi.read: modest read plane; compliance inclusion per the ratified
  -- manage-implies-read coherence principle (cannot strand manage holders without read).
  ('executive_management','operations.kpi.read'),
  ('independent_auditor','operations.kpi.read'),
  ('compliance','operations.kpi.read'),
  ('company_owner','operations.kpi.read'),
  -- operations.kpi.manage: KPI definition is operational-governance staff authority;
  -- owner excluded write-plane.
  ('compliance','operations.kpi.manage'),
  ('executive_management','operations.kpi.manage'),
  -- governance.read: oversight-plane breadth consistent with audit posture.
  ('executive_management','governance.read'),
  ('compliance','governance.read'),
  ('legal_counsel','governance.read'),
  ('independent_auditor','governance.read'),
  ('company_owner','governance.read'),
  -- governance.manage: governance-register administration is compliance-plane staff
  -- authority; executive inclusion mirrors the wave's manage-plane texture.
  ('compliance','governance.manage'),
  ('executive_management','governance.manage'),
  -- integrations.manage: {EX} interim per security-reviewer spot-adjudication B1/B3 —
  -- SA grants deleted (re-creates special-user-outside-enumeration texture; FK-necessity
  -- explains the role birth, not the grants); CO excluded per conservative-default doctrine
  -- pending phase-40 — adding later is free, revoking later is corrective-delete cost.
  -- SA birth left empty-but-born (harmless if grantless, W4 disposition pending).
  ('executive_management','integrations.manage'),
  -- launch_gate.read: gate visibility is broad-operational — every plane that acts under
  -- gate control needs to read gate state; mirrors the seed-era universal spread.
  ('executive_management','launch_gate.read'),
  ('financial_controller','launch_gate.read'),
  ('accounting','launch_gate.read'),
  ('compliance','launch_gate.read'),
  ('legal_counsel','launch_gate.read'),
  ('equipment_management','launch_gate.read'),
  ('independent_auditor','launch_gate.read'),
  ('company_owner','launch_gate.read'),
  -- decisions.manage: management-decision register is staff authority; owner excluded.
  ('executive_management','decisions.manage'),
  ('compliance','decisions.manage'),
  ('legal_counsel','decisions.manage'),
  -- ancillary.manage: catalog/operational acts only per W2(a) — consent-chain enforcement
  -- re-vocabularied to stage-granular permissions in the same wave (lib/actions/ancillary.ts
  -- recordAncillaryConsentEvidenceAction -> ancillary.consent.prepare: evidence intake is
  -- preparation-stage dossier composition per 0189's chain design).
  ('equipment_management','ancillary.manage'),
  ('accounting','ancillary.manage'),
  ('compliance','ancillary.manage')
) grants(role_code,permission_code)
on conflict do nothing;
