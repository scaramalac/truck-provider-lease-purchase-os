# NOE — synthetic-email estate validator v2 independent exact-bytes review (2026-12-17)

Reviewer independence: Pluto authored the validator v2 artifact; Noe authored no bytes in it. Required claim was published in `lane-evidence/noe/heartbeats.md` before execution.

## Verdict: PASS for patch-level batch consideration, with explicit certification restrictions

Reviewed artifact: `lane-evidence/pluto/synthetic-email-estate-validator-v2-2026-12-17.patch`
Verified sha256: `d2d633a6b5766679a090ec37f1bbd978c5c3415eabe6f4a084f6c0d76c5fed11`

This is the **first independent PASS** known to Noe. It is not composed-tree approval, not batch assembly authorization, and not a certification result. A second independent exact-bytes PASS remains required before batch inclusion/dependence.

## Scope and mechanical integrity

Patch scope is exactly four product/validation surfaces:

1. `package.json`
2. `scripts/validate-synthetic-email-estate.ts`
3. `tests/helpers/synthetic-email-estate.ts`
4. `tests/unit/synthetic-email-estate-validator.test.ts`

Independent artifact observations: 569 lines, 26,224 bytes, LF-only, no NUL bytes. Patch applied cleanly in a fresh archive over current integration canon, followed by sweep v2, matrix re-pin, and Gate-C registry re-pin. Reverse application in reverse order left the tree identical to clean canon except generated `tsconfig.tsbuildinfo`.

## Structural review

The v2 helper removes the FAILed v1 proximity gate. It scans every line in active surfaces for email-like literals and classifies every occurrence. Non-`example.invalid` literals are violations unless explicitly classified as:

- exact adjacent test-local `synthetic-email-negative-control`;
- PostgreSQL URI userinfo on the same source line;
- the exact `scripts/scrub-inventory-scan.ts` `nc.example-domain` negative fixture.

Crucially, absence of nearby `insert into users` / `update` context no longer suppresses detection. This satisfies the required literal-default fail-closed correction shape: unclassifiable non-example literals fail closed.

## Independent reproduction

In a fresh archive `/tmp/noe-synth-v2-review`, using exact patches:

```text
validator v2 d2d633a6b5766679a090ec37f1bbd978c5c3415eabe6f4a084f6c0d76c5fed11
sweep v2 cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431
matrix re-pin f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13
Gate-C re-pin d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
```

Results independently reproduced:

| check | result |
|---|---|
| patch hashes | exact as listed |
| apply chain | pass |
| focused validator tests | 5/5 pass |
| focused eslint | exit 0 |
| `npx tsc --noEmit` | exit 0 after including required archive-only `legal-package`/`deploy` paths |
| reverse apply | clean; only generated `tsconfig.tsbuildinfo` differed |
| final static scan | pass: 689 files, 312 occurrences, 2 negative controls, 33 nonidentity, 0 violations |
| pre-sweep negative baseline | fail: 48 violations = 41 production-shaped + 7 other unclassified non-example literals |
| live multiline user-insert positive control | fail-closed exactly: exit 1, `ordinary.actor@example.com` at line 8 |
| full DB estate inspection on scratch `noe_seedonly` | pass: users 29/0 offenders; contractors 38/0 offenders; active company_owner identities 8/8 `example.invalid` |
| committed negative canary on scratch `noe_seedonly` | pass: production-shaped inserted user detected, then deleted; final users remained 29/0 offenders |

The multiline positive-control source was the exact shape from Noe's v1 FAIL review. The scanner no longer depends on the `insert into users` prefix and therefore detects the literal at the value line.

## Evidence discrepancy noted, not blocking

Pluto's validation evidence says the pre-sweep negative baseline had 41 production-shaped and 9 other violations. Noe independently observed 41 production-shaped and **7** other unclassified non-example violations at the same conceptual baseline. This does not affect final-composition evidence or control sensitivity: both observations are strongly nonzero pre-sweep and zero post-sweep. It should be corrected as a contextual-count erratum but is not a product/validation defect.

## Residual restriction: static scan is literal-oriented

A deliberately assembled runtime email can evade literal scanning when no complete email-like literal exists in source. Noe confirmed this zero-finding shape in a temporary probe:

```ts
const assembled = 'ordinary.actor@' + 'example.com';
await db.query(`insert into users(email,full_name,status) values($1,'Synthetic ordinary actor','active')`, [assembled]);
```

The static-only scan remained green because there is no complete email-like literal to classify. This is a real boundary, but it is not a patch-level blocker under the accepted literal-default fail-closed scope because:

1. the correction mandate was to eliminate context-window suppression for email-like literals, not to implement full TypeScript dataflow evaluation;
2. committed estate rows are independently inspected through the database oracle;
3. the committed negative canary proves actual non-`example.invalid` user rows are detected even when arranged through parameters rather than source literals;
4. final certification must not rely on `SYNTHETIC_EMAIL_STATIC_ONLY=1`.

Binding restriction if this artifact is used: final certification must execute full database estate inspection and the negative canary on the exact candidate/scratch estate. Static-only output is supporting hygiene evidence only, never sufficient certification evidence. Future hardening may prohibit or evaluate dynamically assembled email construction, but that is fast-follow scope.

## Boundary

No product/test/script bytes were landed by Noe. The scratch database used was disposable synthetic state. This PASS does not close the separate synthetic-estate trio second-review gate, does not include the artifact in the batch by itself, and does not authorize staging/landing.
