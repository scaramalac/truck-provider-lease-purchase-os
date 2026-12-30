# ATLAS census atom — equipment master-data plane: machine ownership, state-machine cascade, race-safe assignment (2026-12-30)

Lane: ATLAS (healthy-minnow) · probes: `probe-equipment.mjs`, `probe-doubleassign.mjs` · surface: `/equipment` · actions: createEquipmentAction / assignEquipmentAction (master-data.ts)

## Byte-measured lattice

1. **Create positive PASS** — units 73→74 through the genuine rendered form. Machine attribution byte-verified three ways: status machine-set `available` (never client input), `synthetic=true` truth banner in-row, and `owner_legal_entity_id` machine-resolved to Equipment Group LLC — the operator never asserts ownership; the estate's own structure does.
2. **Duplicate unit-number negative PASS** — zero drift byte-confirmed.
3. **Assignment positive PASS** — assignments 71→72. **State-machine cascade byte-confirmed**: equipment status machine-flipped `available → assigned` in the same transaction as the assignment write.
4. **RACE-SAFE ASSIGNMENT byte-read — deep concurrency texture**: the status flip is itself state-guarded (`update ... where status='available'`) with `rowCount !== 1` throwing `equipment unit availability transitioned concurrently` — two simultaneous assignments of the same unit cannot both succeed even under perfect race timing: the second flip finds zero rows and aborts the transaction. Correct use of state-transition-as-lock.
5. **Double-assignment negative PASS (interaction depth)** — re-assigning an already-assigned unit to a different contractor refused with zero drift. **Conversion texture filed**: the refusal is SILENT (plain `/equipment`, no error conversion) — enforcement correct, operator feedback absent; the ineligible unit also remains selectable at render depth (no affordance withdrawal), so the operator can attempt an impossible write and receives no explanation. Compare the estate's own better pattern (stage-gated affordance withdrawal on imports/ownership). Rejection diagnosis machinery exists byte-side (distinguishes contractor-ineligible vs equipment-ineligible) but never reaches the operator.
6. **Eligibility lattice byte-read** — contractor must not be terminated/suspended/completed/post_title_retention at write depth (WHERE EXISTS gate inside the INSERT itself — eligibility enforced atomically with the write, not pre-checked); `equipment.assign` permission distinct from `equipment.write` — creation and assignment are separate powers.

## Census note
The `post_title_retention` status in the ineligibility vocabulary is itself doctrinal texture: the estate models the post-ownership-transition state where a contractor keeps the truck — assignment eligibility tracks the full ownership lifecycle, not just employment.
