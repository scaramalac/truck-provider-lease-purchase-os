# DANA — CO20 security traceability delta verification (2026-12-18)

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Evidence HEAD:** `b7c4ab2b5e86b5e5c262f12863cd7165638a383c`  
**Canon/remote refresh:** fetched through `b1e93ef6c1ac2bd6edeaa00387725136b359d867`; newest CTO disposition read was `control-id-collision-disposition-2026-12-18.md`  
**Evidence posture:** additive lane evidence only; no product files modified by Dana  
**Result:** expanded P11-032 is **substantially corroborated as an honest synthetic/partial implementation row**, but it is **not production-security proof** and causes **no CO01–CO20 matrix upgrade**. CO20 remains **blocked / canon incomplete**.  
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is non-certifying under the CTO Linux pivot.

## 1. Purpose and scope

This tranche verifies the expanded `Security/RLS/RBAC` traceability row that landed after Dana's CO01–CO20 final consolidation. It does not re-execute the whole CO20 assurance tranche and does not certify production security. The object of verification is whether the expanded row's implementation, validation, caveat, and current-state-status text accurately describe the repository surface.

The exact verified rows were unchanged between the evidence HEAD and the fetched remote tip:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` security row: 4,574 UTF-8 bytes, row SHA-256 `0728e818b458492ad1a787dcbd08af4b40db80ab6e9616e7102ac57de1630f0e`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` row `P11-032`: 7,588 UTF-8 bytes, row SHA-256 `392d9876a38af2aa4b889ae15ef994adfa0f5add9f1a0649496082fb02d42d76`

The only product-tree differences from evidence HEAD to fetched remote tip were in the two traceability documents, and the security rows themselves were byte-identical. Therefore the remote advance did not invalidate this delta verification.

## 2. Canon and evidence-semantics controls applied

Latest relevant canon applied:

- `control-id-collision-disposition-2026-12-18.md`: not run-2 blocking; family-namespaced control identifiers are assigned elsewhere and do not alter Dana's scope.
- `posix-evidence-semantics-adjudication-2026-12-18.md`: artifact labels must exactly match the measured scope.
- Linux-pivot and CRLF canon: Windows evidence is non-certifying; canonical-LF hashes are used.

Accordingly:

- **Positive-probe PASS** means only the explicitly enumerated synthetic/pure/static probe controls passed.
- **Static-scan PASS** means non-vacuous expected surfaces were found and bounded absence scans had zero hits; it is not proof of absence under every possible synonym.
- **Pure Vitest PASS** means pure/mock/static scope only.
- **DB environment failure** is **INCONCLUSIVE**, not a product failure, because tests failed before assertions for missing local environment.
- **Production absence** means no implementing evidence was found under bounded scan families; it is not a live infrastructure audit.

## 3. Executed evidence

| Evidence item | Result | Scope boundary |
|---|---|---|
| Positive probe `probe-co20-security-traceability-delta-positive.mts` | **PASS — 6/6 groups, 89/89 controls** | Synthetic/pure/static development evidence only. |
| Static scan `probe-co20-security-traceability-delta-static.mjs` | **PASS** — 676 implementation files, 483 product files, 93 docs files; 0 missing expected surface needles; 0 bounded production-implementation hits; 0 expiry invocations outside definition/tests | Scanner-internal completeness and bounded vocabulary only. |
| Request-credential inventory Vitest | **PASS** — 5 passed, 13 skipped, rc=0 | Static/request-credential inventory tests only. |
| Pure auth-security Vitest with synthetic env | **PASS** — 7 passed, 10 skipped, rc=0 | Pure/static auth primitives; no database. |
| Nonbackup document/request/environment Vitest corpus | **HOST-INCONCLUSIVE** — 2/3 files passed; 17 passed, 12 failed, 4 skipped; all 12 failures were `TestTimeoutError` in `phase13-environment-validation` subprocess cases on the Windows/POSIX-shim host | Not product assertion failures; Windows subprocess/shim behavior is not certification evidence. |
| DB-backed security test attempt | **INCONCLUSIVE** — 15/15 files failed; 87 failed, 15 passed, 12 todo | 53 missing `DATABASE_URL`/`AUTH_SECRET`, 31 missing `MIGRATION_DATABASE_URL`, and 3 cascading environment-shaped failures before assertions. |
| TypeScript typecheck capture | **PASS**, rc=0 | Compile/type surface only. |
| `validate:migration-list` | **PASS**, 244 migrations, manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` | Migration-list synchronization only. |
| `validate:integration-contracts` | **PASS**, rc=0 | Synthetic/mock-only contract validation. |
| `validate:phase12` | **PASS structurally**, rc=0, 175 requirements | Structural validation; it does not certify implementation truth. |

Harness honesty note: initial probe versions failed because of probe defects — an overly strict implementation-count threshold and incorrect migration filenames (`0221` blocker-registry expectation and the exact `0233` filename). Those harness defects were corrected; no product files were changed. The final artifacts above supersede initial failed harness output.

## 4. Claim-by-claim verification matrix

| Expanded P11-032 claim cluster | Dana verification result | Evidence and boundary |
|---|---|---|
| Role-separated anonymous/management/contractor/system pools derive actor class from registered roles and reject lane mismatch | **Static surface corroborated; runtime INCONCLUSIVE** | `lib/db.ts` contains lane-specific connection strings, `select public.app_actor_type() actor_type`, and lane-mismatch rejection. Migrations `0221`/`0223` contain privilege and actor-role governance. DB-backed runtime proof could not execute locally. |
| Request-serving startup/deployment validation fail closed when controlled system/migration credentials are present; inventory ratcheted | **PASS — narrow pure/static scope** | Executable environment-map checks passed for populated and empty controlled keys, failure did not leak the controlled test secret, scrubber preserved ordinary runtime values, `instrumentation.ts` invokes the guard before runtime branching, deployment validation uses presence tests and prints no secret values, and inventory ratchet allows only the controlled audit fallback. No real deployment was executed. |
| Governed security-definer auth functions for login, sessions, organization selection, permission projection, MFA, reset claims, admin inventory/revocation | **Static surface corroborated; runtime INCONCLUSIVE** | All 22 claimed functions were present in migration `0225`: password/session/login/challenge/org/context/invitation/reset/MFA/admin functions. Static probes corroborated generic failure documentation, hash-only one-time login challenges, reset-claim session revocation, and no-token-hash admin inventory rationale. Live database behavior remains unproven on this host. |
| Non-contractor role assignment makes MFA mandatory and forces re-verification; application-tier TOTP consumed monotonically | **Static surface corroborated; runtime INCONCLUSIVE** | Migrations `0024`/`0025` contain forced MFA/reverification/backfill needles. Migration `0225` explicitly caveats that app-tier MFA values are not database-verified TOTP proof and monotonically consume an application-asserted OTP step. |
| Auth control-plane tables use forced RLS; management reference reads bounded | **Static surface corroborated; runtime INCONCLUSIVE** | Migration `0230` contains forced RLS for `users`, `auth_sessions`, `auth_login_attempts`, `mfa_enrollments`, `password_reset_tokens`, `roles`, `permissions`, and `role_permissions`, plus bounded management-reference read policy needles. |
| Tenant/contractor RLS hides cross-tenant/cross-contractor/internal-only legal and signature rows; `0224` write isolation/read-only posture | **Static surface corroborated; runtime INCONCLUSIVE** | Migration `0224`, signing-isolation tests, legal/signature RLS surfaces, and controlled-function write paths are present. Direct database denial could not execute locally. |
| Documents use private local storage, validation, hash-checked download, local-heuristic scan/quarantine, purpose/permission/tenant authorization, controlled export evidence, private/no-store/nosniff responses | **PASS — executable pure primitives plus static route surface; production storage/scanning absent** | Pure probes passed PDF signature acceptance, unsupported-type/mismatched-signature/oversize/mismatched-extension rejection, clean/infected/suspicious local heuristic classification, fail-closed unconfigured production backend, storage-key traversal bounds, download hash/no-store behavior, and legal artifact response headers. This does not prove production object storage or production malware scanning. |
| Legal HTML/DOCX/PDF/redline/package artifacts use restrictive cache/frame/CSP controls and global security headers are present | **Static surface corroborated** | Artifact routes use private/no-store/nosniff; legal HTML has restrictive CSP/frame boundaries. `proxy.ts` exports the Next.js `proxy` function with a broad matcher and sets `x-frame-options`, `x-content-type-options`, `referrer-policy`, `permissions-policy`, `cross-origin-opener-policy`, and CSP frame/base controls, with a bounded `SAMEORIGIN` exception for legal HTML preview. Browser execution remains unverified locally. |
| Synthetic signature webhooks use governed endpoint config, derived HMAC, bounded bodies, redacted/quarantined intake, DB-backed fixed-window rate limiting keyed by trusted-forwarded-client decision | **Pure/static surface corroborated; DB runtime INCONCLUSIVE** | Pure probes passed active/previous derived-secret resolution, wrong-env rejection, trusted/untrusted forwarding behavior, exact TOTP primitive behavior, and route constants. Static migration evidence includes recomputed HMAC, fixed-length XOR comparison, redaction regex, no retained quarantined payload bytes, quarantine cap/evidence-drop, 64 KiB bound, 15-minute freshness window, synthetic-only provider guard, governed anonymous lane, and 60/minute rate-limit call. Live webhook/database ingestion was not executed. |
| Embedded signing sessions carry expiration enforced at completion; terminal lockout exists; no scheduler/route invokes expiry processing | **Claim corroborated, including honest absence** | Migration/static evidence corroborates completion-time expiry rejection, recipient/envelope terminal lockout, bounded expiry minutes, and the existence of `expireEmbeddedSigningSessions`. Bounded scan found zero invocations outside its definition/tests. This corroborates the row's caveat; it is not a passing expiry-automation control. |
| Synthetic-control and production-absence caveats | **Corroborated** | Both Phase 11 and Phase 12 rows preserve the client-settable transaction-local tenant caveat, broad/transitional `legacy_mutable` privilege caveat, missing managed identity/secrets, missing production object storage/scanning, missing edge/WAF/DDoS, immutable-environment/migration-owner unresolved caveats, and missing independent production validation. Bounded implementation scan had zero hits for the selected production managed-capability vocabulary. |

## 5. Positive corroboration that materially strengthens the row

The expanded row is not merely aspirational. The following surfaces are real in the repository and were independently exercised or exact-matched in this tranche:

1. Request-credential isolation is implemented as a fail-closed guard, a spawn scrubber, startup instrumentation wiring, deployment validation, a production-build probe, and a ratcheted inventory test.
2. Actor lanes are no longer simple mutable GUC trust in the inspected static surface: actor class is derived through database role machinery, lane mismatch is rejected, runtime roles are constrained against inheritance/dangerous attributes, and auth functions are governed.
3. The auth control plane has a substantial migration surface covering password login, one-time challenges, sessions, organization selection, permissions, MFA enrollment, reset claims, and tenant-authorized admin session controls.
4. Forced RLS and signing write-isolation surfaces exist, even though live database verification remains unavailable here.
5. Document validation/local scanning/private-response controls are executable in pure scope and honestly fail closed when production storage is unconfigured.
6. Global response-header machinery exists in `proxy.ts`; this was explicitly added to the positive probe after manual review found the initial probe had not measured that row claim.
7. Signature webhook controls are substantially more concrete than the pre-delta traceability implied: derived secrets, trusted forwarding decisions, body/rate bounds, HMAC recomputation, fixed-length comparison, redaction, quarantine bounds, and anonymous-lane ingestion are all present in static/pure scope.
8. The expanded row honestly retains major caveats instead of overstating production readiness.

## 6. Remaining gaps and non-upgrades

The expanded row does **not** close CO20 or convert the security foundation into production assurance:

- Tenant/contractor/user scoping remains client-settable transaction-local input rather than database-authenticated tenant binding.
- Ordinary business tables retain broad transitional `legacy_mutable` privileges; least-privilege classification is incomplete.
- Production managed authentication/identity and secret ownership/rotation are absent.
- Production private object storage/versioning/retention/legal hold is absent.
- Production malware scanning is absent; only local heuristics exist.
- General edge/WAF/DDoS protection is absent.
- Immutable environment identity and migration-owner compensating controls remain unresolved.
- Embedded-signing expiry processing has no scheduler/route invocation.
- Live DB-backed auth/RLS/signing/webhook behavior remains locally inconclusive.
- Browser security-header behavior was statically corroborated but not executed in a browser in this tranche.
- Twelve `it.todo` items remain visible in the DB-backed security corpus, including audit insert scoped behavior.
- Independent Linux/heavy-validation evidence is still required for certification.

## 7. Impact on the CO01–CO20 final matrix

**No matrix impact.**

The final consolidated classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01–CO04, CO06–CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11–CO20

CO20 remains **blocked / canon incomplete**. This delta improves the accuracy and granularity of the security traceability row and adds narrow corroborating evidence for implemented synthetic controls. It does not satisfy the missing production assurance, least-privilege, tenant-binding, managed-identity, storage/scanning, edge-protection, expiry-automation, external approval, or independent runtime-validation requirements.

## 8. Canonical-LF artifact index

Hashes below are SHA-256 over artifact bytes after CRLF-to-LF normalization. They are content hashes, not claims of certification. The report itself is not included in this table to avoid self-reference; its post-push canonical hash is recorded in Dana heartbeat evidence.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/probe-co20-security-traceability-delta-positive.mts` | `58115fad0aa126900189496a91c2cfc76dce5d5b34d07607d86cf179b6d4f46b` | 26465 |
| `lane-evidence/dana/probe-co20-security-traceability-delta-positive-output.json` | `5b21e9570936e5ee9db629167e34fcae1b14be35d859c584134e4fa6c789234c` | 6635 |
| `lane-evidence/dana/probe-co20-security-traceability-delta-positive-output.txt` | `e1f98a4f802dc06571df3f456b37a425ed43dd62e7203de15d297e8e39c05cb6` | 746 |
| `lane-evidence/dana/probe-co20-security-traceability-delta-static.mjs` | `c18f7db0923beb30aa61aa094fbbaad7d1fdba491dcfd4fb29fc7df89670eedb` | 22094 |
| `lane-evidence/dana/probe-co20-security-traceability-delta-static-output.json` | `af866cb87cb1e84e3975e534a915ddc57f22c972c7c3fd94c6a0c7de112a5046` | 43369 |
| `lane-evidence/dana/probe-co20-security-traceability-delta-static-output.txt` | `4d796b2c4745ece3126335258c709374bc4b5287963c45a8eef2707f79771b43` | 419 |
| `lane-evidence/dana/vitest-security-delta-targeted-static-output.txt` | `571a6baf7ff2bce26a741957dd5474a1b3754545a1524c9a379eaaf09e448b55` | 1921 |
| `lane-evidence/dana/vitest-security-delta-auth-pure-synthetic-env-output.txt` | `0f6441e0cc1c485db813fe8b55d76c8cc7761d4b2fc85858baac9ce99d8e83a3` | 401 |
| `lane-evidence/dana/vitest-security-delta-pure-output.txt` | `c924d5f7f066e1d569dcf93aa3b3fc5528c61e5d4aefa97c42da80c053357661` | 11132 |
| `lane-evidence/dana/vitest-security-delta-db-attempt-output.txt` | `a293a52d5e62ab896e970856bd9ced665ec86840e0b69c44c7d6745dc9127c03` | 100033 |
| `lane-evidence/dana/vitest-security-delta-db-attempt-analysis.txt` | `4c0cd910a36dacae15931506f01e73b7281813fcfa77b6f440b39a689a6abf63` | 917 |
| `lane-evidence/dana/vitest-security-delta-db-attempt-other-failures.txt` | `4df1c438d2da7818cdc0eb6efebfaa0f0c263c8161f0d48ff6b57fba5eda9a07` | 5378 |
| `lane-evidence/dana/typecheck-security-delta-output.txt` | `5c2e5a1c53797650b3dcd4a1dc990e666b0ce011cab63887f2f387be2fd4f762` | 103 |
| `lane-evidence/dana/validate-migration-list-security-delta-output.txt` | `08ac944aa0c016687977c371fef7a7ee606f495efa095c8fb565e8d78d3a4625` | 361 |
| `lane-evidence/dana/validate-integration-contracts-security-delta-output.txt` | `0191574542b8151d2e5c02cacfc53b05a01a97147c063ec5ffcd4959c50411ad` | 7158 |
| `lane-evidence/dana/validate-phase12-security-delta-output.txt` | `6e534e2c451317c032c67c3f3729727493b8c411bdcf730ac326eaea12023627` | 418 |
| `lane-evidence/dana/test-bin/python3` | `191c4de6997d024bf5e53e99274285654c6ac05c66706054b5f8be29ba68476d` | 37 |
| `lane-evidence/dana/security-delta-artifact-hashes-canonical-lf.json` | `5655484d86e4ef77f4da1a591bc466aebb6fb7a7786dabc8a92ee704306610c7` | 6930 |
| `lane-evidence/dana/security-delta-evidence-summary.txt` | `30420071ac7bc4df58447c5bd00100f3378a989f32d9b6e0362d2e437e581026` | 2287 |

## 9. Final verdict

**P11-032 expanded traceability row: PARTIALLY CORROBORATED / HONEST AS WRITTEN.**

The implementation and test surfaces described by the row are real in synthetic/pure/static scope, and the row's caveats are materially accurate. However, the same row correctly states that the security foundation remains partial. Dana therefore records:

- **traceability consistency:** PASS in narrow verified scope;
- **synthetic/pure/static implementation evidence:** PASS in narrow verified scope;
- **database/runtime behavior:** INCONCLUSIVE locally;
- **production security assurance:** FAIL/ABSENT as a completed control;
- **CO20 matrix classification:** unchanged — **blocked**.
