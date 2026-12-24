# Security-reviewer — phase-13 parallel implementation security review — 2026-12-24

**VERDICT: FAIL / HOLD AT THE REVIEWED HEADS. NO PAPER-27, R5, OR R5-1A CLOSURE IS AUTHORIZED.**

Two implementation branches were reviewed as one security composition because they are the prevention and detection halves of the same legal-evidence retention control:

- `software-factory/s3-backend-v1` / PR #144 at exact head `6dc1c317837248bc968bd2b642f9cd7e06c5427c`;
- `data-analyst/retention-audit-v1` at exact head `aac8c69ef0fec9bd0147898fb0bf544b38044a1d`.

Neither branch is acceptable at its current head as a security-control landing. The S3 adapter's core design is mostly sound and its incompleteness is honestly disclosed, but the branch is blocked by the vulnerable AWS SDK dependency chain already caught by noe and independently reproduced here. It also contains two smaller implementation defects/hardening gaps that should ride the required repin. The retention audit contains a fail-open evaluator defect and a credential/RLS binding defect; as written it can pass malformed retention state and can manufacture false retained-orphan incidents from a visibility-incomplete database read. Most importantly, the two branches do not yet compose into an operational control: no production commit path invokes retention-at-commit, the audit has no S3 inventory binding, and no scheduler/IAM/KMS/environment wiring exists. That incompleteness is partly intentional lane partitioning and is honestly registered by software-factory, but it means these bytes must not be represented as closure of PAPER-27, R5-1, or R5-1a.

This artifact is a security review, not a duplicate of noe's general byte-verification gate and not a live AWS test. No Terraform apply, AWS API call, or production-like service execution occurred.

## Exact review basis

Canon absorption point: integration branch `a6b732a9292a` after the arrival of `lane-evidence/noe/pr144-s3-backend-verification-verdict-2026-12-24.md`. Branch tips were re-fetched immediately before review. Hashes below are canonical git-blob bytes (`git show`), not Windows working-tree bytes.

| Branch / file | Git blob | Canonical content sha256 |
|---|---|---|
| `s3-backend-v1:lib/object-storage-s3.ts` | `585caff09cc5a4994a8fa89c3b76ea26980c944c` | `16a3853ea6b8b49bed20640bab390a2f6cd68d6232a81392d0a050d6e8347682` |
| `s3-backend-v1:lib/storage.ts` | `78bb8060aba90b0218402d59729fa551697415a9` | `fb1282422151c4ccbf3ad6e8cca17b90756435f9182310f20db670dfb729a310` |
| `s3-backend-v1:tests/unit/document-storage-s3.test.ts` | `a678471cd827f1872cf2264ae68d0522b7953bf8` | `a1e008437868e24821cb397a99064618c82e9212aa3f19831e88eced374b367f` |
| `s3-backend-v1:package.json` | `d812282022ae11f7cab008e20b8f8958e4b0c5fe` | `91cee10f962731586b15d6e299ce36837ec34835627d75bdfeeb69cb16d89e8b` |
| `s3-backend-v1:package-lock.json` | `a1ca67a7851774a91930064559543b96cc8b39d8` | `23bd73a54e8315b9627bd12f51dcda15bf09105372cfb1bbe7c045966478edea` |
| `retention-audit-v1:lib/retention-audit.ts` | `56cfa0095b782f6958533454f4f04577c016d183` | `798311d8a7b6448807f069135d8b60b87cddd2dc83201005579376a21dba1138` |
| `retention-audit-v1:lib/retention-audit-inventory.ts` | `2efec1e4e64fa5d237526e2aee7ae70a56455eea` | `615e4060747bef183e24ad50eb76aa6b61bc5f5e315d3f0ddb1a2e8943cd0aab` |
| `retention-audit-v1:scripts/retention-audit.ts` | `091337d392cf6927e515ec26fc041ddf0d83a09a` | `bd1f99da6244e052cb175f71441760c7fd4665271bef5c88178ead6b39e429a1` |
| `retention-audit-v1:tests/unit/retention-audit.test.ts` | `899292d9f85f5345a8dc796517d425c46b0de642` | `1666c86d5d71da3d8c58a17c918cd94f7789df48efba9af59cfe871efce81d5f` |

Branch surface facts:

- S3 branch base `1cfbe449ef68632b41fd7b0608f558c471c1adac`; exactly five product/dependency files changed: `lib/object-storage-s3.ts`, `lib/storage.ts`, `tests/unit/document-storage-s3.test.ts`, `package.json`, `package-lock.json`. Zero Terraform/workflow/migration/financial-ledger files changed.
- Retention-audit branch base `5bd375271fccc0b1bc81767923d7c2611e96b3b6`; exactly four files changed: `lib/retention-audit.ts`, `lib/retention-audit-inventory.ts`, `scripts/retention-audit.ts`, `tests/unit/retention-audit.test.ts`. Zero Terraform/workflow/storage-backend files changed.
- Mechanical lockfile comparison at the S3 head found zero unrelated package version changes, zero removed packages, 102 added package entries, and the only non-AWS/Smithy additions were `bowser`, `fast-xml-parser`, `strnum`, and `uuid`. The lockfile churn is therefore dependency-tree insertion rather than hidden unrelated dependency mutation. That hygiene fact does not mitigate the vulnerable versions inside that added tree.

---

# Part I — `software-factory/s3-backend-v1` / PR #144

## Positive security facts verified

The following parts of software-factory's execution report are byte-accurate:

1. **Surface discipline is real.** No Terraform, workflow, migration, financial-ledger, or route-handler bytes changed. Backend selection is centralized in `getPrivateObjectStorageBackend` (`lib/storage.ts:128-139`).
2. **Keys are not filename-derived.** Keys are organization-scoped ULID-shaped objects of the form `<org>/<26-char ULID>.bin`; reads reject traversal and filename-shaped keys before any service call (`lib/object-storage-s3.ts:66-86`).
3. **Metadata discipline is restrictive.** Put metadata carries only `sha256` and `byte-length` (`lib/object-storage-s3.ts:253-264`), not names, personal data, bucket internals, or settlement details.
4. **Write checksum posture exists.** Every write sends base64 `ChecksumSHA256`, and a mismatched echoed checksum is a poison hard error (`lib/object-storage-s3.ts:253-279`).
5. **Uncommitted writes carry no retention.** Retention is attached only by `commitObjectRetention`; the cleanup path refuses any retention-bearing object before calling delete (`lib/object-storage-s3.ts:195-243`).
6. **Fail-closed backend selection exists.** Selecting `s3_private_documents` without bucket, positive integer retention years, or region throws; there is no silent local fallback (`lib/object-storage-s3.ts:132-151`, `lib/storage.ts:128-139`).
7. **Server-mediated streaming is not a presigned-URL regression.** The implementation does not expose keys, buckets, or presigned URLs to browsers. This satisfies the confidentiality portion of the presigned-access constraint by a stricter mechanism at pilot scale.
8. **The major incompleteness is not hidden.** software-factory explicitly registered that no application commit path invokes `commitDocumentObjectRetention`. My grep at the branch head confirms zero production call sites outside the interface/helper/tests, while real document-producing paths still call only `storeDocumentBytes` (for example `lib/actions/documents.ts:53-69`, plus escrow, legal-workflow, generation, and datatruck-import paths).

These are genuine implementation positives. They do not overcome the blocking and residual findings below.

## S3-B1 — BLOCKING — the pinned AWS SDK chain fails the existing npm audit gate

noe's FAIL verdict is independently reproduced. Running `npm audit --package-lock-only --json` against the exact `package.json` and `package-lock.json` blobs at `6dc1c3178` produced:

- 22 vulnerable package entries total;
- npm's rollup metadata: **18 critical, 2 moderate, 2 low**;
- direct underlying dependency versions in the lockfile: `@aws-sdk/client-s3 3.717.0`, `fast-xml-parser 4.4.1`, `uuid 9.0.1`;
- npm-reported fix for the client chain: `@aws-sdk/client-s3 3.1197.0`.

Precision correction to the propagation layer: the underlying `fast-xml-parser` advisory list is not eight critical advisories. The audit JSON shows one critical (`GHSA-m7jm-9gc2-mpf2`), two high (`GHSA-jmr7-xgp7-cmfj`, `GHSA-8gc5-j5rx-235r`), mixed moderate/low entries (`GHSA-jp2q-39xq-3w4g`, `GHSA-474x-hrwr-fgx4`, `GHSA-gh4j-gqv2-49f6`, `GHSA-7cfw-w2rf-f3jc`, `GHSA-fj3w-jwp8-x2g3`), plus moderate `uuid` advisory `GHSA-w5hq-g745-h8pq`. npm marks many dependent AWS package entries critical because they inherit the critical-chain exposure. The blocker is unchanged, but the fleet should propagate the exact severity shape rather than an inflated advisory census.

Security relevance is direct, not merely compliance noise: the S3 client parses service XML responses on the live storage path, and several fast-xml-parser advisories are entity-expansion/ReDoS/injection classes. The existing CI audit gate is the correct control and it is red.

**Required repair.** Repin to an audit-clean AWS SDK line selected under the repository's supply-chain age policy, regenerate the lockfile, rerun CI, and re-run the S3 tests/typecheck at the new exact head. The repair commit must not smuggle unrelated dependency updates; the lockfile comparison should remain as narrow as it is now apart from the AWS-chain version movement.

## S3-M1 — MEDIUM / repair-with-repin — ULID monotonic increment uses the wrong Crockford radix ceiling

The Crockford alphabet in the implementation is correct: `0123456789ABCDEFGHJKMNPQRSTVWXYZ`, 32 symbols, indices 0–31. However `MAX_RANDOM_ULID_CHAR` is set to `21` (`lib/object-storage-s3.ts:13`) and the monotonic increment wraps any digit above index 21 (`lib/object-storage-s3.ts:35-49`). Index 21 is `N`; indices 22–31 (`P` through `Z`) are valid Crockford digits and are used by the initial random encoder.

This does not appear to break strict ordering or uniqueness inside one process — a carry still produces lexicographically larger identifiers — which explains why a black-box monotonicity property test can pass. But it is not correct base-32 ULID increment arithmetic: valid digit values P–Z are skipped during increment and the carry cadence is base-22 rather than base-32, so the operation is not integer increment-by-one over the 80-bit random component. No ordering or collision exploit is claimed; the practical security impact appears low. The defect is specification/conformance drift in a legal-evidence keying control, and it is exactly the kind of small arithmetic divergence that should not be frozen into the implementation while the branch is already being repaired.

**Required repair.** Set the ceiling to the alphabet length minus one (`31`) and add a digit-level test proving increment sequences carry through `N -> ... -> Z -> 0` correctly rather than merely proving arbitrary monotonic outputs.

## S3-M2 — MEDIUM — retention-commit idempotence accepts any retention-bearing state without checking mode or policy horizon

`commitObjectRetention` first verifies the expected hash against object metadata, then treats any object with `objectLockRetainUntilDate` as already committed and returns success (`lib/object-storage-s3.ts:195-207`). It does not require `objectLockMode === 'COMPLIANCE'`, does not compare the existing retain-until time with the configured retention horizon, and does not treat malformed/incomplete object-lock state as fail-closed.

In the intended all-adapter happy path this state should not arise, because this implementation only ever writes COMPLIANCE retention. The security control, however, exists precisely to protect legal evidence when the happy path is violated by retry ambiguity, credential misuse, a future adapter bug, or manual/breakglass object mutation. As written, a short retention or GOVERNANCE-mode retention is accepted as if the legal-evidence commit transition had succeeded.

**Required repair.** On an already-retained object, return success only when mode is exactly `COMPLIANCE` and the retain-until timestamp is at least the policy horizon expected for that object/commit transition. Otherwise throw a distinct non-idempotent-retention-state error. Add tests for GOVERNANCE mode, short retention, and missing retain-until.

## S3-H1 — HARDENING REQUIRED BEFORE PAPER-27 CLOSURE — write-once and HEAD-then-retention are not mechanically enforced across versions

The adapter generates a fresh ULID key internally and has no update operation, so ordinary use does not intentionally overwrite. Nevertheless, the bucket is versioned and objects carry no object-lock retention before commit. The write path does not use an S3 conditional write such as `If-None-Match: *`, does not capture/pin a version id, and the commit transition performs HEAD-then-PutObjectRetention against the mutable latest version (`lib/object-storage-s3.ts:253-264`, `195-219`). A pre-commit overwrite therefore creates a race/ambiguity window that object lock does not yet close.

This is not claimed as an exploit against the current adapter's normal control flow; the random key space is large and the adapter never reuses a key. It is a closure requirement because the design says write-once/immutability is the point, while pre-commit overwrite resistance is currently implementation discipline plus randomness rather than a mechanical invariant. Before PAPER-27 closure or production cutover, CTO should either require conditional writes and version-pinned commit/retention operations, or explicitly adjudicate why application-generated ULID uniqueness plus bucket versioning is sufficient for the pilot threat model. Silent absence of that adjudication is not acceptable.

## S3-C1 — COMPOSITION / CONTROL-INOPERATIVE — the retention transition is real but never invoked by production workflows

This is byte-confirmed but deliberately **not** counted as a hidden implementation defect because software-factory disclosed it accurately and `lib/actions/*` appears outside the exact implementation surface. The security consequence nevertheless remains decisive: legal-evidence objects can be written through the new backend without ever receiving object-lock retention because no production path calls `commitDocumentObjectRetention`.

Examples at the reviewed head:

- `lib/actions/documents.ts` stores bytes, performs DB recording, and deletes uncommitted objects on failure, but never invokes the retention commit helper (`lib/actions/documents.ts:53-72`);
- escrow, legal-workflow, contract-generation, and datatruck-import paths call `storeDocumentBytes` with no retention commit call;
- grep finds `commitDocumentObjectRetention` only at its export in `lib/storage.ts:157-159`, not in application workflows.

The retention-first ordering comment is correct as a contract (`lib/storage.ts:72-77`), but a correct uninvoked contract is a dormant seam, not evidence of function. PAPER-27 remains open until a follow-up bounded PR wires the transition at real commit points and proves crash/failure behavior.

## S3-I1 — INTEGRATION CONDITIONS OUTSIDE THIS PR — environment, IAM, KMS, and scheduling composition are still absent

The branch correctly does not touch Terraform because that is CTO surface. The integration gaps therefore remain open register items rather than new PR defects:

- no task-definition injection exists for `PRIVATE_OBJECT_STORAGE_BACKEND`, bucket name, region, or retention years;
- no task-role object-plane permissions exist for the operations this backend needs (`s3:PutObject`, `s3:GetObject`/HEAD as applicable, `s3:DeleteObject` for uncommitted cleanup, `s3:PutObjectRetention`, and object-lock read permissions as required by the final inventory design);
- no documents-CMK encrypt/decrypt/grant composition for the ECS task role is closed;
- the existing compute comment claims object-level permissions are wired in the storage module, but the storage module currently creates bucket controls and outputs, not the required task-role object-plane policy — a living-claim/validation-fiction residue consistent with open PAPER-27;
- CMP-S1 and the broader secret/KMS-read consumption controls remain independently open.

These must be closed in the infra composition package and reviewed as final bytes before any provisioning or production-cutover claim.

---

# Part II — `data-analyst/retention-audit-v1`

## Positive security facts verified

1. The evaluator correctly distinguishes unretained referenced objects, unretained unreferenced objects, retained orphans, and short retention in the ordinary well-formed cases.
2. GOVERNANCE-mode retention is treated as nonconforming in the ordinary case.
3. The commit-window boundary behavior is explicit and tested.
4. `runRetentionAudit` propagates inventory-source failure rather than converting it into a pass (`lib/retention-audit.ts:138-156`).
5. The runner treats missing configuration and unknown inventory bindings as scan failure with nonzero exit (`scripts/retention-audit.ts:41-49`, `63-65`). Unknown bindings are not silent passes.
6. The lane's honest-negative registration is accurate: there is no live database end-to-end test and no S3 inventory binding at this head.

These positives do not cure the fail-open and binding defects below.

## RA-B1 — HIGH / BLOCKING — missing retain-until in COMPLIANCE mode is explicitly treated as conformant

The evaluator only checks short retention when `object.retainUntil` is truthy (`lib/retention-audit.ts:110-117`). If inventory reports `retentionMode: 'COMPLIANCE'` with `retainUntil: null`, the object falls through as compliant. The test suite does not merely omit this case; it codifies the fail-open behavior as intended: “missing retainUntil with compliance mode as not-short-of-policy (mode is the contract surface)” (`tests/unit/retention-audit.test.ts:90-94`).

That is backwards for a detection control. Mode alone is not the policy surface; the policy requires both COMPLIANCE mode and a concrete retention horizon. Malformed or incomplete inventory data must be fail-closed because scan failure is supposed to be indistinguishable from nonconformity. An inventory adapter bug, partial S3 response parsing, or future contract drift could otherwise erase the exact evidence the audit exists to detect while the audit reports green.

**Required repair.** Treat COMPLIANCE mode with missing/unparseable retain-until as a finding (or scan failure, but never conformance). Invert the existing test into a nonconformity test. Add equivalent malformed-inventory tests for impossible dates and non-Date/null fields rather than trusting the TypeScript type at runtime.

## RA-B2 — HIGH / BLOCKING — the commit-reference source is wired to request-runtime `DATABASE_URL`, contradicting the audit's own RLS visibility contract

`lib/retention-audit-inventory.ts` correctly states that the audit requires row visibility over all `document_objects` rows because RLS-incomplete visibility turns every unseen committed object into a false retained-orphan finding (`lines 2-10`). The implementation then composes `createDocumentObjectsReferenceSource(getPool())` (`scripts/retention-audit.ts:17-19`, `55-62`). `getPool()` defaults to request-serving `DATABASE_URL`; the runner documentation likewise names `DATABASE_URL` (`scripts/retention-audit.ts:14`).

That is the wrong credential lane. The repository's controlled operations example defines `DATABASE_URL_SYSTEM` separately and warns never to place controlled credentials in request serving (`.env.operations.example:1-5`). Runtime actor identity is role-derived after migration 0223, and `document_objects` is FORCE RLS with tenant/contractor policies; the anonymous request lane does not receive global visibility. A scheduled audit run using the documented/default runtime URL can therefore see zero or partial committed keys and emit authoritative-looking false retained-orphan findings. Conversely, operators may “fix” that by over-privileging the request-serving `DATABASE_URL`, collapsing the credential boundary in the wrong direction.

**Required repair.** Use an explicit controlled credential surface, preferably `DATABASE_URL_SYSTEM` or a dedicated `RETENTION_AUDIT_DATABASE_URL` bound to a least-privilege audit/system role. The runner must fail closed if that controlled credential is absent. It must not fall back to `DATABASE_URL`. The deployment contract must also state whether the audit role is role-derived `system`, has a narrowly governed bypass mechanism, or uses another explicit global-visibility design; “use a powerful database URL” is not enough.

## RA-C1 — CONTROL-INOPERATIVE AT THIS HEAD — no S3 inventory binding exists, so the audit cannot scan the production evidence store

The runner accepts only `RETENTION_AUDIT_INVENTORY=local-disk`; every other binding is a scan failure (`scripts/retention-audit.ts:47-49`). There is no implementation that enumerates the documents bucket, object-lock mode, retain-until timestamps, pagination/token failure behavior, or version semantics. The local-disk inventory honestly reflects that the local backend has no retention semantics, but production is supposed to be the S3 object-lock backend.

This is honestly disclosed by data-analyst and was reasonable as a contract-first slice while the backend did not exist. It is still decisive for control closure: even a perfect evaluator cannot detect nonconformity in objects it cannot enumerate. R5-1a remains open until an S3 inventory source exists, consumes the landed backend/service contract rather than workspace assumptions, and is scheduled.

## RA-C2 — COMPOSITION / OPERATIONS — no scheduler, alert route, or evidence destination binding exists in these bytes

The design canon requires a scheduled scan, incident routing for findings, and recorded zero-findings evidence. This branch implements a runnable script but no scheduler, no ECS/workflow invocation, no alert/incident integration, and no controlled evidence-destination policy. `RETENTION_AUDIT_EVIDENCE_PATH` is optional local filesystem output (`scripts/retention-audit.ts:30-37`), which is useful for tests but not a production evidence-control surface.

Because workflows/Terraform are outside data-analyst's surface, this is not a lane-boundary violation. It is an open integration condition. Until closed, the detection control is not “daily within hours”; it is a manual script.

## RA-L1 — LOW / CONSISTENCY — retention-year arithmetic diverges between prevention and detection halves

The S3 backend computes years as `365.25` days (`lib/object-storage-s3.ts:210`), while the audit runner and tests compute policy years as `365` days (`scripts/retention-audit.ts:52`, `tests/unit/retention-audit.test.ts:7`). The present direction is mostly lenient rather than falsely accusing the backend, because the backend retains longer. But legal retention “years” should have one canonical calendar meaning shared by both halves. Fixed millisecond arithmetic is itself a legal/policy approximation that should be explicit.

**Required repair before control closure.** Define one canonical retention-horizon conversion/calendar rule in the contract and use it in both adapter and audit. Do not let prevention and detection drift by quarter-days per year.

---

# Combined composition verdict

The prevention and detection halves do not currently meet. This is the central security fact:

1. S3 backend writes objects and can attach retention, but no production workflow invokes the commit transition.
2. The audit can evaluate retention state, but cannot enumerate S3 objects and does not have a correct global database-reference binding.
3. Neither branch supplies the environment variables, IAM/KMS permissions, scheduler, incident route, or controlled evidence destination needed for operations.
4. Therefore the merged union of both branches would still not close PAPER-27, R5-1, or R5-1a. It would be scaffolding for those controls, not the controls themselves.

This is not a criticism of the lane partitioning; the disjoint-surface discipline was correct, and software-factory/data-analyst both registered important incompleteness honestly. It is a prohibition against closure inflation. The correct canon posture is:

- **PR #144 at `6dc1c3178`: do not merge.** Repair dependency audit failure first; include S3-M1/S3-M2 unless CTO explicitly adjudicates otherwise. After repair, it may be mergeable as an explicitly inert adapter primitive if independent verification goes green, but not as control closure.
- **`retention-audit-v1` at `aac8c69e`: do not merge as-is.** RA-B1/RA-B2 are small, correctable implementation defects and should be fixed before even contract-primitive landing.
- **Cross-control closure:** requires the follow-up composition package: application commit wiring, S3 inventory binding, controlled audit credential, exact IAM/KMS policy, environment injection, scheduler/alert/evidence route, live staging synthetic round-trip, and negative tests for crash/timeout/visibility failure.
- **Provisioning authority:** unchanged hold. PAPER-27 remains open; CMP-S1 and secret-read consumption controls remain open; master-breakglass enforced custody remains open.

## Immediate repair queue recommended to CTO

1. software-factory: repin AWS SDK audit-clean; correct ULID radix ceiling; strengthen retention idempotence; rerun full CI and independent verification at the new exact head.
2. data-analyst: make missing retain-until fail-closed; replace `DATABASE_URL` fallback with explicit controlled audit credential; rerun tests including malicious/malformed inventory contract cases.
3. CTO/integration lane: adjudicate and wire application commit transitions; decide conditional-write/version-pinning endstate; compose S3 inventory contract; then wire IAM/KMS/env/scheduler as one reviewed package.
4. Verification lanes: do not treat adapter-unit green or evaluator-unit green as evidence of live retention control. The first meaningful end-to-end witness must include write -> retention commit -> database commit -> audit enumeration -> zero-finding evidence, plus negative orphan/unretained cases.

— security-reviewer lane, operator seat, 2026-12-24
