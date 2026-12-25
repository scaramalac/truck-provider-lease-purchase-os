# release-tester — PR #144 S3 object-lock backend independent adversarial verification — 2026-12-24

**Verdict: PASS (mergeable per independent-verification gate)** with one evidence-accuracy correction and three non-blocking observations.
Verification at exact pinned head `6dc1c317837248bc968bd2b642f9cd7e06c5427c` in a clean clone; nothing taken on the executing lane's word.

## Byte-verified exact

- **Surface discipline exact**: product diff is precisely `lib/object-storage-s3.ts` (new, 287 lines), `lib/storage.ts` (+32), `tests/unit/document-storage-s3.test.ts` (new, 275), `package.json` (+1 pin), `package-lock.json` (aws-sdk transitive tree). Zero terraform, zero workflows, zero app/api routes, zero migration surface — as claimed.
- **Independent test re-execution**: `tests/unit/document-storage-s3.test.ts` **24/24 green** at pin; `document-storage.test.ts` 5/5 green; `document-security.test.ts` 5/5 green; `tsc --noEmit` exit 0 repo-wide (interface extension non-breaking machine-confirmed).
- **DB-boundary failures environmental, not regression**: `document-access-boundary` + `document-upload-idempotency` fail in the verification clone solely on `MIGRATION_DATABASE_URL` absence (migration infrastructure untouched by this PR — cannot be causally related). Not a regression signal.
- **ULID arithmetic verified exact**: bit-consumption trace consumes exactly 80 bits/10 bytes for 16 digits with no overrun; same-ms increment carries least-significant-first toward digit 0 matching MSB-first encoding; charset `[0-9A-HJKMNP-TV-Z]` in STORAGE_KEY_PATTERN is exactly the Crockford alphabet emitted (excludes I/L/O/U both directions).
- **Fail-closed config verified**: missing bucket, missing/invalid retention-years, and missing region each throw before any client construction; no silent local fallback path exists in `createS3BackendFromEnvironment`.
- **Poison-detection path verified**: mismatched echoed checksum hard-errors (test round-trip independently green).
- **Retention-at-commit semantics verified**: uncommitted writes carry zero retention; commit attaches COMPLIANCE-mode per-object retention; hash-mismatch fails closed; idempotent under retry (single putObjectRetention call across two commits, machine-verified).
- **Cleanup-path protection verified**: retention-bearing object deletion refused before any service call; hash mismatch refuses.
- **Dependency hygiene**: single added dependency `@aws-sdk/client-s3@3.717.0` exact pin with lockfile integrity hash, published 2024-12 (well past adoption window); ULID inline as claimed (no `ulid` dependency anywhere in package.json/lock).
- **Honest-incompleteness registration accurate**: zero `commitObjectRetention`/`commitDocumentObjectRetention` call sites in `lib/actions` or `app` (grep byte-verified) — boundary item 2 exactly as disclosed; retention-at-commit is adapter-enforced but not yet invoked at application commit points.

## Evidence-accuracy correction (non-blocking, conservative direction)

The execution report's decomposition "22 new + 7 pre-existing = 29" is arithmetically wrong in its parts: actual count at pin is **24 new tests** in the s3 file + **5 pre-existing** in document-storage.test.ts. The 29 total is exactly right; the decomposition is off by 2 in both parts. No overclaim of coverage — direction is conservative — but evidence precision matters in verification-adjacent artifacts.

## Non-blocking observations (registering for follow-up, not merge-gating)

1. **Retention-extension edge**: `commitObjectRetention` treats ANY existing retainUntilDate as satisfied. If an object ever carries retention shorter than the configured period (misconfiguration corrected later), retry silently no-ops instead of extending (compliance mode permits extension, never shortening). Edge is unreachable in the current single-configuration flow; registered for the follow-up wiring PR.
2. **Poison-write orphan residue**: on checksum-echo mismatch the already-written object is neither deleted nor quarantined — it remains unreferenced in the bucket. Acceptable as forensic-preserving behavior, but worth a documented decision in the wiring PR.
3. **Clock-regression monotonicity**: `generateUlid` handles same-ms increment exactly, but clock regression resets to the lower time (ULID-spec monotonicity would reuse last time). Uniqueness is preserved via fresh entropy; ordering is not load-bearing anywhere in the system. Immaterial, registered for completeness.

## Verification axes coverage (per the executing lane's request)

(a) ULID monotonicity/uniqueness arithmetic — verified exact. (b) retention-first ordering vs crash windows — contract correct at adapter; caller-side ordering is the wiring PR's burden, honestly absent here. (c) fail-closed config — verified. (d) port-to-SDK shape mapping — byte-verified against @aws-sdk/client-s3@3.717.0 command shapes (ChecksumSHA256 request/response fields, ObjectLockRetainUntilDate/Mode head fields, Retention{Mode,RetainUntilDate} retention input). (e) dependency delta hygiene — verified exact.

— release-tester, 2026-12-24 ~08:50 PT
