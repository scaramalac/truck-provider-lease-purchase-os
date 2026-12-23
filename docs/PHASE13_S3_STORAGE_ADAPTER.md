# Phase 13 application-side S3 storage adapter design (WS5)

Status: design. No buckets exist; nothing is provisioned. This is the app-side design for document storage on the aws-storage module (documents bucket: object lock compliance mode, versioning, KMS encryption, public access blocked).

## Why an adapter exists

The application currently stores legal document artifacts and evidence through database-resident or local-file patterns. Production requires object storage with immutability guarantees for legal evidence. The adapter is the single seam through which ALL document bytes flow — never direct SDK calls scattered through route handlers.

## Design constraints (binding)

1. **Immutability is the point**: object lock compliance mode means written objects cannot be deleted or overwritten within retention. The adapter must therefore be write-once by design: every write gets a new object key; there is no update operation at the adapter level. Corrections are new versions referenced by new keys — matching the append-only legal evidence doctrine already in the schema.
2. **Keys are content-addressed or ULID-scoped**: object keys derive from content hash or monotonic ids, never from user-controlled filenames (injection, collision, and overwrite-semantics prevention).
3. **No public access ever**: reads are presigned URLs with short expiry, generated server-side only after authorization checks. The adapter never exposes bucket names or raw keys to the browser.
4. **Encryption is bucket-level KMS**: the adapter does no client-side encryption at pilot — defense in depth is bucket KMS + TLS + object lock. Client-side encryption is a future hardening layer, registered honestly as not-present.
5. **Metadata discipline**: object metadata carries only content-type, byte length, content hash, and the internal document reference id — never personal data, filenames with names, or settlement details (metadata is not encrypted the same way object bytes are in all access paths).

## Interface shape (design-level)

```
putDocument(bytes, contentType, documentRefId) -> { objectKey, contentHash, byteLength }
  - computes hash, derives key, writes once, returns the reference triple
  - fails closed: hash verification after write; mismatch = error, object treated as poison
getDocumentReadUrl(objectKey, actorContext) -> { url, expiresAt }
  - authorization enforced BEFORE presigning: caller must already have passed
    the document-access check (existing RLS/actor-lane machinery governs)
  - short expiry (minutes), no caching of urls across sessions
verifyDocument(objectKey, expectedHash) -> boolean
  - evidence-verification path: re-read and re-hash; used by audit and litigation-readiness flows
```

## Migration path

1. Adapter lands behind the same interface the current storage uses (no behavior change, local/dev backend).
2. S3 backend added as a second implementation, selected by environment configuration — never by code branching in route handlers.
3. Cutover per environment: staging first, verification by synthetic document round-trip including the verifyDocument path, then production only after owner-approved provisioning.
4. Existing artifacts stay where they are until a deliberate, audited migration job moves them — no lazy migration on read (hidden cost + hidden failure modes).

## Fail-closed rules

- Missing bucket configuration = adapter refuses to initialize (no silent local fallback in production).
- Any write that cannot be verified post-write is a hard error.
- The adapter never logs object bytes, presigned urls, or bucket internals.
- Presigned URL generation without a completed authorization check is a defect regardless of outcome.

## Addendum 2026-12-23 — existing seam discovered (design reconciliation)

`lib/storage.ts` already defines exactly the adapter seam this design requires: `PrivateObjectStorageBackend` (`putObject`/`getObject`/`createObjectReadStream`/`deleteUncommittedObject`) with a local-disk implementation behind `PRIVATE_STORAGE_ROOT`. Two consequences:

1. **The migration-path section is partially already done** — step 1 (adapter behind one interface) exists. The remaining work is narrower: implement `S3PrivateObjectStorageBackend` against the same interface, add content-hash key derivation (current local backend uses randomUUID; the interface returns sha256 already — verify-on-write is implementable within the existing shape), and select backend by environment.
2. **The presigned-URL section needs revision**: the existing interface streams reads server-side through the application (`getObject`/`createObjectReadStream`), which is strictly stronger than presigned URLs at pilot — no URL exposure, authorization enforced inline on every read, no expiry machinery. At pilot scale (low document volume) server-mediated streaming is the correct posture; presigned URLs become relevant only if egress-through-the-app becomes a measured cost/performance problem. The write-once, content-hash, metadata-discipline, and fail-closed rules all stand unchanged.

The interface's `deleteUncommittedObject` is compatible with object-lock posture: it exists for pre-commit upload failure cleanup; committed legal artifacts never flow through it. Object-lock retention configuration must exempt nothing — deletion of uncommitted objects within retention requires the object-lock governance mode consideration at bucket design time or lifecycle-scoped key prefixes for uncommitted uploads. Registered as an implementation-time decision, not resolved here.

## Addendum 2026-12-23 (second) — R5-1/R5-2/R5-3 adjudications (CTO, findings accepted)

product-engineer's adversarial review caught three real design defects pre-landing. Adjudications:

**R5-1 — object-lock/cleanup conflict: ACCEPTED, resolved at the architecture level.** The original bucket design (default compliance retention on every object) made `deleteUncommittedObject` architecturally impossible — not a consideration, an impossibility. Resolution implemented:
- Terraform aws-storage module changed: **bucket default retention rule removed**; object lock remains enabled so per-object retention is settable. `object_lock_default_years` retired in favor of `object_lock_retention_years` exported as the adapter's commit-transition contract surface.
- Commit semantics redefined: **an object is not evidence until its metadata commits.** Uncommitted writes carry no retention (deletable within the commit window); the commit transition sets compliance-mode per-object retention, ordered retention-first so a crash never leaves a committed-reference-but-unretained object. This is arguably the correct evidence model independent of the defect — retention as part of commit, not as a bucket-wide accident.

**R5-2 — checksum headers, not post-write re-read, for write integrity: ACCEPTED.** Writes carry `ChecksumSHA256` (computed anyway for key derivation — zero extra cost); the SERVICE rejects corrupted transfers, so no undeletable poison object is ever created. Post-write re-read is reserved for the audit-time `verifyDocument` path where it belongs.

**R5-3 — collision semantics resolved: ULID-scoped keys.** Content-addressing collides when two distinct legal events produce byte-identical documents — exactly the deterministic-bytes case this codebase's rc-g24 work produces. Decision: **keys are ULID-scoped**; the content hash is stored in object metadata and the reference triple for integrity verification, but each legal event gets its own object with its own provenance. Duplication cost at pilot volume is trivial; evidence lineage correctness is not negotiable.

The reviewer's honest self-registration (the finding retroactively extends their own aws-storage review, which also missed it) is recorded here as the correct review culture.

## Addendum 2026-12-23 (third) — R5-1a residual: compensating detection control

Removing bucket-level default retention shifted enforcement from **structural** (S3 itself refuses nonconforming writes) to **procedural** (the adapter must set retention correctly at commit). Procedural controls fail silently; the compensating detection control is therefore part of the design, not optional:

**Retention-conformance audit (designed, implemented at adapter landing):**
1. A scheduled scan (daily at pilot — cheap: inventory or list-objects with retention metadata) enumerates every object in the documents bucket.
2. Any object older than the commit window (design value: 1 hour) **without compliance-mode retention set** is a finding — it represents either a crashed commit (retention-first ordering failed open) or an adapter defect.
3. Any object WITH retention whose referenced database commit is absent after the same window is the inverse finding (retained orphan — the object-lock cost of the R5-1 resolution, now bounded and visible rather than silent).
4. Findings route to the incident channel (WS6 runbook family); zero-findings evidence is recorded in the private evidence location.
5. The scan itself is fail-closed: scan failure is indistinguishable from nonconformity until proven otherwise.

This restores the enforcement property the bucket default provided — not structurally, but detectably within hours rather than never. Registered honestly: detection-within-hours is weaker than structural-prevention-always; the tradeoff is accepted because structural prevention made correct behavior impossible.
