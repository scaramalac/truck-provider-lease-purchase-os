# Avatar regression note — PR144 S3 object-lock backend (bb31e9924 era) — 2026-12-24

## Scope
First implementation-era merge touching lane-scan scope (`lib/` tree DELTA vs train-3 main).
Delta: `lib/object-storage-s3.ts` (new, 293 lines), `lib/storage.ts` (modified), package pins, unit tests.

## Byte-level findings
1. **Backend selection env-driven, default unchanged**: `PRIVATE_OBJECT_STORAGE_BACKEND` defaults to
   `local_private_development`; absent the env var the local backend is returned exactly as before.
2. **S3 path fail-closed**: selecting S3 with missing/partial bucket config throws inside the factory;
   no silent local fallback. Unknown backend identifiers still throw — adapter-boundary error preserved.
3. **Interface addition backward-compatible**: `commitObjectRetention` added to the backend interface;
   local backend implements it as an HONEST no-op with integrity verification (sha256 check before no-op)
   and a doctrinal comment that object-lock semantics exist only on S3 — no vacuous claims.
4. **Zero callers in app/**: grep across app/ lib/ tests/ confirms `commitDocumentObjectRetention` is
   invoked only within the storage module itself and its unit test. No request path — portal or
   management — invokes the retention transition yet. Integration-pending exactly as alva scoped.
5. **Upload/download path untouched**: `storeDocumentBytes`, `createDocumentObjectReadStream`,
   validation, and malware-scan heuristics byte-identical in behavior; the portal document delivery
   path (app/api/portal, app/api/documents byte-IDENTICAL tree hashes) is unaffected.

## Verdict: NO PORTAL REGRESSION — additive, dormant-by-default, fail-closed
The merge is semantic-neutral in all current configurations. The default development backend carries
identical behavior; the S3 backend activates only under explicit env configuration with fail-closed
construction.

## Forward watch items (G1-adjacent, document-path)
- W1: when integration wires `commitDocumentObjectRetention` into commit paths, the ordering contract
  (retention BEFORE database commit) becomes portal-critical — a crash between the two steps in the
  wrong order leaves committed-reference-but-unretained objects. Lane will re-verify caller ordering
  byte-level when the integration lands.
- W2: local-backend no-op is honest but means dev/synthetic-preview environments cannot exercise
  retention semantics — environment-absence genus at the storage plane; preview verification of the
  retention path requires an S3-configured environment or a recording fake.
- W3: aws-sdk repin 3.1192.0 — supply-chain gate artifact; lane notes the pin in passing, no action.
