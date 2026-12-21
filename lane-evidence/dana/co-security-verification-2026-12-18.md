# DANA — CO security-priority verification tranche (2026-12-18)

**Lane:** dana  
**Primary execution HEAD:** positive controls at `9e607c5bb280bdbee8868a120a477eb1f17b8eb3`; static/email inventories at `0eacec4d6ec495c903c5e28a470664a76142adef`  
**Continuity:** `git diff 9e607c5..0eacec4 -- app lib db tests scripts` produced zero files. At publication-prep head `822bc68f1eb4aa1e7e7481ccfdef0bfd53a3a7a5`, `git diff 0eacec4..822bc68 -- app lib db tests scripts docs` also produced zero files. Intervening canon/lane-evidence changes do not alter the scanned product surfaces. Newly read canon before publication: `obs1-legal-template-carrier-identity-ruling-2026-12-18`.  
**Scope:** first security-priority CO tranche, primarily CO08/CO20 with crosswalk relevance to CO15/CO16. This is not a certification decision and not a substitute for the pinned binding run.

## Environmental boundary

- No local production database, Docker estate, `.env`, or completed Next production build was available to this lane.
- Database-backed RLS/audit behavior therefore remains **INCONCLUSIVE for Dana** unless explicitly corroborated by another lane's published evidence.
- The request-server live-firing probe requires `.next/BUILD_ID`; no build existed locally, so it was not executed.
- An initial selected `auth-production-isolation` Vitest run failed solely because required process environment variables were absent (`DATABASE_URL`, `AUTH_SECRET`); that output is preserved as environmental evidence, not a product failure. A direct positive probe executed the same pure preview-boundary logic with synthetic non-secret environment values and passed.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-security-positive.mts` | `be639871c93177b367a9d9608e0fcd7ee4687f33ecc8851124c6cb72b61bd2fe` |
| `probe-output/co-security-positive.json` | `1f29fa78e6f5be54538842c59e9affa2bfe9ee8aa40d2d3dc1586843dd916670` |
| `probe-output/co-security-positive-run.txt` | `44da3fd28ae83228cd8e50b5e2aaf0818d7d1e718a15c94179f903b029505c4b` |
| `probe-output/co-security-secret-scan.txt` | `f8385275660af20795cb6f0d898039a68570f1593d520af8d58ddd67f2b4b52b` |
| `probe-output/co-security-pure-vitest.txt` | `14625b310a80be5265a968553c01693918af18632d42ec17f9ae2e394e89e270` |
| `probe-output/co-security-request-credential-vitest.txt` | `d3f8ce73a54933028183b3217335e1def4ef4b03a31504bbd1b196b246a9a0d6` |
| `probe-output/co-security-auth-isolation-vitest-env-missing.txt` | `86adfb5a98887cebeaedb2bd9bfc634527eb64a0c8ee5e343d2974cab1b1b749` |
| `probe-co-security-static-surfaces.mjs` | `0427dc15b96926682e2c90ee91d140561e8e8321d86110a2eb76fdf84c51c9c2` |
| `probe-output/co-security-static-surfaces.json` | `1e92c0de20bfbdc821cc49cde5b869745a582287e1238249f369a9a4f2435268` |
| `probe-output/co-security-static-surfaces-run.txt` | `c8658675aa551479ebaddf9f31d9aeee940d18303a571fd58137e9870e029765` |
| `probe-co-security-email-domain-inventory.mjs` | `226d0ac568495212ec7320ece2fe285652646e1b6ed78e2c4217979145a57cb7` |
| `probe-output/co-security-email-domain-inventory.json` | `08f02cc8c8024f49b6ad48a3cd2980253cd0790d70e3dcc865134d5a5792ccde` |
| `probe-output/co-security-email-domain-inventory-run.txt` | `f60160672c7dff679594f6082271d34bd10bee3d11c979ef36d1ae6e7dd8fe12` |

## Reproduction commands

```sh
./node_modules/.bin/tsx lane-evidence/dana/probe-co-security-positive.mts
./node_modules/.bin/tsx scripts/secret-scan.ts
npx vitest run tests/unit/document-security.test.ts tests/unit/audit-evidence-read-inventory.test.ts --reporter=verbose
npx vitest run tests/unit/request-system-credential-inventory.test.ts \
  -t 'ratchets the approved|ratchets the exact no-client|keeps the signature webhook route|fails if DATABASE_URL_SYSTEM|fail-closes request-server' \
  --reporter=verbose
node lane-evidence/dana/probe-co-security-static-surfaces.mjs
node lane-evidence/dana/probe-co-security-email-domain-inventory.mjs
```

## Executed results

1. **Positive security probe: PASS** — all six control groups passed:
   - TOTP valid-code acceptance plus malformed/empty-code rejection.
   - AES-GCM secret round-trip, ciphertext plaintext omission, tamper rejection, token hash shape.
   - Local document scanner clean/active-PDF/executable classifications.
   - Preview demo MFA bypass accepted only for the exact scoped nonproduction identity and rejected in production mode/wrong identity.
   - All seven synthetic integration provider adapters expose `mockOnly: true`, `productionActivated: false`, `productionWritebackEnabled: false`, idempotency required, application retry ownership.
   - Audit evidence runtime-read inventory exactly 8/8 registered reads, all statically analyzable and explicitly organization-scoped.
2. **Secret scan: PASS** — `secret scan passed: 2889 tracked files inspected`, exit 0.
3. **Pure document/audit Vitest batch: PASS** — 2/2 files, **10/10 tests passed**.
4. **Selected request-credential inventory Vitest batch: PASS for selected static tests** — 1/1 file, **5 passed, 13 skipped**. The skipped count includes the deliberately deselected DB-backed invariant test and existing TODO specifications; skipped tests are not evidence of pass.
5. **Static security surface inventory: PASS** — every inventory file exists and every selected control needle was found; missing files 0, missing needles 0. This is surface evidence only, not runtime proof.
6. **Email/domain inventory: EXECUTED, not a pass verdict** — 778 product/docs files scanned, 159 email-shaped occurrences, 8 domains. The regex also detects URL userinfo shapes in synthetic database URLs; those are inventory signals, not necessarily email identities.

## Implementing surfaces located

The static probe pinned file hashes and exact lines for these surface groups:

- **Audit immutability:** `db/migrations/0037_audit_update_delete_tripwire.sql`, `0060_integration_infrastructure_security_hardening.sql`, `0064_audit_chain_sequence.sql`, `0065_audit_chain_sequence_ordering.sql`, `0071_contractor_audit_chain_visibility.sql`, `0226_scoped_audit_native_fields.sql`, and `scripts/verify-audit-chain.ts`.
- **Tenant isolation / RLS:** `db/migrations/0011_contractor_rls_hardening.sql`, `0042_freight_contractor_rls.sql`, `0105_performance_rls_write_hardening.sql`, `0221_runtime_privilege_governance.sql`, `0225_auth_control_plane_foundation.sql`, and `0230_auth_control_plane_forced_rls.sql`.
- **Controlled-credential boundary:** `db/migrations/0060_integration_infrastructure_security_hardening.sql`, `lib/request-server-environment.ts`, `deploy/scripts/validate-environment.sh`, `instrumentation.ts`, and `scripts/check-request-server-env.ts`.
- **Integration/writeback boundary:** `lib/integrations/contracts.ts`, `lib/integrations/mock-providers.ts`, `db/migrations/0118_signature_webhook_intake_hardening.sql`, and `db/migrations/0227_signature_webhook_control_plane.sql`.
- **Document/download boundary:** `lib/storage.ts`, `app/api/documents/[documentId]/download/route.ts`, and `app/api/legal-documents/template/[templateId]/redline/route.ts`.
- **Secret/synthetic hygiene machinery:** `scripts/secret-scan.ts` and `scripts/scrub-inventory-scan.ts`.

## Verdicts

Verdict meanings match prior Dana tranches. **FAIL — evidence gap** means canon compliance cannot be evidenced or a required acceptance surface is absent; it is not automatically a product-defect claim.

### CO08 — AI executive advisory & tenant boundaries

| control objective | verdict | evidence / limitation |
|---|---|---|
| Tenant/contractor isolation policy surfaces exist and are migration-bound | **PASS (static surface only)** | RLS/policy/control-plane migrations pinned. Runtime database behavior not executed by Dana. |
| Tenant isolation live-fire behavior | **INCONCLUSIVE for Dana; independently corroborated** | Dana lacks a database estate. Security-reviewer's `rls-tenant-isolation-livefire-2026-12-18.md` reports direct scratch live-fire PASS for tenant read invisibility/write rejection on `settlement_statements`; scope is single-table scratch evidence, not final pinned certification. |
| Contractor isolation live-fire behavior | **INCONCLUSIVE for Dana; independently corroborated** | Security-reviewer's `rls-contractor-isolation-livefire-2026-12-18.md` reports direct-role PASS for own/wrong/missing contractor context on `settlement_statements`, including fail-closed role-switch anti-spoof behavior. Single-table scope. |
| Request-runtime controlled credentials excluded from request process | **PASS (executed static/narrow); live-fire INCONCLUSIVE** | Selected credential-inventory Vitest batch passed 5/5 selected static tests. The real server probe was not run because no production build exists locally. |
| Integration adapters cannot production-writeback in current implementation | **PASS (executed, current synthetic scope)** | Positive probe instantiated all seven mock adapters and verified mock-only/no-production-activation/no-production-writeback contracts. This does not certify future real adapters. |
| AI executive advisory surface with tenant boundary controls | **FAIL — evidence gap** | Surface-matrix scan found zero direct `executive advisory` / `ai advisory` implementing files. Tenant-boundary evidence cannot substitute for the missing advisory surface. |

### CO20 — legal, security & production assurance

| control objective | verdict | evidence / limitation |
|---|---|---|
| Audit events append-only, chained, scoped, and inventory-governed | **PASS (executed static inventory); runtime INCONCLUSIVE** | Audit-evidence read inventory tests passed 5/5 within the pure batch; positive probe verified exactly 8/8 registered organization-scoped reads. Migration surfaces pinned. Dana did not execute DB mutation/chain tests. |
| Ledger/audit append-only enforcement | **INCONCLUSIVE for Dana; independently corroborated** | Security-reviewer's `ledger-integrity-livefire-2026-12-18.md` reports scratch live-fire PASS for journal immutability, balance integrity, period governance, and runtime-role unreachability. Dana did not execute it locally. |
| Document malware-scanning and private/no-store artifact boundaries | **PASS (executed, local development scanner scope)** | Document-security Vitest batch passed 5/5; positive probe independently verified clean/suspicious/infected scanner classifications. Production malware scanning remains explicitly unconfigured in the local interface text, so production scanning is not certified. |
| Redline path traversal constrained | **PASS (executed static contract test)** | Included in document-security 5/5 pass. |
| Secret hygiene scan | **PASS (executed, narrow pattern set)** | `scripts/secret-scan.ts` passed across 2,889 tracked files. This is the repo's narrow high-signal secret scan, not the broader scrub-inventory export verdict. |
| Synthetic identity/example-domain purity | **FAIL — evidence gap / unresolved disposition** | Email/domain inventory found 41 occurrences of `info@truckprovider.com` across seed/test/UI/runtime-harness surfaces. This scan excluded `legal-package/`; therefore these are not the legal-template carrier self-identity occurrences separately adjudicated in CTO `obs1-legal-template-carrier-identity-ruling-2026-12-18`. Under that ruling, estate identity entities and outbound-recipient resolution remain under unmodified purity doctrine. If this operational owner identity is intentionally authorized, Dana found no pinned exception evidence in the scanned surfaces; therefore example-invalid purity cannot be certified. Other domains were reserved example/test domains or scanner-control URL shapes; `db.prod.internal` is a deliberate negative-control fixture in `tests/unit/scrub-inventory-scan.test.ts`. |
| Production authentication isolation | **PASS (executed narrow pure primitive); full behavior INCONCLUSIVE** | Positive probe verified exact scoped preview exception behavior and production-mode rejection. Full production isolation also depends on the database attestation function and startup path; no local DB/build existed. Initial env-missing Vitest failure is preserved as environmental evidence. |
| Production legal/provider activation assurance | **INCONCLUSIVE / evidence gap** | Traceability docs continue to describe nonproduction synthetic signing/provider posture. No production provider approval or live legal activation evidence was located or executed in this tranche. |

### CO15/CO16 security crosswalk

| control objective | verdict | evidence / limitation |
|---|---|---|
| CO15 baseline consolidation / hybrid authority | **NO DIRECT SURFACE** | Surface-matrix scan found zero direct baseline-consolidation/hybrid-authority needles. This tranche did not create contrary evidence. |
| CO16 autonomous runtime / scoped adapters | **NO DIRECT SURFACE for autonomous runtime** | Current integration adapters are synthetic provider adapters with strong mock-only boundaries, but no autonomous-runtime/scoped-adapter canon surface was found. |

## Interpretation

1. The repository has substantial security-control machinery, and several narrow controls execute cleanly without a database: document classification/boundary tests, audit-read inventory ratchets, credential-inventory ratchets, synthetic adapter no-writeback contracts, TOTP/encryption primitives, and the narrow secret scan.
2. The strongest tenant/ledger runtime evidence currently comes from the independent security-reviewer lane's scratch live-fire artifacts, not from Dana. Dana treats those as corroborating evidence only; exact-SHA pinned validation remains necessary.
3. The largest security-compliance gaps found by this tranche are the missing AI-advisory surface, unresolved owner-email/example-purity disposition, lack of production request-server live-firing evidence on this host, and production legal/provider activation evidence remaining absent.
4. No product surface was modified. All work remains confined to `lane-evidence/dana/`.

## Next Dana actions

1. Commit and publish this tranche plus heartbeat under `lane-evidence/dana/` only.
2. Return to CO01/CO04 data-truth verification with source-envelope/revision/correction probes.
3. When a database/build estate is available, execute Dana-owned live-fire probes rather than relying on corroboration: RLS cross-tenant negative controls, audit mutation rejection, controlled-credential server startup, and production-auth isolation.
