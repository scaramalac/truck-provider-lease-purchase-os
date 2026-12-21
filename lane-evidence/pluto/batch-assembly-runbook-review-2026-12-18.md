# PLUTO — batch assembly runbook non-author operational review (2026-12-18)

Reviewer independence: Noe authored the runbook; Pluto is a non-author reviewer. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. Evidence-only review; nothing here assembles, stages, lands, or authorizes batch work.

```text
reviewed artifact: lane-evidence/noe/batch-assembly-runbook-2026-12-17.md
artifact sha256: 2b760333ed3591d27fe24d406b1aadc3bcc8e20f19a837d3dcdf76dbadafd5ee
current-state comparator: lane-evidence/noe/batch-gate-status-2026-12-17.md corrected 2026-12-18 ~00:13 UTC
```

## Verdict: HOLES FOUND — not yet operationally safe for Release Tester use without amendment

The runbook has the right doctrine shape: no staging before gates, atomic synthetic-estate constraint, excluded deferred items, dual composed-tree PASS, one batch commit, exact post-landing validation, and no direct repair landing. However, against the **current** batch state it contains stale validator instructions, omits the unresolved GM-R3 design gate, and under-specifies exact-base capture, staging lock/single-commit mechanics, byte restore verification, and exact-SHA validation triggers. These are operational holes, not merely editorial issues.

## Operational holes

### R-1 — exact base capture is insufficiently precise

The runbook says to synchronize current integration base “immediately before staging” and create a branch from exact current integration tip, but it does not require machine-captured proof of:

- remote name/branch and exact base commit SHA;
- base tree hash;
- clean index/worktree before staging;
- timestamp and fetch proof;
- explicit invalidation if integration moves before composition, review, or landing.

Without those fields, reviewers cannot prove they reviewed the intended base rather than a moving integration approximation.

Required tightening: capture and publish base branch, commit SHA, tree hash, clean-status evidence, and fetch time; abort/rebase-restart if the remote moves before staging lock.

### R-2 — composition count/order is ambiguous and stale

The runbook says to apply “the 13 artifacts” in the order recorded in `batch-composition-preflight-2026-12-17.md`, but that preflight records 12 ordered patch artifacts; the Gate-C byte restore is a separate operation. The runbook also says validator v2 may be appended as a 14th candidate. This makes the count operationally ambiguous: 12 patches + restore operation, 13th patch ambiguity, or 14th validator.

Required tightening: publish one authoritative ordered operation list with ordinal, type (`restore` vs `patch`), exact artifact path/hash, and expected post-operation count. State whether validator is excluded, or if ratified, exactly where validator v3 enters and what re-preflight evidence is required.

### R-3 — validator-v2/v3 replacement handling is wrong for current state

The runbook still contemplates validator v2 `d2d633a6...fed11`. That is stale and unsafe as a batch candidate because Security’s OBS-1 established the PostgreSQL URI exemption was over-broad. v3 `05532a17...f16e` is the replacement candidate, with Noe full-axis first PASS and Security static-axis OBS closure, but CTO batch-scope/complementary-axis disposition remains pending.

Required tightening: explicitly prohibit v1/v2 from batch substitution; name v3 as the only possible validator candidate; require CTO scope/complementary-axis ruling before inclusion; preserve static-only non-certification and exact-candidate DB estate/canary requirements; require exact re-preflight if v3 becomes batch material.

### R-4 — review-gate preconditions are stale/incomplete

Current gate state differs from the runbook:

- ARMAN-CN-4 second exact-bytes PASS is now complete, so gate 1 is stale rather than operational;
- GM-R3 auditor v1/v2 are FAILed and the CTO exact-corpus design decision is unresolved, but the runbook does not list that as a hard precondition or explain how its post-landing audit step can exist;
- owner-directed local pause/Release Tester availability is a live assembly blocker but absent from hard gates;
- pin draft v3 is now the restriction basis, not the older draft state.

Required tightening: refresh gate statuses immediately before use and include GM-R3 CTO design disposition plus Release Tester/owner-pause status as explicit hard preconditions. Staging must not begin merely because patch-level gates happen to be green while the compensating-control design is undecided.

### R-5 — Gate-C byte restore procedure needs byte-identity mechanics

The runbook correctly names canonical object `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json` and target sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`, but does not specify how to protect against CRLF/platform/file-system mutation or how to prove blob identity.

Required tightening: require blob-byte restoration/hashing through git objects or normalized byte capture, not ordinary filesystem comparison alone; record pre/post sha256, blob id, byte count, `core.autocrlf`/attributes posture, and post-landing blob hash. Any regeneration/rewriting remains prohibited.

### R-6 — staging lock and single-commit mechanics are absent

The runbook says exactly one staging branch and one landed batch commit, but does not define the control mechanics:

- authoritative branch name and lock owner;
- how other lanes know not to stage or push competing bytes;
- whether force-push is prohibited;
- whether reviewers review a frozen commit SHA;
- what happens if any byte changes after review begins;
- how patches are collapsed into exactly one commit;
- how commit count, author/committer identity, parent SHA, tree hash, and diff equality are verified before landing.

Required tightening: define a single named staging branch/lock record, freeze at a specific staging commit for review, invalidate both reviews on any byte change, prohibit force-push except documented restart before review, and verify final batch commit parent/tree/diff identity before landing.

### R-7 — exact-SHA heavy-validation triggers are under-specified

The post-dual-PASS section says to run exact pack and authorized cloud heavy validation at the exact commit, but it does not specify the operational trigger evidence:

- exact landed commit SHA/tree hash captured before triggering;
- workflow/run identifiers and the commit SHA they actually consumed;
- which heavy-validation jobs are mandatory versus optional/environmental;
- explicit execution of migration replay, portal/lifecycle/runtime harness, synthetic DB estate inspection, and committed negative canary when validator/synthetic estate certification is cited;
- witness-interference exclusions and artifact retention requirements;
- invalidation/retrigger rule if the branch moves or the workflow runs a merge/ref rather than the exact commit.

The step “Pluto executes/publishes the GM-R3 final exact-tree compensating audit” is additionally non-operational while no certified auditor exists. It must be conditioned on the CTO GM-R3 design decision and an independently reviewed auditor, or explicitly marked blocking.

## Sound portions worth preserving

1. Synthetic-estate atomicity constraint is correct and matches Pluto exact-unit review.
2. Deferred scanner/GM-R3/V5/dead-code/unrelated artifacts are correctly excluded from the batch composition itself.
3. Patch-level PASS is correctly rejected as a substitute for composed-tree dual PASS.
4. Windows scanner silent-exit non-evidence restriction is correctly included.
5. Post-landing defects correctly go to the next batch, never direct integration repair.

## Bottom line

Do not hand this runbook to Release Tester unchanged. It needs a current-state amendment covering R-1 through R-7 before use. The two most urgent corrections are R-3 (v2 must not be substituted; only v3 can even be considered) and R-4/R-7 (GM-R3 design decision must gate or explicitly constrain the claimed final compensating audit).
