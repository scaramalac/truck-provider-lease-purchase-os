# NOE — controlled batch assembly runbook for Release Tester (2026-12-17 ~21:38 UTC)

Status: coordination runbook only. **Do not begin staging or landing until every gate below is green.** This operationalizes CTO hard-freeze `d595a03d`: exactly one staging branch, two independent pre-landing PASS reviews, one landed batch commit, exact heavy validation at that commit.

Designated preparer: **Release Tester**, because that lane already verified its own artifacts and is waiting for batch composition. Release Tester must not treat preparation as self-certification; independent dual-PASS remains mandatory.

## Hard gates before any staging write

1. ARMAN-CN-4 v2 second independent PASS for patch `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb`.
2. Synthetic-email sweep v2 + matrix re-pin + Gate-C registry re-pin exact-unit independent review sufficient under reviewer-claim doctrine. Pluto PASS `82d79d9d` exists but is strictly atomic with hash-only Gate-C matching; a second independent/QA-CI review or explicit CTO substitution remains. Evidence must not rely on the FAILed validator as a certified control.
3. Settlement matrix line re-pin companion second independent PASS for patch `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292` (Pluto first PASS `9d94b173` exists).
4. Gate-C registry synthetic-email re-pin companion independent review for patch `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6` — patch-level review complete at Pluto PASS `6b45107e`; final composed-tree verification remains.
5. Synthetic-email estate validator v2 scope decision and, if batch-included, second independent exact-bytes PASS for patch `d2d633a6b5766679a090ec37f1bbd978c5c3415eabe6f4a084f6c0d76c5fed11`. Noe first independent PASS is `lane-evidence/noe/synthetic-email-estate-validator-v2-independent-review-2026-12-17.md`. Final certification may not use static-only mode; full DB estate inspection and negative canary are required.
6. No unresolved CTO scope item: scanner/GM-R3/V5 oracle are final deferred/out of primary batch.
7. Current integration base synchronized immediately before staging; any product/docs surface drift after preflight invalidates the rehearsal for exact-byte purposes.

Atomicity constraint: the synthetic-estate trio must not be cherry-picked or landed without the hash-only Gate-C matching patch. Pluto's exact-unit review found the trio alone red because inserted comments shift line-pinned auth-control-plane rows; the authoritative order in this runbook includes hash-only matching before the trio and is therefore the only approved composition shape.

## Staging composition order

On a new staging branch from exact current integration tip:

1. restore immutable Gate-C artifact bytes from canonical object `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json`; verify sha256 exactly `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`;
2. apply the 13 artifacts in the exact order recorded in `lane-evidence/noe/batch-composition-preflight-2026-12-17.md`; if validator v2 is ratified as batch material, append it as a 14th candidate only after exact re-preflight confirms no composition drift (current mechanical expectation: additive files plus package script wiring, no overlap);
3. stop immediately on any apply/check/hash mismatch; do not improvisation-fix content inside staging;
4. produce a machine-readable artifact inventory mapping every patch sha256 to applied file list and post-apply blob hashes.

Do **not** include scanner v24-v28, GM-R3 any version, V5 oracle machinery/wiring, the FAILed QA synthetic validator v1, dead-code-removal patches, or unrelated lane proposals.

## Minimum pre-landing validation on exact staging bytes

Before independent reviewers are asked to PASS:

1. typecheck exit 0;
2. focused matrix/rollup suite green (preflight reference 81/81);
3. Gate-C scan validation + matrix green after byte restore (preflight reference 30/30);
4. migration-list dynamic reconciliation green at 244 migrations/canonical hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` unless migration count legitimately changes before staging;
5. evidence dependency scan runs for real and emits non-empty JSON; cite platform/output. Windows silent exit is non-evidence;
6. exact scans: zero `truckprovider.com`, zero `@synthetic.test` in active product/test/script surfaces except explicitly classified scanner-evidence artifacts if any;
7. focused validation suites for each touched subsystem green or environmental/inconclusive results explicitly labeled non-evidence;
8. `git diff --check` clean and no unintended files outside the declared patch union.

## Required independent pre-landing reviews

Two independent non-preparer/non-implementer lanes must review exact staging bytes. They must verify:

1. artifact hashes exactly match reviewed patches;
2. ordering and file-level composition are correct;
3. no deferred item entered;
4. matrix/companion and synthetic estate final bytes are correct;
5. validation evidence is real for the exact staging commit;
6. scan interpretation honors scanner-decoupling restrictions.

Patch-level PASSes do not substitute for composed-tree pre-landing PASS.

## After dual PASS only

1. land as a single batch commit according to CTO instruction;
2. verify landed byte identity, especially Gate-C artifact sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`;
3. run exact pack collection/validation at the exact batch commit;
4. execute authorized cloud heavy validation at the exact commit;
5. Pluto executes/publishes the GM-R3 final exact-tree compensating audit before landing reliance/certification;
6. only then proceed to pin preparation with the adopted restrictions draft.

Any further defect found after landing goes to the next batch; no direct repair landing on integration.
