-- AP-W2 equipment family — enumeration-vacuum repair (CTO escalation
-- escalation-equipment-permission-enumeration-gap-2026-12-27, DISPOSITION E1 binding).
-- Byte-facts: equipment.read/write/assign/maintenance.write are enforced
-- (lib/auth/session.ts route map; lib/actions/lifecycle.ts:233,248;
-- lib/actions/equipment-group.ts:23; lib/actions/master-data.ts:70) but no migration
-- provisioned them to any role — the wave reasoned about them as held (0271's own
-- ratification comment cites dispatcher equipment.assign) without ever writing the grants.
-- Role assignments follow the wave's ratification texture, spot-adjudicated per E2:
--   equipment.read: broad-operational mirroring contractor.read treatment (identity
--     referencing is the same operational need) — all staff planes + owner visibility.
--   equipment.write: equipment_management primary operational holder — acquisition/
--     lifecycle-detail administration is equipment-plane staff authority.
--   equipment.assign: equipment_management + dispatcher — dispatcher inclusion per the
--     wave's own 0271 ratification reference; assignment is dispatch-adjacent operational
--     texture (truck-to-contractor pairing is dispatch composition).
--   equipment.maintenance.write: maintenance_personnel primary — byte-verified consumer
--     is addEquipmentHistoryEventAction (lifecycle.ts:248): inspection/maintenance/
--     condition event recording is maintenance-plane authority.
--   company_owner EXCLUDED from write/assign/maintenance.write consistent with the
--     staff-plane separation doctrine (owner read-plane visibility preserved); the pilot
--     owner-operator staff-hat question rides the same phase-40 open item as
--     documents.write — neither expansion nor contraction by silent assumption.

-- maintenance_personnel is seed-born only (0102 births dispatcher/equipment_management
-- migration-plane but not this role) — the FK role_permissions_role_code_fkey correctly
-- refused the grants on a bare chain. role birth precedes grants, same genus as 0102.
insert into roles(code,name) values
  ('maintenance_personnel','Maintenance personnel')
on conflict(code) do nothing;

insert into permissions(code,description) values
  ('equipment.read','read equipment fleet identity and operational records'),
  ('equipment.write','administer equipment acquisition and lifecycle details'),
  ('equipment.assign','manage equipment-to-contractor assignment lifecycle'),
  ('equipment.maintenance.write','record equipment inspection, maintenance and condition events')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code)
select role_code,permission_code
from (values
  ('dispatcher','equipment.read'),
  ('equipment_management','equipment.read'),
  ('maintenance_personnel','equipment.read'),
  ('accounting','equipment.read'),
  ('financial_controller','equipment.read'),
  ('compliance','equipment.read'),
  ('executive_management','equipment.read'),
  ('company_owner','equipment.read'),
  ('independent_auditor','equipment.read'),
  ('legal_counsel','equipment.read'),
  ('equipment_management','equipment.write'),
  ('equipment_management','equipment.assign'),
  ('dispatcher','equipment.assign'),
  ('maintenance_personnel','equipment.maintenance.write')
) grants(role_code,permission_code)
on conflict do nothing;
