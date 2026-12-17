# NOE — integration→main conflict disposition input (2026-12-17)

**Status:** pre-merge design input only; no merge executed. **Observed refs:** main `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, integration product state through `a198788` within later canon refs, merge base `abefef4f8541414c01b814169cf909254428936a`. Machine `git merge-tree --write-tree` exits conflicted and reports exactly 8 conflicting files. The Gate-C parameter-matrix scanner files added by `a198788` are integration-only clean additions, not conflicts.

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

## Textual conflicts are not the whole semantic-risk surface

Main changed 28 files since the merge base. Besides the 8 textual conflicts, 13 files were changed on both sides but auto-merge textually clean. Textual cleanliness is not semantic safety; each requires domain review before convergence:

- `app/(authenticated)/contractors/[id]/page.tsx`
- `app/(authenticated)/legal-workflows/page.tsx`
- `app/(authenticated)/ownership-progress/page.tsx`
- `app/(authenticated)/performance/analytics/page.tsx`
- `app/portal/performance/page.tsx`
- `docs/PHASE11_ARCHITECTURE.md`
- `lib/actions/contracts.ts`
- `lib/actions/lifecycle.ts`
- `lib/contracts/generation.ts`
- `lib/legal-workflow/reports.ts`
- `lib/legal-workflow/signature-service.ts`
- `scripts/seed.ts`
- `tests/unit/legal-lifecycle-operations.test.ts`

Five additional main-only changes mechanically auto-win because integration did not change those paths after the base, but the two migration cases must **not** be treated as accepted merely because Git selects them:

- `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx`
- `db/migrations/0138_identity_token_idempotency.sql` — main mutated this migration in place for org-scoped pending invitations; integration canon preserves original `0138` and expresses the same doctrine as immutable-evolution migration `0238_org_scoped_pending_invitations.sql`
- `db/migrations/0140_legal_generation_immutability.sql` — main mutated this migration in place to add `migration_data_evidence`/backfill machinery; integration canon still has the original `0140`, so any retained enhancement must be re-expressed as a new forward migration after steward adjudication
- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`
- `lib/crypto.ts` — HMAC email pseudonymization helper

The two 0136 migrations are also main-only additions but are superseded by CTO renumber/adjudication execution. Auto-winning non-migration content still requires compatibility validation against later integration control-plane/auth/legal migrations; it is not proof of semantic convergence. Migration auto-selection is explicitly unsafe until the steward resolves hash-chain divergence.

Machine spot-check of the write-tree output found representative markers from both sides present in every one of those 13 clean overlaps: secure-download anchors, dynamic document counts, payment/title-event status surfaces, row-version concurrency fields, fixed generation error categories, 49-template expectations, idempotency keys, evidence-integrity mismatch validation, scoped legal-event CTE, provider-neutral signature slots, fixture migration helpers, and signature-envelope immutability probes. This means the clean overlaps are plausible unions, not obviously lossy text merges. It is still only a static spot-check: compile, migration application, seed, unit, and live behavioral validation remain mandatory.

## Migration immutability/hash-chain divergence

Code-health hygiene baseline `c03f2fa` exactly identifies three shared-migration blob divergences:

| Migration | Main blob state | Integration-canon state | Required convergence treatment |
|---|---|---|---|
| `0027_backup_search_path_hardening.sql` | pre-fix variant | fixed fresh-provisioning variant | Take integration-canon fixed variant; validate fresh provisioning |
| `0138_identity_token_idempotency.sql` | mutated in place with org-scoped invitation semantics | original `0138` preserved; equivalent semantics expressed in `0238` | Do not blindly auto-take main mutation; steward must preserve immutable migration/hash-chain doctrine and reconcile any database that applied the mutated hash |
| `0140_legal_generation_immutability.sql` | mutated in place with migration-data-evidence/backfill machinery | original `0140` preserved; machinery absent from canon migrations | Steward must decide whether the machinery is canon; if yes, reintroduce as a new forward migration, not as an in-place historical mutation |

This means textual merge output cannot be accepted mechanically even when clean. Final migration validation must compare filename+sha256 lineage against the steward-approved canonical chain and explicitly disposition databases/probes that observed the mutated main variants.

## Migration-chain preconditions

CTO `f26297b` adjudicated both 0136 variants:

1. retain `0136_legal_audit_export_event_index.sql`;
2. retain but renumber `0136_signature_envelope_document_immutability.sql` before convergence.

That execution is still pending. The converged candidate must be born collision-free and pass clean fresh-chain plus CTO-designated upgrade-path validation. Pluto's dynamic-manifest doctrine remains binding design input: the generator must not reintroduce committed static-array drift.

## Gate-C scanner convergence note

The scanner parameter-matrix files are clean additions to the merged tree, but Pluto `fdc8da6` rules the implementation is not closure: unresolved input objects can still hide broadened permissions, helper aliasing/rebinding can evade direct-call detection, and both classes need fail-closed behavior plus positive controls. Final certification must not treat the arrangement-helper blind spot as closed merely because the files merge cleanly or the current 11/11 focused tests pass.

## Evidence/product surface ruling for merge execution

CTO `70727c4` ruled: **main carries no `lane-evidence/**` tree content at convergence or after.** The merge resolution must therefore explicitly exclude `lane-evidence/**` while preserving exact provenance. Required shape:

1. preserve the exact pre-merge integration tip as an immutable evidence ref/artifact before extraction;
2. create the integration→main merge with integration as a parent, but resolve the tree with no `lane-evidence/**` entries in main;
3. machine-verify that every non-lane-evidence integration path is represented exactly or by an adjudicated semantic conflict resolution;
4. record evidence-ref SHA and extraction manifest in the merge evidence;
5. keep lane evidence on the integration branch as fleet working canon and exclude it from all future main-targeted PRs.

Important limitation: making integration a merge parent preserves lane evidence in repository history even when absent from the main tree. That satisfies product-surface hygiene, not confidentiality erasure. Confidential V5 host-local documents must still never be committed.

Per Pluto `7a44963`, the owner/CTO decision must explicitly cover the evidence-canon lifecycle, not only this one merge:

1. tree surface — whether release/main trees ever contain `lane-evidence/**`;
2. history surface — whether evidence ancestry remains reachable through merge parents/archive refs;
3. continuation rule — where lane evidence continues after convergence and how it rebases/merges;
4. repeatability rule — how later integration events avoid recurring add/delete divergence;
5. confidentiality boundary — what may never enter public repo history;
6. validation boundary — which evidence artifacts are certification inputs even when absent from the product tree.

## Integrated-validation machinery convergence blocker

Release Tester `6bfb797` is repair-forward on inconclusive semantics and registry integrity, but its product unit test directly reads `lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json`. Under the product-only-main ruling, that input cannot exist in the final main tree. Noe `ba81880` and Pluto `24d7859` independently agree this is convergence-blocking. Repair must preserve fail-closed drift enforcement through collector/certification-side external immutable/hash-bound matrix input or a product-neutral certification lock artifact; skip-if-missing behavior is fail-open and unacceptable.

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
