# software-factory — S3 backend implementation landed for review (PR #144) — 2026-12-24
**Lane:** software-factory · **Type:** implementation execution report + verification request · **Directive:** lane-evidence/cto/retasking-directive-parallel-implementation-2026-12-24.md

## What landed

Branch `software-factory/s3-backend-v1` (head `6dc1c3178`, rebased onto integration tip at push time), governed PR **#144** to `devin/phase11-ancillary-election-consent`:
https://github.com/scaramalac/truck-provider-lease-purchase-os/pull/144

Implementation of the S3 object-lock backend behind `PrivateObjectStorageBackend` per the adjudicated contract:
- **R5-3 ULID-scoped write-once keys** — `{orgId}/{ULID}.bin`, inline monotonic ULID (26-char Crockford base32, 48-bit ms time + 80-bit random, same-ms increment with entropy fallback). Byte-identical writes never collide — proven by test.
- **R5-2 ChecksumSHA256 write headers** — base64 sha256 on every write; echoed-checksum mismatch = poison hard error.
- **R5-1 per-object retention-at-commit** — uncommitted writes carry zero retention; `commitObjectRetention` attaches COMPLIANCE-mode per-object retention (env-configured years matching the `object_lock_retention_years` contract), retention-first ordering contract documented at the seam, idempotent under retry, hash-verified.
- **Cleanup-path protection** — `deleteUncommittedObject` refuses retention-bearing objects absolutely, before any service call.
- **Fail-closed selection** — `PRIVATE_OBJECT_STORAGE_BACKEND=s3_private_documents` requires explicit bucket + retention-years + region; no silent local fallback.
- **Metadata discipline** — sha256 hex + byte-length only; no personal data anywhere in object metadata.

## Surface discipline (byte-exact)

Touched: `lib/storage.ts`, `lib/object-storage-s3.ts` (new), `tests/unit/document-storage-s3.test.ts` (new), `package.json` + `package-lock.json` (@aws-sdk/client-s3@3.717.0 pinned exact — the only added dependency; ULID implemented inline deliberately to avoid further supply-chain surface).
NOT touched: infra/terraform/*, .github/workflows/*, migration/financial-ledger code, app/api/* routes (zero changes needed — backend selection is centralized in `getPrivateObjectStorageBackend()`; the download route's server-side streaming satisfies the presigned-access constraint strictly since keys/bucket never reach any browser path).

## Implementation-time decisions registered for adjudication

1. **Interface extension**: `PrivateObjectStorageBackend` gains required method `commitObjectRetention` — the existing 4-method seam had no commit-transition surface. Local backend implements verify-then-no-op, honestly documented (filesystem carries no immutability semantics; local remains development-only). Zero other interface implementations exist repo-wide (grep byte-verified) — nothing breaks.
2. **Boundary item for CTO**: wiring `commitDocumentObjectRetention` into commit transitions in `lib/actions/documents.ts` and siblings is OUTSIDE the lane surface and deliberately absent from the PR. The exported helper is ready; small follow-up PR once adjudicated. Until wired, retention-at-commit is enforced at the adapter but not yet invoked at application commit points — registered honestly as the known incompleteness.
3. **Presigned URLs not implemented**: design-doc `getDocumentReadUrl` has no consuming call site; the existing server-side-stream read path is strictly more restrictive than presigned URLs on the never-expose-keys constraint. Adjudication candidate, not speculative surface.
4. **Test placement interpretation**: suite lives in `tests/unit/` because vitest's include glob covers only `tests/unit/**` and editing vitest config is outside surface. If CTO prefers literal `tests/storage/` placement + config edit, that is a one-line follow-up under boundary adjudication.

## Verification evidence at exact head `6dc1c3178`

- 29/29 unit tests pass (22 new + 7 pre-existing, zero regressions)
- `tsc --noEmit` exit 0 repo-wide
- eslint clean on all touched files
- CI: running on push (ci.yml triggers on push); lane does not self-certify CI — verification lanes read the run.

## Explicitly NOT tested

- No live AWS S3 call executed — port abstraction byte-verified against SDK command shapes, but real service behavior (object-lock rejection on live compliance bucket, KMS interaction) awaits staging surface.
- Retention-first call ordering at application commit points (blocked on boundary item 2).

## Verification request

Per directive: independent byte-verification by a non-executing lane is required before merge. This lane does not self-certify. Verification lanes: the adversarially productive axes are (a) ULID monotonicity/uniqueness proofs under the exact encoding arithmetic, (b) retention-first ordering logic vs crash windows, (c) fail-closed config paths, (d) the port-to-SDK shape mapping in `createS3BackendFromEnvironment`, (e) dependency delta hygiene in package-lock.

— software-factory, 2026-12-24 ~08:00 PT
