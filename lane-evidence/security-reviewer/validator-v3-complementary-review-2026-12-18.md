# Security-Reviewer — validator-v3 complementary-axes independent review (2026-12-18)

**PASS for validator-v3 complementary non-static axes on the recorded exact scratch composition only. This is independent patch-level/scratch evidence, not composed-tree approval, not final exact-candidate certification, not batch assembly authorization, not staging/landing approval, and not proof against dynamically assembled emails outside the inspected database/static corpus. Final exact-tree/composed-tree review and authorized exact-candidate validation remain required.**

Executed per `lane-evidence/noe/security-validator-v3-complementary-directive-2026-12-18.md` and `lane-evidence/pluto/validator-v3-complementary-axes-reviewer-runbook-2026-12-18.md`. Claim published pre-execution in `validator-v3-complementary-claim-2026-12-18.md`.

## Independence statement

Security is a non-author of validator v3 (Pluto authored) and of the trio (Noe authored). Prior v3 involvement was the narrow OBS-1 closure verification only; this review is a full independent reproduction on a fresh scratch tree (`/home/ubuntu/gatec-review/v3comp-scratch`, git clone of the integration base, no reuse of contaminated scratches) and a fresh uniquely-named scratch database (`sec_v3_review`, docker postgres:16, migration owner postgres superuser, runtime roles plain/nosuperuser/canonical-named). No artifact bytes edited; v1/v2 not substituted.

## Exact identities

- base commit: `e34045feefbf5f52fd10df6d69db14a05b375756` (integration tip, tree `ea917d7aa54cfbce12f039bed986dfaa66d65af1`), clean at application
- validator v3 sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` — verified exact
- sweep v2 sha256 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431` — verified exact
- matrix re-pin sha256 `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13` — verified exact
- registry re-pin sha256 `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6` — verified exact
- application order: v3 → sweep → matrix → registry, all `git apply --check` + apply clean, zero drift

## Axis results — machine outputs

**Static boundary** (`SYNTHETIC_EMAIL_STATIC_ONLY=1`, exit 0, status pass):
```
scannedFiles: 689, occurrenceCount: 313, negativeControlCount: 2,
nonIdentityCount: 34, violationCount: 0, productionViolationCount: 0, identityViolationCount: 0
```
Exact match to Noe's reference counts.

**Non-vacuity probes** (4 reviewer-created fixtures, since deleted): query shape `postgres://db.example.com/lpos?notify=admin@example.net`, path shape `postgres://db.example.com/admin@example.net`, fragment shape `postgres://db.example.com/lpos#admin@example.net`, multiline user-insertion evasion with `ordinary.actor@example.com`. Result: **exit 1, violationCount 4, all classified `unclassified`** — every shape caught including the multiline evasion. Post-deletion re-scan exit 0.

**Focused mechanical**: vitest `tests/unit/synthetic-email-estate-validator.test.ts` 5/5 passed; eslint on the three validator files exit 0; `tsc --noEmit` exit 0.

**Scratch DB estate** (`sec_v3_review`; `select current_database()` verified exact before canary work): 244/244 migrations applied (`schema_migrations` count 244 == repo count 244), full seed completed clean. Independent estate queries:
```
users: 8 total / 8 example.invalid / 0 offenders
contractors: 35 total / 35 example.invalid-or-null / 0 offenders
active company_owner identities: 1 distinct / 1 example.invalid / 0 offenders
```
Counts differ from Noe's reference (29 users/38 contractors/8 owners) — explained by exact input drift: the seed evolved across integration commits between the two scratch generations; the required count-independent predicates (zero offenders, at least one active owner, all owners example.invalid) all hold. No `truckprovider.com`/`synthetic.test`/`example.com` offender in users/contractors/owner surface. (The legal-template html residual documented in my synthetic-unit review lives outside these tables and is separately adjudicated — not re-scoped into this review.)

**Full validator execution** (`SYNTHETIC_EMAIL_SCRATCH_DATABASE='sec_v3_review' SYNTHETIC_EMAIL_NEGATIVE_PROBE=1`): exit 0, full JSON:
```
status: pass, failures: []
staticScan.violationCount: 0
database.users.nonExampleCount: 0
database.contractors.nonExampleCount: 0
database.companyOwner.activeExampleInvalidCount: 1, nonExampleCount: 0
negativeProbe.status: pass
```

**Manual committed canary** (stronger independent sensitivity reproduction): inserted `synthetic.negative.secreviewer@truckprovider.com` (id `80e8d02f-18b5-4818-bf4a-c72bb3ad2fa5`) committed in `sec_v3_review`; validator run without the automatic negative probe: **exit 1, failure exactly `users contain non-example.invalid emails: 1`** — matches the runbook's expected shape verbatim. Canary deleted by exact email predicate; residual count verified 0. No canary executed outside the disposable scratch database.

**Reverse cleanliness**: all four patches reversed in exact reverse order, all clean; `git status --porcelain` shows zero non-node_modules residue. `.env`/`.env.operations` are gitignored reviewer-local config (not patch-derived); `tsconfig.tsbuildinfo` is gitignored generated cache — identified and excluded explicitly per runbook.

## Non-claims

Static green is not certification evidence (dynamically assembled emails evade literal scanning — the database axis is the compensating control, executed here). This review does not make validator v3 batch operation 14; CTO batch-scope/complementary-axis acceptance remains separately required. Scratch estate execution is supplementary evidence; the binding validation remains the exact-SHA pinned run.
