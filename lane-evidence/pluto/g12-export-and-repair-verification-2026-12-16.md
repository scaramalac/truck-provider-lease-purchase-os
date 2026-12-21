# Pluto verification — QA registrations, audit reanchor, RBAC consistency, and current-tip UAT-G12 exports

**Date:** 2026-12-16
**Verified code tip:** `1d4b260143263e83bd9306986c59c3f779f98ad7` (`1d4b260`)
**Verified integration tip:** `27fe1837db2f962e9d82b0edbc0f8faf30bac9f8` (`27fe183`), an evidence-only descendant; `git diff 1d4b260..27fe183 -- app lib db/migrations scripts tests .github/workflows/ci.yml` is empty.
**Scope:** read-only adversarial verification plus local synthetic/nonproduction probes. No application, test, scanner, migration, deployment, production, or shared mutable-state change.

**Publication-state note:** the integration branch advanced after the probes (including later lifecycle migrations 0239/0240 and seed/lifecycle repairs). This evidence is exact-commit pinned to `1d4b260`/`27fe183`; it does not claim empirical validation of those later trees. The controlled-export route files, `lib/export-governance.ts`, `lib/export-evidence.ts`, and `lib/audit.ts` are unchanged through publication tip `b2febe9`, so the architecture analysis remains applicable, while the positive-download bytes/hashes are exact only for the pinned probe tree.

## Verdicts

1. `0fef385` QA fixture-callback registrations: **verified exact and narrow**. No over-broad registration found.
2. `97cd9c4` legal-workflow audit-fallback reanchor: **verified exact**. It is a pure line reanchor and does not mask an added or removed fallback.
3. `5a31b94` + `2a99a52` consistency chain: **no accidental semantic or security drift found**. Doctrine-A RBAC posture is coherent; the invitation uniqueness pin now names the correct replacement index.
4. Atlas UAT-G12 HTTP-500 finding: **historical/stale at current tip**. The pre-SECDEF failure is not reproduced on the current code surface; all 12 legal report/format combinations return positive download bytes and hash-bound audit evidence.
5. Product/CTO architecture adjudication is **not needed for the credential topology**. The current request-safe governed-evidence shape is MC-03-compatible and empirically functional. What remained missing was post-tip positive-download evidence, now supplied here. A formal Atlas-owned UAT-G12 rerun should still supersede the stale artifact for lane hygiene because Atlas owns UAT execution.
6. Residual implementation finding `EXPORT-GUARD-ORDER-1`: guarded export content or object bytes are generated/read before guard evaluation in the route surface, contradicting the governance invariant that “a rejected export is never generated.” This is not a credential-topology defect and does not require product adjudication, but it does need implementation/design remediation.

## `0fef385` — scan-306..308 fixture-callback registrations

Independent checks at the verified code tip:

| registration | registered line | independently extracted callback hash | target tables | verdict |
|---|---:|---|---|---|
| `scan-306` | 51 | `ae47817fe433aea11e3c894308bd02fdeea8b056880c6f984c2b25863166f5ff` | `[]` | exact |
| `scan-307` | 169 | `6b1d9837a7c5f4bf925abbba874de2f50cb67750278b31368e2a917d200a6810` | `[]` | exact |
| `scan-308` | 220 | `d4227ffc85787984261f706c7de97ef2dc92e80811d09c92ef320cddebd157b5` | `[]` | exact |

Adversarial assessment:

- The pins are exact `file + line + normalized-SQL/callback-hash + wrapper` registrations in `scripts/gate-c-evidence-registry.ts:5983`, `:6001`, and `:6019`. Any line shift or callback-text change invalidates the registration, so the exemption is narrow rather than a broad fixture-callback waiver.
- Empty `targetTables` is semantically correct for Gate-C because the callbacks arrange purchase-allocation/settlement fixture state, not the eight Gate-C auth-control-plane target tables. The scanner also performs called-function analysis; `insertPaymentEvent` does not reference those target tables.
- `scan-307` disables only the exact trigger `purchase_payment_events_exact_application_coverage` at `tests/unit/purchase-payment-allocation.test.ts:170`; it does not use `disable trigger all` and does not weaken unrelated constraints.
- The trigger is re-enabled in `finally` at line 174. The arrangement executes inside `migrationFixtureDb`, whose database context wraps callbacks in `begin`/`commit` and rolls back on error.
- Empirical transaction probe on the synthetic database: trigger `tgenabled` was `O` before, `D` inside a transaction after disable, and `O` again after rollback. Error escape therefore cannot leave the trigger disabled.
- The helper is arrangement-only for two negative legacy-evidence cases (`legacy-unreconciled` and `unapplied-original`). Behavior assertions execute separately and require allocation/reversal failure plus zero application rows, so the exemption does not convert behavior evidence into vacuous arrangement.
- Security later approved `scan-306..308` 3/3 in the coordinator relay; this review independently concurs.

## `97cd9c4` — legal-workflow audit fallback reanchor

Independent comparison of `approvedAuditFallbacks` across `27d006f^`, `97cd9c4`, and the verified tip:

- Inventory count is unchanged: **31 entries before, 31 after, 31 at tip**.
- Ignoring line numbers, the complete ordered `(file, actorType, action)` tuple sequence is identical before and after. No fallback was added, removed, reordered, retyped, or renamed.
- The only nonzero deltas are the seven `lib/actions/legal-workflow.ts` pins shifting exactly **+1** line after the import addition:
  - `48→49`, `81→82`, `147→148`, `269→270`, `283→284`, `324→325`, `338→339`.
- The current pins at `tests/unit/request-system-credential-inventory.test.ts:22-28` match those repaired lines exactly.
- No masking of a real new/removed audit fallback was found.

## `5a31b94` — doctrine-A RBAC consistency chain

CTO `2bd74ca` plus Security countersign made doctrine A final: registry-aligned management reads of the global RBAC reference catalogs. Independent verification:

- Current `db/migrations/0230_auth_control_plane_forced_rls.sql` SHA-256 is `a5d55a48e67d2bb30af5d80975d0c1c6a7362725465a6c38a57e52269e01e6f2`, exactly matching the CI pin and the `74ffdff` widened migration bytes. The superseded doctrine-B bytes hash to `a48460fd...`; they are not present at tip.
- The migration derives exactly one enabled management request-runtime role, fails if that identity is missing/non-unique, creates only table-specific `SELECT ... using (true)` reference-read policies for `roles`, `permissions`, and `role_permissions`, requires exact role-array/`cmd`/qual/`with_check` shape, and rejects additional or non-exclusive policies.
- The three catalogs are global non-tenant reference data: `roles(code,name,description,is_system)`, `permissions(code,description)`, and `role_permissions(role_code,permission_code)` have no organization or tenant column (`db/migrations/0001_foundation.sql:92-108`). `using (true)` therefore exposes no tenant-scoped rows.
- The 0225 registry explicitly sanctions management `read_only` on all three with rationale “management reads RBAC reference data only.” The widened RLS posture removes an ACL-grants-but-RLS-denies contradiction rather than creating a new privilege.
- The harness narrowing from `f08ffd3` is cleanly reverted: `runtimeConformanceManagementSanctionedReadTables` has zero references, and the sanctioned direct-visibility predicate again uses all three `runtimeConformanceManagementReferenceTables`.
- Actual migrated database catalog: exactly six relevant policies — migration-owner `ALL` plus management `SELECT` on each of the three tables. No additional policy was present.
- Runtime probe at the migrated synthetic database:
  - management visibility: `roles=12`, `permissions=125`, `role_permissions=349`; management insert into `roles` denied by table privilege;
  - contractor visibility: all three counts `0`; contractor insert into `roles` denied by row-level security;
  - anonymous visibility: all three counts `0`; anonymous insert into `roles` denied by table privilege.
- No accidental semantic/security drift found. The only documentation imperfection is that `2bd74ca` says the 0230 hash pin did not need re-pinning even though the widen→narrow→restore cycle had changed bytes; `5a31b94` correctly re-pinned to the widened canonical LF bytes.

Focused validation:

- `npx vitest run tests/unit/auth-control-plane-forced-rls-migration.test.ts tests/unit/rob-permission-resolvers-rls.test.ts tests/unit/runtime-conformance-harness.test.ts --reporter=dot`: pass, 3 files / 16 tests.
- `npx vitest run tests/unit/auth-control-plane-foundation.test.ts -t 'keeps governed sibling invitations organization-scoped' --reporter=dot`: pass.
- `npx vitest run tests/unit/auth-security.test.ts --reporter=dot`: pass, 17/17. Note: running only the sibling-invitation test with `-t` fails because that test relies on organizations created by earlier tests in the same file; the full file is non-vacuous and green. This is test-isolation hygiene, not a product or migration failure.

## `2a99a52` — org-scoped invitation uniqueness pin

- Actual database catalog after migration 0238 contains only `auth_invitations_one_unresolved_per_org_email_idx`; the global `auth_invitations_one_unresolved_per_email_idx` is absent.
- Actual index definition is exactly scoped and partial: `CREATE UNIQUE INDEX ... ON public.auth_invitations USING btree (organization_id, email) WHERE ((accepted_at IS NULL) AND (revoked_at IS NULL))`.
- The updated CUT conformance pin names the correct replacement index, so `2a99a52` is a genuine stale-pin repair rather than semantic drift.
- Behavioral coverage is non-vacuous: the CUT invitation test passed (`1 passed / 6 skipped` under the CUT config), the full auth-security file passed 17/17, and the governed sibling-invitation control-plane test passed. Together these prove same-email pending invitations can coexist across tenants, same-tenant duplicates fail, and acceptance does not revoke the sibling tenant invitation.
- Low-severity test-precision observation: the CUT assertion regex checks the partial-index predicate but not the `(organization_id,email)` key columns. The behavioral tests currently cover that semantic, so this is not a correctness finding; strengthening the indexdef assertion would make the pin less dependent on indirect coverage.

Validation common to the registry repairs and consistency chain:

- `npm run scan:gate-c`: pass at input head `1d4b260`; 410 rows evaluated, zero violations, 59/59 positive controls detected.
- `npx vitest run tests/unit/request-system-credential-inventory.test.ts tests/unit/purchase-payment-allocation.test.ts --reporter=dot`: pass, 2 files, 16 passed / 12 todo.

## UAT-G12 staleness and current-tip architecture

Atlas's evidence remains pinned to commit `7a63e227c73d7fdb564b1a3c5519b0060369cd5b`, migrations through 0236 (`lane-evidence/atlas/uat-execution/uat-g12-evidence.md:4-5`). Its HTTP-500 mechanism was `DATABASE_URL_SYSTEM is required...` inside export governance. The UAT index says all 52 scripts were executed against that same pre-0237 commit (`lane-evidence/atlas/uat-execution/INDEX.md:3`), so “52/52 evidenced” does **not** constitute a current-tip G12 rerun. Atlas's own staleness analysis correctly marks G12 mandatory for re-execution because the entire export surface changed (`lane-evidence/atlas/uat-staleness-impact-analysis.md:41`, `:54`).

At the verified tip the request-serving architecture is different:

- Zero `systemDb`, `DATABASE_URL_SYSTEM`, or `MIGRATION_DATABASE_URL` references exist under `app/`.
- All 15 controlled-export route files use `withDbContext`; none references `systemDb`.
- Rate counting calls `public.controlled_export_rate_count_scoped` from `lib/audit.ts:117-127` on the actor request-runtime credential.
- Migration 0237 defines that function as `security definer` with pinned `search_path`, no dynamic SQL, cardinality-only return, organization/actor context equality checks, bounded windows, PUBLIC execute revoked, and execution policy only for management/contractor request lanes (`db/migrations/0237_controlled_export_rate_count_scoped.sql:25-78`).
- Export evidence rows are written inside actor-scoped transactions; no request-route export path requires the controlled system-lane credential.

MC-03 runtime/environment evidence at exact integration tip `27fe183` (code-identical to `1d4b260`):

- `npm run test:request-server-env`: pass. Nonempty and empty probes for both `DATABASE_URL_SYSTEM` and `MIGRATION_DATABASE_URL` produced fail-closed guard evidence, no readiness, no leaked secret, and no early child exit.
- `npm run attest:request-server-env`: pass. `/login` readiness was HTTP 200; `/proc` environment presence was false for both controlled keys; `.env` presence was false for both controlled keys; no production deployment or activation was claimed.

## Current-tip positive-download probe

Probe shape: production build of the verified code surface, synthetic migrated/seeded database through 0238, `next start` without controlled request credentials, authenticated management owner through the real login/MFA form, then HTTP export downloads through the authenticated browser context. Raw export bytes were not committed.

Anonymous probe: HTTP **307** to `/login` for `/api/legal-workflows/inventory/csv`.

All 12 legal report/format combinations returned HTTP 200 with nonzero bytes, correct content type, nonzero attachment disposition, and an audit row whose `after_hash` and byte length exactly matched the emitted response bytes:

| report | format | status | bytes | sha256 prefix | evidence action | hash+bytes bound |
|---|---|---:|---:|---|---|---|
| inventory | csv | 200 | 54739 | `c0efa16928fd` | `legal_inventory.csv_exported` | true |
| inventory | xlsx | 200 | 8296 | `8d4250a283a1` | `legal_inventory.xlsx_exported` | true |
| inventory | pdf | 200 | 25810 | `421e80824d47` | `legal_inventory.pdf_exported` | true |
| dependency_matrix | csv | 200 | 10682 | `7c5f97315def` | `legal_dependency_matrix.csv_exported` | true |
| dependency_matrix | xlsx | 200 | 4220 | `0f78ab9e2d50` | `legal_dependency_matrix.xlsx_exported` | true |
| dependency_matrix | pdf | 200 | 22655 | `ea3c1615c0e2` | `legal_dependency_matrix.pdf_exported` | true |
| readiness | csv | 200 | 237813 | `f4e3d0e67fce` | `legal_readiness.csv_exported` | true |
| readiness | xlsx | 200 | 34427 | `31c345fd9eea` | `legal_readiness.xlsx_exported` | true |
| readiness | pdf | 200 | 25311 | `6546bf13953d` | `legal_readiness.pdf_exported` | true |
| audit | csv | 200 | 10350 | `c2c7407d2b4d` | `legal_audit.csv_exported` | true |
| audit | xlsx | 200 | 3589 | `8e802257609e` | `legal_audit.xlsx_exported` | true |
| audit | pdf | 200 | 26494 | `d119d9e42720` | `legal_audit.pdf_exported` | true |

CSV content checks for all four report types:

- `synthetic nonproduction` boundary wording present in every CSV.
- Public-artifact scanner findings: **0** for each CSV.
- Positive production/attorney approval claim regex findings: **none**.

Precision correction to prior review language: heavy-green E2E at `7230d55` was not devoid of positive export proof. `tests/e2e/legal-workflows.spec.ts` already performed real authenticated HTTP export downloads for inventory CSV and readiness XLSX, asserted HTTP 200 and content markers/type, and checked inventory export evidence. What it did not cover was the full four-report/three-format matrix, byte/hash equality, or browser download-UI behavior. The probe above closes the legal-report matrix gap locally; it does not claim browser-chrome download UI verification.

## Controlled-export path inventory

Current governed export surface from `tests/unit/export-governance-wiring.test.ts`:

| route | grain | actor lane |
|---|---|---|
| `GET /portal/statement.csv` | contractor | contractor |
| `GET /api/finance/general-ledger.csv` | organization | management |
| `GET /api/audit/export` | organization | management |
| `GET /api/reports/ancillary` | organization | management |
| `GET /api/legal-workflows/[report]/[format]` (`inventory`, `dependency_matrix`, `readiness`, `audit` × `csv`, `xlsx`, `pdf`) | organization | management |
| `POST /api/finance/profitability-pdf` | record | management |
| `GET /api/reports/performance.csv` | organization | management |
| `GET /api/reports/performance.pdf` | organization | management |
| `GET /api/reports/performance.xlsx` | organization | management |
| `GET /api/portal/performance-report.pdf` | contractor | contractor |
| `GET /api/legal-documents/package-zip` | organization | management |
| `GET /api/documents/[documentId]/download` | record | management or contractor by authorized document lane |
| `GET /api/legal-documents/version/[versionId]/pdf` | record | management |
| `GET /api/legal-documents/version/[versionId]/docx` | record | management |
| `GET /api/legal-documents/template/[templateId]/redline` | record | management |

## Remediation-shape comparison against MC-03

| shape | MC-03 fit | operational consequence |
|---|---|---|
| Current request-safe governed evidence recording | Compatible when controlled DB credentials are absent and the only cross-privilege read is the adjudicated session/organization-pinned SECURITY DEFINER count oracle. This is now empirically proven. | Immediate synchronous download; simple artifact lifecycle; request process bears query/CPU/memory cost. |
| Controlled-job artifact generation | Also compatible, and stronger for very large artifacts because controlled generation credentials never enter request serving. | Requires asynchronous job queue, artifact storage/expiry, download authorization, lifecycle evidence, and operator UX changes. Not required to close UAT-G12. |

Conclusion: controlled-job generation is an optional scale/product design choice, not a necessary MC-03 remediation. No product/CTO architecture adjudication is required merely to permit current request-initiated exports. Formal UAT evidence should be superseded/rerun at tip because Atlas's artifact is pinned pre-0237.

## `EXPORT-GUARD-ORDER-1` residual — generation before guard

`lib/export-governance.ts:6` states that a rejected export is never generated. The current route shape does not satisfy that literally:

- Legal workflow rows are queried and CSV/XLSX/PDF bytes are generated before `enforceControlledExportGuard` (`app/api/legal-workflows/[report]/[format]/route.ts:20-37`).
- Package zip contents are queried and zip bytes assembled before the guard (`app/api/legal-documents/package-zip/route.ts:12-48`), despite the nearby comment claiming the guard binds before assembly.
- Contractor statement rows are queried and CSV serialized before the guard (`app/portal/statement.csv/route.ts:9-30`).
- The generic document download integrity-hashes object bytes before the guard (`app/api/documents/[documentId]/download/route.ts:17-24`), although streaming begins only after guard acceptance.

Impact: rejected exports still emit no bytes and create no controlled-export evidence row, but they consume database/CPU/object-I/O and do not count against rate limits. This weakens rate limiting as a resource-exhaustion control and contradicts the written invariant. It is not an MC-03 credential-topology failure because no controlled credential is used.

Suggested implementation direction for the owning lane: split guard evaluation into a cheap pre-generation rate/grain check and a post-row-count scope check, or otherwise make row-count/scope verification cheap and bounded before artifact generation. Preserve the existing post-generation artifact-hash evidence binding. This is an implementation correction to an existing stated invariant, not a product architecture question.

## Boundaries

- OBS-B chunk-correlation scanner remains a draft spec only; it was not implemented.
- No gzip scrub-stream scanning was implemented; Avatar owns that remediation.
- Runtime-conformance/RC harness repairs and SECDEF probe implementation remain outside this lane.
- The probe used only the local synthetic database and local-only validation password; no production or shared mutable state was touched.
