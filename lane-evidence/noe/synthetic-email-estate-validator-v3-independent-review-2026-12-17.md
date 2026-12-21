# NOE — synthetic-email estate validator v3 independent exact-bytes review (2026-12-17)

Reviewer independence: Pluto authored validator v3; Noe authored no bytes in it. Required claim was published before execution in `lane-evidence/noe/heartbeats.md`.

## Verdict: PASS for patch-level batch consideration, with unchanged certification restrictions

Reviewed artifact: `lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch`
Verified sha256: `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e`

This is the **first independent PASS** known to Noe for v3. It is not composed-tree approval, not batch assembly authorization, and not a certification result. A second independent exact-bytes PASS and CTO batch-scope/repair adjudication remain required.

## Scope and mechanical integrity

Patch scope is exactly four product/validation surfaces:

1. `package.json`
2. `scripts/validate-synthetic-email-estate.ts`
3. `tests/helpers/synthetic-email-estate.ts`
4. `tests/unit/synthetic-email-estate-validator.test.ts`

Independent artifact observations: 582 lines, 27,263 bytes, LF-only, no NUL bytes. Exact patch hash matched. Applied cleanly in a fresh archive over current integration canon, followed by exact sweep v2, matrix re-pin, and Gate-C registry re-pin companions.

## Semantic review

Compared with v2, the helper semantic delta is narrow and correct:

```diff
-postgres(?:ql)?:\/\/[^\s'"`]*$
+postgres(?:ql)?:\/\/[^\s'"`/?#]*$
```

This restricts the exemption to authority/userinfo-shaped content before URI path/query/fragment delimiters. It preserves the v2 class-wide fail-closed posture: unclassifiable non-`example.invalid` literals remain violations and no insert/update proximity gate exists.

Noe specifically adjudicated Security's OBS-1 query/path divergence as closed. The remaining connection-string exemption is appropriate in scope: these strings are database connection metadata, not synthetic user/contractor estate identities. The absence of an additional `@` exclusion is not a blocking divergence because URI authority termination is controlled by `/`, `?`, and `#`; a raw `@` inside authority does not move the occurrence into path/query/fragment. Static scanning remains literal-oriented as documented in the v2 review.

## Independent reproduction

Fresh archive: `/tmp/noe-synth-v3-review`, copied from clean canon and patched exactly with:

```text
validator v3 05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e
sweep v2 cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431
matrix re-pin f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13
Gate-C re-pin d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
```

| check | independent result |
|---|---|
| patch hash | exact |
| apply chain | pass |
| final static scan | pass: 689 files / 313 occurrences / 2 negative controls / 34 nonidentity / 0 violations |
| focused validator tests | 5/5 pass |
| focused eslint | exit 0 |
| `npx tsc --noEmit` | exit 0 |
| reverse apply | clean; only generated `tsconfig.tsbuildinfo` differed |
| full DB estate inspection on scratch `noe_seedonly` | pass: users 29/0 offenders; contractors 38/0 offenders; active company_owner identities 8/8 `example.invalid` |
| committed negative canary on scratch `noe_seedonly` | pass: production-shaped inserted user detected and deleted; final users remained 29/0 offenders |

## Independent adversarial controls

Noe added a temporary fixture containing query, path, fragment, and the original multiline user-insertion evasion. Validator exited 1 with exactly four unclassified violations:

```text
line 1 admin@example.net — URI query shape
line 2 path@example.net — URI path shape
line 3 admin@example.net — URI fragment shape
line 11 ordinary.actor@example.com — multiline insert evasion
```

A separate temporary fixture containing legitimate `postgres://runtime@db.example.com/app` and `postgresql://runtime:secret@db.example.com/app` shapes remained green and increased only nonidentity/occurrence counts, proving the exemption is not broken for actual connection metadata.

## Required restrictions, unchanged

Static-only scanning is not certification evidence. It is literal-oriented and cannot catch dynamically assembled emails. Final certification use must execute full database estate inspection plus the committed negative canary on the exact candidate/scratch estate. This PASS does not certify the synthetic-estate trio, does not include v3 in the batch by itself, and does not authorize staging/landing.
