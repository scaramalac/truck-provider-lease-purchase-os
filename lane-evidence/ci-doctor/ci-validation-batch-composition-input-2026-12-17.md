# CI Doctor — validation-critical batch composition input (2026-12-17)

**Canon base:** `3f42ad676cbb856b1228de8eb1a66425184f58ad`  
**Machine artifact:** `ci-validation-batch-composition-input-2026-12-17.json`  
**Authority boundary:** this is a non-authoritative input for CTO/Noe batch-manifest construction. It does **not** authorize landing, alter freeze scope, or replace independent review.

## Why this exists

Devin Coach cycle 9 correctly identified the missing control: the fleet has many well-formed patch artifacts but no schema-versioned composition manifest or scope cut. CI Doctor therefore probed the validation-critical patch chain mechanically and encoded dependency/review state in machine-readable form. Mechanical composability is necessary but **not sufficient** for inclusion; CTO/Noe still own scope.

## Mechanical chain probe

The following exact canonical patch bytes were applied in this order at the canon base, then reverse-applied:

1. migration-list CI wiring `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`
2. migration-EOL canonical v2 `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`
3. Gate-C hash-only matching `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`
4. scan-373 text correction `e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf`
5. settlement-overlap test isolation `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`
6. IVC-R9..R11 staged repair `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828`
7. v5 oracle-manifest wiring `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb`

Results:

| check | result |
|---|---|
| chained `git apply` | PASS for all seven patches |
| `git diff --check` | PASS |
| `npm run typecheck` | PASS, exit 0 |
| focused vitest, six files / 81 tests | 75 passed; 6 failed at missing local environment prerequisites |
| post-probe tree | clean; all patches reverse-applied |

The six failures are environmental, not candidate assertion failures: this lane lacks `DATABASE_URL`, `AUTH_SECRET`, and `MIGRATION_DATABASE_URL`. The failing tests stopped in environment validation or credential guards (`lib/env.ts` Zod parsing and the migration-owner credential guard). They must be replayed on an authorized validation host before batch landing; this probe does not claim DB-backed validation.

## Composition findings

- **No mechanical conflict** among the validation-critical migration, Gate-C, settlement, collector, and oracle-wiring patches in the probed order.
- Known overlapping surfaces remain compatible:
  - migration-list CI wiring + migration-EOL v2 both touch `tests/unit/phase12-traceability.test.ts` but chained cleanly;
  - hash-only + scan-373 both touch `scripts/gate-c-evidence-registry.ts` but chained cleanly, matching the earlier both-orders apply-check.
- `gate-c-final-zero-count-scan.json` byte-restore is **not** a patch-chain item. It is an unconditional byte-restoration operation to content sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`; current canon bytes remain mutated at `b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c`.
- Migration-list CI wiring touches `.github/workflows/ci.yml`. Until CTO closes the workflow-freeze taxonomy ambiguity, this input treats validation-orchestration files as controlled surfaces. The patch remains batch material either way.

## Scope-cut input, not scope decision

Recommended classification for CTO/Noe:

- **Certification-blocking validation repairs:** artifact byte-restore, IVC-R9..R11, settlement test isolation, migration-EOL canonical v2, migration-list CI wiring, Gate-C hash-only matching.
- **Small required truth correction:** scan-373 text correction, after Security/reviewer semantic adjudication.
- **Scope decision required:** v5 oracle-manifest wiring. It is small and mechanically composable, but Devin Coach's treadmill warning applies: well-formedness alone should not automatically expand first-batch scope.
- **Not batch-eligible as-is:** product/evidence scanner v16 (Pluto FAILed containment boundary; narrow v17 required) and GM-R3 matrix v1 (CI Doctor FAILed as closure; narrow v2 or defer).

## Required before landing

1. Exact independent PASS reviews against the exact canonical patch hashes in the machine artifact. Implementer validation does not count.
2. DB-backed replay of migration-runner, ancillary lifecycle, correction-boundary, and nonproduction fixture tests on an authorized host.
3. Gate-C validation using an explicit scratch output path; never overwrite or regenerate the grandfathered artifact.
4. Post-staging byte identity verification for every patch and post-landing artifact sha256 verification for the byte-restore.
5. CTO/Noe publication of the authoritative batch manifest with included/deferred scope classes and dependency edges.
