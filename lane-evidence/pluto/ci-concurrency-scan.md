# CI concurrency invariant scan lane evidence

## Scope and authority

- Lane: Pluto scanner mechanization.
- Assignment source: Noe/Co-CTO routing after the Security review preserved in `lane-evidence/noe/security-relay-2026-12-16.md` at `1586a78`.
- Implementation commit: `de7c725` (`scan: pin ci push concurrency invariant`), rebased on integration tip `e38d776` at evidence time.
- Integration branch: `devin/phase11-ancillary-election-consent`.
- Files changed:
  - `scripts/ci-concurrency-scan.ts`
  - `tests/unit/ci-concurrency-scan.test.ts`
  - `package.json`
  - `.github/workflows/evidence-scan.yml`
  - `.github/workflows/ci.yml`

This is a machine pin for a load-bearing CI invariant. It does not change CI concurrency behavior, disable the evidence-only fast path, alter runtime code, deploy anything, merge anything, or claim production readiness.

## Security invariant being mechanized

The evidence-only heavy-gate fast path introduced upstream in `42fe9e0` is sound only while push validation runs are grouped per exact head SHA and are never cancelled in progress. That is what makes the newest completed heavy run a valid transitive attestation of the cumulative tree. If push grouping reverts to branch-level grouping or push cancellation is enabled, a code-affecting run can be cancelled and later evidence-only pushes can skip heavy validation, leaving no completed heavy attestation for the cumulative tree.

`scan:ci-concurrency` therefore fails closed unless `.github/workflows/ci.yml` keeps the exact conformant shape:

```yaml
concurrency:
  group: ci-${{ github.event.pull_request.head.ref || github.sha }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

`cancel-in-progress` may also be absent or literal `false`, because both disable cancellation for push. The scanner intentionally does not try to prove arbitrary GitHub-expression equivalence. Semantically similar but differently shaped expressions fail closed and require deliberate scanner review/update.

## Implemented behavior

The scanner:

1. Extracts the top-level `concurrency` block from `.github/workflows/ci.yml` using line-oriented YAML-shape parsing.
2. Requires the exact current per-SHA group expression.
3. Requires cancellation to be absent, literal `false`, or the exact pull-request-only expression.
4. Fails closed when the concurrency block or `group` is missing.
5. Reports machine-readable reasons: `missing-concurrency`, `non-per-sha-group`, or `unsafe-push-cancel-in-progress`.
6. Runs in both the lightweight evidence-scan workflow and the heavy CI validate job, so workflow/config changes cannot bypass the pin by taking the docs-only path.

## Positive controls and non-vacuity

The scanner runs synthetic positive controls before scanning the repository; if controls fail, it exits nonzero before any repository result can be reported.

Embedded controls prove:

- the current per-SHA/pull-request-only-cancel shape passes;
- absent `cancel-in-progress` passes because push cancellation defaults false;
- branch-level `github.ref` grouping fails;
- literal `cancel-in-progress: true` fails;
- an always-true cancellation expression fails;
- a missing concurrency block fails closed.

The unit suite additionally covers each machine-readable failure reason and verifies the relative-path CLI entry gate using the repo-standard `pathToFileURL(path.resolve(argv1)).href` idiom.

Upstream commit `0263383` already added a unit-level invariant pin before this implementation started. This scanner is complementary rather than a replacement: it provides CI-enforced scanning in the lightweight gate plus synthetic non-vacuity controls. Both mechanisms can remain; duplication is deliberate defense-in-depth for a load-bearing invariant.

## Local validation

Validated on the final rebased implementation tree (`de7c725` content):

- `npm run scan:ci-concurrency` — passed: push concurrency remains per-SHA with push cancellation disabled.
- `npx vitest run tests/unit/evidence-artifact-size-scan.test.ts tests/unit/ci-concurrency-scan.test.ts tests/unit/ci-concurrency-invariant.test.ts tests/unit/nonproduction-fixture-db.test.ts` — 4/4 files passed, 32/32 tests passed.
- `npx tsc --noEmit --pretty false` — passed.
- `npm run scan:evidence-artifacts` — passed: 28 oversize evidence artifacts inspected, 1325 tracked files enumerated, zero findings.
- `npm run scan:secrets` — passed: 1325 tracked files inspected.
- `npm run scan:host-paths` — passed: 1325 tracked files inspected.
- `npm run lint` — passed.
- `npm run test` — 125/125 files passed, 1,114 tests passed, 13 todo, 0 failed.
- `npm run build` — passed.
- `npm run export:public` — passed; public allowlist remains empty.
- `npm run validate:legal` — passed with the repository's standing execution blockers: 49 documents, 185 decision rows.
- `npm run validate:phase12` — passed for 175 requirements.
- `npm audit` — 0 vulnerabilities.
- `git diff --check` — passed before commit.
- Database reset/migration/seed validation was rerun through migration `0237_controlled_export_rate_count_scoped.sql`.

## Boundaries and non-claims

- The scanner pins only the concurrency invariant; it does not re-adjudicate the evidence-only fast path itself.
- It does not prove arbitrary semantic equivalence of GitHub Actions expressions. Exact-shape enforcement is deliberate fail-closed behavior.
- It does not inspect or change runner capacity, billing, or queue policy.
- No production deployment, merge, activation, export, or shared mutable-state mutation was performed.
