# PLUTO — synthetic-email estate validator v3 proposal (2026-12-17)

Evidence-only batch-candidate material. No product/test/script bytes are landed by this proposal; the patch remains queued behind freeze, CTO batch-scope adjudication, and required independent review.

## Artifact identity

```text
patch: lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch
sha256: 05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e
base: exact validator-v2 batch-candidate shape, with only the URI-userinfo structural correction and focused controls changed semantically
patch files: package.json; scripts/validate-synthetic-email-estate.ts; tests/helpers/synthetic-email-estate.ts; tests/unit/synthetic-email-estate-validator.test.ts
```

## Semantic rationale

Security's validator-v2 OBS-1 is correct: the v2 PostgreSQL URI exemption matched any tail after `postgres://`, including path/query fragments. v3 narrows the exemption so a non-`example.invalid` email-like occurrence is classified as `postgresql-uri-userinfo` only when every character between the PostgreSQL scheme and the occurrence is authority/userinfo-shaped and contains no `/`, `?`, `#`, whitespace, quote, or backtick. Therefore:

- `postgresql://runtime:secret@db.example.com/app` remains exempt as connection metadata;
- `postgres://runtime@db.example.com/app` remains exempt as connection metadata;
- `postgres://db.example.com/lpos?notify=admin@example.net` is unclassified and a violation because the occurrence follows path/query delimiter bytes;
- `postgres://db.example.com/path@example.net` is unclassified and a violation because the occurrence is in the path;
- unclassifiable non-`example.invalid` email-like literals remain fail-closed violations.

This is a narrow structural repair, not a general SQL/URI parser expansion and not a weakening of the class-wide literal default.

## Acceptance boundary carried forward from v2

1. Static identity detection remains fail closed class-wide; absence of nearby insert/update context does not suppress detection.
2. No fixed line-distance `insert into users` context is used as the detection gate.
3. Auth-control-plane probes remain negative controls only with exact test-local annotation.
4. Noe's multiline `insert into users` `ordinary.actor@example.com` probe remains a required positive control.
5. Static scan of exact sweep-v2 + matrix re-pin + Gate-C registry re-pin composition passes with zero violations and nonzero scanned-file/occurrence/negative-control counts.
6. Focused tests, typecheck, lint, exact-patch apply check, and reverse-apply cleanliness evidence are included in the companion validation file.

## Explicit non-claims

Static scanning remains literal-oriented and non-certifying for dynamically assembled emails. Database estate inspection and committed negative-canary evidence remain mandatory exact-candidate certification gates. This artifact does not supersede CTO adjudication of repair-vs-pin-restriction and does not authorize landing.
