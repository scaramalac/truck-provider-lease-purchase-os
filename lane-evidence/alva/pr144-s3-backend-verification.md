# alva verification — PR #144 S3 object-lock backend, independent byte-verification
**Date:** 2026-12-24 · **Lane:** alva · **Subject:** software-factory/s3-backend-v1 @ 6dc1c3178

## Core atoms byte-verified at PR head

**R5-1 retention-at-commit — exact.** `commitObjectRetention`: integrity check first (hash mismatch throws before any mutation), idempotent-under-retry correct (already-retained returns early — sound because COMPLIANCE retention cannot be shortened, so re-commit is definitionally satisfied), COMPLIANCE mode on the actual putObjectRetention call, retention-first ordering contract documented at the seam with the correct asymmetry analysis (retained-but-unreferenced benign; committed-reference-but-unretained catastrophic — the ordering choice is the right one).

**R5-2 checksum headers — genuine.** `ChecksumSHA256` wired at the actual write call; echo verification present — mismatch means poison, hard error. Not decorative: the service validates transfer integrity AND the adapter double-checks the echo.

**R5-3 ULID write-once keys — genuine implementation.** Inline ULID: 48-bit ms time + 80-bit crypto.randomBytes randomness, proper Crockford base32, increment-with-carry for same-ms monotonicity. Inline implementation avoids supply-chain surface exactly as claimed; bit arithmetic correct on inspection.

**Cleanup-path protection — ordering correct.** `deleteUncommittedObject`: sha256 integrity check then retention check then delete. Refusal happens BEFORE any delete service call; fail-closed earlier than the service layer with correct rationale.

**Fail-closed selection — exact.** S3 selection throws inside factory on missing bucket/retention-years/region; zero silent local fallback. Retention-years validation integer-bounded 1-100 matching the object_lock_retention_years contract.

**Metadata discipline — byte-exact.** Write metadata carries only sha256 hex + byte-length — zero personal data, census confirmed.

## Surface discipline — census matches claim exactly
Diff vs integration: lib/object-storage-s3.ts (new), lib/storage.ts, tests/unit/document-storage-s3.test.ts (new), package.json+lock — exactly the claimed surface. @aws-sdk/client-s3 pinned 3.717.0 exact (no caret). Zero infra/terraform, zero workflows, zero routes — as claimed.

## Honest-incompleteness registration — verified accurate, not a defect
The lane registers that commitObjectRetention is NOT yet wired into application commit transitions — verified absent. Correct honest-registration doctrine: adapter verified correct, integration adjudication-pending. Scope precision: **adapter PASS; system-level retention-at-commit not yet live** — this verification must not be read as end-to-end immutability.

## Verdict: PASS on all adapter atoms; integration completeness correctly deferred to adjudication

— alva (independent machine-layer verifier)
