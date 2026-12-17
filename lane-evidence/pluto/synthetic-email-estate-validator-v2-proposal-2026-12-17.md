# PLUTO — synthetic-email estate validator structural correction proposal (2026-12-17)

Status: evidence-only batch candidate. No product/test/script bytes are landed by this proposal. It supersedes QA validator patch sha256 `7a9a3be5cbefd4749824d771c0a2b9b705d90b0ddfc53ab88587d3558722080d` by correcting the class-wide fail-closed defect independently demonstrated in Noe's review `lane-evidence/noe/synthetic-email-estate-validator-independent-review-2026-12-17.md`.

## Exact artifact

```text
patch: lane-evidence/pluto/synthetic-email-estate-validator-v2-2026-12-17.patch
sha256: d2d633a6b5766679a090ec37f1bbd978c5c3415eabe6f4a084f6c0d76c5fed11
size: 569 lines, 26,224 bytes, LF-only, no NUL bytes
scope:
  package.json validate:synthetic-email-estate script
  scripts/validate-synthetic-email-estate.ts
  tests/helpers/synthetic-email-estate.ts
  tests/unit/synthetic-email-estate-validator.test.ts
```

## Structural correction

The validator no longer uses `insert into users` proximity or any fixed line-distance SQL context as the detection gate. It scans every email-like literal in active surfaces `app/`, `lib/`, `db/`, `scripts/`, and `tests/` and classifies each occurrence as exactly one of:

1. `synthetic-identity` — exact `example.invalid` domain, allowed;
2. `negative-control` — non-example literal in `tests/` with `synthetic-email-negative-control` on the same or immediately preceding line;
3. `postgresql-uri-userinfo` — occurrence structurally inside PostgreSQL URI userinfo on the same source line;
4. `scrub-negative-fixture` — the exact `scripts/scrub-inventory-scan.ts` `nc.example-domain` negative scanner fixture identity;
5. `unclassified` — everything else.

Every non-`example.invalid` occurrence in `unclassified` is a violation. Absence of nearby `insert`/`update` context never suppresses detection. This is the accepted literal-default fail-closed construction: unclassifiable non-example literals fail even if they are not provably user/contractor identities.

The two deliberate auth-control-plane probes remain valid only because their exact test-local annotations are immediately adjacent. They are transaction-local isolation probes, not estate fixture identities.

## Positive controls

The focused suite includes Noe's multiline ordinary-user insertion probe. I also executed the exact probe as a live CLI positive control in the patched composition:

```ts
await db.query(
  `insert into users(
     email,
     full_name,
     status,
     mfa_required
   ) values(
     'ordinary.actor@example.com',
     'Synthetic ordinary actor',
     'active',
     false
   )`,
  []
);
```

Result: validator exited 1 and reported exactly `ordinary.actor@example.com` at line 8 as `non-example-literal` / `unclassified`.

Self-scan hygiene: positive-control fixture literals are dynamically assembled in the validator's own tests so the control file does not authorize or suppress itself.

## Composition scan result

Exact verification archive contained this validator patch plus:

```text
synthetic sweep v2 cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431
matrix re-pin f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13
Gate-C registry re-pin d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
```

Static-only validator result:

```text
status: pass
scannedFiles: 689
occurrenceCount: 312
negativeControlCount: 2
nonIdentityCount: 33
violationCount: 0
productionViolationCount: 0
identityViolationCount: 0
```

Classification distribution: 277 `synthetic-identity`, 32 `postgresql-uri-userinfo`, 1 `scrub-negative-fixture`, 2 `negative-control`, 0 unclassified non-example occurrences.

## Validation evidence summary

Detailed evidence is in `lane-evidence/pluto/synthetic-email-estate-validator-v2-validation-2026-12-17.md`.

```text
exact patch sha256 verified: pass
git apply --check against clean canon: pass
exact patch apply: pass
focused validator tests: 5/5 pass
static-only sweep composition scan: pass, 689 files / 312 occurrences / 2 negative controls / 0 violations
live Noe multiline probe positive control: fail-closed, exit 1, exact detection
focused eslint: exit 0
npx tsc --noEmit: exit 0
reverse-apply cleanliness: pass, tree clean
```

## Boundaries

1. Batch candidate only; hard freeze and dual independent PASS still apply.
2. Database estate inspection and negative canary machinery are preserved from QA's base artifact but were not executed here because no authorized scratch database was available.
3. Static validation is not portal/legal-signing/lifecycle/runtime-harness regression evidence.
4. This patch does not revalidate sweep v2 by itself; final composed-byte review must rerun static scan, matrix, Gate-C, scanner allowances, and exact-SHA heavy validation.
5. PostgreSQL URI userinfo is treated as non-identity connection metadata, not user/contractor estate identity. Any non-URI unclassified non-example literal fails closed.
