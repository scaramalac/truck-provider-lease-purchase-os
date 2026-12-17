# NOE — integration→main conflict disposition input (2026-12-17)

**Status:** pre-merge design input only; no merge executed. **Observed refs:** main `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, integration canon `4e754af502332c2c717519035845ee0b408191e6`, merge base `abefef4f8541414c01b814169cf909254428936a`. Machine `git merge-tree --write-tree` exits conflicted and reports exactly 8 conflicting files.

## Verdict

The integration→main event is **not a clean mechanical merge** and must not be resolved by taking integration wholesale. Main carries merged hardening that integration does not contain. In particular, main-only commit `37a2487 Correct identity token tenancy and terminal retries` is absent from integration history; integration has no `terminal_duplicate` occurrence across `lib`, `db`, or `tests`, while main implements and tests it. A naive integration-side resolution would silently regress that hardening in the converged candidate.

## Exact conflicting-file disposition input

| File | Preliminary disposition | Machine/semantic basis |
|---|---|---|
| `app/mfa-setup/page.tsx` | Take integration control-plane architecture; verify governed replacement preserves the non-overwrite/idempotency security objective | Main replaced direct upsert with `do nothing`; integration removes direct page-created enrollment entirely and requires password-verified governed rotation, so the literal main patch is architecturally obsolete but its objective must be proven |
| `app/portal/page.tsx` | Semantic merge | Integration carries ancillary exact disclosed terms/hash/idempotency evolution; main also hardened link rendering. Resolution must retain integration ancillary canon **and** main's plain `<a>` handling for both hash links and `.csv` download/export endpoints |
| `lib/actions/admin-users.ts` | Semantic merge/adaptation; neither side wholesale | Integration cuts admin identity controls to governed DB functions, but lacks main-only terminal-duplicate tenancy semantics and pseudonymized audit references. Those controls must be re-applied inside the governed architecture, not by restoring broad direct table writes |
| `lib/auth/token-issuance.ts` | Semantic merge/adaptation | Integration delegates to `admin_issue_password_reset`, but its type/function surface has only `created/duplicate/unavailable`; main distinguishes `terminal_duplicate` and `unauthorized` and tests terminal retry behavior |
| `tests/e2e/lifecycle.spec.ts` | Union | Integration adds fixture-DB/MFA/schedule/diagnostic machinery; main adds payment-recorded/source-reference/no-rejection assertions. Both are needed |
| `tests/unit/auth-security.test.ts` | Union/adaptation | Integration adds control-plane coverage; main adds terminal-duplicate and tenant-authorization assertions absent from integration. Final tests must exercise those semantics through governed functions |
| `tests/unit/contract-generation.test.ts` | Union | Integration adds fixture-DB use, dynamic inventory counts, and transaction-aware payment bounds; main adds legal-generation immutability and fixed operator-safe error-category coverage |
| `tests/unit/database-foundation.test.ts` | Take integration dynamic reconciliation | Runtime-dynamic `readdirSync('db/migrations')` exact reconciliation is canonical doctrine. Do **not** overwrite it with a generated static array; any sync script is drift detection/repair tooling only unless CTO explicitly rejects the dynamic-manifest doctrine |

## Concrete regression witness: terminal duplicate hardening

- Main history contains `37a2487 Correct identity token tenancy and terminal retries`; integration history does not.
- Main `lib/auth/token-issuance.ts` exposes `terminal_duplicate` and returns it for used/revoked/expired exact-key retries.
- Main `tests/unit/auth-security.test.ts` expects `terminalRetry.status === 'terminal_duplicate'`.
- Integration has zero `terminal_duplicate` occurrences in `lib`, `db`, or `tests`; its governed password-reset row type is only `created | duplicate | unavailable`.

Therefore the merger requires a semantic control-plane repair before or during convergence: preserve governed-function authority while restoring terminal-retry distinction, tenant authorization outcomes, audit pseudonymization where still applicable, and exact non-vacuous tests. This is a final-candidate correctness requirement, not a reason to re-open direct application writes.

## Migration-chain preconditions

CTO `f26297b` adjudicated both 0136 variants:

1. retain `0136_legal_audit_export_event_index.sql`;
2. retain but renumber `0136_signature_envelope_document_immutability.sql` before convergence.

That execution is still pending. The converged candidate must be born collision-free and pass clean fresh-chain plus CTO-designated upgrade-path validation. Pluto's dynamic-manifest doctrine remains binding design input: the generator must not reintroduce committed static-array drift.

## Evidence/product surface decision required before merge execution

Observed surface shape: integration tip has **822** files under `lane-evidence/`; main has **0**. If owner/CTO requires product-only main, the merge resolution must explicitly exclude `lane-evidence/**` while preserving exact provenance. Recommended shape if approved:

1. preserve the exact pre-merge integration tip as an immutable evidence ref/artifact before extraction;
2. create the integration→main merge with integration as a parent, but resolve the tree with no `lane-evidence/**` entries in main;
3. machine-verify that every non-lane-evidence integration path is represented exactly or by an adjudicated semantic conflict resolution;
4. record evidence-ref SHA and extraction manifest in the merge evidence.

Important limitation: making integration a merge parent preserves lane evidence in repository history even when absent from the main tree. That satisfies product-surface hygiene, not confidentiality erasure. Confidential V5 host-local documents must still never be committed.

## Required final-validation additions implied by this conflict map

The exact final candidate must include non-vacuous probes for:

- terminal vs non-terminal exact-key invitation/password-reset retry behavior through governed functions;
- tenant-scoped authorization for reset/invitation issuance;
- no raw email or weak audit reference leakage where pseudonymization is canonical;
- no unauthenticated MFA secret creation/overwrite;
- portal download/export links rendered as non-prefetching anchors;
- ancillary election exact disclosed terms hash and idempotent election key;
- payment submission success evidence in lifecycle E2E;
- legal-generation immutability and fixed operator-safe error categories;
- dynamic migration manifest exact reconciliation.

This input does not authorize or execute the convergence merge.
