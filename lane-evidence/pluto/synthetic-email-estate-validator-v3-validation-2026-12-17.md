# PLUTO — synthetic-email estate validator v3 validation evidence (2026-12-17)

## Artifact identity

```text
patch sha256: 05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e
patch lines: 582
LF-only: yes; CRLF count 0; NUL count 0
```

Input companion hashes verified exactly:

```text
sweep v2: cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431
matrix re-pin: f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13
Gate-C registry re-pin: d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
```

## Exact-archive verification procedure

1. Used clean detached archive at `f62e5d61bd0cbc0e7b9b8d91d4fd95925f3bccef`.
2. `git apply --check` passed for the exact v3 patch.
3. Applied v3, then exact sweep-v2, matrix re-pin, and Gate-C registry re-pin companions.
4. Ran focused validator tests, static validator scan, live positive-control probe, focused eslint, and typecheck.
5. Reverse-applied companions and validator v3 in reverse order; final scratch tree was clean.

## Results

```text
git apply --check: pass
validator v3 patch apply: pass
sweep/matrix/Gate-C companion apply: pass
focused validator tests: exit 0, 5/5 pass
focused eslint: exit 0
npx tsc --noEmit: exit 0
reverse apply: pass
post-reverse git status: clean (0 entries)
```

Static scan on exact sweep composition plus v3:

```json
{
  "status": "pass",
  "scannedFiles": 689,
  "occurrenceCount": 313,
  "negativeControlCount": 2,
  "nonIdentityCount": 34,
  "violationCount": 0,
  "productionViolationCount": 0,
  "identityViolationCount": 0
}
```

The occurrence/nonidentity counts are one higher than v2 because the v3 focused fixture adds a second legitimate PostgreSQL userinfo shape (`postgres://runtime@db.example.com/app`) to prove both password-bearing and passwordless authority forms remain exempt.

## Focused control coverage

The 5/5 focused tests preserve v2 controls and add the URI structural controls:

- two legitimate PostgreSQL URI userinfo shapes classify `postgresql-uri-userinfo` and do not violate;
- query-shape `postgres://db.example.com/lpos?notify=<email>` classifies `unclassified` and violates;
- path-shape `postgres://db.example.com/<email>` classifies `unclassified` and violates;
- Noe's multiline `insert into users` positive control violates fail-closed;
- exact-adjacent negative controls remain nonzero and exactly classified;
- the exact scrub negative fixture remains narrowly classified;
- unannotated production-shaped and non-example identity literals remain violations.

## Live positive control

A temporary `tests/unit/__pluto-synth-v3-positive.fixture.ts` containing one query evasion, one path evasion, and Noe's multiline insertion probe made the validator exit `1` with exactly three violations:

```text
line 1 admin@example.net — classification unclassified, detection non-example-literal
line 2 path@example.net — classification unclassified, detection non-example-literal
line 10 ordinary.actor@example.com — classification unclassified, detection non-example-literal
```

The temporary probe was deleted before reverse-cleanliness verification.

## Not executed

No database estate inspection or committed negative canary was executed in this lane. Those remain mandatory exact-candidate certification gates. No portal/legal-signing/lifecycle/runtime-harness execution is claimed.
