# PLUTO — synthetic-estate three-artifact exact-unit independent review (2026-12-17)

**Verdict: PASS for patch-level batch inclusion as a synthetic-estate unit, with an explicit hard composition dependency on the hash-only Gate-C matching repair already in the batch.** The three exact artifacts together close the production-shaped/synthetic-test estate, preserve the two deliberate auth-isolation probes with exact local justification, re-pin the arrangement matrix exactly, and re-pin the nine affected Gate-C SQL hashes exactly. In the authoritative 13-patch scratch composition they produce matrix green and Gate-C zero. They are **not standalone Gate-C-complete without the hash-only matching patch**, because the sweep's inserted explanatory comments shift downstream auth-control-plane lines. This is not composed-tree approval and not landing approval.

## Exact artifact identity

```text
synthetic sweep v2: lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch
sha256: cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431
matrix re-pin: lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch
sha256: f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13
Gate-C registry re-pin: lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch
sha256: d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
```

All three local artifact hashes matched exactly before application.

## Mechanical sweep review

The sweep touches 33 files with 48 insertions / 46 deletions. I normalized all production/synthetic email literals to a placeholder and compared removed vs added patch lines. Result:

```text
normalized non-email patch-line symmetric difference: 0
```

Therefore the sweep is exactly email literal rotation plus the two added `synthetic-email-negative-control` explanatory comments. I found no fixture-helper refactor, predicate change, role change, SQL shape change, control-flow change, or behavior rewrite hidden in the patch.

## Independent estate scan

On the exact three-patch unit and again on the 13-patch scratch chain, direct substring scans over active surfaces `app/`, `lib/`, `db/`, `scripts/`, and `tests/` found:

```text
truckprovider.com occurrences: 0
@synthetic.test occurrences: 0
synthetic.owner@example.invalid occurrences: 41
remaining @example.com lines: 3 total
```

The three remaining `@example.com` lines are exactly:

```text
scripts/scrub-inventory-scan.ts:684 — non-identity negative scanner fixture `a@example.com`
tests/unit/auth-control-plane-foundation.test.ts:541 — production-owner violation-injection probe
tests/unit/auth-control-plane-foundation.test.ts:558 — synthetic-name violation-injection probe
```

Database hostnames such as `db.example.com` are connection-string host fixtures, not user/contractor identity literals.

## Negative-control adjudication

I independently inspected `tests/unit/auth-control-plane-foundation.test.ts:528-568`. Both remaining auth `@example.com` identities are inside the transaction-scoped auth isolation probe that ends in rollback. Each has an adjacent exact `synthetic-email-negative-control` comment:

1. `production-owner-${unique}@example.com` verifies the production-shaped-domain positive/pass channel;
2. `synthetic-name-${unique}@example.com` verifies the independent synthetic-name rejection channel.

The first probe is functionally a positive/pass control rather than a negative control, so the marker name is imprecise. That nomenclature is not a blocking defect: the adjacent text accurately states the exact test-local purpose, the identities are transaction-local and rolled back, and they are not synthetic estate fixture identities. QA's validator was treated only as non-certifying telemetry; this conclusion does not rely on it.

## Matrix re-pin verification

The matrix companion changes only:

1. helper body sha256 `1db836d14d...` → `bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309`;
2. approved email domain `synthetic.test` → `example.invalid`;
3. rationale text naming the same domain.

No call-site pins, role literals, permissions, helper logic, SQL, or behavior change.

I independently invoked the matrix observer on exact patched bytes:

```text
found: true
observed bodySha256: bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309
observed emailDomains: [example.invalid]
call sites: 141,183,234,295,307,329,393,476,499 with null enclosing functions
```

This exactly matches the re-pinned matrix. Focused matrix control passed 26/26 on the exact three-patch unit and 81/81 matrix+rollup on the full scratch chain.

## Gate-C registry composition verification

I independently reproduced the Gate-C hashes in the prior isolated companion review; they match exact post-sweep normalized SQL for scan-032/033/051/052/068/116/182/263/298. In the full 13-patch scratch chain containing hash-only matching, the evaluator result is:

```text
violations: 0
stale_or_unmatched_exemption_count: 0
unclassified_exact_target_access_count: 0
post_behavior_evidence_in_migration_fixture_count: 0
```

The same direct evaluator run on the three patches applied **without the rest of the batch** produced 8 violations: scan-260/261/262 and gatec-011 became stale/unmatched and their live rows unregistered because the two inserted explanatory comments shift downstream lines in `auth-control-plane-foundation.test.ts`. This is not evidence of hidden SQL or estate semantic expansion. It is a hard composition dependency: the sweep requires the hash-only Gate-C matching repair (`hash-only-matching-ci-doctor-v1.patch`) when line positions move. Therefore the unit is valid for the atomic batch only with that artifact present; it must not be cherry-picked or landed alone.

## Validation summary

Exact three-patch unit:

```text
artifact hashes: exact
direct estate scan: pass
negative-control inspection: pass with nomenclature note
matrix observer/hash: exact
matrix control: 26/26 PASS
Gate-C evaluator alone: red only for expected line-shift dependency
npx tsc --noEmit: exit 0
```

Authoritative 13-patch scratch composition:

```text
direct estate scan: pass
Gate-C evaluator: 0 violations
matrix + rc-g24-uat-rollup: 81/81 PASS
```

Typecheck for the full scratch chain was independently green in the Gate-C companion review. No DB-backed fresh-seed/canary/portal/legal-signing/lifecycle/runtime-harness execution was performed here; those remain mandatory exact-SHA validation gates after authorized batch landing.

## Reversal and boundary

Both scratch compositions were reverse-applied cleanly and left clean. No product, validation, test, script, workflow, migration, fixture, registry, or evidence bytes were landed by Pluto.

Final requirements remain: final authoritative batch ordering, exact-tree review, scanner allowance/hash revalidation on final bytes, exact-SHA heavy validation including fresh migrated/seeded synthetic estate and negative canaries, and controlled pin-time review. Any later source/sweep/matrix/hash-only edit re-invalidates this unit review.
