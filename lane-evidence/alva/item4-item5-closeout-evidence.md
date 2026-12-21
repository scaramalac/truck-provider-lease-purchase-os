# ALVA — queue items 4/5 closeout evidence: Phase-12 RC harness and org-scoped invitations

**Status:** implementation integrated; initial exact-tip CI run red and not misrepresented; final authoritative heavy CI validation is green at a descendant integration tip containing both implementations.

## Implemented scope

Queue item 4 hardened the Phase-12 release-candidate validation/evidence harness rather than merely adding documentation. Integrated Alva-owned commits in the final push series include:

- `0728e16 Harden Phase-12 RC validation evidence wiring` — corrected retracted manual-rerun classification, exact-push CI concurrency grouping, Windows host-scan entrypoint vacuity, request-server outcome wiring, CUT evidence sanitizing-runner wiring, and integration-contract evidence wiring.
- `f381169 Avoid host-path literal in CUT evidence test` — removed the host-path scanner false positive without weakening the scanner control.
- `cb15257 Install browser before frontend performance evidence` — made CI evidence collection ordering match the browser dependency.
- `26d51e7 Wire Phase-12 runtime and scan validation evidence` and `12efe17 Repin runtime scratch scanner controls` — connected runtime/scanner evidence to the CI gate with scanner pins kept truthful.
- `6028103 Fix migration directory option typing` — closed a harness defect exposed by controlled scratch execution.
- `c393d9a Fix migration 0027 fresh-provisioning failure: restrict pg_proc scan to plain functions` and `e6a8fc7 Fix search-path pinning across owned aggregates` — remediated the fresh-database provisioning defect found by the harness instead of suppressing it.
- `33208c4 Harden Phase-12 CI gate evidence evaluation` — the final RT-CIG remediation: fail-closed evaluator behavior for malformed/missing/ambiguous evidence, machine-pinned gate tuple semantics, and regression coverage.

Queue item 5 implemented org-scoped pending-invitation uniqueness fresh on the current tip, as adjudicated — not by rebasing the stale PR:

- `410f365 Scope pending invitations by organization`
- `530b576 Reanchor auth evidence pins after invitation scoping`
- `548756c Renumber org invitation migration after export control`

The final migration is `0238_org_scoped_pending_invitations.sql`. It scopes the pending-invitation uniqueness invariant to `(organization_id, lower(email))`, so a pending invitation in one organization does not block an invitation for the same email in a different organization, while a duplicate unresolved invitation in the same organization is rejected.

## Failing-before / positive-control evidence

The org-scoped uniqueness control was written before implementation. The post-implementation direct-database proof showed the intended invariant:

```text
cross_org_insert=allowed
same_org_duplicate=rejected code=23505 constraint=auth_invitations_one_unresolved_per_org_email_idx
EXIT:0
```

Migration application proof:

```text
applying 0237_org_scoped_pending_invitations.sql   # pre-renumber local proof; final integrated filename is 0238
runtime privileges aligned for 4 actor roles
migrations complete
EXIT:0
```

Governed-path Vitest proof was initially obstructed by Windows worker startup saturation, then the focused invitation test did pass after the implementation:

```text
Test Files  1 passed (1)
Tests  1 passed | 16 skipped (17)
Duration 247.10s
EXIT:0
```

The skipped count is the result of running the single targeted test in `auth-security.test.ts`; it is not being represented as a whole-file pass.

For the Phase-12 CI-gate evaluator remediation, the final focused regression file passed:

```text
Test Files  1 passed (1)
Tests  20 passed (20)
EXIT:0
```

Static validation for that remediation included:

```text
npm run typecheck: EXIT:0
eslint remediation files: EXIT:0
npm run scan:secrets: secret scan passed: 1314 tracked files inspected; EXIT:0
```

## Runtime-scratch defect found and fixed

Local runtime-conformance scratch execution exposed a real fresh-provisioning defect in migration `0027`: PostgreSQL rejected `alter function public.min(citext)` because `public.min` is an aggregate:

```text
error: "public.min" is an aggregate function
SQL statement "alter function public.min(citext) set search_path = public"
EXIT:1
```

That failure was not hidden or bypassed. The migration/search-path remediation was implemented (`c393d9a`, then generalized in `e6a8fc7`) and the scratch harness was rerun. The local long-running scratch attempt was later terminated under host saturation after more than an hour, so this lane does **not** claim a completed local runtime-scratch pass. The authoritative completed runtime-scratch evidence is CI, below.

## Authoritative CI closeout

The exact pushed item-4/item-5 tip `33208c4` produced CI run `49746628625`. That run was **not green** and is accurately reported as red:

- run `49746628625`, SHA `33208c4`, conclusion `failure`;
- `changes` job: success, 5/5 steps;
- `validate` job: failure, 51 steps total — 27 success, 2 failure, 22 skipped after first failure;
- failed steps:
  - step 22, `Prove runtime conformance in isolated positive/negative scratch databases`;
  - step 46, `Run Phase 12 release-candidate audit`.

Those failures were integration-surface defects in the then-current combined tree, not evidence that the invitation invariant was wrong. Subsequent cross-lane runtime/conformance/RBAC/harness fixes landed, including the final RC harness completion in `bafd6eb`.

The final authoritative heavy validation evidence is CI run `49778295043` at integrated descendant `bafd6eb`:

- `410f365`, `530b576`, `548756c`, and `33208c4` are all ancestors of `bafd6eb` (`git merge-base --is-ancestor` exit 0 for each);
- run `49778295043`, SHA `bafd6eb`, conclusion `success`;
- `changes` job: success, 5/5 steps;
- `validate` job actually ran: 51 steps total — 50 success, 1 skipped, 0 failure;
- the only skip was step 38, `Upload Playwright failure diagnostics`, which is the expected conditional artifact-upload skip because the e2e suite did not fail;
- validate duration: `2026-12-16T10:45:43Z` through `2026-12-16T11:01:40Z`.

Raw API job/step census artifacts were captured locally at `.tmp-validation/ci-run-49746628625-jobs.json` and `.tmp-validation/ci-run-49778295043-jobs.json` before evidence writing.

## Honest residual caveat

The initial exact-tip run was red. The green evidence is therefore descendant integrated-tree evidence, not a claim that run `49746628625` passed. This distinction is intentional: it preserves the CI-truth audit trail while proving that the integrated state containing the item-4/item-5 implementation subsequently passed the complete heavy validation battery.
