# PLUTO — synthetic-estate atomic-trio complementary reviewer runbook (2026-12-18)

Purpose: exact independent-review procedure for the synthetic-estate atomic trio. This is a runbook only, **not a verdict** and not batch assembly, staging, landing, pin, implementation, or certification authorization.

Context only: Pluto's prior full patch-level PASS is `lane-evidence/pluto/synthetic-estate-three-artifact-unit-review-PASS-2026-12-17.md` at canon commit `82d79d9d`. Do not trust or copy it. The second/complementary reviewer must independently reproduce every material result. Noe authored the trio and cannot count as an independent reviewer.

## 1. Exact artifact identity

Verify before application:

```text
sweep v2: lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch
sha256: cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431

matrix re-pin: lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch
sha256: f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13

Gate-C registry re-pin: lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch
sha256: d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
```

Composition dependency outside the trio but required for full batch composition:

```text
hash-only Gate-C matching repair: lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch
sha256: 2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c
```

Record exact base commit SHA/tree, clean status, artifact hashes, application order, and reviewer scratch path. Any hash mismatch is inconclusive/FAIL; never improvisation-fix artifact bytes.

## 2. Two distinct reproduction modes

### Mode A — isolated trio semantic/mechanical review

Apply only the trio in this order onto a fresh authoritative-base archive:

1. sweep v2;
2. matrix re-pin;
3. Gate-C registry re-pin.

This mode is for exact artifact, semantic, reversal, scan, and matrix inspection. It is **not** expected to prove Gate-C green because inserted explanatory comments shift downstream line-pinned rows. If Gate-C is evaluated in this mode, expected behavior is red/stale for line-shifted rows; use that only to demonstrate the composition dependency, never as a defect dismissal without evidence.

### Mode B — batch-composition-sensitive review

Apply the authoritative ordered operations from runbook v2 through operation 13 in exact order. In that composition, hash-only matching is operation 6, sweep v2 operation 10, matrix re-pin operation 11, settlement matrix line re-pin operation 12, and Gate-C registry re-pin operation 13. Do not reorder or omit operations if claiming composed-batch evidence. If validator v3 is not CTO-ratified, exclude operation 14 exactly.

A reviewer may perform Mode A without Mode B, but the verdict scope must then be limited to isolated trio mechanics/semantics and must not claim composed-tree or batch-composition coverage.

## 3. Exact apply/reverse/unexpected-file controls

For each mode:

```bash
sha256sum <exact artifact paths>
git apply --check <each patch in order>
git apply <each patch in order>
git status --porcelain
git diff --name-only
```

Record:

1. every applied file path and change type;
2. whether any file appears that is not declared by the patch artifact;
3. exact patch application order;
4. any generated/cache files separately;
5. reverse application in exact reverse order;
6. post-reverse `git status --porcelain` cleanliness.

Unexpected files, partial application, unclean reversal, or unexplained generated residue invalidate the review. Reverse-cleanliness evidence is mandatory.

## 4. Atomic-composition and hash-only Gate-C requirements

The reviewer must explicitly verify and state:

1. the trio is one atomic ordered unit and may not be cherry-picked;
2. sweep v2 alone shifts line-pinned rows and is not certifiable standalone;
3. matrix re-pin alone does not establish estate or Gate-C correctness;
4. Gate-C registry re-pin is meaningful only against exact post-sweep SQL bytes;
5. full composed Gate-C green depends on hash-only matching repair `2c086a99...983c`;
6. no verdict may treat line-position matching alone as sufficient after line shifts.

## 5. Semantic/no-overapproval comparison

Independently inspect patch bytes and post-patch source. Required comparisons:

### Sweep v2

- Normalize production-shaped/synthetic-test email literals in removed and added patch lines to placeholders and compare non-email content.
- Expected reference from Pluto: normalized non-email patch-line symmetric difference was zero, meaning email literal rotation plus the two explanatory `synthetic-email-negative-control` comments only.
- Confirm there is no hidden fixture-helper refactor, predicate change, role change, SQL shape change, control-flow change, or behavior rewrite.
- Inspect the two remaining auth-control-plane `@example.com` probes and adjacent exact marker comments. They must be transaction-scoped/rolled back and test-local. The first is functionally a positive/pass control despite the marker nomenclature; do not silently treat nomenclature as a defect or as proof of safety.
- Confirm `scripts/scrub-inventory-scan.ts` retains the exact non-identity scanner fixture `a@example.com` context and does not become a user/contractor identity.

### Matrix re-pin

Confirm the companion changes only:

1. helper body hash `1db836d14d...` to `bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309`;
2. approved email domain `synthetic.test` to `example.invalid`;
3. rationale text naming the same domain.

Confirm no call-site pins, role literals, permissions, helper logic, SQL, helper body semantics, or behavior allowances change. Independently invoke/read the matrix observer or equivalent exact source inspection; do not trust the patch's self-description.

### Gate-C registry re-pin

Confirm only exact hash registrations for the affected scan targets are updated. Reference affected ids: scan-032/033/051/052/068/116/182/263/298. Verify no wildcard, prefix, loose substring, path-only, or semantic matching expansion is introduced. Hash-only matching must bind exact normalized SQL bytes.

## 6. Control sensitivity and non-vacuity

The reviewer must prove the scan/composition is not vacuously green:

1. capture pre-sweep direct scan evidence over `app/`, `lib/`, `db/`, `scripts/`, and `tests/` for `truckprovider.com` and `@synthetic.test`; it must be nonzero on the unrotated base or an explained nonzero control fixture must be used;
2. capture post-sweep/post-trio direct scan evidence; expected reference is zero `truckprovider.com` and zero `@synthetic.test` active-surface occurrences;
3. verify remaining `@example.com` lines are exactly explained as non-identity scanner fixture or transaction-scoped auth probes;
4. verify matrix control non-vacuity by inspecting at least one exact hash/domain mismatch behavior or documented negative control, not merely observing green;
5. in isolated trio mode, use the expected Gate-C line-shift redness only as proof of the hard composition dependency; in full batch mode, record exact Gate-C evaluator counts.

Reference-only Pluto full-batch observations, not to be copied as evidence: Gate-C zero violations / zero stale unmatched / zero unclassified exact-target access / zero post-behavior evidence in migration fixture; matrix+rollup 81/81. Independent reviewer must reproduce or omit those claims.

## 7. Scratch DB-estate implications — only if cited

The trio itself does not inherently prove runtime database estate purity. If the review or downstream claim cites DB-estate implications, the reviewer must execute them independently on a uniquely named disposable scratch database:

```bash
npm run db:migrate
npm run db:seed
```

Then independently query as migration owner or equivalent sufficiently privileged scratch role:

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

Required predicates if claimed: all present user/contractor emails and all active company_owner identities are `@example.invalid`; at least one active company_owner identity exists; no production-shaped or other non-example offender exists. Exact row counts are seed/version dependent and must be recorded rather than copied.

If the reviewer does not execute this section, the verdict must say DB-estate/runtime implications were **not covered**.

## 8. Committed negative canary boundary

A committed negative canary is mandatory only when synthetic-estate certification or DB-estate correctness is cited. It is prohibited outside an explicitly named disposable scratch database.

Minimum boundary requirements:

1. verify `select current_database()` exactly equals the declared scratch database;
2. insert a unique production-shaped canary user such as `synthetic.negative.<reviewer-unique>@truckprovider.com`;
3. commit it, verify independent inspection detects it as a non-`example.invalid` offender;
4. delete exactly that row;
5. verify zero residual matching canaries;
6. record insertion id/email class, detection evidence, deletion evidence, and final zero count.

Never use preview, production, shared, or important local state. Never leave the canary committed.

## 9. Required machine outputs

Capture complete outputs or exact summarized machine artifacts for:

- artifact sha256s;
- apply/reverse status and file lists;
- direct pre/post substring scans;
- sweep semantic normalization comparison;
- matrix observer/control output;
- Gate-C evaluator output when claimed;
- typecheck/lint/focused tests if claimed;
- scratch migration/seed output if DB-estate is claimed;
- estate SQL output if DB-estate is claimed;
- negative-canary insertion/detection/deletion/final-zero evidence if claimed.

Do not collapse all evidence into “pass.” Machine output must show counts and failure surfaces.

## 10. Final exact-tree restriction and verdict wording

Regardless of scratch outcome, the review is not final exact-tree/composed-tree approval. Use verdict wording equivalent to:

```text
PASS for synthetic-estate atomic-trio complementary patch/scratch review only, within exactly the modes executed and artifacts/hash/base recorded. This is not final exact-tree or composed-tree approval, not batch assembly/staging/landing/pin authorization, and not final certification evidence. Final authoritative assembled-candidate review and exact-SHA validation remain required.
```

If DB-estate or canary was not executed, add explicitly:

```text
DB-estate/runtime implications and committed negative-canary coverage were not executed and are not included in this PASS.
```

If full batch-composition Mode B was not executed, add explicitly:

```text
Only isolated trio mechanics/semantics were reviewed; composed-batch Gate-C behavior was not covered.
```

Any byte, ordering, artifact, base, pin, hash, or composition drift invalidates the review.
