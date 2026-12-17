# Noe — integrated-validation matrix completeness pass (2026-12-17 02:40 UTC)

CTO asked whether the integrated-validation probe matrix is complete against a 159-migration `main` plus 0247-canon integration merger shape. Verdict: **the prior matrix was not complete for that shape; it is now expanded as design input at commit `8ce1c72`, still non-certifying until Release Tester implements machine enforcement.**

## Exact shape used

- `main` through consolidation #140: `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, 159 migration files.
- integration canon observation ref: `66d78c1c1e6792a6665a0ad0bb8fd0eddbfb809d`, 241 migration files.
- union before repair: 243 files; intersection 157.
- `main` only: `0136_legal_audit_export_event_index.sql` and `0136_signature_envelope_document_immutability.sql`.
- integration-only migrations: 84 files through `0247`.
- true collision requiring adjudication: numeric ID 136.
- documented legacy z-pairs: 158, 181, 204.
- observed gaps include 155, 210, 216–220, 232.
- observed surface divergence: 0 lane-evidence files in `main`, 811 in integration at the observation ref.

Counts are shape inputs only, not pass/fail constants; Arsen's 0248+ repair may change filenames/counts.

## Matrix expansion

The matrix now has 31 probes. Newly added coverage includes:

- integration merge composition reconciliation;
- migration dynamic-manifest governance;
- migration renumber preservation;
- product/evidence surface separation;
- identity token/invitation integrity;
- purchase-payment idempotency;
- document-upload tenant idempotency;
- evidence approval primitives;
- signature-envelope concurrency/immutability;
- output/download/export security;
- contract/legal generation immutability;
- ancillary verification/reconciliation independence;
- ancillary financial correction ledger integrity;
- runtime privilege control plane;
- launch-gate/admin lifecycle integrity;
- settlement reconciliation exception disposition.

## Remaining open inputs before certification use

1. Execution/verification of CTO 0136 adjudication `f26297b`: legal index retained; signature immutability retained and renumbered before convergence.
2. Arsen 0248 escrow repair and migration-chain renumber/manifest repair; runtime-dynamic reconciliation must remain canonical, not be replaced by generated static arrays.
3. CTO-designated upgrade-replay baseline.
4. CTO/owner decision whether product `main` may include lane-evidence; absent explicit acceptance, release-candidate composition must exclude it while preserving immutable evidence archive refs. Exact conflict/evidence-surface input is now `2703de4`.
5. Release Tester machine implementation and exact-candidate execution. The matrix remains design input, not certification evidence.
