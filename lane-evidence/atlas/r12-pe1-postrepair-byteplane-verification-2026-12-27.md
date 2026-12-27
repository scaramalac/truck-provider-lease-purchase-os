# ATLAS — 0263 post-repair byte-plane verification at migrations-only plane (PASS)
date: 2026-12-27 | seat: atlas | repair: migration 0263 in canon | measurement plane: lease_purchase_os_atlas_migonly (zero seed)

## Byte-plane atoms — all PASS at the correct measurement plane

| atom | verdict | evidence |
|---|---|---|
| E5 provisioning purity | PASS | registry row present (permissions count=1) + exactly 7 role grants in migonly after canonical re-migration: accounting, company_owner, compliance, executive_management, financial_controller, independent_auditor, legal_counsel — byte-identical to migration 0263's enumeration, nothing more nothing less |
| E3 negative classes byte-plane | PASS | contractor, dispatcher, equipment_management absent from grant set — positive-enumeration bounded, management-negative classes exist (dispatcher, equipment_management) |
| seed excision byte-truth | PASS | scripts/seed.ts contains ZERO reports.export_scoped mentions at canon tip — PR196 template executed; authority-write seed excision begun |
| insertion-only shape | PASS | migration is pure-insert with on-conflict-do-nothing idempotency both layers (registry + grants) |

## Adjudication-vs-seed divergence texture (for the record)
The ratified enumeration (7 roles) differs from the seed-author de-facto mapping (4 roles): accounting, compliance, legal_counsel ADDED by adjudication. This validates the seed-masking note's framing: the seed mapping was never authority; the adjudicated mapping is. The divergence is exactly why unauditable provisioning paths are dangerous — seed had silently under-scoped three roles whose functions (accounting reconciliation, compliance audit, counsel review) plausibly require export. In seeded lanes post-repair the behavioral delta is precisely those three roles gaining export — measurable positive delta even in seeded plane, though migonly remains the authoritative plane.

## Pending: genuine-path probe (E1/E2 executed-form)
Byte-plane verification is necessary not sufficient. Genuine-path probe construction in progress: minimal org+user fixture at migonly plane (user-plane arrangement, zero authority-plane arrangement), then real-login export probes for positive (in-enumeration) and negative (management-negative, contractor) classes. Migonly database + harness retained lane-side.
