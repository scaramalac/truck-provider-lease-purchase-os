# PLUTO — validator v3 complementary-axes independent reviewer runbook (2026-12-18)

Purpose: exact execution runbook for Security or any second independent reviewer covering validator v3's non-static axes. Pluto implemented v3 and therefore must not issue a complementary-axis verdict. This is a reviewer runbook only; it is not a review verdict, batch approval, staging authorization, landing authorization, or certification result.

Reference only, not a substitute for reproduction: Noe first full independent PASS is `lane-evidence/noe/synthetic-email-estate-validator-v3-independent-review-2026-12-17.md`. The second reviewer must independently reproduce evidence and machine outputs rather than trust Noe's transcript.

## 1. Exact artifacts and identities

Verify hashes before application:

```text
validator v3: lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch
sha256: 05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e

sweep v2: lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch
sha256: cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431

matrix re-pin: lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch
sha256: f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13

Gate-C registry re-pin: lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch
sha256: d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
```

Record in the review: exact base commit SHA, tree hash if available, clean status, reviewer scratch path, every artifact hash, application order, and any drift. Do not substitute validator v2 or mutate artifact bytes.

## 2. Fresh scratch application

Use a fresh archive/copy of the authoritative integration base, not a reused working tree. Suggested order for reproduction of current composed validation evidence:

```bash
sha256sum lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch \
  lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch \
  lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch \
  lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch

git apply --check lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch
git apply lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch
git apply lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch
git apply lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch
git apply lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch
```

If the batch runbook's final order differs, record and follow that authoritative order. Any apply failure is a FAIL/inconclusive result, not a minor caveat.

## 3. Static boundary and positive controls

Run static-only first only as a boundary check:

```bash
SYNTHETIC_EMAIL_STATIC_ONLY=1 npm run validate:synthetic-email-estate
```

Expected shape: exit 0 and JSON `status:"pass"` on the exact composed tree. For Noe's reference composition the static counts were 689 files / 313 occurrences / 2 negative controls / 34 nonidentity / 0 violations. Treat these as reference counts, not immutable truth: any count drift must be explained by exact input drift.

Prove non-vacuity with temporary reviewer-created fixtures containing at least:

1. query shape: `postgres://db.example.com/lpos?notify=admin@example.net`;
2. path shape: `postgres://db.example.com/admin@example.net`;
3. fragment shape if desired: `postgres://db.example.com/lpos#admin@example.net`;
4. Noe's multiline ordinary user-insertion evasion using `ordinary.actor@example.com`.

The validator must exit nonzero and report those occurrences as unclassified violations. Delete temporary fixtures before cleanliness checks. A static-only green result is never certification evidence because dynamically assembled emails can evade literal scanning.

## 4. Focused mechanical checks

Run and record exact commands, exits, and machine summaries:

```bash
npx vitest run tests/unit/synthetic-email-estate-validator.test.ts --maxWorkers=1
npx eslint scripts/validate-synthetic-email-estate.ts tests/helpers/synthetic-email-estate.ts tests/unit/synthetic-email-estate-validator.test.ts
npx tsc --noEmit
```

Reference expectation from Noe/Pluto: focused tests 5/5, eslint exit 0, typecheck exit 0. Any failure is a review failure unless exact input drift explains it and the scope is reclassified inconclusive.

## 5. Disposable scratch DB estate reproduction

Create a uniquely named empty disposable scratch database. Do not use production, preview, shared, or reviewer-important state. Record the database name and privileged role used. Run the exact composed-tree canonical setup:

```bash
npm run db:migrate
npm run db:seed
```

Independently verify `select current_database()` exactly matches the declared scratch database before any canary mutation.

Minimum independent estate queries, using migration-owner visibility because RLS can hide rows from lesser roles:

```sql
select email::text from users order by created_at,id;

select email::text from contractors order by created_at,id;

select distinct user_row.email::text
  from users user_row
  join user_roles role_row on role_row.user_id=user_row.id and role_row.revoked_at is null
 where role_row.role_code='company_owner'
   and user_row.status='active'
 order by user_row.email::text;
```

Required evaluation independent of row-count exactness:

- every user email present is exactly `@example.invalid`;
- every contractor email present is exactly `@example.invalid` (null contractor email is not an offender under the validator's current schema);
- at least one active company_owner identity exists;
- every active company_owner identity is `@example.invalid`;
- no `truckprovider.com`, `synthetic.test`, `example.com`, or other non-`example.invalid` offender appears.

Record actual totals and offenders. Noe's reference scratch result was users 29/0 offenders, contractors 38/0 offenders, active company_owner identities 8/8 `example.invalid`; do not require those exact counts unless the exact seed inputs are proven identical.

## 6. Full validator execution and committed negative canary

Run the full validator on the scratch estate without `SYNTHETIC_EMAIL_STATIC_ONLY`, with the negative probe explicitly enabled and scratch-name guard exact:

```bash
SYNTHETIC_EMAIL_SCRATCH_DATABASE='<your exact scratch database>' \
SYNTHETIC_EMAIL_NEGATIVE_PROBE=1 \
npm run validate:synthetic-email-estate
```

Expected machine-output shape for pass:

```json
{
  "status": "pass",
  "failures": [],
  "staticScan": {
    "violationCount": 0
  },
  "database": {
    "users": { "nonExampleCount": 0 },
    "contractors": { "nonExampleCount": 0 },
    "companyOwner": {
      "activeExampleInvalidCount": 1,
      "nonExampleCount": 0
    }
  },
  "negativeProbe": {
    "status": "pass"
  }
}
```

`activeExampleInvalidCount` should normally be greater than 1; the essential predicate is at least 1 and equality with active subject count after offenders are zero. Capture full JSON, not just a summary.

For stronger independent sensitivity reproduction, additionally perform a manual committed canary inside the same scratch database only:

```sql
select current_database();
insert into users(email,full_name,password_hash,status,mfa_required)
values('synthetic.negative.<reviewer-unique>@truckprovider.com','Synthetic email negative probe',null,'invited',false)
returning id;
```

While that row is committed, run the full validator without the automatic negative probe. Expected result: nonzero exit and a failure containing `users contain non-example.invalid emails: 1` (or exact nonzero count if additional deliberate offenders exist, which they should not). Then delete exactly that row by returned id/email and confirm no residual canary:

```sql
delete from users
 where id='<returned id>'
   and email::text='synthetic.negative.<reviewer-unique>@truckprovider.com';

select count(*) from users
 where email::text like 'synthetic.negative.%@truckprovider.com';
```

Final count must be zero. Never execute canary insertion outside the exact disposable scratch database.

## 7. Reverse cleanliness

After capturing evidence, reverse the composition in reverse order, then validator v3 last (or exactly reverse the authoritative application order):

```bash
git apply -R lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch
git apply -R lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch
git apply -R lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch
git apply -R lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch
git status --porcelain
```

Expected: reverse applies cleanly and no patch-derived tracked or untracked file remains. Generated cache/build artifacts such as `tsconfig.tsbuildinfo` must be identified as generated and excluded explicitly if present; they are not acceptable as unexplained patch residue.

## 8. Required verdict-scope wording

A passing review must use narrow wording equivalent to:

```text
PASS for validator-v3 complementary non-static axes on the recorded exact scratch composition only. This is independent patch-level/scratch evidence, not composed-tree approval, not final exact-candidate certification, not batch assembly authorization, not staging/landing approval, and not proof against dynamically assembled emails outside the inspected database/static corpus. Final exact-tree/composed-tree review and authorized exact-candidate validation remain required.
```

A failure must identify the exact failing axis and artifact/hash/base. If setup cannot be reproduced exactly, verdict must be `inconclusive/non-evidence`, not PASS.

## 9. Independence requirements

The second reviewer must:

1. create its own fresh scratch tree and database;
2. independently verify artifact hashes and application;
3. independently execute estate SQL rather than copying Noe's output;
4. capture full machine JSON and canary cleanup evidence;
5. state reviewer independence and exact base/artifact identities;
6. avoid editing validator v3 or companions;
7. avoid using static-only output as certification evidence.
