# CI Doctor — validation batch composition probe v2 (2026-12-17)

**Canon base:** `e2eee19a`  
**Authority boundary:** mechanical composition evidence only. This does **not** authorize landing, freeze composition, or replace item-level/composed-tree independent PASS reviews.

## Probe scope

This refresh probes the current recommended first-batch patch chain from Noe's refreshed manifest, including the IVC cleanup-surfacing amendment that was absent from my v1 probe. Scanner v20, GM-R3 v3, oracle wiring, synthetic-email sweep, and RT-G24V-01 were **not** included: scanner v20 and GM-R3 v3 are FAILed, while oracle/synthetic-email/RT-G24V remain scope or staging decisions without final reviewed patch artifacts.

## Exact operations in order

1. Simulated Gate-C artifact byte-restore by extracting `docs/evidence/gate-c-final-zero-count-scan.json` from precedent commit `ba2726a9`.
   - current canonical content sha256 before simulation: `b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c`
   - extracted target content sha256: `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`
   - this was extraction of existing canonical bytes, **not regeneration**
2. Applied `ivc-r9-r11-repair-staged.patch` — `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828`
3. Applied `ivc-cleanup-surfacing-amendment-staged.patch` — `ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916`
4. Applied `settlement-overlap-test-isolation-repair-2026-12-17.patch` — `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`
5. Applied `migration-eol-canonical-hash-hardening-ci-doctor-v2.patch` — `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`
6. Applied `migration-list-governance-ci-wiring-2026-12-17.patch` — `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`
7. Applied `hash-only-matching-ci-doctor-v1.patch` — `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`
8. Applied `scan-373-text-correction-ci-doctor-v1.patch` — `e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf`

## Results

| check | result |
|---|---|
| artifact target extraction sha256 | PASS, exact `dbd82d88…85f5` |
| chained patch application | PASS, all seven patch artifacts |
| `git diff --check` | PASS, exit 0 |
| `npm run typecheck` | PASS, exit 0 |
| `npm run validate:migration-list` | PASS, exit 0 |
| focused vitest, six files / 81 tests | 75 passed / 6 failed at local environment prerequisites |
| reverse application | PASS, all seven patch artifacts |
| post-probe controlled tree | clean after refresh; artifact bytes restored to current canonical state |

The six focused-test failures are the same environmental stops as v1: this lane lacks `DATABASE_URL`, `AUTH_SECRET`, and `MIGRATION_DATABASE_URL`. They are not assertion failures and not evidence of patch interaction. They remain mandatory authorized-host DB replay items.

## Composition conclusions

- The recommended first-batch patch chain is mechanically composable in manifest order at canon `e2eee19a`.
- The IVC cleanup amendment composes cleanly after IVC-R9..R11.
- Migration-EOL v2 and migration-list CI wiring still compose cleanly on shared traceability surfaces.
- Gate-C hash-only and scan-373 still compose cleanly on the registry surface.
- Artifact byte-restore is independent of the patch chain and must remain an exact byte-extraction operation. Do **not** regenerate the grandfathered artifact after hash-only migration.
- Mechanical composability does not close open review gates: settlement second PASS, migration-list second PASS, scan-373 semantic adjudication, and composed-tree dual PASS remain required.

Supporting artifact: `ci-validation-batch-composition-v2-probe-2026-12-17.txt` sha256 `0413cfcf75de5d5e57179124901a27a5c2859729f9f733b37b3c436724f0270a`.
