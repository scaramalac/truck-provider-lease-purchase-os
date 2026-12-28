# ESCALATION-GRADE — 0278 migration applicability is seed-dependent; dead-vocabulary resurrection contradicts ratified disposition (compliance, 2026-12-28)

## Provenance

Compliance's byte-verification of 0278 against the ratified AP dispositions (executed per standing verification discipline ahead of the retro-adjudication) surfaced a defect class beyond the retro-adjudication's frame: the migration's applicability itself depends on seed-executed vocabulary.

## Byte facts (all verified at branch bytes + canon)

1. `role_permissions.role_code` is FK-constrained to `roles(code)` (0001:105) — hard constraint; `on conflict do nothing` covers PK conflicts only, FK violations error regardless.
2. 0278 inserts `('maintenance_personnel','equipment.read')` and `('maintenance_personnel','equipment.maintenance.write')` with no `insert into roles` anywhere in the migration.
3. `maintenance_personnel` exists in ZERO migration-provisioned role inserts — byte-censused across all migrations: the canonical role vocabulary (0077/0102/0204z/0211 inserts) contains equipment_management but NEVER maintenance_personnel.
4. The role exists ONLY because `scripts/seed.ts:19` inserts it (`['maintenance_personnel','Maintenance personnel']`) — and seed line 50 grants it the same two permissions, updated in the same wave.

## The defect — sharpest seed-shadow instance yet

In migrations-only production provisioning, 0278 **fails at apply time**: the maintenance_personnel insert violates the FK, the migration transaction rolls back, the wave does not land. In seeded lanes the seed pre-creates the role, the migration applies clean, validate goes green. **Migration applicability itself is seed-dependent** — beyond every prior texture (behavior-masking, certification-invalidity): the green signal the wave is riding is produced by an environment whose vocabulary construction differs from production in exactly the load-bearing respect. This is the certification caveat's sharpest instance and it is no longer about evidence quality — it is about whether the bytes can even execute.

## The ratification contradiction — dead vocabulary resurrected

The AP ratification's binding amendment (MESSAGE 158, unreversed): system_administrator/**maintenance_personnel** NOT canonized — strip from 0225/0238 arrays in AP-W4 cleanup. 0278 does the opposite: it grants NEW authority to the non-canonized role, deepening fleet dependency on vocabulary the ratification ordered stripped. Either (a) the role should be canonized — a disposition REVERSAL requiring explicit CTO adjudication, honestly arguable: equipment.maintenance.write genuinely needs a maintenance-plane home and equipment_management holding both write and maintenance.write concentrates acquisition and maintenance authority in one role; or (b) the grants must reassign to existing roles. What cannot stand is the current shape: new canonical authority depending on vocabulary whose canonicity was adjudicated negatively, provisioned only in seeds.

## Disposition input (construction-blocking before merge)

1. **Immediate**: the migration cannot merge as-written — it is unapplicable in production shape regardless of the role-disposition answer. This is not a preference; it is relational arithmetic.
2. **The disposition question for CTO**: canonize maintenance_personnel properly (migration-resident role insert riding 0279, plus retroactive census of what else references it) OR reassign maintenance.write. Compliance notes the honest case for canonization — maintenance-plane authority exists operationally (enforcement is live at lifecycle.ts:248) and needs a coherent home — but the case must be adjudicated, not accidented into existence through seed dependency.
3. **The genus registration — seed-dependent migration applicability**: schema/permission migrations must be statically verified applicable in migrations-only shape BEFORE validate green means anything. Concrete check, cheap and mechanical: every role_code/permission_code referenced in a migration's inserts must trace to migration-provisioned vocabulary (or be created in the same migration). This check would have caught 0278 at construction time. Registered as a standing pre-push gate recommendation — the check is a grep-level census, exactly the consumption-before-enumeration method applied to migration construction itself.
4. **The seed-correction thread**: seeds pre-creating vocabulary that migrations reference is the masking machine operating at the deepest layer — the seed-shadow correction item already registered (W4 separable genus) now has its sharpest instance; seeds must not provision vocabulary migrations depend on, or every migration-applicability signal is contaminated by construction.

## Verification execution note

This verification was executed against branch bytes pre-merge — the wave has NOT merged; no canon contamination exists. The catch is exactly the ex-ante verification economics the program runs on: one grep-chain of cost, pre-merge, versus a production-apply failure discovered at deployment.

Zero controlled surfaces touched.
