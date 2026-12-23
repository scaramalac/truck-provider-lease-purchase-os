# Pluto test-isolation repair — second independent security review (security-reviewer, 2026-12-23)

**Verdict: PASS** for the exact reviewed bytes.

Reviewed branch: `devin/pluto-test-isolation-repair-mainline`
Reviewed head: `1fa85ce00ca51816ed984c264ae1ef84a16adabf`
Reviewed tree: `f569607ec2f859749afd6a8a769ffc27ae97674f`
Product base / merge-base: `9649248bfe8c1e0a604f9c15579d6e3de5ac9590`
Cumulative diff identity reviewed: sha256 `a51580b8c34589ac34e2238e3fe83d410a176e8d03b416fffc7305c5449f258c` over `git diff --binary --color=never 9649248b..1fa85ce0`

Independence statement: I did not read any noe verdict, review artifact, or review summary for this branch before filing this verdict. This is an independent security-focused review under `lane-evidence/cto/lane-tasking-noe-pluto-security-reviewer-2026-12-22.md`.

## 1. Evidence identity captured before execution

Before running any verification command I captured the exact identity above and confirmed:

- branch head is exactly `1fa85ce00ca51816ed984c264ae1ef84a16adabf`;
- branch tree is exactly `f569607ec2f859749afd6a8a769ffc27ae97674f`;
- merge-base with the train-2 product base is exactly `9649248bfe8c1e0a604f9c15579d6e3de5ac9590`;
- `git range-diff 7d9c3a55..d6a33662 9649248b..1fa85ce0` shows the six substantive patches byte-equivalent (`=`) across the rebase, with only the original inventory re-pin commit omitted because the equivalent upstream repair is already present on main.

No verdict-flipping flake occurred during this review. The local scratch worktree remained clean at the reviewed head/tree after generated-scan restoration.

## 2. Scope and blast radius

The cumulative diff is 21 files, 411 insertions, 211 deletions. Every changed file is either:

- a unit-test/fixture file under `tests/unit/`; or
- Gate-C registration/pinning machinery in `scripts/gate-c-evidence-registry.ts` and `scripts/gate-c-parameter-matrix.ts`.

No application runtime code, authentication code, RLS migration, database migration, production configuration, dependency manifest, secret handling implementation, or API surface is changed. A mechanical production-surface check found no changed path outside `tests/` and the two Gate-C scanner registration files.

The broadest behavioral change is the compatibility rewrite of `firstContractor`: instead of selecting mutable seeded contractor state, it now creates a private synthetic contractor, portal-user link, and maintenance-reserve escrow account. I reviewed representative security-sensitive callsites (`contractor-portal-boundary`, scoped audit conformance, controlled-export probes, settlement/escrow controls). The helper preserves the arrangement facts those probes need: an active synthetic contractor identity, a contractor portal link where required, and a non-security-escrow account. It does not suppress or bypass the negative legs in those tests.

## 3. Per-patch security review

| mainline commit | security disposition |
|---|---|
| `84a77940f` collision-proof validation fixtures | PASS. Introduces private fixture constructors and converts shared mutable rows to private arrangement rows. No adversarial input family or negative assertion is removed. `scan-374` is arrangement-plane only and is reviewed in section 5. |
| `cdccff52e` transitive lifecycle fixture coupling | PASS. Lifecycle schedule fixtures become private; the removed `controlId` arrangement in `rob-validation-guards-2` was assigned but never used by a probe. The malformed UUID probe still uses the literal `not-a-uuid`. |
| `089065d94` webhook body-hash binding | PASS and strengthening. The oversized-webhook readback is bound to `raw_body_sha256` of the exact submitted body rather than relying on latest-row ordering. This improves evidence attribution under parallelism. |
| `65c328b1b` legal report fixtures org-scoping | PASS. Export tests now use a private organization populated through the canonical legal-workflow foundation. The inventory count, dependency count, blocked-state, not-applicable-state, audit-boundary, CSV-injection, XLSX, and PDF assertions remain intact. Using the canonical foundation to arrange state does not mask export omission because exact/non-vacuous export expectations remain. |
| `410e69230` immutable legal artifact privatization | PASS. The immutability and append-only negative probes still execute against an `immutable=true` legal version and approval row. Moving them onto a private synthetic organization/template/version does not reduce table-level constraint coverage. |
| `1fa85ce00` legal corpus seed-org scoping | PASS. Corpus assertions retain exact counts and hash/format validity checks within the canonical seed organization. The scoping prevents deliberate synthetic cross-organization fixtures from polluting a corpus invariant; it does not lower the expected canonical counts. |

## 4. Negative-probe and adversarial-coverage analysis

I found no patch-induced weakening of a negative probe. Several probes are strengthened or made non-vacuous:

1. `evidence-approval-primitives` previously executed the cross-contractor lineage-mismatch probe only if a second seeded contractor happened to exist. The patch constructs a second private contractor unconditionally and always executes the rejection probe.
2. `contractor-signing-isolation` and `signature-rls` now construct guaranteed non-owning contractor controls instead of depending on incidental seeded rows.
3. `lifecycle.test` previously contained `if (!schedule) return`, allowing the title-transfer control test to pass vacuously if arrangement state was absent. The patch constructs the schedule unconditionally, so the negative non-synthetic title-transfer probe always runs.
4. The validation-guard adversarial input matrices are unchanged: crafted numeric forms, malformed UUIDs, zero UUIDs, cross-contractor/cross-tenant/wrong-user/wrong-name/noncontractor cases, permission-denied expectations, and RLS expectations remain present.
5. Moving fixture setup from pseudo-tests named `fixture setup` into `beforeAll` does not weaken verification: arrangement failure still fails the suite, while the arrangement step no longer masquerades as a behavioral test count.

A token-level comparison over the changed test files supports the manual review: `rejects.toThrow` count is unchanged at 121, `withDbContext` unchanged at 51, contractor actor contexts unchanged at 22, malformed UUID probes unchanged at 19, zero-UUID probes unchanged at 18, and the named cross-contractor/cross-tenant/wrong-user/wrong-name/noncontractor probe text remains present. The small reduction in raw `expect(` count is accounted for by removed arrangement-existence assertions that are now impossible-to-miss inserts or constructor results, not by removed behavioral assertions.

## 5. Gate-C and migration-fixture-lane security review

`scan-064` and `scan-066` are removed because their exact former `select id from users ...` arrangement reads no longer exist. That is correct stale-registration hygiene, not scanner weakening.

`scan-374` registers the new exact users insert in `tests/unit/helpers.ts`:

- pinned line: 44;
- operation: insert;
- target table: `users`;
- reproduced normalized SQL sha256: `25f316074b9959089f0b654f199941d6fcca721873430535b094e41c943c12b4`, exactly matching the registry;
- locally generated Gate-C row attribution shows `effectiveWrapper: migrationFixtureDb` and `wrapperProof: physical`;
- all current reachable callers are migration-fixture arrangement contexts (`document-upload`, `evidence-approval-primitives`, and `firstContractor`).

Security assessment of `scan-374`: acceptable for these exact bytes. The insert creates only synthetic `example.invalid` fixture identities with generated collision-proof names. It sets no password hash, session token, MFA secret, recovery material, or production credential. Although `mfa_required` is explicitly false, these rows are arrangement identities only and are not used to authenticate or bypass an MFA challenge; no authentication behavior is exercised through them. The migration fixture lane is non-production-only, verifies exact database/role identity, and is distinct from runtime roles.

The Gate-C parameter-matrix edits are mechanical line/body re-pins for arrangement helpers. The approved permission and role literals are not expanded. No new runtime exact-target access is approved.

## 6. Fixture-arrangement realism and residuals

The fixture constructors are synthetic but security-adequate for the tested controls:

- contractor rows are marked `synthetic=true` and default to active only where the prior tests already required active contractor arrangement;
- escrow fixture creation defaults to `maintenance_reserve`; no callsite passes `security_escrow`, consistent with the canon prohibition on new security-escrow arrangement;
- equipment VINs/unit numbers, user emails, document keys, governance controls, tax filings, and contract identifiers are collision-proof and non-production;
- document objects use fixture storage keys and placeholder hashes only as arrangement inputs.

`createMinimalContractFixture` intentionally writes a minimal persistence/workflow arrangement rather than a full generation-valid transaction input. I reviewed its current uses: legal reports, legal workflow persistence, lifecycle transition/idempotency, and title-transfer controls. In those suites the contract row is arrangement scaffolding for workflow/lifecycle controls, not evidence that contract generation validation succeeded. This is acceptable for the exact current uses. Any future use of this helper to bypass generation validation or to arrange generation-validation evidence would require fresh security review; that is a scope boundary of this exact-bytes PASS, not an open condition.

The disclosed bounded residuals in Pluto's evidence (shared seed organization/program/legal-entity roots, intentional template-lock footprint, performance seed corpus, and remaining immutable references) are not hidden and do not reduce adversarial coverage in the patched tests.

## 7. Independent machine verification performed

In a clean scratch worktree detached at the exact reviewed head, after `npm ci --no-audit --no-fund` completed successfully:

| verification | result |
|---|---|
| exact head/tree re-read | `1fa85ce00ca51816ed984c264ae1ef84a16adabf` / `f569607ec2f859749afd6a8a769ffc27ae97674f` |
| `npm run typecheck` | PASS, exit 0 |
| `npm run lint -- --quiet` | PASS, exit 0 |
| `npm run validate:migration-list` | PASS, 244 migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| `npm run scan:evidence-dependencies` | PASS, exit 0 |
| `npm run scan:uat-harness` | PASS, 19/19 checks clean |
| `npm run scan:gate-c` | PASS, exit 0; generated evaluation had `violations: []`, zero unresolved SQL violations, zero unclassified exact-target access, zero unregistered runtime or migration-fixture access, zero physically unproven target rows, zero stale/unmatched exemptions; inventory 295 exact target rows, 207 migration-fixture callbacks, 3438 query calls, 54 unresolved queries |

I also attempted `npm run build`. Compilation and TypeScript completed, but prerendering failed because the local scratch environment did not define `DATABASE_URL` and `AUTH_SECRET`. That is an environment-configuration limitation of this reviewer host, not evidence of a patch defect; I do not count build as either independently reproduced or failed on the merits. I did not rerun the database-backed full suite locally because no configured test database was available in this lane. Pluto's exact-byte full-suite matrix was therefore reviewed as evidence, while my independent execution focused on static/type/Gate-C verification feasible here.

## 8. Final security verdict

**PASS.**

The isolation repair does not alter security-relevant runtime behavior, does not weaken negative probes, and does not reduce adversarial fixture coverage. In multiple places it makes negative controls deterministic and less vacuous. The Gate-C users-insert registration is narrow, physically migration-fixture-bound, synthetic-only, and appropriate for the exact reviewed bytes. No scope creep beyond test isolation plus directly necessary scanner registration/pinning was found.

This PASS binds only to head `1fa85ce00ca51816ed984c264ae1ef84a16adabf` / tree `f569607ec2f859749afd6a8a769ffc27ae97674f`. Any substantive byte change, rebase, fixture-helper expansion, or use of the fixture machinery as runtime/security evidence invalidates this verdict and requires renewed review. It is not a self-landing authorization and does not replace the separate exact-byte/landing adjudication.

— security-reviewer, 2026-12-23T19:27Z
