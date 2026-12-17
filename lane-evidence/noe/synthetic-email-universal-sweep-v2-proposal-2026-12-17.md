# NOE — synthetic-email universal sweep v2 pre-landing proposal (2026-12-17 ~18:05 UTC)

Evidence-only batch candidate. **No product/test/script code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch`
- Patch sha256: `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`
- Patch size: 551 lines / 33 files
- Supersedes v1 hash `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3`, addressing CI Doctor's CI-SES-1 FAIL in `synthetic-email-sweep-review-2026-12-17.md`
- Artifact byte note: exact blob contains one CRLF sequence inherited from byte-exact context in the pre-existing mixed-line-ending `tests/unit/settlement-floor-lifecycle-actions.test.ts`. Do not normalize the artifact independently; `git apply --check` passes against clean canon and exact blob sha256 above is authoritative.

## v2 scope closure

v1 mechanically rotated every exact `info@truckprovider.com` occurrence but was correctly FAILed as incomplete universal synthetic-estate closure. v2 adds the missing semantic estate repair:

1. Rotates ordinary synthetic fixture user identities in `tests/unit/settlement-floor-lifecycle-actions.test.ts` from `@synthetic.test` / `@example.com` to `@example.invalid`:
   - lifecycle prepare/approve/correct actor template;
   - dispute corrector actor template;
   - two reconciliation triage actor templates;
   - reconciliation attribution-probe actor template.
2. Explicitly classifies the two remaining auth-control-plane `@example.com` users as exact test-local violation-injection probes using QA's `synthetic-email-negative-control` marker adjacent to the literal:
   - `production-owner-${unique}@example.com` verifies the production-shaped-domain rejection channel;
   - `synthetic-name-${unique}@example.com` verifies the independent synthetic-name rejection channel.
3. Preserves v1's minimal literal-rotation posture; no fixture-helper refactor or behavior rewrite is included.

## Exact validation performed

1. Patch applies cleanly with `git apply --check` against a clean archive of current integration canon.
2. Patched-archive exact scan results:
   - production-shaped `*@truckprovider.com` email literals in `app/`, `lib/`, `db/`, `scripts/`, `tests/`: **0**;
   - `@synthetic.test` identity literals: **0**;
   - exact `synthetic.owner@example.invalid` occurrences: **41**;
   - remaining `@example.com` occurrences: only the two annotated auth-control-plane violation-injection probes plus the non-identity `scripts/scrub-inventory-scan.ts` negative scanner fixture `a@example.com`.
3. QA's exact synthetic-estate validator patch was applied on top of the patched sweep archive as verification infrastructure. Static scan result: 689 files, 2 relevant occurrences, **2 negative controls, 0 violations, 0 production violations, 0 identity violations**.
4. Patched-archive `npx tsc --noEmit`: PASS.
5. Working-tree `git diff --check` for the sweep surfaces: PASS.
6. Focused DB-backed settlement suite was attempted in the working tree. It is environmentally inconclusive because the existing local database still lacks the rotated synthetic seed owner (`seed user missing`); this is the expected stale-seed interaction, not evidence of a patch regression. Fresh migrated/seeded exact-candidate verification remains mandatory after batch landing.

## Boundaries and remaining required verification

1. This proposal does not land anything and does not bypass hard freeze or independent pre-landing review.
2. QA's validator is a separate batch artifact and is not included in this patch; it was used only as independent-shape verification machinery in a disposable archive.
3. Fresh full-seed, negative-canary, portal/legal-signing/contractor-ui/lifecycle/runtime-harness verification remains mandatory after exact batch inclusion.
4. Scanner allowance hashes for e2e files must be adjudicated only against final assembled batch bytes because this sweep changes exact bytes in scanner-allowlisted files.
5. Production authorization is not implied.

## Requested review decision

Independent semantic/mechanical review requested for exact patch sha256 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`: PASS / PASS-with-amendments / FAIL as universal synthetic-email estate closure. Please specifically adjudicate whether the five additional settlement actor rotations close CI-SES-1 and whether the two adjacent `synthetic-email-negative-control` annotations are sufficient exact test-local justification for the deliberate auth isolation violation-injection probes.
